# T4.1: Writes Defensive Code

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Handles errors deliberately

### Key Points
- Check returned `%Status` and SQL status values; handle exceptions at deliberate boundaries.
- Preserve useful context while avoiding sensitive data in logs and client responses.
- Define cleanup and transaction behavior for every failure path.

### Source Theory

**Concepts in context.** **`%Status`** is a structured status value returned by many IRIS APIs; callers must inspect it because a failure is not always raised as an exception. **`$STORAGE`** reports memory available to the process for further allocation, while **`$ZSTORAGE`** represents a process memory limit. A **profile** is sampled execution data used to find time-consuming code paths, not a complete explanation of why they are slow. A **stream** handles large text or binary content incrementally. An **idempotent job** can be retried without creating unintended duplicate effects, usually by making the operation safe to repeat or recording a stable work identity.


#### 1. Selects appropriate error handling strategies (TRY-CATCH, $ZTRAP)

#### Key Points

- **TRY-CATCH**: Modern structured exception handling with block-level error processing
- **$ZTRAP**: Legacy error trap mechanism redirecting control to a specified location
- **$ETRAP**: Alternative legacy mechanism executing error handling code inline
- **Compatibility**: TRY-CATCH and $ZTRAP can coexist at different stack levels
- **Best practice**: Use TRY-CATCH for new development; $ZTRAP prohibited within TRY blocks
- **Exception objects**: TRY-CATCH uses %Exception.AbstractException for rich error information

#### Detailed Notes

##### Overview

InterSystems IRIS provides multiple error handling mechanisms, each suited for different scenarios.

##### TRY-CATCH Mechanism

The TRY-CATCH mechanism is the recommended modern approach, providing structured exception handling with clear separation between protected code and error handling code. When an error occurs within a TRY block, control transfers to the CATCH block, which receives an exception object containing detailed error information. The exception handler can log errors, perform cleanup, rethrow exceptions using THROW, or allow execution to continue. TRY blocks do not create new stack levels, meaning they don't affect variable scoping with NEW commands.

##### Legacy $ZTRAP Mechanism

The legacy $ZTRAP mechanism sets a special variable to an entry reference (label or routine) where control transfers on error. Within a routine, you can set $ZTRAP to a local label, external routine, or label within an external routine. The asterisk form (SET $ZTRAP="*location") executes in the error context, while the standard form unstacks to the trap location. $ETRAP is an alternative that executes error handling code inline rather than transferring control. When you set $ZTRAP to a non-empty value, it takes precedence over $ETRAP by implicitly executing NEW $ETRAP and setting $ETRAP to empty string.

##### Choosing the Right Strategy

Error handling strategies should be selected based on code structure and requirements. TRY-CATCH is ideal for modern class methods and procedures requiring structured exception handling with multiple error types. Use $ZTRAP when maintaining legacy code or when you need error handling at different stack levels. Important restrictions: $ZTRAP may not be used within TRY block protected statements; user-defined errors with THROW are limited to TRY-CATCH only; however, the ZTRAP command may be used with any error processing type. Understanding the execution stack behavior is critical - $ESTACK special variable provides information about relative execution levels, and error handlers execute at the same level as the error unless explicitly redirected.

#### Documentation References

- [The TRY-CATCH Mechanism](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_errors)
- [TRY Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctry)
- [CATCH Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ccatch)
- [THROW Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cthrow)
- [$ZTRAP Special Variable](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vztrap)
- [$ETRAP Special Variable](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vetrap)

### Detailed Notes
IRIS operations can report failure through a returned status, an SQL error code or an exception. These mechanisms are not interchangeable. Check the result using the documented convention for that API. If an exception is caught, decide whether to recover, translate it to an application error or rethrow it after cleanup.

Log enough context to identify the operation and correlate it with a request, but do not expose credentials or unrestricted personal data. Ensure that open transactions, locks, streams and external resources are handled appropriately when execution exits early. Avoid swallowing an error and returning success-shaped output.

#### Trace each failure channel separately

A method can fail by returning a `%Status`, an embedded SQL statement can set `SQLCODE`, and ObjectScript can raise an exception. These channels need different checks. For example, `%Save()` can return an error status without throwing; a surrounding `TRY/CATCH` will not catch a status that was never raised. Check the status at the call site and convert it into the application’s chosen error flow when appropriate.

`QUIT` inside a `TRY` block exits that block and continues after the structure; it does not necessarily return from the method. If an early return is needed, choose the documented control-flow form and test the value seen by the caller. A useful review traces: operation result → status/SQL code → cleanup → returned response. Logging a failure records evidence but does not make the write successful or roll back earlier work. In a batch, decide whether one bad record stops the batch, is quarantined, or is reported and skipped. Preserve the original error for diagnosis, avoid logging secrets or full sensitive payloads, and keep recovery policy separate from the log statement.

#### Worked example — Check returned failures as well as exceptions

This method-body fragment assumes `Demo.Person` is compiled; leaving its required Name empty deliberately exercises a failed save:

```objectscript
Set failed=0
Try {
    Set p=##class(Demo.Person).%New()
    Set sc=p.%Save()
    If $SYSTEM.Status.IsError(sc) {
        Throw ##class(%Exception.StatusException).CreateFromStatus(sc)
    }
} Catch ex {
    Set failed=1
    Write "Operation failed: ",ex.DisplayString(),!
}
If failed { Return 0 }
Return 1
```

**Expected result:** 0 and a validation failure rather than a false success. In production logs, include a correlation ID and sanitized operation context. `%Status` success is 1; SQL uses its SQLCODE/result contracts; neither should be mistaken for an exception automatically. In ObjectScript a plain `Quit` directly inside TRY leaves that block and continues after the TRY/CATCH construct; use the documented method `Return`/structured control flow when returning a method result. `Throw ex` rethrows to the caller. Legacy `$ZTRAP`/`$ETRAP` code has different scope rules and must be reviewed before mixing handlers.

### Documentation References
- [Status codes and errors](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_status)
- [Exception handling](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_errors)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

## 2. Diagnoses performance

### Key Points
- Identify the slow operation and collect evidence before changing code or configuration.
- Use SQL plans/statistics, profiling, tracing and system monitoring for their distinct questions.
- Repeat a representative workload after a change and check for regressions elsewhere.

### Source Theory

#### 2. Diagnoses system performance issues

#### Key Points

- **Management Portal**: System Operation > Processes page displays real-time process information
- **Process metrics**: CPU time, device usage, namespace, and execution status
- **$SYSTEM.Process utilities**: Programmatic access to process and system information
- **Performance indicators**: Monitor database cache hit ratios, lock waits, and global references
- **System Dashboard**: Comprehensive view of system health and resource utilization
- **SQL Query Performance**: Query plan analysis and execution statistics

#### Detailed Notes

##### Overview

Diagnosing system performance issues in InterSystems IRIS requires understanding multiple monitoring tools and performance indicators.

##### Management Portal Process Monitoring

The Management Portal provides comprehensive process monitoring through System Operation > Processes, displaying active processes with key metrics including job number, process ID, total CPU time in milliseconds, username, current device, namespace, and routine location. The Process Details page provides deeper insight into individual processes including execution stack, lock status, and process-specific variables. This information helps identify processes consuming excessive resources or experiencing blocking conditions.

##### Programmatic Diagnostics and System Dashboard

The **%SYSTEM.Process** class provides programmatic access to process information, enabling automated monitoring and diagnostics. Methods like $SYSTEM.Process.State() return current process state, and DO ^%SS displays system statistics. The System Dashboard in the Management Portal (System Operation > System Dashboard) presents real-time visualization of critical metrics including CPU utilization, memory consumption, disk I/O rates, and network activity. Monitor database cache efficiency by examining global buffer statistics - poor cache hit ratios indicate insufficient memory allocation or inefficient data access patterns.

##### Common Performance Bottlenecks

Performance bottlenecks commonly manifest in several areas: excessive lock contention visible through the Locks page (System Operation > Locks), inefficient SQL queries identifiable through query plan analysis, inadequate memory allocation causing frequent disk I/O, and process-level issues such as inefficient algorithms or resource leaks. Use the Terminal to execute diagnostic commands like WRITE $SYSTEM.Process.State() for current process state and DO ^%SS for system statistics. The System Usage pages provide detailed breakdowns of resource consumption including shared memory heap usage, journal activity, and license unit consumption. Regular monitoring establishes performance baselines, enabling quick identification of anomalies requiring investigation.

#### Documentation References

- [Controlling Processes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_processes)
- [System Performance Monitoring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_dashboard)
- [%SYSTEM.Process Class](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?LIBRARY=%25SYS&CLASSNAME=%25SYSTEM.Process)

### Detailed Notes
Start with an observed symptom such as latency, throughput, CPU use, I/O, memory or lock waits. Narrow the scope to the request, process, SQL statement or code path. `%SYS.MONLBL`, `^PROFILE`, `^TRACE`, SQL Activity and the Statement Index can provide different evidence about execution.

A candidate optimization should explain the measured bottleneck. A new index may speed reads but increase writes and storage; more parallelism may increase contention. Keep a reproducible baseline and compare the same data shape, parameters and concurrency after the change.

#### Narrow performance from system to statement

Start with a time window and a symptom: high p95 latency, low throughput, CPU saturation, storage wait, or lock wait. Check whether it affects all requests or one operation. Then move down the stack: system/process views, SQL statement statistics and plan, routine profile, and trace for a specific flow. A profile attributes measured work to locations; a trace shows event sequence. Neither replaces a representative load measurement.

For an illustrative CPU-bound case, routine profiling may show one transformation loop consuming most process time. For an I/O-bound case, the same request may spend little CPU but wait for physical reads or remote access. Changing a buffer size in the second case is a hypothesis; first capture read and cache evidence. If timing across midnight with `$HOROLOG`, convert the difference correctly or use a documented monotonic timer available in the target release; do not subtract clock strings as if they were elapsed seconds. Record the workload, namespace, parameter values, and measurement window so a before/after comparison has meaning.

#### Worked example — Measure elapsed seconds across midnight

The components of `$HOROLOG` are day count and seconds since midnight. In a method around a known operation:

```objectscript
Set started=$Horolog
Do ##class(Demo.Tasks).Run("timing-demo")
Set ended=$Horolog
Set elapsed=($Piece(ended,",",1)-$Piece(started,",",1))*86400
Set elapsed=elapsed+$Piece(ended,",",2)-$Piece(started,",",2)
Write "Elapsed whole seconds: ",elapsed,!
```

This calculation works across midnight but has coarse one-second resolution; it is not suitable for microbenchmarks. Use the supported high-resolution timing/profiling tools for short operations. Save the workload and monitoring interval, then use `^%SYS.MONLBL`, SQL plans/Statement Index or process dashboards according to the suspected bottleneck. A fast average with occasional lock waits still needs percentile and concurrency evidence. Do not optimize from one debugging session with breakpoints enabled.

### Documentation References
- [%SYS.MONLBL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl)
- [^TRACE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_trace)
- [SQL performance analysis](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)

## 3. Manages process memory

### Key Points
- Process memory supports local variables and other runtime work; `$STORAGE` and `$ZSTORAGE` describe different aspects.
- Large values, retained references and long-lived processes can change memory demand.
- Diagnose process behavior before raising limits or changing instance memory settings.

### Source Theory

#### 3. Manages process memory effectively

#### Key Points

- **Database cache**: Shared memory buffer for data; allocate 25%+ of system memory for production
- **Routine cache**: Automatically allocated at 10% of database cache (80MB min, 1020MB max)
- **Maximum per-process memory**: Configure via bbsiz parameter; recommend -1 (unlimited) for most cases
- **Process private memory**: Used for symbol tables, I/O buffers; allocated as needed until maximum reached
- **Memory not deallocated**: Process private memory persists until process exits
- **<STORE> errors**: Indicate process exceeded maximum memory; increase bbsiz or optimize code

#### Detailed Notes

##### Overview

Effective process memory management in InterSystems IRIS requires understanding three distinct memory categories: database cache (shared), routine cache (shared), and process private memory (per-process).

##### Database Cache Configuration

The database cache, also called the global buffer pool, stores frequently accessed data blocks in memory to minimize disk I/O. When first installed, IRIS allocates 25% of physical memory to the database cache, but this initial setting is inappropriate for production use. Before production deployment or performance testing, manually configure database cache using the Management Portal (System Administration > Configuration > System Configuration > Memory and Startup), selecting "Specify Amount" and entering appropriate megabyte allocation. For systems with multiple block sizes enabled, allocate memory separately for each block size.

##### Routine Cache (Shared Memory)

The routine cache buffers compiled ObjectScript code in **shared memory**, accessible by all processes. Automatic allocation defaults to 10% of the database cache for 8KB buffers, bounded by 80MB minimum and 1020MB maximum. For typical production instances with properly configured database cache, automatic routine cache allocation suffices, though applications with extensive code libraries may benefit from manual adjustment.

##### Per-Process Memory Settings

The Maximum Per-Process Memory setting (**bbsiz** parameter) controls the **private memory** ceiling for individual processes - this is completely separate from shared memory like database cache and routine cache. Per-process memory is used for local variables, symbol tables, and I/O buffers. The allowed range is from 256 KB to 2147483647 KB. InterSystems recommends setting this to -1 (which resolves to maximum value) for most circumstances. When a process exhausts its allocated memory, it encounters a **<STORE> error**. If a process enters an infinite recursive loop, it may run out of frame stack space and get a **<FRAMESTACK> error** instead.

##### Process Private Memory Behavior

Process private memory serves multiple purposes including symbol table allocation for local variables, I/O device access structures and buffers, and various runtime requirements. This memory allocates in increasing extents as the application demands until reaching the bbsiz maximum. Once allocated to a process, private memory is never deallocated until process termination - this design decision optimizes performance by avoiding allocation overhead but requires developers to be conscious of memory accumulation in long-running processes. When processes exceed maximum memory, they encounter **<STORE> errors**. Resolution involves either increasing bbsiz configuration or optimizing code to reduce memory consumption through techniques like clearing large local variable arrays, reducing symbol table size, or restructuring algorithms to process data in smaller chunks.

#### Documentation References

- [Allocating Memory to Database and Routine Caches](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_mem#GSA_config_mem_alloc)
- [Setting Maximum Per-Process Memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_mem#GSA_config_mem_max)
- [Configuring Shared Memory Heap](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_mem#GSA_config_mem_gmheap)
- [Process Memory in InterSystems Products](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSTU_process_memory)

### Detailed Notes
`$STORAGE` reports memory still available to the process, while `$ZSTORAGE` represents a process memory limit. Configuration and process-start options can affect the allowed amount. A process that reaches an allocation limit can fail, so observe it during realistic work and account for concurrency at the system level.

Reduce avoidable retention, process large data incrementally where suitable, and ensure long-running jobs release references and resources. Increasing a per-process limit can make a single request succeed while increasing total instance memory pressure when many processes run concurrently.

#### Track process-private memory growth

`$STORAGE` reports bytes currently available for local-variable storage in the process partition; `$ZSTORAGE` is the maximum process-private memory in KB. They do not measure every shared buffer or the system’s total memory. A loop that retains a large local array, object references, or assembled payloads can consume process memory even when database cache is healthy. Increasing a database buffer or gmheap is not a fix for a local-variable `<STORE>` error.

A diagnostic experiment records `$STORAGE` before and after each batch, then compares a version that retains all rows with one that processes and releases bounded batches. Keep object references and local arrays only as long as needed, and stream large payloads instead of building one giant string. `$STORAGE` can become negative after a large allocation; the next request can fail, so observe it before the error. A larger `$ZSTORAGE` may only postpone the failure and can increase per-process memory pressure. Verify process limits and overall instance capacity together, and test with realistic data and concurrent workers.

#### Worked example — Observe and release a local allocation

In an isolated Terminal process:

```objectscript
Write "Available before: ",$Storage,!
For i=1:1:1000 { Set scratch(i)=$Justify("x",1024) }
Write "Available with scratch: ",$Storage,!
Kill scratch
Write "Available after cleanup: ",$Storage,!
```

**Expected observation:** the allocation affects available process memory; exact numbers and reclamation behavior depend on the runtime. `$STORAGE` is available process memory, while `$ZSTORAGE` represents a limit; neither reports all instance RAM. Release unneeded arrays/object references and stream large content in chunks. Process-private globals such as `^||scratch` have process visibility/lifetime and cleanup concerns distinct from ordinary local arrays; they are not a shared channel to another job. Growing private memory, retained references/private globals and `<STORE>` errors warrant investigation before raising limits. Multiply per-process needs by realistic concurrent processes when sizing the host.

### Documentation References
- [Process memory in InterSystems products](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AVMEM)
- [JOB command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob)

## 4. Chooses process execution

### Key Points
- Foreground code is coupled to its caller's response and lifetime.
- Background jobs and scheduled work need monitoring, status, retry and cancellation plans.
- A separate process does not automatically provide durable queueing or exactly-once behavior.

### Source Theory

#### 4. Implements process management best practices

#### Key Points

- **JOB command**: Spawn new processes with proper device and namespace parameters
- **Process suspension**: Use Suspend/Resume for debugging; avoid in production
- **Clean termination**: Allow processes to complete gracefully before forcing termination
- **Background jobs**: Configure with appropriate error traps and logging mechanisms
- **Process monitoring**: Regularly review process list for hung or runaway processes
- **Resource cleanup**: Ensure locks released and transactions committed before process exit

#### Detailed Notes

##### Overview

Process management in InterSystems IRIS encompasses creation, monitoring, control, and termination of system processes.

##### Creating Background Jobs

The **JOB command** creates new processes (background jobs) that execute independently from the parent process. When spawning jobs, specify appropriate parameters including device for I/O redirection, namespace for execution context, and priority for scheduling. Jobs inherit certain environmental settings from parent processes but execute in separate memory spaces with independent error handling contexts. Proper job design includes establishing error traps ($ZTRAP or TRY-CATCH), implementing logging mechanisms for tracking execution and errors, and ensuring resource cleanup on both normal and abnormal termination.

##### Process Control and Termination

The Management Portal Processes page (System Operation > Processes) provides centralized process control including display, suspension, resumption, and termination capabilities. Process suspension pauses execution for debugging purposes but should be avoided in production environments as it consumes resources without progress. When terminating processes, distinguish between graceful termination (allowing cleanup code to execute) and forced termination with <RESJOB> error (immediate halt). Best practice is attempting graceful termination first, monitoring for completion, and forcing termination only if the process fails to respond. This approach ensures proper resource release including locks, database transactions, and file handles.

##### Best Practices for Long-Running Processes

Process management best practices include regular monitoring to identify performance issues or resource leaks, establishing conventions for background job naming and logging, implementing timeout mechanisms for operations expected to complete within specific timeframes, and documenting process interdependencies to avoid inadvertent disruption. For long-running processes, implement heartbeat mechanisms that periodically update status indicators, enabling monitoring systems to detect hung processes. Use broadcast messaging capabilities sparingly to communicate with active terminal processes. Critical processes should implement robust error handling to prevent cascading failures - if a process encounters errors, it should log comprehensive diagnostic information, clean up resources, and exit gracefully rather than remaining in a failed state consuming resources.

#### Documentation References

- [Controlling InterSystems IRIS Processes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_processes)
- [JOB Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob)
- [%SYSTEM.Process Class](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?LIBRARY=%25SYS&CLASSNAME=%25SYSTEM.Process)

### Detailed Notes
Keep request work bounded when the caller must receive a response. Use `JOB`, the Task Manager or interoperability components for background and recurring work when their lifecycle fits the requirement. Decide how work is identified, how an operator sees failures and how a retry avoids duplicate effects.

Background execution introduces separate security, startup, error-reporting and resource considerations. Make input explicit and persist durable work state when losing a process must not lose the task. Avoid treating an unmonitored detached process as a reliable job system.

#### Model start, work, completion, and cancellation

A request that must answer immediately should perform bounded work and return a clear outcome. A report build, file import, or retryable batch may belong in a background process or managed interoperability workflow. With `JOB`, the caller starts a separate process and can pass parameters, but must store progress somewhere durable because locals are not shared. A timeout on `JOB` concerns startup only: check `$TEST` immediately to learn whether the job started; use a job record or supervisor to learn whether it completed.

Give each job an ID, input reference, current state, heartbeat, checkpoint, and sanitized error summary. Make each unit idempotent so a retry can safely resume. Cooperative cancellation should be checked between units, with cleanup of locks and streams. A forced process stop is a last-resort operational action, not the normal cancel path. For scheduled or message-driven work, use the Task Manager or interoperability framework when their lifecycle and monitoring fit the requirement. Keep transaction and lock duration bounded, and do not leave a job marked `Running` forever after a failure; provide a reconciliation path for stale status.

#### Worked example — Make background retries observable

The lab's `Demo.Tasks.Run(runId)` writes `running`/`done`/`failed` under the supplied run ID and catches its own exceptions. T2.1 §6 shows the actual JOB startup call. To test it, launch two different IDs, poll their statuses and confirm one failure does not mark the other run successful.

For a real importer, use a durable business key or checkpoint for each accepted unit, store the outcome before acknowledging completion, and reject/reuse a repeated idempotency key. A status global alone is not a complete retry-safe queue: the worker can die between an external effect and its status update. Decide who detects stale runs and how retries avoid duplicates. Check process startup and permissions separately from child completion. For parallel independent work, see the Work Queue Manager example in T4.4 §3; for recurring work, configure Task Manager rather than a never-ending ad hoc JOB.

### Documentation References
- [JOB command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob)
- [Task Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GTSK)
- [Interoperability productions](https://docs.intersystems.com/irislatest/)

## 5. Accounts for system limits

### Key Points
- String, stream, property, process and platform constraints depend on the relevant type and release.
- Use streams or incremental processing when scalar values are not an appropriate representation.
- Validate boundaries and failure behavior instead of relying on remembered numeric limits.

### Source Theory

#### 5. Understands system limits and constraints

#### Key Points

- **Database limit**: Maximum 15,998 databases per instance
- **Database size**: Up to 32 terabytes with default 8KB block size
- **Process memory**: 256 KB to 2,147,483,647 KB per process (bbsiz parameter)
- **String length**: Maximum string size varies by context and configuration
- **Lock resources**: System-dependent limits on concurrent lock names
- **Routine cache**: 80 MB minimum to 1,020 MB maximum when auto-configured

#### Detailed Notes

##### Overview

Understanding system limits and constraints is essential for designing scalable InterSystems IRIS applications.

##### Database Limits

The absolute limit on the number of databases that can be configured within a single IRIS instance is **15,998**, given sufficient storage space. This limit accommodates even the largest enterprise deployments with extensive data partitioning requirements. Individual database size limits depend on block size - with the default 8KB blocks, databases can grow to **32 terabytes**. Larger block sizes (16KB, 32KB, 64KB) proportionally increase maximum database size, though they also affect memory utilization and I/O patterns. Databases expand dynamically as needed when free storage is available, though administrators can specify maximum size constraints to prevent uncontrolled growth.

##### Process and Memory Constraints

Process-level constraints include maximum per-process memory configurable from 256 KB to 2,147,483,647 KB through the bbsiz parameter. The default value and recommended setting of -1 (which resolves to maximum) eliminates artificial memory constraints for most applications. However, resource-constrained environments or multi-tenant systems may benefit from explicit limits preventing individual processes from consuming excessive memory. String length limits vary by context - strings stored in globals or local variables can be very large, but specific operations or functions may impose practical limits. Developers should consult documentation for context-specific constraints when working with extremely large strings or binary data.

##### Concurrency and Cache Constraints

Concurrency constraints include lock resource limits, which are system-dependent but generally sufficient for normal operations. Excessive lock requests within a single process may indicate design issues requiring refactoring. The routine cache has minimum (80 MB) and maximum (1,020 MB) bounds when using automatic allocation, though manual configuration can override these limits if applications require larger code caches. Shared memory heap (**gmheap**) allocations must accommodate SQL query structures, ECP data structures, and various system needs - applications with large numbers of concurrent SQL queries or extensive ECP configurations require increased gmheap allocation. Understanding these limits during design phase prevents costly refactoring when applications scale. Most constraints are generous and rarely reached in typical applications, but awareness enables proactive planning for exceptional requirements.

#### Documentation References

- [Database Considerations](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_db#GSA_config_db_considerations)
- [Database Total Limit](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_db#GSA_config_db_considerations_total)
- [Maximum Per-Process Memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_mem#GSA_config_mem_max)
- [Configuration Parameter File Reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_intro)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Error Handling**: Understand when to use TRY-CATCH vs $ZTRAP; know compatibility rules
2. **Exception Objects**: Familiarize with %Exception.AbstractException class and THROW command
3. **Performance Monitoring**: Know how to access process information via Management Portal
4. **Memory Configuration**: Understand database cache, routine cache, and per-process memory settings
5. **Process Memory Behavior**: Remember that private memory never deallocates until process exit
6. **System Limits**: Know maximum database count (15,998) and database size (32TB at 8KB blocks)
7. **Memory Troubleshooting**: Recognize <STORE> errors indicate exceeded bbsiz limits
8. **Best Practices**: Use TRY-CATCH for new code, monitor processes regularly, clean up resources

#### Common Exam Scenarios:

- Selecting appropriate error handling mechanism for a given code structure
- Diagnosing performance issues based on process metrics and system indicators
- Calculating appropriate memory allocations for database and routine caches
- Identifying causes of <STORE> errors and selecting resolution strategies
- Determining if system design exceeds architectural limits
- Troubleshooting hung or runaway processes
- Implementing proper resource cleanup in error handlers

#### Hands-On Practice Recommendations:

- Write code using both TRY-CATCH and $ZTRAP error handling
- Deliberately trigger errors and observe exception handler behavior
- Monitor processes via Management Portal while running test applications
- Configure database and routine cache allocations and observe performance impact
- Create processes that approach memory limits to observe <STORE> errors
- Practice using diagnostic tools like ^%SS and $SYSTEM.Process methods
- Experiment with JOB command parameters and background process management
- Review system limits documentation and calculate capacity for hypothetical scenarios

#### Key Documentation Sections to Review:

- GCOS.pdf Chapter 23: "Using TRY-CATCH" (comprehensive error handling)
- GCOS.pdf Appendix B: "Traditional Error Processing" ($ZTRAP and $ETRAP)
- GSA.pdf Chapter 2: "Memory and Startup Settings" (memory configuration)
- GSA.pdf Chapter 19: "Controlling InterSystems IRIS Processes" (process management)
- GSA.pdf Chapter 5: "Configuring Local Databases" (system limits and constraints)

#### Important Command Reference:

- **TRY/CATCH/THROW**: Modern exception handling
- **SET $ZTRAP**: Legacy error trap configuration
- **JOB**: Spawn background processes
- **LOCK**: Concurrency control (related to deadlock avoidance)
- **$SYSTEM.Process methods**: Programmatic process management
- **^%SS**: System statistics utility

#### Common Pitfalls to Avoid:

- Using $ZTRAP within TRY block protected statements (prohibited)
- Assuming process private memory will be deallocated during execution
- Setting database cache to "Initial" (25%) for production use
- Failing to implement error handling in background jobs
- Ignoring system limits when designing large-scale applications
- Not monitoring for <STORE> errors in long-running processes

### Detailed Notes
IRIS types and APIs have defined constraints, and those constraints can differ among strings, streams, properties, client drivers and releases. A property declaration may impose a length or validation rule, but the application should still handle invalid input and check the result of persistence operations.

For large text or binary content, a stream may suit better than a scalar value. Confirm the current limits and runtime behavior in the version's class reference, and test at boundaries with representative data. Do not copy a limit from a different release or type without checking its scope.

#### Design around limits, not around an assumed payload

ObjectScript limits can affect values that arrive through SQL, JSON, or an API as well as values typed in code. The current IRIS General System Limits reference documents a maximum string length of 3,641,144 characters, up to 511 encoded bytes for a global subscript, up to 253 global subscript levels, and a 511 encoded-character global reference limit; the effective character count depends on encoding and collation. These numbers are release documentation, not a promise that a large string is a good payload design. Verify the target release’s table before setting an application contract.

If an uploaded report may exceed the safe in-memory/string size, use a stream and process chunks. If an externally supplied identifier can create an oversized global reference, validate its length and store a stable surrogate key rather than building the entire value into a subscript. If a batch needs hundreds of workers, use a bounded pool and measure process capacity instead of starting one `JOB` per row. Include units—characters, encoded bytes, process memory KB, or workers—and say where each limit comes from. Test near the boundary and one value beyond it, then return a controlled validation error instead of relying on a runtime `<STORE>`, `<SUBSCRIPT>`, or truncation surprise.

#### Worked example — Validate scalar boundaries and choose a stream

For the course's IRIS 2024.1 baseline, the documented maximum scalar string length is **3,641,144 characters**, and a global reference supports at most **253 subscript levels**. Individual properties, drivers and APIs can impose smaller limits; read the release-specific limits before designing a boundary.

For a hypothetical REST field limited to 100 characters, reject 101 before saving to `Demo.Person.Name`, then test 0, 1, 100 and 101 characters and inspect `%Save()` status. Store a multi-megabyte attachment in a suitable character/binary stream instead of concatenating it into a scalar or adding ever more subscript levels. A valid scalar length does not prove a JSON parser, SQL field or external driver can accept the same value. Effective process capacity also depends on configured process limits, operating-system resources and licensing; there is no universal safe job count.

### Documentation References
- [Data types and string values](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_data_types)
- [Stream classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_streams)
- [Process memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AVMEM)
- [General system limits](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_appx_limits)


![T4.1 — sections 1–2: Handles errors deliberately; Diagnoses performance](visual-guide-01.png)

![T4.1 — sections 3–5: Manages process memory; Chooses process execution; Accounts for system limits](visual-guide-02.png)

## Glossary & Cheat Sheet

- **`%Status`** — structured status value used by many IRIS APIs.
- **`$STORAGE`** — process memory available for further allocation.
- **`$ZSTORAGE`** — process memory limit value.
- **Profile** — sampled execution data used to locate time-consuming code.
- **Stream** — incremental representation for large text or binary content.
- **Idempotent job** — retryable work that avoids unintended duplicate effects.

### Visual recap

![T4.1 Glossary & Cheat Sheet | %Status; $STORAGE; $ZSTORAGE; Profile; Stream; Idempotent job](visual-guide-glossary-01.png)

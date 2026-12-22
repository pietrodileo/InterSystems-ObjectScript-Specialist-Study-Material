# T4.1: Writes Defensive Code

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Handles errors deliberately

### Key Points
- Check returned `%Status` and SQL status values; handle exceptions at deliberate boundaries.
- Preserve useful context while avoiding sensitive data in logs and client responses.
- Define cleanup and transaction behavior for every failure path.

### Detailed Notes
IRIS operations can report failure through a returned status, an SQL error code or an exception. These mechanisms are not interchangeable. Check the result using the documented convention for that API. If an exception is caught, decide whether to recover, translate it to an application error or rethrow it after cleanup.

Log enough context to identify the operation and correlate it with a request, but do not expose credentials or unrestricted personal data. Ensure that open transactions, locks, streams and external resources are handled appropriately when execution exits early. Avoid swallowing an error and returning success-shaped output.

### Documentation References
- [Status codes and errors](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_status)
- [Exception handling](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_errors)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

## 2. Diagnoses performance

### Key Points
- Identify the slow operation and collect evidence before changing code or configuration.
- Use SQL plans/statistics, profiling, tracing and system monitoring for their distinct questions.
- Repeat a representative workload after a change and check for regressions elsewhere.

### Detailed Notes
Start with an observed symptom such as latency, throughput, CPU use, I/O, memory or lock waits. Narrow the scope to the request, process, SQL statement or code path. `%SYS.MONLBL`, `^PROFILE`, `^TRACE`, SQL Activity and the Statement Index can provide different evidence about execution.

A candidate optimization should explain the measured bottleneck. A new index may speed reads but increase writes and storage; more parallelism may increase contention. Keep a reproducible baseline and compare the same data shape, parameters and concurrency after the change.

### Documentation References
- [%SYS.MONLBL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl)
- [^TRACE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_trace)
- [SQL performance analysis](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)

## 3. Manages process memory

### Key Points
- Process memory supports local variables and other runtime work; `$STORAGE` and `$ZSTORAGE` describe different aspects.
- Large values, retained references and long-lived processes can change memory demand.
- Diagnose process behavior before raising limits or changing instance memory settings.

### Detailed Notes
`$STORAGE` reports memory still available to the process, while `$ZSTORAGE` represents a process memory limit. Configuration and process-start options can affect the allowed amount. A process that reaches an allocation limit can fail, so observe it during realistic work and account for concurrency at the system level.

Reduce avoidable retention, process large data incrementally where suitable, and ensure long-running jobs release references and resources. Increasing a per-process limit can make a single request succeed while increasing total instance memory pressure when many processes run concurrently.

### Documentation References
- [Process memory in InterSystems products](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AVMEM)
- [JOB command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob)

## 4. Chooses process execution

### Key Points
- Foreground code is coupled to its caller's response and lifetime.
- Background jobs and scheduled work need monitoring, status, retry and cancellation plans.
- A separate process does not automatically provide durable queueing or exactly-once behavior.

### Detailed Notes
Keep request work bounded when the caller must receive a response. Use `JOB`, the Task Manager or interoperability components for background and recurring work when their lifecycle fits the requirement. Decide how work is identified, how an operator sees failures and how a retry avoids duplicate effects.

Background execution introduces separate security, startup, error-reporting and resource considerations. Make input explicit and persist durable work state when losing a process must not lose the task. Avoid treating an unmonitored detached process as a reliable job system.

### Documentation References
- [JOB command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob)
- [Task Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GTSK)
- [Interoperability productions](https://docs.intersystems.com/irislatest/)

## 5. Accounts for system limits

### Key Points
- String, stream, property, process and platform constraints depend on the relevant type and release.
- Use streams or incremental processing when scalar values are not an appropriate representation.
- Validate boundaries and failure behavior instead of relying on remembered numeric limits.

### Detailed Notes
IRIS types and APIs have defined constraints, and those constraints can differ among strings, streams, properties, client drivers and releases. A property declaration may impose a length or validation rule, but the application should still handle invalid input and check the result of persistence operations.

For large text or binary content, a stream may suit better than a scalar value. Confirm the current limits and runtime behavior in the version's class reference, and test at boundaries with representative data. Do not copy a limit from a different release or type without checking its scope.

### Documentation References
- [Data types and string values](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_data_types)
- [Stream classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_streams)
- [Process memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AVMEM)


![T4.1 — sections 1–2: Handles errors deliberately; Diagnoses performance](visual-guide-01.png)

![T4.1 — sections 3–5: Manages process memory; Chooses process execution; Accounts for system limits](visual-guide-02.png)

## Glossary & Cheat Sheet

- **`%Status`** — structured status value used by many IRIS APIs.
- **`$STORAGE`** — process memory available for further allocation.
- **`$ZSTORAGE`** — process memory limit value.
- **Profile** — sampled execution data used to locate time-consuming code.
- **Stream** — incremental representation for large text or binary content.
- **Idempotent job** — retryable work that avoids unintended duplicate effects.

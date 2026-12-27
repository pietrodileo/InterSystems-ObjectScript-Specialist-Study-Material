# T4.4: Implements Concurrency Controls

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Explains application locks

### Key Points
- ObjectScript locks coordinate cooperating processes that use the same lock name.
- A lock request can wait or time out; the caller must check whether it acquired the lock.
- Application locks do not automatically protect code that ignores the locking convention.

### Source Theory

**Concepts in context.** An **application lock** is a named coordination mechanism for application processes that follow the same locking convention. SQL **row locks** protect narrower record scope, while **table locks** cover broader scope and can block more concurrent work. **Lock escalation** changes many fine-grained locks into a broader lock; its behavior and thresholds depend on the configured mechanism. A **deadlock** is a cycle in which processes wait for locks held by one another. After a timed ObjectScript `LOCK`, **`$TEST`** indicates whether the lock attempt succeeded; check it immediately before entering the protected section. Application locks, SQL locks and authorization checks solve different problems.


#### 1. Understands locking mechanism functionality

#### Key Points

- **LOCK command**: Controls concurrent access to shared data resources
- **Lock types**: Exclusive (default), Shared (#"S"), Escalating (#"E")
- **Lock granularity**: Locks apply to nodes and implicitly affect parent/child relationships
- **Lock modes**: Incremental locks, timeout options, automatic unlock
- **Lock table**: System-wide tracking of all locks and waiting requests

#### Detailed Notes

InterSystems IRIS provides sophisticated locking mechanisms through the LOCK command to control concurrent access to data resources. The fundamental concept is that a lock is a named resource (typically matching a global variable name) that processes must acquire before modifying the corresponding data. Locks follow the same naming conventions as variables and can use local-style or global-style names; both are lock-table names, not process-private local variables. When you lock a specific node like ^student(1,2), you have an explicit lock only on that node, but other processes are implicitly barred from locking parent nodes (^student(1)) or child nodes (^student(1,2,3)). This hierarchical lock behavior prevents conflicts across the subscript tree.

The system supports three primary lock types: exclusive (default), shared (#"S"), and escalating (#"E"). Exclusive locks limit a resource to one process, while shared locks allow multiple processes to hold non-conflicting locks simultaneously. An existing shared lock prevents other processes from applying an exclusive lock, and vice versa. However, a process can upgrade its own shared lock to exclusive. Escalating locks provide automatic lock escalation when the number of locks at a subscript level reaches the threshold (default 1000), automatically locking the parent node to prevent lock table overflow.

Lock operations use three indicators: no character (unlock all prior locks then lock), + (incremental lock without unlocking), and - (unlock/decrement). The timeout parameter (specified as :seconds) is critical for preventing process hangs; without a timeout, lock requests wait indefinitely. For a LOCK with an explicit timeout, $TEST is set to 1 on success and 0 on timeout; without a timeout, do not use $TEST as an acquisition result. The lock table maintains system-wide information about all locks including exclusive/shared counts, escalating status, delock state, and waiting processes. Locks are automatically released when a process terminates, and within transactions, unlocks may be deferred until commit/rollback.

#### Documentation References

- [LOCK Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)
- [Lock Basics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_lockbasics)

### Detailed Notes
Use an application lock to coordinate a critical section over a shared business resource. All code paths that can read or change that resource must follow a compatible locking convention. Choose a stable lock name, set a sensible timeout where waiting must be bounded, and check the result before entering the protected section.

Release the lock when protected work is finished and ensure cleanup occurs on every exit path. Keep the critical section short. A lock establishes coordination among participants; it does not replace database constraints, transaction handling or authorization, and it cannot prevent unrelated direct access by non-cooperating code.

#### Locks coordinate only cooperating code

An application lock is an advisory convention: every writer and reader that needs the protected invariant must use the same lock name and protocol. A writer that ignores the lock can still change the data. Use a name that represents the business resource, such as `^OrderLock(orderID)`, and acquire it before reading values that must remain stable through a write.

A timed exclusive attempt can be written as `LOCK +^OrderLock(id):5`; check `$TEST` immediately because later commands can change it. A leading `+` increments the process’s lock count, and `LOCK -^OrderLock(id)` decrements it. Repeated acquisition requires balanced release. `LOCK` without a name releases locks held by the process; a non-incremental lock command has different replacement behavior from `+`. A shared `#"S"` lock can permit multiple readers while excluding an exclusive holder. Keep the name and mode conventions documented and inspect the lock table or `^$LOCK` through supported diagnostic methods when investigating contention. Never assume a shared lock will protect code paths that do not participate, and never perform slow user or network work while holding a critical lock.

#### Worked example — See advisory locking in two sessions

In session A, outside a transaction:

```objectscript
Lock +^DemoLock(42):5
Write $Test,!
```

In session B:

```objectscript
Lock +^DemoLock(42):1
Write $Test,!
```

Expect A to print 1 and B to print 0 while A holds the incompatible lock. A then executes `Lock -^DemoLock(42)`; repeat B's acquisition and expect 1, then release B's lock. A lock name need not contain stored data, and an uncooperative process can still `Set` a global without requesting that lock. Thus all relevant paths must share the convention. A leading `+` preserves/increments owned locks; `-` decrements the specified count. Argumentless `Lock` broadly releases this process's locks outside a transaction and is unsuitable for a helper that owns only one. `#"S"` permits compatible shared holders; `#"E"` enables escalating lock behavior. Lock names without `^` are not a private local-variable mutex: they participate in a lock-name namespace too. Inspect the Portal lock table or documented `^$LOCK` interface when diagnosing waits.

### Documentation References
- [Locking and concurrency control](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_lockbasics)
- [LOCK command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)

## 2. Uses locks safely

### Key Points
- Acquire locks in a consistent order and keep their duration bounded.
- Check timeout and ownership outcomes; release only locks the process acquired.
- Design for contention, deadlock detection and retry without duplicate side effects.

### Source Theory

#### 2. Applies best practices for lock usage

#### Key Points

- **Always use timeouts**: Prevents indefinite process hangs (LOCK ^data:10)
- **Minimize lock duration**: Acquire locks late, release early to reduce contention
- **Avoid deadlocks**: Avoid uncontrolled shared-to-exclusive upgrades; revalidate after any release/reacquire gap and use consistent lock ordering
- **Use subscripted locks**: LOCK ^student(1) performs better than LOCK ^student
- **Monitor lock table**: Use Management Portal or ^LOCKTAB to diagnose contention

#### Detailed Notes

Best practices for lock usage center on preventing deadlocks, minimizing contention, and maintaining system responsiveness. The most critical practice is always specifying timeout values when acquiring locks. Without timeouts, a LOCK command waits indefinitely if another process holds a conflicting lock, potentially hanging the process. A timeout of 0 makes one attempt and immediately returns, while positive values wait the specified number of seconds. After issuing a lock with timeout, always check $TEST to verify success before proceeding with critical operations.

Deadlock prevention requires understanding the dangerous pattern: requesting an exclusive lock when holding a shared lock. If Process A holds a shared lock on ^data(1) and Process B also holds a shared lock on ^data(1), and both then request exclusive locks with LOCK +^data(1), neither can proceed - each waits for the other to release its shared lock. Do not treat a non-incremental LOCK as an atomic upgrade: it releases prior locks, creates a revalidation gap and can also release unrelated owned locks. Prefer a brief exclusive recheck or a documented upgrade/retry protocol. Consistent lock ordering across all processes also prevents deadlocks: if all processes lock resources in the same sequence (e.g., always lock ^indexA before ^indexB), circular wait conditions cannot occur.

Performance best practices include using subscripted lock names whenever possible (^student(1) rather than ^student) and minimizing lock duration by acquiring locks as late as possible and releasing them as soon as safe. Lock granularity matters: locking at the appropriate level balances concurrency (fine-grained locks allow more parallel operations) against overhead (too many locks consume lock table space). Use escalating locks (#"E") when applying many locks at the same subscript level to prevent lock table overflow. Within transactions, understand that unlocks of non-incremented locks are deferred until transaction commit unless you specify immediate unlock (#"I"). Regular monitoring of the lock table through Management Portal (System Operation > Locks > View Locks) or the ^LOCKTAB utility helps identify contention bottlenecks and deadlock situations before they impact production systems.

#### Documentation References

- [Lock Basics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_lockbasics)
- [Avoiding Deadlocks](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_lockbasics#GAPPS_lockbasics_deadlocks)
- [Managing the Lock Table](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_locktable)

### Detailed Notes
Two processes can deadlock if each holds a lock the other needs. Reduce that risk by acquiring related locks in a consistent order, avoiding long work while holding locks, and limiting nested lock dependencies. Timeouts give the application a chance to report or retry a conflict rather than wait indefinitely.

Keep lock acquisition and release paths easy to inspect. Do not retry a non-idempotent operation blindly after a timeout because the earlier attempt may have produced an effect. Use transactions where database atomicity is required and distinguish an application lock from SQL's automatic row locking.

#### Prevent deadlocks and recheck after lock promotion

Two workers can deadlock if worker A holds `Account(1)` and waits for `Account(2)` while worker B holds `Account(2)` and waits for `Account(1)`. Establish one global acquisition order—such as ascending account ID—and use a bounded timeout. If acquisition fails, release what the routine owns and report a retryable conflict rather than waiting forever. Keep lock scope short and avoid holding a lock across user interaction or remote calls.

| Time | Worker A | Worker B |
| --- | --- | --- |
| 1 | locks account 1 | locks account 2 |
| 2 | requests account 2 | requests account 1 |
| 3 | waits | waits |

For optimistic updates, read a version, prepare the change, then atomically verify that version and write under a documented concurrency mechanism. If the version changed, reload and resolve the conflict; checking first and writing later without protection leaves a race window. A shared-to-exclusive lock transition must revalidate data after the transition. Object concurrency defaults can be set with the persistent-class `DEFAULTCONCURRENCY` parameter; verify the class and release behavior instead of assuming every `%OpenId` is locked. Deferred unlock can keep a lock until transaction end; immediate unlock releases it while the transaction continues. Choose deliberately.

#### Worked example — Protect a short update and detect stale edits

Method-body pattern; `id`/`newValue` are validated arguments, and this example owns no surrounding transaction:

```objectscript
Lock +^DemoEdit(id):5
If '$Test { Return 0 }
Try {
    Set ^DemoValue(id)=newValue
} Catch ex {
    Lock -^DemoEdit(id)
    Throw ex
}
Lock -^DemoEdit(id)
Return 1
```

**Expected result:** 1 after the protected write, 0 on timeout, with targeted release on normal and exception paths. For multiple resources, choose one global acquisition order (for example ascending account IDs) and release all acquisitions owned by the routine if a later acquisition fails.

For stateless optimistic editing, capture a version during the read; at save, acquire a brief exclusive lock and **recheck** that version before changing data/version. The SQL equivalent is an atomic `UPDATE ... WHERE ID=? AND Version=?` and checking the affected-row count; zero means conflict/not found. A shared read lock released before editing does not protect the later write. Dropping a shared lock to request exclusive ownership requires revalidation and is not an atomic upgrade. Inside a transaction, default unlock deferral changes effective lifetime; do not add `#"I"` merely to make locks disappear sooner.

### Documentation References
- [Locking and concurrency control](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_lockbasics)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [Work Queue Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GWORK_intro)
- [LOCK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)
- [LOCK (SQL)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_lock)

## 3. Chooses row and table locking

### Key Points
- SQL writes ordinarily lock affected rows for the transaction; table locks protect a broader scope.
- Automatic lock escalation is configurable and can increase contention when scope becomes broader.
- Choose scope from correctness and workload evidence, not from a fixed rule.

### Source Theory

#### 3. Selects between row-level and table-level locks appropriately

#### Key Points

- **Row-level locks**: SQL default; lock individual records for high concurrency
- **Table-level locks**: Lock escalation at threshold (default 1000 locks)
- **Lock threshold**: Configurable via $SYSTEM.SQL.Util.SetOption("LockThreshold")
- **Transaction locks**: Automatic locking for INSERT, UPDATE, DELETE operations
- **Lock escalation**: Prevents lock table overflow by escalating to parent node

#### Detailed Notes

InterSystems IRIS automatically manages the choice between row-level and table-level locks during SQL operations, with the ability to configure the escalation threshold based on application requirements. Row-level locking is the default for SQL DML operations (INSERT, UPDATE, DELETE) within transactions. Each row modification acquires a lock on the unique data value, allowing high concurrency as different processes can simultaneously modify different rows in the same table. These locks are held for the duration of the transaction to prevent conflicts and ensure data integrity. For example, if a process deletes a unique data value, this value remains locked until the transaction completes, preventing another process from inserting a record with the same value (which could cause a duplicate after rollback).

Lock escalation occurs automatically when the number of row-level locks for a single table exceeds the lock threshold. The default threshold is 1000 locks per table. When the 1001st lock is requested, the system escalates to a table-level lock, releasing all individual row locks and acquiring a single lock on the parent node. This table lock persists for the duration of the transaction, and subsequent row operations increment the table lock count rather than creating new row locks. Lock escalation prevents lock table overflow but reduces concurrency since the entire table is locked rather than individual rows. The lock threshold is configurable using $SYSTEM.SQL.Util.SetOption("LockThreshold",value) which changes both the current system-wide value and the configuration file setting. You can query the current threshold with $SYSTEM.SQL.Util.GetOption("LockThreshold").

Choosing the appropriate lock granularity depends on transaction patterns. Applications with short transactions modifying few rows benefit from row-level locks maximizing concurrency. Batch operations modifying large numbers of rows might benefit from a lower lock threshold or even explicit table-level locks to reduce lock management overhead. However, lowering the threshold too much increases the chance of lock escalation, which blocks other processes from accessing any rows in the table. In ObjectScript, you can use escalating locks explicitly with the #"E" lock type: LOCK +^data(1,1)#"E",+^data(1,2)#"E",... When the threshold is reached, these automatically escalate to ^data(1). Understanding the escalation mechanism allows developers to design applications that balance concurrency needs against lock table size constraints. The %NOLOCK restriction argument in SQL statements bypasses automatic locking when you have external lock management or read-only operations.

#### Documentation References

- [INSERT Transaction Locking](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_insert#RSQL_insert_transaction)
- [Transaction Size and Lock Threshold](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_modify#GSQL_modify_transaction_size)
- [LockThreshold Configuration](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_LockThreshold)

#### 4. Uses Work Queue Manager for parallel processing (supplementary source topic)

#### Key Points

- **Purpose**: Distributes independent work units across a pool of worker jobs for parallel execution
- **Main class**: `%SYSTEM.WorkMgr` — accessed via `$SYSTEM.WorkMgr`
- **Core workflow**: `Initialize()` → repeated `Queue()` → `Sync()` or `WaitForComplete()`
- **Categories**: DEFAULT, SQL, and custom categories control which worker pool handles the work
- **Callbacks**: Setup/Teardown callbacks run once per worker (not per work item) for connection setup, etc.
- **Not for interactive requests**: Designed for CPU-bound or long I/O-bound batch work where parallelism outweighs job-creation overhead

#### Detailed Notes

The Work Queue Manager is InterSystems IRIS's built-in API for parallelizing independent work across multiple background worker jobs. It is fundamentally different from the LOCK-based concurrency control covered earlier in this topic: locks coordinate access to shared data among competing processes, while the Work Queue Manager actively distributes work to achieve parallelism. The primary use cases are CPU-bound batch processing (complex calculations, bulk imports, data transformations), parallelizable I/O (report generation, external API fan-out), and any workload that can be decomposed into independent units with no shared mutable state. Because each work unit runs in a separate worker job, the work must be thread-safe and independent — shared variables from the caller are NOT available inside the worker unless explicitly passed as arguments. The API is accessed through `$SYSTEM.WorkMgr`, which returns an instance of `%SYSTEM.WorkMgr`.

Create a queue with the documented %SYSTEM.WorkMgr constructor (or the supported legacy initialization API), submit independent units through Queue(), and check the returned status. Call Sync() to wait for completion and inspect its status. WaitForComplete is a legacy completion name with the documented qspec/errorlog parameter shape, not an extra timeout. Do not assume WaitOne(timeout) or %OnGetResultInfo() is a supported completion API.

Categories and worker counts control the available parallelism. Configure categories with the supported administrative APIs for the target release; do not treat the first Initialize argument as an assumed category. Setup and TearDown callbacks run per worker and must be specified before queueing work. Pass all required inputs explicitly, clean up each worker item, and inspect the synchronization status. A work queue is not, by itself, a durable business retry/checkpoint mechanism.

#### Documentation References

- [Introduction to the Work Queue Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GWORK_intro)
- [About Worker Jobs](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GWORK_jobs)
- [Using Callbacks](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GWORK_using_callbacks)
- [Specifying Setup and Teardown Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GWORK_setup_teardown)
- [Managing Categories](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GWORK_categories)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Lock Fundamentals**: LOCK command syntax, lock types (exclusive/shared/escalating), timeout usage
2. **Hierarchical Locking**: Understand parent/child node lock relationships and implicit locking
3. **Deadlock Prevention**: Avoid uncontrolled shared-to-exclusive upgrades; revalidate after any release/reacquire gap and use consistent lock ordering
4. **Lock Table Management**: View locks via Management Portal and ^LOCKTAB utility
5. **Row vs Table Locks**: Understand automatic escalation at threshold and when to use each
6. **Transaction Behavior**: Locks deferred in transactions, incremental locking, automatic release

#### Common Exam Scenarios:

- Identifying deadlock situations and how to prevent them
- Choosing appropriate lock granularity for different use cases
- Understanding when locks escalate from row-level to table-level
- Debugging lock contention using lock table monitoring tools
- Determining proper timeout values and error handling strategies
- Recognizing lock type indicators (#"S", #"E", #"I", #"D") and their effects

#### Hands-On Practice Recommendations:

- Practice LOCK command with various timeout scenarios and check $TEST
- Create intentional deadlock situations and resolve them
- Use Management Portal to monitor locks during concurrent operations
- Experiment with lock escalation by setting low LockThreshold values
- Test shared vs exclusive locks with multiple Terminal sessions
- Practice incremental locking and observe lock counts in lock table
- Implement transaction-based locking with deferred unlock behavior
- Use ^$LOCK to programmatically query lock information

#### Key Syntax to Memorize:

#### Important Lock Table Monitoring:

- **Management Portal**: System Operation > Locks > View Locks
- **^LOCKTAB utility**: DO ^LOCKTAB (from %SYS namespace)
- **Lock states**: Exclusive, Shared, WaitExclusiveExact, WaitExclusiveParent, WaitExclusiveChild
- **ModeCount values**: Exclusive/n, Shared/n, Exclusive_e, Shared_e, ->Delock

#### Transaction and Lock Interaction:

- Locks within transactions are held until COMMIT or ROLLBACK
- Default unlock behavior in transaction: defers release until transaction end
- Use #"I" for immediate unlock within transaction
- Lock escalation threshold applies to locks per table per transaction
- Automatic locks for INSERT, UPDATE, DELETE unless %NOLOCK specified

### Detailed Notes
Row-level locking permits unrelated rows to be updated concurrently when the transaction and schema allow it. A table-level lock has a wider effect and can block work on rows that are not part of the immediate update. IRIS can escalate SQL locking from rows to a broader scope when a configured threshold is reached; the exact setting and behavior depend on the release and table characteristics.

Review isolation, transaction size and lock behavior with representative concurrent work. Do not use `%NOLOCK` as a general consistency strategy: it changes protection and can expose inconsistent reads or writes. Application locks and SQL row/table locks protect different coordination boundaries.

#### Match lock scope to the operation, then use workers safely

Row-level protection allows unrelated rows to proceed when the SQL statement, isolation level, schema, and application protocol permit it. A table-level exclusive lock affects more transactions and is appropriate only when the operation truly needs table-wide consistency. SQL expresses this as `LOCK table IN EXCLUSIVE MODE`. Test two sessions: one updates a target row while another reads it under the chosen isolation; then compare the effect of the exclusive lock. Lock escalation in SQL and escalating ObjectScript locks are separate mechanisms; `#"E"` can escalate subscripted ObjectScript lock references to a broader parent lock when the configured threshold is reached; it is not the same as a SQL row-to-table escalation rule.

For independent batch units, the Work Queue Manager can schedule work across worker processes. Current documentation describes constructing `%SYSTEM.WorkMgr`, queuing independent units with `Queue()`, and waiting with `Sync()`; worker status failures are returned through the synchronization result/error information. `Setup()` and `TearDown()` can prepare and clean up each worker, and must be specified before queueing work. Do not invent a timeout argument for `Sync()` or assume workers share caller locals. Partition work so two workers do not update the same record without a concurrency strategy, make each unit retry-safe, and inspect the returned status before reporting the batch as complete. Use the exact class signatures for the target release.

#### Worked example — Distinguish SQL locks, unlock deferral and parallel work

In a disposable SQL session with `Demo.Person`, an explicit exclusive table lock uses IRIS syntax:

```sql
START TRANSACTION
LOCK Demo.Person IN EXCLUSIVE MODE
COMMIT
```

Execute the statements in the same session using its supported statement terminators. Compare a concurrent row update while the lock is held, then after COMMIT. Row locks permit finer-grained writers; table locks and escalation introduce wider conflicts according to mode and reader isolation. READ UNCOMMITTED permits dirty reads. `%NOLOCK` bypasses protections and is not a general concurrency fix; object `DEFAULTCONCURRENCY` controls a different object-access default.

For an application lock acquired/released in a transaction, `Lock -^DemoLock(42)` normally defers effective release until the transaction's outer boundary. The `#"I"` unlock modifier requests immediate release and requires a correctness reason. SQL `LockThreshold` and explicit escalating application locks should be inspected with the documented configuration, not assumed to be a universal constant.

The Work Queue Manager is another mechanism: it schedules independent work in worker jobs. In a method where `Demo.Batch.Load(part)` is an implemented retry-safe class method returning `%Status`, a current documented pattern is:

```objectscript
Set queue=##class(%SYSTEM.WorkMgr).%New()
For part=1:1:4 {
    Set sc=queue.Queue("##class(Demo.Batch).Load",part)
    If $SYSTEM.Status.IsError(sc) { Return sc }
}
Set sc=queue.Sync()
Return sc
```

This fragment is illustrative: supply `Demo.Batch.Load` and real independent partitions before running it. Workers do not share caller locals. Register supported Setup/`TearDown` callbacks before queuing; they execute per worker, not per item. Legacy `Initialize()`/`WaitForComplete()` names appear in some references; use the class signature for the deployed version. Neither `Sync()` nor legacy `WaitForComplete()` takes an invented extra timeout. Use the supported category/worker controls and inspect Queue/Sync failures; parallelism does not remove shared-data locking requirements.

### Documentation References
- [SQL table LOCK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_lock)
- [SQL transaction locking](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_update)
- [Lock escalation threshold](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_LockThreshold)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)


![T4.4 — sections 1–3: Explains application locks; Uses locks safely; Chooses row and table locking](visual-guide.png)

## Glossary & Cheat Sheet

- **Application lock** — named lock used by cooperating application processes.
- **Row lock** — SQL lock scoped to an affected record.
- **Table lock** — SQL lock with broader table-level scope.
- **Lock escalation** — transition from multiple fine-grained locks to a broader lock.
- **Deadlock** — processes wait on locks held by one another in a cycle.
- **`$TEST`** — ObjectScript status indicator used after timed lock operations.

### Visual recap

![T4.4 Glossary & Cheat Sheet | Application lock; Row lock; Table lock; Lock escalation; Deadlock; $TEST](visual-guide-glossary-01.png)

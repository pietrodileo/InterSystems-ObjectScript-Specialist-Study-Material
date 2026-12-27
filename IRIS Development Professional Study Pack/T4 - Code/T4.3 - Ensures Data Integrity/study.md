# T4.3: Ensures Data Integrity

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Relates journaling to transactions

### Key Points
- Journaling supports recovery of database changes; a transaction groups changes for atomic outcome.
- Transaction changes are committed or rolled back at a defined boundary.
- Journal configuration, backups and recovery procedures work together but serve distinct purposes.

### Source Theory

**Concepts in context.** A **journal** records database changes for IRIS recovery and operational workflows; it is not the same as a backup and does not undo unrelated external effects. A **transaction** groups database work so it reaches a commit or rollback outcome. **`$TLEVEL`** reports the current ObjectScript transaction nesting level. The outermost **commit** completes the transaction, while **rollback** reverses database changes in the active transaction scope. A database rollback cannot retract an email, payment or other external action already performed; **compensation** is a separate follow-up action designed to address that effect.


#### 1. Understands journaling behavior within transactions

#### Key Points

- **Automatic journaling**: All global updates within transactions are journaled regardless of database journal state
- **TSTART to TCOMMIT**: Transaction boundaries define journaled scope
- **Nested transactions**: Each TSTART increments $TLEVEL, creating nested journaling contexts
- **Commit guarantee**: Changes only committed when outermost TCOMMIT sets $TLEVEL to 0
- **Rollback capability**: Journal entries enable complete transaction rollback to pre-TSTART state

#### Detailed Notes

InterSystems IRIS automatically journals any global update that is part of a transaction, regardless of the global journal state setting for the database in which the affected global resides. This ensures complete transaction integrity and recoverability even for non-journaled databases. When a transaction begins with TSTART, the $TLEVEL special variable increments to track nesting depth. All SET and KILL operations on globals within the transaction are recorded in the journal with transaction markers.

The journal contains specific transaction record types: BT (Begin Transaction) when $TLEVEL was zero, and BTL (Begin Transaction with Level) for nested transactions. During a transaction, journal entries accumulate but actual commitment is deferred until the outermost TCOMMIT decrements $TLEVEL to 0. This deferred commitment allows nested transactions to be individually rolled back while maintaining overall transaction consistency. The journal write cycle ensures that TCOMMIT operations request a flush of journal data to disk, with configurable synchronous commit behavior determining whether the operation waits for disk write completion.

Within transactions, the journal provides both atomicity and durability. If a system crash occurs during a transaction, InterSystems IRIS uses journal entries during startup recovery to roll back any incomplete transactions, ensuring that no partial transaction changes remain in the database. The journal also records transaction markers that identify transaction boundaries, enabling tools like %SYS.Journal.System.GetImageJournalInfo() to analyze transaction history and identify open transactions. This comprehensive journaling of transactional operations is fundamental to ACID compliance in InterSystems IRIS.

#### Documentation References

- [Automatic Journaling of Transactions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal_overview#GCDI_journal_overview_auto)
- [Transaction Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

#### 2. Understands journaling behavior outside transactions

#### Key Points

- **Database journal state**: Journaling controlled by Global Journal State property (Yes/No)
- **Default behavior**: All user-created databases journaled by default
- **System databases**: IRISAUDIT, IRISSYS, USER journaled; IRISLIB, IRISTEMP not journaled
- **IRISTEMP exception**: Operations to temporary globals never journaled
- **Non-transactional updates**: Journaled only if database Global Journal State is Yes

#### Detailed Notes

Outside of transactions, journaling behavior is controlled by the database-level Global Journal State property, which can be either Yes or No. The journaling state is a property of the database, not individual globals. By default, all databases you create are journaled. In newly installed InterSystems IRIS instances, the IRISAUDIT, IRISSYS, and USER databases are journaled by default, while IRISLIB, IRISTEMP, and IRISLOCALDATA databases are not journaled. Operations to globals in IRISTEMP are never journaled; you should map temporary globals to the IRISTEMP database to avoid unnecessary journal overhead.

When a global update occurs outside a transaction, InterSystems IRIS checks the Global Journal State of the database containing that global. If the state is Yes, the SET or KILL operation is journaled. If the state is No, the operation is not journaled. This differs fundamentally from transactional behavior, where updates are journaled regardless of the database journal state. The journal write cycle operates continuously, with journal sync operations triggered every two seconds when the system is idle, or more frequently under active load.

Non-transactional journaling provides crash recovery capability but not atomicity guarantees. If a system crash occurs, journal recovery at startup reapplies all journaled operations since the last write daemon pass, ensuring that committed global updates are preserved. However, without transaction boundaries, there is no automatic rollback of incomplete operations. Operations on local variables, process-private globals, and special variables like $TEST are never journaled, whether inside or outside transactions. Understanding this distinction is critical for designing robust applications that balance data integrity requirements with performance optimization through selective journaling.

#### Documentation References

- [Introduction to Journaling](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal_overview#GCDI_journal_overview_intro)
- [Enabling Journaling](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal_config#GCDI_journal_config_enable)

### Detailed Notes
IRIS journals record database changes for recovery and other operational uses. An explicit transaction groups related database updates so they can be committed together or rolled back. `TSTART`, `TCOMMIT` and `TROLLBACK` control an ObjectScript transaction; `$TLEVEL` indicates nesting depth. Setting a local variable is not reversed by a database rollback.

Journaling does not make every application action transactional. A remote message or filesystem change may need its own coordination and compensation design. Protect journal files and ensure the recovery procedure has the necessary configuration and keys. A mirror is not a replacement for tested backups.

#### A transaction, journal, and local value are different things

An explicit transaction groups supported database updates into a unit whose incomplete work can be rolled back. Journaling records covered global changes and transaction markers for recovery and other operational uses. It is not a second application-level undo log, and `TROLLBACK` does not erase historical journal records.

| Write target | In explicit transaction? | Journal behavior to remember |
| --- | --- | --- |
| global in a journaled database | yes | global changes are journaled; commit/rollback markers support recovery |
| global in a database with journaling disabled | yes | transaction updates can still be journaled; this can increase journal volume |
| global mapped to `IRISTEMP` | yes | `IRISTEMP` Set/Kill operations are not journaled, even in a journal transaction |
| local variable or process-private state | either | not a durable database write and not restored by database rollback |

At crash recovery, IRIS uses journal/database state to recover committed work and deal with incomplete transactions. A runtime `TROLLBACK` changes database transaction state; it does not rewrite the past journal file into a record of no attempt. `TCOMMIT` requests journal data to be written, but waiting for that flush depends on synchronous-commit configuration. Therefore distinguish transaction boundary, journal write, and durable completion. Verify the database’s journaling configuration and the official release documentation before making an operational promise.

#### Worked example — Observe rollback of global data versus local state

Run at `$TLEVEL=0` in a disposable namespace/database configured for ordinary journaled transactional globals:

```objectscript
Set ^DemoTxn("value")="before",localValue="before"
TStart
Set ^DemoTxn("value")="inside",localValue="inside"
TRollback
Write ^DemoTxn("value")," / ",localValue," / ",$TLevel,!
Kill ^DemoTxn("value")
```

**Expected result:** `before / inside / 0`. Rollback restores the transactional database value, not the local variable. Journaled global updates outside an explicit transaction are still journaled under the database/process policy; TCOMMIT is not a prerequisite for journaling. Journal records remain after rollback, with rollback information; a large transaction can span files. WIJ protects physical database write integrity and differs from the transaction journal. Synchronous commit governs waiting for the journal flush, so distinguish a transaction boundary from its durability policy.

### Documentation References
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [TSTART](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctstart)
- [Journaling overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJOURNAL)

## 2. Controls journal volume

### Key Points
- Journal volume depends on write workload, transaction shape and configuration.
- Reduce unnecessary writes and use supported bulk or retention approaches where appropriate.
- Do not disable required journaling to hide a design or capacity problem.

### Source Theory

#### 3. Minimizes journal volume and performance impact

#### Key Points

- **Journal file compression**: Enable CompressFiles setting to minimize disk space (enabled by default)
- **Separate storage devices**: Place journal directories on separate physical drives from databases and WIJ
- **Primary and alternate**: Configure separate primary and alternate journal directories for resilience
- **Temporary globals**: Map transient data to IRISTEMP to avoid journaling overhead
- **Selective journaling**: Disable journaling for databases containing only transient or reconstructible data

#### Detailed Notes

Minimizing journal volume and performance impact requires careful planning of journal configuration and application design. Journal file compression should be enabled using the CompressFiles CPF setting, which is enabled by default for new InterSystems IRIS installations. This significantly reduces the amount of disk space consumed by journal files without impacting recovery capability. For storage architecture, InterSystems recommends placing the primary and alternate journal directories on storage devices that are separated from the devices used by databases and the write image journal (WIJ). While these different devices may be different logical unit numbers (LUNs) on the same storage area network (SAN), the general rule is the more separation the better, with separate sets of physical drives highly recommended.

The major benefits of separating database/WIJ storage from primary and alternate journal storage include isolating journal directories from failures that may compromise the databases, ensuring journaling can continue when the primary directory becomes unavailable, and achieving I/O concurrency that most applications require. The default installation creates a single journal directory as both primary and alternate, but this should be reconfigured as soon as possible after installation. Application design decisions also significantly impact journal volume: map temporary globals and working data to IRISTEMP database, which is never journaled, and consider disabling journaling for databases that contain only transient data or data that can be easily reconstructed from other sources.

Additional optimization strategies include managing journal file retention policies appropriately - only purge journal files that were closed prior to the last known good backup. Set the number of days and number of successful backups after which to keep journal files based on your recovery time objectives and storage capacity. Consider implementing journal archiving to copy journal files to archive storage when they reach maximum size, optionally purging the original after successful archiving. Monitor journal I/O performance through Management Portal metrics and adjust the journal buffer size if needed. The Freeze on error setting should be carefully considered: setting it to Yes prioritizes data integrity over availability by freezing the system if both primary and alternate journal devices fail, while No allows the system to continue with journaling disabled.

#### Documentation References

- [Journaling Best Practices](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal_config#GCDI_journal_config_bestpract)
- [Configuring Journal Settings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal_config#GCDI_journal_config_settings)

### Detailed Notes
Journal volume can grow with the number and size of database changes. Avoid duplicate updates, unnecessary intermediate writes and overly chatty persistence when the business contract permits a more efficient operation. For large changes, plan batch size, transaction duration, downstream effects and recovery requirements together.

Monitor journal generation and disk capacity under representative load. Confirm which databases and facilities are journaled in the deployed configuration. Any change to journaling or retention must preserve the recovery and audit requirements of the application; a faster write path is not a safe optimization if it removes needed recovery evidence.

#### Reduce writes without weakening recovery guarantees

Suppose a batch updates the same order’s progress field 1,000 times but only the final state is useful. If intermediate values are not required for audit or recovery, buffer the progress in process memory and persist a checkpoint at meaningful boundaries. This can reduce global updates and journal volume. If each update is independently meaningful, preserve them in the appropriate durable record instead of collapsing history.

| Strategy | Illustrative effect | Tradeoff |
| --- | --- | --- |
| 1,000 tiny commits | many transaction/journal boundaries | short lock duration, high overhead |
| one large transaction | fewer commits | longer locks and larger rollback/recovery scope |
| bounded batches of 100 | moderate commit count | checkpoint and retry logic needed |

Measure bytes written to journal, commit latency, lock wait, and recovery implications under representative load. Batch size is a design variable, not a universal constant. Do not disable journaling for critical application data merely to reduce volume. Keep remote calls outside the database transaction and avoid repeated writes that do not change the stored value. A volume reduction is acceptable only if the resulting failure and recovery behavior still meets the data-integrity requirement.

#### Worked example — Compare redundant writes with one final update

If intermediate values are not part of the business contract, compute them locally:

```objectscript
; Compute before opening the shortest required transaction.
Set finalValue=0
For i=1:1:1000 { Set finalValue=finalValue+i }
TStart
Set ^DemoBatch("total")=finalValue
TCommit
```

**Expected result:** 500500 with one application global assignment rather than 1,000 successive total updates. Run only on an isolated demo key; real shared totals need a concurrency protocol. Removing redundant writes may reduce journal traffic while preserving recovery, but batch atomicity, callbacks, auditing and retries must still match the contract. Measure journal bytes, commit latency and lock duration. Dedicated fast journal storage, appropriate buffers and planned file switching may help a measured I/O bottleneck; disabling required journaling is not this optimization. Purge journals through supported retention/backup/mirror dependencies, not by deleting whatever files look old.

### Documentation References
- [Journaling and journal files](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJOURNAL)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [Monitoring and operations](https://docs.intersystems.com/irislatest/)

## 3. Manages transactions

### Key Points
- Place related changes inside one deliberate transaction when they must succeed or fail together.
- Commit only after validating required operation results; roll back when the work cannot be completed.
- Keep transaction scope short and define behavior for nested calls and external effects.

### Source Theory

#### 4. Manages transactions effectively

#### Key Points

- **TSTART/TCOMMIT pairing**: Every TSTART must have matching TCOMMIT or TROLLBACK
- **$TLEVEL monitoring**: Track transaction nesting depth (0=no transaction, max 255 levels)
- **Nested transaction support**: Use TSTART within transactions for modular code design
- **Error handling**: Always implement TRY-CATCH with TROLLBACK in CATCH block
- **Lock retention**: Locks acquired in transactions held until outermost TCOMMIT/TROLLBACK

#### Detailed Notes

Effective transaction management begins with proper pairing of TSTART and TCOMMIT commands. TSTART marks the beginning of a transaction and increments $TLEVEL, while TCOMMIT marks successful completion and decrements $TLEVEL. The transaction is only committed when $TLEVEL returns to 0, meaning the outermost TCOMMIT has been executed. Calling TCOMMIT when $TLEVEL is already 0 results in a COMMAND error, so always check transaction state before issuing transaction control commands. InterSystems IRIS supports nested transactions up to 255 levels, allowing modules to issue their own TSTART/TCOMMIT pairs independently of calling code.

Transaction management requires comprehensive error handling. Use TRY-CATCH blocks with TROLLBACK in the CATCH section to ensure transactions are rolled back on errors. TROLLBACK has two forms: TROLLBACK 1 rolls back only the current nesting level and decrements $TLEVEL by 1, while TROLLBACK (without argument) rolls back all transactions and resets $TLEVEL to 0. Be cautious with nested transactions - if you TROLLBACK 1 an inner transaction and then TCOMMIT the outer transaction, the inner rollback is preserved. Conversely, if you TCOMMIT an inner transaction but TROLLBACK the outer transaction, all changes including the "committed" inner transaction are rolled back because actual commitment is deferred until $TLEVEL reaches 0.

Lock management within transactions requires special attention. By default, locks issued within a transaction are held until the end of the transaction, even if explicitly released. This default can be overridden when setting the lock. Transaction suspension using %SYSTEM.Process.TransactionsSuspended() suspends journaling of changes, and TROLLBACK cannot roll back changes made while transactions were suspended. For performance optimization, consider using synchronous commit (%SYSTEM.Process.SynchCommit()) to control whether TCOMMIT waits for journal data to be written to disk. The default is asynchronous (faster but slightly less durable), while synchronous mode ensures durability at the cost of transaction latency. Monitor transaction duration and avoid long-running transactions that hold locks and increase rollback overhead.

#### Documentation References

- [TSTART Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctstart)
- [TCOMMIT Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit)
- [Managing Transactions Within Applications](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

### Detailed Notes
Start a transaction before the changes that form one business operation. Check each API status or SQL result, then commit only when the required work succeeded. If an operation fails, roll back and return a clear outcome. A transaction can protect database state from partial completion, but it does not automatically undo local variable changes or external system actions.

Nested ObjectScript transactions use `$TLEVEL`; changes are not irreversibly committed until the outermost transaction completes. Coordinate transaction ownership across methods so a callee does not unexpectedly commit work owned by its caller. Avoid long network waits while holding database locks or an open transaction.

#### Make transaction ownership explicit

A helper may be called inside a transaction started by its caller. Record the entry level, then ensure the helper closes only the level it opened. Nested `TSTART`/`TCOMMIT` affects `$TLEVEL`; a nested commit does not make its changes durable while an outer transaction remains open. `TROLLBACK 1` rolls back one nested level, while `TROLLBACK` rolls back the full transaction and resets `$TLEVEL` to zero.

| Step | `$TLEVEL` | Outcome |
| --- | ---: | --- |
| caller starts transaction | 1 | outer business operation is open |
| helper starts its level | 2 | helper owns a nested scope |
| helper commits its level | 1 | caller still controls final commit |
| caller rolls back | 0 | both levels’ transactional changes are undone |

Check every returned `%Status` and SQL result; failure does not always throw. On an exception, unwind only the scope your method owns and preserve the original error. Keep user input, network calls, and long waits outside the transaction where possible. If a helper blindly issues full `TROLLBACK`, it can cancel unrelated caller work. If it commits without ownership, it can leave an expected outer rollback impossible. Document transaction ownership in the method contract and test nested call behavior.

#### Worked example — Own only the transaction levels you open

Compile this small helper in a disposable namespace:

```objectscript
Class Demo.Transaction Extends %RegisteredObject
{
ClassMethod Store(key As %String, value As %String)
{
    Set entryLevel=$TLevel
    Try {
        TStart
        Set ^DemoOwned(key)=value
        TCommit
    } Catch ex {
        While $TLevel>entryLevel { TRollback 1 }
        Throw ex
    }
}
}
```

The helper opens and closes one level; if called within an outer transaction, its TCOMMIT does not commit the caller's work. On failure it rolls back only levels above its entry level and rethrows. For object/SQL operations, inspect failure statuses/SQLCODE and convert or handle them before committing; not every failed save throws. Avoid a bare `TRollback` in a reusable helper because it clears the caller's entire transaction. Collect user input and avoid slow external calls before opening the atomic database scope. Transaction rollback alone does not provide direct-global reader isolation; coordinate cooperating readers/writers with appropriate locks.

### Documentation References
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [TCOMMIT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit)
- [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)

## 4. Recognizes rollback behavior

### Key Points
- A rollback can be explicit or occur as part of error and process handling.
- Understand which database updates, local state and external effects are affected.
- Check the final transaction level and surface failure instead of continuing as if committed.

### Source Theory

#### 5. Understands automatic rollback causes and prevention

#### Key Points

- **System crash recovery**: Incomplete transactions automatically rolled back at startup
- **Process termination**: Halting or terminating processes triggers transaction rollback
- **ROLLFAIL errors**: Journal unavailable or corrupted during rollback causes ROLLFAIL
- **Freeze on error**: Configuration determines system behavior when rollback fails
- **Operations not rolled back**: Local variables, $INCREMENT, $SEQUENCE, LOCK operations, namespace changes

#### Detailed Notes

InterSystems IRIS automatically rolls back incomplete transactions in several scenarios. During recovery after a system crash, which occurs as part of InterSystems IRIS startup, the system uses journal entries to roll back any transactions that were in progress at the time of the failure. Noninteractive process termination rolls back incomplete transactions; an interactive Terminal HALT can prompt for commit or rollback. If you terminate a process using the Terminate option from the Processes page of the Management Portal (System Operation > Processes), the system handles rollback differently depending on how the process was initiated: for processes started with the Job command, transactions are automatically rolled back; for user processes, the system prompts whether to commit or roll back incomplete transactions.

ROLLFAIL errors occur when TROLLBACK cannot successfully complete the rollback operation. Common causes include journal files being unavailable, corrupted, or deleted; the database being dismounted during the transaction; or journaling being disabled before database changes were made. The system behavior when a ROLLFAIL occurs depends on the Freeze on error journal configuration setting. If Freeze on error is not set (the default), the process receives a ROLLFAIL error, the transaction is closed, and any locks retained for the transaction are released - this trades data integrity for system availability. If Freeze on error is set, the process halts and the clean job daemon (CLNDMN) retries rolling back the transaction, potentially causing the system to hang while locks remain held - this trades availability for data integrity.

Prevention of rollback failures requires understanding what cannot be rolled back. TROLLBACK does not restore changes to local variables, process-private globals, special variables like $TEST, the current namespace, or LOCK operations. Additionally, $INCREMENT and $SEQUENCE operations on globals are not rolled back - these operations are atomic but not transactional. To prevent ROLLFAIL errors, ensure journaling remains enabled throughout transactions, avoid dismounting databases that contain globals modified in active transactions, maintain adequate disk space for journal files, and configure proper primary and alternate journal directories. When designing applications, structure transactions to be as short as possible, implement proper error handling with explicit TROLLBACK in CATCH blocks, and validate that critical operations completed successfully before committing transactions.

#### Documentation References

- [Rolling Back Incomplete Transactions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal_overview#GCDI_journal_overview_rollback)
- [TROLLBACK Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)
- [Journal I/O Errors](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal_ioerrors)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Transaction vs Non-Transaction Journaling**: Understand that transactional updates are always journaled regardless of database journal state, while non-transactional updates honor the database Global Journal State setting
2. **$TLEVEL Management**: Know that $TLEVEL=0 means no transaction, TSTART increments it, and actual commitment only occurs when TCOMMIT returns it to 0
3. **Nested Transaction Behavior**: Understand that nested transaction commitment is deferred until outermost TCOMMIT, and rolling back outer transactions also rolls back "committed" inner transactions
4. **Journal Volume Optimization**: Recognize strategies including compression, separate storage devices, IRISTEMP for temporary data, and selective database journaling
5. **Rollback Scenarios**: Know the three automatic rollback situations (crash recovery, process halt, process termination) and what operations cannot be rolled back

#### Common Exam Scenarios:

- Predicting $TLEVEL values after sequences of TSTART, TCOMMIT, and TROLLBACK commands
- Identifying which database operations will be journaled in transaction vs non-transaction contexts
- Recognizing proper error handling patterns with TRY-CATCH and TROLLBACK
- Determining the final state of globals and local variables after TROLLBACK operations
- Selecting appropriate journal configuration settings for performance vs integrity requirements
- Understanding ROLLFAIL error causes and system behavior based on Freeze on error setting

#### Hands-On Practice Recommendations:

- Write code with nested transactions and experiment with different TCOMMIT/TROLLBACK combinations
- Create test databases and toggle Global Journal State to observe journaling behavior differences
- Implement error handling with intentional failures to trigger and observe automatic rollback
- Use Management Portal to configure journal settings and monitor journal file creation/rollover
- Practice with $INCREMENT and $SEQUENCE to understand operations that cannot be rolled back
- Simulate ROLLFAIL conditions by disabling journaling mid-transaction
- Examine journal files using ^JOURNAL utility to understand transaction markers (BT, BTL)

#### Key Commands and Variables:

- **TSTART**: Begin transaction, increment $TLEVEL
- **TCOMMIT**: Commit transaction, decrement $TLEVEL (actual commit when $TLEVEL=0)
- **TROLLBACK**: Roll back all transactions, reset $TLEVEL to 0
- **TROLLBACK 1**: Roll back one nesting level, decrement $TLEVEL by 1
- **$TLEVEL**: Transaction nesting level (0=no transaction, max=255)
- **%SYSTEM.Process.SynchCommit()**: Configure synchronous vs asynchronous commit
- **%SYSTEM.Process.TransactionsSuspended()**: Suspend/resume transaction journaling

#### Documentation Quick Reference:

- Data Integrity Guide (GCDI): Sections 5 (Journaling Overview) and 6 (Configuring Journaling)
- ObjectScript Reference (RCOS): TSTART, TCOMMIT, TROLLBACK command reference
- Using ObjectScript (GCOS): Transaction Processing chapter
- Management Portal: System Configuration > Journal Settings for configuration options

### Detailed Notes
An explicit `TROLLBACK` reverses transactional database changes. Errors and exceptions can also lead application or system code to roll back, depending on the operation and handling path. Do not infer the final state solely from an exception message; inspect transaction ownership, status and the documented behavior of the operation involved.

After a rollback, local variables may still contain values calculated before the failure, while persistent changes have been undone. External calls or file writes may also remain. Use clear exception boundaries and compensating actions when a business workflow crosses transactional systems.

#### Rollback has a boundary

A database rollback reverses journaled transactional database changes in its scope. It does not undo an email already sent, an HTTP request already accepted, a file written outside the database, or changes to local variables. `TROLLBACK` at `$TLEVEL=0` does nothing; an unmatched `TCOMMIT` at level 0 is an error. If the operation is “update the account and send a payment request,” define what happens when the remote call succeeds but the database commit fails. An idempotency key, outbox record, or compensating workflow may be needed; a local `TROLLBACK` alone cannot provide distributed atomicity.

| Event | Database transaction | Other state |
| --- | --- | --- |
| explicit `TROLLBACK` | current transaction scope is rolled back | locals and external side effects remain |
| exception caught by application | depends on handler and explicit cleanup | process continues if handled |
| network disconnect | depends on process and transaction cleanup behavior | remote service may already have acted |
| background-job `HALT` | incomplete transaction is rolled back | external systems/files need their own recovery |
| IRIS restart after a crash | startup recovery processes incomplete transactions | external side effects remain uncertain |
| interactive `HALT` | Terminal prompts for commit or rollback | external side effects remain |

A `TSTART` does not give direct global reads SQL-style read-committed isolation; coordinate global readers and writers with a shared lock protocol when the invariant requires it. Halting a background job with an open transaction rolls it back, while halting an interactive Terminal process prompts for commit or rollback. Exception handling and logging routines can have their own rules, so use explicit rollback in application code. Do not treat “logged” as “recovered,” or “request failed” as proof that no remote change occurred. Check the HTTP response and local status, record an idempotent operation state, and reconcile uncertain outcomes. Keep transactions short and make the recovery path explicit for timeout, exception, client disconnect, and process termination.

#### Worked example — Test inner rollback and external-effect boundaries

Start at `$TLEVEL=0` in a disposable journaled database:

```objectscript
TStart
Set ^DemoNested("outer")="keep"
TStart
Set ^DemoNested("inner")="undo"
TRollback 1
Write $TLevel,!
TCommit
Write $Get(^DemoNested("outer"))," / ",$Data(^DemoNested("inner")),!
Kill ^DemoNested
```

**Expected result:** level 1 after inner rollback, then `keep / 0`. Use fresh demo keys so an old inner value does not change the observation. `$INCREMENT`/`$SEQUENCE` global counters are exceptions to ordinary rollback restoration; do not require gapless numbers from them. Local variables, external files, emails and accepted HTTP effects are not restored either. Recovery rolls back incomplete transactions after a crash. A terminated noninteractive owning process has rollback cleanup; a lost network connection alone does not tell you when the process terminates, and interactive Terminal termination has prompts. For remote effects, use idempotency/reconciliation or an outbox design and verify both local and remote outcomes.

### Documentation References
- [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [Exception handling](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_errors)
- [HALT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_chalt)


![T4.3 — sections 1–4: Relates journaling to transactions; Controls journal volume; Manages transactions; Recognizes rollback behavior](visual-guide.png)

## Glossary & Cheat Sheet

- **Journal** — record of database changes used by IRIS recovery and operational workflows.
- **Transaction** — grouped database work that reaches a commit or rollback outcome.
- **`$TLEVEL`** — current ObjectScript transaction nesting level.
- **Commit** — successful completion of the outermost transaction.
- **Rollback** — reversal of database changes in the active transaction scope.
- **Compensation** — follow-up action used to address an external effect that a database rollback cannot undo.

### Visual recap

![T4.3 Glossary & Cheat Sheet | Journal; Transaction; $TLEVEL; Commit; Rollback; Compensation](visual-guide-glossary-01.png)

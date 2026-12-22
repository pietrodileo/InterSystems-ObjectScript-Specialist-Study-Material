# T4.4: Implements Concurrency Controls

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Explains application locks

### Key Points
- ObjectScript locks coordinate cooperating processes that use the same lock name.
- A lock request can wait or time out; the caller must check whether it acquired the lock.
- Application locks do not automatically protect code that ignores the locking convention.

### Detailed Notes
Use an application lock to coordinate a critical section over a shared business resource. All code paths that can read or change that resource must follow a compatible locking convention. Choose a stable lock name, set a sensible timeout where waiting must be bounded, and check the result before entering the protected section.

Release the lock when protected work is finished and ensure cleanup occurs on every exit path. Keep the critical section short. A lock establishes coordination among participants; it does not replace database constraints, transaction handling or authorization, and it cannot prevent unrelated direct access by non-cooperating code.

### Documentation References
- [Locking and concurrency control](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_lockbasics)
- [LOCK command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)

## 2. Uses locks safely

### Key Points
- Acquire locks in a consistent order and keep their duration bounded.
- Check timeout and ownership outcomes; release only locks the process acquired.
- Design for contention, deadlock detection and retry without duplicate side effects.

### Detailed Notes
Two processes can deadlock if each holds a lock the other needs. Reduce that risk by acquiring related locks in a consistent order, avoiding long work while holding locks, and limiting nested lock dependencies. Timeouts give the application a chance to report or retry a conflict rather than wait indefinitely.

Keep lock acquisition and release paths easy to inspect. Do not retry a non-idempotent operation blindly after a timeout because the earlier attempt may have produced an effect. Use transactions where database atomicity is required and distinguish an application lock from SQL's automatic row locking.

### Documentation References
- [Locking and concurrency control](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_lockbasics)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

## 3. Chooses row and table locking

### Key Points
- SQL writes ordinarily lock affected rows for the transaction; table locks protect a broader scope.
- Automatic lock escalation is configurable and can increase contention when scope becomes broader.
- Choose scope from correctness and workload evidence, not from a fixed rule.

### Detailed Notes
Row-level locking permits unrelated rows to be updated concurrently when the transaction and schema allow it. A table-level lock has a wider effect and can block work on rows that are not part of the immediate update. IRIS can escalate SQL locking from rows to a broader scope when a configured threshold is reached; the exact setting and behavior depend on the release and table characteristics.

Review isolation, transaction size and lock behavior with representative concurrent work. Do not use `%NOLOCK` as a general consistency strategy: it changes protection and can expose inconsistent reads or writes. Application locks and SQL row/table locks protect different coordination boundaries.

### Documentation References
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

# T4.3: Ensures Data Integrity

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Relates journaling to transactions

### Key Points
- Journaling supports recovery of database changes; a transaction groups changes for atomic outcome.
- Transaction changes are committed or rolled back at a defined boundary.
- Journal configuration, backups and recovery procedures work together but serve distinct purposes.

### Detailed Notes
IRIS journals record database changes for recovery and other operational uses. An explicit transaction groups related database updates so they can be committed together or rolled back. `TSTART`, `TCOMMIT` and `TROLLBACK` control an ObjectScript transaction; `$TLEVEL` indicates nesting depth. Setting a local variable is not reversed by a database rollback.

Journaling does not make every application action transactional. A remote message or filesystem change may need its own coordination and compensation design. Protect journal files and ensure the recovery procedure has the necessary configuration and keys. A mirror is not a replacement for tested backups.

### Documentation References
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [TSTART](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctstart)
- [Journaling overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJOURNAL)

## 2. Controls journal volume

### Key Points
- Journal volume depends on write workload, transaction shape and configuration.
- Reduce unnecessary writes and use supported bulk or retention approaches where appropriate.
- Do not disable required journaling to hide a design or capacity problem.

### Detailed Notes
Journal volume can grow with the number and size of database changes. Avoid duplicate updates, unnecessary intermediate writes and overly chatty persistence when the business contract permits a more efficient operation. For large changes, plan batch size, transaction duration, downstream effects and recovery requirements together.

Monitor journal generation and disk capacity under representative load. Confirm which databases and facilities are journaled in the deployed configuration. Any change to journaling or retention must preserve the recovery and audit requirements of the application; a faster write path is not a safe optimization if it removes needed recovery evidence.

### Documentation References
- [Journaling and journal files](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJOURNAL)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [Monitoring and operations](https://docs.intersystems.com/irislatest/)

## 3. Manages transactions

### Key Points
- Place related changes inside one deliberate transaction when they must succeed or fail together.
- Commit only after validating required operation results; roll back when the work cannot be completed.
- Keep transaction scope short and define behavior for nested calls and external effects.

### Detailed Notes
Start a transaction before the changes that form one business operation. Check each API status or SQL result, then commit only when the required work succeeded. If an operation fails, roll back and return a clear outcome. A transaction can protect database state from partial completion, but it does not automatically undo local variable changes or external system actions.

Nested ObjectScript transactions use `$TLEVEL`; changes are not irreversibly committed until the outermost transaction completes. Coordinate transaction ownership across methods so a callee does not unexpectedly commit work owned by its caller. Avoid long network waits while holding database locks or an open transaction.

### Documentation References
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [TCOMMIT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit)
- [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)

## 4. Recognizes rollback behavior

### Key Points
- A rollback can be explicit or occur as part of error and process handling.
- Understand which database updates, local state and external effects are affected.
- Check the final transaction level and surface failure instead of continuing as if committed.

### Detailed Notes
An explicit `TROLLBACK` reverses transactional database changes. Errors and exceptions can also lead application or system code to roll back, depending on the operation and handling path. Do not infer the final state solely from an exception message; inspect transaction ownership, status and the documented behavior of the operation involved.

After a rollback, local variables may still contain values calculated before the failure, while persistent changes have been undone. External calls or file writes may also remain. Use clear exception boundaries and compensating actions when a business workflow crosses transactional systems.

### Documentation References
- [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [Exception handling](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_errors)


![T4.3 — sections 1–4: Relates journaling to transactions; Controls journal volume; Manages transactions; Recognizes rollback behavior](visual-guide.png)

## Glossary & Cheat Sheet

- **Journal** — record of database changes used by IRIS recovery and operational workflows.
- **Transaction** — grouped database work that reaches a commit or rollback outcome.
- **`$TLEVEL`** — current ObjectScript transaction nesting level.
- **Commit** — successful completion of the outermost transaction.
- **Rollback** — reversal of database changes in the active transaction scope.
- **Compensation** — follow-up action used to address an external effect that a database rollback cannot undo.

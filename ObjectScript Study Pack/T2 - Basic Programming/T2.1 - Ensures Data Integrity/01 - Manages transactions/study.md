[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T2.1: Ensures Data Integrity

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T2.1.html). Reference links require internet access.

## 1. Manages transactions

![T2.1 visual summary of sections 1–3: 1. Manages transactions; 2. Manages rollbacks; 3. Describes how LOCKs enforce concurrency](../visual-guide-01-v2.png)

*This diagram covers sections 1–3; use the matching numbered panel for this page.* [Chapter diagrams](../visuals.md) · [Technical review notes](../../../visual-technical-notes.md)

### Key Points

- **TSTART**: Begins a transaction and increments $TLEVEL by 1
- **TCOMMIT**: Commits the transaction and decrements $TLEVEL by 1; actual commit occurs only when $TLEVEL returns to 0
- **$TLEVEL**: Special variable tracking transaction nesting depth (0 = no active transaction, max 255)
- **Nested transactions**: Each TSTART/TCOMMIT pair creates a nesting level; inner commits are deferred until the outermost TCOMMIT
- **Journaling**: All global changes within a transaction are journaled automatically, regardless of database journal settings

### Detailed Notes

#### Overview

Transactions in ObjectScript guarantee atomicity: either all changes within the transaction are applied, or none are. The TSTART command marks the beginning of a transaction and increments the $TLEVEL special variable. TCOMMIT marks the end of a successful transaction and decrements $TLEVEL. The actual commit to the database only happens when $TLEVEL reaches 0, meaning the outermost transaction has completed.

#### Basic Transaction Pattern

```objectscript
 TSTART
 TRY {
     SET ^Data("account", 1001, "balance") = ^Data("account", 1001, "balance") - 500
     SET ^Data("account", 1002, "balance") = ^Data("account", 1002, "balance") + 500
     TCOMMIT
 }
 CATCH ex {
     TROLLBACK
     WRITE "Error: ", ex.DisplayString(), !
 }
```

#### See the journal and the transaction boundary separately

The journal records changes for recovery. A transaction identifies which changes belong together. In an ordinary local database with journaling disabled, transactional global SET and KILL operations are still journaled. IRISTEMP operations are excluded even inside a transaction. The database determined by the global mapping controls which case applies.

![Journaling for ordinary local databases with the setting enabled or disabled, and for temporary storage, inside and outside a transaction.](../worked-journal-matrix.png)

Use a transfer from A to B as an atomic unit. With A at 500 and B at 200, transferring 100 should leave 400 and 300 after commit. If the debit succeeds and the credit fails, roll back the debit as well. If the write is an object save, check its returned `%Status` and route failures into the rollback path. Record an error that must survive after the rollback, or use a sink with its own explicit lifecycle.

![The debit and credit inside one boundary, with final balances shown for successful commit and rollback after a failed credit.](../worked-transfer-atomicity.png)

[Journaling overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal) · [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

#### Nested Transactions

InterSystems IRIS supports nested transactions up to 255 levels. Each TSTART increments $TLEVEL, and each TCOMMIT decrements it. The key concept is that inner TCOMMIT calls do not actually commit data -- commitment is deferred until $TLEVEL reaches 0.

```objectscript
 WRITE "$TLEVEL = ", $TLEVEL, !   // 0
 TSTART
 WRITE "$TLEVEL = ", $TLEVEL, !   // 1
 SET ^Data("outer") = "value1"
 TSTART
 WRITE "$TLEVEL = ", $TLEVEL, !   // 2
 SET ^Data("inner") = "value2"
 TCOMMIT                           // $TLEVEL back to 1 (not yet committed)
 TCOMMIT                           // $TLEVEL back to 0 (all changes committed)
```

This design allows modular code where called methods can issue their own TSTART/TCOMMIT without knowing whether the caller already started a transaction.

#### Follow an inner commit through a later rollback

Suppose levels 1, 2 and 3 write A, B and C respectively. A `TCOMMIT` at level 3 closes that level and leaves B and C pending at level 2. A `TROLLBACK 1` at level 2 then undoes B and C together. The final `TCOMMIT` at level 1 commits A. The code that entered with a caller-owned transaction should close only the scope it owns.

![Three transaction levels writing A, B and C, followed by inner commit, one-level rollback and outer commit.](../worked-nested-writes.png)

A successful `%Save()` inside an open transaction can already have made persistent writes. Returning from a method or a REST handler can leave the IRIS process alive. Use `$TLEVEL` to verify the transaction boundary and close it explicitly in the owning code. Process exit is a separate lifecycle event and rolls back unfinished transaction work. SQL transaction commands have their own rules, as discussed in §6.

![A save, a method return and the eventual outcome of the owning transaction, with process exit listed separately.](../worked-save-and-process.png)

[TCOMMIT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit) · [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback) · [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

#### Transaction errors: use the complete error name

`<TRANSACTION>` is not the standard name for every transaction failure. Diagnose the exact error and the command that raised it:

| Situation | Actual result | What to check |
| --- | --- | --- |
| `TCOMMIT` when `$TLEVEL=0` | `<COMMAND>` with `*NoTransaction` in `$ZERROR` | An extra commit, a missing start, or a commit after full rollback |
| A 256th nested `TSTART` | `<TRANSACTION LEVEL>` | Unbalanced starts or recursive calls opening transactions |
| `TROLLBACK` when `$TLEVEL=0` | No operation | Different from an extra `TCOMMIT` |
| Timed ObjectScript `LOCK` cannot be acquired | `$TEST=0` | Handle contention explicitly; this is not a transaction exception |

Assuming `$TLEVEL=0`, this deliberately incorrect sequence raises `<COMMAND>`:

```objectscript
 TSTART
 TROLLBACK                       // Ends ALL transaction levels
 TRY {
     TCOMMIT                    // No transaction remains
 } CATCH ex {
     WRITE ex.DisplayString(), !
     WRITE "$TLEVEL = ", $TLEVEL, !
 }
```

A `CATCH` does not by itself roll back changes or release explicit locks. Define who owns the transaction and clean up resources acquired by this unit of work. Examples using full `TROLLBACK` here assume no caller-owned outer transaction. See [TCOMMIT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit), [$TLEVEL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vtlevel), and [system errors](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_system).

### Documentation References

- [Transaction Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)
- [TSTART Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctstart)
- [TCOMMIT Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit)
- [Transaction Levels and Errors](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vtlevel)

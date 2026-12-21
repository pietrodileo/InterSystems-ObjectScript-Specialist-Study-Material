[All topics](../../index.md) · [Practice quiz](quiz.md)

# T3.1: Differentiates Storage Media

[Further Insights from the Exercises](<Approfondimenti esercizi/README.md>)

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T3.1.html). Reference links require internet access.

### Contents

1. [Differentiates between PPGs, variables, temporary globals, and globals](#1-differentiates-between-ppgs-variables-temporary-globals-and-globals)

[Glossary & Cheat Sheet](#glossary--cheat-sheet)

### Visual study guide — section 1

![T3.1 visual summary of section 1: 1. Differentiates between PPGs, variables, temporary globals, and globals](visual-guide-01.png)

[View all chapter diagrams](visuals.md) · [Technical review notes](../../visual-technical-notes.md)

## 1. Differentiates between PPGs, variables, temporary globals, and globals

### Key Points

- **Local variables**: Process-scoped, lost when the process ends or QUIT is issued from the stack level
- **Process-Private Globals (PPGs)**: `^||name` syntax, visible only to the owning process, automatically cleaned up on process termination
- **Temporary globals**: `^CacheTempXxx` or `^IRIS.Temp\*` globals stored in IRISTEMP database, visible to all processes, cleared on system restart
- **Globals**: `^name` syntax, persistent data stored in databases, journaled, replicated, survive restarts
- **Key distinction**: Journaling and replication only apply to persistent globals in journaled databases
- **Performance**: PPGs and temporary globals avoid journaling overhead; local variables are fastest (in-memory only)

### Detailed Notes

#### Overview

InterSystems IRIS provides four distinct categories of data storage, each with different scope, lifetime, and visibility characteristics. Choosing the right storage medium is critical for application performance, correctness, and data integrity. The exam expects you to know when to use each type and understand their behavioral differences.

#### Local Variables

Local variables exist only within the current process memory (symbol table). They are the fastest form of storage because they never touch disk. Variables created with `SET` in a routine or method are local by default. They persist for the lifetime of the process unless explicitly killed or scoped with the `NEW` command. When `NEW` is used, the variable is stacked and restored when the execution level returns. Local variables are ideal for intermediate calculations, loop counters, and temporary data that does not need to survive beyond the current execution context.

```objectscript
SET name = "John"
SET count = 42
// These exist only in this process's symbol table
KILL name  // explicitly remove
```

#### Process-Private Globals (PPGs)

Process-Private Globals use the `^||` prefix (two pipes) and behave like globals in terms of subscript structure, but are visible only to the process that created them. They are stored in a process-private area and are automatically cleaned up when the process terminates. PPGs are **not journaled**, **not replicated**, and **not visible** to other processes. They are ideal for storing large intermediate result sets that exceed what local variables can comfortably hold, particularly when you need subscripted array structures.

```objectscript
// Process-Private Global - only this process can see it
SET ^||tempResults(1) = "First result"
SET ^||tempResults(2) = "Second result"
// Automatically cleaned up when process ends

// Can also use extended syntax with a database reference
SET ^|"^"|myPPG(1) = "value"
```

PPGs are particularly useful in SQL query processing, custom sort operations, and any scenario requiring large temporary data structures that should not interfere with other processes or persist beyond the current session.

#### Temporary Globals

Temporary globals are stored in the IRISTEMP database and use naming conventions like `^CacheTempXxxxx` or `^IRIS.Temp.*`. Unlike PPGs, temporary globals are **visible to all processes**, making them suitable for inter-process communication of transient data. They are **not journaled** and are **cleared when the system restarts**. The IRISTEMP database is specifically optimized for temporary storage with no journaling overhead.

```objectscript
// Temporary global - visible to all processes, cleared on restart
SET ^CacheTempMyApp($JOB, "key") = "shared temp value"

// Common pattern: use $JOB to partition by process
SET ^IRIS.Temp.MyApp($JOB, 1) = "process-specific temp data"

// Clean up when done (good practice even though restart clears them)
KILL ^CacheTempMyApp($JOB)
```

Because temporary globals are visible to all processes, the common practice is to include `$JOB` (process ID) as a top-level subscript to prevent collisions between processes.

#### Persistent Globals

Persistent globals (regular globals with `^` prefix) are the fundamental storage mechanism in InterSystems IRIS. They are stored in databases on disk, survive system restarts, and can be journaled and replicated. When stored in a journaled database, all changes are recorded in the journal for recovery purposes. In mirrored environments, journaled global changes are replicated to mirror members.

```objectscript
// Persistent global - survives restarts, journaled, replicated
SET ^Patient(12345, "Name") = "Smith, John"
SET ^Patient(12345, "DOB") = "1985-03-15"
// This data persists until explicitly removed
```

#### Comparison Summary

| Feature | Local Variables | PPGs (^||) | Temp Globals (^CacheTemp\*) | Globals (^name) |
| --- | --- | --- | --- | --- |
| Scope | Process only | Process only | All processes | All processes |
| Lifetime | Process/stack level | Process | Until restart | Permanent |
| Journaled | No | No | No | Yes (if DB is journaled) |
| Replicated | No | No | No | Yes (if mirrored) |
| Storage | Memory (symbol table) | Memory/IRISTEMP | IRISTEMP database | Named database |
| Performance | Fastest | Fast | Fast | Standard |

#### Choose scratch storage by visibility, lifetime and memory

A local list lives in process-private memory. A process-private global such as `^||Scratch` can hold a larger private working set in IRISTEMP across routine calls. A shared temporary global mapped into IRISTEMP can be seen by other authorized processes. Both IRISTEMP options have different rollback behavior from journaled persistent data. Clean up scratch state in a long-lived process when the work finishes.

![Four storage choices compared by visibility, lifetime and journaling.](worked-storage-choices.png)

In a test namespace, have A store the same payload in a local list, a PPG and a known shared temporary global. Test access from another process, then end A and check what remains. A comparison of private memory usage requires the same payload and operations for both local and PPG cases. Encoded lists can group fields inside scratch nodes, and chunking can bound individual value sizes. [Temporary globals and IRISTEMP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_tempgbl) · [Journaling overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal)

### Documentation References

- [Global Structure](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_structure)
- [Process-Private Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_structure)
- [Variables in ObjectScript](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables)
- [Temporary Globals and IRISTEMP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_structure)

## Exam Preparation Summary

### Critical Concepts to Master:

1. **PPG syntax**: `^||name` prefix distinguishes process-private globals from regular globals
2. **Visibility**: Local variables and PPGs are process-scoped; temporary and persistent globals are visible to all processes
3. **Journaling**: Only persistent globals in journaled databases are journaled; PPGs and temp globals are never journaled
4. **Lifetime**: Local variables die with the stack level or process; PPGs die with the process; temp globals die on restart; globals persist forever
5. **IRISTEMP database**: Special non-journaled database used for both temporary globals and PPGs
6. **Performance implications**: Avoiding journaling overhead with PPGs and temp globals for transient data

### Common Exam Scenarios:

- Choosing the right storage medium for a given use case (e.g., large intermediate result set visible only to one process = PPG)
- Identifying which storage types survive a system restart (only persistent globals)
- Determining which storage types are journaled and replicated (only persistent globals in journaled databases)
- Recognizing the `^||` syntax as process-private globals vs `^CacheTemp` as temporary globals
- Understanding why `$JOB` is used as a subscript in temporary globals (process isolation)

### Hands-On Practice Recommendations:

- Create local variables, PPGs, temporary globals, and persistent globals in a Terminal session
- Open two Terminal sessions and verify that PPGs are invisible across processes while temporary globals are shared
- Restart the system and verify which data survives
- Examine the IRISTEMP database in the Management Portal to understand its role
- Practice KILL commands to clean up each storage type
- Use `$ORDER` to iterate over PPGs and temporary globals to understand their subscript structure

## Glossary & Cheat Sheet

### Key terms

- **Local variable**
  - **Lifetime** — Normally tied to the process and the relevant scope.
  - `NEW` — Saves prior bindings and creates a fresh local scope.
  - **Subscripted local** — Stores sparse per-operation data in memory.
- **Process-private global**
  - `^||name` — Refers to a global visible only to its owning process.
  - **Lifetime** — Spans routines in the same process and ends at process exit.
- **Temporary global**
  - **Temporary database mapping** — Places shared scratch data in temporary storage.
  - **Cleanup** — Depends on application ownership and restart behavior.
- **Persistent global**
  - **Regular database mapping** — Lets global data outlive the creating process.
  - **Durability** — Depends on database and journaling configuration.
- **Storage choice**
  - **Visibility and ownership** — Determine which sessions can access and clean up data.
  - `$JOB` — Identifies the current process.
  - `$DATA` — Reports the state of a node.
  - `$GET` — Reads a node with a default.
- **ObjectScript commands**
  - `DO` — Invokes a routine, label or method.
  - `FOR` — Repeats a block or command according to a loop specification.
  - `HANG` — Pauses the current process for a specified duration.
  - `KILL` — Removes a variable or a node and all its descendants.
  - `QUIT` — Leaves the current loop, block or invocation as determined by context.
  - `SET` — Assigns a value to a variable, property or assignable expression.
  - `WHILE` — Repeats the block while its condition holds.
  - `WRITE` — Sends formatted output to the current device.
- **System variables and macros**
  - `$ZERROR` — Reports the last ObjectScript error text.
  - `$ZTIMESTAMP` — Reports UTC date and time with fractional seconds.
  - `$$$OK` — Supplies a success status.

### System methods and functions

- `##class(%Stream.FileCharacter).%New()` — Creates a character stream backed by a file.
- `$DATA(node)` — Reports whether a node has data, descendants, both or neither.
- `$GET(node, default)` — Returns the node value or a default.
- `$INCREMENT(node, amount)` — Atomically adds an amount and returns the new value.
- `$ORDER(node, direction)` — Returns the next or previous sibling subscript.
- `$PIECE(text, delimiter, from, to)` — Returns one or more delimited fields.
- `$ZSTRIP(text, action)` — Removes characters according to class and position rules.
- `stream.LinkToFile(fileName)` — Associates a file stream with a path.
- `stream.ReadLine()` — Reads a line at the current stream position.

Official reference: [Globals and storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_globals).

### Visual recap

![T3.1 Glossary & Cheat Sheet — Key terms and core syntax, 1/2: Local variable; Process-private global; Temporary global; Persistent global; Storage choice; ObjectScript commands; System variables and macros](visual-guide-glossary-01.png)
![T3.1 Glossary & Cheat Sheet — System methods and functions, 2/2: System methods and functions](visual-guide-glossary-02.png)

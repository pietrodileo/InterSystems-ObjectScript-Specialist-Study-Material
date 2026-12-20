# T2.1: Ensures Data Integrity — visual study guides

[Further Insights from the Exercises](<Approfondimenti esercizi/README.md>)

[Chapter contents](index.md) · [Full guide](study.md) · [Practice questions](quiz.md)

Generated learning summaries. Read the full notes for detailed explanations and exact code. [Technical review notes](../../visual-technical-notes.md).

## Focused revision — four worked sheets

These sheets expand the chapter's difficult distinctions with annotated code, expected results, and process/state diagrams. [Open the revision route and copyable examples](revision-examples.md). Snippets assume the stated ownership and transaction conditions; they are not complete application methods.

### 1. LOCK timeout and hierarchy

![Acquisition timeout versus lifetime, no timeout versus :0, and ancestor/descendant/sibling conflicts](visual-guide-lock-timeout-hierarchy.png)

### 2. Cooperative access and release

![Raw reads and writes, incremental counts, deferred unlock, immediate unlock, and explicit-lock cleanup after rollback](visual-guide-lock-cooperation-release.png)

### 3. SQL isolation and table locks

![GetOption IsolationMode and LockThreshold, READ COMMITTED, a two-session %NOLOCK dirty read, and matched SQL table unlock](visual-guide-sql-isolation-table-locks.png)

### 4. Errors, deadlock prevention, and 2PL

![Exact error channels, diagnostic capture before rollback, consistent acquisition order, and valid versus invalid 2PL](visual-guide-errors-deadlock-2pl.png)

## Visual guide — sections 1–3

![T2.1 visual summary of sections 1–3: 1. Manages transactions; 2. Manages rollbacks; 3. Describes how LOCKs enforce concurrency](visual-guide-01-v2.png)

Covers:

- 1. Manages transactions
- 2. Manages rollbacks
- 3. Describes how LOCKs enforce concurrency

## Visual guide — sections 4–6

![T2.1 visual summary of sections 4–6: 4. Describes lock escalation threshold and effect on row locks versus table locks; 5. Differentiates between pessimistic and optimistic concurrency controls; 6. Uses transactions and applies concurrency controls in SQL scripts](visual-guide-02-v2.png)

Covers:

- 4. Describes lock escalation threshold and effect on row locks versus table locks
- 5. Differentiates between pessimistic and optimistic concurrency controls
- 6. Uses transactions and applies concurrency controls in SQL scripts

## Two processes updating the same account

![Two processes request the same account lock. A commits a balance of 120 and releases the lock. B then reads 120 and commits a balance of 110, or skips its update if the lock times out.](visual-guide-account-lock-timeline.png)

## Lock modes and lifetime — section 3

![Shared/exclusive compatibility, unlock timing with I and D, and E-type parent/child escalation.](visual-guide-lock-modes-lifetime.png)

Read [section 3](03%20-%20Describes%20how%20LOCKs%20enforce%20concurrency/study.md) for matching unlocks, lock counts, and the request-1001 example.

## SQL locks and the lock table — section 4

![Lock registry versus row/table scope, SQL versus ObjectScript, escalation and NOLOCK for DML and SELECT.](visual-guide-sql-lock-table.png)

Read [section 4](04%20-%20Describes%20lock%20escalation%20threshold%20and%20effect%20on%20row%20locks%20versus%20table%20locks/study.md) for examples, isolation and protection requirements.

[ImageGen prompts and style references](lock-image-generation-prompts.json).

## Glossary & Cheat Sheet

![T2.1 Glossary & Cheat Sheet — Key terms and core syntax, 1/4: Transaction and nesting; Rollback scope; Cooperative lock; Modes and escalation; Optimistic and pessimistic control; SQL transaction controls](visual-guide-glossary-01.png)
![T2.1 Glossary & Cheat Sheet — Key terms and core syntax, 2/4: SQL transaction controls; Deadlock and lifetime; ObjectScript commands; System variables and macros](visual-guide-glossary-02.png)
![T2.1 Glossary & Cheat Sheet — Key terms and core syntax, 3/4: System variables and macros; SQL statements and clauses](visual-guide-glossary-03.png)
![T2.1 Glossary & Cheat Sheet — System methods and functions, 4/4: System methods and functions](visual-guide-glossary-04.png)


[Open the text recap](study.md#glossary--cheat-sheet).

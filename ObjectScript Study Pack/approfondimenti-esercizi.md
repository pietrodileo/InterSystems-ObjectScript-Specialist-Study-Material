# Further Insights from the Exercises

[General index](index.md) · [Study Diagrams](visual-index.md)

**22 chapters, 358 individual question analyses, and 66 related learning paths.** The exercise diagrams illustrate the reasoning, the steps to solve each case, and common mistakes.

Each chapter includes a page for every question and three related learning paths. Each question page explains the reasoning, develops a related concept, and offers a variation with a worked solution. It also includes the original question and explanation for comparison. The two exercise diagrams group the chapter concepts, and the panel guide lists the related questions.

| Chapter | Topic | Related Learning Paths | Individual Analyses |
| --- | --- | --- | --- |
| T1.1 | [Uses Classes](<T1 - Manages Data Model/T1.1 - Uses Classes/Approfondimenti esercizi/README.md>) | 3 | 18 |
| T1.2 | [Creates Properties and Indexes](<T1 - Manages Data Model/T1.2 - Creates Properties and Indexes/Approfondimenti esercizi/README.md>) | 3 | 18 |
| T1.3 | [Creates ObjectScript Methods](<T1 - Manages Data Model/T1.3 - Creates ObjectScript Methods/Approfondimenti esercizi/README.md>) | 3 | 18 |
| T1.4 | [Uses Complex Structures](<T1 - Manages Data Model/T1.4 - Uses Complex Structures/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T2.1 | [Ensures Data Integrity](<T2 - Basic Programming/T2.1 - Ensures Data Integrity/Approfondimenti esercizi/README.md>) | 3 | 18 |
| T2.2 | [Tracks Application Data](<T2 - Basic Programming/T2.2 - Tracks Application Data/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T2.3 | [Implements Security Features](<T2 - Basic Programming/T2.3 - Implements Security Features/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T3.1 | [Differentiates Storage Media](<T3 - IRIS Features/T3.1 - Differentiates Storage Media/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T3.2 | [Leverages ObjectScript/SQL Features](<T3 - IRIS Features/T3.2 - Leverages ObjectScript - SQL Features/Approfondimenti esercizi/README.md>) | 3 | 17 |
| T3.3 | [Handles Nulls](<T3 - IRIS Features/T3.3 - Handles Nulls/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T3.4 | [Handles Schema Evolution](<T3 - IRIS Features/T3.4 - Handles Schema Evolution/Approfondimenti esercizi/README.md>) | 3 | 17 |
| T3.5 | [Ensures Scalability and Performance](<T3 - IRIS Features/T3.5 - Ensures Scalability and Performance/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T4.1 | [Traverses and Sorts Arrays](<T4 - Functions & APIs/T4.1 - Traverses and Sorts Arrays/Approfondimenti esercizi/README.md>) | 3 | 18 |
| T4.2 | [Manipulates Lists](<T4 - Functions & APIs/T4.2 - Manipulates Lists/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T4.3 | [Manipulates Strings](<T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/README.md>) | 3 | 18 |
| T4.4 | [Mathematical, Logical, and Date/Time Operations](<T4 - Functions & APIs/T4.4 - Mathematical, Logical, and Date - Time Operations/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T4.5 | [Decision and Control Structures](<T4 - Functions & APIs/T4.5 - Decision and Control Structures/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T4.6 | [Executes Methods and Queries Objects](<T4 - Functions & APIs/T4.6 - Executes Methods and Queries Objects/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T4.7 | [Uses APIs for Common Operations](<T4 - Functions & APIs/T4.7 - Uses APIs for Common Operations/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T5.1 | [Uses Troubleshooting Tools](<T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/Approfondimenti esercizi/README.md>) | 3 | 15 |
| T5.2 | [Handles and Logs Runtime Errors](<T5 - Error Handling/T5.2 - Handles and Logs Runtime Errors/Approfondimenti esercizi/README.md>) | 3 | 18 |
| T5.3 | [Diagnoses Common Errors](<T5 - Error Handling/T5.3 - Diagnoses Common Errors/Approfondimenti esercizi/README.md>) | 3 | 18 |

## Methodology and Limitations

The analyses build on the quizzes included in the Study Pack. They include 66 related learning paths and 358 question pages. Each page identifies the original answer separately from the study commentary.

Chapter notes explain specific corrections and link to the official documentation. They flag answers that depend on the IRIS version or configuration. The examples have not been comprehensively tested on IRIS.

The diagrams illustrate concrete examples and state transitions. The Markdown contains the detailed rules. ImageGen produced the diagrams, which are stored with each chapter and linked by relative paths. [Prompt e provenienza](exercise-image-prompts.json).

## Distinctions verified in the documentation

- The point in the caller controls the pass by reference; ByRef/Output in the signature document the intention: [Methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_methods).
- The $LISTNEXT pointer is not a counter and the omitted elements require explicit management: [$LISTNEXT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistnext).
- $ZHOROLOG includes fractional seconds in the time since local midnight: [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog).
- TUNE TABLE updates table statistics, which can affect cached query plans: [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable).
- Dynamic SQL enforces SQL privileges by default. Embedded SQL relies on an explicit application check: [SQL permissions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privileges).
- The read-only mode of the database can produce PROTECT: [Namespaces and Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro).


## Question Coverage

Each quiz question links to its companion page through “Guided Analysis of This Question.” Related questions keep their own analysis so readers can compare the scenarios, common errors, and variations. The diagrams group related questions by concept.

These notes flag contradictions or overgeneralizations in the source about include files, `$CLASSNAME`, optimistic concurrency, successful returns after rollback, SQL caching, and reading complete streams. The examples have not been run on IRIS.

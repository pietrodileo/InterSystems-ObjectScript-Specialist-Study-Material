# IRIS Development Professional question review

Reviewed 23 December 2026 against official InterSystems product documentation. The review covers **382 questions**: 326 imported questions and 56 original scenarios. Every question now has a correct-answer explanation, specific reasons for every incorrect option, and direct official references. There are **1,045 wrong-option explanations** and at least one worked example in each chapter.

## Review results

A revision can clarify an ambiguous premise, repair syntax or an API name, qualify a version-dependent claim, or correct an answer. **190 questions have revised wording, options, type or answer keys; 21 have changed answer keys.** Explanations were rewritten throughout. These counts do not imply that every revised question previously had a wrong key.

| Chapter | Questions reviewed | Questions with revisions | Answer keys changed |
| --- | ---: | ---: | ---: |
| T1.1 | 41 | 24 | 3 |
| T1.2 | 29 | 18 | 4 |
| T1.3 | 16 | 8 | 0 |
| T2.1 | 34 | 12 | 1 |
| T2.2 | 34 | 15 | 1 |
| T2.3 | 14 | 9 | 2 |
| T3.1 | 24 | 9 | 2 |
| T3.2 | 14 | 6 | 0 |
| T3.3 | 34 | 13 | 0 |
| T3.4 | 29 | 12 | 2 |
| T4.1 | 24 | 14 | 0 |
| T4.2 | 29 | 19 | 1 |
| T4.3 | 26 | 15 | 4 |
| T4.4 | 34 | 16 | 1 |
| **Total** | **382** | **190** | **21** |

## Important corrections

- **Mirroring:** IRISAUDIT and other named system databases cannot be mirrored. Separate database replication from external file protection. See [Configuring Mirroring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config).
- **Subscript mappings:** the lower bound is inclusive and the upper bound exclusive. The archive cutover now uses [1900,2020) and [2020,10000). See [Namespace mappings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap).
- **JSON:** a literal dotted key passed to `%Set` is not nested traversal; unsupported APIs and arbitrary bitmap-size estimates were removed. See [Creating and modifying dynamic entities](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_create).
- **Embedded Python:** in-process execution is distinguished from external clients. Short class-reference syntax is qualified for IRIS 2024.2 and later. See [Sharing data between Python and ObjectScript](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_sharedata).
- **SQL:** distinguish routine syntax checking from deferred Embedded SQL compilation, default SQL privilege checking from application authorization, and tuning statistics from actual measurements. See [Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_esql) and [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable).
- **REST:** the documented IRIS specification-first generator uses OpenAPI 2.0, whose reusable schemas are under `definitions`; the generated class set includes specification, dispatch and implementation. See [Creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro).
- **Security:** database encryption does not automatically encrypt native online backup output; application-defined resources should not start with the reserved percent sign. See [Backup and restore](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_backup) and [Using resources](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_using_resources).
- **Control flow and limits:** plain `QUIT` in TRY/CATCH continues after the construct. The current documented global subscript-level limit is 253, subject to encoded key length, rather than the source's obsolete 32. See [TRY/CATCH](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_trycatch) and [General system limits](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_appx_limits).
- **Transactions:** rollback scope, caller ownership, interactive versus non-interactive termination, buffered journal records and remote effects require separate handling. Direct global reads do not gain SQL read-committed isolation merely through TSTART. See [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp).
- **Locks and work queues:** locks are advisory; ObjectScript E-type escalation targets a broader lock-reference parent. The documented SQL command is `LOCK table IN EXCLUSIVE MODE`; DEFAULTCONCURRENCY is the persistent-class parameter. Work Queue Manager completion signatures do not include the invented WaitForComplete timeout. See [LOCK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock) and [AbstractWorkMgr](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?CLASSNAME=%25SYSTEM.AbstractWorkMgr&LIBRARY=%25SYS).

## Traceability and scope

- [Question-by-question record](question-audit.json): every question, its official references and before/after changes to prompt, options, type or key.
- [Official source registry](question-audit-sources.json): 94 distinct official pages, retrieval date and a checksum of the reviewed local page content. The checksums identify the review input; this pack does not redistribute the full documentation pages.
- `sources/exam-prep/`: unchanged original downloads. The source question ID and URL remain attached to each adapted question.

This is a documentation review, not a claim that every illustrative snippet was executed on every IRIS release. The course targets IRIS 2024.1 and later; version-specific syntax is identified where material. Current documentation can describe newer behavior, and the linked latest pages may change. Architecture and CI recommendations are conditional design reasoning rather than platform guarantees. Capacity, latency and index-size claims now require measurement instead of unsupported universal thresholds.

The tutor re-evaluates saved selections against reviewed keys when loading the course. If an old answer has only a boolean result and its key changed, it returns to the pending queue because the selection is unavailable. Study completion, Review progress, drafts and recorded selections remain intact.

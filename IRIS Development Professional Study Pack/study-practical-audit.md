# Study practical coverage review

Reviewed 27 December 2026. All 62 KSA sections have a worked example integrated into the existing Study text; all 382 current practice IDs have a primary Study location below. This is a coverage review against this course bank, not a claim that every possible certification question is covered.

Examples include code/configuration when appropriate and calculations, diagnostic comparisons or acceptance tests for architecture/operations topics. Preconditions and expected observations are stated beside them. Source HTML and the original import manifest remain unchanged. The documented editorial corrections are in [study-editorial-corrections.json](study-editorial-corrections.json); the machine-readable mapping is [study-practical-coverage.json](study-practical-coverage.json).

## Main gaps addressed

- IOPS: expanded name, sustained capacity, operation size, bandwidth/latency distinction and a worked storage forecast (T1.1 §2).
- Mapping: namespace-to-database routing, shared reads and writes, read-only permissions/mounts, boundary tests and migration responsibilities (T1.1 §§1–3).
- CPF: Configuration Parameter File, section syntax, active file versus partial merge, memory units, actions, startup and validation (T2.2 §2).
- Container lab: actual Dockerfile, compilation script, Compose, durable storage and merge file (T2.1 §3 / T2.2 §§1–2).
- ObjectScript/Python: persistent classes, SQL, JSON/streams, debugger/jobs, language boundary, DB-API, error/status handling, REST, transactions and locks.

## Validation results

- All 89 Node tests pass on the publication worktree, including the latest ObjectScript course material.
- All 62 examples render in the 14 IRIS chapters; browser checks cover 320/1440 px, light/dark, no global overflow, and lab links returning HTTP 200.
- A real T2.2 Study PDF download succeeds; PDF parsing checks cover all 62 example headings and the lab links.
- Python files and fenced Python snippets parse; `bash -n`, `docker compose config --quiet`, JavaScript syntax and Git whitespace checks pass.

## Validation limits

The Node content/rendering/PDF checks and Python/shell/Compose static validation are recorded with the implementation. No IRIS server or working Docker engine is available in this authoring environment, so the snippets and image build have not been executed against IRIS. Vendor driver/image versions, licensing, Web Gateway, credentials and TLS require the target environment described by each example. The example lab is for isolated synthetic data, not a production deployment template.

## Question-to-Study mapping

| Chapter | Study section and practical example | Current practice IDs |
| --- | --- | --- |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §1: Read and write through a shared mapping | Q05, Q06, Q07, Q13, Q14 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §2: Calculate storage IOPS capacity | Q09, Q10, Q11, Q12 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §3: Test both sides of a subscript boundary | Q01, Q15, Q16 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §4: Make RPO and RTO observable | Q02, Q08, Q17, Q18, Q19, Q20 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §5: Choose the setting that matches the bottleneck | Q03, Q21, Q22, Q23, Q24 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §6: Rehearse an upgrade with separate code and data | Q25, Q26, Q27, Q28 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §7: Separate recovery records from an audit trail | Q29, Q30, Q31, Q32 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §8: Estimate message retention and purge headroom | Q33, Q34, Q35, Q36 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §9: Budget a reporting freshness target | Q37, Q38, Q39, Q40, Q41 |
| [T1.1](T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/study.md) | §10: Trace authorization for one REST record | Q04 |
| [T1.2](T1%20-%20Architecture/T1.2%20-%20Determines%20Data%20Structures/study.md) | §1: Define serial values and persistent identity | Q01, Q05, Q06, Q23, Q28 |
| [T1.2](T1%20-%20Architecture/T1.2%20-%20Determines%20Data%20Structures/study.md) | §2: Express index intent in class source | Q02, Q07, Q08, Q09, Q22, Q25, Q27 |
| [T1.2](T1%20-%20Architecture/T1.2%20-%20Determines%20Data%20Structures/study.md) | §3: Read the same record as an object and a SQL row | Q10, Q11, Q12 |
| [T1.2](T1%20-%20Architecture/T1.2%20-%20Determines%20Data%20Structures/study.md) | §4: Write and rewind a database-backed text stream | Q03, Q13, Q14, Q15, Q16 |
| [T1.2](T1%20-%20Architecture/T1.2%20-%20Determines%20Data%20Structures/study.md) | §5: Parse JSON, validate its type and iterate an array | Q04, Q17, Q18, Q19, Q20, Q21, Q24, Q26, Q29 |
| [T1.3](T1%20-%20Architecture/T1.3%20-%20Plans%20Data%20Lifecycle/study.md) | §1: Choose set-based aggregation or object behavior | Q01, Q05, Q06, Q07, Q08, Q11 |
| [T1.3](T1%20-%20Architecture/T1.3%20-%20Plans%20Data%20Lifecycle/study.md) | §2: Create and reopen a persistent record with status checks | Q02, Q09, Q10, Q12, Q13 |
| [T1.3](T1%20-%20Architecture/T1.3%20-%20Plans%20Data%20Lifecycle/study.md) | §3: Measure a reproducible workload | Q03, Q04, Q14, Q15, Q16 |
| [T2.1](T2%20-%20Development%20Lifecycle/T2.1%20-%20Uses%20Recommended%20Development%20Tools%20and%20Workflows/study.md) | §1: Connect a local VS Code workspace | Q01, Q05, Q06, Q07, Q08, Q29, Q32 |
| [T2.1](T2%20-%20Development%20Lifecycle/T2.1%20-%20Uses%20Recommended%20Development%20Tools%20and%20Workflows/study.md) | §2: Debug a tiny method and inspect state | Q09, Q10, Q11, Q30 |
| [T2.1](T2%20-%20Development%20Lifecycle/T2.1%20-%20Uses%20Recommended%20Development%20Tools%20and%20Workflows/study.md) | §3: Build an image and persist a development instance | Q03, Q12, Q13, Q14, Q15, Q28, Q33 |
| [T2.1](T2%20-%20Development%20Lifecycle/T2.1%20-%20Uses%20Recommended%20Development%20Tools%20and%20Workflows/study.md) | §4: Match a diagnostic tool to the question | Q02, Q16, Q17, Q18 |
| [T2.1](T2%20-%20Development%20Lifecycle/T2.1%20-%20Uses%20Recommended%20Development%20Tools%20and%20Workflows/study.md) | §5: Document a callable contract beside the code | Q19, Q20, Q21 |
| [T2.1](T2%20-%20Development%20Lifecycle/T2.1%20-%20Uses%20Recommended%20Development%20Tools%20and%20Workflows/study.md) | §6: Start and monitor a separate job | Q04, Q22, Q23, Q24, Q25, Q26, Q27, Q31, Q34 |
| [T2.2](T2%20-%20Development%20Lifecycle/T2.2%20-%20Integrates%20with%20CI-CD%20Pipelines/study.md) | §1: Separate image build, runtime settings and data | Q05, Q06, Q07, Q33 |
| [T2.2](T2%20-%20Development%20Lifecycle/T2.2%20-%20Integrates%20with%20CI-CD%20Pipelines/study.md) | §2: Read a CPF and apply a partial merge | Q01, Q08, Q09, Q10, Q27 |
| [T2.2](T2%20-%20Development%20Lifecycle/T2.2%20-%20Integrates%20with%20CI-CD%20Pipelines/study.md) | §3: Write and run an isolated unit test | Q02, Q11, Q12, Q13, Q14, Q15 |
| [T2.2](T2%20-%20Development%20Lifecycle/T2.2%20-%20Integrates%20with%20CI-CD%20Pipelines/study.md) | §4: Check an integration boundary and its failure path | Q04, Q16, Q17, Q18, Q19 |
| [T2.2](T2%20-%20Development%20Lifecycle/T2.2%20-%20Integrates%20with%20CI-CD%20Pipelines/study.md) | §5: Define a load-test acceptance gate | Q20, Q21, Q22, Q23, Q24 |
| [T2.2](T2%20-%20Development%20Lifecycle/T2.2%20-%20Integrates%20with%20CI-CD%20Pipelines/study.md) | §6: Promote with a recoverable compatibility window | Q03, Q25, Q26, Q28, Q29, Q30, Q31, Q32, Q34 |
| [T2.3](T2%20-%20Development%20Lifecycle/T2.3%20-%20Uses%20Source%20Control/study.md) | §1: Make the source-to-server path reviewable | Q01, Q03, Q05, Q06, Q07, Q08, Q09 |
| [T2.3](T2%20-%20Development%20Lifecycle/T2.3%20-%20Uses%20Source%20Control/study.md) | §2: Import and compile with an explicit status gate | Q02, Q04, Q10, Q11, Q12, Q13, Q14 |
| [T3.1](T3%20-%20Data%20Retrieval/T3.1%20-%20Uses%20Python%20with%20InterSystems%20IRIS/study.md) | §1: Call Embedded Python and cross the language boundary | Q01, Q04, Q05, Q06, Q07, Q08, Q09, Q12, Q14, Q15, Q16, Q17, Q18, Q19, Q20, Q21, Q22, Q23, Q24 |
| [T3.1](T3%20-%20Data%20Retrieval/T3.1%20-%20Uses%20Python%20with%20InterSystems%20IRIS/study.md) | §2: Query from an external Python SQL client | Q02, Q03, Q10, Q11, Q13 |
| [T3.2](T3%20-%20Data%20Retrieval/T3.2%20-%20Connects%20to%20InterSystems%20IRIS/study.md) | §1: Configure JDBC transport and bind a query | Q01, Q02, Q03, Q04, Q05, Q06, Q07, Q08, Q09, Q10, Q11, Q12, Q13, Q14 |
| [T3.3](T3%20-%20Data%20Retrieval/T3.3%20-%20Uses%20SQL%20with%20InterSystems%20IRIS/study.md) | §1: Compare Embedded and Dynamic SQL in a real class | Q01, Q05, Q06, Q07, Q11, Q31 |
| [T3.3](T3%20-%20Data%20Retrieval/T3.3%20-%20Uses%20SQL%20with%20InterSystems%20IRIS/study.md) | §2: Use TOP, object navigation and JSON construction | Q02, Q08, Q09, Q10, Q11, Q33 |
| [T3.3](T3%20-%20Data%20Retrieval/T3.3%20-%20Uses%20SQL%20with%20InterSystems%20IRIS/study.md) | §3: Compare a selective and a broad predicate | Q03, Q12, Q13, Q14, Q15, Q32, Q34 |
| [T3.3](T3%20-%20Data%20Retrieval/T3.3%20-%20Uses%20SQL%20with%20InterSystems%20IRIS/study.md) | §4: Use Statement Index evidence to prioritize work | Q16, Q17 |
| [T3.3](T3%20-%20Data%20Retrieval/T3.3%20-%20Uses%20SQL%20with%20InterSystems%20IRIS/study.md) | §5: Gather statistics after a representative data load | Q18, Q19, Q20, Q21, Q22 |
| [T3.3](T3%20-%20Data%20Retrieval/T3.3%20-%20Uses%20SQL%20with%20InterSystems%20IRIS/study.md) | §6: Guard an Embedded SQL query explicitly | Q04, Q23, Q24, Q25, Q26, Q27, Q28, Q29, Q30 |
| [T3.4](T3%20-%20Data%20Retrieval/T3.4%20-%20Creates%20REST%20Services/study.md) | §1: Implement a complete small REST route | Q01, Q05, Q06, Q07, Q08, Q10, Q11, Q22, Q23, Q25 |
| [T3.4](T3%20-%20Data%20Retrieval/T3.4%20-%20Creates%20REST%20Services/study.md) | §2: Trace a request through API Manager | Q02, Q18, Q28 |
| [T3.4](T3%20-%20Data%20Retrieval/T3.4%20-%20Creates%20REST%20Services/study.md) | §3: Validate authentication, authorization and output separately | Q03, Q12, Q13, Q14, Q15, Q16, Q17, Q24, Q27, Q29 |
| [T3.4](T3%20-%20Data%20Retrieval/T3.4%20-%20Creates%20REST%20Services/study.md) | §4: Describe the example route as an API contract | Q04, Q09, Q19, Q20, Q21, Q26 |
| [T4.1](T4%20-%20Code/T4.1%20-%20Writes%20Defensive%20Code/study.md) | §1: Check returned failures as well as exceptions | Q01, Q05, Q06, Q07, Q10, Q13, Q15, Q18, Q21, Q22, Q24 |
| [T4.1](T4%20-%20Code/T4.1%20-%20Writes%20Defensive%20Code/study.md) | §2: Measure elapsed seconds across midnight | Q03, Q08, Q14, Q23 |
| [T4.1](T4%20-%20Code/T4.1%20-%20Writes%20Defensive%20Code/study.md) | §3: Observe and release a local allocation | Q02, Q09, Q11, Q17 |
| [T4.1](T4%20-%20Code/T4.1%20-%20Writes%20Defensive%20Code/study.md) | §4: Make background retries observable | Q04, Q19, Q20 |
| [T4.1](T4%20-%20Code/T4.1%20-%20Writes%20Defensive%20Code/study.md) | §5: Validate scalar boundaries and choose a stream | Q12, Q16 |
| [T4.2](T4%20-%20Code/T4.2%20-%20Writes%20Secure%20Code/study.md) | §1: Choose a protection layer and test recovery | Q01, Q05, Q06, Q07, Q08, Q09, Q28 |
| [T4.2](T4%20-%20Code/T4.2%20-%20Writes%20Secure%20Code/study.md) | §2: Make an outbound HTTPS request with two error checks | Q10, Q11, Q12, Q29 |
| [T4.2](T4%20-%20Code/T4.2%20-%20Writes%20Secure%20Code/study.md) | §3: Bind values and allow-list SQL structure | Q02, Q13, Q14, Q15 |
| [T4.2](T4%20-%20Code/T4.2%20-%20Writes%20Secure%20Code/study.md) | §4: Dispatch fixed actions and encode browser output | Q03, Q16, Q17, Q18, Q19 |
| [T4.2](T4%20-%20Code/T4.2%20-%20Writes%20Secure%20Code/study.md) | §5: Enforce a resource before protected work | Q04, Q20, Q21, Q22, Q23, Q24, Q25, Q26, Q27 |
| [T4.3](T4%20-%20Code/T4.3%20-%20Ensures%20Data%20Integrity/study.md) | §1: Observe rollback of global data versus local state | Q01, Q05, Q06, Q07, Q15, Q16, Q17, Q19 |
| [T4.3](T4%20-%20Code/T4.3%20-%20Ensures%20Data%20Integrity/study.md) | §2: Compare redundant writes with one final update | Q02, Q08, Q09, Q21 |
| [T4.3](T4%20-%20Code/T4.3%20-%20Ensures%20Data%20Integrity/study.md) | §3: Own only the transaction levels you open | Q03, Q10, Q11, Q13, Q14, Q18, Q22, Q25, Q26 |
| [T4.3](T4%20-%20Code/T4.3%20-%20Ensures%20Data%20Integrity/study.md) | §4: Test inner rollback and external-effect boundaries | Q04, Q12, Q20, Q23, Q24 |
| [T4.4](T4%20-%20Code/T4.4%20-%20Implements%20Concurrency%20Controls/study.md) | §1: See advisory locking in two sessions | Q01, Q05, Q06, Q07, Q08, Q09, Q13, Q15, Q17, Q20, Q23, Q26, Q28 |
| [T4.4](T4%20-%20Code/T4.4%20-%20Implements%20Concurrency%20Controls/study.md) | §2: Protect a short update and detect stale edits | Q02, Q10, Q18, Q25, Q29 |
| [T4.4](T4%20-%20Code/T4.4%20-%20Implements%20Concurrency%20Controls/study.md) | §3: Distinguish SQL locks, unlock deferral and parallel work | Q03, Q04, Q11, Q12, Q14, Q16, Q19, Q21, Q22, Q24, Q27, Q30, Q31, Q32, Q33, Q34 |

## Targeted technical corrections

The previous Study text mixed CPF merge with JSON/XML and an unsupported iris-main merge flag; these were corrected to CPF syntax and the documented merge-file environment variable. Python short class syntax is qualified for the 2024.1 baseline; end-to-end performance is measurement-dependent. ODBC includes DSN-less clients and JDBC security levels are enumerated, not a continuous range. Work Queue Manager completion/callback/category wording and lock upgrade/local-name behavior were corrected; interactive termination is distinguished from background rollback. Tests preserve original source hashes and compare imported lessons through the documented correction ledger.

Official technical references are attached to the relevant Study sections. Key checks use [CPF format](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_cpf), [configuration merge](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_intro), [mapping reads/writes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_skills), [IOPS resource planning](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ARES), [Python conversion rules](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_sharedata), [Work Queue Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GWORK_intro), [LOCK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock) and [rollback](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback).

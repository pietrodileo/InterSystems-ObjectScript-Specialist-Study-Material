# Source review and coverage

Exam scope reviewed 22 December 2026; all 382 practice questions reviewed 23 December 2026. The official InterSystems certification page is the authority for exam scope and exam parameters. InterSystems product documentation is the authority for technical explanations. The exam-prep.es pages are a supplementary, independent topic map and are not treated as verified technical references.

## Exam information

The supplementary index advertises 72 exam questions, a 2.5-hour time limit, and a 65% passing score. The current official certification page lists 65 questions total, including 62 scored and 3 unscored questions, a 2.5-hour time limit, and a 65% passing score. Use the official page for exam logistics.

## Coverage differences

The official KSA chart defines 14 chapters and 62 skill statements. Those skill statements determine the Study Pack structure.

- T1.1 has 10 official skills. The supplementary page's contents list has nine sections and does not list secure REST API design.
- T4.4 has three official skills. The supplementary page adds Work Queue Manager as a fourth section; it can be useful background but is not listed as a T4.4 KSA item.
- The supplementary site advertises 311 practice questions. On 23 December 2026, its 14 downloaded quiz files contained 326 questions. These are now included alongside the 56 original questions, with permission confirmed by the tutor maintainer. Source JSON snapshots and per-question attribution preserve provenance. The active question bank now uses reviewed explanations and corrected keys; see the [question review](question-audit.md), its per-question change record and the official source registry.

## Verification rules

1. Keep the official KSA skill statements traceable from each chapter's numbered Study sections.
2. Link technical explanations to current InterSystems documentation, preferring documentation that applies to IRIS 2024.1 and later.
3. Avoid presenting tuning figures, connection options, API behavior, or deployment defaults as universal unless official documentation supports the exact claim and version.
4. Preserve imported source snapshots for provenance, but use the reviewed answer keys and explanations in Practice and Review. Verify disputed or version-dependent claims in the linked official documentation.
5. Keep original questions and their saved-progress IDs. Record any corrected imported prompt, option, answer key or type in question-audit.json. Provide an explanation for each incorrect option and retain source attribution.

## Technical checks already completed

- The official T1.1 scope includes secure REST API design. Keep it in the chapter even though the supplementary T1.1 contents list omits it.
- InterSystems documentation distinguishes Embedded SQL and Dynamic SQL privilege behavior: Embedded SQL does not enforce SQL privileges and commonly uses `%CHECKPRIV`; Dynamic SQL and JDBC/ODBC enforce privileges at runtime when SQL security is enabled. Explain both the execution mode and the security setting.
- Embedded SQL is compiled, but the default is compilation on first execution; the containing routine can also be compiled with its embedded SQL. Avoid describing it as always compiled at routine compile time.
- Database encryption, journal/audit encryption and backup protection have different scopes. Official documentation states that IRIS online backup files are not encrypted, even when the source database is encrypted; the backup destination needs separate protection.
- InterSystems documentation distinguishes database contents from external filesystem data for mirroring. Avoid broad statements that all stream data is or is not mirrored; identify where the data is stored.
- For tuning and connection configuration, document the diagnostic method and decision factors. Avoid carrying over exact thresholds or security-level tables from the supplementary site without version-specific official evidence.

## Official KSA chapter map

| Chapter | Official area | Skills |
| --- | --- | ---: |
| T1.1 | Determines database storage strategy | 10 |
| T1.2 | Determines data structures | 5 |
| T1.3 | Plans data lifecycle | 3 |
| T2.1 | Uses recommended development tools and workflows | 6 |
| T2.2 | Integrates with CI/CD pipelines | 6 |
| T2.3 | Uses source control | 2 |
| T3.1 | Uses Python with InterSystems IRIS | 2 |
| T3.2 | Connects to InterSystems IRIS | 1 |
| T3.3 | Uses SQL with InterSystems IRIS | 6 |
| T3.4 | Creates REST services | 4 |
| T4.1 | Writes defensive code | 5 |
| T4.2 | Writes secure code | 5 |
| T4.3 | Ensures data integrity | 4 |
| T4.4 | Implements concurrency controls | 3 |

## Primary references by area

### T1 — Architecture

- [Official certification KSA chart](https://www.intersystems.com/certifications/intersystems-iris-development-professional/)
- [Namespaces and databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [Adding mappings to a namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap)
- [InterSystems SQL features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [InterSystems IRIS documentation](https://docs.intersystems.com/irislatest/)

### T2 — Development lifecycle

- [VS Code IDE setup](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AB_idesetup)
- [Source Code File REST API](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCF_intro)
- [Source control integration](https://docs.intersystems.com/irislatest/csp/docbook/Doc.View.cls?KEY=ASC)
- [Running InterSystems products in containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK)
- [Configuration merge in deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy)

### T3 — Data retrieval

- [Introduction to Embedded Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AFL_epython)
- [Deciding how to use InterSystems IRIS with Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GPYDEV_processes)
- [Native SDK for Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=PAGE_python_native)
- [InterSystems SQL features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [Creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)

### T4 — Code

- [^TRACE process tracing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_trace)
- [^%SYS.MONLBL routine performance monitoring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl)
- [InterSystems IRIS documentation](https://docs.intersystems.com/irislatest/)

The official KSA was used to define all 14 chapters and their study-section counts. Each chapter lists its technical references beside the supported concepts. Selected high-impact details received an additional focused check against the linked official documentation; this was not an exhaustive audit of every API behavior across every IRIS release. The corrections and scope differences above record the findings that affect study decisions.


## Study-source completeness review — 23 December 2026

The maintainer explicitly confirmed that permission covers reproduction, editorial adaptation, and redistribution of the English Study pages. The 14 source pages, all 65 numbered sections, and 14 exam-preparation recaps remain archived with their hashes and source mapping. T1.1 is the completed editorial pilot: its nine source sections are consolidated under the stable ten KSA objectives, and its recap is moved to a chapter-level summary. The other 13 chapters still contain the imported source theory pending approval to extend the review. The index and shared quiz viewer remain archived alongside the quiz snapshots. No lesson images occur in these 14 source pages. Spanish translations, authentication/reporting UI, site scripts/styles, and linked third-party documentation are outside this English lesson import.

The source has more numbered sections than the KSA: JDBC and ODBC are combined into T3.2/1; REST creation and implementation choices into T3.4/1; journaling inside/outside transactions into T4.3/1; Work Queue Manager is retained as supplementary material in T4.4/3. T1.1/10 remains the original KSA-only secure REST section. Source recaps remain in their original chapter mappings; T1.1's recap is now separated from its BI concept. This preserves the 62 stable section positions.

All 14 quiz JSON files were fetched again and compare equal as parsed JSON to the archived versions. Source HTML hashes and the exact 65-to-62 mapping are in `sources/exam-prep/study-import-manifest.json`. The importer is `.github/scripts/import-iris-source-theory.py` and operates offline on these snapshots.

The archived source pages preserve the imported wording, including claims that may be inaccurate or release-dependent. Active T1.1 text is an editorial consolidation checked against linked official documentation; this does not certify every API behavior across every release. The other chapters still carry source wording and have not received this editorial review. The implementation plan tracks objective coverage, but the user's staged review instruction requires approval of T1.1 before further chapters are revised. Existing Practice keys and explanations remain unchanged.

## Practice review totals

The 23 December review covers every practice question and supplies 1,045 wrong-option explanations with 94 official source pages. See [question-audit.md](question-audit.md) for the correction summary and scope. This review does not certify every code fragment on every IRIS release.

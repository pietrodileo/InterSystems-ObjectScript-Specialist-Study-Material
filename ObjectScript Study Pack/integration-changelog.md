# Formatting, string replacement and native monitoring integration

Date: 27 December 2026. All additions are in English. These are independently authored educational supplements based on topics reported during certification experience, not official examination questions.

## Sections and examples

| Destination | Added coverage |
| --- | --- |
| T4.3, section 3 | Official signatures and comparison of `$CHANGE`, `$REPLACE` and `$TRANSLATE`; occurrence versus character coordinates; prefix retention; limits, defaults, case, deletion and boundaries; an exercise repairing the third tag. |
| T4.3, section 4 | Concatenation versus template formatting and replacement; `%occMessages` include and compiled macro context; `%1`/`%2`/`%3` association, repeated slots, HTML/JS variants, MessageDictionary method alternative, logging/error use, nested `%S` replacement and its inserted-token pitfall. |
| T5.1, new section 3 | Native metrics/alerts and release-dependent interoperability endpoint; OpenMetrics, counters/gauges, curl, Prometheus YAML, Grafana data source, authentication/authorization, custom application sensor, tool comparison and a dashboard investigation. |
| T5.1, section 1 | Correct PERFMON description and remove the misleading sampling-interval example. |
| T3.5, section 3 | Link continuous monitoring to baselines, SQL plans and controlled profiling, with a small lab gauge read. |

Each affected chapter's Exam Preparation Summary and Glossary & Cheat Sheet now include these concepts. Matching split study pages and chapter/topic indexes are synchronized.

New documented output examples include the Mario/Student message, repeated and reordered numbered slots, the native FormatText method, nested `$CHANGE`, occurrence 2 versus character 5, case-insensitive replacement, zero replacement count on a suffix, start beyond the input, substring deletion, two character-mapping variants, and custom import counter/gauge readings. The three self-contained exercises include worked solutions: repair a selected tag, construct a failure log message, and investigate an empty dashboard.

## Diagrams

Three original PNG figures, reproducible with `.github/scripts/build-objectscript-integration-diagrams.py` (Pillow), are embedded in Study, the split pages, Gallery and PDF:

- T4.3 `worked-placeholder-values.png`: numbered slots and argument association, including a repeated slot.
- T4.3 `worked-replacement-coordinates.png`: character mapping, occurrence selection, character-position selection and prefix differences.
- T5.1 `worked-monitoring-pipeline.png`: IRIS, Prometheus and Grafana responsibilities, data flow and reverse-direction HTTP requests.

The existing overview images are retained as summaries; the added detail appears in the new figures and accompanying text.

## Practice and preservation

- T4.3 Q19–Q26: 8 original questions on repeated numbered slots, includes, occurrence/prefix semantics, character deletion, statement versus call, case-insensitive replacement and the native method alternative.
- T5.1 Q16–Q21: 6 original questions on native endpoints, component responsibilities, counter/gauge models, alert response semantics, custom sensor permissions and controlled profiling.
- Every addition includes plausible alternatives, a correct-answer explanation, a separate reason for each wrong option, official references and an English companion analysis page.
- Downloaded JSON in `originals/quizzes/` is unchanged. Chapter-local `practice-supplement.json` files contain the original entries unchanged plus appended questions. The manifest selects these files. Existing question IDs are preserved.
- Totals: 22 chapters, 95 Study sections, 372 questions (358 original + 14 additions), 94 Study diagrams (49 worked figures), and 44 exercise diagrams. The existing 66 Review cases remain; the new worked exercises are integrated in Study.
- `source_sha256` retains original provenance. `study_sha256` records current T3.5/T4.3/T5.1 guide bytes.

## Technical corrections and limits

- The prompt's three comparative outputs are correct: `cat dog cat cat`, `dog cat cat` and `XYcXYc`.
- `$REPLACE` has optional start/count/case parameters; it is not restricted to replacing all matches. Nonzero `case` means case-insensitive matching.
- `$CHANGE` starts by occurrence and preserves the prefix; it does not share `$REPLACE` argument positions or suffix behavior.
- Replace the old assertion that all ObjectScript string construction requires concatenation: numbered message formatting is a native alternative.
- `$$$FormatText` requires `%occMessages.inc`; it is compiled macro syntax. The native `%Library.MessageDictionary.FormatText()` method does not require that macro include at its call site.
- No documented general sequential `%S`/printf-equivalent formatter was found in the references reviewed. This is not an exhaustive claim about every IRIS product package. The shown workaround is one WRITE statement with two function calls. No unsupported maximum placeholder count is invented.
- `$$Start^PERFMON` reserves slots; its first parameter is not a sampling interval. PERFMON and MONLBL share the MONITOR allocation and cannot collect concurrently.
- The current `irislatest` REST guide lists `/metrics`, `/alerts` and `/interop`. This check does not establish the first IRIS release introducing `/interop`; older installations must be checked against their own release documentation. No cross-version runtime compatibility is claimed.
- Authentication, effective roles, web-application resource checks and database access for custom sensors are distinct. `%DB_USER` is the documented USER-database example, not a universal role requirement. Never prescribe `%All` as a scraper prerequisite.

## Official sources consulted

InterSystems links below are the primary references used for technical review. `irislatest` is a moving reference; use the installed release's matching documentation when implementing the examples.

- [System Macros](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_appx_sysmacros)
- [String Localization and formatting macros](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSTRLOC_intro)
- [%Library.MessageDictionary](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?CLASSNAME=%25Library.MessageDictionary&LIBRARY=%25SYS)
- [$CHANGE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fchange)
- [$REPLACE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_freplace)
- [$TRANSLATE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ftranslate)
- [Monitoring InterSystems IRIS via REST](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_rest)
- [Securing REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_securing)
- [%SYS.Monitor.SAM.Abstract](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?CLASSNAME=%25SYS.Monitor.SAM.Abstract&LIBRARY=%25SYS)
- [PERFMON](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_perfmon)
- [Line-by-line monitoring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl)
- [System Monitor](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_healthmon_sysmon)
- [Prometheus metric types](https://prometheus.io/docs/concepts/metric_types/)
- [Prometheus configuration](https://prometheus.io/docs/prometheus/latest/configuration/configuration/)
- [Grafana Prometheus configuration](https://grafana.com/docs/grafana/latest/datasources/prometheus/configure/)

## Validation

- 86 Node tests pass, including course loading, every question's alternative feedback, manifests/counts, diagram files/dimensions, PDF source coverage and navigation.
- Browser checks at 390 and 1440 CSS pixels cover both updated chapters, loaded diagrams and the appended questions; no global horizontal overflow or JavaScript page errors were observed.
- Complete PDF regenerated through the existing course builder. Sampled new theory, figures and question pages were rendered for visual inspection; this is not a page-by-page audit of the full document.
- No IRIS runtime is available: the ObjectScript examples were neither compiled nor executed. Their expected outputs are documentation-based. No live IRIS, Prometheus or Grafana deployment was performed. Verify the lab sensor, actual authentication/resource policy, exact installed macro limits, response metadata and release-specific endpoint availability in an authorized IRIS environment.
- GitHub Pages rebuilds the full PDF from committed sources during deployment.

## Files changed

Paths below are relative to the repository root. The downloadable full PDF is generated during deployment rather than committed as a binary.

- `.github/scripts/build-objectscript-integration-diagrams.py`
- `ObjectScript Study Pack/README.md`
- `ObjectScript Study Pack/T3 - IRIS Features/T3.5 - Ensures Scalability and Performance/03 - Testing code correctness and performance/study.md`
- `ObjectScript Study Pack/T3 - IRIS Features/T3.5 - Ensures Scalability and Performance/study.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/03 - $REPLACE, $TRANSLATE, $ZSTRIP/study.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/04 - String concatenation/study.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/Q19.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/Q20.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/Q21.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/Q22.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/Q23.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/Q24.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/Q25.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/Q26.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/Approfondimenti esercizi/Domanda per domanda/README.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/index.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/practice-supplement.json`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/quiz.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/study.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/visuals.md`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/worked-placeholder-values.png`
- `ObjectScript Study Pack/T4 - Functions & APIs/T4.3 - Manipulates Strings/worked-replacement-coordinates.png`
- `ObjectScript Study Pack/T4 - Functions & APIs/index.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/01 - Tools for monitoring code performance/study.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/03 - Native REST monitoring, Prometheus and Grafana/study.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/Approfondimenti esercizi/Domanda per domanda/Q16.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/Approfondimenti esercizi/Domanda per domanda/Q17.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/Approfondimenti esercizi/Domanda per domanda/Q18.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/Approfondimenti esercizi/Domanda per domanda/Q19.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/Approfondimenti esercizi/Domanda per domanda/Q20.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/Approfondimenti esercizi/Domanda per domanda/Q21.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/Approfondimenti esercizi/Domanda per domanda/README.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/index.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/practice-supplement.json`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/quiz.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/study.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/visuals.md`
- `ObjectScript Study Pack/T5 - Error Handling/T5.1 - Uses Troubleshooting Tools/worked-monitoring-pipeline.png`
- `ObjectScript Study Pack/T5 - Error Handling/index.md`
- `ObjectScript Study Pack/index.md`
- `ObjectScript Study Pack/integration-changelog.md`
- `ObjectScript Study Pack/manifest.json`
- `ObjectScript Study Pack/practice-distractors.json`
- `ObjectScript Study Pack/visual-index.md`
- `ObjectScript Study Pack/visual-technical-notes.md`
- `README.md`
- `tutor/content.test.mjs`
- `tutor/improvements.test.mjs`

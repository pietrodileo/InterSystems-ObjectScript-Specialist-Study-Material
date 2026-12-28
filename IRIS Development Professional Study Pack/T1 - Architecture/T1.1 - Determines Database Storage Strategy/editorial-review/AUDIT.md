# T1.1 editorial audit — 28 December 2026

## Scope and evidence

Audited study.md, visuals.md, manifest.json, curriculum-map.md, source import manifest, practical coverage metadata, content.mjs, app.mjs Study renderer, PDF model/worker, image metadata and Gallery registration. Read the existing IRIS-DEVELOPMENT-FULL-EXPLANATION-PLAN.md as historical context, not as permission to publish or edit later chapters. The actual chapter has ten numbered objectives; keep all ten, including interoperability, BI and secure REST. Certification terminology follows the repository curriculum; its source of record is the official certification page.

Quality references inspected: ObjectScript T1.1 class lifecycles/storage/inheritance, T1.2 properties/indexes, T2.1 transactions/locks and T4.1 globals. Their useful patterns are selective bold, Key Points, detailed subsections, measured worked examples, compact comparisons and inline figures. Specialist assets explain class/index/lock mechanics; none replaces this chapter's namespace routing, ECP, retention, or mirror architecture. Do not alter those assets.

## Before

- Strengths: ten objectives, substantial pilot explanations, realistic worked examples, mapping boundary correction, useful official links, clear cross-references, intact glossary and quizzes.
- Missing: all ten Key Points blocks and explicit Full explanation presentation. The pilot uses integrated studyContent, so the existing parser bypasses the standard revision bullets and disclosure.
- Prose density: database defaults/mappings, scaling, encryption and BI mix definitions with operational caveats. Use short subsections, decision lists, and narrow comparisons.
- Examples: retain all ten existing named worked examples. Add the requested APP/REPORT/LOOKUP walkthrough with prerequisites, output and mapping-removal consequences. Clarify setup and cleanup of raw-global examples.
- Visual coverage: three existing overview PNGs occur together at the end of objective 10. There are no inline mechanism/worked figures. The glossary image is a separate asset and remains untouched.
- Ambiguities: mappings versus migration; logical versus physical separation; ECP versus sharding; async reporting versus synchronous failover; database permission versus record authorization. Make each distinction explicit in text and labeled flows.
- Correction needed: one retention paragraph says about 123 GiB, while its worked example correctly says 114.4 GiB for 30 million × 4 KiB. Harmonize the units and result.
- Version caveats: mirrored system database exclusions, encryption conversion/backup protection, purge bodies and upgrades require official documentation checks. iKnow must be treated as a release-dependent text-analysis feature, not a universal current deployment recommendation.
- Integration: study.md PNG references supply diagram/Gallery metadata automatically. Duplicating the same reference would produce duplicate entries. Renderer defaults assume 1536 × 1024. PDF uses the existing model, Markdown parser and worker.

## Implementation plan and initial coverage matrix

Every row retains its existing Full Explanation and named worked example, adds 4–6 Key Points, at least one nearby visual, operational reasoning and verified documentation. New code is appropriate only where it proves resolution; other objectives use operational scenarios rather than artificial code.

| Objective (exact existing title) | Main gap | Planned visual / example |
| --- | --- | --- |
| 1. Selects databases for namespaces | defaults, sharing and resolution need visible distinction | namespace/default routing; APP/REPORT/LOOKUP |
| 2. Plans storage for expected growth | capacity versus throughput | capacity budget; sharded query/aggregation |
| 3. Structures globals for mappings | boundaries and cutover need visualization | half-open ranges and physical routing |
| 4. Designs for mirroring | normal/failover and async roles | journal flow, failover gate, excluded dependencies |
| 5. Plans configuration for scale | process/cache/storage bottlenecks | ECP request/cache/coordination flow |
| 6. Plans for upgrades | code separation versus engine upgrade | restore/rehearse/validate decision sequence |
| 7. Includes security in storage design | protection of separate artifacts | database, journals, backups, files and keys |
| 8. Evaluates interoperability | retention and backlog arithmetic | daily ingress, retention, supported purge |
| 9. Evaluates IRIS BI tradeoffs | freshness versus isolation | transactional source to analytical result |
| 10. Designs secure REST access | authentication versus authorization | staged request checks to permitted storage |

Three overview diagrams will group 1–3, 4–7, and 8–10. Preserve the three legacy overview files as historical assets; replace their active study references with technically explicit new summaries. No shared UI changes are needed.

## Verification boundaries

origin/main pulled successfully with --ff-only --autostash; already current. Existing tracked and untracked work is preserved. baseline.json records initial course text hashes. IRIS connector reports connected=false: examples can receive documentary/static review, not runtime certification. Record actual browser/PDF/test results after implementation; do not infer them from the previous pilot's report.

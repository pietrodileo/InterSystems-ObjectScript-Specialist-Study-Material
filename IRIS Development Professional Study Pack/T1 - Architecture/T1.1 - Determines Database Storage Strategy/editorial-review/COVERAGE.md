## Illustrated-card coverage update

Final collection: **8 distinct illustrated cards** (7 new, 1 reused). Existing **16 technical diagrams** are a separate inventory. Historical unused illustrated guides are not active collection members. All ten learning objectives retain their full theory, examples, code and technical diagrams.

| Objective | Illustrated cards | Coverage focus |
| --- | --- | --- |
| T1.1/1 1. Selects databases for namespaces | 1, 2, 6, 8 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/2 2. Plans storage for expected growth | 2, 3, 6, 7 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/3 3. Structures globals for mappings | 1, 6, 8 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/4 4. Designs for mirroring | 4, 7, 8 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/5 5. Plans configuration for scale | 3, 7, 8 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/6 6. Plans for upgrades | 2, 4, 6, 7 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/7 7. Includes security in storage design | 2, 4, 6 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/8 8. Evaluates interoperability | 5, 7, 8 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/9 9. Evaluates IRIS BI tradeoffs | 3, 5, 7, 8 | Retained explanation and technical diagrams, plus verified illustrated synthesis |
| T1.1/10 10. Designs secure REST access | 6 | Retained explanation and technical diagrams, plus verified illustrated synthesis |

Card 8 is reused byte-for-byte as the chapter core-concept recap; its four panels do not independently summarize every objective. Cards 6–7 explicitly complement growth, upgrades, security and REST. The **collection** covers all ten objectives.

[Card inventory and placements](../visuals.md) · [Current validation report](../visual-card-review/REPORT.md)

# T1.1 objective and visual coverage

All ten titles and numbers are retained. The official KSA was independently checked; exact official wording is available from the certification page in SOURCES.md. This matrix maps existing course titles to those ten abilities, not newly invented objectives. Each objective has 5 Key Points, its retained and expanded Full explanation, a retained named worked example and a nearby concept/worked diagram.

| ID and title | Example | Comparison / code | Overview | Inline assets |
| --- | --- | --- | --- | --- |
| T1.1/1 1. Selects databases for namespaces | Read and write through a shared mapping | Compact comparison/budget/acceptance table; Terminal writes/reads in APP_A/APP_B and APP/REPORT; documented prerequisites and output | worked-overview-routing-growth.png | worked-concept-resource-resolution.png, worked-shared-country.png, worked-concept-database-separation.png |
| T1.1/2 2. Plans storage for expected growth | Calculate storage IOPS capacity | Compact comparison/budget/acceptance table; N/A — architecture/operational decisions are clearer with a scenario, diagram and measurements than executable code | worked-overview-routing-growth.png | worked-capacity-budget.png, worked-concept-sharded-query.png |
| T1.1/3 3. Structures globals for mappings | Test both sides of a subscript boundary | Compact comparison/budget/acceptance table; Disposable Patient and DemoFacility SET/WRITE with physical placement and boundary checks | worked-overview-routing-growth.png | worked-mapping-boundaries.png |
| T1.1/4 4. Designs for mirroring | Make RPO and RTO observable | Compact comparison/budget/acceptance table; N/A — architecture/operational decisions are clearer with a scenario, diagram and measurements than executable code | worked-overview-resilience-controls.png | worked-concept-mirror-failover.png |
| T1.1/5 5. Plans configuration for scale | Choose the setting that matches the bottleneck | Compact comparison/budget/acceptance table; N/A — architecture/operational decisions are clearer with a scenario, diagram and measurements than executable code | worked-overview-resilience-controls.png | worked-concept-ecp-path.png |
| T1.1/6 6. Plans for upgrades | Rehearse an upgrade with separate code and data | Compact comparison/budget/acceptance table; Read-only $ZVERSION check; operational rehearsal rather than upgrade code | worked-overview-resilience-controls.png | worked-upgrade-gates.png |
| T1.1/7 7. Includes security in storage design | Separate recovery records from an audit trail | Compact comparison/budget/acceptance table; N/A — architecture/operational decisions are clearer with a scenario, diagram and measurements than executable code | worked-overview-resilience-controls.png | worked-concept-security-artifacts.png |
| T1.1/8 8. Evaluates interoperability | Estimate message retention and purge headroom | Explained alternatives and trade-offs in scenario; a redundant feature table is unnecessary; N/A — architecture/operational decisions are clearer with a scenario, diagram and measurements than executable code | worked-overview-workload-decisions.png | worked-message-retention.png |
| T1.1/9 9. Evaluates IRIS BI tradeoffs | Budget a reporting freshness target | Compact comparison/budget/acceptance table; N/A — architecture/operational decisions are clearer with a scenario, diagram and measurements than executable code | worked-overview-workload-decisions.png | worked-bi-freshness.png |
| T1.1/10 10. Designs secure REST access | Trace authorization for one REST record | Compact comparison/budget/acceptance table; N/A — architecture/operational decisions are clearer with a scenario, diagram and measurements than executable code | worked-overview-workload-decisions.png | worked-rest-boundaries.png |

## Exceptions and remaining validation

- Objectives 2, 4, 5, 7–10: runnable code is N/A because the learning decision concerns architecture, operational configuration or measured behavior; realistic walkthroughs and budgets are supplied instead.
- Objective 6: the read-only version check is contextual; upgrade commands are deliberately deferred to the supported release-specific procedure.
- Concept figures rather than separate worked-example figures cover objectives 4, 5 and 7: one diagram directly explains the retained operational example without duplication.
- All objectives have official references (see machine-readable coverage.json and SOURCES.md).
- Runtime verification of configured IRIS examples remains unavailable: no connected instance. No claim of live mapping, permission, failover or upgrade execution is made.
- Browser, Gallery, viewer and generated PDF results are recorded separately in the implementation report and browser-validation.json.

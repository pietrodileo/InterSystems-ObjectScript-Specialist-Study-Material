# T1.1: Determines Database Storage Strategy · Visual guide

## Illustrated visual study cards — final collection: 8

Seven new explanation/summary cards and the existing complete glossary recap share the illustrated notebook identity. The cap applies to these eight distinct cards. Sixteen technical diagrams remain separate. Historical visual-guide-01/02/03 images are retained on disk but are not registered or counted as active cards.

| ID | Card | Learning objectives | Placement | Origin |
| --- | --- | --- | --- | --- |
| 1 | [Namespaces, Databases & Mappings](worked-card-namespaces-mappings.png) | 1, 3 | Full explanation 1 | New |
| 2 | [Database Configuration & Storage](worked-card-database-storage.png) | 1, 2, 6, 7 | Full explanation 2 | New |
| 3 | [ECP & Sharding](worked-card-ecp-sharding.png) | 2, 5, 9 | Full explanation 5 | New |
| 4 | [Mirroring & Recovery](worked-card-mirroring-recovery.png) | 4, 6, 7 | Full explanation 4 | New |
| 5 | [Analytics & Interoperability](worked-card-analytics-interop.png) | 8, 9 | Full explanation 9 | New |
| 6 | [Storage Architecture Cheat Sheet](worked-card-storage-cheatsheet.png) | 1, 2, 3, 6, 7, 10 | Chapter Diagrams / chapter summaries | New |
| 7 | [Scalability & Availability Cheat Sheet](worked-card-scale-availability-cheatsheet.png) | 2, 4, 5, 6, 8, 9 | Chapter Diagrams / chapter summaries | New |
| 8 | [T1.1 Complete Visual Cheat Sheet](worked-card-complete-cheatsheet.png) | Core recap: 1, 3, 4, 5, 8, 9; cards 6–7 complement 2, 6, 7, 10 | Glossary & Cheat Sheet / Gallery | Reused unchanged |

Each card appears once in Study and is registered by the existing Gallery/Chapter Diagrams pipeline. Glossary retains its separate Gallery phase. [Source text and compositions](visual-card-sources/cards.json). [Verification and complete matrix](visual-card-review/REPORT.md).

## Preserved technical diagrams — separate inventory

## Chapter overview diagrams

![T1.1 — sections 1–3: namespace routing, lifecycle separation and growth decisions](worked-overview-routing-growth.png)

T1.1 overview | objectives 1–3. A mapping neither copies nodes nor grants permissions. Shared remote access, distributed placement and physical space are distinct.

![T1.1 — sections 4–7: availability, scale, upgrades and storage protection](worked-overview-resilience-controls.png)

T1.1 overview | objectives 4–7. Replication does not replace backup; encryption does not replace authorization. One instance runs one engine version; follow topology-specific upgrade rules.

![T1.1 — sections 8–10: interoperability, analytical freshness and secure REST boundaries](worked-overview-workload-decisions.png)

T1.1 overview | objectives 8–10. All three workloads consume storage, I/O, CPU and recovery capacity. Different controls solve retention, freshness and authorization requirements.

## Inline concepts and worked examples

These figures appear beside their explanations in [Study](study.md). Each is registered once from Study in the existing Chapter Diagrams and Gallery views.

| Figure | Objective | Purpose |
| --- | --- | --- |
| [Resolve the reference, then access storage](worked-concept-resource-resolution.png) | 1 | The namespace selects a route. The target database holds the resource. |
| [Two namespaces, one reference global](worked-shared-country.png) | 1 | APP and REPORT retain independent transactional defaults. |
| [Choose storage boundaries by lifecycle](worked-concept-database-separation.png) | 1, 6, 7 | One database can be valid; separation adds control and coordination. |
| [Space and service rate are separate budgets](worked-capacity-budget.png) | 2 | Illustrative live-volume forecast; operational copies are additional. |
| [Distribute eligible table data and query work](worked-concept-sharded-query.png) | 2, 5, 9 | Conceptual sharded aggregate; placement follows the configured shard key. |
| [Map the boundary without moving the data](worked-mapping-boundaries.png) | 3 | Numeric facility IDs; lower-inclusive, upper-exclusive ranges. |
| [Replicate changes; promote only after a safe decision](worked-concept-mirror-failover.png) | 4 | Normal replication and a later role transition are different states. |
| [ECP: run applications near coherent caches](worked-concept-ecp-path.png) | 1, 5 | The data server owns durable storage and coordinates caches and locks. |
| [Rehearse before crossing the production gate](worked-upgrade-gates.png) | 6 | One engine version per instance, even with separate code/data databases. |
| [Protect each artifact and each access boundary](worked-concept-security-artifacts.png) | 7 | Database encryption is one control in a wider storage security design. |
| [Budget message retention and outage backlog](worked-message-retention.png) | 8 | Illustrative production: 1 million messages/day, 4 KiB average payload. |
| [Choose isolation within the freshness target](worked-bi-freshness.png) | 9 | Illustrative serial lag budget for a dashboard on a reporting path. |
| [Authorize the patient request before exposing data](worked-rest-boundaries.png) | 10 | GET /patients/42: caller permissions differ from handler database grants. |

Editable sources: [diagram inventory](editorial-review/DIAGRAM-INVENTORY.md). Existing glossary and historical overview images are retained unchanged.

[Back to chapter contents](index.md)

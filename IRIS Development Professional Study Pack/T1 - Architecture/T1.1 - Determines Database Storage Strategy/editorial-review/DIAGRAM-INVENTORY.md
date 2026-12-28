# T1.1 diagram inventory

All new PNGs are 1536 × 1024 with a white, high-contrast background; editable SVGs and semantic JSON are in diagram-sources. Rebuild with `.github/scripts/build-iris-t11-diagrams.mjs` using Sharp (the host tooling is sufficient; no package dependency was added).

| File | Category | Objectives | Educational purpose |
| --- | --- | --- | --- |
| [worked-concept-resource-resolution.png](../worked-concept-resource-resolution.png) | concept | 1 | The namespace selects a route. The target database holds the resource. Mapping changes resolution, not location or permissions. |
| [worked-shared-country.png](../worked-shared-country.png) | worked | 1 | APP and REPORT retain independent transactional defaults. Solid = default data route. Dashed = explicitly mapped global. |
| [worked-concept-database-separation.png](../worked-concept-database-separation.png) | concept | 1, 6, 7 | One database can be valid; separation adds control and coordination. More files do not create independent disks or failure domains. |
| [worked-capacity-budget.png](../worked-capacity-budget.png) | worked | 2 | Illustrative live-volume forecast; operational copies are additional. Percentages are scenario choices, not IRIS defaults. |
| [worked-concept-sharded-query.png](../worked-concept-sharded-query.png) | concept | 2, 5, 9 | Conceptual sharded aggregate; placement follows the configured shard key. Arrows show work and partial results, not a full copy on every node. |
| [worked-mapping-boundaries.png](../worked-mapping-boundaries.png) | worked | 3 | Numeric facility IDs; lower-inclusive, upper-exclusive ranges. Changing the mapping does not migrate pre-existing nodes. |
| [worked-concept-mirror-failover.png](../worked-concept-mirror-failover.png) | concept | 4 | Normal replication and a later role transition are different states. One primary in the failover pair; async is not an automatic backup role. |
| [worked-concept-ecp-path.png](../worked-concept-ecp-path.png) | concept | 1, 5 | The data server owns durable storage and coordinates caches and locks. Caches hold reusable database data; they are not shard partitions. |
| [worked-upgrade-gates.png](../worked-upgrade-gates.png) | worked | 6 | One engine version per instance, even with separate code/data databases. Code redeploy does not reverse an incompatible data migration. |
| [worked-concept-security-artifacts.png](../worked-concept-security-artifacts.png) | concept | 7 | Database encryption is one control in a wider storage security design. An authorized process can read plaintext from encrypted storage. |
| [worked-message-retention.png](../worked-message-retention.png) | worked | 8 | Illustrative production: 1 million messages/day, 4 KiB average payload. Payload estimates exclude journals, indexes, backups and free-space reserve. |
| [worked-bi-freshness.png](../worked-bi-freshness.png) | worked | 9 | Illustrative serial lag budget for a dashboard on a reporting path. A BI cube, a columnar SQL layout and IntegratedML are distinct features. |
| [worked-rest-boundaries.png](../worked-rest-boundaries.png) | worked | 10 | GET /patients/42: caller permissions differ from handler database grants. Failure at a check returns the service's documented error policy. |
| [worked-overview-routing-growth.png](../worked-overview-routing-growth.png) | overview | 1, 2, 3 | T1.1 overview | objectives 1–3 A mapping neither copies nodes nor grants permissions. |
| [worked-overview-resilience-controls.png](../worked-overview-resilience-controls.png) | overview | 4, 5, 6, 7 | T1.1 overview | objectives 4–7 Replication does not replace backup; encryption does not replace authorization. |
| [worked-overview-workload-decisions.png](../worked-overview-workload-decisions.png) | overview | 8, 9, 10 | T1.1 overview | objectives 8–10 All three workloads consume storage, I/O, CPU and recovery capacity. |

The three pre-existing visual-guide-01/02/03 PNG files are retained unchanged but retired from active theory references. The existing glossary card remains referenced once and unchanged. No Specialist image was adapted or changed: its available storage figures concern class layouts, rather than namespace/database architecture. All new figures use the same simple PNG integration, viewer and Gallery machinery.

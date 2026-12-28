# T1.1: Determines Database Storage Strategy

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

The ten objectives retain the course's established numbering and wording. Official exam scope is IRIS v2024.1 and later; documentation links use the moving irislatest edition (2026.2/2026.3 when reviewed). Check the edition for your target deployment before applying release-dependent settings or upgrade procedures. Examples below have documentary review and expected outputs; they were not executed on an IRIS runtime.

## 1. Selects databases for namespaces

### Key Points

- **Namespace**: a logical view that resolves application code and data through database defaults and mappings.
- **Database**: physical persistent storage, normally an `IRIS.DAT` file; several namespaces can use the same database.
- **Defaults** select the globals and routines databases when no applicable mapping overrides them.
- **Mappings** change reference resolution; they neither migrate data nor grant access permissions.
- **Separate lifecycles** justify separate code, transactional and reference databases; resource grants still control access.

### Detailed Notes

![Namespaces, Databases & Mappings — four illustrated panels; Resolve defaults and explicit mappings; share reference data without moving existing nodes or granting permissions.](worked-card-namespaces-mappings.png)

*Illustrated study card 1 of 8 — Resolve defaults and explicit mappings; share reference data without moving existing nodes or granting permissions. Open the image to enlarge it; the complete explanation and accessible text remain below.*

A storage strategy starts by separating the application's logical view from the physical resources it uses.

#### Namespace and database responsibilities

A **namespace** is the logical environment through which an application resolves data and code. A **database** is a storage unit represented by an `IRIS.DAT` file. A namespace provides a logical view over one or more databases, and the same database can be available to more than one namespace. This separation lets an application change its view of resources without changing the shape of its global or class references.

Each namespace has default database assignments for persistent globals, routines and classes, and temporary globals. The globals database is required; the routines database can be separate or can default to the globals database; the temporary database normally defaults to `IRISTEMP`. System databases such as `IRISSYS` and `IRISLIB` support the platform and should not be treated as general application storage.

Separating application data from code can help when they have different deployment, security, backup, restore, or maintenance needs. Sharing a database across namespaces can also be deliberate: for example, several applications may use one managed reference-data store. These choices do not create security isolation by themselves. Database resources, application authorization, and operational procedures still determine who may access or change the data.

#### Mappings expose shared resources

Default assignments are only the starting point. **Global mappings** can route all or part of a global to another database; **routine mappings** and **package mappings** can resolve code from another database. A mapping exposes only the mapped resources from that database through the namespace. It changes name resolution, not the physical location of existing nodes, routines, or classes, so data and code must be moved or copied separately when a mapping change requires it.

Keep mappings specific enough to make resolution predictable. If a namespace has a local copy of a global and a mapping directs that name or subscript range elsewhere, applications should not assume the local copy will still be the one they read. Review overlapping mappings and local data before changing configuration.

#### Local and remote database access

A namespace can use local databases or, in supported configurations, remote databases. With **Enterprise Cache Protocol (ECP)**, an application server can access databases hosted by a data server. The data server owns the database storage; application servers run request logic and maintain coherent caches. This can scale the application tier across users, but it does not partition the stored database across those application servers. Network latency, connection recovery, cache behavior, and data-server capacity remain part of the design.

The Management Portal can copy the configuration of an existing namespace when creating another one. This can reduce manual setup for development, test, or production environments, but the copied database locations, mappings, resource grants, web application settings, and remote-server dependencies must still be checked for the target environment.

#### Example: sharing reference data without merging workloads

Suppose `APP` handles order writes and `REPORT` runs read-only reporting. Give each namespace a default globals database when their data lifecycle or recovery needs differ. Both can map a narrow `^Country` reference global to a shared `LOOKUP` database. A shared routines database is also possible when code deployment and access policy are intentionally shared.

| Namespace | Globals default | Routines default | Shared mapping |
| --- | --- | --- | --- |
| `APP` | `APPDATA` | `APPCODE` | `^Country` → `LOOKUP` |
| `REPORT` | `REPORTDATA` | `APPCODE` | `^Country` → `LOOKUP` |

Before `REPORT` reads order data, the order database must also be available through a supported local or remote assignment and an appropriate mapping. A mapping does not copy `^Order` into `REPORTDATA`. For tenant isolation, separate namespaces and databases can clarify backup and access boundaries, but a tenant ID in a global subscript is not an authorization check.

#### Worked example — Read and write through a shared mapping

A mapping belongs to a **namespace**, and its target is a **database**. A database does not “receive a namespace” or a read-only copy. In two disposable namespaces, APP_A and APP_B, use Global Mappings in the Portal to map the global name `DemoReference` (without `^`) to the same database REFDATA. Give the test identity Read and Write on REFDATA's database resource, and mount REFDATA read-write.

Run these as separate Terminal sessions:

```objectscript
; Session A, namespace APP_A
Set ^DemoReference("country","IT")="Italy"
Write ^DemoReference("country","IT"),!
; Session B, namespace APP_B
Write ^DemoReference("country","IT"),!
Set ^DemoReference("country","IT")="Italia"
; Session A again
Write ^DemoReference("country","IT"),!
```

**Expected result:** A first prints `Italy`; B reads the same value; A then reads `Italia`. Both references reach the same stored node. Read-only behavior comes from the database mount and effective resource permissions, not the mapping itself. Repeat with an identity that has Read but lacks Write and confirm reads succeed while a write is rejected. Test without administrative roles or public Write permissions, which could invalidate that check. Existing local nodes are not copied when the mapping is added. Remove only this demo node after the test with `Kill ^DemoReference("country","IT")`.

#### Follow one reference from the application to storage

For an ordinary global reference, start with the **current namespace**, check its applicable global mapping, and use the globals default when no mapping applies. Resolve routine and package references through their own code mappings and routines default. A class package mapping exposes code; it does not automatically relocate that class's persistent data. Keep its storage globals and dependencies available through the intended data mappings.

![Global, routine and package references resolve through mappings or their respective defaults](worked-concept-resource-resolution.png)

*Figure — A routing rule selects an existing destination; no arrow represents a data copy.*

| Resource | Override to inspect | Default when applicable |
| --- | --- | --- |
| Global or selected nodes | Global/subscript mapping | Globals database |
| Routine | Routine mapping | Routines database |
| Classes in a package | Package mapping and dependencies | Routines database |

#### Worked example — APP and REPORT share country reference data

**Context:** an administrator creates disposable APP and REPORT namespaces with separate APPDATA and REPORTDATA globals defaults, APPCODE for routines, and a mounted LOOKUP database. In each namespace's Global Mappings, add global name Country (without the caret), targeting LOOKUP. Use a setup identity with Write on LOOKUP and the required defaults; grant the reporting identity only the access its workload requires. Review effective roles and public resource permissions.

![APP and REPORT have independent defaults and both map Country to LOOKUP](worked-shared-country.png)

*Figure — Solid routes use independent defaults; dashed routes resolve the same physical country node.*

In Terminal, seed only the named demo node through APP, then read it through both namespaces. Confirm there is no real country dataset at that location before writing. The namespace change requires access to the target default globals database, and each data operation needs access to its resolved database.

```objectscript
ZN "APP"
Set ^Country("IT")="Italy" Write ^Country("IT"),!
ZN "REPORT"
Write ^Country("IT"),!
```

Expected output, **after the described configuration**:

```text
Italy
Italy
```

Both reads reach LOOKUP, not separate replicas. Removing REPORT's mapping makes its reference follow another applicable rule or REPORTDATA; it does not delete LOOKUP's node. A pre-existing local node may become visible again, or an unguarded read can raise an undefined-global error. Inspect with $DATA before assuming a value exists. During cleanup, use the authorized setup identity through a still-mapped namespace to remove only the demo node, then restore the demo configuration. Do not remove shared production reference data.

**Trade-off:** sharing avoids divergent reference copies but couples both applications to LOOKUP's availability, access policy and controlled update process. Namespace separation preserves distinct defaults; it does not promise that reporting can read APP's orders.

#### Choose separation from lifecycle differences

![One application database compared with separate code, transaction and reference databases](worked-concept-database-separation.png)

*Figure — More databases enable distinct lifecycle controls but add mappings and coordinated restore requirements.*

A small application can reasonably keep code and data together. Separate them when deployment frequency, permissions, retention, storage placement or recovery needs differ. Separate database files on one disk still share the disk's failure and throughput limits. A multi-database application may need a coordinated recovery point: restoring only yesterday's reference database beside today's transaction data can violate business assumptions.

### Documentation References

- [Using resources](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_using_resources)
- [Mapping globals for reads and writes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_skills)

- [Namespaces and databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [Configuring namespaces](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace)
- [Adding mappings to a namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap)
- [Overview of distributed caching with ECP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_ecp_oview)

## 2. Plans storage for expected growth

### Key Points

- **Capacity planning** includes live rows, indexes, retention, backlog, journals, backups and recovery headroom.
- **Allocated size**, configured maximum and free filesystem space are different limits.
- **IOPS, bandwidth and latency** describe storage service; GB/TB describes space.
- **ECP** scales application processing and coherent caches; **sharding** distributes eligible table data and query work.
- **Measure the bottleneck** before choosing CPU, cache, storage, topology or retention changes.

### Detailed Notes

![Database Configuration & Storage — four illustrated panels; Connect database properties, reusable space, growth budgets, lifecycle separation and recovery obligations.](worked-card-database-storage.png)

*Illustrated study card 2 of 8 — Connect database properties, reusable space, growth budgets, lifecycle separation and recovery obligations. Open the image to enlarge it; the complete explanation and accessible text remain below.*

Plan growth from a measured workload and an explicit recovery requirement before selecting a larger topology.

#### Build a capacity model from the workload

Estimate more than the current size of the main data globals. A useful model includes record and index growth, transaction rate, concurrent users, retention periods, journal and message data, backups, replicas, and the free-space margin needed for maintenance and recovery. Storage pressure, CPU saturation, memory pressure, and network delay are different constraints; increasing a database's configured maximum does not add physical disk or fix a non-storage bottleneck.

Database configuration includes an initial allocation, an expansion setting, and a maximum size. IRIS can expand a database when it needs space and the file system has capacity, but valid ranges and defaults depend on the database format, release, and configuration. Use the documentation for the target release instead of treating a remembered default as a universal sizing rule.

The database block size is selected when a database is created and cannot be changed through its normal database properties. Choose among the sizes supported by the target instance and account for the memory buffers and database-format compatibility they require; block size is not a routine scale-tuning setting.

#### Choose where growth is handled

Vertical scaling adds resources such as memory, CPU, or faster storage to an instance. A larger database cache can reduce physical reads when the working set benefits from being cached, but it competes with memory needed by processes and other services. Faster storage helps I/O-bound work; additional CPU helps only when profiling shows CPU is the limit.

ECP distributes application processing and caches across application servers while the data server continues to store and manage the databases. It is a candidate when application-server capacity or user volume is the constraint. **Sharding** distributes selected table data and indexes across data nodes and can add cache and query-processing capacity for suitable data and workloads. Its benefit depends on shard-key distribution, query shape, cross-shard work, and ingestion patterns; adding nodes does not guarantee a proportional speedup for every operation.

A **multivolume database** can create additional volume files when a configured volume threshold is reached. The volumes may use multiple directories or file systems, which helps with operating-system or storage layout constraints. Multivolume layout does not raise the database's normal maximum size or improve IRIS operations by itself; use it when the storage layout requires it.

#### Example: check a forecast against the observed rate

Suppose a service stores 100 GB today and a forecast says it will reach 10 TB in three years. At a constant illustrative growth rate of 5% per month, the main live dataset would reach roughly `100 × 1.05^36 ≈ 580 GB` before index overhead, replicas, journals, backups, and safety margin. That does not support a 10 TB estimate on its own. The forecast needs another assumption, such as a higher ingest rate, longer retention, larger records, or a wider definition of what is being counted.

| Observed constraint | Measure first | Candidate response |
| --- | --- | --- |
| CPU is saturated while storage wait is low | CPU by process, query plan, and request time | profile and reduce work, or add compute after measuring |
| many application servers repeat remote reads | ECP latency, cache behavior, and request locality | evaluate distributed caching and request routing |
| one dataset exceeds a node's practical capacity | table size, shard key, and cross-shard queries | evaluate sharding with representative data |
| file system is nearly full | physical free space, growth rate, and recovery requirements | add storage or change the storage layout |

Document the assumptions beside each estimate, then compare actual growth and workload measurements with the forecast. Elastic compute or storage may help where the deployment provides it, but it does not remove retention, backup, throughput, or failure-domain planning.

#### Worked example — Calculate storage IOPS capacity

**IOPS** means **Input/Output Operations Per Second**: the count of storage reads and writes completed each second. IOPS capacity is the sustained rate the storage path can serve for a stated operation size, read/write mix, concurrency and latency target. It differs from capacity in GB/TB, bandwidth in MB/s, and application transactions per second.

Suppose measurements at peak show 12,000 physical 8-KiB reads/s and 4,000 physical 8-KiB writes/s on a database volume. The workload requests 16,000 IOPS and about 125 MiB/s (`16,000 × 8 KiB ÷ 1,024`). An illustrative 25% headroom target is 20,000 IOPS; it is a planning choice, not an IRIS constant. A 10-TB volume limited to 8,000 IOPS still cannot serve this demand within the same latency target.

Cache hits do not become physical reads. Do not equate global references or SQL rows with disk IOPS, and model sequential journal and WIJ traffic separately. Verify sustained limits, burst credits, queueing and tail latency under the real storage configuration. More cache can reduce repeated reads; it cannot directly raise an already saturated storage service's IOPS limit.

#### Turn a growth forecast into a budget

![Capacity planning separates live data, operational space and recovery copies](worked-capacity-budget.png)

*Figure — Size both space and service rate; a larger maximum does not add disk or IOPS.*

For a concrete illustrative budget, 580 GB of projected live data plus 30% index overhead is 754 GB. At a chosen 25% free-space reserve, provision about 1,005 GB for that live volume (754 / 0.75), before separately sizing journal, backup and replica volumes. Neither percentage is a product default. This is a different calculation from adding 25% to used space, which would leave only 20% of the final allocation free.

Use a rolling forecast: compare expected record counts, average stored size, retention and index changes with measurements. An expansion increment controls allocation behavior; maximum size caps growth; filesystem capacity constrains what can actually be allocated. Check the time needed to restore and replay journals as well as the time until a disk fills.

#### Distinguish shared remote access from distributed placement

![A SQL request is coordinated across shard data servers and partial results are combined](worked-concept-sharded-query.png)

*Figure — Sharding partitions eligible table data; a distributed aggregate still needs coordination and an appropriate shard key.*

A shard key determines placement, so skew can overload one data server while others remain underused. A distributed SUM can combine partial sums; more complex joins and cross-shard operations add coordination costs. In contrast, ECP application servers may all access the same data-server database. Neither design removes the need to size journals, storage, network and recovery for the nodes that own durable data.

### Documentation References

- [System resource planning](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ARES)

- [Configuring local databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_database)
- [Overview of distributed caching with ECP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_ecp_oview)
- [InterSystems IRIS sharding](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_SHARDING)

## 3. Structures globals for mappings

### Key Points

- **Stable leading subscripts** make a global suitable for predictable partition routing.
- **Name wildcards** select global names; subscript ranges select nodes within one global.
- **Ranges are lower-inclusive and upper-exclusive**: `(1):(101)` includes numeric facilities 1 through 100.
- **Collation** determines ordering; verify mixed numeric/string boundaries rather than assuming lexical order.
- **Cutover requires migration** and boundary tests; changing a mapping alone can hide nodes left in the original database.

### Detailed Notes

Partition routing works only when the global structure, boundary rules and migration plan agree.

#### Put routing information in a stable subscript

A **global mapping** selects which database resolves a global name or a specified subscript path. A **subscript-level mapping** is useful when one global contains records for separate, stable partitions. Put the partition key at a consistent point in the global structure so every writer and reader uses the same route. A mapping can support archival or tenant-oriented storage, but it does not enforce tenant authorization and does not by itself guarantee better I/O throughput.

A global-name wildcard such as `^PAT*` selects global names with that prefix; it does not select arbitrary subscripts within one global. For subscript-level mappings, specify the target subscript or range. `BEGIN` and `END` identify the first and last possible subscripts in collation order, so the global's actual collation and keys matter when defining a boundary.

#### Define range boundaries precisely

A subscript range is **lower-inclusive and upper-exclusive**. For numeric facility IDs 1 through 100, `(1):(101)` includes all those IDs; `(1):(100)` ends before 100. The same rule makes adjacent mappings unambiguous: `(1):(101)` and `(101):(201)` do not overlap at 101. Multi-level ranges can express longer subscript paths, and alphabetic or mixed-type ranges must be evaluated using the namespace's subscript collation rather than ordinary string-order assumptions.

#### Example: map facilities into separate databases

Assume patient globals use `^Patient(facilityID, patientID, field)`, with IDs 1–100 in `DB-A` and IDs 101–200 in `DB-B`. The following references keep the same form in ObjectScript; the namespace mapping determines their physical destination.

```objectscript
set ^Patient(17,9001,"Name") = "Ada"
set ^Patient(117,9002,"Name") = "Grace"
write ^Patient(17,9001,"Name"), !
```

| Facility ID | Mapping range | Result |
| ---: | --- | --- |
| 1, 99, 100 | `(1):(101)` | routes to `DB-A` |
| 101, 200 | `(101):(201)` | routes to `DB-B` |
| 201 | neither range above | uses another applicable mapping or the namespace default |

#### Plan a mapping change as a data migration

Adding or editing a mapping changes where a namespace resolves matching content; it does not move existing nodes. If data remains only in the old database, the new route can make it appear absent through that namespace. Inventory the source and destination, move or copy the data deliberately, then test representative reads and writes through the target namespace, especially at range boundaries. Keep the old copy until the cutover and recovery plan have been verified.

#### Worked example — Test both sides of a subscript boundary

In a disposable namespace, map `DemoFacility(1):(101)` to FACILITY_A and `DemoFacility(101):(201)` to FACILITY_B. Create and mount both targets first; grant the test identity the needed permissions.

```objectscript
Set ^DemoFacility(100,"status")="last in A"
Set ^DemoFacility(101,"status")="first in B"
Write ^DemoFacility(100,"status"),!,^DemoFacility(101,"status"),!
```

**Expected result:** 100 resolves to FACILITY_A and 101 to FACILITY_B. Check the physical databases in the Portal as well as the logical reads. This tests lower-inclusive, upper-exclusive routing. It does not demonstrate migration: if those nodes already existed elsewhere, a mapping change alone would hide the old location rather than copy it. Keep numeric keys numeric and verify the configured collation before adapting this example to string keys.

#### Trace the boundary and the migration separately

![Facility 100 routes to A, 101 routes to B, and 201 falls outside both mapped ranges](worked-mapping-boundaries.png)

*Figure — The right endpoint is excluded; routing leaves existing physical nodes where they were.*

Before running either Patient or DemoFacility code above, use a disposable namespace with both target databases mounted, configure the stated mappings, and grant the test identity access. Patient prints Ada; DemoFacility prints last in A then first in B. These are expected results, not runtime observations. Inspect target databases to establish placement; logical output alone cannot prove which physical database supplied a node.

A safe cutover has separate stages: inventory nodes and mappings; arrange a consistent copy with coordinated writers; verify counts and representative values; change routing; test reads and writes at both boundaries; retain a documented rollback point. Simply switching back after accepting writes into the new destination can lose visibility of those writes. Keep the migration and routing decisions in one change plan.

**Common pitfall:** a numeric range is not a tenant authorization mechanism. A correct mapping can still route an unauthorized request successfully if application and resource checks permit it. Lock behavior also deserves review when splitting one logical global across physical databases; do not infer a new locking policy merely from data routing.

### Documentation References

- [Global mappings and subscript-level mappings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_mapping)
- [Adding mappings to a namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap)
- [Global structure](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_structure)

## 4. Designs for mirroring

### Key Points

- **Primary and backup** form the failover pair; journaled changes maintain the backup databases.
- **Asynchronous members** can support disaster recovery or reporting, with lag and distinct promotion procedures.
- **Only selected database content** is mirrored; external files and system databases require separate protection.
- **Failover** depends on member state, safe arbitration and application reconnection; it is not dual-primary operation.
- **Independent backups** remain necessary because replication can propagate accidental changes.

### Detailed Notes

![Mirroring & Recovery — four illustrated panels; Separate journal replication, safe failover, asynchronous recovery and independent restore.](worked-card-mirroring-recovery.png)

*Illustrated study card 4 of 8 — Separate journal replication, safe failover, asynchronous recovery and independent restore. Open the image to enlarge it; the complete explanation and accessible text remain below.*

Availability design starts with a failure model and a complete inventory of recovery dependencies.

#### Decide which failures the mirror should cover

A **mirror** sends journaled changes from a primary instance to its failover backup and any asynchronous members. A backup can take a configured failover role; an asynchronous member may serve disaster-recovery or reporting needs. Select the databases that must be available together, configure the mirror membership, and define the expected recovery point objective (RPO) and recovery time objective (RTO). Application connection behavior, network failures, database activation, and operator procedures are part of the same design.

Every database added to a mirror must be journaled. The mirror uses journal records to replay updates on backup and asynchronous members. The mirror also synchronizes selected database properties, including maximum size, expansion size, resource name, and collation, with documented exceptions for asynchronous members. Do not assume every setting is mirrored; check the target release's rules before depending on member-specific configuration.

#### Understand what is and is not mirrored

Only data stored in `IRIS.DAT` files is mirrored. Data stored as separate file-system content, including external stream files and uploaded attachments, needs its own replication or restore plan. Current IRIS documentation also lists system databases including `IRISAUDIT` and `ENSLIB` as unavailable for mirroring, so audit records and default interoperability state require separate recovery planning.

Mirroring does not replace independent backups or a restore drill. A reporting asynchronous member can reduce query pressure on the primary, but it receives updates asynchronously and may lag. Applications must accept that lag, and the reporting workload still consumes resources on the member. For databases that must be mounted before a member can safely become primary, configure and test the required startup behavior on each failover member.

#### Example: recover data and attachments separately

A primary stores `APPDATA` and `APPCODE` in the mirror, while uploaded PDFs live in an external directory and audit records are written to `IRISAUDIT`. After a primary failure, the backup can assume its configured role for the mirrored databases, but the external PDF directory is not recreated by the database mirror and the audit database is not a mirror database. The recovery inventory therefore needs a file replication or restore step, a separate audit retention plan, and checks that document references still point to restored files.

| Dependency | Mirror behavior | Recovery planning |
| --- | --- | --- |
| database added to the mirror | journal updates are applied on mirror members | test activation, catch-up, failover, and restore |
| external file or stream content | not included in the database mirror | replicate or restore files and reconcile references |
| audit records | `IRISAUDIT` is not a mirror database | protect and retain according to the audit policy |
| reporting async member | receives updates with possible lag | measure lag and set a freshness and recovery target |

#### Worked example — Make RPO and RTO observable

**RPO** (Recovery Point Objective) is the tolerable amount of lost recent data, commonly expressed as time. **RTO** (Recovery Time Objective) is the tolerable time to restore service. **HA** is high availability; **DR** is disaster recovery. An async DR member with 20 seconds of unapplied journal data may fall outside a 5-second RPO even when its database is large enough.

For a rehearsal, write a timestamped synthetic record every second, record the last acknowledged ID, and exercise the documented failover/recovery procedure. Check the last recovered ID, elapsed service outage, application reconnection, and attachment availability. A reporting async is a read-offload candidate with replication lag, not a second independently writable production copy. Synchronous failover members, async reporting/DR members and backups solve different requirements. Retain a restore test even when the mirror rehearsal succeeds.

#### Separate normal operation, failover and disaster recovery

![Normal primary-to-backup journal flow and a conditional transition to backup-as-primary](worked-concept-mirror-failover.png)

*Figure — The failover pair has one primary; asynchronous reporting/DR is a separate lagging path.*

**High availability** aims to restore service after covered component failures. **Disaster recovery** addresses loss of a site or wider failure domain. **RPO** states tolerated data loss; **RTO** states tolerated recovery time. A short failover time does not establish a zero-data-loss DR plan, especially for asynchronous replication.

| Mechanism | Main goal | Limit to plan for |
| --- | --- | --- |
| Failover mirror pair | Service continuity for covered failures | Safe role decision, database readiness, reconnect |
| DR asynchronous member | Remote recovery copy | Lag, activation procedure, site dependencies |
| Reporting asynchronous member | Read workload offload | Staleness, query resources, supported access mode |
| Independent backup | Recover a retained historical point | Restore time, journal chain, verification |

Mirror replication does not synchronize users, roles, namespaces or mappings. Keep those configurations and external service dependencies aligned on the members through a separate supported deployment process.

Do not treat the backup as a normal second write target. Safe automatic failover depends on the documented mirror configuration, member state and arbitration, including an arbiter where configured. For each rehearsal, record the data visible after reconnect, the interruption duration, and the behavior of external files, credentials, web routing and integrations. A mirror is only one part of the service's dependency graph.

### Documentation References

- [Mirroring architecture and planning](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set)
- [Configuring mirroring and mirrored database requirements](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)
- [Reporting asynchronous mirror members](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)

## 5. Plans configuration for scale

### Key Points

- **Global buffers** cache database blocks; routine cache and process-private memory have different roles.
- **Concurrency** can exhaust process memory or increase lock waits even when disk space is ample.
- **ECP** runs application logic on application servers while the data server owns storage and coordinates caches/locks.
- **Sharding** requires appropriate partitioning and query shape; extra compute nodes primarily address concurrent query demand.
- **Journals and WIJ** support different recovery mechanisms; size their I/O and storage paths deliberately.

### Detailed Notes

![ECP & Sharding — four illustrated panels; Compare coherent remote access with partitioned table storage, and test the measured bottleneck.](worked-card-ecp-sharding.png)

*Illustrated study card 3 of 8 — Compare coherent remote access with partitioned table storage, and test the measured bottleneck. Open the image to enlarge it; the complete explanation and accessible text remain below.*

Choose scale settings from the resource that limits the workload, and verify the effect under concurrency.

#### Tune settings from measurements

Configuration affects how IRIS uses memory, handles concurrent work, and reaches storage. The database cache holds database blocks in memory; the routine cache holds compiled routines. A larger database cache can reduce disk reads when the workload reuses a fitting working set, while allocating too much memory to caches can leave too little for application processes or other shared structures. The shared memory heap (`gmheap`) and lock table also need capacity appropriate to the instance's processes and concurrency.

Use observed symptoms to choose what to investigate. High physical reads may justify a cache experiment; high CPU with low storage wait points elsewhere. Long lock waits can result from transaction design or long-held locks, not only from a small lock table. Measure process and system memory, query behavior, lock waits, storage latency, and network activity before changing settings. Change one relevant factor at a time and define a rollback condition.

#### Treat journaling and cache behavior correctly

Journaling records database updates for recovery and is required for mirrored databases. Journal synchronization is triggered by multiple events, including transaction commits, database write activity, buffer conditions, and an idle interval; it is not a universal fixed two-second durability guarantee. Keep journal space, destination storage, recovery behavior, and any separate journal-encryption requirements in the capacity and security design.

Temporary databases such as `IRISTEMP` can hold data that is expected to be temporary or recreated. Do not route durable business records there. Non-journaled or temporary storage choices should follow the database's recovery role and the target release's configuration rules.

#### ECP and sharding have different tuning questions

For ECP, assess application-server request distribution, cache reuse, network latency, connection recovery, and data-server load. ECP shares data access, locks, and executable code across the distributed-cache architecture while the data server manages the stored databases. It can add application-tier capacity, but it is not the same as partitioning a database across nodes.

For sharding, assess the shard key, distribution of rows, data-node capacity, and query or ingestion pattern. Compute nodes can separate read-query execution from data ingestion and increase concurrent query throughput in suitable workloads, but they do not increase the speed of one query simply by being added. Evaluate the basic cluster first and add nodes according to the bottleneck shown by representative measurements.

#### Worked example — Choose the setting that matches the bottleneck

Use this diagnostic example to connect cache, compute, locks and storage questions:

| Observation at the same peak load | Candidate to evaluate | Evidence after the change |
| --- | --- | --- |
| Repeated physical reads of the same working set | larger global buffer cache within the memory budget | fewer physical reads and lower request latency |
| Application CPU saturated; data server has headroom | more ECP application compute | throughput increases without saturating the data server/network |
| Durable storage queue grows despite adequate cache | a storage path with higher sustained IOPS | queue and storage latency fall |
| Many concurrent transactions wait for locks | shorter critical sections and correct lock sizing | lower wait time with unchanged correctness |

**ECP** is Enterprise Cache Protocol: application servers access shared data through a data server and coherent caches. Sharding partitions eligible data across shard data servers; it is a different architecture. Size processes, licensing, network latency/MTU and memory for the actual topology. CPF `globals` sets cache allocations; see the concrete CPF example in T2.2 §2. Increasing a database maximum size addresses a configured size ceiling, not CPU saturation.

#### Trace the ECP request and its resource owners

![Requests run on two application servers with coherent caches and one database-owning data server](worked-concept-ecp-path.png)

*Figure — ECP carries remote access and coordination; the application-server caches are not new shard partitions.*

On a cache miss the application server obtains the required data through ECP; subsequent access may use its cache, with the data server maintaining coherence and coordinating distributed locks. Business logic still runs where the application process is executing. A cache diagram describes database blocks and coordination, not independent query-result snapshots that applications can refresh arbitrarily.

More application servers increase application compute and aggregate cache capacity, but a shared hot record, slow data-server storage or poor network can remain the limiting factor. Grouping related workloads can improve cache locality; benchmark request distribution before treating round-robin routing as optimal.

#### Choose mechanisms by the constraint they address

| Mechanism | Changes | Does not establish |
| --- | --- | --- |
| ECP | Application execution and distributed caches | Data partitioning across those application servers |
| Sharding | Eligible table placement and parallel work | Linear acceleration for every query |
| Mirroring | Availability/recovery copies | Horizontal write partitioning |

These mechanisms can coexist: a database-owning server can have mirror protection while application servers use ECP. Composition adds operational dependencies and must follow supported configurations. For cache tuning, keep a memory budget for the operating system, global and routine buffers, processes, and other services. An illustrative 400 processes at 40 MiB each already require about 15.6 GiB before shared caches; real private memory varies by process and workload.

### Documentation References

- [Allocating memory to database and routine caches](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_system)
- [Journaling overview and journal sync behavior](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal)
- [Overview of distributed caching with ECP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_ecp_oview)
- [Sharding reference and compute nodes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_sharding_reference)

## 6. Plans for upgrades

### Key Points

- **One instance runs one engine version** even when its application code and data use separate databases.
- **Supported upgrade paths** depend on exact releases, platforms, drivers and topology.
- **Rehearsal** must include compilation, mappings, security, integrations, data behavior and workload checks.
- **Rollback** requires a tested recovery plan for code, configuration and data migrations.
- **Mirror rolling upgrades** use the documented sequence for the release pair, never a universal backup-first recipe.

### Detailed Notes

Treat an engine upgrade as a tested application and data change with a supported recovery path.

#### Check the supported path before rehearsing

An IRIS instance runs one product version. Separating code and data into different databases can make deployment and restore planning clearer, but it does not let modules in the same instance run on different engine versions. Before an upgrade, identify the starting and target releases, supported upgrade path, database-format constraints, client drivers, external libraries, services, extensions, and application dependencies.

An upgrade can update system components and configuration-file structure, and it can affect APIs, compiler behavior, and compatibility requirements. Do not assume that every user database, application class, or integration remains compatible across every release pair. Release-specific procedures determine what the installer preserves or updates and which application steps are required.

#### Plan and validate the changes

Back up the instance and test restoration before the production change. Rehearse the supported upgrade on a representative non-production copy, then check database mounts, class and routine compilation, mappings, security, query behavior, scheduled tasks, integration credentials, and application health. Review release notes for deprecated behavior and changes to storage or client compatibility. Keep rollback steps tied to tested backups rather than relying on an unverified assumption that an upgrade can be reversed in place.

Validate custom collations and any database block sizes against the target release. Run the integrity checks specified by the applicable upgrade procedure; utilities such as `^INTEGRIT` should be used only where the release documentation recommends them and their output should be reviewed.

For a mirrored deployment, use the procedure for the specific version pair and topology. Some upgrade paths require the backup to be upgraded before the primary; others have different sequencing or downtime requirements. During a mixed-version upgrade, follow the documented limits on which members may become primary or serve the application. Do not treat one rolling-upgrade order as valid for every mirror.

#### Example: upgrade a mirrored service

Before upgrading an order service, list its local and mirrored databases, ECP connections, namespaces, mappings, web applications, drivers, integrations, and data-volume assumptions. Rehearse the upgrade and restore path in a representative environment. Then follow the applicable mirror procedure, checking the mirror monitor after shutdown, restart, and failover steps. After the change, verify that required databases mount, credentials work, scheduled jobs run, and query latency remains within the service target.

#### Worked example — Rehearse an upgrade with separate code and data

Suppose APP_CODE and APP_DATA serve two modules on one IRIS instance. Separating them helps package code and scope data recovery, but both still run on the same engine version. On a restored test instance, record the engine version with `Write $ZVersion,!`, import/compile the candidate source, run both modules' smoke tests, and compare the important query plans and timings. Validate mappings, jobs, credentials and client drivers.

For a mirror upgrade, follow the procedure supported for the exact source/target versions. A backup-first upgrade and controlled failover are available only when that procedure permits them. Define rollback at the code, configuration and data levels: replacing yesterday's image does not reverse today's incompatible schema migration. Keep the unmodified system databases and the application's deployable artifacts separate.

#### Make upgrade acceptance measurable

![Inventory, restored rehearsal, acceptance gate and supported production upgrade](worked-upgrade-gates.png)

*Figure — An unsuccessful rehearsal returns to the recovery plan before any production upgrade.*

Agree on acceptance before changing the engine: the same important workflows must return correct results, unauthorized requests must still fail, scheduled work must resume, and representative latency/throughput must stay within the service's stated limits. Run the application with realistic data and clients, not just an empty compilation test.

| Change | Verify | Recovery implication |
| --- | --- | --- |
| Application code | Compile and behavior with target dependencies | Redeploy supported artifacts |
| Database/schema migration | Data compatibility and dependent query plans | Code rollback may require data restore/conversion |
| Engine and configuration | Supported release path and platform | Follow documented restore/upgrade procedure |

Capture exact versions using the documented read-only $ZVERSION value in the test Terminal. Keep the tested backup and configuration inventory outside the instance being changed. For ECP and mirrors, verify the release compatibility rules for the entire topology; application/database separation alone does not make mixed versions safe.

### Documentation References

- [Upgrading InterSystems IRIS](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCI)
- [Upgrade a mirrored system](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCI_mirror)
- [Supported version compatibility](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ISP_interop)

## 7. Includes security in storage design

### Key Points

- **Database resources** control storage access; application authorization controls which business records a caller may use.
- **Logical separation** is not proof of security isolation: roles and underlying databases determine access.
- **Encryption at rest** protects covered files; it does not prevent an authorized process reading plaintext.
- **Journals, backups, audit and external files** need their own protection and retention decisions.
- **Keys and recovery** belong in the design: encrypted replicas are unusable without the required keys.

### Detailed Notes

Protect the complete path from the caller to live data, derived artifacts and recovery copies.

#### Apply controls to each storage path

Storage security combines database resource permissions, application authorization, operating-system controls, encryption, key management, backup handling, and network protection. A database resource governs whether an IRIS identity can perform database operations; it does not decide whether an application user may read a particular patient's record. Assign roles only the permissions they need, and enforce record-level policy in the application.

Database resources distinguish data access privileges such as Read and Write; apply other resource permissions only according to their documented purpose. When data is archival, reference-only, or used for reporting, mounting a database as read-only can add a storage-level guard against writes, provided that mode fits the database's role and the required product configuration.

Database encryption protects covered database files at rest. Data-element encryption is an application-level choice for selected values and has separate key and access requirements. Encryption does not replace access checks, and a protected database does not prove that copies, journals, backups, exports, or external stream files have the same protection.

#### Database encryption and key management

Encryption is not limited to a one-time choice during database creation. IRIS provides a supported utility to convert an existing database between encrypted and unencrypted states or to change its key. The conversion is an in-place operation: follow the release-specific procedure, make a verified backup first, ensure the needed key is available, and schedule the dismount/remount and interruption it requires. For mirrored databases, make the required keys available on the other members and coordinate the conversion with the mirror procedure.

Database encryption does not automatically encrypt IRIS online backup files. Journal files can be encrypted separately, and external stream or attachment files follow their file-system and storage controls. Protect the backup destination, key files or key-management service, journal location, and external file directories according to the threat model. IRIS audit records also need a protection and retention plan; `IRISAUDIT` cannot be mirrored as a system database.

#### Example: protect a clinical record and its attachments

For a service that stores notes in a database and PDFs in an external directory, first assign database resources to the service identities and enforce the clinician-to-patient authorization rule in application code. Require TLS for network connections and protect the attachment directory with file-system permissions and storage encryption where required. Keep database and data-element keys available to authorized recovery operators, protect online backup files separately, and record which audit events are retained. The fact that the database is encrypted does not establish that the PDF, backup, or exported report is encrypted too.

| Artifact or path | Control to verify |
| --- | --- |
| live database | resource grants, database encryption state, and key availability |
| selected sensitive field | application authorization and data-element key handling |
| journal and online backup | journal encryption choice and separate backup-storage protection |
| external stream or attachment | file-system access, encryption, replication, and retention |
| network connection | TLS, endpoint identity, and caller authentication |
| audit record | protected storage, authorized review, and retention process |

Performance costs depend on hardware, workload, and configuration. Measure an encryption change on representative systems instead of relying on a fixed overhead percentage.

#### Worked example — Separate recovery records from an audit trail

A billing operator may read billing globals but must not read clinical globals through SQL **or direct ObjectScript**. Put the protected sets behind distinct database resources, grant them through business roles, then add record-level authorization where needed. A namespace name alone does not enforce this policy.

A useful acceptance test has four identities: billing, clinician, service and administrator. For each, attempt an allowed read, a denied read and an unauthorized update; verify the intended business audit events. Journals support recovery and are not an attributable business-access audit trail. Database encryption protects stored blocks; it does not stop an authorized process reading plaintext. Include IRISAUDIT, journal encryption, backups, external attachments and key availability in the protection/recovery design.

#### Inventory protected artifacts and recovery identities

![Database access, files, journals, backup and keys require explicit protection](worked-concept-security-artifacts.png)

*Figure — A database encryption setting does not automatically protect every derived artifact or authorize each record.*

Design a recovery test that starts with an empty replacement environment and only the permitted backup, journal and key materials. If the restored database cannot be opened because keys or access grants are unavailable, an apparently successful backup has not met the recovery requirement. Keep key access restricted while ensuring authorized recovery operators can obtain it during an outage.

Database Read and Write privileges apply to resolved storage; additional resource permissions have their documented meanings. They are not a substitute for application checks such as clinician-to-patient assignment. A read-only mount prevents writes at a different layer from role-based Write grants; neither should be inferred from a mapping label.

**Common pitfall:** journals record changes for recovery, while an audit trail must identify the events and actors required by policy. Record selection, event enablement, retention, access and external copies determine audit usefulness. Never log bearer tokens or entire clinical payloads merely to make troubleshooting easier.

### Documentation References

- [Using resources to protect assets](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_using_resources)
- [Using encrypted databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dbmgmt)
- [Additional encryption information, including online backups](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_other)
- [Auditing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AAUDIT)

## 8. Evaluates interoperability

### Key Points

- **Productions** persist messages, headers and operational state in configured database locations.
- **Retention and backlog** determine storage growth alongside throughput, payload size, indexes and journals.
- **Headers and bodies** have distinct purge behavior; test the supported purge configuration.
- **Persistence and retries** do not by themselves guarantee end-to-end business delivery.
- **Separate storage** can simplify lifecycle management, but dependent production globals must stay consistently configured.

### Detailed Notes

Integration persistence creates a separate capacity, retention and delivery lifecycle to plan.

#### Account for message data as well as production code

Interoperability productions add services, processes, operations, message routing, monitoring, and retry behavior to an application. Message headers and bodies can create substantial storage and I/O demand, especially during high traffic or a downstream outage that causes a backlog. Message data is stored in the production's configured database locations; a separate message database can be useful, but it must be mapped and configured according to the supported guidance rather than assumed to be a universal `ENSLIB` layout.

A separate namespace or database can isolate message retention, access, and recovery needs from application data. It is a design option rather than a requirement for every production. Physical storage separation may help when measured I/O contention justifies it. ECP can be part of a supported distributed deployment, but it adds network, cache, connection, and recovery considerations and should not be treated as a guaranteed throughput gain.

Persisted messages can help operators inspect or resend work when the production and retention configuration support it. Persistence alone does not guarantee end-to-end delivery or create a complete audit trail; external systems, business acknowledgements, retry policy, and audit requirements still need explicit design.

#### Set retention with purge behavior in mind

Estimate volume from observed message size, daily throughput, retention period, and peak backlog. Define which messages must remain available for troubleshooting, replay, compliance, or long-running sessions. IRIS purge settings distinguish headers from bodies: headers are purged according to the configured lifecycle, while purging message bodies is a separate setting and is disabled by default in current documentation. If bodies remain after their headers are purged, they can continue to consume space; verify the target version's behavior and schedule the intended purge policy.

Production definitions and code can be versioned and promoted; environment-specific settings and credentials need their own secure deployment path; runtime message data needs capacity, purge, and recovery policies. Avoid unsupported direct edits to internal production globals. When retaining messages as audit evidence, confirm that the selected message data and purge mechanism meet the required audit policy rather than assuming ordinary production persistence is sufficient.

#### Example: estimate payload retention

A production receives 1,000,000 messages each day and retains them for 30 days. At an illustrative average payload of 4 KiB, the payload alone is roughly 114.4 GiB (`1,000,000 × 30 × 4 KiB`). Message headers, indexes, journal activity, retries, stored object properties, backups, and a backlog can increase the actual requirement. Measure representative message classes and test the purge settings with complete and incomplete sessions before using the estimate for capacity planning.

#### Worked example — Estimate message retention and purge headroom

At 1,000,000 messages/day, an observed average retained payload of 4 KiB and 30 days of retention yield about 114.4 GiB of payload (`1,000,000 × 4,096 × 30 ÷ 1,024³`). Headers, message bodies, indexes, logs, queues, journals, backups and free-space headroom add to that figure. A three-day backlog adds another 11.4 GiB of payload alone.

Choose a purge policy from retention requirements, validate it on completed and incomplete sessions, and measure its effect on I/O and journals. Do not manually kill production globals to simulate a supported purge. When separating message storage, map the documented dependent globals together; moving one guessed message global can break the production. Deployable production classes and environment-specific credentials/configuration also have different lifecycles from runtime messages.

#### Model normal retention and an outage separately

![Daily message payload enters retained storage, backlog adds space, and supported purge removes eligible records](worked-message-retention.png)

*Figure — The payload floor is 114.4 GiB; headers, bodies, indexes and operational overhead still need measurement.*

A downstream outage can grow queues even when daily input is unchanged. If ingress is 1,000,000 messages/day and the resumed destination can sustainably complete 1,500,000/day, the net drain rate is 500,000/day. Clearing a three-million-message backlog takes about six days while new work continues. This is an illustrative steady-rate estimate; retries, message size and dependency limits can change it.

- **Capacity:** budget retained payload, operational records and backlog separately.
- **Throughput:** ensure the recovery drain rate exceeds normal arrival rate.
- **Retention:** preserve messages needed for active sessions, replay and policy.
- **Purge:** verify the supported task's header/body behavior and inspect retained records afterward.

A production definition is deployable code/configuration; runtime messages are changing application data. Separate lifecycle handling can simplify maintenance but increases the need for a consistent mapping and recovery inventory. For downstream business effects, define acknowledgement and idempotency behavior explicitly: replaying a persisted request can otherwise repeat an external action.

### Documentation References

- [Interoperability productions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ECONFIG_intro)
- [Managing databases for productions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=EGBP_messages_db)
- [Purging production data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=EGMG_purge)

## 9. Evaluates IRIS BI tradeoffs

### Key Points

- **Analytical scans and cube builds** consume CPU, memory and I/O that may compete with transactions.
- **Direct SQL** minimizes synchronization, while reporting copies trade freshness for workload isolation.
- **BI cubes** build multidimensional structures with their own refresh and storage costs.
- **Columnar SQL, sharding and IntegratedML** serve distinct needs; none is a synonym for a BI cube.
- **Freshness is end-to-end**: transfer, apply, refresh and cache delays all affect the result.

### Detailed Notes

![Analytics & Interoperability — four illustrated panels; Compare BI aggregation, model training and validation, message routing, retention and freshness.](worked-card-analytics-interop.png)

*Illustrated study card 5 of 8 — Compare BI aggregation, model training and validation, message routing, retention and freshness. Open the image to enlarge it; the complete explanation and accessible text remain below.*

Choose analytical structures from the questions, resource impact and required freshness of their results.

#### Separate analytical and operational work

Business Intelligence (BI) workloads often scan and aggregate more data than short operational transactions. They can compete with transactional work for CPU, memory, and I/O, so a design must balance query latency, data freshness, storage, and the effect on operational users. The right choice depends on the questions, dataset size, concurrency, refresh target, and measured resource impact.

An IRIS BI cube defines dimensions and measures over source data. Building it populates fact and related tables and creates indexes used by the analytical model; the build can read source data and consume CPU and I/O. A full build and a selective build have different scopes, and selective build operations must match the model changes. Schedule or isolate builds when their resource demand would interfere with operational work, and verify the build options supported by the target release.

Schema shape also changes the cost. Normalized tables help control duplication and update consistency, while repeated analytical joins may be expensive. A denormalized fact table can simplify recurring aggregates but adds redundant storage and data-maintenance work. BI-specific indexes can improve selected queries while increasing storage and write cost, so validate both sides with representative data.

#### Compare query and isolation options

Direct SQL can be appropriate for a small number of bounded reports when measured query cost fits the operational workload. A reporting copy populated by an ETL process gives more control over the analytical schema and refresh schedule but adds synchronization and storage. A reporting asynchronous mirror can offload reads from the primary, with replication lag and member resource use as explicit tradeoffs.

SQL columnar storage is a separate layout option for analytical patterns that aggregate across columns; it is not the same feature as a BI cube. Row-oriented layouts generally suit frequent transactional row operations, while columnar layouts can help selected analytical queries. Indexes, layout choices, and cube builds should be compared using representative data because their write, storage, and maintenance costs differ.

Sharded tables can execute shard-local portions of a query across data nodes and combine the results, which can help large analytical scans. The query still depends on how its data is partitioned and on the cost of coordinating work across nodes; do not assume that every BI query or table benefits from sharding.

| Approach | Freshness | Main cost to measure | Candidate fit |
| --- | --- | --- | --- |
| direct SQL or object queries | current committed database state | query CPU, reads, and operational contention | bounded reports with measured low impact |
| ETL reporting copy | pipeline-dependent | transfer, refresh, duplicate storage, and recovery | independent reporting lifecycle or schema |
| reporting async mirror | replication-lag dependent | member resources, lag, and failover plan | read offload when stale results are acceptable |
| BI cube | build and refresh dependent | source reads, fact/index storage, build time, and maintenance | repeated multidimensional analysis |
| SQL columnar tables or indexes | current table data | storage, update cost, and query-plan behavior | supported aggregate-heavy SQL workloads |

#### IntegratedML addresses a different need

**IntegratedML** uses SQL to create, train, validate, and invoke predictive machine-learning models. It is not another name for BI cubes or a general replacement for analytical query design. Include it when the application requires predictions from models; plan its data, model, and compute requirements separately from reporting and aggregation.

#### Example: a five-minute dashboard target

A dashboard needs monthly totals with no more than five minutes of staleness. A direct SQL aggregate is the simplest choice if it is selective and representative concurrency tests show no unacceptable impact on transactions. A reporting copy or asynchronous mirror can isolate reads but adds refresh or replication delay. A cube may fit repeated multidimensional analysis when its model and build lifecycle justify the extra structures and operations.

For every option, measure both report latency and operational impact. A fast single-user query does not show how analytics behave under concurrency, and a stale result is acceptable only if the product requirement says so.

#### Worked example — Budget a reporting freshness target

A dashboard requires data less than five minutes old. In a hypothetical measurement, journal transfer takes 40 seconds, application on the reporting async takes 50 seconds, and the BI refresh takes 120 seconds: total lag is about 210 seconds before query/cache effects. Monitor the full chain, not only network transfer.

A cube adds dimensions and measures for MDX analysis; building or synchronizing it has its own cost. **ETL** means Extract, Transform, Load and adds a refresh pipeline. **iKnow**, where supported in the selected release and deployment, indexes text concepts and relationships; budget its domain storage, indexing CPU and journals separately from ordinary rows. **IntegratedML** trains and invokes predictive models and is not a replacement name for BI or iKnow. Choose the reporting design from workload isolation and measured freshness.

#### Budget freshness across the whole analytical path

![Operational data passes through optional reporting replication and a BI refresh before the dashboard](worked-bi-freshness.png)

*Figure — The illustrative lag budget is 40 + 50 + 120 = 210 seconds before query/cache delay.*

The 210-second example leaves only 90 seconds of a five-minute target for scheduling, query execution and caches. A refreshed cube on an asynchronous copy can compound two sources of staleness. A direct SQL report avoids a separate refresh pipeline but still needs a defined isolation/consistency expectation and acceptable operational impact.

Use a representative concurrent benchmark: run order writes while the reporting query or cube build runs, compare transaction tail latency and report freshness, then repeat against the proposed reporting destination. Include additional storage, backups, indexing and rebuild time in the decision. A schema optimized for daily aggregates may simplify reads while making ingestion and correction more expensive.

**Release caveat:** iKnow is a distinct text-analysis feature in applicable releases and deployments. Verify its availability and support for the chosen installation before budgeting a domain or proposing it for a new solution. The architectural point here is that derived analytical structures have independent build, storage and freshness costs; this objective is not an implementation guide for iKnow or model training.

### Documentation References

- [InterSystems IRIS Business Intelligence](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=D2GS_ch_intro)
- [Compiling and building cubes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=D2MODEL_ch_build_etc)
- [Reporting asynchronous mirror members](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)
- [Choosing a SQL table storage layout](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_storage)
- [InterSystems IRIS sharding](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_SHARDING)
- [IntegratedML basics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GIML_Basics)

## 10. Designs secure REST access

### Key Points

- **TLS** protects transport; authentication establishes the caller; authorization decides permitted operations and records.
- **Least privilege** applies to service database resources and business-level access checks.
- **Validate input and bind SQL values** before reading or changing stored records.
- **A valid token** does not establish a right to every record; enforce patient or tenant scope.
- **Errors and logs** must be deliberate: document status policy and avoid exposing secrets or sensitive fields.

### Detailed Notes

A secure endpoint must connect caller identity and business scope to every permitted storage operation.

#### Protect each request boundary

A REST endpoint should authenticate the caller, authorize the requested operation, validate its input, and return only permitted data. HTTP authentication headers are the recommended authentication form in the IRIS REST documentation; OAuth 2.0 is another supported option when the application is configured as a resource server. TLS protects data in transit when both ends are configured and validated, but it does not decide which records a caller may see.

Keep service identities narrow. Database resource permissions can limit what the IRIS identity can access, while application-level checks enforce rules such as a clinician's access to assigned patients. Bind data values in SQL rather than concatenating untrusted input into a statement. Return deliberate error responses without disclosing credentials, internal paths, or unrelated fields, and document the endpoint's methods, resources, parameters, and error behavior.

Logs should support investigation without recording tokens, passwords, or unnecessary sensitive fields. Set request-size, timeout, and rate controls where the application and hosting layer support them, and test that rejected requests do not bypass authorization or leave partial writes.

#### Example: enforce record-level access

For `GET /patients/482`, validate the token or other configured credentials, determine the caller's identity and permissions, parse `482` as an identifier, and check the caller's relationship to that patient before reading or serializing the record. A valid JWT is not sufficient until its signature, issuer, audience, and expiry are checked and the application's authorization policy is applied. Test a caller with no role, a role with no patient relationship, malformed input, and an authorized request. Choose `403` or `404` according to the API's information-disclosure policy.

#### Worked example — Trace authorization for one REST record

For `GET /patients/42`, test these distinct outcomes: no valid credentials → 401; authenticated caller lacking the operation's permission → 403; permitted caller with access to patient 42 → 200; permitted caller requesting an unavailable record → the service's documented 404 policy. An application may intentionally conceal existence for unauthorized records; document that choice consistently.

TLS protects transport. A service's database permissions enable the handler to read storage; the handler must still enforce the caller's permitted patient scope. A global mapping supplies neither authentication nor patient-level authorization. T3.4 §1 supplies an actual `%CSP.REST` class, and T4.2 §5 shows a custom-resource check that can guard a protected operation.

#### Follow the caller all the way to the record

![A patient request passes transport, identity, operation, record-scope and storage checks](worked-rest-boundaries.png)

*Figure — A service identity can reach the database while the caller remains unauthorized for the requested patient.*

Keep the distinction between the **external caller** and the **IRIS identity used by the handler** explicit. A broad service account can make the database read succeed even when a caller should be denied. Enforce record scope before returning or changing the record, and test the same rule across list endpoints, direct identifiers and related attachments.

| Test condition | Intended observation |
| --- | --- |
| Invalid or absent credentials | Authentication rejects the request |
| Valid identity, forbidden operation | Authorization rejects it |
| Operation allowed, wrong patient scope | Apply documented concealment/denial policy |
| Allowed record with malicious input | Reject invalid structure; bind values in SQL |
| Successful permitted request | Return only intended fields; safe audit event |

This storage chapter establishes the boundaries and the architectural tests. Use [T3.4 REST services](#topic=T3.4) for implementation and [T4.2 secure code](#topic=T4.2) for deeper access checks. The HTTP outcomes above are a deliberately defined service contract, not a claim that IRIS automatically implements every business rule or status response.

### Documentation References

- [Introduction to creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)
- [Securing REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_securing)
- [Using resources to protect assets](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_using_resources)

![T1.1 — sections 1–3: namespace routing, lifecycle separation and growth decisions](worked-overview-routing-growth.png)

*Figure — Select storage by resolution, lifecycle and the measured constraint.*

![T1.1 — sections 4–7: availability, scale, upgrades and storage protection](worked-overview-resilience-controls.png)

*Figure — Compose availability, capacity and protection without confusing their responsibilities.*

![T1.1 — sections 8–10: interoperability, analytical freshness and secure REST boundaries](worked-overview-workload-decisions.png)

*Figure — Trace every workload from its request through persistence, retention and permitted results.*

### Illustrated chapter summary cards

![Storage Architecture Cheat Sheet — Review storage resolution, capacity, upgrade planning and the complete authorization and recovery path.](worked-card-storage-cheatsheet.png)

*Illustrated study card 6 of 8 — Review storage resolution, capacity, upgrade planning and the complete authorization and recovery path.*

![Scalability & Availability Cheat Sheet — Choose scaling and availability mechanisms from measured requirements and rehearsed recovery.](worked-card-scale-availability-cheatsheet.png)

*Illustrated study card 7 of 8 — Choose scaling and availability mechanisms from measured requirements and rehearsed recovery.*

## Chapter summary

Storage architecture follows the workload and its failure consequences. A namespace decides how an application sees databases; mappings route data and code without moving them; ECP distributes application processing and caches; sharding partitions selected tables; mirrors replicate journaled database updates; and backups and external files need their own recovery plans. Security, capacity, and upgrade decisions must account for the complete path from request to stored data and back.

### Practical checks

Use a representative non-production environment to:

1. Create namespaces with separate defaults and a shared mapping, then verify which database resolves each read and write.
2. Compare a growth forecast with measured records, indexes, retention, journal, and backup requirements.
3. Test global mapping boundaries, collation, wildcard scope, and the data migration that precedes a mapping cutover.
4. Add a database to a mirror, test member activation and failover, and restore from an independent backup.
5. Measure an ECP or sharded workload before and after the planned topology change.
6. Enable or convert database encryption using the documented procedure, then rehearse key availability and restore.
7. Estimate interoperability message growth, configure purge behavior, and verify retained messages and bodies.
8. Compare a representative analytical query or cube build with operational transactions at the required freshness target.

### Design prompts

Use these as practice scenarios, not as claims about questions that appear on a certification exam: estimate a five-year forecast at 20% annual growth; isolate data for 100 tenants; design for an RPO below one second; diagnose performance degradation as a database grows; meet a data-at-rest encryption requirement; plan an upgrade from IRIS 2023.x to 2025.x; size an interoperability production handling 10 million messages per day; and reduce the operational impact of BI cube builds.

## Glossary & Cheat Sheet

- **Namespace** — logical IRIS environment that resolves code and data through database assignments and mappings; it is distinct from the database files that store the data.
- **Database** — IRIS storage unit represented by an `IRIS.DAT` file, with configuration for such properties as block size, expansion, maximum size, resources, and mounting. Block size is selected at creation and is not changed through the normal database properties.
- **Global mapping** — namespace rule that routes a global or selected subscript range to a database; it changes resolution, not the location of existing nodes.
- **ECP** — Enterprise Cache Protocol, used by distributed caching between application servers and data servers; it scales application processing and caches while data stays on data servers.
- **Sharding** — horizontal partitioning of selected table data and indexes across data nodes, with query and ingestion benefits that depend on the data and workload.
- **Mirror** — group of IRIS instances that replicate journaled changes for selected databases; a mirror supports availability and recovery but does not replace backups or replicate external files.
- **BI cube** — analytical model with dimensions and measures, built from source data into fact and related structures used by BI queries.
- **IntegratedML** — IRIS feature for creating, training, validating, and using predictive models through SQL; distinct from BI aggregation and cube design.
- **Interoperability production** — IRIS configuration that runs message-based integration components and requires deliberate message retention and purge policies.

### Visual recap

![T1.1 Glossary & Cheat Sheet | Namespace; Database; Global mapping; ECP; Sharding; Mirror; BI cube; IntegratedML; Interoperability production](worked-card-complete-cheatsheet.png)

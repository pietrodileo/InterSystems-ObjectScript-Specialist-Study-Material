# T1.1: Determines Database Storage Strategy

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Selects databases for namespaces

### Key Points
- A namespace is a logical view over globals, routines, temporary storage, and mappings.
- Separate databases when backup, security, lifecycle, or workload needs differ.
- A mapping changes where a namespace resolves data; it does not move existing data.

### Source Theory

#### 1. Determines which databases to include in namespaces

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-1) · Reproduced with permission.

#### Key Points

- **Namespace structure**: Contains default databases for globals, routines, and temporary data
- **Database separation**: Isolate application data, code, and system components logically
- **Local vs. Remote**: Choose between local databases or remote databases via ECP connections
- **Copy from existing**: Duplicate namespace configurations to maintain consistency across environments
- **Mapping override**: Use global, routine, and package mappings to access data across databases

#### Detailed Notes

##### Overview

A namespace in InterSystems IRIS serves as a logical workspace that references multiple databases for different purposes. When designing namespace architecture, developers must determine which databases to include based on data access patterns, security requirements, and application boundaries.

##### Namespace Components

- **Default Database for Globals**: Required for data storage
- **Default Database for Routines**: Optionally separate for code storage
- **Temporary Database**: Can reference IRISTEMP or a custom temporary database

##### Best Practices for Database Separation

- **Functional Domain Isolation**: Application data should reside in dedicated databases separate from code databases, allowing independent backup schedules and security policies
- **System Database Protection**: IRISSYS and IRISLIB provide core functionality and should not store application data
- **Shared Reference Data**: When multiple applications share common reference data, store it in a shared database and map into multiple namespaces
- **Remote Databases**: Use Enterprise Cache Protocol (ECP) for distributed architectures where application servers access data on remote data servers
- **Environment Consistency**: The "Copy from" feature during namespace creation allows rapid deployment of consistent namespace configurations across development, test, and production environments

#### Documentation References

- [Configuring Namespaces](https://docs.intersystems.com/irisforhealthlatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_createnamespace)
- [Namespace Basics](https://docs.intersystems.com/irisforhealthlatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_using_namespaces)

### Detailed Notes
A namespace is the logical environment in which code runs. It can use different databases for globals and routines, a temporary database, and mappings to additional databases. The globals and routines databases may be shared or separated according to the application's operational needs.

When a namespace maps a global or package to a database, that mapping affects resolution within the namespace. Existing content remains where it is until it is moved. Plan the data move and namespace mapping together, and keep mappings narrow enough to avoid hiding local content.

#### Worked scenario: route an application through namespaces

Assume `APP` serves writes to customer orders and `REPORT` serves read-only analytics. Give each namespace its own default data database when its lifecycle differs, and use a shared code database only when the deployment and access policy are intentionally shared. A narrow `^Country` global mapping can expose reference data from `LOOKUP` to both namespaces. The resolution path is then explicit: `APP` writes `^Order` to its default data database and reads `^Country` from `LOOKUP`; `REPORT` reads mapped order data only if that database is mounted or reachable through its configured topology.

| Namespace | Globals default | Routines default | Mapping | Purpose |
| --- | --- | --- | --- | --- |
| APP | APPDATA | APPCODE | `^Country` → LOOKUP | transactional work |
| REPORT | REPORTDATA | APPCODE | `^Country` → LOOKUP | reports and shared reference data |

A mapping changes name resolution; it does not copy the existing nodes. Validate the destination and migrate data before switching the mapping, then test through each namespace. For tenant isolation, separate namespaces and data databases can provide a clearer security and restore boundary. A tenant subscript alone is not an authorization boundary: all callers still need the right resource permissions and record-level checks. Avoid putting application data in system databases, and document which databases, mappings, and resources each namespace depends on.

### Documentation References
- [Namespaces and databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [Adding mappings to a namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap)

## 2. Plans storage for expected growth

### Key Points
- Estimate data volume, growth rate, concurrency, and retention before choosing a layout.
- Vertical resources, ECP, sharding, and multivolume databases solve different scaling needs.
- Validate capacity plans with representative workloads and monitoring.

### Source Theory

#### 2. Recommends architecture based on data growth expectations

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-2) · Reproduced with permission.

#### Key Points

- **Initial sizing**: Configure initial database size, expansion increment, and maximum size limits
- **Vertical scaling**: Add CPU, memory, and disk resources to existing servers for growth
- **Horizontal scaling**: Distribute data across multiple servers using ECP or sharding
- **Multivolume databases**: Automatically span multiple disk volumes when size thresholds are reached
- **Growth monitoring**: Track database size, free space, and expansion patterns over time

#### Detailed Notes

##### Overview

Database architecture must anticipate data growth to avoid performance degradation and system outages. When creating databases, administrators configure three critical size parameters.

##### Critical Size Parameters

- **Initial Size**: Typically starting at 1 MB minimum
- **Expansion Increment**: Default 12% of current size or 10 MB, whichever is larger
- **Maximum Size**: Default unlimited unless explicitly set

For predictable growth, setting a non-zero expansion value prevents frequent small expansions that can fragment the database.

##### Vertical Scaling Approaches

- **Memory Increases**: Improves database cache efficiency
- **Faster Disk Subsystems**: Improves I/O throughput
- **Additional CPU Cores**: Supports more concurrent users

However, vertical scaling has practical limits based on hardware maximums and cost constraints.

##### Horizontal Scaling Options

- **Enterprise Cache Protocol (ECP)**: Separates application processing from data storage, allowing multiple application servers to access centralized data servers
- **Sharding**: Partitions data across multiple data nodes, enabling linear scalability for massive datasets
- **Multivolume Databases**: Automatically create new volume files when the current volume reaches a configured threshold size, allowing databases to span multiple file systems or storage arrays without application disruption

##### Cloud and Monitoring Considerations

For applications with unpredictable growth patterns, cloud deployments with elastic storage and compute resources provide flexibility to scale up or down based on actual demand. Monitoring database free space, expansion frequency, and I/O wait times provides early warning of capacity constraints requiring architectural changes.

#### Documentation References

- [Databases General Information](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_manage_databases#GSA_manage_databases_info)
- [Scalability Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_scalability)

### Detailed Notes
Storage planning starts with the shape of the workload: record size, index growth, transaction rate, retention, concurrent users, and recovery requirements. A larger database file alone does not address a CPU, memory, or I/O bottleneck.

Vertical scaling adds resources to an instance. ECP separates application processing from data storage. Sharding distributes data across nodes when partitioning is appropriate. Multivolume databases address storage layout across volumes. Select an option from measured constraints and operational requirements; do not treat these approaches as interchangeable or assume that adding nodes always improves a workload.

#### Worked estimate: capacity is a workload model

Suppose the service currently stores 100 GB and product forecasts point toward 10 TB over three years. First separate live records, indexes, journal volume, backups, and retained messages; the database file size is not the whole storage requirement. For an illustrative 5% monthly growth rate, live data after 36 months is about `100 × 1.05^36 ≈ 580 GB`, before index overhead, replicas, backups, or safety margin. A 10 TB forecast therefore needs another explanation, such as a much higher ingest rate or long retention. Write assumptions beside each estimate so the team can revise them.

| Observed constraint | Measure first | Candidate response |
| --- | --- | --- |
| CPU saturated, storage wait low | CPU by process and query | tune work or add compute after profiling |
| application servers repeat remote reads | ECP latency and cache hit behavior | evaluate ECP with a data server |
| one dataset exceeds a node’s practical capacity | partition key and cross-shard queries | evaluate sharding |
| filesystem nearly full | physical free space and database growth | add capacity; a larger configured maximum alone does not add disk |

Estimate peak concurrent transactions and retention, not just average rows per day. Test with representative distributions: an index can add substantial write and storage cost. Keep a capacity buffer sized to recovery and operational needs, and monitor actual growth against the forecast. Multivolume storage can span configured volumes; it does not remove filesystem, throughput, or failure-domain planning.

### Documentation References
- [Namespaces and databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [InterSystems IRIS documentation: scalability and database configuration](https://docs.intersystems.com/irislatest/)

## 3. Structures globals for mappings

### Key Points
- Put partition boundaries in stable, meaningful global subscripts.
- Global and subscript mappings route reads and writes through namespace configuration.
- Mapping precedence and collation can affect which data a namespace sees.

### Source Theory

#### 3. Structures data appropriately for global mappings

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-3) · Reproduced with permission.

#### Key Points

- **Subscript-level mapping**: Map specific global subscript ranges to different databases
- **Wildcard mappings**: Use asterisk (*) to map multiple globals with common naming patterns
- **Range specifications**: Define subscript ranges using (BEGIN):(END) or literal values
- **Mapping priority**: Mapped content overrides local content with identical identifiers
- **Cross-database access**: Enable transparent data access across physical database boundaries

#### Detailed Notes

##### Overview

Global mappings provide a powerful mechanism for structuring data across multiple databases while maintaining transparent application access. When designing global structure for mapping, developers should organize data hierarchically with logical separation at the top-level subscript, enabling efficient subscript-level mappings.

##### Example: Facility-Based Partitioning

Storing patient data by facility in ^Patient(facilityID, patientID) allows:

- Mapping ^Patient(1) through ^Patient(100) to one database
- Mapping ^Patient(101) through ^Patient(200) to another database
- Effectively partitioning data by facility across databases

##### Subscript Mapping Syntax

- **Numeric Ranges**: (1):(100) maps numeric subscript ranges
- **Alphabetic Ranges**: ("A"):("M") maps alphabetic ranges
- **Complex Multi-Level**: ("B",23,"m"):("E",5) maps complex multi-level subscript hierarchies
- **Special Tokens**: (BEGIN) and (END) represent the first and last possible subscript values in collation order
- **Wildcard Mappings**: ^ABC* maps all globals beginning with ABC to a specified database

##### Mapping Precedence

Critical to understand is mapping precedence: mapped globals take priority over local globals of the same name, potentially hiding local data. Therefore, mappings should be as specific as possible to avoid unintended conflicts.

##### Architectural Patterns Enabled by Mappings

- **Data Archival**: Map historical subscript ranges to archive databases
- **Multi-Tenancy**: Map tenant-specific subscript ranges to isolated databases
- **Data Partitioning**: Distribute large globals across multiple databases for I/O parallelism
- **Distributed Architectures**: Combine with ECP remote database access to run application logic on application servers while data resides on dedicated data servers

#### Documentation References

- [Global Mappings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_namespace_mappings#GSA_namespace_mappings_global)
- [Global Structure Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_structure)

### Detailed Notes
Global mappings choose the database that stores a global. A mapping can cover the whole global, a particular subscript, or a range of subscripts. Use a range when the first subscript is a stable partition key, such as a facility number, tenant ID, or date bucket. Keep the key at a consistent level in the global tree so that related records follow the same routing rule.

For example, suppose patient nodes use `^Patient(facilityID, patientID, field)`, and facility IDs 1–100 should live in one database while IDs 101–200 live in another. Subscript ranges use a **lower-inclusive, upper-exclusive** boundary. The first mapping is therefore `(1):(101)`, and the next is `(101):(201)`. The shared boundary `101` belongs only to the second range. Using `(1):(100)` would stop before 100, so facility 100 would not match that range.

```objectscript
set ^Patient(17,9001,"Name") = "Ada"
set ^Patient(117,9002,"Name") = "Grace"
write ^Patient(17,9001,"Name"), !
```

With the two mappings configured, the first write is routed by facility 17 and the second by facility 117. The ObjectScript references keep the same form: the namespace resolves the mapped database for reads and writes. The application must still use the same subscript convention on every code path; a record written under a different key shape will not follow the intended partition rule.

An exact subscript mapping can target one branch, such as `(17)`. A range can also contain multiple subscripts, for example `("B",23,"m"): ("E",5)`, so the mapping boundary can describe a path through a multi-level tree. `BEGIN` and `END` stand for the first and last possible subscripts in collation order. Since ordering is part of the boundary, check the global's collation and real keys before relying on an alphabetic or mixed-type partition.

The `*` wildcard applies to **global names**, such as `PAT*`; it does not select arbitrary subscripts inside a global. For subscript-level mappings, specify the subscript or range explicitly. If a mapped global name overlaps content in the namespace's local database, the mapped content is visible in place of that local content, so keep rules narrow and review overlaps before saving them.

Finally, adding a mapping does not move existing nodes. It changes where the namespace looks for matching content. If the records still reside only in the old database, the new mapping can make them appear missing. Plan and verify a data move or copy, then test representative reads and writes through the target namespace before switching traffic.

#### Check the routing boundary before moving data

For a global shaped as `^Patient(facilityID, patientID, field)`, a first-subscript range is useful only if all writers use the same key shape. With lower-inclusive and upper-exclusive ranges, `(1):(101)` includes facility IDs 1 through 100 and `(101):(201)` includes 101 through 200.

| Facility | Route | Reason |
| ---: | --- | --- |
| 1, 99, 100 | DB-A | `1 <= facilityID < 101` |
| 101, 200 | DB-B | `101 <= facilityID < 201` |
| 201 | neither range above | needs an explicit next range or default route |

For date keys, `(1900):(2020)` places years before 2020 in the archive and `2020` onward in a second range such as `(2020):(10000)`. A careless `(1):(100)` ends before 100. Alphabetic and mixed-type keys also depend on subscript collation; inspect the actual keys and collation instead of assuming ordinary string order. A global-name wildcard such as `PAT*` selects names beginning with that prefix, not any subscript branch. A mapping can also shadow same-named local content. Before cutover, inventory the old and new locations, move or copy nodes deliberately, then read and write boundary values through the target namespace. Routing alone is not migration.

### Documentation References
- [Adding mappings to a namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap)
- [Global mapping and subscript-level mapping](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_mapping)
- [Global configuration parameters and subscript mappings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_Global)

## 4. Designs for mirroring

### Key Points
- Mirroring supports availability and disaster-recovery designs with different member roles.
- Decide which databases belong in the mirror and plan failover behavior.
- External filesystem data needs a separate replication plan.

### Source Theory

#### 4. Assesses mirroring implications for database design

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-4) · Reproduced with permission.

#### Key Points

- **Mirror membership**: Only databases added to the mirror configuration are replicated
- **Journaling required**: Mirrored databases must have journaling enabled for synchronization
- **Property synchronization**: Database size and configuration sync from primary to backup/async members
- **Block size immutability**: Cannot change block size after database creation in mirrored environments
- **Failover considerations**: Design for automatic failover with mount-at-startup and resource settings

#### Detailed Notes

##### Overview

Database mirroring in InterSystems IRIS provides high availability through automatic failover between primary and backup instances, with optional disaster recovery async members. When designing databases for mirrored environments, several architectural constraints and considerations apply.

##### Key Constraints

- **Explicit Configuration**: Databases must be explicitly added to the mirror configuration; merely existing on a mirror member does not enable mirroring
- **Journaling Requirement**: Journaling is mandatory for mirrored databases because synchronization relies on journal file transmission from primary to backup members
- **Block Size Immutability**: Block size cannot be changed after database creation, so initial block size selection (default 8KB) must consider long-term requirements
- **Encryption Status**: The encryption status of a mirrored database cannot be changed after creation, requiring careful planning during initial database configuration

##### Property Synchronization

Database properties on backup and async members synchronize automatically from the primary, including current size, expansion settings, and maximum size. This means manual size adjustments on non-primary members may be overwritten.

##### Failover Considerations

- **Mount Required at Startup**: Should be enabled to ensure the instance will not become primary unless all required databases mount successfully and complete journal recovery
- **Resource-Based Security**: Settings must be consistent across all mirror members to maintain access control during failover
- **Stream Data**: File streams are not automatically mirrored, requiring separate replication mechanisms if critical
- **Multivolume Support**: Mirrored databases support multivolume configuration, but volume expansion occurs independently on each mirror member based on its local disk availability

Database architecture should minimize dependencies on non-mirrored components to ensure complete application availability after failover.

#### Documentation References

- [Mirroring Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror)
- [Configuring Databases in a Mirror](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config#GHA_mirror_set_configdbs)
- [Mirrored Database Considerations](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config#GHA_mirror_set_configdbs_consid)

### Detailed Notes
Mirroring is a deployment and recovery design. The database set, member roles, failover resources, network, and recovery objectives determine whether an application can continue after a member failure. A design should include application connection behavior and how operators confirm that required databases are available after failover.

Data stored outside IRIS databases, such as external filesystem content, is not replicated by database mirroring itself. Identify those dependencies explicitly. Do not equate mirroring with backups: a mirror does not replace a tested backup and restore plan.

#### Worked recovery scenario: what is in the mirror?

A primary holds `APPDATA` and `APPCODE` in a mirror set; uploaded PDFs are stored in a separate filesystem path, and audit records use the instance audit database. After primary failure, a backup member can take the configured failover role for databases actually added to that mirror. The mirror does not automatically reproduce the external PDF directory, and `IRISAUDIT` cannot be mirrored. Put each dependency in a recovery inventory and define how it is replicated or restored.

| Dependency | Mirror outcome | Separate plan |
| --- | --- | --- |
| mirrored data and code databases | journal updates are transmitted to mirror members | test failover and database-set consistency |
| external uploaded file | outside the database mirror | replicate or restore files and reconcile references |
| audit records | depends on the audit configuration | protect and retain according to audit policy |
| asynchronous reporting member | receives updates with possible lag | measure lag and accept a nonzero data-loss window |

State the required RPO and RTO, then test whether the topology meets them under network interruption and member restart. An async reporting member is useful for offloading queries but is not a zero-loss promise. A mirror supports availability and recovery; it does not replace independent backups or a restore drill. Keep related databases that must fail over consistently in the same planned set, and verify supported membership and upgrade procedures for the exact release.

### Documentation References
- [Configuring mirroring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)
- [Mirroring overview](https://docs.intersystems.com/irislatest/)

## 5. Plans configuration for scale

### Key Points
- Buffer pools, lock structures, process memory, and workload concurrency interact.
- Measure the bottleneck before changing instance settings.
- Test changes under representative load and keep a rollback path.

### Source Theory

#### 5. Evaluates configuration settings for scaling applications

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-5) · Reproduced with permission.

#### Key Points

- **Database cache sizing**: Allocate memory to minimize disk I/O for working set
- **Lock table configuration**: Size lock structures for concurrent transaction volume
- **Journal settings**: Balance data protection with journal write performance impact
- **ECP configuration**: Tune network buffers and connection parameters for distributed caching
- **Sharding parameters**: Configure data nodes, compute nodes, and shard key design

#### Detailed Notes

##### Overview

Scaling InterSystems IRIS applications requires careful configuration of multiple system parameters that interact to determine overall performance and capacity.

##### Database Cache Configuration

- **Purpose**: Database cache (global buffer pool) should be sized to hold the application's working set in memory, minimizing physical disk reads
- **Undersized Impact**: Causes excessive disk I/O and poor performance
- **Oversized Impact**: Wastes memory that could support more application processes
- **Monitoring**: Cache efficiency can be monitored through database cache hit ratios, with targets typically above 95% for OLTP workloads

##### Key Memory Settings

- **Lock Table Size**: Determines how many concurrent locks the system can manage; applications with high transaction concurrency or long-held locks require larger lock tables
- **Routine Buffer Pool**: Stores compiled routine and class code in memory; adequate sizing reduces compilation overhead and code loading time
- **Generic Memory Heap (gmheap)**: Provides shared memory for system structures; should be sized based on the number of concurrent processes and ECP connections

##### Distributed Architecture Tuning

For distributed architectures using ECP, network buffer sizes and connection pools must be tuned based on network latency and bandwidth. Application servers cache data from data servers; sizing application server caches based on locality of reference patterns improves performance.

##### Sharded Cluster Decisions

- **Data Nodes**: Number of data nodes for partitioning
- **Compute Nodes**: Deployment for workload separation
- **Shard Key Selection**: Critical for data distribution
- **Rebalancing Strategies**: Required as data volumes grow

##### Journaling Considerations

- **Journaling Requirement**: Journaling is required for transactions and cannot be disabled in most environments
- **Journal Buffers**: Journal buffers are written to disk every 2 seconds automatically
- **Non-Journaled Databases**: Use non-journaled databases (like IRISTEMP) only for data that can be recreated, such as print queues, temporary data, or session caches
- **Production Systems**: Always enable journaling for databases containing critical data to ensure data protection and recovery capabilities

##### Capacity Planning

Configuration parameters should be established through capacity planning based on expected workload characteristics (transactions per second, concurrent users, data volume) and validated through performance testing under realistic load conditions.

#### Documentation References

- [Memory and Startup Settings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_mem)
- [ECP Configuration](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_ecp)
- [Sharding Deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_sharding)

### Detailed Notes
Configuration affects how IRIS uses memory, handles concurrent work, and accesses storage. An undersized cache can increase physical I/O; a larger cache can compete with memory needed by processes and other services. Lock pressure can reflect transaction design or long-held locks as well as a configured limit.

Use monitoring and load tests to identify the resource under pressure. Change one relevant setting at a time, compare before-and-after measurements, and check application behavior. Numeric settings and defaults depend on the IRIS version and the deployment, so avoid memorizing a universal target without context.

#### Diagnose before changing a setting

Treat configuration as a hypothesis about a measured bottleneck. If a repeatable query workload has high physical reads and the working set is larger than cache, test a cache change against the same workload and compare I/O, latency, and memory pressure. If CPU is already saturated while physical reads are low, a larger global buffer cache may consume memory without fixing the limit. Measure process capacity, routine/global buffers, lock waits, storage latency, and network behavior in the environment where the issue occurs.

A useful experiment changes one factor, records a baseline, defines a success measure, and has a rollback. For an ECP design, application servers can run request logic while a data server hosts databases; evaluate network latency, ECP cache behavior, failover, and process capacity. “Stateless” application servers still have process state during a request and still need correctly configured credentials and services. Licensing and connection limits depend on the product and deployment contract, so do not infer them from CPU count alone. Buffer percentages, expansion defaults, and flush intervals are not universal tuning rules. Revisit them after a release, hardware, or workload change.

### Documentation References
- [Memory and startup settings](https://docs.intersystems.com/irislatest/)
- [Monitoring and performance documentation](https://docs.intersystems.com/irislatest/)

## 6. Plans for upgrades

### Key Points
- Review supported upgrade paths, compatibility notes, and deprecated features.
- Test application behavior and database operations on a representative non-production system.
- Back up and verify recovery procedures before changing production.

### Source Theory

#### 6. Considers upgrade impacts on database architecture

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-6) · Reproduced with permission.

#### Key Points

- **In-place upgrades**: Database files and configuration preserved during version upgrades
- **System database conversion**: IRISSYS and IRISLIB upgraded automatically to new version format
- **Application compatibility**: User databases remain compatible across InterSystems IRIS versions
- **Feature deprecation**: Review deprecated features that may affect database access patterns
- **Backup before upgrade**: Always backup databases before performing version upgrades

#### Detailed Notes

##### Overview

InterSystems IRIS upgrades preserve existing database architecture and data while updating system software and system databases.

##### What Gets Preserved

During an in-place upgrade using the REINSTALL=ALL command-line property, the installer preserves:

- The iris.cpf configuration file
- All user databases (their IRIS.DAT files)
- Application code
- Namespace configurations

System databases IRISSYS and IRISLIB are upgraded to the new version's format, which may involve internal structure changes to support new features or improved performance.

##### Database Architecture Considerations

- **Block Size Compatibility**: Databases created with non-standard block sizes (larger than 8KB) must be validated for continued support in the new version
- **Encryption Settings**: Keys must be preserved during upgrades, requiring coordination with key management systems
- **Mirrored Database Procedures**: Typically, the backup member is upgraded first, allowed to rejoin the mirror, then the primary is failed over and upgraded (rolling upgrade approach minimizes downtime)

##### Application Compatibility

- **Deprecated API Usage**: Review applications for deprecated ObjectScript functions or SQL syntax that may still work but could impact performance or future compatibility
- **Class Recompilation**: Class definitions may need recompilation after upgrade to take advantage of new storage optimizations or index implementations
- **Custom Collation**: Globals using custom collation must be validated for compatibility

##### Testing and Validation

- **Pre-Production Testing**: Upgrade impact testing should be performed in non-production environments first
- **Validation Checks**: Verify database access performance meets expectations, application functionality remains intact, and backup/restore procedures work correctly
- **Integrity Checks**: Run ^INTEGRIT or DBCHECK utilities post-upgrade to verify database structure consistency
- **Rollback Planning**: Include rollback procedures in case upgrade issues arise, requiring restoration from pre-upgrade backups

#### Documentation References

- [Upgrading InterSystems IRIS](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCI_upgrade)
- [Version Upgrades via Command Line](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GIEWIN_clref#GIEWIN_clref_properties)

### Detailed Notes
An upgrade can change system components, supported APIs, compiler behavior, and operational requirements. Inventory application dependencies, installed extensions, integrations, and data volumes before selecting an upgrade path.

Test a restored production-like copy, then validate schema compilation, queries, jobs, security, interoperability, and recovery. Keep a documented rollback or restore plan. The exact upgrade procedure and compatibility constraints depend on the starting and target releases; follow the matching release documentation rather than assuming every release can be crossed in one step.

#### A release runbook begins with dependencies

An IRIS instance has one engine version. Placing two modules in different databases can separate their storage and restore needs, but it does not let them run on separate engine versions inside that instance. Before an upgrade, inventory databases, namespaces, mappings, compiled classes, client drivers, external libraries, services, and operational procedures. Test the application against the target release using a representative copy of data and the same relevant configuration.

A practical sequence is: verify supported source-to-target paths; back up and test restore; review release notes and deprecated behavior; compile/import into a test instance; run compatibility, data-shape, security, and performance checks; rehearse rollback; then schedule the production change. For mirrored systems, follow the vendor procedure for the specific version pair and topology. Do not assume every mirror supports a rolling upgrade. After the change, verify database mounting, services, scheduled tasks, query plans, integration credentials, and application health. Keep code/data separation and mapping documentation because they make deployment and restore planning clearer, not because they isolate engine upgrades.

### Documentation References
- [InterSystems IRIS upgrade documentation](https://docs.intersystems.com/irislatest/)
- [InterSystems product release notes](https://www.intersystems.com/support/)

## 7. Includes security in storage design

### Key Points
- Separate access control, encryption at rest, and transport security.
- Choose database-level or data-element encryption according to the threat model.
- Protect key material, backups, audit data, and external stream locations.

### Source Theory

#### 7. Addresses security requirements in storage design

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-7) · Reproduced with permission.

#### Key Points

- **Database resources**: Assign resource names to control read/write/admin access via roles
- **Database encryption**: Enable encryption at database creation for data-at-rest protection
- **Stream location security**: Configure stream directories with appropriate file system permissions
- **Mount read-only**: Prevent modifications by mounting databases in read-only mode
- **Audit database isolation**: IRISAUDIT database must be separate and protected

#### Detailed Notes

##### Overview

Security must be integrated into database architecture from initial design through operational deployment.

##### Resource-Based Access Control

- **Database Resources**: Each database is associated with a resource (named %DB_databasename by default) that controls access permissions
- **Permission Types**: Users and roles are granted permissions (Read, Write, or Use) to database resources
- **Least Privilege Principle**: Assign minimal necessary permissions to each role, and assign roles to users based on their job functions

##### Database Encryption

- **Purpose**: Protects data at rest from unauthorized access if physical storage media is compromised
- **Configuration Timing**: Encryption must be enabled during database creation; it cannot be added or removed afterward
- **Key Management**: Encryption keys must be available during database mount, requiring secure key storage and distribution mechanisms
- **Mirroring Requirement**: Mirrored databases require consistent encryption settings across all mirror members, with coordinated key management
- **Performance Impact**: Typically less than 5% for most workloads due to hardware acceleration (AES-NI instructions)

##### Stream Data Security

- **Default Storage**: Streams are stored in subdirectories under the database directory
- **Custom Locations**: Custom stream locations can be specified
- **File System Permissions**: Stream directories must have appropriate permissions to prevent unauthorized access
- **Sensitive Data**: For highly sensitive data, streams should be stored on encrypted file systems or within the database itself

##### Audit and Special Considerations

- **IRISAUDIT Database**: Must be protected from modification by application code and users; should be on separate physical storage from application databases
- **Read-Only Mounting**: Prevents all modifications, useful for reference databases, archived data, or reporting databases
- **Network Security**: Address network-level protection for remote databases accessed via ECP, including TLS encryption and network access controls

#### Documentation References

- [Using Resources to Protect Assets](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_resource)
- [Database Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt)
- [Auditing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_audit)

### Detailed Notes
Storage security spans database resources and roles, encryption keys, operating-system permissions, backup handling, and connections to remote systems. Database encryption protects database blocks at rest; data-element encryption is an application-level choice for selected fields. Neither replaces authorization checks.

Include key availability and rotation in recovery plans. Check whether backups, journals, exported files, and filesystem-based stream content have the protection the application requires. Secure network access separately with the supported TLS and authentication configuration for each connection.

#### Map controls to the artifact they protect

Consider a service that stores medical notes, billing data, and attached documents. Database resources and role permissions control which IRIS identities can access database operations; application authorization must still decide whether a clinician may see a particular patient. TLS protects data in transit when configured and verified at both ends. Database encryption protects covered database files at rest, while data-element encryption is for selected values that need application-level handling. Audit policy records selected security events and is not the same as a complete record of every read.

| Artifact or path | Question to answer |
| --- | --- |
| live database | which identities have read/write resources; is database encryption enabled? |
| selected sensitive field | where are keys managed and how are values decrypted for authorized use? |
| journal and backup | are these files protected by the relevant backup, storage, and key procedures? |
| external stream/file | what filesystem ACL, encryption, replication, and retention apply? |
| network connection | is TLS required, and are peer and host identity checked? |

A protected database does not prove that exported files, backups, journals, or external streams are encrypted. IRIS online backup files are not encrypted merely because the source database is encrypted; protect the backup destination separately. Rehearse restore with the required keys and least-privilege operator access. Separate databases where security, lifecycle, or recovery requirements differ, and document the resource grants and key custody needed to recover them.

### Documentation References
- [Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt)
- [Using resources to protect assets](https://docs.intersystems.com/irislatest/)
- [Namespaces and databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [Backup and restore](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_backup)

## 8. Evaluates interoperability

### Key Points
- Interoperability productions add message processing, persistence, retries, and operational tooling.
- Estimate message retention and throughput when planning storage and I/O.
- Balance replay and audit needs with purge and capacity policies.

### Source Theory

#### 8. Evaluates interoperability functionality costs and benefits

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-8) · Reproduced with permission.

#### Key Points

- **ENSLIB database overhead**: Interoperability adds message storage and routing database requirements
- **Message persistence**: All messages stored persistently, increasing database size and I/O
- **Production configuration**: Separate namespaces for interoperability productions recommended
- **Purge management**: Message purge schedules critical to control database growth
- **ECP for productions**: Distribute production processing across application servers for scalability

#### Detailed Notes

##### Overview

InterSystems IRIS interoperability functionality (productions, business services, operations, and processes) introduces significant database architecture considerations due to message persistence requirements.

##### Message Storage Implications

- **Persistent Storage**: All messages flowing through productions are stored persistently in the ENSLIB database (or a custom-named database), enabling message resend, replay, and auditing
- **Database Growth**: High-throughput productions processing millions of messages daily can generate gigabytes of database growth
- **Capacity Planning**: Requires separate capacity planning for message storage distinct from application data storage

##### Cost-Benefit Analysis

**Costs:**

- Performance overhead of message persistence (every message requires database writes for headers, bodies, and search tables)

**Benefits:**

- Guaranteed message delivery
- Automatic retry on failure
- Complete message audit trails

##### Purge Management

Message purge management becomes a critical operational task:

- Purge schedules must balance retention requirements for compliance and troubleshooting against database size constraints
- Automated purge tasks should run regularly to remove messages beyond retention periods
- Consider archiving critical messages to separate storage before purge

##### Architectural Best Practices

- **Namespace Isolation**: Deploy interoperability productions in dedicated namespaces separate from application namespaces
- **Physical Storage Separation**: For high-volume productions, place message database and application database on separate physical storage for I/O parallelism
- **ECP Scaling**: Production processing on application servers with message storage on data servers provides horizontal scalability

##### Security and Mirroring Considerations

- **Message Security**: Message data may contain sensitive information requiring encryption and access controls
- **Configuration Protection**: Production configuration (routing rules, transformations, credentials) must be protected from unauthorized modification
- **Mirroring Trade-offs**: Consider whether message databases should be mirrored (for high availability) or excluded (for performance, accepting message loss during failover)

#### Documentation References

- [Interoperability Productions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ECONFIG_intro)
- [Message Storage and Purge](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=EGDV_managing_msg_purge)
- [Production Configuration](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ECONFIG_settings)

### Detailed Notes
Interoperability can connect applications through services, processes, and operations. Its value depends on message routing, transformation, monitoring, retry, and operational support needs. Persistent messages can improve troubleshooting and replay, while increasing database, journal, and I/O demand.

Estimate message volume and retention from the production's real workload. Define purge, error handling, sensitive-data protection, and recovery behavior. A separate namespace or database can help isolate operational needs, but it is a design option rather than a universal requirement.

#### Worked message-retention estimate

Suppose an interoperability production accepts 1,000,000 messages each day and must retain 30 days. At an illustrative average payload of 4 KB, raw payload alone is about 120 GB for the period (`1,000,000 × 30 × 4 KB`). This is not a capacity quote: message metadata, indexes, transformations, retries, journaling, growth, and backups add storage. Measure a representative production-like message and use observed size and backlog to refine the model. A failed downstream system can make the backlog, rather than normal daily volume, the dominant case.

Separate three kinds of state in the design: production definitions and code, environment-specific settings/credentials, and runtime message data. The definitions can be versioned and promoted; secrets belong in the deployment’s credential mechanism; message records need capacity, retention, purge, and recovery policies. Keep production class data in supported configuration and avoid unsupported direct edits to internal production globals. A purge job should target the documented message lifecycle and record deletion outcome. Confirm that the oldest message remains available for the promised retention period, that failed items are handled according to policy, and that deleting a message does not remove required audit evidence. Performance work should be based on measured database and I/O activity rather than assuming a single cache setting cures queue latency.

### Documentation References
- [Interoperability productions](https://docs.intersystems.com/irislatest/)
- [InterSystems IRIS documentation](https://docs.intersystems.com/irislatest/)

## 9. Evaluates IRIS BI tradeoffs

### Key Points
- Analytical queries can compete with transactional workloads for CPU and I/O.
- Consider freshness, storage, build cost, and workload isolation together.
- Object and relational access can coexist with analytical models.

### Source Theory

#### 9. Assesses BI (Business Intelligence) integration tradeoffs

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html#section-9) · Reproduced with permission.

#### Key Points

- **Cube data storage**: OLAP cubes store aggregated data in separate globals and databases
- **Source data impact**: Cube builds query source data, creating I/O load on operational databases
- **Build scheduling**: Balance cube freshness against impact to production workloads
- **Async member for BI**: Use disaster recovery async as read-only BI query target
- **Fact table design**: Denormalized fact tables improve cube build and query performance

#### Detailed Notes

##### Overview

Business Intelligence integration in InterSystems IRIS using IntegratedML, SQL queries, or InterSystems IRIS Business Intelligence introduces architectural tradeoffs between analytical capabilities and operational performance. BI queries typically involve large data scans, aggregations, and complex joins that consume significant CPU and I/O resources.

##### OLAP Cube Storage

- **Pre-Aggregated Data**: OLAP cubes store pre-aggregated data in cube-specific globals, creating additional database storage requirements
- **Cube Build Impact**: Cube builds query source data to calculate aggregations, creating substantial I/O load and CPU consumption
- **Build Frequency Trade-offs**:
- Real-time synchronization: Current data but impacts operational performance
- Scheduled builds (nightly, hourly): Reduced operational impact but stale data
- Incremental builds: Update only changed data, reducing build time and resource consumption

##### Architectural Patterns for BI Integration

- **Async Mirror for Reporting**: Use disaster recovery async mirror members as read-only reporting targets; allows intensive BI queries without impacting production users (requires acceptance of data latency)
- **Dedicated Reporting Databases**: Populate via ETL processes for full isolation of BI from operational systems

##### Database Design Considerations

**Denormalization Trade-offs:**

- **Normalized Schemas**: Reduce operational database size and maintain consistency but require complex joins for BI queries
- **Denormalized Fact Tables**: Optimize BI query performance at the cost of increased storage and update complexity

**Additional Considerations:**

- **Columnar Storage**: Can accelerate analytical queries by storing column data contiguously but requires additional storage overhead
- **Index Balancing**: Must balance operational query needs against BI query patterns, potentially requiring BI-specific indexes that impact operational insert/update performance

##### Sharded Architectures

Sharded architectures complicate BI: analytical queries may need to aggregate data across all shard nodes, requiring compute nodes to coordinate distributed queries. The namespace-level sharding architecture provides a middle ground, supporting both transactional and analytical workloads on the same data without full sharding complexity.

#### Documentation References

- [Business Intelligence Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=D2IMP_intro)
- [Cubes and Cube Build](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=D2IMP_ch_cubes)
- [Async Members for Reporting](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_async)

#### Source study recap

[Source: exam-prep.es](https://exam-prep.es/exams/iris-dev/knowledge/T1.1.html) · Reproduced with permission.

### Exam Preparation Summary

#### Critical Concepts to Master

1. **Namespace-Database Relationships**: Understand how namespaces reference multiple databases, the difference between default database assignments and mappings, and when to use local vs. remote databases.
2. **Database Sizing and Growth**: Know initial size, expansion increment, and maximum size settings; understand vertical vs. horizontal scaling approaches; recognize when multivolume databases are appropriate.
3. **Global Mapping Mechanics**: Master subscript-level mapping syntax including ranges, wildcards, BEGIN/END tokens; understand mapping precedence over local content; recognize architectural patterns enabled by mappings.
4. **Mirroring Constraints**: Remember that mirrored databases require journaling, block size is immutable, properties sync from primary to backup, and file streams are not mirrored.
5. **Configuration for Scale**: Know key memory settings (database cache, routine buffer, gmheap), understand ECP configuration for distributed caching, recognize sharding use cases.
6. **Upgrade Preservation**: Understand what is preserved (user databases, configuration) vs. what is upgraded (system databases) during version upgrades.
7. **Security Integration**: Know resource-based database access control, encryption requirements and immutability, read-only mounting, and audit database protection.
8. **Interoperability Overhead**: Recognize message persistence storage requirements, understand purge management importance, know production namespace isolation best practices.
9. **BI Workload Separation**: Understand cube storage requirements, build performance impact, async member usage for reporting, and denormalization tradeoffs.

#### Common Exam Scenarios

- **Scenario**: Application with predictable 20% annual data growth over 5 years
- **Scenario**: Multi-tenant SaaS application with 100 tenants
- **Scenario**: High-availability requirement with RPO < 1 second
- **Scenario**: Database experiencing performance degradation as data grows
- **Scenario**: Regulatory requirement for data-at-rest encryption
- **Scenario**: Version upgrade from IRIS 2023.x to 2025.x
- **Scenario**: Interoperability production processing 10 million messages/day
- **Scenario**: BI cube builds impacting production transaction performance

#### Hands-On Practice Recommendations

1. **Create and configure namespaces** with multiple database mappings; test global access across mappings
2. **Configure database sizing** with expansion and maximum limits; monitor expansion behavior under load
3. **Implement global mappings** at subscript level; verify mapping precedence and wildcard behavior
4. **Set up a mirror configuration**; add databases to mirror; test failover scenarios
5. **Configure ECP** with application server and data server; monitor network performance
6. **Enable database encryption**; manage encryption keys; measure performance impact
7. **Deploy an interoperability production**; monitor message database growth; configure purge tasks
8. **Build OLAP cubes** from operational data; measure build time and resource consumption; schedule incremental builds

#### Key Documentation Sections to Review

- GSA.pdf: Sections 3 (Namespaces), 4 (Mappings), 5 (Database Configuration), 18 (Database Maintenance)
- GHA.pdf: Section 2 (Mirroring Overview), Section 4 (Mirror Configuration), Section 5 (Managing Mirrors)
- GSCALE.pdf: Section 1 (Scaling Overview), Section 2 (ECP/Distributed Caching), Section 8 (Sharding)
- GGBL.pdf: Section 2 (Global Structure), Section 4 (Global Mappings)
- GOBJ.pdf: Section 11 (Persistent Classes), Section 12 (Storage Definitions), Section 13 (Global Names)

#### Memory Aids

- **Namespace = Logical Container**: Databases are physical; namespaces provide logical organization
- **Mirroring = Journaling Required**: If it mirrors, it must journal
- **Mappings Override Locals**: Mapped content "wins" over local content with same name
- **Encryption = Immutable**: Set at creation; cannot add or remove later
- **Scale Up Then Out**: Try vertical scaling before horizontal scaling complexity
- **BI ≠ OLTP**: Separate analytical workloads from operational transactions

### Detailed Notes
Business intelligence adds analytical structures and query patterns to an application. Cube or aggregate builds may scan source data, and analytical queries may have a different resource profile from short transactional requests. The design decision includes how current the results must be and where the analytic work should run.

Compare direct SQL or object access with precomputed analytical data for the required questions. Consider build frequency, incremental updates, storage overhead, and workload isolation. Measure the impact with representative data before selecting a refresh schedule or deployment topology.

#### Choose analytics from freshness and workload requirements

A dashboard needs totals by month and must show data no more than five minutes old. A direct SQL aggregate is simplest when the query is selective and its measured CPU cost does not harm transactional requests. A separate reporting path or asynchronous mirror can isolate reads but introduces refresh or replication lag. A cube supports multidimensional analysis when the model, dimensions, measures, and build/refresh process fit the questions; it adds design and maintenance work. iKnow/NLP capabilities depend on the product release and support status, so use them only after checking the target environment’s documentation and availability.

| Option | Data freshness | Main cost to measure | Good fit |
| --- | --- | --- | --- |
| direct SQL | current committed data | query CPU, reads, lock/transaction impact | a small number of bounded reports |
| ETL/reporting copy | schedule or pipeline dependent | transfer, refresh, duplicate storage | independent reporting lifecycle |
| async mirror | replication-lag dependent | member resources and lag | offloaded read workload |
| cube/aggregate | build and refresh dependent | initial build, incremental update, query load | repeated multidimensional analysis |

Set an explicit freshness target, test realistic concurrency, and measure both report latency and OLTP impact. Do not treat a fast single-user query as evidence that analytics are free. Design for lag and refresh failure, and document whether stale answers are acceptable.

### Documentation References
- [InterSystems IRIS Business Intelligence documentation](https://docs.intersystems.com/irislatest/)
- [InterSystems SQL features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)

## 10. Designs secure REST access

### Key Points
- Define authentication, authorization, input validation, and transport protection.
- Apply least privilege to the service identity and its database access.
- Document resource, method, error, and data-handling behavior.

### Detailed Notes
A REST endpoint is an application boundary. Design it around the data and operations each caller is allowed to use. Validate request parameters and bodies, bind values safely in database operations, and return errors without exposing credentials, internal paths, or sensitive implementation details.

Use the authentication and authorization mechanisms supported by the deployment, protect connections with TLS, and store secrets outside source code. Review logging, rate or resource controls, and API documentation as part of the design. A generated service framework does not decide the application's business authorization policy for it.

#### Walk through a record-level REST decision

For `GET /patients/482`, first authenticate the service caller and establish which IRIS identity or application principal is in effect. Check the endpoint’s required resource permission, parse the identifier as data, and then apply business authorization: for example, a clinician may read only patients assigned to their care team. Only after both checks should the handler fetch and serialize permitted fields. Return a deliberate `404` or `403` according to the API’s information-disclosure policy, and avoid returning internal identifiers or unrelated clinical fields.

TLS protects the connection when correctly configured; it does not answer whether the caller is allowed to see patient 482. A valid JWT likewise establishes claims only after signature, issuer, audience, and expiry validation; scopes and record-level policy still need enforcement. Keep database permissions narrow for the service identity and avoid granting broad administrative resources to make the endpoint work. Test an authenticated caller with no role, a role with no patient relationship, a malformed identifier, and an authorized request. The endpoint contract and its security checks belong in the REST implementation; the storage model should make the required checks and audit events possible.

### Documentation References
- [Introduction to creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)
- [Securing REST services](https://docs.intersystems.com/irislatest/)


![T1.1 — sections 1–4: Selects databases for namespaces; Plans storage for expected growth; Structures globals for mappings; Designs for mirroring](visual-guide-01.png)

![T1.1 — sections 5–7: Plans configuration for scale; Plans for upgrades; Includes security in storage design](visual-guide-02.png)

![T1.1 — sections 8–10: Evaluates interoperability; Evaluates IRIS BI tradeoffs; Designs secure REST access](visual-guide-03.png)

## Glossary & Cheat Sheet

- **Namespace** — logical IRIS environment that resolves code and data through database assignments and mappings.
- **Database** — physical IRIS data store used by namespaces.
- **Global mapping** — namespace rule that routes a global or part of one to a database.
- **Mirror** — group of IRIS instances configured to replicate selected databases for availability or recovery.
- **Data-element encryption** — application-level encryption for selected data fields.
- **Interoperability production** — IRIS configuration that runs message-based integration components.
- **BI** — business intelligence workloads and models used for analytical queries.

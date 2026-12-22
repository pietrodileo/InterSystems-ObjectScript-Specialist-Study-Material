# T1.1: Determines Database Storage Strategy

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Selects databases for namespaces

### Key Points
- A namespace is a logical view over globals, routines, temporary storage, and mappings.
- Separate databases when backup, security, lifecycle, or workload needs differ.
- A mapping changes where a namespace resolves data; it does not move existing data.

### Detailed Notes
A namespace is the logical environment in which code runs. It can use different databases for globals and routines, a temporary database, and mappings to additional databases. The globals and routines databases may be shared or separated according to the application's operational needs.

When a namespace maps a global or package to a database, that mapping affects resolution within the namespace. Existing content remains where it is until it is moved. Plan the data move and namespace mapping together, and keep mappings narrow enough to avoid hiding local content.

### Documentation References
- [Namespaces and databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [Adding mappings to a namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap)

## 2. Plans storage for expected growth

### Key Points
- Estimate data volume, growth rate, concurrency, and retention before choosing a layout.
- Vertical resources, ECP, sharding, and multivolume databases solve different scaling needs.
- Validate capacity plans with representative workloads and monitoring.

### Detailed Notes
Storage planning starts with the shape of the workload: record size, index growth, transaction rate, retention, concurrent users, and recovery requirements. A larger database file alone does not address a CPU, memory, or I/O bottleneck.

Vertical scaling adds resources to an instance. ECP separates application processing from data storage. Sharding distributes data across nodes when partitioning is appropriate. Multivolume databases address storage layout across volumes. Select an option from measured constraints and operational requirements; do not treat these approaches as interchangeable or assume that adding nodes always improves a workload.

### Documentation References
- [Namespaces and databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [InterSystems IRIS documentation: scalability and database configuration](https://docs.intersystems.com/irislatest/)

## 3. Structures globals for mappings

### Key Points
- Put partition boundaries in stable, meaningful global subscripts.
- Global and subscript mappings route reads and writes through namespace configuration.
- Mapping precedence and collation can affect which data a namespace sees.

### Detailed Notes
Global mappings can route an entire global or selected subscript ranges to a database. A global structure that groups data by a stable key can make a range mapping possible, but mapping rules must match the global's collation and intended boundaries.

Mappings are configuration, not migration. If a global already exists in another database, move or copy the data as part of the change. Review overlapping mappings carefully because mapped content can take precedence over local content with the same identifier.

### Documentation References
- [Adding mappings to a namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap)
- [Global configuration parameters and subscript mappings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_Global)

## 4. Designs for mirroring

### Key Points
- Mirroring supports availability and disaster-recovery designs with different member roles.
- Decide which databases belong in the mirror and plan failover behavior.
- External filesystem data needs a separate replication plan.

### Detailed Notes
Mirroring is a deployment and recovery design. The database set, member roles, failover resources, network, and recovery objectives determine whether an application can continue after a member failure. A design should include application connection behavior and how operators confirm that required databases are available after failover.

Data stored outside IRIS databases, such as external filesystem content, is not replicated by database mirroring itself. Identify those dependencies explicitly. Do not equate mirroring with backups: a mirror does not replace a tested backup and restore plan.

### Documentation References
- [Configuring mirroring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)
- [Mirroring overview](https://docs.intersystems.com/irislatest/)

## 5. Plans configuration for scale

### Key Points
- Buffer pools, lock structures, process memory, and workload concurrency interact.
- Measure the bottleneck before changing instance settings.
- Test changes under representative load and keep a rollback path.

### Detailed Notes
Configuration affects how IRIS uses memory, handles concurrent work, and accesses storage. An undersized cache can increase physical I/O; a larger cache can compete with memory needed by processes and other services. Lock pressure can reflect transaction design or long-held locks as well as a configured limit.

Use monitoring and load tests to identify the resource under pressure. Change one relevant setting at a time, compare before-and-after measurements, and check application behavior. Numeric settings and defaults depend on the IRIS version and the deployment, so avoid memorizing a universal target without context.

### Documentation References
- [Memory and startup settings](https://docs.intersystems.com/irislatest/)
- [Monitoring and performance documentation](https://docs.intersystems.com/irislatest/)

## 6. Plans for upgrades

### Key Points
- Review supported upgrade paths, compatibility notes, and deprecated features.
- Test application behavior and database operations on a representative non-production system.
- Back up and verify recovery procedures before changing production.

### Detailed Notes
An upgrade can change system components, supported APIs, compiler behavior, and operational requirements. Inventory application dependencies, installed extensions, integrations, and data volumes before selecting an upgrade path.

Test a restored production-like copy, then validate schema compilation, queries, jobs, security, interoperability, and recovery. Keep a documented rollback or restore plan. The exact upgrade procedure and compatibility constraints depend on the starting and target releases; follow the matching release documentation rather than assuming every release can be crossed in one step.

### Documentation References
- [InterSystems IRIS upgrade documentation](https://docs.intersystems.com/irislatest/)
- [InterSystems product release notes](https://www.intersystems.com/support/)

## 7. Includes security in storage design

### Key Points
- Separate access control, encryption at rest, and transport security.
- Choose database-level or data-element encryption according to the threat model.
- Protect key material, backups, audit data, and external stream locations.

### Detailed Notes
Storage security spans database resources and roles, encryption keys, operating-system permissions, backup handling, and connections to remote systems. Database encryption protects database blocks at rest; data-element encryption is an application-level choice for selected fields. Neither replaces authorization checks.

Include key availability and rotation in recovery plans. Check whether backups, journals, exported files, and filesystem-based stream content have the protection the application requires. Secure network access separately with the supported TLS and authentication configuration for each connection.

### Documentation References
- [Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt)
- [Using resources to protect assets](https://docs.intersystems.com/irislatest/)
- [Namespaces and databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)

## 8. Evaluates interoperability

### Key Points
- Interoperability productions add message processing, persistence, retries, and operational tooling.
- Estimate message retention and throughput when planning storage and I/O.
- Balance replay and audit needs with purge and capacity policies.

### Detailed Notes
Interoperability can connect applications through services, processes, and operations. Its value depends on message routing, transformation, monitoring, retry, and operational support needs. Persistent messages can improve troubleshooting and replay, while increasing database, journal, and I/O demand.

Estimate message volume and retention from the production's real workload. Define purge, error handling, sensitive-data protection, and recovery behavior. A separate namespace or database can help isolate operational needs, but it is a design option rather than a universal requirement.

### Documentation References
- [Interoperability productions](https://docs.intersystems.com/irislatest/)
- [InterSystems IRIS documentation](https://docs.intersystems.com/irislatest/)

## 9. Evaluates IRIS BI tradeoffs

### Key Points
- Analytical queries can compete with transactional workloads for CPU and I/O.
- Consider freshness, storage, build cost, and workload isolation together.
- Object and relational access can coexist with analytical models.

### Detailed Notes
Business intelligence adds analytical structures and query patterns to an application. Cube or aggregate builds may scan source data, and analytical queries may have a different resource profile from short transactional requests. The design decision includes how current the results must be and where the analytic work should run.

Compare direct SQL or object access with precomputed analytical data for the required questions. Consider build frequency, incremental updates, storage overhead, and workload isolation. Measure the impact with representative data before selecting a refresh schedule or deployment topology.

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

# T1.3: Plans Data Lifecycle

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Compares data retrieval models

### Key Points
- SQL returns relational results; object access works with objects and their lifecycle; MDX targets multidimensional analysis.
- Select the interface that matches the question, result shape, and application boundary.
- Compare equivalent workloads using representative data and execution evidence.

### Detailed Notes
Use SQL for relational filtering, joins, projections and aggregation. Use the object API when application logic needs object identity, methods and object lifecycle behavior. MDX is designed for multidimensional analytic models and cube-oriented questions. These choices can coexist over related data, but each has different modeling, semantics and operational costs.

For a decision, list the query patterns, freshness needs, caller language, result shape and transaction requirements. Then compare a correct implementation of each suitable approach. Avoid claims that one interface is universally faster: indexes, data distribution, cache state, network boundaries and the work requested affect results.

### Documentation References
- [InterSystems SQL features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [Persistent objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)
- [InterSystems IRIS Business Intelligence](https://docs.intersystems.com/irislatest/)

## 2. Plans create, read, update, and delete

### Key Points
- Define validation, authorization, transaction boundaries and failure behavior for each lifecycle operation.
- Keep object, SQL and direct-global operations consistent with the chosen data contract.
- Consider retention, audit, backup and downstream effects before destructive changes.

### Detailed Notes
Creation should validate incoming data and establish required relationships. Reads should apply authorization and return only the needed fields. Updates should check the current state and preserve invariants under concurrent changes. Deletes should account for referential behavior, callbacks, audit requirements and retention rules. The data access interface changes which checks and lifecycle methods are available.

Treat a multi-record business action as one transaction when partial completion would violate integrity. Check status and SQL error results, define rollback behavior, and avoid sending an irreversible external message before the database outcome is known. Plan migrations separately from routine CRUD operations.

### Documentation References
- [Object lifecycle methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)
- [SQL data modification](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_modify)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

## 3. Estimates workload performance

### Key Points
- Estimate data volume, query shape, concurrency, process count and growth together.
- Separate CPU, memory, lock, network and I/O bottlenecks before choosing an optimization.
- Measure latency and throughput under representative conditions and confirm the result after change.

### Detailed Notes
A workload estimate should name the operation, data distribution, expected row count, concurrent users, transaction size and peak arrival rate. Indexes can reduce reads while increasing writes and storage; caching can reduce I/O while consuming memory. More parallel work can raise throughput but also increase lock contention and service pressure.

Use query plans, runtime statistics, system monitoring and application timings to locate the constraint. Record a baseline and repeat the same workload after a change. Capacity planning should include recovery, retention and growth margins, not only the current data size.

### Documentation References
- [SQL performance analysis](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)
- [Process memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AVMEM)
- [Scalability and database configuration](https://docs.intersystems.com/irislatest/)


![T1.3 — sections 1–3: Compares data retrieval models; Plans create, read, update, and delete; Estimates workload performance](visual-guide.png)

## Glossary & Cheat Sheet

- **CRUD** — create, read, update and delete operations over application data.
- **MDX** — query language used for multidimensional analytical models.
- **Latency** — time required to complete an operation.
- **Throughput** — amount of work completed per unit of time.
- **Baseline** — measured workload behavior used for comparison after a change.

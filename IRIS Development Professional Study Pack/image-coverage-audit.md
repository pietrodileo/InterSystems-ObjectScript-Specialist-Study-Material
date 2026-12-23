# IRIS Developer visual coverage audit

## Scope and method

I reviewed the visible content in all 22 existing Study visual guides across the 14 chapters, then checked the 14 new glossary cards against their saved prompts and the chapter glossaries. This audit maps the concepts drawn in the panels to all 62 KSA objectives; it does not infer coverage from image alt text. The 80 chapter glossary entries are each assigned exactly once to their chapter’s glossary-card prompt; repeated terms across different chapters remain repeated where the course treats them in a different context.

The new cards recap terminology and relationships. They do not replace the longer lesson explanations, operational caveats, or release-specific documentation links.

## Objective-by-objective coverage

### T1.1 — Determines Database Storage Strategy

1. **Selects databases for namespaces** — the diagrams distinguish a logical namespace from its database and show a namespace mapping resolving to a separate database.
2. **Plans storage for expected growth** — storage planning diagrams connect workload growth, database capacity and operational limits.
3. **Structures globals for mappings** — global and subscript-range routing is shown as a resolution rule; the diagrams distinguish routing from moving existing nodes.
4. **Designs for mirroring** — primary, failover and asynchronous members are shown with journaled database changes; external files sit outside the mirror boundary.
5. **Plans configuration for scale** — the visual set distinguishes ECP application/data-server scaling from horizontal sharding of selected table data and indexes.
6. **Plans for upgrades** — the upgrade diagrams show release compatibility, backup/recovery checkpoints and staged checks before cutover.
7. **Includes security in storage design** — the diagrams cover encryption scope, key custody, backup/journal handling and files outside database encryption or mirroring scope.
8. **Evaluates interoperability** — the message-based production pipeline includes message retention and purge as operational choices.
9. **Evaluates IRIS BI tradeoffs** — the visuals distinguish BI cube aggregation from IntegratedML predictive-model work and show their different workloads.
10. **Designs secure REST access** — the REST path separates gateway/API traffic, caller authentication and service-side authorization.

### T1.2 — Determines Data Structures

1. **Distinguishes class roles** — persistent, registered and serial classes are compared by storage, identity and object lifecycle.
2. **Chooses indexes for access patterns** — the index diagrams connect lookup patterns and low-cardinality bitmap use to write/storage costs.
3. **Connects globals, objects, and SQL** — visuals relate class/object access, relational tables, indexes and the underlying global storage model.
4. **Chooses stream types** — chunked stream access is compared for global-backed database storage and file-backed storage, including backup scope.
5. **Uses IRIS JSON support** — dynamic objects and ordered arrays are shown as in-memory JSON-shaped structures with parsing, serialization and validation boundaries.

### T1.3 — Plans Data Lifecycle

1. **Compares data retrieval models** — SQL rows, object access and MDX multidimensional queries are shown as distinct retrieval models.
2. **Plans create, read, update, and delete** — a record lifecycle diagram shows the four CRUD operations separately.
3. **Estimates workload performance** — workload factors and before/after baseline comparison accompany distinct latency and throughput measures.

### T2.1 — Uses Recommended Development Tools and Workflows

1. **Connects with VS Code** — the workspace diagram shows editor-side files and an explicitly selected IRIS server and namespace.
2. **Uses the debugger** — the tool workflow shows a server-side debugging session, breakpoints and a code-to-runtime investigation path.
3. **Plans container development** — the container diagrams show an IRIS service with its development configuration and project connection.
4. **Chooses diagnostic tools** — profiling, tracing/monitoring and SQL evidence are presented as different evidence sources for different symptoms.
5. **Generates code documentation** — documentation comments are connected to generated API/class references and caller-facing contract details.
6. **Chooses background execution** — foreground request and background job lifecycles are separated; status, completion, failure and retry are called out.

### T2.2 — Integrates with CI-CD Pipelines

1. **Chooses a deployment model** — installer-based and container deployment paths are compared.
2. **Applies CPF configuration** — reviewed base and environment settings are merged for deployment while secret values remain in protected storage.
3. **Runs unit tests** — the test flow isolates units and checks behavior before integration.
4. **Tests application integrations** — diagrams show integration checks across service/driver boundaries and representative error outcomes.
5. **Plans production-scale testing** — functional and non-functional checks include load, capacity and representative concurrency concerns before promotion.
6. **Promotes changes safely** — a versioned artifact moves through staged environments with health gates; schema compatibility and recovery are shown alongside rollback.

### T2.3 — Uses Source Control

1. **Compares source-control workflows** — branch, review, diff/merge and conflict resolution are shown around one canonical versioned source.
2. **Imports class and schema changes safely** — the visual path runs from reviewed source through the intended namespace, compilation and testing, with a data-validated schema migration and recovery route.

### T3.1 — Uses Python with InterSystems IRIS

1. **Describes Embedded Python** — ObjectScript and Python are shown working within one IRIS process, with the in-process boundary made explicit.
2. **Chooses a Python integration strategy** — Embedded Python is distinguished from external DB-API and Native API clients and from a Python Gateway that crosses a process boundary.

### T3.2 — Connects to InterSystems IRIS

1. **Configures secure JDBC and ODBC connections** — both client driver paths are shown with TLS, certificate-chain and hostname validation, trust-store use, and narrow SQL permissions.

### T3.3 — Uses SQL with InterSystems IRIS

1. **Distinguishes Embedded and Dynamic SQL** — compile-time embedded statements are distinguished from runtime-prepared statements; values are bound and variable identifiers are constrained by allow-lists.
2. **Uses IRIS SQL features** — the diagrams show IRIS SQL access and query structure, including the reviewed lesson’s join and data-access choices.
3. **Interprets query plans** — the optimizer diagram compares table-scan and index paths after estimating predicate selectivity.
4. **Reads Statement Index evidence** — statement text, selected plan and execution evidence are shown as ways to find important or slow statements.
5. **Plans table statistics** — the visuals connect representative data statistics to optimizer estimates and plan selection.
6. **Applies SQL security** — an authenticated identity passes a distinct SQL privilege check before an operation is allowed.

### T3.4 — Creates REST Services

1. **Chooses a REST implementation** — the diagrams compare generated scaffolding with a manually implemented service path and show the HTTP request/response boundary.
2. **Describes API Manager** — IAM appears as an API gateway in front of the IRIS service, managing API traffic.
3. **Secures REST services** — authentication and authorization are separated; repeated requests and idempotency are shown as a retry concern.
4. **Documents REST services** — OpenAPI is shown describing resources, methods and schemas as the external service contract.

### T4.1 — Writes Defensive Code

1. **Handles errors deliberately** — `%Status`, SQL status and exceptions are distinguished, with explicit success/error handling and cleanup paths.
2. **Diagnoses performance** — profiles and runtime/SQL diagnostics point to candidate hot paths and evidence to inspect.
3. **Manages process memory** — available process memory (`$STORAGE`) is distinguished from the process limit (`$ZSTORAGE`).
4. **Chooses process execution** — foreground and background execution are compared with process lifetime, monitoring and completion behavior.
5. **Accounts for system limits** — streams, memory/process boundaries and release/type constraints are shown as design limits to check.

### T4.2 — Writes Secure Code

1. **Protects stored data with encryption** — database-block encryption and selected-value/data-element encryption are distinguished by scope.
2. **Connects securely to external systems** — TLS transport and validation of the remote server identity are shown.
3. **Prevents SQL injection** — the unsafe SQL-concatenation path is contrasted with bound values and constrained identifiers.
4. **Prevents remote code execution** — untrusted input is kept away from paths that execute code or commands.
5. **Applies the IRIS security model** — identities, roles and protected resources are shown as separate authorization layers.

### T4.3 — Ensures Data Integrity

1. **Relates journaling to transactions** — journal records, transaction boundaries and backup copies are visibly distinct.
2. **Controls journal volume** — the operational diagrams connect journal volume to workload and retention/backup handling.
3. **Manages transactions** — nested scopes, `$TLEVEL` and the outermost commit outcome are drawn around related database writes.
4. **Recognizes rollback behavior** — commit/rollback effects on database changes are distinguished from external email/payment side effects that require compensation.

### T4.4 — Implements Concurrency Controls

1. **Explains application locks** — cooperating processes use the same named application lock; bypassing the convention is shown as unsafe.
2. **Uses locks safely** — the locking checklist emphasizes short, deliberate lock scope, release behavior, waits and deadlock avoidance.
3. **Chooses row and table locking** — row and table lock scope are contrasted, with escalation and its concurrency impact shown separately.

## Findings and boundaries

The reviewed panels represent the core visual concept for every KSA objective. I found no objective with a missing visual topic. Some objectives depend on multiple existing Study diagrams, and several drawings intentionally summarize relationships while the lesson prose carries the implementation details. T1.1 Study guide 3 and the T2.1, T2.2 and T4.1 guides each include a supplementary synthesis panel; those panels are not counted as additional KSA objectives.

The new glossary cards follow the supplied ObjectScript Specialist reference layout and use four teaching panels per chapter. The exact prompt text is retained in `glossary-image-prompts.json` so the requested prompt-first generation process is reproducible and reviewable.

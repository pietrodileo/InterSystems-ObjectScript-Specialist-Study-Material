# T3.3: Uses SQL with InterSystems IRIS

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Distinguishes Embedded and Dynamic SQL

### Key Points
- Embedded SQL appears in ObjectScript source and is compiled; by default it is compiled on first execution, with an option to compile it with the containing routine.
- Dynamic SQL is built, prepared and executed at runtime through an SQL API.
- Bind values as parameters; do not concatenate untrusted input into statement text.

### Detailed Notes
Embedded SQL offers source-integrated SQL and is useful when statement structure is known in the method. It is compiled, but the default is to compile it the first time it executes; it can also be compiled together with the containing routine. Check its runtime SQL status, because execution can still fail. Dynamic SQL is prepared and executed through an API at runtime. Prepare stable SQL and bind caller values rather than inserting values into the SQL text.

Parameter binding protects values, but SQL identifiers such as table or column names generally need a separate allow-list because they are part of statement structure. Consider compile-time versus runtime statement construction, execution frequency, error handling and security context when choosing an approach.

### Documentation References
- [Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)

## 2. Uses IRIS SQL features

### Key Points
- IRIS SQL includes features for querying object-backed tables and JSON-shaped data.
- Implicit joins can relate tables through defined relationships when the query form supports them.
- Validate feature behavior and portability against the target IRIS release and schema.

### Detailed Notes
InterSystems SQL provides relational access to persistent classes and includes extensions for working with IRIS data. JSON functions and projections can be useful when data has a JSON representation. IRIS also supports relationship-aware query forms that can simplify selected joins. The available feature and exact syntax depend on the IRIS release and object/schema definitions.

Use a feature when it makes the query contract clearer and the target environment supports it. Avoid hiding join structure or access rules in a way that makes the query difficult to review. Check the generated plan and the result semantics, particularly for missing values and relationships.

### Documentation References
- [InterSystems SQL features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [SQL and JSON](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_json)
- [Implicit joins](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_implicitjoin)

## 3. Interprets query plans

### Key Points
- A query plan shows how the optimizer intends to retrieve and combine data.
- Read access path, join order, filters and estimated work in the context of query parameters.
- A plausible plan is a hypothesis; compare it with runtime evidence.

### Detailed Notes
Inspect a plan when a query is slow or behaves differently after data or schema changes. Look at whether an index is used, how selective the predicates are, the join strategy and whether a broad scan is expected. A query can have more than one suitable plan as parameter values and data distributions differ.

Do not judge a plan only by its length or by the presence of an index. Confirm actual time, rows, global references and repeated executions. A frozen plan can constrain optimizer choice, so use it only after evidence supports that decision and the workload remains understood.

### Documentation References
- [How InterSystems IRIS processes SQL statements](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)
- [Best practices for improving SQL performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)

## 4. Reads Statement Index evidence

### Key Points
- The Statement Index stores prepared statement information and exposes runtime statistics.
- Combine execution frequency, duration and resource indicators to identify high-impact statements.
- Review historical trends and current plans before changing indexes or SQL text.

### Detailed Notes
Use the Statement Index to locate statements and inspect their plans and runtime information. A statement that runs often may matter even if a single execution is short; a rare query may have a long duration but little total impact. Compare the relevant time window and workload before deciding which statement to tune.

Statement statistics are evidence, not a complete explanation. Inspect SQL Activity for active execution and use plan analysis to understand access paths. Confirm that a candidate change improves representative cases without harming other parameter values or write costs.

### Documentation References
- [Analyze SQL statements and statistics](https://docs.intersystems.com/irislatest/csp/docbook/Doc.View.cls?KEY=GSQLOPT_sqlstmts)
- [How InterSystems IRIS processes SQL statements](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)

## 5. Plans table statistics

### Key Points
- Optimizer estimates depend on metadata about data distribution and table contents.
- Collect or refresh statistics when representative data or schema changes make estimates stale.
- Balance analysis quality and collection cost for the operational workload.

### Detailed Notes
Table statistics help the SQL optimizer estimate cardinalities and selectivity. Statistics collected before representative data is loaded may not describe the deployed data. Large loads, changed distributions and new indexes can justify reviewing statistics and the resulting plans.

Use the supported statistics utility and scheduling guidance for the installed release. Do not run expensive collection reflexively during peak activity. After collection, compare the affected plans and query behavior; changed statistics may improve one query while changing plan selection for another.

### Documentation References
- [SQL statistics and query performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)
- [Best practices for improving SQL performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)

## 6. Applies SQL security

### Key Points
- Dynamic SQL and external SQL clients enforce SQL security according to the active security context.
- Embedded SQL does not by itself enforce SQL privileges; the application must authorize appropriately.
- Parameterize values and apply least privilege at both application and database boundaries.

### Detailed Notes
When SQL security is enabled, Dynamic SQL, JDBC and ODBC use the privileges of the relevant IRIS identity and security configuration. Embedded SQL is compiled into ObjectScript and does not automatically apply SQL privilege checking in the same way. An application using Embedded SQL must explicitly protect operations, for example with `%CHECKPRIV` where appropriate, and should also enforce business authorization.

Authentication answers who is connected; SQL privileges determine permitted database actions; business rules can impose additional restrictions. Use parameter binding to prevent SQL injection through values, and allow-list identifiers that cannot be bound. Never treat a successful login or a prepared statement as complete authorization.

### Documentation References
- [%CHECKPRIV](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_checkpriv)
- [Dynamic SQL and SQL security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)
- [InterSystems security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)


![T3.3 — sections 1–3: Distinguishes Embedded and Dynamic SQL; Uses IRIS SQL features; Interprets query plans](visual-guide-01.png)

![T3.3 — sections 4–6: Reads Statement Index evidence; Plans table statistics; Applies SQL security](visual-guide-02.png)

## Glossary & Cheat Sheet

- **Embedded SQL** — SQL included in ObjectScript source.
- **Dynamic SQL** — statement text prepared and executed at runtime.
- **Query plan** — optimizer-selected operations for accessing and combining data.
- **Statement Index** — registry of SQL statements, plans and performance information.
- **Selectivity** — how narrowly a predicate reduces candidate rows.
- **SQL privilege** — permission governing SQL operations for an identity.

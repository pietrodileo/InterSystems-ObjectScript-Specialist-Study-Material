# T3.3: Uses SQL with InterSystems IRIS

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Distinguishes Embedded and Dynamic SQL

### Key Points
- Embedded SQL appears in ObjectScript source and is compiled; by default it is compiled on first execution, with an option to compile it with the containing routine.
- Dynamic SQL is built, prepared and executed at runtime through an SQL API.
- Bind values as parameters; do not concatenate untrusted input into statement text.

### Source Theory

**Concepts in context.** **Embedded SQL** is SQL included in ObjectScript source; **Dynamic SQL** is statement text prepared and executed at runtime. Dynamic statements should bind data values separately from SQL text, while identifiers such as table or column names need an allow-list. A **query plan** is the optimizer’s chosen operations for accessing and combining data. **Selectivity** describes how narrowly a predicate reduces candidate rows and contributes to optimizer estimates, not a guarantee of runtime speed. The **Statement Index** helps locate SQL statements, plans and performance information. A **SQL privilege** governs which SQL operations an identity may perform; safe parameter binding is not an authorization check.


#### 1. Differentiates between embedded and dynamic SQL

#### Key Points

- **Embedded SQL**: Compiled at class compile time with in-line code generation for optimal performance
- **Dynamic SQL**: Prepared and executed at runtime using %SQL.Statement class
- **Privilege checking**: Dynamic SQL enforces privileges; Embedded SQL does not
- **Use cases**: Embedded for static queries, Dynamic for runtime-constructed queries
- **Performance**: Embedded faster initially; both use cached queries for re-execution
- **Parameters**: Dynamic uses ? or :var; Embedded uses :var host variables

#### Detailed Notes

##### Overview

Embedded SQL and Dynamic SQL represent two fundamental approaches to executing SQL in InterSystems IRIS.

##### Embedded SQL

- **Syntax**: Uses the &sql() syntax
- **Compilation**: Compiled at class compilation time, generating in-line ObjectScript code for maximum execution efficiency
- **Validation**: Compiler validates syntax and checks for table existence at compile time, allowing early error detection
- **Privilege Checking**: Does NOT perform privilege checking; assumes applications handle authorization before executing queries

##### Dynamic SQL

- **Implementation**: Through the %SQL.Statement class, prepares and executes queries at runtime
- **Similar To**: ODBC or JDBC programming but executes within the same process context as the database engine
- **Compile-Time Validation**: Cannot validate at compile time; preprocessor macros cannot be used within them
- **Advantage**: Flexibility to construct specialized queries based on user input or runtime conditions

##### Performance Comparison

- **Cached Queries**: Both approaches support cached queries for improved re-execution performance
- **Initial Execution**: Dynamic SQL slightly less efficient due to lack of in-line code generation
- **Subsequent Executions**: Both benefit from query caching

##### Privilege Checking Behavior

- **Dynamic SQL**: Enforces SQL privilege checking for ODBC, JDBC, and SQL Shell interfaces
- **Embedded SQL**: Bypasses privilege checks entirely

##### Parameter Handling

- **Dynamic SQL**: Accepts literal input values through ? placeholders and :var host variables
- **Embedded SQL**: Uses input and output host variables exclusively (:var syntax)

##### When to Use Each Approach

- **Embedded SQL**: When queries are known at compile time
- **Dynamic SQL**: When queries need runtime construction

##### Internal Usage

Dynamic SQL is used internally by the SQL Shell, Management Portal Execute Query interface, and data import/export utilities.

#### Documentation References

- [Using Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)
- [Using Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_embedded)

### Detailed Notes
Embedded SQL offers source-integrated SQL and is useful when statement structure is known in the method. It is compiled, but the default is to compile it the first time it executes; it can also be compiled together with the containing routine. Check its runtime SQL status, because execution can still fail. Dynamic SQL is prepared and executed through an API at runtime. Prepare stable SQL and bind caller values rather than inserting values into the SQL text.

Parameter binding protects values, but SQL identifiers such as table or column names generally need a separate allow-list because they are part of statement structure. Consider compile-time versus runtime statement construction, execution frequency, error handling and security context when choosing an approach.

#### Know when each SQL statement is prepared and checked

Embedded SQL places a known statement in ObjectScript source. The routine compiler checks Embedded SQL syntax, while the statement is generally prepared into a cached query at first execution; some entity-resolution errors therefore appear at runtime. Dynamic SQL accepts a statement at runtime and explicitly prepares it through the SQL statement API. Bind values rather than concatenating input into either path. When SQL security is enabled, Dynamic SQL and JDBC/ODBC enforce SQL privileges at runtime; Embedded SQL does not automatically perform those privilege checks, so applications using it must check privileges where required.

For example, an embedded query can suit a fixed `SELECT ... WHERE ID = :id`; dynamic SQL can suit a query whose values change per request while its structure remains controlled. If a table name or sort direction must vary, choose from a fixed allow-list and construct only that trusted structural fragment. A successful ObjectScript compile is not proof that the referenced SQL table exists or that the first execution will succeed. Test the first-use path and inspect its generated plan. Keep SQL errors, `%Status` results, and ObjectScript exceptions distinct in the caller’s error handling.

#### Worked example — Compare Embedded and Dynamic SQL in a real class

Compile this after the lab's `Demo.Person`:

```objectscript
Class Demo.Lookup Extends %RegisteredObject
{
ClassMethod Embedded(id As %Integer) As %String
{
    &sql(SELECT Name INTO :name FROM Demo.Person WHERE ID = :id)
    If SQLCODE=100 { Return "Not found" }
    If SQLCODE<0 { Return "SQL error: "_SQLCODE }
    Return name
}
ClassMethod Dynamic(name As %String)
{
    Set stmt=##class(%SQL.Statement).%New()
    Set sc=stmt.%Prepare("SELECT ID,Name FROM Demo.Person WHERE Name = ?")
    If $SYSTEM.Status.IsError(sc) {
        Do $SYSTEM.Status.DisplayError(sc)
        Return
    }
    Set rs=stmt.%Execute(name)
    While rs.%Next() { Write rs.%Get("ID")," ",rs.%Get("Name"),! }
    If rs.%SQLCODE<0 { Write rs.%Message,! }
}
}
```

Embedded SQL uses host variables and checks `SQLCODE`; Dynamic SQL explicitly prepares a runtime statement, checks `%Status`, binds values and checks result errors. Embedded statement processing includes routine-compilation syntax checks and the documented execution-time SQL compilation/entity checks; do not assume the whole SQL plan is fixed at source compilation. This teaching class does not authorize business access: T3.3 §6 shows the privilege guard needed before a protected Embedded SQL operation.

### Documentation References
- [Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)

## 2. Uses IRIS SQL features

### Key Points
- IRIS SQL includes features for querying object-backed tables and JSON-shaped data.
- Implicit joins can relate tables through defined relationships when the query form supports them.
- Validate feature behavior and portability against the target IRIS release and schema.

### Source Theory

#### 2. Leverages IRIS-specific SQL features

#### Key Points

- **Arrow syntax (->)**: Navigate object references and child tables without explicit JOINs
- **TOP clause**: Limit result set size with optimization benefits
- **Bitmap indexing**: High-performance indexing for data warehousing applications
- **Object integration**: Seamless mixing of relational and object access patterns
- **%CHECKPRIV**: Verify SQL privileges programmatically before execution
- **TUNE TABLE**: Gather table statistics for query optimizer

#### Detailed Notes

##### Overview

InterSystems IRIS provides several SQL extensions beyond SQL-92 standards that leverage its object-oriented architecture and multidimensional database engine.

##### Arrow Syntax (->)

- **Purpose**: Enables implicit joins by navigating object references directly in SQL queries
- **Example**: "SELECT Name, Company->Name FROM Sample.Employee" retrieves employee names and their company names without explicit JOIN
- **Compound Navigation**: Supports chained references like Film->Category->CategoryName
- **Child Tables**: Also works with child table references
- **Privilege Requirements**: Requires SELECT privileges on referenced data in both tables, including column-level privileges on the ID field of referenced tables

##### TOP Clause

- **Purpose**: Controls result set size and provides query optimization benefits
- **Optimization Change**: When combined with ORDER BY, changes optimization from "fastest time to return all data" to "fastest time to return first row"
- **Ideal For**: Paginated displays
- **Accepted Values**: Integer literals, Dynamic SQL input parameters (?), or Embedded SQL host variables (:var)
- **TOP ALL**: Allows ORDER BY in subqueries and CREATE VIEW statements without restricting row count
- **Caching Behavior**: TOP values without parentheses are cached as parameter variables, allowing query reuse with different limits without re-preparation

##### Object Technology Integration

InterSystems IRIS integrates SQL tightly with its object technology, allowing relational and object access without sacrificing performance.

##### Additional IRIS-Specific Features

- **Bitmap Indexing**: Optimized for data warehouse applications, providing exceptional performance for complex analytical queries
- **%CHECKPRIV Command**: Enables programmatic privilege verification before executing queries

```
  -- %CHECKPRIV Example:
  SELECT %CHECKPRIV('SELECT') FROM Sample.Person
  -- Returns 1 if user has SELECT privilege, 0 otherwise
```

- **TUNE TABLE**: Gathers table statistics (selectivity, extent size, map size) for the query optimizer
- **No Table Compression**: Unlike traditional relational databases, IRIS applications do not require periodic table compression in deployed environments

#### Documentation References

- [Arrow Syntax](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_implicit)
- [TOP Clause](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_top)
- [InterSystems SQL Features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_features)

### Detailed Notes
InterSystems SQL provides relational access to persistent classes and includes extensions for working with IRIS data. JSON functions and projections can be useful when data has a JSON representation. IRIS also supports relationship-aware query forms that can simplify selected joins. The available feature and exact syntax depend on the IRIS release and object/schema definitions.

Use a feature when it makes the query contract clearer and the target environment supports it. Avoid hiding join structure or access rules in a way that makes the query difficult to review. Check the generated plan and the result semantics, particularly for missing values and relationships.

#### Use SQL features where relational work is clear

Persistent classes are projected as SQL tables, so SQL can query the same durable data that object methods use. Use joins and projections to retrieve related fields in a bounded result rather than repeatedly opening objects in a loop. Use an aggregate for a report only after checking whether its scan and grouping cost fit the workload. IRIS also offers release-specific JSON and analytic features; confirm their syntax and data-type behavior in the SQL reference before depending on them.

A useful example is an order list filtered by customer and date, returning only `OrderID`, `CreatedAt`, and `Total`. That query states the required columns and can be compared with its actual plan. Avoid `SELECT *` in a high-volume external API when the caller needs three fields, because wider rows increase transfer and coupling. SQL is not a bypass for application authorization: the identity’s SQL privileges and the business rule for which records that caller may see are separate checks. Test nulls, collation, date boundaries, and JSON shape when those affect the contract. Do not mix class-storage assumptions into SQL code; let the supported projection define the relational view.

Two common IRIS-specific forms illustrate the trade-offs. Arrow syntax can follow a supported object reference in a select item, for example `SELECT Name, Company->Name AS CompanyName FROM Sample.Employee`; it acts as an implicit left outer join in supported cases and requires SELECT privilege on the referenced data, including the relevant ID when column-level privileges are used. `TOP 20 ... ORDER BY ...` returns a bounded ordered set; with both `TOP` and `ORDER BY`, the optimizer targets fastest time to first row. For stable pagination, include a deterministic tie-breaker in the ordering. Do not assume every relationship shape supports arrow syntax, or that `TOP` alone changes the optimizer’s objective.

#### Worked example — Use TOP, object navigation and JSON construction

With the lab table, this SQL returns a bounded ordered result:

```sql
SELECT TOP 5 ID, Name
FROM Demo.Person
WHERE Name %STARTSWITH 'A'
ORDER BY Name, ID
```

The ID tie-breaker makes ordering stable when names match. IRIS `->` navigation follows an object-reference property: for a separately defined `Demo.Employee` whose `Company` references a persistent Company class, `SELECT Company->Name FROM Demo.Employee` navigates that relationship; it requires the relevant source and referenced-column/ID privileges. These classes are prerequisites, not built-in sample data.

`%STARTSWITH` handles anchored prefix matching. `JSON_OBJECT`/`JSON_ARRAY` construct SQL JSON values, and `JSON_TABLE` projects JSON into columns. A Dynamic SQL value placeholder cannot replace an arbitrary table name or an SQL keyword: allow-list structural choices. TOP can affect first-row optimization; it does not guarantee one universal plan or make an unordered result deterministic.

### Documentation References
- [InterSystems SQL features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [SQL and JSON](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_json)
- [Implicit joins](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_implicitjoin)

## 3. Interprets query plans

### Key Points
- A query plan shows how the optimizer intends to retrieve and combine data.
- Read access path, join order, filters and estimated work in the context of query parameters.
- A plausible plan is a hypothesis; compare it with runtime evidence.

### Source Theory

#### 3. Interprets query plans for optimization

#### Key Points

- **Show Plan**: Display query execution strategy without running the query
- **Execution steps**: Understand table access methods, index usage, and join strategies
- **Optimization indicators**: Identify full table scans vs. index lookups
- **Performance metrics**: Analyze costs, row estimates, and selectivity values
- **Validation**: Test Embedded SQL syntax and verify table existence
- **SET executemode=deferred**: Prepare queries without execution for plan review

#### Detailed Notes

##### Overview

Query plans are essential tools for understanding how InterSystems IRIS executes SQL statements and identifying optimization opportunities.

##### Show Plan Feature

- **Purpose**: Displays the query execution strategy without actually running the query
- **Usage**: In Management Portal SQL interface, input a query and click "Show Plan"
- **Validation**: Validates syntax, checks entity existence, and views the planned execution strategy
- **Dynamic SQL**: Set executemode=deferred, issue the query, then use SHOW STATEMENT to display the prepared statement and execution plan without consuming execution resources

##### Information Revealed by Query Plans

- **Table Access Methods**: Full table scan vs. index scan
- **Index Selection Decisions**: Which indexes the optimizer chose
- **Join Strategies**: Nested loop, hash join, merge join
- **Estimated Row Counts**: At each step of the plan
- **Order of Operations**: Which tables are accessed first and how intermediate results are processed

##### Selectivity Values

- **Definition**: Percentage of rows expected to satisfy each condition
- **Interpretation**: Lower selectivity values indicate more selective conditions that filter more data
- **Source**: The optimizer uses table statistics gathered by TUNE TABLE to estimate these values accurately

##### Interpreting Key Indicators

- **Full Table Scans**: Appear when no suitable index exists or when scanning is more efficient than index lookups for high-selectivity conditions
- **Index Usage**: Shows as "Index Used: indexname" in the plan
- **Cost Estimates**: Help compare alternative query formulations

##### Embedded SQL Validation

- **Syntax Checking**: Show Plan checks syntax and verifies referenced entities exist
- **Error Reporting**: Issues appropriate SQLCODE errors if problems are detected
- **INTO Clause**: Show Plan will not error on missing INTO clauses in Embedded SQL since they may appear in FETCH statements

##### SHOW STATEMENT Command

The %SYSTEM.SQL.Shell() interface provides the SHOW STATEMENT command to display prepared statements along with their execution plans, enabling iterative query refinement and optimization.

#### Documentation References

- [Show Plan](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_embedded#GSQL_embedded_showplan)
- [SQL Shell Metadata and Query Plan](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_shell#GSQL_shell_metadata)

### Detailed Notes
Inspect a plan when a query is slow or behaves differently after data or schema changes. Look at whether an index is used, how selective the predicates are, the join strategy and whether a broad scan is expected. A query can have more than one suitable plan as parameter values and data distributions differ.

Do not judge a plan only by its length or by the presence of an index. Confirm actual time, rows, global references and repeated executions. A frozen plan can constrain optimizer choice, so use it only after evidence supports that decision and the workload remains understood.

#### Read the plan as a hypothesis about work

For a query filtering `Order` by `CustomerID` and a date range, inspect the access path, predicates, estimated rows, join order, and any sort or temporary work. The plan describes the optimizer’s chosen strategy and estimates; it is not a timing report. An index scan is useful when it avoids enough work. A full table scan can be the right choice when a predicate matches a large fraction of a small table.

Compare two controlled cases: one customer with 10 rows and one with 20,000. The same plan may have very different runtime and row counts. Use representative parameters and data distributions, then compare actual statement measurements with the estimates. Statistics may be stale or may not represent skew. Do not add an index solely because a plan says “scan,” and do not call a query bad just because the plan is unfamiliar. Capture the statement, plan, parameter class, row count, execution count, and relevant I/O before proposing a change. Recheck after schema or statistics changes because the optimizer can choose a different plan.

#### Worked example — Compare a selective and a broad predicate

In Portal SQL Show Plan, compare these statements on a realistically populated table:

```sql
SELECT ID,Name FROM Demo.Person WHERE Name = 'RareName'
```

```sql
SELECT ID,Name FROM Demo.Person WHERE Name %STARTSWITH 'A'
```

Record table scan versus index access, selected index, join strategy where present, selectivity and estimated rows. Lower selectivity percentages mean fewer matching rows, not fewer values in the column's domain. A broad predicate may justify a scan even with an index. Show Plan explains the planned strategy without running the workload; execute representative cases separately and compare actual timings/reads. The SQL Shell also supports a deferred execution workflow (`set executemode=deferred`, query, `SHOW STATEMENT`) in the documented shell context. These are shell commands, not SQL to paste into an arbitrary JDBC prepared statement.

### Documentation References
- [How InterSystems IRIS processes SQL statements](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)
- [Best practices for improving SQL performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)

## 4. Reads Statement Index evidence

### Key Points
- The Statement Index stores prepared statement information and exposes runtime statistics.
- Combine execution frequency, duration and resource indicators to identify high-impact statements.
- Review historical trends and current plans before changing indexes or SQL text.

### Source Theory

#### 4. Uses SQL Statement Index statistics for performance tuning

#### Key Points

- **Statement tracking**: Monitor execution frequency and performance of SQL queries
- **Performance metrics**: Capture execution time, row counts, and resource usage
- **Index effectiveness**: Identify which indexes are being used by queries
- **Query optimization**: Find slow-running queries requiring attention
- **SHOW STATEMENT**: Display prepared statement details and statistics
- **Cached query analysis**: Review query cache utilization and efficiency

#### Detailed Notes

##### Overview

SQL Statement Index statistics provide visibility into query execution patterns and performance characteristics across the system.

##### SHOW STATEMENT Command

- **Purpose**: Displays information about prepared SQL statements in the SQL Shell
- **Information Shown**: Statement text, preparation status, and execution metadata
- **Value**: Particularly valuable for identifying performance bottlenecks and understanding which queries consume the most resources
- **Usage**: Execute a query, then issue SHOW STATEMENT to view detailed information without re-executing
- **Deferred Mode**: Setting executemode=deferred allows preparing queries and examining statements without incurring execution costs

##### Performance Metrics Tracked

- **Execution Frequency**: How many times a query has been executed
- **Total Execution Time**: Cumulative time across all executions
- **Average Execution Time**: Per-run execution time
- **Row Counts**: Number of rows returned

##### Index Utilization Analysis

- **Index Usage Visibility**: Statistics reveal which indexes are being utilized during query execution
- **Unused Index Identification**: Find indexes that waste storage and maintenance overhead
- **Missing Index Detection**: Identify where new indexes could improve query performance

##### Ongoing Performance Tuning

- **Performance Degradation Detection**: Analyze execution patterns over time
- **Data Growth Impact**: Identify queries affected by data growth
- **Optimization Validation**: Validate the effectiveness of optimization efforts

##### Cached Query Analysis

- **Mechanism**: InterSystems IRIS stores prepared statements for reuse
- **Cache Utilization**: Statement statistics help understand cache utilization
- **Optimization Opportunities**: Queries prepared repeatedly that could share cached statements

##### Data-Driven Decisions

Understanding statement statistics allows developers to make informed decisions about:

- **Index Creation**: Where to add new indexes
- **Query Reformulation**: How to rewrite inefficient queries
- **Schema Design**: Changes to improve overall system performance

#### Documentation References

- [SHOW STATEMENT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_shell#GSQL_shell_showstatement)
- [SQL Metadata](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql#GSQL_dynsql_metadata)

### Detailed Notes
Use the Statement Index to locate statements and inspect their plans and runtime information. A statement that runs often may matter even if a single execution is short; a rare query may have a long duration but little total impact. Compare the relevant time window and workload before deciding which statement to tune.

Statement statistics are evidence, not a complete explanation. Inspect SQL Activity for active execution and use plan analysis to understand access paths. Confirm that a candidate change improves representative cases without harming other parameter values or write costs.

#### Prioritize statements by total impact

Statement Index and SQL statement statistics help find which statements run, how often, and what work they consume. A query taking 200 ms once a day may matter less than one taking 8 ms thousands of times per minute. Compare frequency, total elapsed time, rows, reads, prepares, and peak behavior; then inspect the plan for the high-impact statements. A cached plan, a sampled interval, or one execution is evidence with limits, not a complete workload history.

| Statement | Example frequency | Example time | First question |
| --- | ---: | ---: | --- |
| A | 1/day | 200 ms | is it user-visible or blocking a batch? |
| B | 10,000/min | 8 ms | does aggregate cost dominate CPU/I/O? |
| C | 20/hour | 50 ms | are rare parameter values much slower? |

Before removing an index, check all statements and access patterns that may use it, including writes, constraints, and uncommon predicates. Compare representative parameter values over a meaningful interval. A lack of observed use during a narrow capture window does not prove that an index is unnecessary. After a tuning change, recapture the same evidence and verify correctness as well as runtime.

#### Worked example — Use Statement Index evidence to prioritize work

Suppose Statement A averages 2 ms and runs 1,000,000 times/day; Statement B averages 500 ms and runs 100 times/day. Their approximate daily execution-time totals are 2,000 seconds and 50 seconds respectively. Inspect both user-visible latency and aggregate cost before optimizing only the slowest single call.

Find the statement in the Portal Statement Index, record its normalized SQL, plan, execution count and available runtime evidence for a defined observation window. Check indexes used by the important statements and account for unobserved scheduled/rare workloads before calling an index unused. A prepared-statement cache reuses plans/work; the Statement Index helps investigate statements and metadata. Neither is proof that every parameter value performs equally. Recheck statistics, plans and measurements after a change, and retain the before/after workload details.

### Documentation References
- [Analyze SQL statements and statistics](https://docs.intersystems.com/irislatest/csp/docbook/Doc.View.cls?KEY=GSQLOPT_sqlstmts)
- [How InterSystems IRIS processes SQL statements](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)

## 5. Plans table statistics

### Key Points
- Optimizer estimates depend on metadata about data distribution and table contents.
- Collect or refresh statistics when representative data or schema changes make estimates stale.
- Balance analysis quality and collection cost for the operational workload.

### Source Theory

#### 5. Implements table statistics gathering strategies

#### Key Points

- **TUNE TABLE command**: Gather statistics on map size, extent size, and field selectivity
- **Representative data**: Run on populated tables with production-like data distribution
- **Query plan optimization**: Statistics enable optimizer to choose efficient execution plans
- **Automatic recompilation**: Cached queries updated automatically when statistics change
- **Sampling options**: %SAMPLE_PERCENT controls data sampling percentage
- **Execution methods**: SQL command, Management Portal, or $SYSTEM.SQL.Stats.Table.GatherTableStats()

#### Detailed Notes

Table statistics are fundamental to query optimization in InterSystems IRIS. The TUNE TABLE command gathers critical statistics based on current table data, calculating map size, extent size, and selectivity for each field. These statistics must be based on representative data that reflects the distribution expected in production. TUNE TABLE analyzes the data and sets values that the query optimizer uses to estimate costs and choose optimal execution plans. The optimizer relies heavily on selectivity values to determine which indexes to use, which table to access first in joins, and whether to use full table scans or index lookups.

When TUNE TABLE executes, it updates both the SQL table definition and typically the corresponding persistent class definition, allowing gathered statistics to be used without requiring class recompilation. For deployed classes, TUNE TABLE updates only the SQL table definition, and the optimizer accesses statistics indirectly. If statistics change, TUNE TABLE automatically recompiles all cached queries that reference the table, ensuring they use updated values. However, if running TUNE TABLE does not change any values (for example, when data distribution is unchanged), cached queries are not purged and classes are not flagged for recompilation, avoiding unnecessary overhead.

TUNE TABLE offers several options for fine-tuning the gathering process. The %SAMPLE_PERCENT option specifies what percentage of table rows to sample, useful when outlier values are not evenly distributed. For tables with fewer than 1000 rows, TUNE TABLE always samples the entire extent regardless of this setting. The %CLEAR_VALUES option removes existing statistics from class and table definitions. TUNE TABLE requires %ALTER_TABLE administrative privilege and %ALTER privilege on the specific table. Table owners automatically have %ALTER privilege. The command can be executed via SQL (TUNE TABLE tablename), the Management Portal SQL interface Actions menu, or programmatically using $SYSTEM.SQL.Stats.Table.GatherTableStats(). Best practices include running TUNE TABLE after significant data loads, when query performance degrades unexpectedly, after schema changes that affect data distribution, and periodically in production environments to maintain accurate statistics as data evolves.

#### Documentation References

- [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable)
- [Table Statistics for Query Optimizer](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQLOPT_tablestat)

### Detailed Notes
Table statistics help the SQL optimizer estimate cardinalities and selectivity. Statistics collected before representative data is loaded may not describe the deployed data. Large loads, changed distributions and new indexes can justify reviewing statistics and the resulting plans.

Use the supported statistics utility and scheduling guidance for the installed release. Do not run expensive collection reflexively during peak activity. After collection, compare the affected plans and query behavior; changed statistics may improve one query while changing plan selection for another.

#### Refresh statistics after the data shape changes

The optimizer uses table statistics to estimate row counts and selectivity. Statistics collected before a large or skewed load may describe the old distribution. Suppose `Status='Complete'` is common for one tenant but rare for another; a single average estimate can hide parameter skew. Load representative data, collect statistics using the supported `TUNE TABLE` workflow, and compare the plan and observed execution for both common and rare values.

Statistics are inputs to optimization, not guarantees of a particular index choice. An unchanged plan does not prove that refresh failed, and a changed plan does not prove that runtime improved. Record the data volume, distribution, statistics action, plan, and execution measurements together. The documented form is `TUNE TABLE schema.table`; it requires `%ALTER_TABLE` privilege, and the optional sample/recompile behavior is release-specific. When SQL security is enabled, verify the identity has the needed privileges. Use the exact syntax and options documented for the target release; avoid copying an old command that may behave differently. Refresh after material data changes or when evidence shows estimates are inaccurate, not on an arbitrary fixed schedule without measuring the cost.

#### Worked example — Gather statistics after a representative data load

In a test namespace, after loading representative `Demo.Person` data, run in SQL:

```sql
TUNE TABLE Demo.Person
```

**Expected result:** success (`SQLCODE=0`) and refreshed extent/map/selectivity estimates when the data calls for changes. Compare the table's important query plans and timings before/after. `SAMPLE` controls the documented sample percentage; choose it from data size/distribution and the target release rather than copying a universal percentage. A tiny uniform fixture cannot model a heavily skewed production column.

Tuning requires namespace-level `%ALTER_TABLE` and table `%ALTER` privileges. It gathers optimizer statistics, not an index rebuild. Changed tuning values trigger dependent cached-query recompilation; unchanged values do not require that recompilation. Plan the operational cost and run only with a deliberate change window on production-sized data.

### Documentation References
- [SQL statistics and query performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)
- [Best practices for improving SQL performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)

## 6. Applies SQL security

### Key Points
- Dynamic SQL and external SQL clients enforce SQL security according to the active security context.
- Embedded SQL does not by itself enforce SQL privileges; the application must authorize appropriately.
- Parameterize values and apply least privilege at both application and database boundaries.

### Source Theory

#### 6. Evaluates SQL security considerations

#### Key Points

- **SQL vs system privileges**: SQL privileges are more granular (table/column level)
- **Privilege enforcement**: ODBC, JDBC, Dynamic SQL, SQL Shell check privileges
- **Embedded SQL exemption**: No privilege checking; application handles authorization
- **Table-level privileges**: SELECT, INSERT, UPDATE, DELETE, ALTER on tables/views
- **Column-level privileges**: Fine-grained control over specific table columns
- **Administrative privileges**: %ALTER_TABLE for schema modifications like TUNE TABLE

#### Detailed Notes

InterSystems IRIS implements comprehensive SQL security that complements system-level security with additional granular protections. SQL privileges provide table-level and column-level access control beyond database-level protections. A critical distinction is that SQL privileges can be granted directly to users or to roles, while system-level privileges are assigned only to roles. Holding an SQL privilege implicitly grants related system privileges required to perform the SQL action, but the reverse is not true: system-level privileges do not imply table-level privileges. This separation allows precise control over data access patterns.

SQL privilege checking is enforced for ODBC connections, JDBC connections, Dynamic SQL execution, and SQL Shell operations. However, Embedded SQL statements do not perform privilege checking under the assumption that applications using Embedded SQL implement their own authorization logic before executing queries. Similarly, direct invocation of class queries that do not involve %SQL.Statement objects is considered application access and bypasses SQL privilege checks. This design allows trusted applications to operate efficiently while enforcing security for external connections and ad-hoc queries.

SQL privileges operate at multiple levels of granularity. Table-level privileges (SELECT, INSERT, UPDATE, DELETE, ALTER, REFERENCES) control operations on entire tables or views. Column-level privileges provide finer control, allowing SELECT privilege on specific columns rather than the entire table. This is particularly important for arrow syntax queries, which require SELECT privilege on the ID of referenced tables plus the referenced columns. Administrative privileges like %ALTER_TABLE enable schema modification operations such as TUNE TABLE. Users who create tables automatically receive owner privileges on those tables. The %CHECKPRIV command allows programmatic verification of privileges before executing operations, enabling applications to provide appropriate feedback when users lack necessary permissions. The GRANT and REVOKE commands manage privilege assignments, and privileges can be granted WITH GRANT OPTION to allow recipients to grant those privileges to others. Roles can combine both SQL and system-level privileges, providing flexible security models. Best practices include following the principle of least privilege, using roles for privilege management, implementing column-level privileges for sensitive data, and auditing privilege usage through SQL audit features.

#### Documentation References

- [SQL Privileges and System Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privs)
- [GRANT Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_grant)
- [Arrow Syntax Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_implicit#GSQL_implicit_arrow_privs)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Embedded vs Dynamic SQL**: Understand compilation timing, privilege checking differences, and appropriate use cases
2. **IRIS-Specific Features**: Arrow syntax for implicit joins, TOP clause optimization, bitmap indexing advantages
3. **Query Plan Interpretation**: Identify table scans, index usage, join strategies, and optimization opportunities
4. **Statement Statistics**: Monitor query performance, execution frequency, and resource consumption
5. **TUNE TABLE Strategy**: When to gather statistics, sampling options, and impact on cached queries
6. **SQL Security Model**: Privilege granularity, enforcement points, and differences from system-level security

#### Common Exam Scenarios:

- Choosing between Embedded SQL and Dynamic SQL for a given requirement
- Using arrow syntax to simplify queries and understanding privilege requirements
- Interpreting query plans to identify performance bottlenecks
- Deciding when to run TUNE TABLE and with what options
- Understanding which SQL execution paths enforce privilege checking
- Implementing column-level privileges for sensitive data protection

#### Hands-On Practice Recommendations:

- Write queries using both Embedded SQL and Dynamic SQL approaches
- Use arrow syntax for object reference navigation and compare to explicit JOINs
- Generate and interpret query plans for complex queries
- Execute TUNE TABLE with different sampling percentages and observe effects
- Test privilege enforcement differences between Embedded and Dynamic SQL
- Use SHOW STATEMENT to examine prepared queries and their execution plans
- Practice %CHECKPRIV for programmatic privilege verification
- Experiment with TOP clause optimization for paginated result sets

#### Key Exam Tips:

- Remember that Embedded SQL does NOT enforce privilege checking
- Arrow syntax requires privileges on both tables including ID columns
- TUNE TABLE requires %ALTER_TABLE and %ALTER privileges
- TOP with ORDER BY changes optimization to "fastest first row"
- Dynamic SQL uses ? or :var for parameters; Embedded uses :var only
- Show Plan validates Embedded SQL without executing it
- TUNE TABLE only recompiles cached queries if statistics actually change

### Detailed Notes
When SQL security is enabled, Dynamic SQL, JDBC and ODBC use the privileges of the relevant IRIS identity and security configuration. Embedded SQL is compiled into ObjectScript and does not automatically apply SQL privilege checking in the same way. An application using Embedded SQL must explicitly protect operations, for example with `%CHECKPRIV` where appropriate, and should also enforce business authorization.

Authentication answers who is connected; SQL privileges determine permitted database actions; business rules can impose additional restrictions. Use parameter binding to prevent SQL injection through values, and allow-list identifiers that cannot be bound. Never treat a successful login or a prepared statement as complete authorization.

#### Separate SQL privilege checks from application policy

With SQL security enabled, Dynamic SQL and JDBC/ODBC enforce the privileges of the executing identity. A role might receive `SELECT` on `Billing.Invoice` but no access to `Billing.Invoice.Salary` or another sensitive column. Use roles to grant only required object privileges and test both allowed and denied statements under the actual application identity.

Embedded SQL is different: it does not automatically enforce SQL privileges. Where an Embedded SQL routine must respect a user’s privilege, use the documented `%CHECKPRIV` approach and handle `SQLCODE=0` (allowed), `SQLCODE=100` (not held), and actual SQL errors distinctly. `%CHECKPRIV` checks the current user; it is not itself an enforcement mechanism for Dynamic SQL. SQL table privileges also do not replace business checks such as “this physician may read this patient.” Test the identity, namespace, SQL security configuration, and application policy together. Never solve a privilege failure by giving the service user a broad administrative role without reviewing the operation and its caller context.

#### Worked example — Guard an Embedded SQL query explicitly

This method body requires the lab table and a caller identity whose SQL grants you can test:

```objectscript
&sql(%CHECKPRIV SELECT ON Demo.Person)
If SQLCODE'=0 { Return "Not authorized" }
&sql(SELECT Name INTO :name FROM Demo.Person WHERE ID = :id)
If SQLCODE=100 { Return "Not found" }
If SQLCODE<0 { Return "Query failed" }
Return name
```

`%CHECKPRIV` reports 0 for held privilege and 100 when it is absent; the code must enforce the result. Add record-scope authorization before retrieving a protected person's data. Dynamic SQL, JDBC, ODBC, Portal SQL and SQL Shell enforce SQL privileges through their execution path; Embedded SQL does not automatically supply that check.

In a test security setup, `GRANT SELECT ON Demo.Person TO DemoReader` grants table reads to an existing role. `GRANT SELECT(Name) ON Demo.Person TO DemoReader` illustrates a column grant; `WITH GRANT OPTION` permits onward granting and needs separate justification. Database `%DB` permissions and SQL grants are related but not interchangeable: a system/database resource grant does not automatically give arbitrary table SELECT. Use nonadministrative test identities and verify allowed and denied operations.

### Documentation References
- [SQL privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privileges)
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

### Visual recap

![T3.3 Glossary & Cheat Sheet | Embedded SQL; Dynamic SQL; Query plan; Selectivity; Statement Index; SQL privilege](visual-guide-glossary-01.png)

# Curriculum map

The chapter and section sequence follows the official KSA chart. Each numbered skill becomes one numbered section in the chapter Study guide. Wording below is shortened for navigation; the official certification page remains the source of record.

## T1 — Architecture

### T1.1 Determines Database Storage Strategy

1. Select databases for namespaces.
2. Plan database architecture for expected data growth.
3. Structure globals for global mappings.
4. Account for mirroring effects on performance and availability.
5. Account for buffers, locks, and process memory when scaling.
6. Assess upgrade effects on database architecture.
7. Include security requirements in storage design.
8. Assess interoperability costs and benefits.
9. Assess IRIS BI tradeoffs alongside object and relational models.
10. Apply secure REST API design practices.

### T1.2 Determines Data Structures

1. Distinguish registered, serial, and persistent classes.
2. Choose indexes to improve performance.
3. Relate globals, objects, and SQL.
4. Choose streams for suitable data.
5. Describe IRIS JSON support.

### T1.3 Plans Data Lifecycle

1. Compare storage and retrieval with MDX, SQL, and object access.
2. Manage create, read, update, and delete lifecycles.
3. Estimate performance across data volume, users, and processes.

## T2 — Development Lifecycle

### T2.1 Uses Recommended Development Tools and Workflows

1. Connect with VS Code and develop client-side and server-side code.
2. Use IRIS debugging tools, including the VS Code debugger.
3. Identify Compose components for container development.
4. Select among tools such as `%SYS.MONLBL`, `^PROFILE`, and `^TRACE`.
5. Compare automatic code-documentation options.
6. Choose a background execution strategy.

### T2.2 Integrates with CI/CD Pipelines

1. Compare container and installer deployment.
2. Manage CPF changes for continuous deployment.
3. Write and run `%UnitTest` tests.
4. Run integration tests against other applications.
5. Plan functional and non-functional tests at production scale.
6. Assess the effects of promoting changes.

### T2.3 Uses Source Control

1. Compare source-control integration options for IRIS.
2. Reduce risk when importing updated class or schema definitions.

## T3 — Data Retrieval

### T3.1 Uses Python with InterSystems IRIS

1. Identify Embedded Python capabilities.
2. Choose a Python integration strategy for a use case.

### T3.2 Connects to InterSystems IRIS

1. Configure secure JDBC and ODBC connections.

### T3.3 Uses SQL with InterSystems IRIS

1. Distinguish Embedded SQL from Dynamic SQL.
2. Use IRIS-specific SQL features such as implicit joins and JSON.
3. Interpret query plans.
4. Read SQL Statement Index statistics.
5. Choose a table-statistics gathering strategy.
6. Apply SQL security strategies.

### T3.4 Creates REST Services

1. Create REST services and compare implementation options.
2. Describe API Manager monitoring and control features.
3. Secure REST services.
4. Document REST services.

## T4 — Code

### T4.1 Writes Defensive Code

1. Choose an error-handling strategy.
2. Diagnose system and code performance.
3. Manage and monitor process memory.
4. Manage foreground and background processes.
5. Recognize IRIS system limits, including string, stream, and property limits.

### T4.2 Writes Secure Code

1. Implement database and data-element encryption.
2. Connect securely to external systems.
3. Prevent SQL injection.
4. Prevent remote code execution.
5. Use the IRIS security model.

### T4.3 Ensures Data Integrity

1. Compare journaling inside and outside transactions.
2. Reduce journal volume and performance costs.
3. Manage transactions.
4. Identify automatic rollback causes.

### T4.4 Implements Concurrency Controls

1. Explain application locking mechanisms.
2. Apply lock-use best practices.
3. Choose between row and table locks.

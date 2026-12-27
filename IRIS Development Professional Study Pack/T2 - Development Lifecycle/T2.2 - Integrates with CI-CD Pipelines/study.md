# T2.2: Integrates with CI/CD Pipelines

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Chooses a deployment model

### Key Points
- Installer-based and container-based deployment have different packaging and lifecycle needs.
- Version the application artifacts and make environment-specific settings explicit.
- Plan durable storage, licensing, secrets, monitoring, recovery and upgrade paths.

### Source Theory

**Concepts in context.** **CI** automates integration of changes with build and validation steps. **CD** makes delivery or deployment of reviewed artifacts repeatable; neither term means that a release is safe without suitable checks. The **CPF** carries IRIS configuration, which can be reviewed and applied as part of deployment while secrets stay in a protected store. An **integration test** checks behavior across a component boundary such as a service or database driver. **Promotion** moves a release through controlled environments toward production, with health gates and an owner for each decision. Rolling back code does not automatically undo a data migration or an external side effect.


#### 1. Understands deployment options for InterSystems IRIS applications

#### Key Points

- **Container-based deployment**: Docker images with automated provisioning and configuration merge
- **Compiled code deployment**: Deploy pre-compiled code using %Studio.Project.DeployToFile() and InstallFromFile()
- **Source control integration**: Git-based workflows with client-side or server-side hooks
- **REST API deployment**: Source Code File REST API for programmatic code management
- **Kubernetes orchestration**: InterSystems Kubernetes Operator (IKO) for clustered deployments

#### Detailed Notes

##### Overview

InterSystems IRIS supports multiple deployment strategies to accommodate modern CI/CD pipelines.

##### Container-Based Deployment

- **Approach**: Leverage Docker images with the Configuration Merge feature
- **Variation**: Apply declarative merge files to update the CPF during deployment
- **Benefit**: Identical images configured differently for dev, test, and production environments

##### Compiled Code Deployment

- **Method**: Package and deploy pre-compiled applications using %Studio.Project class methods
- **Key Methods**: DeployToFile() and InstallFromFile()
- **Requirement**: Matching IRIS versions and SQL delimited identifier settings between source and target
- **Benefit**: Eliminates recompilation on target systems

##### Source Code File REST API

- **Purpose**: Programmatic access for CI/CD tools
- **Capabilities**: Create, update, compile, and query code programmatically

##### Kubernetes Deployment

- **InterSystems Kubernetes Operator (IKO)**: Extends the Kubernetes API with the IrisCluster custom resource
- **Capabilities**: Automated deployment of sharded clusters, distributed cache clusters, or standalone instances with mirroring

##### Choosing a Strategy

Organizations typically combine multiple approaches:

- **Containers**: For infrastructure
- **REST APIs**: For automation
- **Source Control**: For version management

The choice depends on deployment complexity, environment consistency requirements, and organizational DevOps maturity.

#### Documentation References

- [Automated Deployment of InterSystems IRIS Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK_containers_auto)
- [Adding Compiled Code to Customer Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADEPLOY)
- [Source Code File REST API](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCF)

### Detailed Notes
An installer can deploy an IRIS instance onto a managed host; a container image packages an application runtime with declared dependencies. Containers can simplify repeatable delivery, while installer-based deployments may fit established host management practices. Both need compatible artifact versions and a tested configuration process.

Separate immutable application artifacts from environment-specific secrets and settings. Record the IRIS release, extension or package versions, and any required schema migration. A successful image build alone does not demonstrate that the application starts, connects to dependencies or can recover data.

#### Promote one build through environments

An installer on a managed host and a container image are different deployment models. A container is useful when the application runtime and dependencies must be packaged consistently; it still needs persistent storage, external configuration, monitoring, and an upgrade plan. A traditional installation may fit an organization that already manages hosts, service accounts, and instance lifecycle centrally. In either model, build a versioned application artifact once and promote the same artifact through test and production rather than rebuilding from an unpinned branch at each stage.

A pipeline can check out an immutable commit, import sources into a clean build instance, compile, run the project’s approved checks, package the result, and record its digest. At deployment, environment-specific settings are applied separately and the artifact identity is recorded. Kubernetes is one possible orchestration environment, not a prerequisite for container deployment. Add health checks and a rollback path that restore compatible code, schema, and configuration together. Treat an image tag as a label unless the deployment pins the corresponding digest; verify the image actually pulled by each environment.

#### Worked example — Separate image build, runtime settings and data

The [lab Dockerfile](../../examples/container-lab/Dockerfile) begins with:

```dockerfile
ARG IRIS_IMAGE
FROM ${IRIS_IMAGE}
COPY --chown=irisowner:irisowner src/ /opt/irisapp/src/
COPY --chown=irisowner:irisowner build.sh /opt/irisapp/build.sh
RUN bash /opt/irisapp/build.sh
```

`IRIS_IMAGE` must resolve to an approved concrete tag/digest matching the host architecture and license. `COPY` puts reviewed source in the image; `build.sh` starts the temporary build instance, loads and compiles source into USER, checks success, and stops it. It does not initialize production records. Compose supplies the environment-specific merge and durable storage when a container starts. Keep Dockerfile/build script, source, tests and nonsecret merges in Git. Promote the same image digest between environments and run startup/integration checks against each effective configuration. Installer-based delivery and compatible compiled-code deployment remain alternatives; compiled artifacts require the documented engine/settings compatibility.

### Documentation References
- [Running InterSystems products in containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK)
- [InterSystems IRIS deployment documentation](https://docs.intersystems.com/irislatest/)

## 2. Applies CPF configuration

### Key Points
- CPF stores many instance configuration settings, so changes can affect system-wide behavior.
- Configuration merge makes desired changes declarative and repeatable.
- Review ordering, prerequisites and environment-specific values before applying a merge.

### Source Theory

#### 2. Manages CPF files for continuous deployment

#### Key Points

- **CPF structure**: iris.cpf contains most configuration settings, read at every startup
- **Configuration merge**: Apply declarative merge files to update CPF during deployment
- **Environment variation**: Same image, different configurations via merge files
- **Merge file format**: sectioned CPF text with name=value entries; optional [Actions] belongs only in a merge file
- **Automated application**: Applied during container startup or instance provisioning

#### Detailed Notes

##### Overview

The Configuration Parameter File (iris.cpf) is the central configuration artifact for InterSystems IRIS, containing database mappings, namespace definitions, security settings, system parameters, and application configurations.

##### Configuration Merge Feature

- **Purpose**: Declarative configuration management by applying merge files during deployment or startup
- **Content**: Merge files specify only the configuration differences needed for a specific environment
- **Version Control**: Merge files become version-controllable artifacts in your CI/CD pipeline

##### Application Methods

- **Container Deployments**: use the documented ISC_CPF_MERGE_FILE environment variable with a merge file accessible inside the container
- **Traditional Installations**: use the documented iris merge/start workflow for the operating system and release; an installer manifest is a separate mechanism

##### Immutable Infrastructure Pattern

- Same container image deploys to multiple environments
- Environment-specific configurations applied at runtime

##### Best Practices

- Store merge files in source control alongside application code
- Validate merge files in lower environments before production
- Maintain separate merge files for each environment (dev.cpf.merge, test.cpf.merge, prod.cpf.merge)
- Document all configuration changes through version-controlled merge files rather than manual portal edits

##### Benefits

- Configuration consistency across environments
- Rollback capabilities
- Audit trails for compliance requirements

#### Documentation References

- [Configuration Merge](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_cpf_merge)
- [Configuration Parameter File](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_cpf)
- [Using Configuration Merge with Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK_containers_auto)

### Detailed Notes
Configuration merge files can update CPF settings during container deployment or on an existing instance. They can support repeatable environment setup, but their actions may alter services, namespaces, databases, security and other runtime behavior. Validate the merge in a representative environment and check the resulting configuration.

Do not treat a merge file as a secret store or as a substitute for application data migration. Keep sensitive values in the deployment platform's secret mechanism and document which configuration is shared versus environment-specific. Rehearse how the deployment will recover if a merge action or later application start fails.

#### Use CPF merge as a reviewed configuration change

A CPF merge file expresses selected configuration changes for an instance; it is not a license to copy an entire development CPF into production. Keep environment differences in small, reviewed merge files, and keep passwords or private keys in the supported secret/credential mechanism. For a development instance, a merge may set a database location and a deliberately small resource profile. Production values need their own capacity and security review.

The deployment sequence should identify when the merge is applied, which service restart or configuration action it requires, and how the resulting settings are verified in the target instance. A container image may support a documented merge-file environment variable or startup location, but names and behavior are image-version specific. Verify the current official image guidance before using `ISC_CPF_MERGE_FILE` or any other variable; do not infer support from a sample for another tag. Compare effective configuration after startup, because the merge input is not proof that each line took effect. Exclude secrets, document the expected CPF changes, and keep a rollback merge or prior configuration snapshot for operational recovery.

#### Worked example — Read a CPF and apply a partial merge

**CPF** stands for **Configuration Parameter File**. The instance normally reads `iris.cpf` in its installation directory at startup. It is a sectioned text file with `[Section]` headers and `name=value` entries, not JSON or XML. A small illustrative extract is:

```ini
[config]
globals=0,0,256,0,0,0
gmheap=65536

[Databases]
USER=/usr/irissys/mgr/user/

[Namespaces]
USER=USER,USER
```

The database entry associates a database name with a directory; the namespace entry selects its default databases. Do not replace an instance CPF with this incomplete extract. Other sections include `[Startup]` and `[ECPServers]`; the file is instance configuration, not the application source or business data.

A **merge file** uses CPF syntax but includes only the desired differences. For a small lab with adequate RAM, save as `merge.cpf`:

```ini
[config]
globals=0,0,256,0,0,0
gmheap=65536
```

`globals` has six positions; the third allocates 256 MB to 8-KB block buffers. `gmheap` is shared-memory heap in KB (65,536 KB is 64 MB); it is not process-private memory. These are teaching values, not production recommendations. Compose sets `ISC_CPF_MERGE_FILE=/config/merge.cpf`. On a managed UNIX/Linux instance, the documented startup form is `ISC_CPF_MERGE_FILE=/config/merge.cpf iris start IRIS` after the appropriate stop/restart preparation. Verify the resulting CPF, startup log and Portal memory settings.

Merge-only **actions** can create configuration objects. After creating the target database and namespace, an illustrative mapping action is:

```ini
[Actions]
CreateMapGlobal:Namespace=APP_A,Name=DemoReference,Database=REFDATA
```

Do **not** put `[Actions]` in the active `iris.cpf`: it is interpreted by configuration merge, not as an ordinary CPF section. Create prerequisites first and verify permissions separately. For supported environment substitution, follow the merge reference's exact mechanism; shell/Compose expansion and CPF expansion are not the same. A merge neither migrates existing application nodes nor makes rollback of data automatic. The [lab merge](../../examples/container-lab/merge.cpf) uses only the two memory settings.

### Documentation References
- [Merge actions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_actions)
- [Shared memory heap](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_gmheap)
- [Global buffer positions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_globals)
- [Configuration merge concepts](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_intro)
- [Configuration merge in deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy)
- [Running InterSystems products in containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK)

## 3. Runs unit tests

### Key Points
- `%UnitTest.TestCase` groups test methods; `%UnitTest.Manager` runs tests and reports results.
- Unit tests should isolate behavior and check both successful and failing cases.
- Keep test data, cleanup and execution environment predictable.

### Source Theory

#### 3. Implements unit testing using %UnitTest framework

#### Key Points

- **Test case creation**: Extend %UnitTest.TestCase class and add Test* methods
- **Assertion macros**: $$$AssertEquals, $$$AssertNotEquals, $$$AssertStatusOK, $$$AssertTrue
- **Setup and teardown**: OnBeforeAllTests(), OnBeforeOneTest(), OnAfterOneTest(), OnAfterAllTests()
- **Test execution**: ##class(%UnitTest.Manager).RunTest() with qualifiers
- **Results management**: Programmatic access via %UnitTest.Result.TestAssert table

#### Detailed Notes

##### Overview

The %UnitTest framework provides xUnit-style testing capabilities essential for CI/CD pipelines.

##### Creating Test Cases

- **Class Extension**: Extend %UnitTest.TestCase
- **Method Naming**: Methods whose names begin with "Test" are executed
- **Execution Order**: Test methods run in alphabetical order

##### Assertion Macros

- **$$$AssertEquals(actual, expected, description)**: Verifies equality
- **$$$AssertStatusOK(status, description)**: Validates status codes
- **$$$AssertTrue(expression, description)**: Checks boolean conditions
- **$$$AssertFilesSame(file1, file2, description)**: Compares file contents

##### Setup and Teardown Methods

- **OnBeforeAllTests()**: Executes once before all tests
- **OnBeforeOneTest()**: Runs before each test method
- **OnAfterOneTest()**: Runs after each test
- **OnAfterAllTests()**: Executes once after all tests complete

##### Test Execution

- **Syntax**: ##class(%UnitTest.Manager).RunTest("testspec", "qualifiers")
- **Key Qualifiers**:
- /nodelete: Keeps test classes loaded
- /debug: Enables debugging
- /autoload: Loads tests from ^UnitTestRoot

##### Accessing Results

- **Programmatic**: %UnitTest.Result.TestAssert table
- **Visual**: Management Portal UnitTest Portal

##### CI/CD Integration

- Set ^UnitTestRoot to your test directory
- Execute RunTest() with appropriate qualifiers
- Capture return status code
- Parse results from TestAssert table to fail builds when tests fail

##### Test Coverage

Include positive cases, negative cases, boundary conditions, and error handling scenarios. Run tests after compilation, before deployment promotion, and on scheduled regression test runs.

#### Documentation References

- [The %UnitTest Framework](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST)
- [Creating Test Cases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_create)
- [Executing Unit Tests](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_execute)

### Detailed Notes
The `%UnitTest` framework uses classes that extend `%UnitTest.TestCase`. Test methods assert expected behavior; setup and cleanup methods prepare and restore state. `%UnitTest.Manager` provides the execution path, and the VS Code extension can integrate running and debugging tests with the editor.

Run tests in an appropriate test namespace, not production. Avoid test cases that leave transactions, locks, global data or configuration changed for the next test. In CI, retain clear reports and fail the pipeline when required tests fail.

#### Test behavior, not only compilation

A `%UnitTest.TestCase` class groups focused tests for methods and classes. Give each test a clear input and expected result, and use setup/teardown to create and remove test data without depending on production state. A useful data-service test checks normal save, invalid input, not-found behavior, and a failure status from a dependency. Tests should be repeatable and isolated so one run does not pass only because an earlier run left data behind.

Separate a unit test from an integration test. A unit test can replace or control a dependency and verify one method’s contract. A database integration test should use a known test namespace and verify the SQL/object outcome. A green compilation says syntax and dependency checks passed; it does not prove business correctness. Capture the test runner’s final status and failure output in CI, and fail the pipeline on a failed test rather than merely uploading a report. Avoid using a shared user namespace or a test identity with broad administrative privileges. When a behavior is nondeterministic, control time, generated IDs, and external responses rather than weakening the assertion until it always passes.

#### Worked example — Write and run an isolated unit test

Save this as `tests/Demo/Tests/Pricing.cls` under a dedicated test root:

```objectscript
Class Demo.Tests.Pricing Extends %UnitTest.TestCase
{
Method TestSubtotal()
{
    Do $$$AssertEquals(##class(Demo.Pricing).Subtotal(3,12.5),37.5)
    Do $$$AssertEquals(##class(Demo.Pricing).Subtotal(0,12.5),0)
}
}
```

Compile `Demo.Pricing` from T2.1 §5 before running:

```objectscript
Set ^UnitTestRoot="/workspace/tests"
Do ##class(%UnitTest.Manager).RunTest("Demo/Tests","/nodelete")
```

**Expected result:** both assertions pass in the unit-test report. Change the expected total to 38 to check that the pipeline detects a failed assertion. Match the directory separator/test specification to the actual test layout. `RunTest()` ordinarily loads, compiles, executes and deletes test classes; `/nodelete` retains them. `DebugRunTestCase()` operates on loaded tests without loading/deleting them. Setup/teardown hooks run per class or per test as documented; fixtures must clean up even after failure. CI must inspect the framework result and explicitly fail the shell/build on failure; a completed Terminal session alone is not a green test result.

### Documentation References
- [Test assertions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_macros)
- [About the %UnitTest framework](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_about)
- [Executing tests with %UnitTest.Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_execute)
- [Develop ObjectScript unit tests in VS Code](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO_unittest)

## 4. Tests application integrations

### Key Points
- Unit tests do not prove that a dependency, protocol or environment integration works.
- Use contract and integration tests against the systems or controlled substitutes involved.
- Include authentication, timeout, malformed response and unavailable-service cases.

### Source Theory

#### 4. Designs and executes integration testing strategies

#### Key Points

- **Multi-component testing**: Test interactions between classes, databases, and external systems
- **Test data management**: Use OnBeforeAllTests() to populate test databases, OnAfterAllTests() to clean up
- **External system mocking**: Isolate dependencies using test doubles and mock services
- **End-to-end validation**: Test complete workflows including REST APIs, business processes, and data transformations
- **Test environment consistency**: Use containers and CPF merge to ensure reproducible test environments

#### Detailed Notes

##### Overview

Integration testing validates that multiple components work together correctly, which is critical before promoting changes to production.

##### Difference from Unit Tests

- **Unit Tests**: Isolate individual methods
- **Integration Tests**: Validate component interactions, database operations, REST API calls, message routing, and external system integrations

##### Integration Points to Test

- Class interactions
- Persistent object lifecycle
- SQL query results
- REST service endpoints
- Business process workflows
- External API integrations

##### Test State Management

- **OnBeforeAllTests()**: Creates databases, populates test data, establishes connections, configures test environment
- **OnAfterAllTests()**: Removes test data, closes connections, restores state

##### External System Mocking

- Mock REST services that return predictable responses
- Stub database calls with test data
- Use test message queues instead of production systems

##### Container-Based Integration Testing

- Each test run spins up a fresh IRIS container with test data
- Executes integration tests, captures results
- Destroys the container after tests complete
- Ensures clean state and reproducibility

##### CI/CD Integration

- Execute after unit tests pass, before staging deployment
- Use dedicated test environments that mirror production topology with test data

##### Common Integration Testing Patterns

- Test REST API contracts with known request/response pairs
- Validate business process message flows with test input messages
- Verify database integrity constraints with edge-case data
- Confirm interoperability adapter behavior with mock external systems

##### Measuring Effectiveness

Track code coverage, scenario coverage, and defect detection rates.

#### Documentation References

- [%UnitTest.TestCase Class Preparation Methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_create_prep)
- [Testing REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_testing)
- [Docker Container Testing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK_containers_running)

### Detailed Notes
Integration tests exercise boundaries such as REST endpoints, JDBC or ODBC clients, message queues, external files and production components. A useful test checks the actual data contract and failure handling, not just the successful path. Isolate tests with dedicated credentials, namespaces and data so a rerun is safe.

When a dependency cannot be used in every pipeline run, use a controlled substitute for fast feedback and reserve tests against the real service for an appropriate stage. Keep the limitations visible: a mock can confirm the caller's behavior but cannot validate the remote service's current configuration.

#### Test the boundary that can fail

For an order service that writes to IRIS and publishes a message, integration coverage should include the HTTP request, authentication, the database write, and the message boundary. Use a disposable namespace or isolated test environment, deterministic fixtures, and a stub or controlled endpoint for external systems. Check both the returned HTTP status and the persisted state. A `201` response with no durable row, or a row with no required downstream event, is a failed contract.

Test timeouts, malformed input, duplicate submissions, unavailable dependencies, and cleanup. Verify that retries are idempotent and that a remote side effect is not reported as rolled back just because a local transaction failed. Keep credentials outside source control and use identities scoped to the test. Avoid running destructive integration tests against production or shared environments. Record which system boundaries are simulated and which are real; an integration test with a mock is still useful, but it does not prove the real driver, TLS, or external server configuration.

#### Worked example — Check an integration boundary and its failure path

For a test-only create-person endpoint, send a JSON request with a unique run marker, assert 201 plus the returned identifier, then query `Demo.Person` with a separate SQL client to confirm exactly one stored row. Repeat with a missing required Name and expect a documented 4xx response with no new row. Retry the same idempotency key and confirm it does not duplicate the person if that is the API contract.

Run against a temporary namespace/instance with isolated data. Replace an unavailable external HTTP dependency with a controlled stub, then test timeout, malformed response and dependency 5xx paths as well as success. A stubbed test does not replace a real driver/TLS integration check. For interoperability productions, `%UnitTest.TestProduction` provides production-specific test/trace support; ordinary unit assertions alone do not prove message delivery. Always clean the fixture records by their run marker, even when an assertion fails.

### Documentation References
- [Creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)
- [JDBC, ODBC and Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [Interoperability productions](https://docs.intersystems.com/irislatest/)

## 5. Plans production-scale testing

### Key Points
- Functional tests check behavior; load and resilience tests check different system properties.
- Use representative volume, data distributions, concurrency and dependency behavior.
- Monitor the whole system and define measurable acceptance criteria before a run.

### Source Theory

#### 5. Tests non-functional requirements (performance, security, etc.)

#### Key Points

- **Performance testing**: Use $$$LogMessage to capture timing, query execution plans, and resource utilization
- **Load testing**: Simulate concurrent users, measure response times and throughput
- **Security testing**: Validate authentication, authorization, encryption, and audit logging
- **Scalability testing**: Test behavior under increasing data volumes and user loads
- **Reliability testing**: Validate error handling, failover, and recovery procedures

#### Detailed Notes

##### Overview

Non-functional requirements testing validates that applications meet performance, security, scalability, and reliability standards beyond basic functional correctness.

##### Performance Testing

- **Purpose**: Measure response times, throughput, and resource consumption
- **Implementation**: Use $HOROLOG or ##class(%Library.PerfMon) to capture timing metrics
- **Logging**: Log results with $$$LogMessage
- **Assertions**: Assert performance thresholds with custom logic
- **Common Tests**:
- SQL query execution time against baselines
- Method execution duration under various data volumes
- Memory consumption during batch operations

##### Load Testing

- Spawn multiple jobs that execute test scenarios simultaneously
- Measure system behavior under realistic and peak loads
- Simulate concurrent users

##### Security Testing

- **Authentication**: Test login with valid and invalid credentials
- **Authorization**: Attempt unauthorized access to resources
- **Encryption**: Verify data at rest and in transit
- **Audit Logging**: Confirm security events are captured
- **Assertions**: Use $$$AssertStatusNotOK for denied access, $$$AssertTrue for successful authentication

##### Scalability Testing

- Evaluate performance degradation as data volumes or user counts increase
- Identify bottlenecks and capacity limits
- Test with progressively larger datasets and user loads

##### Reliability Testing

- Validate error handling and transaction rollback
- Test failover scenarios and disaster recovery procedures
- Simulate failures (network interruptions, database locks, resource exhaustion)
- Verify graceful degradation and recovery

##### CI/CD Integration

- Run in dedicated performance test environments on schedules (nightly, weekly) rather than on every commit
- Trend results over time to identify performance regressions before production

#### Documentation References

- [Performance Testing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSTU_performance)
- [Security Testing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ASECURING_testing)
- [SQL Query Performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_optimize)
- [System Monitoring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSTU_performance_monitor)

### Detailed Notes
Functional testing asks whether the application produces correct outcomes. Non-functional testing examines properties such as throughput, latency, resource usage, recovery and behavior under dependency failure. A small test dataset may not expose query-plan, lock, storage or memory behavior seen at production volume.

Define the workload and acceptance thresholds from product needs, then observe application and IRIS metrics during the run. Use a safe isolated environment and synthetic or approved test data. Review changes in data volume, background processing, indexes and configuration before concluding that a result applies to production.

#### Design a representative load test

A production-scale test should answer a capacity question with a stated workload model. Define request mix, data size and skew, concurrency, arrival rate, think time, transaction size, retention, and duration. For example, “200 concurrent clients” is not equivalent to “200 transactions per second”; record both offered load and achieved throughput. Use a staging system with production-like storage and network behavior, but isolated data and credentials.

Measure latency percentiles, errors, queue depth, CPU, memory, I/O, lock waits, connection pool behavior, and database growth. Warm-up, cache state, data distribution, and background tasks can change the result, so record them. A short test can expose a bottleneck but may miss memory growth, journal capacity, or backlog accumulation. Define an acceptance threshold before the run and stop safely if the environment becomes unhealthy. Do not claim a capacity from a test that uses a tiny dataset, one client, or a fake downstream service without labeling that limitation. Repeat a changed configuration under the same workload so the comparison is meaningful.

#### Worked example — Define a load-test acceptance gate

For a hypothetical service, define: 100 concurrent clients; representative 80% reads/20% writes; realistic data size; 10-minute warm-up; 20-minute measured interval; p95 under 250 ms; p99 under 800 ms; failures below 0.1%; no growing queue. These are example requirements, not IRIS defaults. Record CPU, memory, storage latency/IOPS, lock waits and journal growth alongside request latency.

Use a load generator such as JMeter or Gatling and save its raw results. Reject a release that meets mean latency but violates the p99 gate or silently drops requests. Run authorization-negative checks, audit verification and recovery/failover tests separately. Static analysis can flag unsafe SQL construction for review; it cannot establish that every runtime authorization path is correct. Keep reproducible hardware, engine version, configuration and fixture information with the test report.

### Documentation References
- [SQL performance analysis](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)
- [Process memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AVMEM)
- [Mirroring and failover planning](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)

## 6. Promotes changes safely

### Key Points
- Promote reviewed, versioned artifacts through environments with controlled configuration.
- Assess schema compatibility, data migration, permissions and dependencies before rollout.
- Verify health and recovery behavior after promotion; define a rollback or forward-fix path.

### Source Theory

#### 6. Understands change promotion implications across environments

#### Key Points

- **Environment parity**: Maintain consistent configurations across dev, test, staging, and production
- **Version compatibility**: Ensure IRIS versions match when deploying compiled code
- **Configuration management**: Use CPF merge files for environment-specific settings
- **Dependency tracking**: Track and deploy dependent classes, globals, and resources together
- **Rollback procedures**: Maintain ability to revert changes if issues occur in production

#### Detailed Notes

##### Overview

Change promotion across environments requires careful planning to ensure consistency, reliability, and reversibility.

##### Environment Parity

- Maintain similar configurations, data volumes, and topologies across dev, test, staging, and production
- Use containers and infrastructure-as-code for consistent base configurations
- Manage environment-specific differences through CPF merge files

##### Version Compatibility

- **Compiled Code Requirement**: DeployToFile() and InstallFromFile() require identical IRIS versions and SQL delimited identifier settings
- **Mismatches**: Cause runtime errors or subtle bugs
- **Best Practice**: Version deployment artifacts and track IRIS version requirements in deployment manifests

##### Configuration Management

- CPF merge files separate application code from environment-specific configuration
- Store merge files in source control, version alongside code
- Apply automatically during deployment
- Prevents configuration drift and enables environment recreation

##### Dependency Tracking

- **Automatic Inclusion**: %Studio.Project.DeployToFile() includes parent classes and relationship-referenced child classes
- **Not Included**: Subclasses, projections (Java files), or loosely-coupled dependencies
- **Best Practice**: Explicitly add all required components to deployment projects and test in lower environments

##### Rollback Procedures

- Maintain previous versions of compiled code packages, CPF configurations, and database backups
- Test rollback procedures regularly in non-production environments
- Document rollback steps in runbooks
- **Code Behavior**: Running processes continue using old code until restarted; instantiated objects use the class version from instantiation time

##### Typical Promotion Workflow

1. Developer commits to feature branch 2. CI builds and runs unit tests 3. Merge to main triggers integration tests 4. Promotion to staging requires manual approval 5. Automated deployment to staging with smoke tests 6. Production deployment during maintenance windows with rollback plan ready

#### Documentation References

- [Configuration Merge for Environment Management](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_cpf_merge)
- [Deploying Compiled Code](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADEPLOY)
- [Effect on Running Processes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADEPLOY_effect)
- [Source Control Integration](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ASC)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Deployment Options**: Know container deployment, compiled code deployment, REST API deployment, and Kubernetes orchestration
2. **CPF Management**: Understand configuration merge files, environment-specific configurations, and version control integration
3. **%UnitTest Framework**: Master TestCase extension, assertion macros, setup/teardown methods, and test execution
4. **Integration Testing**: Design multi-component tests, manage test data, mock external systems, validate workflows
5. **Non-Functional Testing**: Measure performance, validate security, test scalability and reliability
6. **Change Promotion**: Maintain environment parity, manage dependencies, ensure version compatibility, plan rollbacks

#### Common Exam Scenarios:

- Selecting appropriate deployment strategy for a given CI/CD pipeline requirement
- Writing unit tests with %UnitTest.TestCase and assertion macros
- Applying CPF merge files for environment-specific configurations
- Designing integration test strategies for multi-component systems
- Understanding compiled code deployment requirements (version matching, SQL settings)
- Planning change promotion with dependency tracking and rollback procedures

#### Hands-On Practice Recommendations:

- Create a %UnitTest.TestCase class with multiple test methods using different assertion macros
- Practice deploying compiled code using DeployToFile() and InstallFromFile()
- Build CPF merge files for different environments and apply them during deployment
- Write integration tests that span multiple classes and validate database operations
- Implement performance tests that measure and assert timing thresholds
- Set up a simple CI/CD pipeline that runs unit tests, builds deployments, and promotes across environments
- Practice using the Source Code File REST API for programmatic code management
- Deploy containerized IRIS instances with configuration merge files

### Detailed Notes
A release may change class definitions, SQL schema, REST contracts, indexes, configuration or external dependencies. Determine whether old and new application versions can operate on the same data during a rolling deployment. Test migration ordering and estimate the effect on locks, journals, storage and request availability.

Use staged promotion with explicit health checks and an owner for each decision. A rollback of executable files may not reverse a data migration or an irreversible external action. Keep compatible recovery steps and backups available, and verify that logs and monitoring can distinguish deployment problems from existing workload issues.

#### Promote changes with an explicit compatibility window

A release may change class definitions, SQL tables, indexes, REST contracts, configuration, and external dependencies. Review them as a set. A new column or endpoint may be backward compatible; removing or renaming one can break older clients that are still deployed. For a rolling deployment, keep old and new application versions compatible with the database schema during the overlap, or use a staged expand-and-contract migration.

A practical release record identifies artifact digest, database changes, configuration changes, migration order, health checks, and rollback criteria. First deploy additive schema where supported, then deploy code that can use both shapes, migrate data, and remove old fields only after clients have moved. Test rollback before relying on it: reverting code does not automatically undo a data migration. Coordinate changes to multiple mirrored databases and external systems. Confirm the target database backup and restore plan, compile results, critical queries, and operational dashboards after promotion. Make success observable, so the release can be paused on a real failure instead of continuing because a deployment command returned zero.

#### Worked example — Promote with a recoverable compatibility window

For a new optional `PreferredName` field, a staged release can be:

1. Take and verify the planned recovery point; deploy the additive schema and confirm old clients still work.
2. Promote the tested image digest and reviewed merge; run a create/read smoke test and permission-negative tests.
3. Enable the feature for a small cohort, compare errors/latency, then widen traffic.
4. Backfill data in measured batches; remove obsolete fields only after old clients are retired.

Canary changes a subset of traffic; blue-green switches between environments; rolling delivery replaces instances incrementally; feature flags control behavior separately. All still need an explicit data-consistency plan. A hotfix must be tested, deployed and reconciled back into the maintained branch. If rollback is needed after a backfill, restoring old code alone does not undo changed rows; choose compatible code or the rehearsed recovery/migration path.

### Documentation References
- [Class compilation and deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_compile)
- [Configuration merge in deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy)
- [Transaction processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)


![T2.2 — sections 1–3: Chooses a deployment model; Applies CPF configuration; Runs unit tests](visual-guide-01.png)

![T2.2 — sections 4–6: Tests application integrations; Plans production-scale testing; Promotes changes safely](visual-guide-02.png)

## Glossary & Cheat Sheet

- **CI** — automated integration of changes with build and validation steps.
- **CD** — repeatable delivery or deployment of reviewed artifacts.
- **CPF** — InterSystems configuration parameter file.
- **Integration test** — test across a component boundary such as a service or database driver.
- **Promotion** — movement of a release through controlled environments toward production.

### Visual recap

![T2.2 Glossary & Cheat Sheet | CI; CD; CPF; Integration test; Promotion](visual-guide-glossary-01.png)

# T2.2: Integrates with CI/CD Pipelines

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Chooses a deployment model

### Key Points
- Installer-based and container-based deployment have different packaging and lifecycle needs.
- Version the application artifacts and make environment-specific settings explicit.
- Plan durable storage, licensing, secrets, monitoring, recovery and upgrade paths.

### Detailed Notes
An installer can deploy an IRIS instance onto a managed host; a container image packages an application runtime with declared dependencies. Containers can simplify repeatable delivery, while installer-based deployments may fit established host management practices. Both need compatible artifact versions and a tested configuration process.

Separate immutable application artifacts from environment-specific secrets and settings. Record the IRIS release, extension or package versions, and any required schema migration. A successful image build alone does not demonstrate that the application starts, connects to dependencies or can recover data.

### Documentation References
- [Running InterSystems products in containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK)
- [InterSystems IRIS deployment documentation](https://docs.intersystems.com/irislatest/)

## 2. Applies CPF configuration

### Key Points
- CPF stores many instance configuration settings, so changes can affect system-wide behavior.
- Configuration merge makes desired changes declarative and repeatable.
- Review ordering, prerequisites and environment-specific values before applying a merge.

### Detailed Notes
Configuration merge files can update CPF settings during container deployment or on an existing instance. They can support repeatable environment setup, but their actions may alter services, namespaces, databases, security and other runtime behavior. Validate the merge in a representative environment and check the resulting configuration.

Do not treat a merge file as a secret store or as a substitute for application data migration. Keep sensitive values in the deployment platform's secret mechanism and document which configuration is shared versus environment-specific. Rehearse how the deployment will recover if a merge action or later application start fails.

### Documentation References
- [Configuration merge in deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy)
- [Running InterSystems products in containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK)

## 3. Runs unit tests

### Key Points
- `%UnitTest.TestCase` groups test methods; `%UnitTest.Manager` runs tests and reports results.
- Unit tests should isolate behavior and check both successful and failing cases.
- Keep test data, cleanup and execution environment predictable.

### Detailed Notes
The `%UnitTest` framework uses classes that extend `%UnitTest.TestCase`. Test methods assert expected behavior; setup and cleanup methods prepare and restore state. `%UnitTest.Manager` provides the execution path, and the VS Code extension can integrate running and debugging tests with the editor.

Run tests in an appropriate test namespace, not production. Avoid test cases that leave transactions, locks, global data or configuration changed for the next test. In CI, retain clear reports and fail the pipeline when required tests fail.

### Documentation References
- [About the %UnitTest framework](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_about)
- [Executing tests with %UnitTest.Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_execute)
- [Develop ObjectScript unit tests in VS Code](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO_unittest)

## 4. Tests application integrations

### Key Points
- Unit tests do not prove that a dependency, protocol or environment integration works.
- Use contract and integration tests against the systems or controlled substitutes involved.
- Include authentication, timeout, malformed response and unavailable-service cases.

### Detailed Notes
Integration tests exercise boundaries such as REST endpoints, JDBC or ODBC clients, message queues, external files and production components. A useful test checks the actual data contract and failure handling, not just the successful path. Isolate tests with dedicated credentials, namespaces and data so a rerun is safe.

When a dependency cannot be used in every pipeline run, use a controlled substitute for fast feedback and reserve tests against the real service for an appropriate stage. Keep the limitations visible: a mock can confirm the caller's behavior but cannot validate the remote service's current configuration.

### Documentation References
- [Creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)
- [JDBC, ODBC and Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [Interoperability productions](https://docs.intersystems.com/irislatest/)

## 5. Plans production-scale testing

### Key Points
- Functional tests check behavior; load and resilience tests check different system properties.
- Use representative volume, data distributions, concurrency and dependency behavior.
- Monitor the whole system and define measurable acceptance criteria before a run.

### Detailed Notes
Functional testing asks whether the application produces correct outcomes. Non-functional testing examines properties such as throughput, latency, resource usage, recovery and behavior under dependency failure. A small test dataset may not expose query-plan, lock, storage or memory behavior seen at production volume.

Define the workload and acceptance thresholds from product needs, then observe application and IRIS metrics during the run. Use a safe isolated environment and synthetic or approved test data. Review changes in data volume, background processing, indexes and configuration before concluding that a result applies to production.

### Documentation References
- [SQL performance analysis](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOB)
- [Process memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AVMEM)
- [Mirroring and failover planning](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)

## 6. Promotes changes safely

### Key Points
- Promote reviewed, versioned artifacts through environments with controlled configuration.
- Assess schema compatibility, data migration, permissions and dependencies before rollout.
- Verify health and recovery behavior after promotion; define a rollback or forward-fix path.

### Detailed Notes
A release may change class definitions, SQL schema, REST contracts, indexes, configuration or external dependencies. Determine whether old and new application versions can operate on the same data during a rolling deployment. Test migration ordering and estimate the effect on locks, journals, storage and request availability.

Use staged promotion with explicit health checks and an owner for each decision. A rollback of executable files may not reverse a data migration or an irreversible external action. Keep compatible recovery steps and backups available, and verify that logs and monitoring can distinguish deployment problems from existing workload issues.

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

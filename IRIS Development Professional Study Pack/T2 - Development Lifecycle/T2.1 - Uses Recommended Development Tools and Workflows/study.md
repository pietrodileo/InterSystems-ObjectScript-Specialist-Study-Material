# T2.1: Uses Recommended Development Tools and Workflows

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Connects with VS Code

### Key Points
- A client-side workspace stores files outside IRIS; a server-side workspace edits files in a connected namespace.
- Connection configuration, namespace, authentication and permissions affect available development actions.
- Separate local editing, server compilation and deployment concerns in the workflow.

### Detailed Notes
The InterSystems ObjectScript extension for Visual Studio Code supports server and client workflows. In a client workspace, source files live in the workspace and are transferred to the connected server as needed. A server-side workspace works with files already stored in the namespace. Choose based on team workflow, source-control ownership, local tooling and deployment design.

Confirm the selected server and namespace before editing or compiling. Keep credentials out of committed workspace settings and grant only the development resources needed by the user. Changes in a development namespace do not automatically constitute a reviewed production deployment.

### Documentation References
- [Use Visual Studio Code as a development environment](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO)
- [Connect a VS Code workspace to a server](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO_connect)

## 2. Uses the debugger

### Key Points
- Set breakpoints and inspect execution state to locate a defect in the running code path.
- Confirm the debug configuration points to the intended server, namespace and entry point.
- Use a debugger to understand behavior; use profiling and monitoring to find performance hotspots.

### Detailed Notes
The VS Code extension can run or attach a debugging session for supported ObjectScript code. A useful investigation follows a reproducible input, pauses at a meaningful point, steps through state changes and checks the caller-visible result. Server-side code must be compiled and the connection must have the needed development privileges.

Debugging can change timing and is not a substitute for measuring a production-like workload. Protect debug access and avoid exposing sensitive values in screenshots, logs or shared traces. Debugger features depend on the IRIS and extension versions in use.

### Documentation References
- [Run and debug ObjectScript in VS Code](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO_debug)
- [VS Code development environment](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO)

## 3. Plans container development

### Key Points
- A container packages a runtime environment; persistent data and configuration need explicit lifecycle planning.
- Compose describes services, ports, volumes, environment and startup dependencies together.
- Configuration merge can apply declarative CPF changes to container or installed deployments.

### Detailed Notes
Use a container image to make application/runtime dependencies repeatable. A container's writable filesystem should not be treated as the only copy of durable database data. Plan persistent storage, credentials, licenses, backups, networking and shutdown behavior. Compose helps define multi-service development environments in a reproducible file.

Configuration merge files update CPF settings during deployment or on an existing instance. Keep environment-specific configuration explicit and review changes for security and operational impact. Container deployment does not remove the need for release testing, data migration and recovery planning.

### Documentation References
- [Running InterSystems products in containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK)
- [Configuration merge in deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy)

## 4. Chooses diagnostic tools

### Key Points
- `%SYS.MONLBL`, `^PROFILE` and `^TRACE` answer different monitoring and code-analysis questions.
- Begin with the symptom and evidence needed: frequency, duration, call path or system resource use.
- Compare results under a controlled workload and account for diagnostic overhead.

### Detailed Notes
`%SYS.MONLBL` can collect labeled routine-level monitoring information. `^PROFILE` provides profiling support for investigating where execution time is spent. `^TRACE` helps trace code execution and selected runtime behavior. These tools complement system monitoring, SQL runtime statistics and application-level timings; they are not interchangeable views of the same evidence.

Choose a tool from the question. A slow SQL statement calls for its plan and SQL runtime statistics; a high CPU path may need profiling; a rarely reproduced branch may need a targeted trace. Keep the measurement interval and workload clear, and remove temporary diagnostics when the investigation is finished.

### Documentation References
- [%SYS.MONLBL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl)
- [^TRACE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_trace)
- [SQL runtime statistics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)

## 5. Generates code documentation

### Key Points
- Source comments and class metadata can describe public classes and members where they are defined.
- Generated class reference documentation is useful when it reflects the compiled API.
- Documentation tools do not replace clear contracts, examples, and release notes.

### Detailed Notes
IRIS class documentation can be authored with documentation comments associated with classes and members. The class reference exposes API descriptions for developers working in the platform. Keep descriptions near the declaration they explain, and update them when names, behavior, errors or constraints change.

External documentation generators may produce a broader project reference, but their output depends on the source format and tool configuration. A generated page cannot infer undocumented business rules or operational requirements. Review the rendered result as part of the development workflow.

### Documentation References
- [Class documentation comments](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classdoc)
- [Class reference and class dictionary](https://docs.intersystems.com/irislatest/)

## 6. Chooses background execution

### Key Points
- Use synchronous work for bounded operations that must return a result to the current caller.
- Use a background process or scheduled task for work that can outlive a request.
- Design queueing, retries, status, cancellation and ownership explicitly.

### Detailed Notes
An ObjectScript `JOB` process can run work independently of the foreground process. Scheduled tasks and interoperability components offer other managed execution models. The right choice depends on whether the work is one-off or recurring, whether it needs durable queueing, and how operators should monitor or retry it.

Pass the minimum required input, record useful progress and failure information, and define idempotency before enabling retries. A detached process is not automatically a durable job queue. Avoid holding a request open for work whose duration or dependency response is unbounded.

### Documentation References
- [JOB command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob)
- [Task Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GTSK)


![T2.1 — sections 1–3: Connects with VS Code; Uses the debugger; Plans container development](visual-guide-01.png)

![T2.1 — sections 4–6: Chooses diagnostic tools; Generates code documentation; Chooses background execution](visual-guide-02.png)

## Glossary & Cheat Sheet

- **Client-side workspace** — source files live in the editor workspace and are synchronized with a server.
- **CPF** — InterSystems configuration parameter file.
- **Configuration merge** — declarative changes applied to CPF configuration.
- **Profile** — sampled execution evidence used to identify time-consuming code paths.
- **Background process** — process whose work is not tied to the foreground request's lifetime.

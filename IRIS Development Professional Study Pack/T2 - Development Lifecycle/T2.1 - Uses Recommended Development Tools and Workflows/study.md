# T2.1: Uses Recommended Development Tools and Workflows

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Connects with VS Code

### Key Points
- A client-side workspace stores files outside IRIS; a server-side workspace edits files in a connected namespace.
- Connection configuration, namespace, authentication and permissions affect available development actions.
- Separate local editing, server compilation and deployment concerns in the workflow.

### Source Theory

**Concepts in context.** A **client-side workspace** keeps project files in the editor and synchronizes them with a selected server; it is distinct from a workspace whose files live on the IRIS server. The **CPF** is the InterSystems configuration parameter file, and a **configuration merge** applies reviewed declarative changes to CPF settings for an environment. Secret values need a separate protected source. A **profile** is sampled execution evidence that helps locate time-consuming code paths; it points to where to investigate, not by itself to a cause. A **background process** continues work beyond the lifetime of the foreground request, so its status, completion, failure and retry behavior need explicit handling.


#### 1. Configures Visual Studio Code connectivity to InterSystems IRIS

#### Key Points

- **ObjectScript Extension**: Official extension for VS Code from InterSystems
- **Server Manager**: Centralized connection management for multiple IRIS instances
- **Workspace Configuration**: Define server connections in settings.json
- **Authentication Options**: Username/password or OAuth2 token-based authentication
- **Port Configuration**: Management Portal (52773), Web Gateway (80/443), SuperServer (1972)

#### Detailed Notes

##### Overview

Visual Studio Code has become the recommended IDE for InterSystems IRIS development through the official InterSystems ObjectScript extension. This extension provides syntax highlighting, IntelliSense code completion, debugging capabilities, and direct connectivity to IRIS instances.

##### Initial Setup

- Install the extension from the VS Code marketplace
- Use the InterSystems Server Manager to define connections to one or more IRIS instances
- Configure through Server Manager UI or by editing settings.json directly

##### Connection Requirements

- **Hostname**: IP address or FQDN
- **Web Server Port**: Typically 52773 for embedded web server
- **Namespace**: Target namespace for development
- **Authentication**: Username/password or OAuth2 token-based authentication
- **Advanced Options**: SSL/TLS settings, web application paths, custom API endpoints

##### Workspace Features

- **Multi-Instance Support**: Work with multiple IRIS instances simultaneously
- **Environment Switching**: Easily switch between development, test, and production environments
- **isfs Protocol**: Browse and edit code directly on the server
- **Client-Side Editing**: Export/import workflows with local file editing

##### Best Practices

- Use source control integration (Git) with client-side editing to maintain version history
- Enable collaborative development through version control
- Use integrated ObjectScript debugger for breakpoints, variable inspection, and stepping through code

#### Documentation References

- [Using VS Code with InterSystems ObjectScript](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCF_vscode)
- [InterSystems Server Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCF_vscode_servermanager)

### Detailed Notes
The InterSystems ObjectScript extension for Visual Studio Code supports server and client workflows. In a client workspace, source files live in the workspace and are transferred to the connected server as needed. A server-side workspace works with files already stored in the namespace. Choose based on team workflow, source-control ownership, local tooling and deployment design.

Confirm the selected server and namespace before editing or compiling. Keep credentials out of committed workspace settings and grant only the development resources needed by the user. Changes in a development namespace do not automatically constitute a reviewed production deployment.

#### Worked workflow: identify the source of truth

A client-side VS Code workspace stores source files locally, then uses the InterSystems ObjectScript extension to compile or publish them to a selected server and namespace. A server-side workflow edits source that lives on the IRIS server. The two modes have different save and synchronization behavior, so establish which copy is authoritative before opening two workspaces. A safe team setup records the server profile and namespace in workspace settings while credentials remain in the user’s secure credential store.

For a feature change, edit the class in the intended workspace, review the diff, compile the changed class and dependent classes, then inspect the compiler result and run the relevant checks. Avoid embedding passwords in a checked-in settings file. Do not confuse the language extension with Server Manager: one provides ObjectScript development actions and the other manages server connections. Before switching namespace, verify the active server and namespace in the status bar; an apparently successful compile in the wrong namespace is still a deployment mistake. Keep import/export and source-control workflow consistent so teammates can reproduce the same compile from versioned source.

#### Worked example — Connect a local VS Code workspace

In `.vscode/settings.json`, use a nonsecret development connection (adjust the Web Gateway port for your installation):

```json
{
  "objectscript.conn": {
    "active": true,
    "host": "localhost",
    "port": 52773,
    "ns": "USER",
    "username": "developer"
  }
}
```

Install the InterSystems ObjectScript and Server Manager extensions. Supply credentials through their supported credential handling; do not commit a password. Import a small `.cls` file, compile it and call its method in the same namespace. **Expected result:** the source diff and compiled method both refer to the intended server/namespace. A server-side `isfs://` workspace instead browses server source; exporting/importing is a separate workflow. Port 52773 is an example web connection, whereas JDBC/ODBC normally use the superserver port 1972. Newer IRIS installations may require a separately configured Web Gateway/web server.

### Documentation References
- [Use Visual Studio Code as a development environment](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO)
- [Connect a VS Code workspace to a server](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO_connect)

## 2. Uses the debugger

### Key Points
- Set breakpoints and inspect execution state to locate a defect in the running code path.
- Confirm the debug configuration points to the intended server, namespace and entry point.
- Use a debugger to understand behavior; use profiling and monitoring to find performance hotspots.

### Source Theory

#### 2. Uses debugging tools effectively

#### Key Points

- **ZBREAK Command**: Set conditional breakpoints with execute actions
- **BREAK Command**: Insert static breakpoints or enable single-stepping
- **Watchpoints**: Monitor local variable changes and trigger actions
- **Execution Tracing**: Track program flow and display stack information
- **Debug Device**: Separate debugging I/O from application I/O
- **VS Code Debugger**: Modern graphical debugging with breakpoints and variable inspection

#### Detailed Notes

##### Overview

InterSystems IRIS provides multiple debugging approaches to suit different development scenarios.

##### ZBREAK Command

- **Purpose**: Set breakpoints at specific code locations with optional conditions and execute actions
- **Conditional Breakpoints**: Pause execution when a variable reaches a specific value
- **Watchpoints**: Monitor local variables and trigger actions when values change
- **Use Case**: Track state changes without manually inspecting each step

##### BREAK Command

- **Static Breakpoints**: BREAK without arguments inserts breakpoints directly into code
- **Single-Step Execution**: BREAK with letter string arguments:
- "L" for line-by-line execution
- "S" for step-by-step execution
- **When Hit**: Execution suspends and returns to terminal prompt for variable examination and command execution
- **Stack Analysis**: Use $STACK and related functions to understand call hierarchy

##### Debug Device Feature

- Run applications on one device while debugging I/O goes to a separate terminal
- Crucial for debugging full-screen applications without disturbing their display

##### VS Code Integrated Debugger

Modern development typically uses the VS Code ObjectScript extension's integrated debugger:

- **Breakpoints**: Conditional and unconditional
- **Watch Expressions**: Monitor specific expressions during execution
- **Variable Inspection**: Examine current variable values
- **Call Stack Navigation**: View and navigate the execution stack
- **Step Execution**: Step over, step into, step out
- **Connection**: Uses Debug Adapter Protocol for seamless IRIS connectivity

#### Documentation References

- [Debugging with the ObjectScript Debugger](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_debugging)
- [ZBREAK Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_czbreak)
- [BREAK Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cbreak)

### Detailed Notes
The VS Code extension can run or attach a debugging session for supported ObjectScript code. A useful investigation follows a reproducible input, pauses at a meaningful point, steps through state changes and checks the caller-visible result. Server-side code must be compiled and the connection must have the needed development privileges.

Debugging can change timing and is not a substitute for measuring a production-like workload. Protect debug access and avoid exposing sensitive values in screenshots, logs or shared traces. Debugger features depend on the IRIS and extension versions in use.

#### Debug a reproducible request

Use a small failing example such as an order method that accepts a customer ID and returns a status. Reproduce the failure with the same input, set a breakpoint before the validation branch, and inspect the call stack and local variables. Step over a pure calculation, step into the method that loads the customer, then step out to see the caller’s status handling. A watch expression is useful only while the variable and process context exist; write down the observed value and call path rather than relying on a screenshot alone.

A local method can often be launched directly. For a method called by an HTTP request, attach the debugger to the supported server process according to the extension’s current instructions and trigger one controlled request. Debugging affects timing and should not be used as evidence of production performance. Confirm the correct server, namespace, process type, and source mapping first. If a breakpoint is not hit, check that the deployed routine matches the workspace source and that the request is reaching the expected process. Remove temporary breakpoints and sensitive test data when the investigation is finished.

#### Worked example — Debug a tiny method and inspect state

Compile this in your disposable development namespace:

```objectscript
Class Demo.Debug Extends %RegisteredObject
{
ClassMethod Total(qty As %Integer, price As %Numeric) As %Numeric
{
    Set total=qty*price
    Return total
}
}
```

Set a breakpoint on `Set total`, launch the method with 3 and 12.5 through the extension's supported debugger, and inspect `qty` and `price`. Step over and inspect `total`; expect 37.5. For attaching to an existing supported process, a `launch.json` configuration includes `"type": "objectscript"` and `"request": "attach"`; select the intended server process through the extension rather than guessing a PID. A debugger reveals control flow/state; it is not evidence that the method is a performance bottleneck. Use profiling for that question.

### Documentation References
- [Run and debug ObjectScript in VS Code](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO_debug)
- [VS Code development environment](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO)

## 3. Plans container development

### Key Points
- A container packages a runtime environment; persistent data and configuration need explicit lifecycle planning.
- Compose describes services, ports, volumes, environment and startup dependencies together.
- Configuration merge can apply declarative CPF changes to container or installed deployments.

### Source Theory

#### 3. Understands Docker Compose file components for IRIS development

#### Key Points

- **Service Definition**: Define IRIS container with image, ports, and environment variables
- **Volume Mounts**: Persist data using durable %SYS and external storage
- **Port Mapping**: Expose SuperServer (1972), Web Server (52773), and custom ports
- **Environment Variables**: Configure passwords, license keys, and initialization parameters
- **Networks**: Define custom networks for multi-container topologies
- **Configuration Merge**: Apply CPF merge files during container deployment

#### Detailed Notes

##### Overview

Docker Compose simplifies the orchestration of containerized IRIS development environments by defining multi-container applications in a YAML configuration file.

##### Basic Service Configuration

- **Image Source**: InterSystems IRIS image from Docker Hub or private registry
- **Container Name**: Unique identifier for the container
- **Restart Policies**: Define container restart behavior

##### Port Mapping

- **Port 1972**: SuperServer connections
- **Port 52773**: Management Portal and REST APIs
- **Custom Ports**: Any application-specific ports

##### Volume Mounts for Data Persistence

- **Durable %SYS Approach**: Mount external directory to /durable within the container
- **Persistent Data**: Databases, configuration files, and journal files
- **Source Code Volumes**: Mount source code directories for live editing from host

##### Environment Variables

- **ISC_DATA_DIRECTORY**: Durable %SYS location
- **IRIS_PASSWORD**: Default credentials
- **ISC_CPF_MERGE_FILE**: Apply configuration merge files during startup

##### Advanced Configurations

- **Network Definitions**: Enable inter-container communication for mirroring, sharding, or distributed cache clusters
- **Health Checks**: Monitor container status and automatically restart failed services
- **depends_on**: Ensure containers start in correct order when services have dependencies
- **CPF Merge Files**: Vary IRIS configurations across containers deployed from the same image for different environments

#### Documentation References

- [Running InterSystems IRIS in Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK)
- [Automated Deployment of InterSystems IRIS Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK_iris_containers_automated)
- [Durable %SYS for Persistent Instance Data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK_iris_containers_durable)

### Detailed Notes
Use a container image to make application/runtime dependencies repeatable. A container's writable filesystem should not be treated as the only copy of durable database data. Plan persistent storage, credentials, licenses, backups, networking and shutdown behavior. Compose helps define multi-service development environments in a reproducible file.

Configuration merge files update CPF settings during deployment or on an existing instance. Keep environment-specific configuration explicit and review changes for security and operational impact. Container deployment does not remove the need for release testing, data migration and recovery planning.

#### Container design: separate code, configuration, and durable data

A minimal local environment may contain an IRIS container, an application container, and a database volume. The containers share an internal network; the application connects using the IRIS service name and internal port. Only ports needed by a developer or external client should be published to the host. Mount source for an edit-and-compile development workflow, but keep durable database files on a named volume or supported persistent storage. Replacing a container should not delete the data volume.

| Item | Development choice | Production question |
| --- | --- | --- |
| image | pinned product tag and application build | immutable, approved digest and support matrix |
| source | bind mount if editing live | built/imported artifact with known version |
| database | persistent volume | backup, restore, capacity, and failure domain |
| configuration | CPF merge or environment-specific mount | supported settings, reviewed diffs, no secret in image |
| startup | wait for service readiness | health and dependency checks, not just process start |

A container running does not prove that IRIS is ready to accept SQL or that the application can authenticate. Use the documented readiness mechanism for the chosen image and check each dependency before integration tests begin. Never store database passwords in the Dockerfile or commit a secrets file. Container behavior and environment variables are image-version specific; verify them against that image’s documentation.

#### Worked example — Build an image and persist a development instance

A **Dockerfile** builds an image; a **Compose** file describes services at runtime. A volume stores durable files outside a container's writable layer. The [complete lab](../../examples/container-lab/README.md) includes the import/compile build step. Its minimal runtime configuration is:

```yaml
services:
  iris:
    build:
      context: .
      args:
        IRIS_IMAGE: ${IRIS_IMAGE:?Set a supported pinned IRIS image}
    ports:
      - "127.0.0.1:1972:1972"
      - "127.0.0.1:52773:52773"
    environment:
      ISC_DATA_DIRECTORY: /durable/iris
      ISC_CPF_MERGE_FILE: /config/merge.cpf
    volumes:
      - iris-data:/durable
      - ./merge.cpf:/config/merge.cpf:ro
    stop_grace_period: 90s
volumes:
  iris-data:
```

Read `host:container`: clients on this host use 1972; another service on the Compose network uses `iris:1972`, not `localhost:1972`. `ISC_DATA_DIRECTORY` enables the documented durable `%SYS` layout; persist every additional database path too. The CPF input is read-only as a file, but that does not make the database read-only. Add sources as `./src:/workspace/src:ro` only if you deliberately want a runtime source mount; mounting source does not compile it. Compose creates a default service network; declare `networks` when an explicit topology is needed.

Run `docker compose config`, `docker compose up --build -d`, and inspect logs before connecting. For versions whose `iris-main` supports `--password-file`, mount a protected password file at the documented path; keep it out of the image and Git. Community licensing and built-in web-server availability depend on the selected image. The lab README explains prerequisites and the persistence test.

### Documentation References
- [Running InterSystems products in containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK)
- [Configuration merge in deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy)

## 4. Chooses diagnostic tools

### Key Points
- `%SYS.MONLBL`, `^PROFILE` and `^TRACE` answer different monitoring and code-analysis questions.
- Begin with the symptom and evidence needed: frequency, duration, call path or system resource use.
- Compare results under a controlled workload and account for diagnostic overhead.

### Source Theory

#### 4. Demonstrates proficiency with InterSystems development tools

#### Key Points

- **Management Portal**: Web-based IDE for class development, SQL operations, and system management
- **Studio**: Traditional Windows-based IDE (legacy but still supported)
- **Atelier**: Eclipse-based IDE (deprecated, replaced by VS Code)
- **VS Code**: Current recommended IDE with ObjectScript extension
- **Command-Line Tools**: Terminal access for scripting, debugging, and system administration
- **WebTerminal**: Browser-based terminal for remote development and troubleshooting

#### Detailed Notes

##### Overview

InterSystems provides a comprehensive suite of development tools to support various workflows and developer preferences.

##### Management Portal

- **Access**: Web-based interface accessible via browser on port 52773
- **Development Capabilities**:
- Class Editor for defining and compiling classes
- SQL interface for query development and database management
- System Explorer for namespace and configuration management
- Various monitoring and diagnostic tools
- **Best For**: Quick edits, system configuration, and administrative tasks

##### Visual Studio Code (Recommended)

- **Extension**: InterSystems ObjectScript extension
- **Modern Features**:
- Git version control integration
- Debugging with breakpoints and variable inspection
- IntelliSense code completion
- Multi-language support for ObjectScript with JavaScript, Python, or Java
- **Editing Modes**:
- Server-side editing via isfs protocol
- Client-side editing with export/import workflows (preferred for source control)

##### Command-Line Development

- **IRIS Terminal**: Direct ObjectScript execution, class compilation, global management, system administration
- **WebTerminal**: Browser-based terminal access for remote development
- **Utilities**:
- %SYSTEM classes for programmatic system management
- ObjectScript Debugger for terminal-based debugging
- Batch scripts for automated builds and deployments

##### Tool Selection Guidelines

- **VS Code**: Daily coding and development work
- **Management Portal**: Configuration and troubleshooting
- **Command-Line**: Automation and scripting tasks

#### Documentation References

- [Using the Management Portal](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_portal)
- [Using Visual Studio Code](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCF_vscode)
- [Using the Terminal](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GTER)

### Detailed Notes
`%SYS.MONLBL` can collect labeled routine-level monitoring information. `^PROFILE` provides profiling support for investigating where execution time is spent. `^TRACE` helps trace code execution and selected runtime behavior. These tools complement system monitoring, SQL runtime statistics and application-level timings; they are not interchangeable views of the same evidence.

Choose a tool from the question. A slow SQL statement calls for its plan and SQL runtime statistics; a high CPU path may need profiling; a rarely reproduced branch may need a targeted trace. Keep the measurement interval and workload clear, and remove temporary diagnostics when the investigation is finished.

#### Select the tool from the question

Start with a symptom and use the smallest tool that can answer it. A slow SQL statement calls for its plan and statement-level measurements. A CPU-heavy ObjectScript routine calls for a profile that attributes execution to routine locations. A message-flow problem calls for interoperability tracing. Process count, memory pressure, and service state are system questions visible in administrative tools. The VS Code debugger is for stepping through one controlled execution, not for estimating throughput.

| Question | Tool or evidence | What it cannot prove alone |
| --- | --- | --- |
| which SQL access path is used? | query plan and SQL statement statistics | that the plan is bad for every parameter |
| where does routine CPU time go? | MONLBL/profile data | that I/O or lock wait is CPU time |
| what happened to a message? | message viewer/trace and production state | that all downstream effects were rolled back |
| which processes are active? | Portal process/system views | why each process is slow |
| where is a branch decision wrong? | debugger and reproducible input | real-world latency under load |

Capture the time window, namespace, statement or process identity, parameter distribution, and workload before interpreting results. Use the documented `^%SYS.MONLBL` workflow for labeled routine measurement and preserve the original trace settings when finished. Do not compare snapshots collected under different data volume or load as if they were a controlled experiment.

#### Worked example — Match a diagnostic tool to the question

| Investigation | Concrete action | Evidence to keep |
| --- | --- | --- |
| Which routine lines dominate this batch? | profile the reproducible call with `^%SYS.MONLBL` | line/routine activity and timing |
| Which SQL access path is chosen? | open Show Plan for that statement | access methods, joins and estimated rows |
| Which process is consuming CPU or waiting? | open the Portal process/system dashboards | PID, CPU, memory, waits and interval |
| How did a failing request reach this branch? | debug or trace a controlled request | call path and relevant sanitized state |

Use a bounded capture window and rerun the same input after a proposed fix. `%SYS.MONLBL` denotes the monitoring facility; `Do ^%SYS.MONLBL` is the documented utility entry in the releases used by the practice questions. `iris session IRIS` opens a Terminal on a host/container with that instance. The Portal also offers SQL execution, schema browsing and configuration; those do not require starting a debugger. Do not equate every monitoring counter with elapsed request time.

### Documentation References
- [%SYS.MONLBL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl)
- [^TRACE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_trace)
- [SQL runtime statistics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)

## 5. Generates code documentation

### Key Points
- Source comments and class metadata can describe public classes and members where they are defined.
- Generated class reference documentation is useful when it reflects the compiled API.
- Documentation tools do not replace clear contracts, examples, and release notes.

### Source Theory

#### 5. Understands code documentation options

#### Key Points

- **Triple-Slash Comments**: Use /// syntax for Class Reference documentation
- **HTML Markup Support**: Include standard HTML tags for formatting
- **Special Tags**: Use CLASS, METHOD, PROPERTY, PARAMETER, QUERY, and EXAMPLE tags
- **Documentation Placement**: Comments must immediately precede class/member declarations
- **Auto-Generation**: Documentation appears in Class Reference after compilation
- **Best Practices**: Document purpose, parameters, return values, and usage examples

#### Detailed Notes

##### Overview

InterSystems IRIS provides a built-in documentation system that generates Class Reference documentation directly from comments in class definitions.

##### Triple-Slash Comment Syntax

- **Format**: Use /// at the start of each line
- **Position**: Must appear at the first column position
- **Placement**: Consecutive block immediately before the class, property, method, or parameter
- **Compilation**: Comments are processed and incorporated into auto-generated Class Reference documentation

##### HTML Markup Support

- **Paragraphs**: p tags
- **Lists**: ul/ol/li for ordered and unordered lists
- **Headings**: h2 and below (not h1)
- **Emphasis**: strong/em tags
- **Code Formatting**: Standard code tags

##### Special InterSystems Tags

- **CLASS**: Creates links to other class documentation
- **METHOD**: Links to method documentation
- **PROPERTY**: Links to property documentation
- **EXAMPLE**: Formats code samples with syntax highlighting

##### Best Practices

**What to Document:**

- All public APIs comprehensively
- Class summaries describing purpose and primary use cases
- Method parameters (types, constraints), return values, exceptions, and side effects
- Property purpose, valid values, and relationships

**Documentation Workflow:**

- Include code examples using EXAMPLE blocks
- Regular documentation reviews during code reviews
- Follow XHTML standards for cross-browser compatibility

**Benefits:**

- Reduced onboarding time for new developers
- Decreased support requests
- Living specifications that stay synchronized with implementation changes

#### Documentation References

- [Creating Class Documentation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classdoc)
- [Using HTML Markup in Class Documentation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classdoc_html)
- [%CSP.Documatic Class Reference](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls)

### Detailed Notes
IRIS class documentation can be authored with documentation comments associated with classes and members. The class reference exposes API descriptions for developers working in the platform. Keep descriptions near the declaration they explain, and update them when names, behavior, errors or constraints change.

External documentation generators may produce a broader project reference, but their output depends on the source format and tool configuration. A generated page cannot infer undocumented business rules or operational requirements. Review the rendered result as part of the development workflow.

#### Write comments that produce a useful contract

Class documentation comments should help a caller decide whether and how to use a member. For each public method, describe its purpose, required inputs, output, important `%Status` or exception behavior, and side effects such as persistence or network access. Document constraints that callers cannot infer from the signature, such as whether an ID is tenant-scoped or whether a stream must be rewound before reuse.

```objectscript
/// Returns the display label for a validated order identifier.
/// The method does not modify persistent data.
/// Returns an error status when the order is not found.
ClassMethod GetLabel(orderId As %String) As %Status
```

The reference documentation can then expose the member and its comment to developers, while a README explains setup and a REST/OpenAPI contract describes the wire format. These are complementary artifacts. Verify the supported documentation-comment syntax and generated reference view in the target release; do not invent tags or assume every Markdown construct renders. Keep examples consistent with real signatures and add a concrete example for tricky parameters. When behavior changes, update the comment in the same source change so generated reference text does not promise the old contract.

#### Worked example — Document a callable contract beside the code

```objectscript
/// Pricing helpers. Inputs are already authorized and validated.
Class Demo.Pricing Extends %RegisteredObject
{
/// Return quantity times unit price. Does not save data or apply tax.
/// qty must be nonnegative; price uses the application's currency rules.
ClassMethod Subtotal(qty As %Integer, price As %Numeric) As %Numeric
{
    Return qty*price
}
}
```

Compile and open the class in the class reference (`%CSP.Documatic`) through the configured web server. **Expected result:** class/member descriptions appear with their declarations. `///` supplies API documentation; an ordinary `//` explains implementation locally. Add examples, units, validation rules, failure contracts and dependencies to the README when they need more context. In this example the caller must validate inputs; documentation does not enforce the stated constraint. If enforcement moves into the method, update its documented failure behavior as well.

### Documentation References
- [Class documentation comments](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classdoc)
- [Class reference and class dictionary](https://docs.intersystems.com/irislatest/)

## 6. Chooses background execution

### Key Points
- Use synchronous work for bounded operations that must return a result to the current caller.
- Use a background process or scheduled task for work that can outlive a request.
- Design queueing, retries, status, cancellation and ownership explicitly.

### Source Theory

#### 6. Implements background execution strategies

#### Key Points

- **JOB Command**: Spawn child processes for background execution
- **Process ID (PID)**: System-generated identifier for each process
- **Batch Mode Flag**: Use %SYSTEM.Process.BatchFlag() to limit database cache impact
- **Process Priority**: Configure priority for background vs. foreground processes
- **Lock Management**: Coordinate shared resource access across processes
- **%SYS.ProcessQuery**: Monitor and manage running processes programmatically

#### Detailed Notes

##### Overview

Background execution in InterSystems IRIS enables applications to perform long-running tasks, parallel processing, and asynchronous operations without blocking interactive user sessions.

##### JOB Command

- **Purpose**: Creates child processes (jobbed or spawned processes) that execute independently
- **Process ID**: Each process receives a unique system-generated PID for identification
- **Specification**: Entry point (label^routine or ##class(package.class).Method), optional parameters, namespace, and device output

##### Batch Mode Processing

- **Use Case**: Processes that access large portions of databases (data compaction, bulk imports, reporting)
- **Activation**: %SYSTEM.Process.BatchFlag(1)
- **Behavior**: Uses separate caching strategy that limits impact on shared memory buffers
- **Key Distinction**: A jobbed process runs in the background but may execute in either batch mode or normal mode depending on cache requirements

##### Process Coordination

- **LOCK Commands**: Acquire and release locks on global nodes to prevent race conditions
- **%SYS.ProcessQuery**: Programmatic access to process information for monitoring and management

##### Best Practices

- **Error Handling**: Background processes don't have interactive terminals; implement proper error handling
- **Logging**: Log to files or globals for troubleshooting
- **Timeout Mechanisms**: Prevent runaway processes
- **Graceful Shutdown**: Respond to termination signals properly
- **Process Pools**: Implement task queues to manage background workload efficiently
- **Concurrency Control**: Use configurable limits and monitoring for resource utilization

#### Documentation References

- [Process Management](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSTU_process)
- [JOB Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob)
- [LOCK Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)
- [%SYS.ProcessQuery Class](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?LIBRARY=%25SYS&CLASSNAME=%25SYS.ProcessQuery)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **VS Code Configuration**: Understand server connection setup, authentication options, and workspace configuration for InterSystems development
2. **Debugging Techniques**: Know when to use ZBREAK vs. BREAK, how to set conditional breakpoints, and VS Code debugger features
3. **Docker Compose Structure**: Understand service definitions, volume mounts for data persistence, port mappings, and environment variable configuration
4. **Tool Selection**: Know which development tool to use for different scenarios (VS Code for coding, Portal for admin, terminal for scripting)
5. **Documentation Standards**: Master triple-slash comment syntax, HTML markup support, and special documentation tags
6. **Background Processing**: Understand JOB command usage, batch mode vs. normal mode, and process coordination with locks

#### Common Exam Scenarios:

- Configuring VS Code to connect to an IRIS instance with specific port and authentication settings
- Choosing the appropriate debugging technique for a given problem (breakpoints, watchpoints, tracing)
- Writing a docker-compose.yml file for an IRIS development environment with persistent data
- Selecting the best development tool for a specific task (quick config change vs. full development workflow)
- Adding proper Class Reference documentation to a new class with methods and properties
- Implementing a background process that accesses large datasets without impacting interactive users

#### Hands-On Practice Recommendations:

- Install and configure the InterSystems ObjectScript extension in VS Code, connecting to a local IRIS instance
- Practice debugging with both ObjectScript debugger (ZBREAK) and VS Code graphical debugger
- Create docker-compose.yml files for single-instance and multi-container IRIS deployments
- Document a class using /// comments with HTML markup and special tags, then view in Class Reference
- Write code using the JOB command to spawn background processes and coordinate them with LOCK commands
- Experiment with batch mode flag to understand its impact on database cache behavior
- Set up durable %SYS in Docker containers to persist data across container restarts
- Use multiple development tools (Portal, VS Code, Terminal, WebTerminal) for various tasks to understand strengths

#### Key Documentation References to Review:

- VS Code Extension documentation and Server Manager configuration
- ObjectScript Debugging guide including ZBREAK, BREAK, and watchpoint examples
- Docker and Containers guide focusing on docker-compose configurations
- Class Documentation creation guide with HTML markup examples
- Process Management and JOB command reference
- Configuration merge files for Docker deployments

#### Common Pitfalls to Avoid:

- Forgetting to configure durable %SYS when using Docker containers (leads to data loss on restart)
- Not understanding the difference between batch mode and background processes
- Incorrect port mappings in Docker Compose (especially 52773 for web server and 1972 for SuperServer)
- Breaking documentation comment blocks with blank lines (documentation won't generate)
- Using BREAK in production code (should only be used during development/debugging)
- Not considering lock management when implementing multi-process background execution
- Attempting to use NFS mounts as external volumes in IRIS containers (not supported)

### Detailed Notes
An ObjectScript `JOB` process can run work independently of the foreground process. Scheduled tasks and interoperability components offer other managed execution models. The right choice depends on whether the work is one-off or recurring, whether it needs durable queueing, and how operators should monitor or retry it.

Pass the minimum required input, record useful progress and failure information, and define idempotency before enabling retries. A detached process is not automatically a durable job queue. Avoid holding a request open for work whose duration or dependency response is unbounded.

#### A background job needs a durable handoff

`JOB` starts a separate process; it does not guarantee that the work finished. The child does not inherit the parent’s local variables as shared state, so pass a small job ID and store durable state in a database-backed record or global. A useful job record has states such as `Queued`, `Running`, `Completed`, and `Failed`, plus timestamps, a checkpoint, and a safe error summary. The worker should claim work, process an idempotent unit, and update the checkpoint so a retry does not duplicate completed effects.

A timed `JOB` timeout only tells the caller whether the child process started before the deadline. Check `$TEST` immediately after the timed command; it says nothing about later completion. A supervisor or status endpoint must observe completion separately. For recurring schedules, prefer the Task Manager or an interoperability component when it provides the lifecycle, monitoring, and retry behavior the application needs. Do not kill a worker as the normal cancellation method: request cooperative cancellation, let it stop at a safe checkpoint, and release locks and streams. Keep transaction scope short, and avoid using process-local globals or parent locals as a cross-process queue.

#### Worked example — Start and monitor a separate job

Compile the lab's `Demo.Tasks` first, then run:

```objectscript
Set runId=$Job_"-"_$Increment(^DemoJobSequence)
Job ##class(Demo.Tasks).Run(runId)::5
If '$Test { Write "Startup timeout",! }
Else { Write "Started; status key: ",runId,! }
```

In the same namespace, poll `Write $Get(^DemoJob(runId)),!`. The lab worker records `running`, then `done`, or `failed`. The timed JOB's `$TEST` reports startup, not completion. The child has separate locals and process-private globals: pass needed inputs explicitly, use an agreed shared status channel, and handle errors inside the child. For a local JOB, the first process parameter is the namespace: `Job ##class(Demo.Tasks).Run(runId):("USER"):5` explicitly selects USER. The colon before the parenthesized process parameters differs from the later startup-timeout colon. The target method must exist in the chosen namespace. Use a configured Task Manager task for recurring work; a JOB alone is not a durable queue or retry policy.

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

### Visual recap

![T2.1 Glossary & Cheat Sheet | Client-side workspace; CPF; Configuration merge; Profile; Background process](visual-guide-glossary-01.png)

[All topics](../../index.md) · [Practice quiz](quiz.md)

# T5.1: Uses Troubleshooting Tools

[Further Insights from the Exercises](<Approfondimenti esercizi/README.md>)

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T5.1.html). Reference links require internet access.

### Contents

1. [Tools for monitoring code performance](#1-tools-for-monitoring-code-performance)
2. [Interprets class compilation errors](#2-interprets-class-compilation-errors)
3. [Native REST monitoring, Prometheus and Grafana](#3-native-rest-monitoring-prometheus-and-grafana)

[Glossary & Cheat Sheet](#glossary--cheat-sheet)

### Visual study guide — sections 1–2

![T5.1 visual summary of sections 1–2: 1. Tools for monitoring code performance; 2. Interprets class compilation errors](visual-guide-01-v2.png)

[View all chapter diagrams](visuals.md) · [Technical review notes](../../visual-technical-notes.md)

## 1. Tools for monitoring code performance

### Key Points

- **^PERFMON**: System-level performance monitoring utility capturing global references, commands, and routine statistics
- **%SYS.PTools**: SQL query performance analysis framework for identifying slow queries and optimizing execution plans
- **$ZH**: High-resolution timestamp (seconds with fractional precision) for measuring elapsed execution time
- **Management Portal**: System Operation pages provide real-time dashboards for processes, locks, and system health
- **^MONLBL**: Line-by-line monitoring utility that profiles execution time and hit counts for individual lines of code
- **^%SYS.MONLBL**: Enhanced line-by-line monitor available in modern IRIS versions

### Detailed Notes

#### Overview

InterSystems IRIS provides a rich set of performance monitoring tools, from coarse-grained system dashboards to fine-grained line-by-line profilers. Choosing the right tool depends on whether you are investigating a system-wide bottleneck, a slow SQL query, or a specific ObjectScript routine.

#### Using $ZH for Timing Code

The simplest and most direct way to measure performance is using the `$ZH` special variable, which returns the current timestamp as a high-resolution floating-point number of seconds. By capturing `$ZH` before and after a code block, you can calculate elapsed wall-clock time with sub-millisecond precision.

```objectscript
ClassMethod TimedOperation() As %String
{
    Set start = $ZH

    // Code to measure
    For i = 1:1:100000 {
        Set ^TempData(i) = $RANDOM(1000000)
    }

    Set elapsed = $ZH - start
    Write "Elapsed time: ", elapsed, " seconds", !
    Return elapsed
}
```

For comparing two approaches:

```objectscript
ClassMethod CompareApproaches()
{
    // Approach 1: String concatenation
    Set start1 = $ZH
    Set str = ""
    For i = 1:1:10000 {
        Set str = str _ "X"
    }
    Set time1 = $ZH - start1

    // Approach 2: $JUSTIFY pre-allocation
    Set start2 = $ZH
    Set str = $JUSTIFY("", 10000)
    Set str = $TRANSLATE(str, " ", "X")
    Set time2 = $ZH - start2

    Write "Concatenation: ", time1, " seconds", !
    Write "$JUSTIFY:       ", time2, " seconds", !
}
```

#### ^PERFMON System Performance Monitor

The `^PERFMON` utility controls the MONITOR facility and reports counters by process, routine, global, database or network node. Run the utility in `%SYS` and choose the collection and report scope. It is not the periodic REST scrape mechanism. The first argument to its programmatic `$$Start^PERFMON(process,routine,global,database,network)` interface reserves process slots; it is not a sampling interval.

```objectscript
// Switch to %SYS namespace, then start the performance monitor (from Terminal)
zn "%SYS"
Do ^PERFMON

// Use the interactive menu to start, stop and report a controlled collection.
// Do not run PERFMON collection concurrently with ^%SYS.MONLBL.
```

Key metrics captured by ^PERFMON include:

- **GloRef**: Number of global references (reads and sets)
- **GloSet**: Number of global SET operations
- **GloKill**: Number of global KILL operations
- **RouLine**: Lines of ObjectScript executed
- **RouLoad**: Number of routine loads from disk into cache

#### %SYS.PTools for SQL Performance

The `%SYS.PTools` package provides SQL query performance analysis. It captures execution plans, timing, and statistics for SQL queries.

```objectscript
// Enable SQL statistics collection
Do ##class(%SYS.PTools.SQLStats).SetSQLStatsJob(3)

// Execute your SQL queries...
Set rs = ##class(%SQL.Statement).%ExecDirect(,
    "SELECT Name, DOB FROM Sample.Person WHERE Age > 50")

// View collected statistics
Do ##class(%SYS.PTools.SQLStats).DisplayStats()

// Disable collection
Do ##class(%SYS.PTools.SQLStats).SetSQLStatsJob(0)
```

You can also analyze query plans directly:

```objectscript
// Show the query plan for a specific query
Set stmt = ##class(%SQL.Statement).%New()
Set sc = stmt.%Prepare("SELECT Name FROM Sample.Person WHERE SSN = ?")
Do stmt.%ShowPlan()
```

#### ^MONLBL Line-by-Line Monitoring

The `^MONLBL` utility provides line-by-line execution profiling, showing exactly how many times each line executed and how long each line took. This is invaluable for identifying hot spots within a routine.

```objectscript
// Start line-by-line monitoring for a specific routine
Do Start^%MONLBL("MyApp.MyClass.1")

// Execute the code you want to profile
Do ##class(MyApp.MyClass).MyMethod()

// Stop monitoring
Do Stop^%MONLBL

// Display results - shows each line with execution count and time
Do Report^%MONLBL
```

The report output shows columns for:

- **Line**: The source code line
- **Count**: Number of times the line executed
- **Total Time**: Cumulative time spent on the line
- **Average Time**: Average time per execution

#### Management Portal System Operation Pages

The Management Portal provides several key pages under **System Operation**:

- **System Dashboard**: Real-time overview of CPU, memory, disk, and cache utilization
- **Processes**: List of all active processes with CPU time, state, namespace, and current routine
- **Locks**: Current lock table showing all held locks and any lock conflicts
- **Task Manager**: Scheduled and running tasks with execution history
- **System Usage**: Detailed resource consumption breakdown

Navigate to: **System Operation &gt; System Dashboard** for the main overview. From the **Processes** page, you can drill into individual processes to see their call stack, variables, and resource usage.

#### Reading cache efficiency and I/O together

**Global References/sec** counts logical global activity; it is not the physical disk-read rate. **Routine Commands/sec** describes code execution activity. Neither rate alone proves that storage is the bottleneck.

**Cache Efficiency** is a ratio: global references divided by the combined physical block reads **and writes**, using counters from the same observation interval. It is not a cache-hit percentage. A larger ratio means more logical activity per physical block I/O; interpretation depends on the workload and its normal baseline.

For Q14, 2,450,000 global references/sec divided by a cache efficiency of 150 implies approximately 16,333 physical block I/O operations/sec, combining reads and writes. This is a reason to investigate I/O alongside latency, read/write rates, cache size and workload changes. It does not prove that every I/O operation was a read, nor that 150 is universally unhealthy. The question's best diagnostic clue is C; a diagnosis needs more measurements.

Do not confuse database buffer cache efficiency with the SQL query-plan cache: an absent SQL plan can require compilation, whereas a database buffer miss can require reading a data block. Their causes and remedies differ.

### Documentation References

- [Monitoring Performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_dashboard)
- [SQL Performance Analysis Tools](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQLOPT)
- [$ZH Special Variable](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzh)
- [Line-by-Line Monitor ^%MONLBL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl)
- [System Monitor](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_healthmon)

## 2. Interprets class compilation errors

### Key Points

- **MPP errors**: Macro Pre-Processor errors occur during the first phase of compilation before ObjectScript parsing
- **"Referenced macro not defined"**: Missing or misspelled macro name, or missing #Include statement
- **"Invalid character"**: Illegal character in source code, often from copy-paste from external editors
- **Dependency compilation order**: Classes that reference other classes must be compiled after their dependencies
- **#Include issues**: Include files (.inc) must exist and be accessible; case-sensitive on some platforms
- **Compilation flags**: `c` compiles, `k` keeps generated source, and `r` includes dependency predecessors

### Detailed Notes

#### Overview

Class compilation in InterSystems IRIS involves multiple phases: macro pre-processing, syntax analysis, code generation, and final compilation of the generated intermediate routines. Errors can occur at any phase, and understanding which phase produced an error is critical to diagnosing the issue.

#### Common MPP (Macro Pre-Processor) Errors

MPP errors occur before the ObjectScript code is even parsed. They relate to macros, #Include directives, and preprocessor instructions.

**"Referenced macro not defined"** - This error occurs when code uses a macro (`$$$MacroName`) that the compiler cannot find:

```objectscript
// ERROR: Missing #Include
Class MyApp.Example Extends %Persistent
{
    Method Save() As %Status
    {
        Set sc = ..%Save()
        // ERROR: $$$ISERR is defined in %occStatus.inc
        // but we forgot to include it
        If $$$ISERR(sc) {
            Write "Error!", !
        }
    }
}
```

**Fix**: Add the appropriate #Include directive at the top of the class:

```objectscript
Include %occStatus

Class MyApp.Example Extends %Persistent
{
    Method Save() As %Status
    {
        Set sc = ..%Save()
        If $$$ISERR(sc) {
            Write "Error!", !
        }
    }
}
```

For multiple include files:

```objectscript
Include (%occStatus, %occErrors, MyApp.Macros)

Class MyApp.Example Extends %Persistent
{
    // Can now use macros from all three include files
}
```

#### Invalid Character Errors

These typically arise from invisible Unicode characters introduced by copy-paste from web pages, word processors, or external editors:

```objectscript
// ERROR: "Invalid character" - smart quotes instead of regular quotes
Set name = "John"    // Uses Unicode curly quotes (U+201C, U+201D)

// FIX: Use standard ASCII quotes
Set name = "John"    // Uses standard double quotes (U+0022)
```

Common culprits:

- Smart/curly quotes (" " instead of ")
- En-dash or em-dash (-- or --- instead of -)
- Non-breaking spaces (U+00A0 instead of regular space)
- Zero-width characters

#### Dependency Compilation Order

When classes reference each other, compilation order matters. If Class A extends Class B, then Class B must be compiled first.

```objectscript
// Class B must be compiled BEFORE Class A
Class MyApp.Base Extends %Persistent
{
    Property Name As %String;
}

Class MyApp.Child Extends MyApp.Base
{
    Property Age As %Integer;
}
```

Compiling with dependency predecessors:

```objectscript
// Compile a single class and its dependency predecessors
Do $SYSTEM.OBJ.Compile("MyApp.Child", "ckr")

// Compile an entire package (handles dependencies automatically)
Do $SYSTEM.OBJ.CompilePackage("MyApp", "ck")

// Compile all classes in namespace
Do $SYSTEM.OBJ.CompileAll("ck")
```

Compilation flag reference:

- **c**: Compile
- **k**: Keep generated source (useful for debugging)
- **r**: Recursively compile dependency predecessors before the requested classes
- **d**: Display compilation output
- **b**: Include subclasses
- **u**: Update only (skip unchanged classes)

#### Recursive predecessor compilation (Q11)

A **predecessor** is a class that must be compiled before another class, such as a superclass. If `MyApp.Child` extends `MyApp.Base`, and Base extends `MyApp.Root`, the prerequisite chain is Root, then Base, then Child. The `r` flag expands compilation to dependency predecessors recursively, including indirect prerequisites. It does not mean running a recursive application method.

For a class list passed to `$SYSTEM.OBJ.CompileList(classList,"ckr")`, `c` requests compilation, `k` preserves generated source for inspection, and `r` requests those predecessors. `ck` by itself does not request that recursive expansion. Dependencies must already be available in the namespace; the flag cannot invent missing source or repair a circular dependency.

Do not confuse `r` with `b`, which includes subclasses, or `d`, which controls display. Alphabetical order is unrelated to inheritance. Manually ordering a small known chain can work, but Q11 asks for automatic recursive dependency handling; its intended answer is B. Use `$SYSTEM.OBJ.ShowFlags()` to inspect the installed version's flag meanings.

#### Include position versus a missing macro (Q2)

The class-level directive `Include AppMacros` belongs before `Class App.Processor`. Parentheses group multiple include names; a single include does not require them. Moving this directive inside the class braces is not the fix in Q2. The supplied include lacks `LogError`, so B is the answer and D is incorrect. Define the exact macro name or call an existing one. See [Defining Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes).

#### Diagnosing Compilation Errors in Practice

```objectscript
// Capture compilation status programmatically
Set sc = $SYSTEM.OBJ.Compile("MyApp.Problem", "ck")
If $$$ISERR(sc) {
    // Display the full error text
    Do $SYSTEM.Status.DisplayError(sc)
}

// View errors in the Management Portal:
// System Explorer > Classes > select class > Compile
// Errors appear in the Output pane
```

Common compilation error patterns and their causes:

| Error Message | Likely Cause |
| --- | --- |
| "Referenced macro not defined" | Missing #Include or typo in macro name |
| "Invalid character" | Non-ASCII characters from copy-paste |
| "Class 'X' does not exist" | Dependency not compiled or typo in class name |
| "Method 'X' does not exist in class 'Y'" | Wrong method name or class not recompiled |
| "Property 'X' does not exist" | Typo in property name or referencing wrong class |
| "Datatype class 'X' does not exist" | Missing or misspelled datatype class |

### Documentation References

- [Compiling Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classdef_modifying)
- [Using Macros and Include Files](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_macros)
- [#Include Directive](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_mppinclude)
- [$SYSTEM.OBJ Class](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_dsystem_obj)

## 3. Native REST monitoring, Prometheus and Grafana

### Key Points

- IRIS exposes standard instance metrics through its native `/api/monitor` service.
- Prometheus scrapes and stores time series; Grafana queries Prometheus to display them.
- Counters accumulate activity; gauges represent values that can rise or fall.
- Continuous monitoring identifies trends; profiling attributes work to selected code.
- Authentication and application/database authorization are separate configuration concerns.

### Detailed Notes

#### Follow the metric from producer to dashboard

IRIS provides `GET /api/monitor/metrics` with OpenMetrics-compatible text and `GET /api/monitor/alerts` with JSON alerts since the preceding call. Standard metrics need no custom REST service. Current documentation also lists `/api/monitor/interop`; its availability and production settings depend on release. Confirm endpoints in the installed version's guide rather than assuming every release has the current list. Metric names, labels and availability vary too.

![IRIS exposes metrics, Prometheus scrapes and stores them, Grafana queries and visualizes them](worked-monitoring-pipeline.png)

The arrows show metric data flow. HTTP requests run in the opposite direction: Prometheus requests IRIS metrics; Grafana sends PromQL queries to Prometheus. Grafana's data source URL is the Prometheus server, for example `http://prometheus:9090`, rather than the IRIS scrape URL. In containers, `localhost` refers to the current container.

```bash
# Local lab only, when this endpoint permits unauthenticated access:
curl http://localhost:52773/api/monitor/metrics

# With the site's configured HTTP authentication, over TLS:
# curl prompts for the password; replace the example host and username.
curl --fail --user monitor-reader https://iris.example.org/api/monitor/metrics
```

Host, web-server port, TLS, gateway routing and authentication depend on the environment. Port 52773 is an example, not a universal production listener. Inspect the response status and body; a login page is not a successful metrics scrape.

```yaml
scrape_configs:
  - job_name: 'iris'
    scrape_interval: 15s
    metrics_path: '/api/monitor/metrics'
    static_configs:
      - targets: ['iris:52773']
```

This lab configuration requires that Prometheus can resolve `iris` and reach the indicated port. For an authenticated deployment set `scheme: https`, the correct target, `basic_auth` with `username` and `password_file`, and trusted TLS settings as required by the site. Keep credentials outside the repository. Validate the configuration with `promtool check config prometheus.yml`; then inspect the target and `up{job="iris"}`. An `up` value of 1 confirms a successful scrape, not that every database or application is healthy.

#### Read values before deciding how to graph them

Metrics describe system health, database space/activity, process activity and performance. They are aggregated measurements, not a line-by-line trace of every process. Read available names, labels and type information from the response and the release's metric list. Where present, `# HELP`, `# TYPE` and `# UNIT` lines describe the samples.

| Metric model | Example in an application | Interpretation |
| --- | --- | --- |
| Counter | Completed imports | Accumulates until reset; graph its rate for throughput |
| Gauge | Imports waiting now | May increase or decrease; graph its current value |

For example, a counter rising from 120 to 180 across 15 seconds suggests 4 completions per second during that interval if there was no reset. A queue gauge moving from 12 to 7 reports five fewer waiting items; that alone does not prove five completions because arrivals and cancellations also affect the queue. Prometheus `rate()` handles counter resets over a range; do not treat queue depth as a cumulative counter.

#### Secure the web application and custom metric access

In Management Portal, inspect **System Administration > Security > Applications > Web Applications > /api/monitor**: enabled state, dispatch configuration, allowed authentication methods, required application resource and Application Roles. The guide describes an enabled, unauthenticated default; inspect the actual installation. Use a dedicated authenticated scraper identity over TLS and grant only the resource permissions required by that deployment. There is no universal instruction to give the scraper `%All`.

Authenticate the caller, then check whether its effective roles satisfy application/resource checks. Separately, application roles must allow custom sensor code to read its source database. The official example uses `%DB_USER` for a USER database protected by `%DB_USER`; that is an example, not a requirement for every database. A database with a different protecting resource needs the corresponding permissions. Use 401/403 responses, gateway routing and server logs to distinguish access problems from sensor failures.

#### Extend the native service with an application sensor

Create a class extending `%SYS.Monitor.SAM.Abstract`, set a nonreserved `PRODUCT` prefix, and implement `GetSensors()` with numeric readings through `SetSensor()`. These callbacks should read current state quickly: avoid expensive scans or incrementing business counters merely because a scrape occurred. The workload should update its own counters.

```objectscript
Include %occStatus

Class Study.ImportMetrics Extends %SYS.Monitor.SAM.Abstract
{
Parameter PRODUCT = "study";

Method GetSensors() As %Status
{
    // The application maintains these values in its own namespace.
    DO ..SetSensor("imports_completed_total",$GET(^StudyMetrics("completed"),0))
    DO ..SetSensor("imports_waiting",$GET(^StudyMetrics("waiting"),0))
    RETURN $$$OK
}
}
```

For a disposable lab, after compiling the class in USER, seed example values there:

```objectscript
 SET ^StudyMetrics("completed")=42, ^StudyMetrics("waiting")=3
 // Registration is an administrative action in %SYS, not a scraper privilege.
 ZN "%SYS"
 SET sc=##class(SYS.Monitor.SAM.Config).AddApplicationClass("Study.ImportMetrics","USER")
 WRITE sc,!
 // Expected on success: 1. Inspect any error with $SYSTEM.Status.GetErrorText(sc).
```

After registration and database access are configured, expected sample values include `study_imports_completed_total 42` and `study_imports_waiting 3`. The counter/gauge meanings come from the application design; a name alone does not set metadata. On releases supporting `SetSensorInfo()`, declare HELP/TYPE/UNIT explicitly using its installed signature. Current guidance warns that application-class registration must be repeated after an IRIS upgrade; include that check in the upgrade procedure.

#### Choose a tool that answers the question

| Tool | Use it to answer | Scope |
| --- | --- | --- |
| Native REST metrics + Prometheus | When did activity or resource use change across instances? | Continuous monitoring and historical time series |
| Grafana | How do collected trends relate on a dashboard? | Visualization through a configured data source |
| Performance Monitor (`^PERFMON`) | Which processes, routines, globals or databases account for work? | Controlled MONITOR collection and reports |
| `^%SYS.MONLBL` | Which selected routine lines consume work/time? | Detailed profiling, with overhead |
| System Monitor | Which status or threshold condition needs attention? | Sensors and notifications |
| System metrics APIs | How can a program obtain selected measurements? | Programmatic access; storage/scheduling is separate |
| SQL statistics and query plans | Which statement or access path is costly? | SQL-specific diagnosis and tuning |
| Management Portal | What is happening with processes, locks and configuration now? | Interactive inspection and administration |

`^PERFMON` and `^%SYS.MONLBL` share MONITOR memory and cannot collect concurrently. Monitoring tells you when to investigate; profiling attributes resource use to code; troubleshooting combines those measurements with logs, errors and configuration to test a cause. A dashboard spike is evidence to investigate, not proof of a particular slow line. See [T3.5 performance and scalability](#topic=T3.5) for baselines and SQL plans.

**Try it: the dashboard is empty.** IRIS responds to the local curl command, but Prometheus runs in another container and uses `localhost:52773`. Explain the next checks before changing application code.

**Worked solution:** from the Prometheus network, resolve the IRIS service name, check the web-server route and authentication, and use `/api/monitor/metrics` as `metrics_path`. Check the scrape target and `up{job="iris"}`. Then verify Grafana points to Prometheus and selects the right time range. If scraping succeeds but imports are slow, compare trends first, then inspect SQL statistics or profile the suspected routine in a controlled environment. None of these steps requires a new REST implementation for standard IRIS metrics.

### Documentation References

- [Monitoring InterSystems IRIS via REST](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_rest)
- [Securing REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_securing)
- [Performance Monitor](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_perfmon)
- [Line-by-line monitoring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl)
- [System Monitor](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_healthmon_sysmon)
- [%SYS.Monitor.SAM.Abstract](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?CLASSNAME=%25SYS.Monitor.SAM.Abstract&LIBRARY=%25SYS)
- [Prometheus scrape configuration](https://prometheus.io/docs/prometheus/latest/configuration/configuration/)
- [Prometheus metric types](https://prometheus.io/docs/concepts/metric_types/)
- [Grafana Prometheus data source](https://grafana.com/docs/grafana/latest/datasources/prometheus/configure/)

## Exam Preparation Summary

- Know `/api/monitor/metrics` (metrics text) and `/api/monitor/alerts` (new JSON alerts). Verify additional endpoints by release.
- IRIS produces metrics; Prometheus scrapes/stores them; Grafana queries Prometheus.
- Choose monitoring for trends and profiling for code attribution; do not run PERFMON and MONLBL collection together.
- Check the web application, scraper identity and effective permissions; custom sensors also need database access.
- Design completed-work counters separately from queue-depth gauges.

### Critical Concepts to Master:

1. **$ZH timing**: Know how to bracket code with `$ZH` to measure elapsed time; understand it returns seconds with fractional precision
2. **^PERFMON**: Understand controlled MONITOR collections and reports (GloRef, GloSet, RouLine); distinguish them from periodic REST scrapes
3. **%SYS.PTools**: Know how to enable SQL statistics collection and view query plans
4. **^MONLBL**: Understand line-by-line profiling and how to interpret the output (count, total time, average time)
5. **Management Portal**: Know the key System Operation pages (Dashboard, Processes, Locks)
6. **#Include**: Understand that macros require the correct Include file and that missing includes cause MPP errors
7. **Compilation flags**: Know the common flags (c, k, d, b, u) and when to use dependency checking
8. **Compilation order**: Understand that superclasses must be compiled before subclasses

### Common Exam Scenarios:

- Identifying why `$$$ISERR` causes a compilation error (missing `Include %occStatus`)
- Choosing the right tool: $ZH for simple timing, ^MONLBL for line-level profiling, ^PERFMON for system-wide monitoring
- Reading a compilation error message and determining the root cause
- Selecting appropriate compilation flags for a given situation
- Diagnosing performance issues using Management Portal System Operation pages

### Hands-On Practice Recommendations:

- Time a loop using `$ZH` and experiment with different loop sizes to see precision
- Deliberately omit an #Include and observe the compiler error message
- Compile a subclass before its superclass to see the dependency error
- Use ^MONLBL to profile a method and identify the slowest lines
- Navigate the Management Portal System Operation pages to understand available metrics
- Copy text from a word processor into Studio/VS Code and observe invalid character errors
- Use `$SYSTEM.OBJ.Compile()` with different flag combinations and compare output

## Glossary & Cheat Sheet

### Key terms

- **Integration concepts**
  - `GET /api/monitor/metrics` — Standard and configured application metrics.
  - `GET /api/monitor/alerts` — JSON alerts since the preceding call; coordinate multiple readers.
  - `GET /api/monitor/interop` — Release-dependent interoperability usage endpoint.
  - **OpenMetrics** — A metric exposition standard; read the actual response and release-specific metadata.
  - **Scrape** — A collector request for a current set of measurements.
  - **Prometheus** — Time-series collection, storage and PromQL queries.
  - **Grafana** — Dashboards querying a configured data source such as Prometheus.
  - **Counter** — Cumulative activity that may reset; analyze its rate.
  - **Gauge** — A value that can rise or fall, such as a current queue size.
  - **Monitoring / profiling / troubleshooting** — Track trends / attribute code cost / investigate a cause.

- **Performance baseline**
  - **Comparable runs** — Repeat equivalent workloads under similar conditions.
  - **Elapsed time and counters** — Track time together with global, code and SQL activity.
- **Line and SQL tools**
  - **DO ^%SYS.MONLBL** — Opens interactive line-by-line monitoring.
  - `%Monitor.System.LineByLine` — Provides the monitoring class API.
  - `%SYS.PTools.StatsSQL` — Exposes SQL performance statistics and supersedes the older SQLStats class.
- **Class compilation**
  - **Namespace** — Determines the target classes and routines available to the compiler.
  - **Compile status** — Reports source, include and dependency failures.
  - **First failure** — Often explains later generated-code diagnostics.
- **Flags and generated routines**
  - **Compiler flags** — Control aspects of generated code and diagnostic output.
  - **Generated routine** — Maps runtime failures back to generated and source lines.
- **ObjectScript commands**
  - `DO` — Invokes a routine, label or method.
  - `FOR` — Repeats a block or command according to a loop specification.
  - `HANG` — Pauses the current process for a specified duration.
  - `IF` — Runs the following command or block when its condition is true.
  - `QUIT` — Leaves the current loop, block or invocation as determined by context.
  - `RETURN` — Returns control, optionally with a value, to the caller.
  - `SET` — Assigns a value to a variable, property or assignable expression.
  - `WRITE` — Sends formatted output to the current device.
  - `ZNAMESPACE` — Switches the current process to another namespace.
  - `SQLCODE` — Reports the result of an Embedded SQL operation.
- **System variables and macros**
  - `$HOROLOG` — Reports local date and time as day and seconds fields.
  - `$SYSTEM` — Provides shorthand access to the IRIS %SYSTEM package.
  - `$ZHOROLOG` — Reports elapsed time in seconds since IRIS startup.
  - `$ZTIMESTAMP` — Reports UTC date and time with fractional seconds.
  - `$$$ISERR` — Tests whether a status indicates an error.

### System methods and functions

- `SYS.Monitor.SAM.Config.AddApplicationClass(class,namespace)` — Register an application sensor from `%SYS`.
- `%SYS.Monitor.SAM.Abstract.GetSensors()` — Read numeric sensor values without altering business state.

- `##class(%Monitor.System.LineByLine).Start($LISTBUILD(routine))` — Starts line-by-line monitoring for the named routine.
- `##class(%Monitor.System.LineByLine).Stop()` — Stops line-by-line monitoring.
- `##class(%SQL.Statement).%ExecDirect(, sql, value)` — Prepares and executes SQL with a bound value.
- `##class(%SQL.Statement).%New()` — Creates a dynamic SQL statement object.
- `##class(%SYS.PTools.SQLStats).SetSQLStatsJob(mode)` — Controls SQL statistics collection for the current job through the legacy interface.
- `##class(App.Record).%New()` — Creates a new in-memory instance of the class.
- `$JUSTIFY(value, width, decimals)` — Right-aligns or formats a numeric value.
- `$PIECE(text, delimiter, from, to)` — Returns one or more delimited fields.
- `$RANDOM(limit)` — Returns a random integer from zero through limit minus one.
- `$SYSTEM.OBJ.Compile(className, flags)` — Compiles the specified class with the given flags.
- `$SYSTEM.OBJ.CompileAll(flags)` — Compiles the classes in the current namespace.
- `$SYSTEM.OBJ.CompileList(classList, flags)` — Compiles the supplied list of classes.
- `$SYSTEM.OBJ.CompilePackage(packageName, flags)` — Compiles classes in a package.
- `$SYSTEM.OBJ.ShowFlags()` — Displays the object compiler flags.
- `$SYSTEM.SQL.Explain(sql)` — Generates and displays an execution plan for the SQL query.
- `$SYSTEM.SQL.SetSQLStatsFlagJob(mode)` — Controls SQL statistics collection for the current job.
- `$SYSTEM.Status.DisplayError(status)` — Writes error details to the current device.
- `$SYSTEM.Status.GetErrorText(status)` — Returns status message text.
- `$SYSTEM.Status.IsError(status)` — Tests whether the status represents an error.
- `$TRANSLATE(text, from, to)` — Maps or removes individual characters.
- `obj.%Save()` — Persists the object and returns a status.
- `stmt.%Prepare(sql)` — Prepares a dynamic statement and returns a status.

Official reference: [Performance Monitor](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_perfmon).

### Visual recap

![T5.1 Glossary & Cheat Sheet — Key terms and core syntax, 1/3: Performance baseline; Line and SQL tools; Class compilation; Flags and generated routines; ObjectScript commands; System variables and macros](visual-guide-glossary-01.png)
![T5.1 Glossary & Cheat Sheet — System methods and functions, 2/3: System methods and functions](visual-guide-glossary-02.png)
![T5.1 Glossary & Cheat Sheet — System methods and functions, 3/3: System methods and functions](visual-guide-glossary-03.png)

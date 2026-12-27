[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T5.1: Uses Troubleshooting Tools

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

![IRIS exposes metrics, Prometheus scrapes and stores them, Grafana queries and visualizes them](../worked-monitoring-pipeline.png)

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

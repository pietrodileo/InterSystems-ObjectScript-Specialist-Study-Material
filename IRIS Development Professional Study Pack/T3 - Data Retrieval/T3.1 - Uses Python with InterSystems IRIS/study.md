# T3.1: Uses Python with InterSystems IRIS

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Describes Embedded Python

### Key Points
- Embedded Python runs Python and IRIS in one process and can be used alongside ObjectScript.
- Python code can call into IRIS using the Embedded Python integration and its `iris` module.
- Runtime support, package availability and deployment configuration must be checked for the target platform.

### Source Theory

**Concepts in context.** **Embedded Python** runs in an IRIS process and can work closely with ObjectScript and IRIS data or services. An external Python client instead crosses a **process boundary** and can connect through a Python **DB-API** driver or a **Native API** interface. A **Python Gateway** bridges certain IRIS integration components to an external-language process. The boundary determines where code and packages run and changes communication, deployment, security and failure behavior; a network call has different operational costs and failure modes from an in-process call.


#### 1. Identifies Embedded Python capabilities in InterSystems IRIS

#### Key Points

- **In-Process Execution**: Python runtime runs inside IRIS kernel for lowest latency
- **Language Keyword**: Write Python methods in IRIS classes using `Language = python`
- **iris Module**: Access IRIS features via `import iris` for globals, SQL, transactions, classes
- **Bidirectional Integration**: Call Python from ObjectScript and ObjectScript from Python
- **Direct Global Access**: Manipulate multidimensional storage structures with `iris.gref()`
- **SQL Stored Procedures**: Create SQL functions, procedures, and triggers in Python

#### Detailed Notes

##### Overview

Embedded Python allows the Python runtime to execute within the same process as InterSystems IRIS, providing the tightest possible integration and lowest latency of all Python options. This architecture eliminates network overhead and serialization costs associated with client-server approaches.

##### Language Integration

- **Method Declarations**: Write Python methods directly in IRIS class definitions by adding `Language = python` to ClassMethod or Method declarations
- **Bidirectional Calls**: Python methods can be called from ObjectScript and vice versa, enabling seamless polyglot development
- **Service Requirement**: The %Service_CallIn service must be enabled in the Management Portal for Embedded Python to function

##### The iris Module

The iris module serves as the gateway to IRIS functionality from Embedded Python. After importing iris, developers gain access to:

- **Transaction Processing**: `iris.tstart()`, `iris.tcommit()`
- **Global Arrays**: `iris.gref('^globalname')`
- **Class Instantiation**: `iris.cls("Package.ClassName")._New()` (works with the 2024.1 baseline)
- **SQL Execution**: `iris.sql.prepare()`

##### Data Type Handling

- **Automatic Conversions**: The module automatically handles data type conversions between Python and ObjectScript
- **Supported Types**: Lists, dictionaries, and custom objects
- **Property Access**: Embedded Python can access persistent class properties, invoke class methods, and manipulate global nodes using familiar Python syntax

##### SQL Stored Procedures

Developers can create SQL stored procedures, functions, and triggers entirely in Python, executing with in-process performance.

##### Ideal Use Cases

- **Machine Learning**: Importing libraries like numpy, pandas, scikit-learn for data analytics
- **Python Ecosystem**: Leveraging Python's rich ecosystem for specific computations
- **Migration**: Gradually migrating ObjectScript logic to Python while maintaining full integration with IRIS features

#### Documentation References

- [Using Embedded Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON)
- [Embedded Python Quick Start](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_using)
- [iris Module Reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_iris)

### Detailed Notes
Embedded Python lets an IRIS application include Python logic in server-side workflows. The Python runtime is configured for the IRIS installation, and the required service and user resource must be enabled. Python and ObjectScript can interact in the same process, reducing the network and serialization boundary found in a separate client application.

The Embedded Python `iris` module is distinct from the Python SDK module used by external client applications; similar names do not make their APIs interchangeable. Check the supported Python/runtime matrix for the target operating system and IRIS release. Do not assume that a package installed in a developer's virtual environment is available to the server runtime.

#### Embedded Python has an in-process boundary

Embedded Python runs as part of an IRIS server-side method. It can be useful when Python logic needs to participate closely in a class or stored routine, but it shares the server process’s operational and resource boundary. Python runtime compatibility, server configuration, package installation, permissions, and deployment must match the target IRIS release. The built-in Embedded Python `iris` module is not the same module as the external Python DB-API client package.

A sound use case is a method that receives a validated object ID, performs a focused Python calculation, and returns a simple result to the ObjectScript caller. Keep the data contract explicit and avoid passing a huge object graph when a few scalar fields suffice. Test the method in the server’s configured runtime, not only in a developer virtual environment. A package import that works locally may be unavailable to the IRIS process. Likewise, a local Python exception and an ObjectScript `%Status` are different error channels; define how failures are translated at the boundary. Methods such as `iris.ref` and `.value` belong to the Embedded Python integration and must not be copied as if they were DB-API calls. Short class-reference syntax is release-sensitive (the source review qualifies it for IRIS 2024.2 and later); verify the exact runtime and namespace behavior before using it. At this boundary, test `str` versus `bytes`, reference handles, and namespace context explicitly because conversions and access forms depend on the Embedded Python API and release. Do not promise lower end-to-end latency solely because execution is in process: CPU, data volume, conversion cost, and concurrency still matter.

#### Worked example — Call Embedded Python and cross the language boundary

Compile this IRIS class on an instance with supported Embedded Python prerequisites:

```objectscript
Class Demo.PythonDemo Extends %RegisteredObject
{
ClassMethod Double(value As %Integer) As %Integer [ Language = python ]
{
    return int(value) * 2
}
ClassMethod Echo(ByRef result As %String)
{
    Set result="from ObjectScript"
}
}
```

ObjectScript caller:

```objectscript
Write ##class(Demo.PythonDemo).Double(21),!
```

**Expected result:** 42. For an Embedded Python session/method, use:

```python
import iris
out = iris.ref(None)
iris.cls("Demo.PythonDemo").Echo(out)
print(out.value)
stmt = iris.sql.prepare("SELECT ID,Name FROM Demo.Person WHERE Name = ?")
for row in stmt.execute("Ada"):
    print(row)
```

**Expected result:** `from ObjectScript`, then matching rows from the lab's `Demo.Person`. `iris.cls()` works with the course's 2024.1 baseline; shorter class syntax is a newer-release option. `%New`/`%Save` appear as `_New`/`_Save` on the Python projection. Python exceptions propagate across the ObjectScript boundary as Python exceptions wrapped by IRIS; catch and translate them according to the method contract. Python `True` converts to the ObjectScript boolean value 1. For binary values passed from ObjectScript, use the documented `%SYS.Python.Bytes()` wrapper when needed rather than assuming a text string is bytes. Use `self` for instance members; stdout normally goes to the hosting Terminal/output channel. The [lab script](../../examples/container-lab/python/embedded_demo.py) also demonstrates a transaction and a global.

### Documentation References
- [Language and data conversions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_sharedata)
- [Embedded Python calls](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_calliris)
- [Introduction to Embedded Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AFL_epython)
- [Configure Embedded Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_prereqs)
- [Embedded Python module reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_reference)

## 2. Chooses a Python integration strategy

### Key Points
- Embedded Python runs inside the IRIS process; client SDKs and drivers run in an external Python process.
- DB-API, pyODBC and Native API let external Python connect to IRIS; Python Gateway lets IRIS call external Python.
- Compare process boundary, deployment, libraries, security and feature access for the use case.

### Source Theory

#### 2. Evaluates Python strategy options for specific use cases

#### Key Points

- **DB-API/pyODBC**: External SQL access for client applications and frameworks (pandas, SQLAlchemy)
- **Native API**: Client-server access to globals and non-relational data structures
- **Python Gateway (PEX)**: IRIS calls external Python code for interoperability productions
- **Embedded Python**: In-kernel execution for highest performance and tightest integration
- **Performance Trade-off**: Client-server has network latency; Embedded Python has in-process speed
- **Use Case Mapping**: Match architecture to application requirements and deployment constraints

#### Detailed Notes

##### Overview

InterSystems IRIS offers five distinct Python integration strategies, each optimized for different use cases. Understanding when to use each approach is critical for application architecture decisions.

##### DB-API Driver

- **Purpose**: PEP 249-compliant relational database access from external Python applications
- **Ideal For**: REST APIs, dashboards, web frameworks (Flask, Streamlit), and tools expecting standard database connectivity
- **Execution**: Runs outside the IRIS process, connecting over TCP/IP or shared memory
- **Best For**: External data processing and analytics workflows

##### pyODBC

- **Purpose**: Legacy systems or environments requiring ODBC connectivity
- **Note**: DB-API is now recommended for IRIS 2022.1 and later

##### Native API

- **Purpose**: Client-server access to IRIS-specific features beyond SQL
- **Features**: Direct global manipulation, class method invocation, and transaction control from external Python processes
- **Ideal For**: Applications needing hierarchical or multidimensional data access patterns that don't map cleanly to SQL tables

##### Python Gateway (PEX Framework)

- **Purpose**: Inverts control flow, allowing IRIS to initiate execution of external Python code
- **Architecture**: Supports interoperability productions where IRIS orchestrates Python business services, processes, and adapters running as separate external services
- **Essential When**: Integrating existing Python applications or when Embedded Python is unavailable

##### Embedded Python

- **Purpose**: Highest-performance option, running Python within the IRIS kernel process
- **Benefits**: Eliminates network latency, enables direct memory access to globals, allows seamless mixing of Python and ObjectScript within the same class
- **Excels At**: Data-intensive operations close to the database, importing third-party Python packages, creating SQL stored procedures, augmenting ObjectScript classes with Python methods

##### Selection Criteria

- **Execution Location**: Whether Python runs inside or outside IRIS
- **Performance Requirements**: Latency tolerance for your use case
- **Direct Global Access**: Need for direct global manipulation
- **Ecosystem Integration**: Integration with external Python ecosystems
- **Control Flow**: Whether IRIS initiates Python execution or Python initiates IRIS connections

##### Python Support Capabilities Matrix

- **SQL Stored Procedures**: Only Embedded Python
- **Augmenting IRIS Classes**: Only Embedded Python
- **External Client Applications**: Only DB-API/Native API
- **Interoperability**: Python Gateway is primary choice
- **Direct Global Manipulation**: All except DB-API/pyODBC

#### Documentation References

- [Python Development Guide - Deciding How to Use IRIS with Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GPYDEV_decide)
- [Using the Python DB-API](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BPYNAT_dbapi)
- [Using the Native SDK for Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BPYNAT)
- [Working with External Languages](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BEXTSERV)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Embedded Python Architecture**: Understand that Python runs in-process with IRIS kernel (not client-server)
2. **Language Keyword**: Know how to declare Python methods in IRIS classes with `Language = python`
3. **iris Module**: Memorize key capabilities - transactions, globals, SQL, class access
4. **Five Python Options**: DB-API, pyODBC, Native API, Python Gateway, Embedded Python
5. **Use Case Mapping**: Match each option to appropriate scenarios (client apps, interoperability, in-kernel logic)
6. **Performance Characteristics**: Embedded Python avoids a client network round trip; measure total work, conversions and contention before predicting end-to-end performance
7. **Global Access**: Know which options support direct global manipulation (not DB-API/pyODBC)
8. **Capabilities Matrix**: Memorize which options support SQL stored procedures, augmenting classes, interoperability

#### Common Exam Scenarios:

- Identifying when to use Embedded Python vs. DB-API for a given application requirement
- Recognizing Python Gateway (PEX) as the solution for IRIS-initiated external Python execution
- Understanding that SQL stored procedures in Python require Embedded Python
- Knowing that external client applications (Flask, Streamlit) use DB-API, not Embedded Python
- Selecting Native API when direct global access is needed from external Python
- Understanding that Embedded Python provides lowest latency through in-process execution
- Recognizing that augmenting existing IRIS classes with Python methods requires Embedded Python

#### Hands-On Practice Recommendations:

- Write Python methods in IRIS classes using `Language = python` keyword
- Import and use the iris module to access globals, execute SQL, and instantiate IRIS classes
- Create a SQL stored procedure in Python and call it from SQL
- Compare performance between DB-API (external) and Embedded Python (in-process) for same operation
- Use `iris.gref()` to manipulate global nodes from Embedded Python
- Build a simple external Python client using DB-API to query IRIS data
- Evaluate a use case scenario and justify the selection of appropriate Python strategy
- Enable %Service_CallIn in Management Portal to allow Embedded Python execution

#### Key Distinctions to Remember:

- **Embedded Python iris module** (in-kernel) vs. **DB-API iris module** (client-server) - different APIs, not interchangeable
- **Python calls IRIS** (DB-API, Native API) vs. **IRIS calls Python** (Python Gateway, Embedded Python)
- **SQL-only access** (DB-API, pyODBC) vs. **Full IRIS feature access** (Native API, Embedded Python)
- **External process** (DB-API, Native API, Python Gateway) vs. **Same process** (Embedded Python)
- **Shared memory option** (DB-API when client on same machine) vs. **TCP/IP required** (remote clients)

#### Quick Reference - Python Strategy Decision Tree:

1. **Need SQL stored procedures/functions/triggers?** → Embedded Python
2. **Need to augment existing IRIS classes with Python methods?** → Embedded Python
3. **External Python client application (Flask, Streamlit, analytics)?** → DB-API
4. **IRIS must call external Python code/services?** → Python Gateway (PEX)
5. **Direct global access from external Python?** → Native API
6. **Need in-process execution?** → Evaluate Embedded Python; validate performance with the actual workload
7. **Interoperability production with Python components?** → Python Gateway (PEX)
8. **Legacy IRIS versions (pre-2022.1) or existing ODBC infrastructure?** → pyODBC

#### Important Implementation Details:

- Python methods in classes must use underscore (_) instead of percent (%) in names: `iris._SYSTEM` not `iris.%SYSTEM`
- Enable %Service_CallIn service or Embedded Python will fail with IRIS_ACCESSDENIED error
- Use `iris.sql.prepare()` for parameterized SQL queries from Embedded Python
- Status codes: 1 = success; use `iris.check_status()` to validate method execution
- Global operations: `iris.gref('^globalname')` returns global reference; use the documented global-reference subscript/get/set/iteration interfaces for the installed release
- Embedded Python supports optional shorter syntax for class references (IRIS 2024.2+)
- DB-API uses `connect()` method; Embedded Python uses `import iris` (no connection needed - already in-process)

### Detailed Notes
For server-side logic closely coupled to IRIS data and ObjectScript classes, Embedded Python may fit. For an external Python service or analytics job, a client interface such as DB-API, ODBC or the Native API keeps Python outside the IRIS process. A Python Gateway can support external-language integration patterns such as production components.

Embedded execution introduces runtime/package configuration into the IRIS deployment. External clients require a connection, network security and a compatible client driver, but can use an independent Python environment. Select based on ownership, operational boundaries and required IRIS capabilities rather than assuming that the lowest-latency option is always the simplest to operate.

#### Choose Python integration by direction and data shape

| Strategy | Where code runs | Useful when | Boundary to account for |
| --- | --- | --- | --- |
| Embedded Python | inside IRIS | server-side Python methods and close class integration | runtime/package and server resource management |
| DB-API | external Python process | SQL-oriented client, analytics, or framework | network, SQL privileges, connection pooling |
| pyODBC | external ODBC client | an existing ODBC toolchain requires it | driver/DSN/TLS configuration |
| Native SDK | external Python process | client needs IRIS-specific object/global APIs | SDK version and network/security setup |
| Python Gateway / PEX | external Python service called by IRIS | interoperability production delegates to Python | service lifecycle, message/error contract |

If Python initiates ordinary relational queries, DB-API is often the simplest start. If IRIS must orchestrate a Python service, a gateway or supported production component matches that direction. If code must become a method on an IRIS class, consider Embedded Python. These choices do not have interchangeable APIs: `iris.ref`, `.value`, `iris.gref()`, SQL cursors, and object calls belong to specific runtimes/SDKs and release versions. Verify each call in the matching official reference. Compare deployment, authentication, failure handling, package support, and data volume before comparing speed.

#### Worked example — Query from an external Python SQL client

This example uses the **InterSystems Python DB-API** driver whose documented entry point is `iris.connect()`. Install the compatible vendor driver in a separate external virtual environment; a similarly named third-party `iris` package is not sufficient. For a local-only lab with `Demo.Person` compiled:

```python
import os
import iris

conn = iris.connect(
    "localhost:1972/USER", os.environ["IRIS_USER"], os.environ["IRIS_PASSWORD"]
)
cur = conn.cursor()
try:
    cur.execute("SELECT ID,Name FROM Demo.Person WHERE Name = ?", ("Ada",))
    row = cur.fetchone()
    while row is not None:
        print(row[:])
        row = cur.fetchone()
finally:
    cur.close()
    conn.close()
```

**Expected result:** matching rows are printed and both resources are closed. The [complete lab script](../../examples/container-lab/python/dbapi_demo.py) adds optional inserts with explicit commit/rollback. This snippet is scoped to the loopback lab; remote connections need the driver's documented TLS and server-validation configuration. DB-API cursors do not provide `iris.gref()` or `iris.ref()` from Embedded Python. Native SDK clients expose IRIS-specific global/object APIs; pyODBC uses an ODBC driver/DSN. For IRIS calling external Python, use the supported external-server/Python Gateway path; PEX supplies supported production-component extension interfaces. Embedded Python runtime/packages belong to the IRIS server, whereas an external client's packages belong to its own environment. If Embedded Python initialization is rejected, check prerequisites and `%Service_CallIn` permissions rather than installing random packages.

### Documentation References
- [Python SQL client orientation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GPYDEV_intro_sql)
- [Deciding how to use InterSystems IRIS with Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GPYDEV_processes)
- [Python DB-API](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BPYDBAPI)
- [InterSystems IRIS Native SDK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=PAGE_python_native)


![T3.1 — sections 1–2: Describes Embedded Python; Chooses a Python integration strategy](visual-guide.png)

## Glossary & Cheat Sheet

- **Embedded Python** — Python runtime integrated into an IRIS process.
- **DB-API** — Python database driver interface used by an external Python client.
- **Native API** — client interface that exposes IRIS capabilities to external applications.
- **Python Gateway** — bridge for integrating external-language processes with IRIS.
- **Process boundary** — separation that affects communication, deployment, security and failure behavior.

### Visual recap

![T3.1 Glossary & Cheat Sheet | Embedded Python; DB-API; Native API; Python Gateway; Process boundary](visual-guide-glossary-01.png)

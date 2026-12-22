# T3.1: Uses Python with InterSystems IRIS

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Describes Embedded Python

### Key Points
- Embedded Python runs Python and IRIS in one process and can be used alongside ObjectScript.
- Python code can call into IRIS using the Embedded Python integration and its `iris` module.
- Runtime support, package availability and deployment configuration must be checked for the target platform.

### Detailed Notes
Embedded Python lets an IRIS application include Python logic in server-side workflows. The Python runtime is configured for the IRIS installation, and the required service and user resource must be enabled. Python and ObjectScript can interact in the same process, reducing the network and serialization boundary found in a separate client application.

The Embedded Python `iris` module is distinct from the Python SDK module used by external client applications; similar names do not make their APIs interchangeable. Check the supported Python/runtime matrix for the target operating system and IRIS release. Do not assume that a package installed in a developer's virtual environment is available to the server runtime.

### Documentation References
- [Introduction to Embedded Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AFL_epython)
- [Configure Embedded Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_prereqs)
- [Embedded Python module reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_reference)

## 2. Chooses a Python integration strategy

### Key Points
- Embedded Python runs inside the IRIS process; client SDKs and drivers run in an external Python process.
- DB-API, pyODBC and Native API let external Python connect to IRIS; Python Gateway lets IRIS call external Python.
- Compare process boundary, deployment, libraries, security and feature access for the use case.

### Detailed Notes
For server-side logic closely coupled to IRIS data and ObjectScript classes, Embedded Python may fit. For an external Python service or analytics job, a client interface such as DB-API, ODBC or the Native API keeps Python outside the IRIS process. A Python Gateway can support external-language integration patterns such as production components.

Embedded execution introduces runtime/package configuration into the IRIS deployment. External clients require a connection, network security and a compatible client driver, but can use an independent Python environment. Select based on ownership, operational boundaries and required IRIS capabilities rather than assuming that the lowest-latency option is always the simplest to operate.

### Documentation References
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

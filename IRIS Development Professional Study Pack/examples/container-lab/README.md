# Small IRIS development lab

This lab connects the Study examples in T1.2, T2.1, T2.2, T3.1 and T3.3. It packages three demo classes, applies a partial CPF at startup, and uses durable `%SYS` storage. It is for an isolated development machine with synthetic data. The ObjectScript snippets elsewhere in Study state when they need extra classes, mappings or security configuration.

## Files and responsibilities

| File | Purpose |
| --- | --- |
| [Dockerfile](Dockerfile) | Derive an image from a supported pinned IRIS image and compile the demo sources. |
| [build.sh](build.sh) | Start the build instance, load/compile source, gate on an explicit success marker, stop the instance. |
| [compose.yaml](compose.yaml) | Start one local service with loopback ports and a named durable volume. |
| [merge.cpf](merge.cpf) | Set a small global-buffer/shared-heap teaching configuration using CPF syntax. |
| [Demo.Person](src/Demo/Person.cls) | Persistent `Name` property and a lookup index; projects to SQL table Demo.Person. |
| [Demo.PythonDemo](src/Demo/PythonDemo.cls) | Python method and ObjectScript ByRef method for the language-boundary lesson. |
| [Demo.Tasks](src/Demo/Tasks.cls) | Short JOB worker with a shared status key; not a durable queue. |
| [embedded_demo.py](python/embedded_demo.py) | In-process object/SQL/global access and an owned transaction. |
| [dbapi_demo.py](python/dbapi_demo.py) | External SQL client with binding, explicit insert commit/rollback and cleanup. |

## Prerequisites

Use Docker with Compose v2 and a supported official IRIS Linux image matching the host architecture, with Embedded Python available. Obtain the concrete repository/tag or digest from the [InterSystems Container Registry](https://containers.intersystems.com/). Supply it as `IRIS_IMAGE`; this lab deliberately has no floating `latest` default. Standard vendor Linux images use the `IRIS` instance and `irisowner` account assumed by the build. Confirm compatibility if your image customizes them.

Plan enough container memory for the 256-MB 8-KB global buffer cache, 64-MB shared heap, process memory and runtime overhead; these are teaching values. Arrange the image's documented license and initial credential setup. A Community image has different licensing/startup constraints from a licensed image. Keep passwords/license keys outside Git and the build context. `.env`, `secrets/` and `*.key` are excluded; provide secrets using the image's documented supported startup mechanism, such as a protected password file where supported. No account password is embedded in the lab.

Port 1972 is the superserver connection. Port 52773 is a development web-server example: use the image/release's configured Web Gateway/web-server path for Portal or VS Code; newer releases may need a separate web server. The lab does not configure a public gateway, HTTPS or a REST application. Remote clients require their documented TLS/trust setup and suitable identities/SQL grants.

## Build and connect

From this directory, set the exact approved image value in your shell (substitute a real tag/digest before running):

```sh
export IRIS_IMAGE='your-approved-iris-repository:concrete-tag'
docker compose config
docker compose up --build -d
docker compose logs iris
docker compose exec iris iris session IRIS -U USER
```

A successful build contains the compiled demo classes; a failed import/compile prevents the success marker and fails the image build. A successful build alone does not prove runtime health. Wait for IRIS readiness in the logs and check the effective memory settings/CPF in the running instance. `ISC_CPF_MERGE_FILE` points to the read-only mounted merge input; `ISC_DATA_DIRECTORY` points at the named volume's durable `%SYS` location. This is not an `[Actions]` mapping example and creates no extra application database outside that volume.

At the IRIS Terminal:

```objectscript
Write ##class(Demo.PythonDemo).Double(21),!
Set p=##class(Demo.Person).%New(),p.Name="Ada"
Set sc=p.%Save()
If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) }
Else { Write "Saved ID: ",p.%Id(),! }
```

Expect 42 and a saved ID. Save that ID for the persistence check. Use only a fresh lab namespace for the alternative `Demo.Person` definitions in Study: changing the persistent model in an existing populated namespace is a schema change, not a harmless copy/paste step.

## Run the two Python modes

For Embedded Python, copy the file to the running container:

```sh
docker compose cp python/embedded_demo.py iris:/tmp/embedded_demo.py
docker compose exec iris iris session IRIS -U USER
```

At the Terminal, enter the Embedded Python shell:

```objectscript
Do ##class(%SYS.Python).Shell()
```

Then, at the Python prompt:

```python
import runpy
runpy.run_path('/tmp/embedded_demo.py', run_name='__main__')
```

Expect `from ObjectScript`, 42, matching Ada rows, a created ID and `embedded`. This script assumes no caller-owned active transaction and creates one additional Ada row each run. Its `iris` is the server's Embedded Python module. Ensure the server Python runtime/packages and `%Service_CallIn` privileges meet the release requirements.

For **external** Python, create a separate environment and install the compatible InterSystems Python DB-API distribution from its official delivery source; confirm it exposes the documented `iris.connect()` API. Do not install an unrelated package just because its import name is `iris`. Deliver `IRIS_USER` and `IRIS_PASSWORD` using your protected local environment/credential process; the account needs connection access and SELECT on Demo.Person (plus INSERT only for `--insert`). Then:

```sh
python python/dbapi_demo.py
python python/dbapi_demo.py --insert
```

The first command only queries Ada rows. `--insert` adds a new Ada row and explicitly commits; insert failures explicitly roll back. Each run closes the cursor/connection. It does not use Embedded Python's globals or ByRef APIs. The default connection is only to the loopback lab; configure the vendor driver's TLS and certificate validation before adapting to a remote server.

## Verify persistence and understand refresh behavior

Exit the Terminal, then use:

```sh
docker compose down
docker compose up -d
```

Reconnect and reopen the saved Demo.Person ID. Expect the row to remain because `down` preserves the named volume. `ISC_DATA_DIRECTORY` is more than mounting an arbitrary source directory: it enables the supported durable `%SYS` layout. Any additional database directories must also have explicit durable storage.

An existing durable volume can retain code/configuration from its previous instance; rebuilding an image is not, by itself, a code-upgrade procedure for that volume. For subsequent app versions, follow the vendor's durable `%SYS` upgrade guidance and an explicit application import/migration plan. Use a fresh, separate Compose project/volume for a clean build comparison, and preserve the original volume until its data is no longer needed. Removing a named volume destroys its lab data; the normal stop/restart commands above do not remove it. A volume also does not replace backups or a restore drill.

## Validation status and sources

Authored/reviewed 27 December 2026. Python syntax, shell syntax and Compose structure are statically checked; no working IRIS/Docker runtime was available to execute this image build or the IRIS APIs during authoring. Treat expected results as lab acceptance criteria to verify in the selected image, not as a recorded runtime execution report.

Use [IRIS containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK), [merge deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy), [CPF format](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RACS_cpf), [Embedded Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_calliris) and [external Python SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GPYDEV_intro_sql) for the exact target-release interface and prerequisites.

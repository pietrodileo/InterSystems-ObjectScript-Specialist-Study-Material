# T3.1 Review scenarios

## Review investigations

### Panel 1 — A local module is missing on the server

**Example or flow:** Import succeeds in a developer virtual environment but fails from an Embedded Python method on IRIS.

**Reasoning:** Verify server runtime compatibility, package installation and Embedded Python configuration.

Related question analyses: [Q4]

### Panel 2 — Two iris modules have similar names

**Example or flow:** An external Python SDK example is copied into Embedded Python without checking which module it imports.

**Reasoning:** Identify whether Python runs inside or outside IRIS; the two module APIs are distinct.

Related question analyses: [Q3]

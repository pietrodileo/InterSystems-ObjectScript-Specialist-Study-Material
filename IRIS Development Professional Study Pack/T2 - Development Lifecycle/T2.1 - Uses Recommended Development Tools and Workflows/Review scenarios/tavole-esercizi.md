# T2.1 Review scenarios

## Review investigations

### Panel 1 — The edit reached the wrong namespace

**Example or flow:** Local source is open in VS Code; the selected server connection points to a different namespace than the developer expects.

**Reasoning:** Confirm workspace type, server and namespace before compile or test operations.

Related question analyses: [Q1]

### Panel 2 — The report job vanished after its caller returned

**Example or flow:** A JOB starts a report; the process stops and the caller has no status or durable checkpoint.

**Reasoning:** Add monitored state and safe retry semantics; process creation alone is not durable queueing.

Related question analyses: [Q4]

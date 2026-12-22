# T4.2 Review scenarios

## Review investigations

### Panel 1 — The backup media contains readable data

**Example or flow:** An attacker can read database files after storage media is misplaced.

**Reasoning:** Evaluate database-at-rest encryption and key custody, then check protection for related copies.

Related question analyses: [Q1]

### Panel 2 — A caller chooses a server-side method

**Example or flow:** A REST request supplies a class and method name that the server invokes dynamically.

**Reasoning:** Replace unrestricted dispatch with a fixed mapping to approved actions and validate each argument.

Related question analyses: [Q3]

# T4.3 Review scenarios

## Review investigations

### Panel 1 — The database rolled back but the local value remains

**Example or flow:** A global update is reversed after failure; the process still has a local variable holding the attempted value.

**Reasoning:** Database rollback does not restore local process state; recompute or discard it before returning.

Related question analyses: [Q1]

### Panel 2 — A nested operation must undo only its own writes

**Example or flow:** A callee's work fails while the caller's outer transaction must remain active.

**Reasoning:** Roll back one nested level with `TROLLBACK 1`, then let the caller decide its outer transaction outcome.

Related question analyses: [Q3]

# T3.3 Review scenarios

## Review investigations

### Panel 1 — A table name comes from a request

**Example or flow:** A query binds a customer ID but concatenates the caller's table name into statement text.

**Reasoning:** Bind data values and map external identifier choices to an approved allow-list.

Related question analyses: [Q2]

### Panel 2 — The Embedded SQL caller has no business check

**Example or flow:** An authenticated user reaches a method containing Embedded SQL that updates a record.

**Reasoning:** Add application authorization and appropriate privilege checks; authentication alone is not the permission decision.

Related question analyses: [Q4]

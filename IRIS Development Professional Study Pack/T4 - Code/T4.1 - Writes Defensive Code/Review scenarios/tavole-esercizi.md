# T4.1 Review scenarios

## Review investigations

### Panel 1 — A failed operation returns a status, not an exception

**Example or flow:** A method returns an error `%Status`; caller continues and reports a saved record.

**Reasoning:** Check the returned status before depending on the operation or reporting success.

Related question analyses: [Q1]

### Panel 2 — The report retries and duplicates work

**Example or flow:** A report writes output, crashes before marking completion, then runs the same write again.

**Reasoning:** Make the operation idempotent or persist a reliable checkpoint before retrying.

Related question analyses: [Q4]

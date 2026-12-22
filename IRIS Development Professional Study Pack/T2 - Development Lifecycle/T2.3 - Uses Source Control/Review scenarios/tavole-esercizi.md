# T2.3 Review scenarios

## Review investigations

### Panel 1 — A source conflict lost one developer's change

**Example or flow:** Two branches edit the same class and one definition is imported over the other without a diff review.

**Reasoning:** Compare both edits, resolve the merge deliberately, then compile and test the resulting class.

Related question analyses: [Q3]

### Panel 2 — Source arrived but does not compile

**Example or flow:** The editor reports a completed transfer; the target namespace still has stale compiled code.

**Reasoning:** Transfer is not validation; compile and run relevant tests in the intended namespace.

Related question analyses: [Q4]

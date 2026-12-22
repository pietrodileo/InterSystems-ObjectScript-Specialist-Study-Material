# T4.4 Review scenarios

## Review investigations

### Panel 1 — A process bypasses the shared lock convention

**Example or flow:** Process A uses a named application lock; process B writes the same global without using it.

**Reasoning:** Define and apply a shared locking convention across every competing code path.

Related question analyses: [Q1]

### Panel 2 — Many SQL row locks become a broader lock

**Example or flow:** One transaction changes many rows and reaches its configured lock escalation threshold.

**Reasoning:** A broader table lock can lower lock-table pressure while increasing contention for unrelated row operations.

Related question analyses: [Q3]

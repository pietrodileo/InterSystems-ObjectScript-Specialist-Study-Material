# T1.1 Review scenarios

## Review investigations

### Panel 1 — A mapping points to empty storage

**Example or flow:** Namespace mapping changes → future global resolution changes; existing nodes remain in their current database.

**Reasoning:** Separate configuration from migration, then verify both the new destination and the data move.

Related question analyses: [Q1]

### Panel 2 — A mirrored database has missing attachments

**Example or flow:** IRIS database is mirrored; attachment is stored on an external filesystem.

**Reasoning:** The database mirror does not replicate external bytes; add a separate file recovery path and retain backups.

Related question analyses: [Q2]

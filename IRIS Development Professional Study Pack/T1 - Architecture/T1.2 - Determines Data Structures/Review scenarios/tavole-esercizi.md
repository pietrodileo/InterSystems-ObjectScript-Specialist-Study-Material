# T1.2 Review scenarios

## Review investigations

### Panel 1 — The embedded value needs its own lifecycle

**Example or flow:** Order has a reusable address value; the address has no independent identity or direct persistence requirement.

**Reasoning:** An embedded serial-class value is a closer model than creating an unnecessary persistent row.

Related question analyses: [Q1]

### Panel 2 — The attachment is absent from database recovery

**Example or flow:** PDF bytes are stored in an external file stream while the business row is in an IRIS database.

**Reasoning:** Select a global binary stream when the content must be part of the IRIS database backup design.

Related question analyses: [Q3]

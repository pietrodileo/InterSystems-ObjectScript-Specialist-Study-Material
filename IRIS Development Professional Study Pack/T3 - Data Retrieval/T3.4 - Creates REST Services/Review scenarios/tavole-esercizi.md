# T3.4 Review scenarios

## Review investigations

### Panel 1 — The gateway is expected to validate business fields

**Example or flow:** IAM forwards a request; the endpoint accepts a negative quantity because no service validation exists.

**Reasoning:** Gateway policy can govern traffic, while the service validates its business request and authorization.

Related question analyses: [Q2]

### Panel 2 — Response behavior changed but the contract did not

**Example or flow:** The server returns a renamed response field while the versioned API specification still describes the old field.

**Reasoning:** Update the contract and compatibility guidance with implementation changes.

Related question analyses: [Q4]

# T1.3 Review scenarios

## Review investigations

### Panel 1 — A cube question is forced into row access

**Example or flow:** Analyst asks for measures sliced by multiple dimensions; the application proposes direct object reads for every value.

**Reasoning:** Map the analytical question to an MDX/cube model, then evaluate its freshness and build costs.

Related question analyses: [Q1]

### Panel 2 — A transfer leaves an incomplete ledger

**Example or flow:** Account balance changes; ledger insertion then reports failure.

**Reasoning:** Related database writes need one transaction so the failure path can roll back the partial operation.

Related question analyses: [Q2]

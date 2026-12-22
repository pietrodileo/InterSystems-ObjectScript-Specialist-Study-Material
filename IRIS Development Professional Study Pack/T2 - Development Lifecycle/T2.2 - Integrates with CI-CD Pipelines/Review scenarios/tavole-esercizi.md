# T2.2 Review scenarios

## Review investigations

### Panel 1 — The same image has different instance requirements

**Example or flow:** One image moves through environments; namespace and service settings vary by environment.

**Reasoning:** Apply reviewed CPF merge configuration and keep credentials in protected environment secrets.

Related question analyses: [Q1]

### Panel 2 — The release changed class, API and configuration

**Example or flow:** A persistent field is renamed, a response changes, and a CPF setting is added.

**Reasoning:** Check schema/data migration, old/new client compatibility, target permissions and recovery before promotion.

Related question analyses: [Q3]

# T3.2 Review scenarios

## Review investigations

### Panel 1 — TLS succeeds without trusted server identity

**Example or flow:** A JDBC connection encrypts traffic but accepts a certificate without checking its chain or expected host.

**Reasoning:** Configure trust and identity validation in addition to enabling TLS.

Related question analyses: [Q2]

### Panel 2 — The reporting account can also administer IRIS

**Example or flow:** A report needs SELECT access but connects using an administrator identity.

**Reasoning:** Create a dedicated identity with only the required query permissions.

Related question analyses: [Q3]

# T4.2: Writes Secure Code

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Protects stored data with encryption

### Key Points
- Database encryption protects database blocks at rest; data-element encryption targets selected values.
- Encryption requires secure key lifecycle, startup availability, backup and recovery planning.
- Encryption does not replace authorization, transport security or safe application design.

### Detailed Notes
Block-level database encryption protects the database content written to disk. Data-element encryption lets an application encrypt selected fields at a finer granularity. These approaches can be used according to the threat model and may coexist. Their keys must remain available to authorized runtime and recovery operations.

Include key custody, rotation, backup, startup and disaster recovery in the design. Review related files such as journals, backups, audit data and external streams rather than assuming database encryption covers every copy. Access control is still needed because a running process that can decrypt data may expose it to an authorized application path.

InterSystems IRIS online backup files are not encrypted, even when their source database is encrypted. Protect the backup destination separately. A documented external filesystem backup can preserve encrypted database files when the required quiesce and recovery conditions are met.

### Documentation References
- [Encryption in InterSystems IRIS](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt)
- [Data-element encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dee)
- [Encrypted databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dbmgmt)
- [Encryption and database-related facilities](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_other)
- [Backup and restore strategies](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_backup)

## 2. Connects securely to external systems

### Key Points
- Use TLS and supported authentication for network connections to external services.
- Validate the peer certificate and protect client credentials and private keys.
- Apply timeouts, least privilege and safe handling of remote errors and data.

### Detailed Notes
When IRIS connects to a remote API, database or service, configure the client and server sides of TLS deliberately. Validate the server identity using the correct trust configuration, use an approved authentication mechanism and restrict the credentials to the required operations. Protect secrets in deployment configuration rather than embedding them in source.

Treat the remote response as untrusted input. Set useful timeouts, define retry behavior and make retries safe for operations that may have already succeeded remotely. Transport encryption protects the channel; it does not guarantee that the remote system is trustworthy or that the caller is authorized to perform a business action.

### Documentation References
- [TLS configuration](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GTLS)
- [InterSystems IRIS security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)
- [Interoperability productions](https://docs.intersystems.com/irislatest/)

## 3. Prevents SQL injection

### Key Points
- Bind user-provided values as parameters instead of concatenating them into SQL text.
- Allow-list identifiers and sort directions that cannot be bound as ordinary values.
- Apply authorization separately; injection prevention does not decide which data a user may access.

### Detailed Notes
SQL injection occurs when untrusted input changes the structure or meaning of a statement. Use prepared statements and bound values in Dynamic SQL and external client APIs. In Embedded SQL, use host variables following the documented syntax. Validate and allow-list choices such as a column name or sort direction because they are SQL structure rather than ordinary data values.

Escaping input manually is fragile and depends on context. Keep the database identity least-privileged so a defect has less reach. Test inputs containing quotes, separators and unexpected types, and verify that the application returns a controlled validation error.

### Documentation References
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)
- [Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [SQL privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_sql)

## 4. Prevents remote code execution

### Key Points
- Never evaluate or execute code, commands or class names derived directly from untrusted input.
- Map external choices to fixed, reviewed operations and validate all arguments.
- Keep runtime identities and host-level permissions constrained.

### Detailed Notes
Remote code execution can occur when a remote request reaches an interpreter, command runner or dynamic dispatch path that treats input as executable instructions. Avoid passing request content to evaluation, shell execution or unrestricted dynamic class/method selection. Prefer a fixed mapping from an external action name to known operations and validate each argument against a specific schema.

Review file paths, template expansion, deserialization hooks and extension mechanisms as possible execution boundaries. Separate authentication from the question of which actions may run, and run services with the minimum OS and IRIS privileges. Logging an unsafe operation does not make it safe.

### Documentation References
- [InterSystems security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)
- [REST service security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_security)
- [ObjectScript dynamic execution reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS)

## 5. Applies the IRIS security model

### Key Points
- Users and authentication identify an actor; roles grant permissions to resources.
- Grant the minimum required privileges to each human and service identity.
- Review namespace, database, SQL, REST and development resources as separate boundaries.

### Detailed Notes
InterSystems IRIS security uses users, roles and resources to control access to system operations and application assets. Assign permissions through roles that reflect job responsibilities. A service identity should have only the resources, namespaces and SQL privileges needed for its work, and development tools should not receive production-level access by default.

Review the effective permissions rather than relying on a role name that merely sounds appropriate. Separate authentication, SQL authorization, object or application checks and operating-system access. Audit changes to security configuration and remove unused accounts, credentials and grants.

### Documentation References
- [Security overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)
- [Users, roles and resources](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_roles)
- [SQL privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_sql)


![T4.2 — sections 1–2: Protects stored data with encryption; Connects securely to external systems](visual-guide-01.png)

![T4.2 — sections 3–5: Prevents SQL injection; Prevents remote code execution; Applies the IRIS security model](visual-guide-02.png)

## Glossary & Cheat Sheet

- **Database encryption** — block-level protection for database files at rest.
- **Data-element encryption** — application-level protection for selected data values.
- **TLS** — encryption and peer authentication support for network transport.
- **SQL injection** — untrusted input changes the structure of a SQL statement.
- **Remote code execution** — untrusted request causes code or commands to run remotely.
- **Resource** — protected IRIS capability or asset in the security model.

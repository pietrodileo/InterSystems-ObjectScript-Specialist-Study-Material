# T4.2: Writes Secure Code

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Protects stored data with encryption

### Key Points
- Database encryption protects database blocks at rest; data-element encryption targets selected values.
- Encryption requires secure key lifecycle, startup availability, backup and recovery planning.
- Encryption does not replace authorization, transport security or safe application design.

### Source Theory

**Concepts in context.** **Database encryption** protects database blocks at rest, while **data-element encryption** protects selected values at the application level; their scope and key-handling needs differ. **TLS** protects network transport and supports peer authentication when certificate validation is configured. **SQL injection** occurs when untrusted input changes the structure or meaning of a SQL statement; bind values separately and restrict dynamic identifiers with an allow-list. **Remote code execution** happens when remote input reaches a path that runs code or commands. In the IRIS security model, a **resource** is a protected capability or asset; grant access through roles and identities with only the required permissions.


#### 1. Implements database and data element encryption

#### Key Points

- **Database encryption**: Entire database encrypted at rest using AES in CBC mode with transparent application access
- **Data-element encryption**: Encrypt specific sensitive properties (SSN, credit cards, PHI) using %SYSTEM.Encryption methods
- **Key management**: Keys created externally or via Management Portal, then loaded and activated in IRIS
- **Key storage options**: KMIP (remote key servers) or local key files with AES key wrap algorithm
- **Performance considerations**: Hardware acceleration (AES-NI on Intel, AES VMX on POWER8) for minimal overhead

#### Detailed Notes

##### Overview

InterSystems IRIS provides two levels of encryption: database-level (encrypting entire IRIS.DAT files) and data-element level (encrypting specific properties programmatically).

##### Database Encryption

Uses AES (Advanced Encryption Standard) in CBC (Cipher Block Chaining) mode. Keys are created through the Management Portal's "Create New Encryption Key File" page, specifying key length (128, 192, or 256-bit), file location, and administrator credentials. The key is stored in an encrypted key file. Keys must be activated before use via the "Database Encryption" page. When creating a new database, set "Encrypt database" to "Yes" and select the activated key. Encryption is transparent to applications.

##### Data-Element Encryption

For granular control, use the **%SYSTEM.Encryption** class methods:

- `$SYSTEM.Encryption.AESCBCManagedKeyEncrypt(plaintext, keyID)` - encrypts data, embedding the key ID in ciphertext
- `$SYSTEM.Encryption.AESCBCManagedKeyDecrypt(ciphertext)` - decrypts data (key ID extracted automatically from ciphertext)
- `$SYSTEM.Encryption.AESCBCManagedKeyEncryptStream(stream, keyID)` - for large data streams
- `$SYSTEM.Encryption.AESCBCManagedKeyDecryptStream(stream)` - for decrypting streams

##### Key Management

IRIS supports up to 256 simultaneously activated keys. Key lifecycle methods:

- `$SYSTEM.Encryption.CreateEncryptionKey()` - generates new keys
- `$SYSTEM.Encryption.ActivateEncryptionKey()` - makes keys available
- `$SYSTEM.Encryption.DeactivateEncryptionKey()` - removes keys from memory
- `$SYSTEM.Encryption.ListEncryptionKeys()` - displays activated keys

Keys can be stored via **KMIP** (Key Management Interoperability Protocol) for enterprise key management, or in local key files protected with multiple layers of AES key wrap algorithm with PBKDF2-derived keys. The key ID is automatically stored with ciphertext, enabling real-time re-encryption without system downtime.

#### Documentation References

- [Data-Element Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dee)
- [Database Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_afl_databaseencryption)
- [%SYSTEM.Encryption Class](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?LIBRARY=%25SYS&CLASSNAME=%25SYSTEM.Encryption)

### Detailed Notes
Block-level database encryption protects the database content written to disk. Data-element encryption lets an application encrypt selected fields at a finer granularity. These approaches can be used according to the threat model and may coexist. Their keys must remain available to authorized runtime and recovery operations.

Include key custody, rotation, backup, startup and disaster recovery in the design. Review related files such as journals, backups, audit data and external streams rather than assuming database encryption covers every copy. Access control is still needed because a running process that can decrypt data may expose it to an authorized application path.

InterSystems IRIS online backup files are not encrypted, even when their source database is encrypted. Protect the backup destination separately. A documented external filesystem backup can preserve encrypted database files when the required quiesce and recovery conditions are met.

#### Encrypt the value and preserve key recoverability

Database encryption protects covered database blocks at rest. Data-element encryption is different: the application encrypts selected values and must manage when they are decrypted. A release-documented managed-key API such as `%SYSTEM.Encryption.AESCBCManagedKeyEncrypt(plaintext, keyID)` uses an activated IRIS-managed key; its matching decrypt operation is needed to read the value. Treat this as an API integration example, not a complete key-management policy. Check the key’s activation, access, backup, rotation, and recovery procedures against the release documentation.

| Data location | Design question |
| --- | --- |
| database blocks | is this database encrypted and are keys available at startup/restore? |
| selected field | which code may decrypt it, and how is the encrypted form stored? |
| journal/backup | are these artifacts protected in the backup and storage workflow? |
| file stream/export | what separate file or export encryption applies? |

A backup that contains encrypted database files is useful only if authorized recovery can obtain the required keys. A plain export or attached file may have a different protection path. Avoid hard-coded key material, printing plaintext in logs, or inventing a second cipher wrapper around managed APIs. Test encrypt/decrypt round-trip, denied access, rotation compatibility, and a restore in a controlled environment. Do not treat confidentiality as proof of tamper detection; follow the documented cryptographic design for any integrity requirement. Do not equate encryption with authorization: users who can run decryption code still need least-privilege access.

#### Worked example — Choose a protection layer and test recovery

For a patient database plus external PDF files, make a protection inventory: database blocks, journals, IRISAUDIT, backups, external files and encryption keys. Enable supported database/journal encryption through the administrative configuration and verify restore with the required keys on an isolated recovery host.

Data-element encryption such as the documented `$SYSTEM.Encryption.AESCBCManagedKeyEncrypt()` API protects selected values and requires managed key IDs/material and the exact supported argument contract. It is not a substitute for authorization or TLS. Store an encrypted synthetic value, confirm ordinary logs do not expose plaintext, then decrypt it only through the authorized application path and test the missing-key failure. Keep the key recovery procedure separate from the encrypted data backup. These are configuration/use checks for established encryption facilities; do not invent an application encryption algorithm or embed real keys in sample source.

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

### Source Theory

#### 2. Establishes secure connections to external systems

#### Key Points

- **TLS/SSL configurations**: Create named TLS configurations in Management Portal for encrypted connections
- **Certificate management**: Import trusted CA certificates, configure client certificates for mutual authentication
- **Web service security**: Use WS-Security standards for SOAP services with message-level encryption and signing
- **Database connections**: Configure ODBC/JDBC with SSL/TLS for encrypted client-server communication
- **TCP/IP security**: Enable TLS for custom TCP connections using %Net.SSLConfig and SSL device parameters

#### Detailed Notes

##### Overview

Secure connections to external systems are essential for protecting data in transit and ensuring trusted communication. InterSystems IRIS provides comprehensive TLS/SSL support through named TLS configurations managed in the Management Portal under System Administration > Security > SSL/TLS Configurations. These configurations specify protocol versions (TLS 1.2, TLS 1.3), cipher suites, certificate files, and verification requirements.

##### HTTPS Connections

For outbound HTTPS connections, developers use the **%Net.HttpRequest** class with the SSLConfiguration property set to a named TLS configuration. The SSL server certificate is automatically verified against trusted CA certificates installed in the configuration. For mutual TLS (mTLS), where the client must also present a certificate, configure the client certificate and private key in the TLS configuration. Example: Set httpRequest.SSLConfiguration = "MyTLSConfig" before calling httpRequest.Get().

##### Web Services Security (WS-Security)

Web services security extends beyond transport-layer encryption. SOAP-based web services can implement WS-Security standards for message-level security, including XML encryption, digital signatures, username tokens, and SAML assertions. This is configured through SOAP credentials in the Management Portal and WS-Security policies attached to web service definitions. Message-level security ensures end-to-end protection even when messages traverse multiple intermediaries.

##### Database Connections (ODBC/JDBC)

Database connections via ODBC and JDBC support SSL/TLS encryption when properly configured. JDBC connection strings include sslConnection=true and sslServerName parameters. ODBC connections configure SSL through the InterSystems ODBC driver settings. SQL Gateway connections to external databases also support TLS when connecting to remote systems that require encrypted connections.

##### Custom TCP/IP Connections

For custom TCP/IP connections using ObjectScript device I/O, developers use the /TLS device parameter and configure the connection using %Net.SSLConfig. The $SYSTEM.Encryption.SSLServer() and $SYSTEM.Encryption.SSLClient() methods establish encrypted channels. Always verify certificates, use strong cipher suites (avoid deprecated ciphers like RC4 and 3DES), and prefer TLS 1.2 or higher. Never disable certificate verification in production environments.

#### Documentation References

- [SSL/TLS Configurations](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_tls)
- [HTTP Client Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_http)
- [WS-Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOAPSEC_intro)

### Detailed Notes
When IRIS connects to a remote API, database or service, configure the client and server sides of TLS deliberately. Validate the server identity using the correct trust configuration, use an approved authentication mechanism and restrict the credentials to the required operations. Protect secrets in deployment configuration rather than embedding them in source.

Treat the remote response as untrusted input. Set useful timeouts, define retry behavior and make retries safe for operations that may have already succeeded remotely. Transport encryption protects the channel; it does not guarantee that the remote system is trustworthy or that the caller is authorized to perform a business action.

#### Configure the outbound client and verify the peer

For an outbound HTTPS call using `%Net.HttpRequest`, configure the documented HTTPS/TLS settings and a named SSL/TLS configuration that trusts the intended certificate chain. The HTTP utility’s default behavior includes checking that the certificate server name matches the DNS name used for the connection; verify the exact behavior and configuration for the target release instead of disabling checks to make a connection pass. Mutual TLS adds client-certificate validation on the remote server and requires a separate identity/certificate setup.

A call has at least two outcomes: transport status and HTTP response status. Check the request method’s `%Status`, then inspect the HTTP status code and response body according to the API contract. A successful TLS handshake does not mean the business request succeeded. For production adapters, place secrets in the supported credentials mechanism and reference them through deployment configuration, never in source or logs. Test an untrusted CA, hostname mismatch, expired credential, timeout, and valid response. Keep retries bounded and idempotent for non-idempotent methods. TLS provides transport protection; it does not grant IRIS SQL privileges or prove that the external service is authorized to receive a particular patient or account record.

#### Worked example — Make an outbound HTTPS request with two error checks

ObjectScript method-body example; create the named client TLS configuration first, with a trusted CA and server-identity validation, and substitute an approved test endpoint:

```objectscript
Set req=##class(%Net.HttpRequest).%New()
Set req.Server="api.example.test",req.Https=1,req.Port=443
Set req.SSLConfiguration="DemoClientTLS"
Set sc=req.Get("/health")
If $SYSTEM.Status.IsError(sc) {
    Do $SYSTEM.Status.DisplayError(sc)
    Return 0
}
If req.HttpResponse.StatusCode'=200 {
    Write "Remote service did not report healthy",!
    Return 0
}
Return 1
```

A successful `%Status` reports request/transport processing, not application success: inspect the HTTP status and validate the response contract too. Configure timeouts suitable for the caller. Check an untrusted/wrong-server certificate rejection with the actual TLS settings. Supply API credentials through the supported protected credential facility; production adapters often refer to an explicitly configured Credentials entry. Avoid logging tokens or response bodies containing sensitive data.

### Documentation References
- [TLS configuration](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GTLS)
- [InterSystems IRIS security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)
- [Interoperability productions](https://docs.intersystems.com/irislatest/)

## 3. Prevents SQL injection

### Key Points
- Bind user-provided values as parameters instead of concatenating them into SQL text.
- Allow-list identifiers and sort directions that cannot be bound as ordinary values.
- Apply authorization separately; injection prevention does not decide which data a user may access.

### Source Theory

#### 3. Prevents SQL injection vulnerabilities

#### Key Points

- **Parameterized queries**: Always use host variables (:parameter) instead of string concatenation
- **Dynamic SQL with parameters**: Use %SQL.Statement.Prepare() with ? placeholders and Execute() with parameter arrays
- **Input validation**: Validate and sanitize all user input before use in queries
- **Avoid dynamic table/column names**: If necessary, use whitelisting and strict validation
- **Embedded SQL safety**: Host variables in embedded SQL are automatically parameterized

#### Detailed Notes

##### Overview

SQL injection is one of the most critical security vulnerabilities in database applications, occurring when untrusted user input is concatenated directly into SQL statements without proper sanitization. Attackers can inject malicious SQL code to access unauthorized data, modify database contents, or execute administrative operations. InterSystems IRIS provides robust protection mechanisms when developers follow secure coding practices.

##### Embedded SQL with Host Variables

The primary defense against SQL injection is parameterized queries using host variables. In embedded SQL, host variables are prefixed with colons and automatically handled as parameters: &sql(SELECT Name FROM Person WHERE ID = :id). The IRIS SQL compiler treats :id as a parameter placeholder, ensuring the value is properly escaped and cannot alter the query structure. **Never concatenate user input**: WRONG: &sql(SELECT * FROM Person WHERE Name = '"`_userName_`"') - this is vulnerable to injection.

##### Dynamic SQL with %SQL.Statement

For dynamic SQL, use the **%SQL.Statement** class with parameter placeholders. The Prepare() method accepts SQL with ? placeholders, and Execute() receives an array of parameter values: Set stmt = ##class(%SQL.Statement).%New() | Do stmt.%Prepare("SELECT * FROM Person WHERE Name = ?") | Set result = stmt.%Execute(userName). The driver handles proper escaping and type conversion automatically. This pattern prevents injection because parameter values are never interpreted as SQL code.

##### Input Validation and Defense-in-Depth

Input validation provides defense-in-depth. Validate data types (ensure numeric IDs are actually numbers), enforce length limits, use whitelists for enumerated values, and reject suspicious characters. For string inputs used in LIKE clauses, escape wildcard characters (% and _) if they should be treated literally. Use %SYSTEM.SQL.ValidateIdentifier() to validate table and column names when dynamic SQL must use variable identifiers.

##### Critical Best Practices

1) Never build SQL queries using string concatenation with user input. 2) Always use parameterized queries with host variables or ? placeholders. 3) Validate and sanitize all user input. 4) Use whitelisting for dynamic identifiers (table/column names). 5) Apply the principle of least privilege - database accounts should have minimal necessary permissions. 6) Log and monitor for SQL injection attempts. 7) Use stored procedures when possible to encapsulate database logic and reduce attack surface.

#### Documentation References

- [Dynamic SQL Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)
- [Embedded SQL Host Variables](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_hostvars)
- [SQL Security Best Practices](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_security)

### Detailed Notes
SQL injection occurs when untrusted input changes the structure or meaning of a statement. Use prepared statements and bound values in Dynamic SQL and external client APIs. In Embedded SQL, use host variables following the documented syntax. Validate and allow-list choices such as a column name or sort direction because they are SQL structure rather than ordinary data values.

Escaping input manually is fragile and depends on context. Keep the database identity least-privileged so a defect has less reach. Test inputs containing quotes, separators and unexpected types, and verify that the application returns a controlled validation error.

#### Bind values; allow-list SQL structure

Unsafe string concatenation mixes user data with SQL syntax. A value such as `x' OR 1=1 --` can change the meaning of a concatenated statement. Use placeholders and bind the user-provided pattern and category as values. For `LIKE`, wildcard characters belong in the bound pattern, for example a trusted program can add `%` around the validated search term while still binding the completed pattern.

```objectscript
set stmt = ##class(%SQL.Statement).%New()
set sc = stmt.%Prepare("SELECT ID, Name FROM App.Product WHERE Name LIKE ? AND CategoryID = ?")
if sc '= 1 quit sc
set rs = stmt.%Execute(pattern, categoryId)
```

This illustrates value binding; the caller must also handle execution errors and result-set lifecycle using the documented API. A placeholder cannot represent a table name, column name, or `ORDER BY` direction. For those, map a small user choice to a fixed code-owned allow-list, then insert only the selected literal SQL fragment. Validate business rules and authorize the operation separately. Prepared statements prevent values from becoming SQL structure; they do not prove the user is allowed to query every row or column.

#### Worked example — Bind values and allow-list SQL structure

```objectscript
Set stmt=##class(%SQL.Statement).%New()
Set sc=stmt.%Prepare("SELECT ID,Name FROM Demo.Person WHERE Name LIKE ?")
If $SYSTEM.Status.IsError(sc) {
    Do $SYSTEM.Status.DisplayError(sc)
    Return
}
Set pattern="%"_searchTerm_"%"
Set rs=stmt.%Execute(pattern)
While rs.%Next() { Write rs.%Get("Name"),! }
If rs.%SQLCODE<0 { Write rs.%Message,! }
```

This method-body fragment needs `searchTerm` as a validated argument and the lab table. A quote in the term remains data; it does not become an SQL operator. Binding prevents SQL structure injection but does not neutralize `%`/`_` LIKE wildcards, enforce a search-size limit or authorize rows. For a user-selectable sort, map `name` to the fixed identifier `Name` and `id` to `ID`; reject other choices and bind the actual search values. Do not write `ORDER BY ?` expecting an identifier. Apply least-privilege SQL grants and record-scope authorization as separate controls.

### Documentation References
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)
- [Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [SQL privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_sql)

## 4. Prevents remote code execution

### Key Points
- Never evaluate or execute code, commands or class names derived directly from untrusted input.
- Map external choices to fixed, reviewed operations and validate all arguments.
- Keep runtime identities and host-level permissions constrained.

### Source Theory

#### 4. Prevents remote code execution vulnerabilities

#### Key Points

- **Avoid XECUTE with user input**: Never execute user-supplied strings as ObjectScript code
- **Input validation for indirection**: Strictly validate any input used with indirection (@) operator
- **Disable dynamic SQL execution**: Configure $SYSTEM.SQL.SetSQLSecurity() to restrict dynamic operations
- **Web application security**: Validate CSP inputs, use CSRF tokens, sanitize outputs to prevent XSS
- **ClassMethod execution control**: Restrict public method exposure, validate parameters, use resource-based security

#### Detailed Notes

##### Overview

Remote code execution (RCE) vulnerabilities allow attackers to execute arbitrary code on the server, potentially leading to complete system compromise. In InterSystems IRIS, RCE risks primarily arise from improper use of dynamic code execution features like XECUTE, indirection (@), and dynamic SQL. Developers must understand these risks and implement appropriate safeguards.

##### XECUTE Command Risks

The **XECUTE command** evaluates and executes a string as ObjectScript code at runtime. While powerful for legitimate metaprogramming, XECUTE is extremely dangerous when used with user-supplied input. **NEVER** do this: XECUTE userInput. An attacker could inject malicious commands like "Do $SYSTEM.Security.Users.Modify()" or "Kill ^GlobalData". If dynamic code execution is absolutely necessary, use a strict whitelist approach where user input selects from predefined safe code blocks, never directly executes user strings.

##### Indirection Operator Risks

The **indirection operator (@)** evaluates a string as a variable name, global reference, or expression. Improper use with user input can lead to unauthorized data access or code execution. Example vulnerability: Set @userInput = value. An attacker could set userInput to "^%SYS" or malicious expressions. Mitigation: validate that input matches expected patterns using regex or whitelists, use $SYSTEM.SQL.ValidateIdentifier() for identifiers, and prefer direct variable access over indirection when possible.

##### Web Application Security

Web applications face additional RCE risks. CSP pages execute server-side ObjectScript, so unsanitized query parameters or form inputs can be exploited. Always validate input types, lengths, and formats. Use %CSP.Page security methods like **%CheckCSRFToken()** to prevent cross-site request forgery. Sanitize output to prevent cross-site scripting (XSS), which can lead to session hijacking and privilege escalation. Use **$ZCVT(string, "O", "HTML")** to encode HTML special characters in outputs.

##### ClassMethod Security

ClassMethod security is critical when methods are exposed through web services, REST APIs, or SQL procedures. Apply resource-based access control using the [%Method] keyword with Resources parameter: Method SensitiveOperation() [ SqlProc, Resources = "AdminResource" ]. Validate all method parameters - don't assume callers provide safe inputs. Use type checking, range validation, and business logic constraints. Log security-relevant operations for audit trails.

##### Configuration Best Practices

1) Enable application-level security in web applications. 2) Configure SQL security to restrict dynamic SQL generation. 3) Use resource-based access control for sensitive operations. 4) Implement comprehensive input validation on all external inputs. 5) Apply output encoding to prevent injection attacks in web interfaces. 6) Enable audit logging for security events. 7) Regular security testing including penetration testing and code review focusing on dynamic code execution patterns.

#### Documentation References

- [ObjectScript Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_security)
- [CSP Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCSP_security)
- [Web Application Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_webapps)

### Detailed Notes
Remote code execution can occur when a remote request reaches an interpreter, command runner or dynamic dispatch path that treats input as executable instructions. Avoid passing request content to evaluation, shell execution or unrestricted dynamic class/method selection. Prefer a fixed mapping from an external action name to known operations and validate each argument against a specific schema.

Review file paths, template expansion, deserialization hooks and extension mechanisms as possible execution boundaries. Separate authentication from the question of which actions may run, and run services with the minimum OS and IRIS privileges. Logging an unsafe operation does not make it safe.

#### Keep request data away from executable behavior

A REST request should select from fixed application actions and pass validated values to them. Do not let a parameter name an ObjectScript command, routine body, arbitrary class, or method. A request value passed to `XECUTE` or an unsafe indirection path can become code, and dynamically dispatching to any class or method named by the caller can expose unintended behavior.

Use a small server-owned mapping such as `GET-ORDER` → `OrderService.Get`, `CANCEL-ORDER` → `OrderService.Cancel`, and reject any other action. Validate the order ID and caller authorization before invoking the chosen method. For output, encode untrusted text for the actual context: HTML text, HTML attribute, JavaScript string, URL, and SQL each need different treatment. HTML encoding is not SQL escaping, and `$ZCONVERT` is not a universal contextual encoder. Keep executable templates and commands static, limit the service identity’s privileges, and test malformed action names, extra parameters, and unauthorized records. Review both the direct endpoint and any gateway or job path that can reach the same operation.

#### Worked example — Dispatch fixed actions and encode browser output

Instead of evaluating an incoming command or class/method name, dispatch a validated action through fixed code:

```objectscript
If action="summary" {
    Set result="Summary requested"
} ElseIf action="detail" {
    Set result="Detail requested"
} Else {
    Set result="Unsupported action"
}
```

For actual operations, replace each fixed branch with an authorized known method call and reject the unsupported action through the API's error contract. Do not pass request content to `XECUTE`, `$XECUTE()` or unconstrained `$CLASSMETHOD` targets. If rendering an untrusted comment in HTML text, `Write $ZConvert(comment,"O","HTML")` illustrates HTML encoding. This is specific to the HTML text context: JSON serialization, URL encoding and JavaScript contexts have different rules. Avoid inserting untrusted text into executable/browser code and validate any allowed attributes separately.

### Documentation References
- [InterSystems security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)
- [REST service security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_security)
- [ObjectScript dynamic execution reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS)

## 5. Applies the IRIS security model

### Key Points
- Users and authentication identify an actor; roles grant permissions to resources.
- Grant the minimum required privileges to each human and service identity.
- Review namespace, database, SQL, REST and development resources as separate boundaries.

### Source Theory

#### 5. Leverages InterSystems IRIS security models effectively

#### Key Points

- **Role-based access control (RBAC)**: Assign users to roles, grant permissions to roles not users
- **Resource protection**: Define resources to protect databases, applications, services, and operations
- **Application-level security**: Configure web applications with authentication, roles, and privilege escalation
- **Service security**: Enable/disable services (SQL, REST, SOAP, Telnet) and configure access controls
- **Audit trail**: Enable auditing for security events, login attempts, privilege escalation, and data access

#### Detailed Notes

##### Overview

InterSystems IRIS implements a comprehensive role-based access control (RBAC) security model that provides granular control over system access and operations. Understanding and properly implementing this security model is essential for secure application development. The model consists of users, roles, resources, and privileges, with applications serving as security boundaries.

##### Users and Roles

Users are individual accounts that authenticate to the system. Each user is assigned one or more roles that determine their permissions. **Roles** are named collections of privileges and can include other roles (hierarchical roles). Privileges grant specific capabilities: database access (read/write/execute), service access (SQL, REST, CSP), resource permissions, and administrative functions. The key principle is to grant privileges to roles, then assign roles to users, never grant privileges directly to users. This simplifies administration and ensures consistent permission sets.

##### Resources and Permissions

**Resources** are protected entities defined in IRIS, including databases, applications, services, and custom-defined resources. Each resource has an associated permission level (Use, Read, Write). Database resources control access to specific databases - users must have appropriate database resources in their roles to query or modify data. Application resources protect web applications, REST services, and routines. Custom resources protect specific business operations, useful for implementing application-level authorization checks.

##### Application-Level Security

Application-level security integrates authentication and authorization into web applications. Web applications configure authentication methods (Password, Kerberos, LDAP, OAuth 2.0), required roles (Allowed Roles), and privilege escalation roles (Dispatch Class). Privilege escalation allows applications to perform operations on behalf of users that the users themselves couldn't perform directly. This is configured through the "Matching Roles" tab where you assign roles that the application can use. Always use this carefully as it bypasses normal user permissions.

##### Service Security

Service security controls which InterSystems IRIS services are enabled and who can access them. Services include SQL (JDBC, ODBC), REST APIs, SOAP web services, Telnet, and CSP. Each service can be enabled/disabled globally and restricted by role. For production systems, disable unused services to reduce attack surface. Enable services only for roles that require them. The **%Service_Login** service controls Management Portal access and should be restricted to administrators.

##### Auditing

Auditing provides comprehensive logging of security-relevant events. Enable audit logging in the Management Portal under System Administration > Security > Auditing. Configure events to audit: user login/logout, role/privilege changes, database access, SQL operations, and custom application events. Audit logs are tamper-resistant and stored in the IRISAUDIT database. Use **%SYS.Auditing** APIs to create custom audit events for application-specific security events. Regular audit log review detects unauthorized access attempts and policy violations.

##### Practical Implementation Guidelines

1) Design a role hierarchy matching organizational structure and job functions. 2) Create custom resources for sensitive business operations. 3) Implement application-level authorization checks using $SYSTEM.Security.Check() in code. 4) Use escalation roles sparingly and document their necessity. 5) Enable comprehensive auditing, especially for sensitive operations. 6) Regular access reviews - verify users have appropriate roles and remove unnecessary privileges. 7) Implement least privilege - grant minimum permissions necessary for job functions. 8) Separate administrative functions from application functions through different roles and applications.

#### Documentation References

- [Roles and Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_roles)
- [Users and Authentication](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_users)
- [Application Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_applications)
- [Services Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_services)
- [Auditing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_audit)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Encryption Strategies**
2. **Secure Communications**
3. **SQL Injection Prevention**
4. **Code Execution Security**
5. **Security Model Implementation**

#### Common Exam Scenarios:

- Choosing appropriate encryption method for a security requirement
- Configuring TLS for outbound HTTP connections
- Identifying SQL injection vulnerabilities in code samples
- Refactoring vulnerable code to use parameterized queries
- Identifying RCE vulnerabilities using XECUTE or indirection
- Designing role hierarchies for an organization
- Configuring web application security settings
- Implementing custom resource protection for business operations
- Enabling audit logging for compliance requirements

#### Hands-On Practice Recommendations:

1. **Encryption Practice**
2. **Secure Connections Practice**
3. **SQL Security Practice**
4. **RCE Prevention Practice**
5. **Security Model Practice**

#### Key Security Principles to Remember:

- **Defense in depth**: Multiple layers of security controls
- **Least privilege**: Grant minimum necessary permissions
- **Fail secure**: Default to deny access, explicitly grant permissions
- **Input validation**: Validate all external inputs at application boundaries
- **Output encoding**: Encode outputs to prevent injection in target contexts
- **Secure by default**: Enable security features in initial configuration
- **Audit and monitor**: Log security events and review regularly
- **Separation of duties**: Divide administrative and operational privileges
- **Regular updates**: Keep security configurations current with threats

#### Important Security Classes and Methods:

- **%SYSTEM.Encryption**: Encrypt(), Decrypt(), ActivateEncryptionKey()
- **%SYSTEM.Security**: Check(), Login(), Logout(), ValidateUser()
- **%SQL.Statement**: %Prepare(), %Execute() with parameters
- **%Net.HttpRequest**: SSLConfiguration property
- **%CSP.Page**: %CheckCSRFToken(), server variables
- **%Library.ResultSet**: Security for query results
- **%SYS.Auditing**: Custom audit event logging

#### Critical Documentation Sections:

- System Administration Guide (GSA): Security chapters 9-13
- Using InterSystems SQL (GSQL): Dynamic SQL and host variables chapters
- Using Globals (GGBL): Encryption features
- Object-Oriented Programming (GOBJ): Property encryption
- Web Services Security (GSOAPSEC): WS-Security implementation
- CSP Guide (GCSP): Web application security features

### Detailed Notes
InterSystems IRIS security uses users, roles and resources to control access to system operations and application assets. Assign permissions through roles that reflect job responsibilities. A service identity should have only the resources, namespaces and SQL privileges needed for its work, and development tools should not receive production-level access by default.

Review the effective permissions rather than relying on a role name that merely sounds appropriate. Separate authentication, SQL authorization, object or application checks and operating-system access. Audit changes to security configuration and remove unused accounts, credentials and grants.

#### Follow the authorization path from identity to record

An IRIS user receives roles; roles grant permissions on resources such as database, service, or application-specific resources. Keep system resources such as `%Admin` or `%DB_*` separate from a custom resource used by the application, and grant only the needed operation. The percent prefix is reserved for system resource names; use an application-owned name without it for custom resources. A service identity that can connect to a namespace is not automatically allowed to read every table or record.

For example, a `Physician` role may be granted an application permission to call a patient-read operation, but the handler must still check that the authenticated physician has a current care relationship with the requested patient. `Nurse` and `Billing` can have different allowed operations. This is record-level business authorization, beyond a broad role or SQL table grant. Verify the effective user/roles at the boundary, enforce the resource permission through the supported security API or web-application setting, and deny by default when identity or context is missing. Audit high-risk outcomes with the required actor and action while avoiding sensitive payloads. Test a valid role with the wrong patient relationship, a role with no endpoint permission, and an unauthenticated request.

#### Worked example — Enforce a resource before protected work

Create an application resource `App_DemoRead`, grant Use through a `DemoReader` role and assign it to the intended test identity. Application-defined resources do not use the system-reserved leading `%`. Method-body guard:

```objectscript
If '$SYSTEM.Security.Check("App_DemoRead","U") {
    Return 0
}
; Continue with record-level authorization before returning protected data.
Return 1
```

The calling service must translate 0 into its documented denial response and stop the operation. Merely defining the resource does not enforce it. Separately, `$SYSTEM.Security.Check("%DB_USER","W")` checks effective Write on that database resource when it is actually configured for USER. Test without administrative/public grants.

Users acquire permissions through roles and resources. `%DB`, `%Service`, `%Admin` and documented development resources protect different boundaries. SQL grants cover SQL objects; a patient-provider relationship requires an application check. Audit both allowed/denied security-relevant operations according to policy and review role membership regularly.

### Documentation References
- [Resource checks](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_using_resources)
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

### Visual recap

![T4.2 Glossary & Cheat Sheet | Database encryption; Data-element encryption; TLS; SQL injection; Remote code execution; Resource](visual-guide-glossary-01.png)

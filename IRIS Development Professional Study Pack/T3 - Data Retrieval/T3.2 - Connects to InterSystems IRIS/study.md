# T3.2: Connects to InterSystems IRIS

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Configures secure JDBC and ODBC connections

### Key Points
- JDBC and ODBC are client interfaces for applications connecting to IRIS SQL services.
- Secure the network transport with TLS and authenticate a least-privilege IRIS account.
- Verify driver, server, certificate and trust configuration as a complete connection path.

### Source Theory

**Concepts in context.** **JDBC** is the Java database connectivity interface, and **ODBC** is a native client interface for relational database access; both can connect applications to the IRIS SQL service. **TLS** protects data in transit and can authenticate the server when certificate validation is configured correctly. A client **trust store** contains certificate material used to decide whether the presented server certificate chain is trusted; the client should also verify the expected server identity. **Least privilege** means granting an application identity only the permissions it needs. Encryption protects the connection but does not grant or restrict SQL permissions.


#### 1. Configures secure JDBC connections

#### Key Points

- **Connection URL format**: jdbc:IRIS://host:port/namespace with optional security parameters
- **IRISDataSource method**: Preferred approach using com.intersystems.jdbc.IRISDataSource
- **Connection security levels**: 0=Password, 1=Kerberos, 2=Kerberos+Integrity, 3=Kerberos+Encryption, 10=TLS
- **TLS configuration**: Set ssl=true in URL or connectionSecurityLevel=10 in DataSource
- **Authentication options**: Username/password, Kerberos, or OAuth access tokens

#### Detailed Notes

##### Overview

InterSystems IRIS provides robust JDBC connectivity through the InterSystems JDBC driver, which supports both standard and secure connection methods. The basic JDBC connection URL follows the format jdbc:IRIS://host:port/namespace, where host is the IP address or FQDN, port is the SuperServer port (default 1972), and namespace is the target IRIS namespace.

##### IRISDataSource Method (Preferred)

- **Class**: com.intersystems.jdbc.IRISDataSource provides comprehensive control over connection parameters
- **Key Methods**: setServerName(), setPortNumber(), setDatabaseName(), setUser(), setPassword()
- **Security Level**: setConnectionSecurityLevel() accepts documented modes 0, 1, 2, 3 and 10; this is not a continuous numeric range

##### Connection Security Levels

- **Level 0**: Basic password authentication
- **Levels 1-3**: Kerberos authentication modes (authentication only, with packet integrity, or with encryption)
- **Level 10**: TLS/SSL encryption for the entire connection

##### TLS Configuration

- **URL Parameter**: Include ssl=true in the connection URL
- **DataSource Method**: Call setConnectionSecurityLevel(10)
- **Certificate Requirements**: Client application must have access to appropriate certificate files and trust stores
- **Java Keystores**: The JDBC driver supports standard Java keystore and truststore configurations through system properties or connection parameters
- **Validation Control**: Use sslServerName property to control certificate validation behavior

##### Alternative Connection Methods

- **DriverManager**: Use with a Properties object containing connection parameters
- **URL Format**: jdbc:IRIS://host:port/namespace/logfile:eventclass:nodelay:ssl for specifying security options directly

##### Best Practices

- **Credentials**: Never hardcode credentials
- **Connection Pooling**: Use IRISConnectionPoolDataSource for pooled connections
- **Statement Pooling**: Enable for performance
- **Exception Handling**: Implement proper handling for connection failures
- **Security Level**: Always use the highest appropriate security level
- **Certificate Validation**: Validate server certificates in production
- **Credential Rotation**: Implement rotation policies

#### Documentation References

- [Defining a JDBC Connection URL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BJAVA_connecturl)
- [Using IRISDataSource to Connect](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BJAVA_connectds)
- [Connection Parameter Options](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BJAVA_ref_connectionparams)
- [Configuring TLS](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_ssl)

#### 2. Configures secure ODBC connections

#### Key Points

- **DSN configuration**: Use ODBC Data Source Administrator (Windows) or odbc.ini files (UNIX)
- **Connection methods**: Registry DSN, File DSN, or DSN-less connection strings
- **Security levels**: Password, Password with SSL/TLS, or Kerberos authentication
- **TLS setup**: Requires Authentication Method=2, Security Level=10, and SSL configuration file
- **Platform differences**: Windows uses Registry, UNIX uses initialization files and odbcinst utility

#### Detailed Notes

##### Overview

InterSystems IRIS ODBC connectivity supports ODBC 3.5 standards and provides flexible configuration options for both Windows and UNIX platforms. ODBC clients can use a named DSN, a file DSN or a DSN-less connection supplying the required connection details. Keep credentials in protected runtime delivery, not committed configuration.

##### Platform-Specific Configuration

- **Windows**: DSNs stored in Windows Registry under HKLM\SOFTWARE\ODBC, created using ODBC Data Source Administrator utility
- **UNIX**: DSNs defined in initialization files (commonly odbc.ini), registered using odbcinst command-line utility
- **Driver Managers**: InterSystems supports both iODBC and unixODBC on UNIX platforms

##### ODBC Connection Architecture

- **Client Application**: Makes ODBC API calls
- **ODBC Driver Manager**: Routes calls to the appropriate driver
- **InterSystems ODBC Client Driver**: Communicates with the IRIS server
- **IRIS Database**: Processes the requests

##### Connection Methods

- **Standard DSN**: Stored in registry or initialization file
- **File DSN**: Stored as text file with .dsn extension
- **DSN-less**: Connection string embedding all parameters directly in SQLDriverConnect calls

##### Authentication Options

- **Password**: Basic username/password authentication
- **Password with SSL/TLS**: Encrypted connection
- **Kerberos**: Authentication only, packet integrity, or full encryption options

##### TLS Configuration Requirements

For TLS-enabled connections, three critical parameters must be configured:

- **Authentication Method**: Must be set to 2
- **Security Level**: Must be set to 10
- **SSL Server Name**: Must reference a named configuration in the TLS configuration file

##### UNIX TLS Configuration Files

- **odbc.ini**: DSN entry specifying TLS parameters
- **odbcssl.ini**: Defines actual TLS configuration (path specified in ISC_SSLconfigurations environment variable)

##### Key TLS Settings

- **CAFile**: Certificate authority certificates for server verification
- **CertFile**: Client certificate
- **KeyFile**: Client private key
- **Protocols**: Supported TLS versions
- **VerifyPeer**: Enable/disable certificate verification

##### Security Considerations

- **Password Storage**: Never store passwords in plaintext in DSN configurations
- **Certificate Validation**: Use appropriate certificate validation
- **Kerberos**: Implement when domain authentication is available
- **TLS Versions**: Ensure protocol versions meet organizational security policies
- **OAuth Alternative**: Connection strings can include ACCESSTOKEN parameter instead of username/password

#### Documentation References

- [ODBC Connection Details](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BNETODBC_overview#BNETODBC_overview_connection)
- [Creating a DSN with ODBC Data Source Administrator](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BNETODBC_dsn_windows)
- [Setting up TLS Configuration Files](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BNETODBC_dsn_unix_tls)
- [ODBC Connection Strings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BNETODBC_dsn_windows_filedsn#BNETODBC_dsn_windows_filedsn_strings)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **JDBC Connection URL Structure**: Understand the format jdbc:IRIS://host:port/namespace and optional parameters
2. **IRISDataSource vs DriverManager**: Know when to use IRISDataSource (preferred) versus DriverManager
3. **Connection Security Levels**: Memorize the numeric values (0=Password, 1-3=Kerberos variants, 10=TLS)
4. **ODBC DSN Types**: Distinguish between Registry DSN, File DSN, and DSN-less connections
5. **TLS Configuration Requirements**: Understand the three required settings (Authentication Method=2, Security Level=10, SSL Server Name)
6. **Platform Differences**: Know Windows uses Registry/Administrator GUI, UNIX uses odbc.ini/odbcinst
7. **Security Best Practices**: Never store passwords in plaintext, use appropriate certificate validation

#### Common Exam Scenarios:

- Configuring a secure JDBC connection using IRISDataSource with TLS
- Creating an ODBC DSN on Windows using the Data Source Administrator
- Setting up TLS-enabled ODBC connections on UNIX with odbcssl.ini configuration
- Troubleshooting connection failures related to security level misconfigurations
- Converting between DSN and DSN-less ODBC connection approaches
- Implementing Kerberos authentication for enterprise environments
- Using OAuth access tokens in ODBC connection strings

#### Hands-On Practice Recommendations:

- Create JDBC connections using both IRISDataSource and DriverManager methods
- Configure ODBC DSNs on both Windows and UNIX platforms
- Set up TLS-enabled connections for both JDBC and ODBC
- Practice writing connection strings for DSN-less ODBC connections
- Test different connection security levels and observe authentication behavior
- Configure Kerberos authentication with Service Principal Names
- Implement connection pooling with IRISConnectionPoolDataSource
- Review certificate files and TLS configuration parameters
- Use Test Connection buttons in ODBC Administrator to validate configurations
- Practice reading JDBC and ODBC connection error messages for troubleshooting

#### Key Differences Between JDBC and ODBC:

- **Configuration**: JDBC uses programmatic configuration or URL parameters; ODBC uses DSN files/registry
- **Security Setup**: JDBC sets connectionSecurityLevel property; ODBC uses Authentication Method + Security Level fields
- **Platform Tools**: JDBC is Java-specific with consistent tools; ODBC has platform-specific tools (Administrator vs odbcinst)
- **TLS Files**: JDBC uses Java keystores; ODBC uses odbcssl.ini configuration with separate certificate files
- **Connection Pooling**: JDBC uses IRISConnectionPoolDataSource; ODBC connection pooling managed by driver manager

#### Connection Security Level Quick Reference:

#### Essential Connection Parameters:

- host/ServerName: IP address or FQDN
- port/PortNumber: SuperServer port (default 1972)
- namespace/DatabaseName: Target namespace
- user/User: Username (default _SYSTEM)
- password/Password: User password
- connectionSecurityLevel: documented security mode (0, 1, 2, 3 or 10)
- Host IP Address: Server location
- Host Port Number: SuperServer port
- Namespace: Target namespace
- User Name: Username
- Password: User password
- Authentication Method: Security type
- Security Level: Encryption level
- SSL Server Name: TLS configuration reference (for TLS mode)

### Detailed Notes
The JDBC driver and ODBC driver let external applications access InterSystems SQL. A secure connection requires more than choosing a driver: configure the client and server to use a protected TLS connection, validate certificates and host identity, and use an account with only the permissions the application needs.

Keep passwords and private keys in protected runtime configuration, not source code or connection logs. Test both successful negotiation and rejected/untrusted certificate cases. TLS protects data in transit; SQL privileges decide what an authenticated identity can do. Driver options and certificate setup are version- and platform-dependent, so follow the current driver documentation for the deployed version.

#### A secure connection has transport and identity settings

For a JDBC or ODBC client, identify host, port, namespace/database, driver version, authentication method, and TLS configuration as separate settings. TLS protects the connection when negotiated and configured correctly; it does not grant SQL privileges or authorize a business operation. Require the client to trust the intended certificate chain and verify the server name where supported. If mutual TLS is required, configure and test client certificate validation on the server as well.

A connection test should include both success and expected failures: an expired or untrusted certificate, a name mismatch, an invalid password, and a valid login with insufficient table privilege. Do not infer certificate verification from the fact that the connection is encrypted. JDBC and ODBC expose different, release-specific connection properties; options such as connection security level and authentication method are driver-specific. Use the driver’s official parameter reference for the exact values. Keep passwords in a protected secret store or deployment credential mechanism, use least-privilege users, and avoid logging connection strings containing credentials. Verify the connection reaches the intended namespace, since connecting securely to the wrong database can still produce a dangerous result.

#### Worked example — Configure JDBC transport and bind a query

Illustrative Java method-body fragment, with the compatible InterSystems JDBC JAR on the classpath and an approved JSSE trust store/server-validation policy configured:

```java
com.intersystems.jdbc.IRISDataSource ds =
    new com.intersystems.jdbc.IRISDataSource();
ds.setServerName("db.example.test");
ds.setPortNumber(1972);
ds.setDatabaseName("APP");
ds.setConnectionSecurityLevel(10);
try (java.sql.Connection c = ds.getConnection(
        System.getenv("IRIS_USER"), System.getenv("IRIS_PASSWORD"));
     java.sql.PreparedStatement s = c.prepareStatement(
        "SELECT ID,Name FROM Demo.Person WHERE Name = ?")) {
    s.setString(1, "Ada");
    try (java.sql.ResultSet r = s.executeQuery()) {
        while (r.next()) System.out.println(r.getString("Name"));
    }
}
```

Level **10** selects TLS with password authentication; it does not by itself establish the certificate trust policy or SQL privileges. Test a valid connection, an untrusted/wrong-server certificate rejection and a denied query using the actual driver settings.

For **ODBC**, configure a named DSN using the driver/platform's property names: Authentication Method **2**, Security Level **10**, and SSL Server Name referencing the named TLS configuration. On UNIX, `odbc.ini` defines DSNs and `ISC_SSLconfigurations` points to the TLS configurations file (often named `odbcssl.ini`); `odbcinst` registers/manages drivers. Windows DSNs use the ODBC Administrator/registry and matching driver bitness; file DSNs are `.dsn` files, while DSN-less clients pass settings directly. `ACCESSTOKEN` is for the supported token-authentication path, not a reason to commit tokens in a DSN. TLS, authentication and SELECT grants remain three separate checks.

### Documentation References
- [ODBC parameters](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BNETODBC_parms)
- [JDBC connection setup](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BJAVA_connecting)
- [JDBC, ODBC and Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)
- [InterSystems IRIS security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)
- [TLS configuration](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GTLS)


![T3.2 — section 1: Configures secure JDBC and ODBC connections](visual-guide.png)

## Glossary & Cheat Sheet

- **JDBC** — Java database connectivity interface used by client applications.
- **ODBC** — native client interface for relational database access.
- **TLS** — transport protocol for protecting a network connection.
- **Trust store** — client-side certificate material used to validate a server certificate.
- **Least privilege** — granting only permissions needed by the application identity.

### Visual recap

![T3.2 Glossary & Cheat Sheet | JDBC; ODBC; TLS; Trust store; Least privilege](visual-guide-glossary-01.png)

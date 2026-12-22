# T3.2: Connects to InterSystems IRIS

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Configures secure JDBC and ODBC connections

### Key Points
- JDBC and ODBC are client interfaces for applications connecting to IRIS SQL services.
- Secure the network transport with TLS and authenticate a least-privilege IRIS account.
- Verify driver, server, certificate and trust configuration as a complete connection path.

### Detailed Notes
The JDBC driver and ODBC driver let external applications access InterSystems SQL. A secure connection requires more than choosing a driver: configure the client and server to use a protected TLS connection, validate certificates and host identity, and use an account with only the permissions the application needs.

Keep passwords and private keys in protected runtime configuration, not source code or connection logs. Test both successful negotiation and rejected/untrusted certificate cases. TLS protects data in transit; SQL privileges decide what an authenticated identity can do. Driver options and certificate setup are version- and platform-dependent, so follow the current driver documentation for the deployed version.

### Documentation References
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

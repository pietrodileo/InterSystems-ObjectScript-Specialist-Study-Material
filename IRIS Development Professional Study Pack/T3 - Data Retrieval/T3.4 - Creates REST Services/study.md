# T3.4: Creates REST Services

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Chooses a REST implementation

### Key Points
- IRIS supports REST services built from an API specification and manually implemented services.
- Choose resource paths, HTTP methods, payloads and error behavior as a stable contract.
- Generated scaffolding does not supply business authorization or input validation automatically.

### Detailed Notes
An OpenAPI-based workflow can define an API contract and generate supporting IRIS classes. A manual REST implementation can fit an existing design or a service that needs custom routing. Both approaches still require deliberate request validation, business logic, security policy, and consistent HTTP responses.

Use resource-oriented paths and methods that communicate the requested operation. Define what clients may send, which fields are required, how versioning works and how failures are represented. Review generated code as code: understand how dispatch, validation, authentication and response serialization are configured in the target release.

### Documentation References
- [Introduction to creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)
- [REST service implementation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_create)

## 2. Describes API Manager

### Key Points
- InterSystems API Manager (IAM) is a separate API gateway component for HTTP traffic.
- It can help monitor, control and govern traffic between clients and APIs.
- Gateway policies complement the service's own authentication and business authorization.

### Detailed Notes
IAM can sit between API consumers and server-side services, providing a place to manage API traffic and related gateway functions. It is an independent component, so include its availability, configuration and operational ownership in the architecture. Confirm the deployment's licensed and supported feature set.

Do not treat gateway presence as proof that an endpoint is correctly secured. The service must still validate requests and enforce access to application data. Define how routing, certificates, authentication, rate or traffic policies, monitoring and failure behavior are divided between the gateway and the IRIS service.

### Documentation References
- [InterSystems API Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=PAGE_apimgr_help)
- [REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)

## 3. Secures REST services

### Key Points
- Protect transport, authenticate callers and authorize each operation and data scope.
- Validate input and bind database values rather than concatenating SQL from requests.
- Keep secrets and sensitive details out of source, logs and error responses.

### Detailed Notes
Use TLS for network transport and a supported authentication mechanism for the deployment. Then decide which users or service identities can invoke each method and access each record. Validate content type, size, structure, field types, allowed values and resource identifiers before processing a request.

Treat every request as untrusted. Bind values in SQL; allow-list dynamic identifiers; avoid evaluating or executing caller-controlled code. Return consistent errors without exposing stack traces, credentials, internal paths or database details. Logging should support investigation while minimizing sensitive data.

### Documentation References
- [Securing REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_security)
- [InterSystems security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)

## 4. Documents REST services

### Key Points
- Document resources, methods, schemas, authentication, errors and examples.
- Keep the API contract synchronized with the implementation and supported version.
- Explain compatibility and deprecation so clients can plan changes.

### Detailed Notes
An API description should make it possible for a consumer to understand how to call the service without reading implementation code. Document request and response schemas, required headers, authorization, status codes, validation rules, pagination, idempotency and error shapes as applicable.

Use an OpenAPI specification when it fits the team's workflow, and keep it versioned with the source. Generated documentation is useful only when the contract is accurate and current. Record examples that reflect real supported behavior, but never put production secrets or private data in them.

### Documentation References
- [REST service documentation and OpenAPI](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)
- [InterSystems API Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=PAGE_apimgr_help)


![T3.4 — sections 1–4: Chooses a REST implementation; Describes API Manager; Secures REST services; Documents REST services](visual-guide.png)

## Glossary & Cheat Sheet

- **REST service** — HTTP API exposing resources and operations.
- **OpenAPI** — specification format for describing an HTTP API contract.
- **IAM** — InterSystems API Manager, an API gateway component.
- **Authentication** — verifies the caller's identity.
- **Authorization** — decides which operations or data the caller may access.
- **Idempotency** — property that repeated requests do not create unintended additional effects.

# T3.4: Creates REST Services

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Chooses a REST implementation

### Key Points
- IRIS supports REST services built from an API specification and manually implemented services.
- Choose resource paths, HTTP methods, payloads and error behavior as a stable contract.
- Generated scaffolding does not supply business authorization or input validation automatically.

### Source Theory

**Concepts in context.** A **REST service** exposes resources and operations over HTTP. **OpenAPI** describes the external API contract, including methods and request or response schemas; generated scaffolding still needs application logic and validation. **IAM** here means InterSystems API Manager, a separate gateway component that can manage API traffic in front of services. **Authentication** verifies who is calling; **authorization** decides which operations or data that identity may access. **Idempotency** means repeated requests do not create unintended additional effects, which matters when a client retries after a timeout. A gateway does not replace business authorization inside the service.


#### 1. Creates REST services in InterSystems IRIS

#### Key Points

- **Specification class**: Extends %REST.Spec, contains OpenAPI 2.0 specification in XData block
- **Dispatch class**: Extends %CSP.REST, auto-generated, routes HTTP requests to implementation methods
- **Implementation class**: Extends %REST.Impl, contains business logic for REST endpoints
- **Web application**: Configured in Management Portal, enables REST access via Web Gateway
- **Naming convention**: appname.spec, appname.disp, appname.impl classes with /csp/appname web app

#### Detailed Notes

##### Overview

InterSystems IRIS provides a comprehensive framework for creating RESTful web services that follow the OpenAPI 2.0 specification. A complete REST service consists of four components working together: the specification class, dispatch class, implementation class, and web application.

##### Specification Class

The specification class (extending **%REST.Spec**) serves as the contract definition, containing an XData block with the complete OpenAPI 2.0 specification in JSON format. This specification defines all endpoints, HTTP methods, parameters, request/response formats, and documentation.

##### Dispatch Class

The dispatch class (extending **%CSP.REST**) is automatically generated from the specification and should never be manually edited. It handles HTTP request routing, validates incoming requests against the specification, performs content-type checking, and invokes the appropriate implementation methods.

##### Implementation Class

The implementation class (extending **%REST.Impl**) is where developers write the actual business logic. It contains stub methods initially generated from the specification that developers then complete with database queries, calculations, and data transformations. The %REST.Impl superclass provides essential utility methods like %SetStatusCode(), %SetHeader(), %WriteResponse(), and %ReportRESTError() for controlling HTTP responses.

##### Web Application Configuration

The web application configuration in the Management Portal connects everything together, specifying the dispatch class, enabling REST functionality, and controlling security settings.

##### Naming Convention and Class Regeneration

InterSystems enforces a strict naming convention: given application name "myapp", the classes are named myapp.spec, myapp.disp, and myapp.impl, with the default web application path /csp/myapp. When the specification class is recompiled, the dispatch class regenerates automatically and the implementation class updates intelligently, preserving developer code while adding new stub methods for new endpoints.

#### Documentation References

- [Introduction to InterSystems REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)
- [Creating REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_create)

#### 2. Evaluates REST implementation options (spec-first vs. code-first)

#### Key Points

- **Spec-first (recommended)**: Create OpenAPI 2.0 specification, then generate classes via API management tools
- **Code-first (legacy)**: Manually code %CSP.REST subclass with URLMap XData block
- **Spec-first advantages**: Automatic code generation, built-in documentation, regeneration support, API contract
- **Code-first advantages**: Quick prototyping, no specification overhead, direct control of implementation
- **Migration path**: Can generate OpenAPI specs from manually-coded services for documentation

#### Detailed Notes

##### Overview

InterSystems IRIS supports two distinct approaches for REST service development, each with specific use cases and tradeoffs.

##### Specification-First Approach (Recommended)

The specification-first approach, introduced in IRIS 2019.2 and now recommended, begins with creating or obtaining an OpenAPI 2.0 specification document that formally defines the REST API contract. This JSON specification describes all endpoints, HTTP methods, parameters, request/response schemas, content types, and human-readable documentation. Developers use the API management tools (/api/mgmnt service, ^%REST routine, or %REST.API class) to generate the three-class structure automatically. The major advantages include automatic code generation reducing manual errors, built-in support for regeneration when specifications change, interactive documentation via Swagger UI, clear separation of contract from implementation, and easier collaboration between API designers and implementers.

##### Code-First Approach (Legacy)

The code-first approach, used before 2019.2 and still supported, involves manually creating a class that extends %CSP.REST directly, defining a URLMap XData block that maps URL patterns to ObjectScript methods, and implementing those methods in the same class or separate implementation classes. This approach offers faster initial development for simple services, no requirement to learn OpenAPI specification format, and complete control over routing logic and error handling. However, it lacks automatic documentation generation, requires manual updates for all changes, and doesn't integrate with all API management tools.

##### Migration and Best Practices

For manually-coded services, InterSystems provides utilities to generate OpenAPI specifications retroactively for documentation purposes. Best practices recommend specification-first for production services, team collaboration, public APIs, and services requiring formal documentation. Code-first may be appropriate for internal prototypes, simple utility endpoints, or services with unusual routing requirements not easily expressed in OpenAPI format. Organizations can also adopt hybrid approaches, starting with manual coding for rapid prototyping and migrating to specification-first when services mature.

#### Documentation References

- [Overview of Creating REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro#GREST_intro_create)
- [Creating a REST Service Manually](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_manual)

### Detailed Notes
An OpenAPI-based workflow can define an API contract and generate supporting IRIS classes. A manual REST implementation can fit an existing design or a service that needs custom routing. Both approaches still require deliberate request validation, business logic, security policy, and consistent HTTP responses.

Use resource-oriented paths and methods that communicate the requested operation. Define what clients may send, which fields are required, how versioning works and how failures are represented. Review generated code as code: understand how dispatch, validation, authentication and response serialization are configured in the target release.

#### Pick a REST implementation and make one contract end to end

An OpenAPI-driven IRIS workflow can generate service classes from the OpenAPI 2.0 format supported by that workflow. A generated specification/dispatch layer can define routes while an implementation class contains the application logic. A manual REST service can fit an existing design, but the team then owns route parsing, response construction, and consistency with its published contract. Do not assume an OpenAPI 3 document works with a generator whose documentation specifies OpenAPI 2.0.

For `GET /patients/{id}`, define the path parameter, success response, not-found response, and JSON representation. The handler parses the ID, authenticates/authorizes the caller, fetches allowed fields, and returns an explicit content type and status. For `POST /patients`, validate the body and return `201` only after persistence succeeds. Keep implementation edits in the designated class so regenerating the specification does not overwrite hand-written business logic. A mapping or class generator can create scaffold, not validation, authorization, error policy, or persistence correctness. Verify the exact generated files and extension points for the target IRIS release before designing a regeneration workflow.

#### Worked example — Implement a complete small REST route

Compile this self-contained class in a disposable namespace:

```objectscript
Class Demo.Rest Extends %CSP.REST
{
XData UrlMap [ XMLNamespace = "http://www.intersystems.com/urlmap" ]
{
<Routes>
    <Route Url="/hello/:name" Method="GET" Call="Hello"/>
</Routes>
}
ClassMethod Hello(name As %String) As %Status
{
    Set %response.ContentType="application/json"
    If $Length(name)>40 {
        Set %response.Status="400 Bad Request"
        Write {"error":"Name is too long"}.%ToJSON()
        Return 1
    }
    Set body={}
    Do body.%Set("greeting","Hello, "_name)
    Write body.%ToJSON()
    Return 1
}
}
```

Configure a test web application such as `/demo-api` in the intended namespace with dispatch class `Demo.Rest`, supported authentication and the required resource permission. Through its configured web server, `GET /demo-api/hello/Ada` returns JSON with `Hello, Ada`; a name longer than 40 characters returns 400. The route variable is passed as a method argument. This is a greeting example, not a patient-record authorization template. A specification-first workflow starts with the supported Swagger/OpenAPI 2.0 contract and generates `.spec`, `.disp` and initial `.impl` classes; preserve implementation code through regeneration.

### Documentation References
- [Introduction to creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)
- [REST service implementation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_create)

## 2. Describes API Manager

### Key Points
- InterSystems API Manager (IAM) is a separate API gateway component for HTTP traffic.
- It can help monitor, control and govern traffic between clients and APIs.
- Gateway policies complement the service's own authentication and business authorization.

### Source Theory

#### 3. Understands API Manager monitoring and control features

#### Key Points

- **/api/mgmnt service**: RESTful API for creating, updating, deleting, and discovering REST services
- **^%REST routine**: Command-line interface for listing, creating, and deleting REST services
- **%REST.API class**: Programmatic class methods for REST service lifecycle management
- **Discovery capabilities**: List all REST services and web applications across namespaces
- **Logging support**: Configurable logging for API management operations and debugging

#### Detailed Notes

##### Overview

InterSystems IRIS provides comprehensive API management tools that enable developers and administrators to control, monitor, and discover REST services throughout their lifecycle.

##### The /api/mgmnt Service

The /api/mgmnt service is itself a REST API that provides endpoints for complete service management. Key endpoints include POST /api/mgmnt/v2/:namespace/:application to create new REST services from OpenAPI specifications, GET /api/mgmnt/v2/:namespace/:application to retrieve service specifications in JSON format, DELETE /api/mgmnt/v2/:namespace/:application to remove services, and GET /api/mgmnt/v1/:namespace/restapps to list all REST-enabled web applications. This service accepts OpenAPI 2.0 specifications in JSON format via POST request bodies and can be invoked from tools like Postman, curl, or custom scripts.

##### The ^%REST Routine

The ^%REST routine provides a simpler command-line interface accessible from the IRIS terminal, useful for quick operations during development without requiring HTTP tools.

##### The %REST.API Class

The %REST.API class offers programmatic access to the same functionality, with class methods like CreateApplication(), UpdateApplication(), DeleteApplication(), GetAllRESTApps(), and GetRESTApps() that return %Status values for error handling. These methods return %ListOfObjects containing %REST.Application instances with detailed information about each service.

##### Discovery Capabilities

Discovery capabilities are particularly valuable in large deployments, allowing administrators to inventory all REST services, identify which namespaces contain which services, retrieve OpenAPI specifications for documentation, and verify web application configurations. The tools support both specification-first services (with .spec classes) and manually-coded services (without .spec classes), though some operations like regeneration only work with specification-first services.

##### Logging and Integration

Logging can be configured to track API management operations, service creation timestamps, specification changes, and errors during code generation. These logs are essential for troubleshooting deployment issues and maintaining audit trails. Third-party tools integrate well with these management APIs, including Swagger Editor for specification development and validation, Postman collections for testing endpoints, and CI/CD pipelines for automated deployment. Best practices include using /api/mgmnt for automated deployments and integration with external tools, using ^%REST for interactive development sessions, and using %REST.API when building custom administration utilities or dashboards.

#### Documentation References

- [Introduction to InterSystems API Management Tools](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro#GREST_intro_apitools)
- [Using the /api/mgmnt Service](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_create#GREST_apimgmnt)

### Detailed Notes
IAM can sit between API consumers and server-side services, providing a place to manage API traffic and related gateway functions. It is an independent component, so include its availability, configuration and operational ownership in the architecture. Confirm the deployment's licensed and supported feature set.

Do not treat gateway presence as proof that an endpoint is correctly secured. The service must still validate requests and enforce access to application data. Define how routing, certificates, authentication, rate or traffic policies, monitoring and failure behavior are divided between the gateway and the IRIS service.

#### Keep gateway management separate from service implementation

InterSystems API Manager (IAM) is an independent API gateway component that can govern HTTP traffic between consumers and backend APIs. Depending on the deployed version and enabled plugins, the gateway can provide traffic controls and observability such as routing, rate limits, and analytics. It does not replace the IRIS service’s business validation, authorization of a patient record, or database transaction handling.

IRIS’s `/api/mgmnt/` service, `^%REST`, and `%REST.API` belong to REST service creation/management workflows in IRIS; they are not synonyms for IAM. Draw the boundary before configuring either product:

```text
client → IAM gateway (route / gateway policy) → IRIS web application → REST handler → data
```

The endpoint still validates the request and applies business access rules. The gateway may authenticate or enforce a consumer policy, but the backend should receive a trustworthy identity/context using the documented integration. Deploy IAM and IRIS as separate components with their own version, security, and availability plans. Avoid placing management endpoints on the public route simply because they share HTTP terminology with the API.

#### Worked example — Trace a request through API Manager

For a patient service, configure an API Manager **Service** representing the upstream HTTP API and a **Route** matching `/api/patients`. A gateway request matches the Route, passes configured authentication/rate-limit policies and is forwarded to the upstream IRIS web application. Verify both the gateway's rejection path and the service's own authorization path.

An illustrative policy test sends requests within the configured limit, then exceeds it and expects the policy's documented 429 response. Keep request counts, upstream latency and error rates in the gateway monitoring; avoid logging secrets or patient payloads. A developer portal and analytics help consumers/operators, but the upstream handler still validates input and record scope. API Manager is a separate deployed component with its own availability and supported/licensed feature set; an IRIS `%CSP.REST` class alone does not install it.

### Documentation References
- [InterSystems API Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=PAGE_apimgr_help)
- [REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)

## 3. Secures REST services

### Key Points
- Protect transport, authenticate callers and authorize each operation and data scope.
- Validate input and bind database values rather than concatenating SQL from requests.
- Keep secrets and sensitive details out of source, logs and error responses.

### Source Theory

#### 4. Implements REST service security (JWT, OAuth)

#### Key Points

- **HTTP authentication headers**: Recommended approach, standard Basic/Bearer authentication
- **OAuth 2.0 support**: Configure resource server, enable delegated authentication, implement ZAUTHENTICATE routine
- **Role-based access control**: Use x-ISC_RequiredResource in OpenAPI spec for endpoint-level authorization
- **SECURITYRESOURCE parameter**: Class-level resource protection for entire REST service
- **Web session authentication**: Alternative using URL parameters, less secure than headers

#### Detailed Notes

##### Overview

Securing REST services in InterSystems IRIS involves multiple layers of authentication and authorization working together to protect sensitive data and operations.

##### Authentication Methods

For authentication, IRIS supports three primary mechanisms. **HTTP authentication headers** are the recommended approach for production REST services, supporting both Basic authentication (username:password base64-encoded) and Bearer token authentication (JWT or OAuth access tokens) sent in the Authorization header. **Web session authentication** allows credentials in URL query parameters but is less secure and should be avoided for production. **OAuth 2.0** provides enterprise-grade authentication with token-based access control.

##### OAuth 2.0 Implementation

To implement OAuth 2.0, administrators must configure the IRIS instance as an OAuth 2.0 resource server, configure the REST service's web application to use delegated authentication, and create a ZAUTHENTICATE routine in the %SYS namespace that validates incoming OAuth tokens and maps them to IRIS user accounts. InterSystems provides a sample routine (REST.ZAUTHENTICATE.mac) in the Samples-Security GitHub repository that developers can copy and customize. This routine extracts the access token from requests, validates it against the authorization server, retrieves user claims, and establishes the IRIS security context.

##### Authorization with RBAC

For authorization (controlling what authenticated users can do), IRIS uses role-based access control (RBAC) with resources and privileges. Developers specify required privileges using the OpenAPI extension property **x-ISC_RequiredResource** in the specification class. This property can appear in the info object to protect the entire service or in individual operation objects to protect specific endpoints. The value is an array of resource:mode pairs like ["PatientData:READ","Prescriptions:WRITE"]. When the specification compiles, these requirements are embedded in the dispatch class, which automatically performs authorization checks before invoking implementation methods. If users lack required privileges, they receive HTTP 403 Forbidden responses. Additionally, the **SECURITYRESOURCE parameter** of %CSP.REST provides class-level protection, requiring specific resource access before any endpoint can be invoked.

##### Web Application Security and Best Practices

The web application configuration in the Management Portal provides another security layer, controlling allowed authentication methods (Password, Unauthenticated, Kerberos, Delegated), enabling SSL/TLS requirements, and setting password policies. Best practices include always using HTTPS in production to encrypt credentials in transit, implementing OAuth 2.0 for public-facing APIs and microservices architectures, using x-ISC_RequiredResource for fine-grained endpoint protection, regularly rotating JWT signing keys, implementing token expiration and refresh workflows, logging authentication failures for security monitoring, and never embedding credentials in client-side code or URLs.

#### Documentation References

- [Securing REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_secure)
- [REST Applications and OAuth 2.0](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_secure#GREST_oauth)
- [Specifying Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_secure#GREST_privileges)

### Detailed Notes
Use TLS for network transport and a supported authentication mechanism for the deployment. Then decide which users or service identities can invoke each method and access each record. Validate content type, size, structure, field types, allowed values and resource identifiers before processing a request.

Treat every request as untrusted. Bind values in SQL; allow-list dynamic identifiers; avoid evaluating or executing caller-controlled code. Return consistent errors without exposing stack traces, credentials, internal paths or database details. Logging should support investigation while minimizing sensitive data.

#### Validate the token, then authorize the action

For a request to read patient 482, a secure flow checks TLS at the transport boundary, validates the selected authentication credential, then authorizes the operation and record. For JWT/OAuth, verify the token using the supported configuration and expected issuer, audience, signature, and expiry; validate the scope/role needed by the endpoint. A valid token with the wrong audience or no read scope must fail. A caller with the right scope but no relationship to patient 482 must still fail the record-level check.

CORS controls which browser origins may make or read cross-origin requests; it is not user authentication. TLS does not establish a business role. Avoid any “accept all tokens” or trust-any-certificate setup. Decide where authentication occurs (gateway, web application, or both), how the principal reaches IRIS, and how failures are logged without recording credentials or sensitive payloads. Test expired token, invalid signature, wrong audience, insufficient scope, unauthorized record, and allowed request. Keep the response policy deliberate so error details do not leak whether a protected record exists.

#### Worked example — Validate authentication, authorization and output separately

Build a test matrix for the T3.4 §1 web application: missing/invalid credentials, an authenticated identity without its resource, an authorized identity, an oversized route value and an unsupported method. Configure authentication under Security → Applications → Web Applications, then verify actual HTTP statuses and JSON bodies through HTTPS.

`%request` exposes headers, parameters and request content; parsing those values never makes them trusted. `OnPreDispatch` is a hook for checks before the route handler. `Parameter HandleCorsRequest = 1;` enables the documented CORS handling where appropriate, but CORS controls browser cross-origin access and is not caller authentication. OAuth requires a trusted authorization server plus the documented IRIS client/resource-server and delegated-authentication path; accepting any string that looks like a JWT is not validation. Configure client certificates at the supported gateway/delegated layer if that is the authentication design. Bind SQL values, authorize each resource and serialize JSON instead of concatenating request text into JSON or HTML.

### Documentation References
- [Securing REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_security)
- [InterSystems security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSEC_intro)
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)

## 4. Documents REST services

### Key Points
- Document resources, methods, schemas, authentication, errors and examples.
- Keep the API contract synchronized with the implementation and supported version.
- Explain compatibility and deprecation so clients can plan changes.

### Source Theory

#### 5. Documents REST services effectively

#### Key Points

- **OpenAPI specification**: Self-documenting contract with descriptions, examples, and schemas
- **Swagger UI integration**: Interactive documentation from OpenAPI spec JSON endpoint
- **Description fields**: Add detailed documentation to operations, parameters, and responses
- **Examples and schemas**: Include request/response examples in OpenAPI specification
- **Discovery endpoints**: Use /api/mgmnt to expose specifications programmatically

#### Detailed Notes

##### Overview

Effective REST API documentation is critical for developer adoption, maintenance, and long-term success. InterSystems IRIS's specification-first approach inherently supports comprehensive documentation through the OpenAPI 2.0 specification format. The specification serves as both executable contract and human-readable documentation.

##### OpenAPI Description Fields

Developers should populate all description fields throughout the OpenAPI specification, including the **info object** (API overview, version, contact information, license), **operation objects** (what each endpoint does, expected behavior, edge cases), **parameter objects** (purpose of each parameter, valid value ranges, default values), **response objects** (success and error scenarios, status codes, response structures), and **schema objects** (data models, field meanings, constraints). The x-ISC extensions used by InterSystems should also be documented for maintainers.

##### Swagger UI Integration

Once the specification is complete, Swagger UI provides interactive documentation that developers can access through web browsers. To set up Swagger UI, organizations can host their own instance or use the public Swagger Editor online. The documentation displays all endpoints organized by tags, shows HTTP methods with appropriate color coding, allows developers to execute test requests directly from the documentation, displays request/response examples with syntax highlighting, and shows parameter requirements and data types.

##### Accessing Specifications Programmatically

InterSystems IRIS exposes OpenAPI specifications through the GET /api/mgmnt/v2/:namespace/:application endpoint, which returns the complete specification in JSON format. This endpoint can be used directly with Swagger UI by entering the URL in the Swagger UI explorer box. For static documentation, third-party tools can generate HTML, PDF, or Markdown documentation from OpenAPI specifications, useful for offline distribution or embedding in larger documentation sets.

##### Documentation Best Practices

Additional documentation best practices include maintaining a changelog in the info.description field tracking API version changes, using meaningful operationId values that describe operations clearly, providing realistic examples in parameter and response descriptions, documenting all possible HTTP status codes including error conditions, explaining authentication requirements explicitly, including rate limiting and quota information if applicable, providing code examples for common operations in multiple languages, and maintaining separate specifications for different API versions. The specification class itself should include ObjectScript comments explaining complex business logic in the implementation class, particularly database query optimization, data transformation rules, and error handling strategies. For manually-coded REST services without specification classes, developers can still generate OpenAPI specifications using the API management tools for documentation purposes. Organizations should establish documentation review processes, ensuring specifications are updated when endpoints change, reviewing documentation for clarity and completeness before releases, and gathering feedback from API consumers to improve documentation quality. Well-documented REST services reduce support burden, accelerate developer onboarding, minimize integration errors, and improve overall API adoption rates.

#### Documentation References

- [Providing Documentation for a REST Service](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_discover#GREST_discover_document)
- [OpenAPI 2.0 Specification](https://swagger.io/specification/v2/)
- [Swagger UI Tools](https://swagger.io/tools/swagger-ui/)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Three-class architecture**: Understand specification (.spec), dispatch (.disp), and implementation (.impl) roles
2. **Spec-first vs code-first**: Know when to use each approach and their tradeoffs
3. **OpenAPI 2.0 structure**: Understand info, paths, operations, parameters, responses, and x-ISC extensions
4. **API management tools**: Know capabilities of /api/mgmnt, ^%REST, and %REST.API
5. **OAuth 2.0 implementation**: Configure resource server, delegated auth, and ZAUTHENTICATE routine
6. **RBAC with x-ISC_RequiredResource**: Specify endpoint-level authorization in OpenAPI spec
7. **Documentation workflow**: Generate interactive docs with Swagger UI from OpenAPI specifications

#### Common Exam Scenarios:

- Choosing between specification-first and manually-coded REST service approaches
- Implementing OAuth 2.0 authentication for REST services with ZAUTHENTICATE routine
- Adding role-based authorization to specific REST endpoints using x-ISC_RequiredResource
- Using /api/mgmnt service to create REST services from OpenAPI specifications
- Modifying implementation class methods with %REST.Impl utility methods
- Configuring web applications for REST services with proper security settings
- Generating and hosting documentation using Swagger UI and OpenAPI specifications
- Troubleshooting dispatch class regeneration and implementation class preservation

#### Hands-On Practice Recommendations:

- Create REST service using /api/mgmnt POST endpoint with OpenAPI 2.0 specification
- Implement business logic in implementation class using %SetStatusCode() and %WriteResponse()
- Configure OAuth 2.0 resource server and create ZAUTHENTICATE routine for token validation
- Add x-ISC_RequiredResource properties to OpenAPI specification for endpoint authorization
- Use ^%REST routine from terminal to list and manage REST services
- Generate interactive documentation using Swagger UI with /api/mgmnt GET endpoints
- Modify specification class parameters (CONTENTTYPE, CONVERTINPUTSTREAM) and observe effects
- Practice manually-coded REST service creation by extending %CSP.REST with URLMap
- Implement CORS support by adding x-ISC_CORS property to specification class
- Test REST services with Postman including authentication headers and various HTTP methods

#### Key Class Methods to Remember:

- **%REST.Impl methods**: %SetStatusCode(), %SetHeader(), %WriteResponse(), %ReportRESTError(), %CheckAccepts()
- **%REST.API methods**: CreateApplication(), UpdateApplication(), DeleteApplication(), GetAllRESTApps()
- **Web application settings**: Enable REST, configure dispatch class, set authentication methods

#### Important Parameters and Properties:

- **CONTENTTYPE**: Default content type for REST service (usually "application/json")
- **CONVERTINPUTSTREAM**: Whether to convert input to Unicode (default 1)
- **CHARSET**: Response character set (usually "utf-8")
- **SECURITYRESOURCE**: Class-level resource requirement for authorization
- **x-ISC_RequiredResource**: OpenAPI extension for endpoint-level authorization
- **x-ISC_ServiceMethod**: Override implementation method name in OpenAPI spec
- **x-ISC_CORS**: Enable cross-origin resource sharing in OpenAPI spec

#### Security Best Practices:

- Always use HTTPS in production for encrypted credential transmission
- Implement OAuth 2.0 for public-facing APIs and microservices
- Use x-ISC_RequiredResource for fine-grained endpoint protection
- Configure web application authentication methods appropriately
- Regularly rotate JWT signing keys and implement token expiration
- Log authentication failures for security monitoring
- Never embed credentials in URLs or client-side code

### Detailed Notes
An API description should make it possible for a consumer to understand how to call the service without reading implementation code. Document request and response schemas, required headers, authorization, status codes, validation rules, pagination, idempotency and error shapes as applicable.

Use an OpenAPI specification when it fits the team's workflow, and keep it versioned with the source. Generated documentation is useful only when the contract is accurate and current. Record examples that reflect real supported behavior, but never put production secrets or private data in them.

#### Treat the API description as a versioned contract

A consumer needs the method, path, required parameters, request schema, response schema, authentication requirements, and error responses. Document examples for success and validation failure; an endpoint with only a route name is not enough to build a client. Keep the OpenAPI version compatible with the IRIS generator or tooling in use, and verify that generated classes match the specification.

A compatible change may add an optional response field. Removing a required field, changing its meaning, or narrowing an accepted value can break consumers. Version a breaking change or provide a migration window, then measure which clients still use the old contract before removal. Compare the deployed route and response with the published spec in an integration check; a document that says `201` while runtime returns `200` is drift. Document whether an error includes a stable application code and whether a retry is safe. Keep examples free of real personal data and secrets. The specification is a consumer contract, while class comments and internal documentation explain implementation and operations.

#### Worked example — Describe the example route as an API contract

A compact Swagger 2.0 fragment for the greeting route is:

```yaml
swagger: "2.0"
info:
  title: Demo greeting
  version: "1.0"
basePath: /demo-api
produces:
  - application/json
paths:
  /hello/{name}:
    get:
      parameters:
        - name: name
          in: path
          required: true
          type: string
          maxLength: 40
      responses:
        "200":
          description: A JSON greeting
        "400":
          description: Name exceeds the allowed length
```

This describes the teaching route, not a complete production security contract. Add response schemas in `definitions`, authentication/security definitions, 401/403 policies and consumer examples to match the deployed service. A create endpoint normally documents 201 plus its resource identifier/location; a GET normally returns 200. Keep method semantics, content types (JSON, text, multipart, binary where applicable), versioning, errors and pagination explicit. Use the IRIS generator's supported OpenAPI version rather than assuming any OpenAPI 3 document will import unchanged. Subroutes can delegate a resource group to another REST dispatch class.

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

### Visual recap

![T3.4 Glossary & Cheat Sheet | REST service; OpenAPI; IAM; Authentication; Authorization; Idempotency](visual-guide-glossary-01.png)

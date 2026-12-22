export const courseInfo = {
  id: 'iris-dev',
  title: 'InterSystems IRIS Development Professional',
  shortName: 'IRIS Development Professional',
  certificationUrl: 'https://www.intersystems.com/certifications/intersystems-iris-development-professional/',
  questionCount: 65,
  scoredQuestions: 62,
  unscoredQuestions: 3,
  durationMinutes: 150,
  passingPercent: 65,
  language: 'English',
  versionBasis: 'IRIS v2024.1 and later',
};

export const topics = {
  T1: 'Architecture',
  T2: 'Development Lifecycle',
  T3: 'Data Retrieval',
  T4: 'Code',
};

export const examAreaDescriptions = {
  T1: 'Choose storage, structures and lifecycle strategies that fit the application.',
  T2: 'Use development tools, source control and repeatable delivery workflows.',
  T3: 'Retrieve data with Python, SQL, database drivers and REST services.',
  T4: 'Write defensive, secure and transactionally correct code for concurrent workloads.',
};

export const guides = {
  'T1.1': [
    'Plan where data lives and how it grows, moves, recovers and stays protected. Keep namespaces, databases, mappings and deployment topology distinct in the design.',
    'Storage choices depend on workload shape, recovery objectives, security boundaries and operations. A mapping is routing configuration; mirroring does not replicate external files or replace tested backups.',
  ],
  'T1.2': [
    'Choose classes, indexes, streams and JSON structures from the data lifecycle and access patterns they need to support.',
    'Logical objects, SQL tables and globals are related but distinct interfaces. Check current class and storage definitions instead of guessing generated global layouts.',
  ],
  'T1.3': [
    'Compare object, relational and multidimensional access against the query and lifecycle requirements of the application.',
    'Performance depends on the data distribution, query shape, concurrency and environment. Measure a representative workload before treating one access path as universally faster.',
  ],
  'T2.1': [
    'Connect an editor to the intended IRIS server and namespace, then choose debugging, monitoring and execution tools for the question at hand.',
    'A debugger explains control flow; profiling and monitoring provide performance evidence. Background processes need status, monitoring and safe retry plans.',
  ],
  'T2.2': [
    'Build a release pipeline that checks source, configuration, integration behavior and production-scale properties before promotion.',
    'Configuration merge, `%UnitTest`, integration tests and load tests cover different risks. A passing build is not proof that a data migration or rollback is safe.',
  ],
  'T2.3': [
    'Keep reviewable source as the source of truth and make the edit, import, compile and deployment path explicit.',
    'Persistent class changes can affect schema, data and dependencies. Test and plan those effects separately from transferring source files.',
  ],
  'T3.1': [
    'Choose between Python running in the IRIS process and an external Python client using the integration that fits the workload.',
    'Embedded Python and external SDKs have different process, package and security requirements. Similar module names do not make their APIs interchangeable.',
  ],
  'T3.2': [
    'Treat JDBC or ODBC connectivity as an end-to-end path involving a driver, TLS configuration, identity and SQL permissions.',
    'Transport protection, peer validation, authentication and authorization solve different problems. Verify certificate behavior after configuration changes.',
  ],
  'T3.3': [
    'Use IRIS SQL features while distinguishing source-integrated Embedded SQL from runtime Dynamic SQL and client SQL.',
    'Bind values, review query plans and runtime evidence, and apply security checks that match the SQL execution model.',
  ],
  'T3.4': [
    'Design REST resources and contracts, choose an implementation workflow and define how the service validates and authorizes requests.',
    'Specification generation and API gateway policies do not replace application-specific validation, authorization or documentation.',
  ],
  'T4.1': [
    'Handle status values, SQL errors and exceptions deliberately, then use measured evidence to diagnose resource and performance problems.',
    'Memory, type and process limits depend on the target runtime. Check current documentation and validate boundaries instead of relying on remembered constants.',
  ],
  'T4.2': [
    'Protect data at rest and in transit, constrain identities and treat every external value as untrusted.',
    'Encryption, TLS, parameter binding and role/resource permissions address different threats. None removes the need for application authorization.',
  ],
  'T4.3': [
    'Use transactions to group database changes and understand which effects journaling and rollback cover.',
    'Database rollback does not reverse local variables or unrelated external side effects. Keep transaction scope clear and inspect the failure path.',
  ],
  'T4.4': [
    'Use application locks for cooperating code and understand SQL row, table and escalation behavior as separate mechanisms.',
    'Consistent lock ordering, bounded waits and short critical sections reduce contention. Lock scope should follow correctness and measured concurrency.',
  ],
};

const cases = {
  'T1.1': [
    { title: 'A mapping points to empty storage', setup: 'A namespace now maps ^Orders to a new database. The application cannot find records created before the mapping change.', observations: ['The namespace resolves matching global references through the new mapping.', 'The old database still contains the original nodes.', 'No migration or copy step was run.'], hint: 'Separate future name resolution from moving existing data.', example: 'The mapping changed routing; it did not migrate the old nodes. Plan and verify a data copy or move, then check mapping precedence.', reason: 'Mappings are configuration. Existing database contents remain where they are until an explicit data operation moves or copies them.', variation: ['The new database contains some orders, but the old database still has a subset. What should the cutover plan verify?', 'Reconcile the required key ranges, copy missing data with an application-safe procedure, validate counts and reads, then switch routing at a controlled boundary.'] },
    { title: 'A mirrored database has missing attachments', setup: 'After failover, order records are available but the attachment paths point to files absent on the new host.', observations: ['The business records are in an IRIS database included in the mirror.', 'The attachment bytes are stored in an external filesystem directory.', 'Only the IRIS database was replicated.'], hint: 'Trace where the bytes are actually stored.', example: 'The mirror covers selected IRIS databases. Add independent file replication and recovery, and keep a tested database backup plan.', reason: 'An external filesystem is outside database mirroring. Records and referenced files need coordinated recovery planning.', variation: ['A global stream is used for new attachments. Which backup scope should now include those bytes?', 'The content resides in an IRIS database, so include that database in backup and recovery scope and validate restore behavior.'] },
  ],
  'T1.2': [
    { title: 'The embedded value needs its own lifecycle', setup: 'A shipping address is stored inside an order. It has no separate ID, query workflow or lifecycle.', observations: ['The order is persistent and is opened as one business record.', 'The address fields are needed only as part of the order.', 'A developer proposes a separate persistent class for every address.'], hint: 'Ask whether the nested value has independent identity and persistence.', example: 'Model the address as a serial value embedded in the persistent order unless independent lifecycle requirements emerge.', reason: 'Serial classes represent embedded values; persistent classes are appropriate when independent persistent identity and row access are required.', variation: ['Customers must now share one address record and update it independently. What changes?', 'Evaluate an independently persistent address model and define its identity and update semantics; the original embedded-value assumption no longer holds.'] },
    { title: 'The attachment is absent from database recovery', setup: 'A PDF is written to an external file stream. After restoring the IRIS database, the row exists but the file is missing.', observations: ['The application stores PDF bytes, not text.', 'The file stream path is outside the database.', 'The backup process copied only IRIS databases.'], hint: 'Compare byte-oriented versus text streams and database versus filesystem storage.', example: 'Use a global binary stream when the bytes must participate in IRIS database backup, or keep the file stream and add a separate filesystem recovery plan.', reason: 'A file stream stores content externally. A global binary stream is a database-backed option for raw binary content.', variation: ['The content is a large UTF-8 note and must be included in the database backup. Which stream family is appropriate?', 'Evaluate a global character stream for text content and confirm encoding and backup requirements.'] },
  ],
  'T1.3': [
    { title: 'A cube question is forced into row access', setup: 'An analyst asks for measures sliced by product, month and region. The proposed endpoint loads every object and totals values in application code.', observations: ['The request is multidimensional analysis over a large data set.', 'The same measures are queried repeatedly across dimensions.', 'The current design duplicates aggregation work for each request.'], hint: 'Match the query shape to the analytics model.', example: 'Evaluate an MDX/cube model and compare its build, freshness and storage cost with the current row-by-row approach.', reason: 'MDX targets multidimensional analytic questions; object access and SQL may serve different workloads.', variation: ['The measure must reflect writes immediately and only a few rows are involved. What should be reconsidered?', 'Compare direct SQL or object access for the freshness and small-result requirement; do not assume a cube is always the fit.'] },
    { title: 'A transfer leaves an incomplete ledger', setup: 'A transfer changes the source account, then the ledger insert fails. The application returns an error but the balance remains changed.', observations: ['Both database operations are part of one business action.', 'They execute in separately committed steps.', 'The second operation fails after the first commit.'], hint: 'Identify the atomic unit of work.', example: 'Place both database changes in one transaction, check each result and roll back if a required step fails.', reason: 'Separate commits permit partial completion. A transaction makes related database changes commit or roll back together.', variation: ['The workflow also sends an email after the database update. Does database rollback recall the email?', 'No. Delay the external action until the database outcome is known or design an outbox/compensation pattern.'] },
  ],
  'T2.1': [
    { title: 'The edit reached the wrong namespace', setup: 'A local VS Code class compiles successfully, but the test data is not present and the expected service does not change.', observations: ['The workspace is client-side.', 'The connection shows a shared development server.', 'The selected namespace differs from the intended test namespace.'], hint: 'Follow the editor connection all the way to its target namespace.', example: 'Select and verify the intended server and namespace before compiling or running tests.', reason: 'A successful compile in the wrong namespace does not validate the application environment you meant to change.', variation: ['The namespace is correct but the debugger starts a different entry routine. What should be checked?', 'Review the debug configuration and active source file/entry point, then reproduce the intended call path.'] },
    { title: 'The report job vanished after its caller returned', setup: 'A request starts a JOB process. The HTTP response says “started,” but there is no record of completion or failure.', observations: ['The report duration is unpredictable.', 'The child process can fail after the request ends.', 'The application stores no durable progress or operator status.'], hint: 'A process start and a managed background-work lifecycle are different.', example: 'Add durable job identity/status, monitoring and idempotent retry behavior, or use a managed task/production pattern.', reason: 'A detached process alone does not provide durable queueing, exactly-once completion or useful failure reporting.', variation: ['The job only needs to run once each night and operations needs a schedule. What feature should be evaluated?', 'Evaluate the Task Manager or an interoperability production with ownership, monitoring and retry requirements.'] },
  ],
  'T2.2': [
    { title: 'The same image has different instance requirements', setup: 'The same IRIS image is deployed to test and staging, but each requires different services and namespace settings.', observations: ['The image should remain repeatable.', 'Instance settings are currently applied by hand.', 'The team cannot reproduce the configuration from source.'], hint: 'Keep image artifacts and declarative instance configuration distinct.', example: 'Use reviewed CPF merge files for environment-specific settings and store secrets in protected deployment configuration.', reason: 'Configuration merge makes CPF changes declarative and repeatable without embedding environment secrets in the image.', variation: ['One setting is sensitive and cannot be committed. Where should it come from?', 'Load the secret from the deployment platform secret store and reference it at runtime rather than storing it in the image or source.'] },
    { title: 'The release changed class, API and configuration', setup: 'A release renames a persistent field, changes an API response and disables a service in CPF.', observations: ['Old clients may still run during staged rollout.', 'Stored rows use the previous schema.', 'The configuration change can affect service availability.'], hint: 'Treat schema, API and configuration as related but distinct migration surfaces.', example: 'Test compatibility with representative data, validate permissions and config, and define recovery for data changes that a code rollback cannot reverse.', reason: 'A release can alter persistent data, clients and operations. One generic “rollback” is not enough for every effect.', variation: ['The schema change is backward-compatible and old clients must run during rollout. What should the pipeline verify?', 'Test both old and new application versions against the transitional schema and document when cleanup is safe.'] },
  ],
  'T2.3': [
    { title: 'A source conflict lost one developer’s change', setup: 'Two branches modify the same class. One branch is imported over the other without comparing the definitions.', observations: ['Both edits are valid on their own.', 'The resulting class contains only one change.', 'No merge review or combined test was recorded.'], hint: 'Use the source diff to reconcile intent before compilation.', example: 'Review and merge both edits, then compile and test the combined source in the target namespace.', reason: 'A blind import can overwrite valid work; compilation alone cannot recover a discarded change.', variation: ['One edit changes a persistent property and the other changes its validation. What else should be tested?', 'Test old stored data, validation behavior and dependent SQL/application paths against the merged class.'] },
    { title: 'Source arrived but does not compile', setup: 'The source-control tool reports successful import. The application still runs the old behavior.', observations: ['The source files were transferred.', 'The target namespace did not compile the changed class.', 'No test followed the transfer.'], hint: 'Separate transfer from compile and runtime validation.', example: 'Compile in the intended namespace, resolve errors, then run relevant unit and integration tests.', reason: 'Import success proves delivery, not compilation or behavior.', variation: ['Compilation succeeds but an integration test fails due to a missing permission. What is the next review area?', 'Check effective resource/SQL privileges and target environment configuration in addition to the source change.'] },
  ],
  'T3.1': [
    { title: 'A local module is missing on the server', setup: 'A Python package imports in a developer virtual environment but fails in an Embedded Python method.', observations: ['The method runs in the IRIS process.', 'The developer installed the package only in a local virtual environment.', 'The server runtime is configured separately.'], hint: 'Trace which Python interpreter and package path the server uses.', example: 'Check the configured Embedded Python runtime, supported version and package installation on the IRIS host.', reason: 'Embedded Python uses its configured server runtime; local package installation is not automatically visible there.', variation: ['The package requires a Python version unsupported by the target IRIS release. What should change?', 'Use a supported runtime/package version or choose an external Python integration that can own the required environment.'] },
    { title: 'Two iris modules have similar names', setup: 'An external SDK example is copied into a class that uses Embedded Python.', observations: ['The external client SDK and Embedded Python both expose an `iris` module.', 'The code expects client connection methods.', 'The server class runs inside the IRIS process.'], hint: 'The process location determines which module API is relevant.', example: 'Use the Embedded Python module reference for code inside IRIS; use the SDK docs for an external client process.', reason: 'The two modules are distinct APIs and are not interchangeable based on their names.', variation: ['The Python service must keep its own packages and run independently of IRIS. Which architecture should be evaluated?', 'Evaluate an external client with DB-API, ODBC or Native API according to the required access and deployment boundary.'] },
  ],
  'T3.2': [
    { title: 'TLS succeeds without trusted server identity', setup: 'A JDBC session is encrypted, but the client accepts any certificate presented by the endpoint.', observations: ['Traffic is encrypted.', 'The client does not validate the certificate chain.', 'The expected server name is not checked.'], hint: 'Encryption and peer identity are separate parts of TLS configuration.', example: 'Configure trusted certificates and identity validation in the client and verify the server TLS configuration.', reason: 'Encryption without validating the peer can protect a connection to an impostor.', variation: ['The server certificate is rotated and clients fail. What should be reconciled?', 'Update the intended trust chain and confirm certificate identity and driver settings without disabling validation.'] },
    { title: 'The reporting account can also administer IRIS', setup: 'An ODBC report needs SELECT access but connects using a broad administrative account.', observations: ['The report only queries a small set of tables.', 'The account can alter unrelated system configuration.', 'Credentials are shared by several jobs.'], hint: 'Match the identity privileges to the report requirements.', example: 'Create a dedicated service identity and grant only required SQL permissions and resources.', reason: 'Least privilege limits the damage from credential loss or query defects; TLS does not reduce account authority.', variation: ['A second job needs write access to one table. Should it share the reporting account?', 'Prefer a separate identity with the narrow write permission for that job and its own protected credentials.'] },
  ],
  'T3.3': [
    { title: 'A table name comes from a request', setup: 'A Dynamic SQL statement binds a customer ID but concatenates the caller’s table name directly into the query.', observations: ['The ID is treated as a value parameter.', 'The table name changes SQL structure.', 'The request can supply an unexpected identifier.'], hint: 'Bind data values and validate identifiers as an allow-listed choice.', example: 'Map a public table choice to a fixed approved identifier; bind the customer ID separately.', reason: 'Ordinary SQL parameters protect values, not table or column identifiers that form statement structure.', variation: ['The sort direction is also supplied by the caller. How should it be handled?', 'Choose from a fixed `ASC`/`DESC` allow-list; do not concatenate arbitrary request text.'] },
    { title: 'The Embedded SQL caller has no business check', setup: 'An authenticated user reaches a method containing Embedded SQL that updates a record.', observations: ['The connection is authenticated.', 'The method does not check the user’s role or record scope.', 'The update uses a bound host variable.'], hint: 'Injection safety, identity and authorization are separate checks.', example: 'Add the relevant application/business authorization and `%CHECKPRIV` use where appropriate.', reason: 'Embedded SQL does not itself enforce SQL privileges in the same way as Dynamic SQL and external SQL clients.', variation: ['The same operation moves to Dynamic SQL. Can business authorization be removed?', 'No. SQL security applies according to the active context, but business-level access rules still need enforcement.'] },
  ],
  'T3.4': [
    { title: 'The gateway is expected to validate business fields', setup: 'IAM forwards a request to an IRIS endpoint. A negative quantity reaches application logic because the service does not validate it.', observations: ['The gateway governs HTTP traffic.', 'The service accepts a business payload.', 'No endpoint-level quantity rule exists.'], hint: 'Separate gateway traffic policies from the application data contract.', example: 'Validate the request schema and business rule in the service, then return a controlled client error.', reason: 'API gateway policies do not automatically implement application-specific validation or authorization.', variation: ['A field is syntactically valid but the caller cannot access the referenced account. What extra check is needed?', 'Authorize the caller for that account and operation before returning or changing its data.'] },
    { title: 'Response behavior changed but the contract did not', setup: 'A deployed endpoint renames a response field, while its versioned OpenAPI description still documents the old name.', observations: ['Existing clients compile against the old contract.', 'The server returns the new field only.', 'No deprecation or version notice exists.'], hint: 'Compare the live behavior with the consumer-facing contract.', example: 'Update the versioned schema and examples, then define compatibility/versioning guidance for clients.', reason: 'Documentation that differs from runtime behavior is not a reliable API contract.', variation: ['Can the old response field remain temporarily while clients migrate?', 'If safe for the product contract, support both during a planned deprecation window and document removal timing.'] },
  ],
  'T4.1': [
    { title: 'A failed operation returns a status, not an exception', setup: 'A save method returns an error `%Status`. The caller ignores it and reports the record as saved.', observations: ['The operation returned normally.', 'Its status indicates failure.', 'No exception was thrown.'], hint: 'Check every result channel documented by the called API.', example: 'Test the status and stop or recover before reporting success.', reason: 'A returned status can signal failure without an exception; control flow alone does not prove success.', variation: ['The operation throws after opening a transaction. What should the handler inspect?', 'Handle the exception at a deliberate boundary, clean up, determine transaction outcome and return a truthful error.'] },
    { title: 'The report retries and duplicates work', setup: 'A background report writes a result, crashes before recording completion and is restarted from the beginning.', observations: ['The first run produced some side effects.', 'The retry cannot tell which items finished.', 'Repeated writes create duplicates.'], hint: 'A retry needs an idempotency or progress boundary.', example: 'Record durable progress or make each output operation idempotent before enabling retries.', reason: 'Starting the process again does not guarantee that earlier work was undone or that it ran only once.', variation: ['The job processes independent records. What progress model may help?', 'Persist a checkpoint or per-record completion state and make repeated processing safe.'] },
  ],
  'T4.2': [
    { title: 'The backup media contains readable data', setup: 'A database disk containing sensitive records may be removed from a secured server.', observations: ['The database files contain the protected records.', 'A separate backup process copies database files.', 'The encryption key is stored beside the data.'], hint: 'Review both encryption and key custody across every copy.', example: 'Use database encryption and keep key material managed separately; verify backup and recovery coverage for related files.', reason: 'Encryption can protect database blocks at rest, but a key stored with the data may defeat the protection and other copies need review.', variation: ['Only one sensitive field needs extra protection in an otherwise accessible database. What finer-grained option is available?', 'Evaluate data-element encryption for that field and plan its key lifecycle alongside database access controls.'] },
    { title: 'A caller chooses a server-side method', setup: 'A REST request contains a class and method name, and the server dynamically invokes the supplied target.', observations: ['The request is remotely controlled.', 'The server can invoke more methods than the API intends.', 'Authentication succeeds but the action is not allow-listed.'], hint: 'Identity does not make an arbitrary executable target safe.', example: 'Map external action names to fixed reviewed operations and validate each argument.', reason: 'Unrestricted dynamic dispatch can expose a remote code execution path even for authenticated callers.', variation: ['An allow-listed operation accepts a file path. What still needs validation?', 'Constrain the path to an approved directory and validate normalization, permissions and expected file type.'] },
  ],
  'T4.3': [
    { title: 'The database rolled back but the local value remains', setup: 'A global update is reversed after an error, but a local variable still contains the attempted new value.', observations: ['The database update was in an active transaction.', 'Rollback occurred after a later operation failed.', 'Local process variables were assigned before the failure.'], hint: 'Check which state is transactional and which state belongs to the process.', example: 'Discard or recompute local values after rollback before returning them to the caller.', reason: 'Database rollback reverses transactional database updates, not local variable assignments.', variation: ['The method also wrote a file before rollback. What must the design add?', 'Use coordination or a compensating action because the database transaction cannot remove an external file write.'] },
    { title: 'A nested operation must undo only its own writes', setup: 'A callee starts a nested transaction and fails. The caller still has work in its outer transaction.', observations: ['The outer transaction is active.', 'The callee owns a nested level.', 'The callee failure should not erase the caller’s earlier work.'], hint: 'Use the rollback scope that matches the transaction level.', example: 'Roll back one nested level with `TROLLBACK 1`, then return failure so the caller can decide about the outer scope.', reason: 'A plain `TROLLBACK` rolls back the full active transaction; `TROLLBACK 1` targets the current nested level.', variation: ['The caller decides that the entire business operation must fail. What should it do?', 'The caller can roll back its outer transaction after receiving the callee failure.'] },
  ],
  'T4.4': [
    { title: 'A process bypasses the shared lock convention', setup: 'Process A acquires `^OrderLock(orderID)` before changing ^Orders. Process B writes the same node without requesting the lock.', observations: ['The lock name is identical for cooperating code.', 'Process B never asks IRIS for that lock.', 'Both processes can reach the global.'], hint: 'A lock coordinates participants; it is not an access-control rule.', example: 'Make every competing code path acquire and release the same lock convention, or use a suitable data integrity mechanism.', reason: 'An application lock cannot block code that bypasses it.', variation: ['A SQL update path also changes the record. What should be considered?', 'Review SQL row locking and transaction behavior; application locks only coordinate code that explicitly participates.'] },
    { title: 'Many SQL row locks become a broader lock', setup: 'A batch updates many rows in one transaction and starts blocking unrelated updates on the same table.', observations: ['The transaction holds row locks as it updates records.', 'A configured lock threshold is reached.', 'The locking scope becomes broader.'], hint: 'Compare the number of lock entries with the range of data that is now protected.', example: 'Review transaction size, the configured threshold and concurrency; a table lock reduces lock-table pressure but broadens contention.', reason: 'SQL lock escalation can trade many fine-grained locks for a broader lock, changing how unrelated work waits.', variation: ['Only a few specific rows need modification. What is the first scope to evaluate?', 'Prefer targeted row-level locking when correct, and verify actual plan and transaction behavior under concurrency.'] },
  ],
};

export const reviewScenarios = Object.fromEntries(Object.entries(cases).map(([topic, scenarios]) => [topic,
  scenarios.map(({ title, setup, observations, example, reason }) => ({ title, setup, observations, example, reason }))]));

export const caseFocus = Object.fromEntries(Object.entries(cases).map(([topic, scenarios]) => [topic,
  scenarios.map(scenario => scenario.hint)]));

export const variations = Object.fromEntries(Object.entries(cases).map(([topic, scenarios]) => [topic,
  scenarios.map(scenario => scenario.variation)]));

export const studyExamples = {};
export const diagramExamples = {};

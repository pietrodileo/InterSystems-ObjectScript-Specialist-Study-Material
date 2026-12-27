# T2.3: Uses Source Control

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Compares source-control workflows

### Key Points
- Source control tracks reviewable source changes; a running namespace contains compiled runtime state.
- Compare server-side control, client workspaces and automated export/import with team needs.
- Keep generated artifacts, secrets and environment-specific files out of inappropriate commits.

### Source Theory

**Concepts in context.** The **source of truth** is the canonical versioned representation from which a release is built. Importing source targets a specific **target namespace**, where **compilation** transforms class or routine definitions into executable IRIS code. Compilation confirms that definitions can be processed; it does not prove that the resulting application works with existing data. A **schema migration** is a planned change to stored data or its relational structure, so it needs representative-data checks, dependency and compatibility review, and a recovery plan in addition to source review.


#### 1. Understands source control system integration options (client-side vs. server-side)

#### Key Points

- **Client-Side Integration**: VS Code and IDEs manage source files locally with Git workflows
- **Server-Side Integration**: %Studio.SourceControl hooks execute on IRIS server during compile/save
- **REST API Foundation**: Source Code File REST API enables modern client-side tooling
- **Hybrid Approach**: Combine client Git repositories with server-side validation hooks
- **Development Models**: Server-first (traditional) vs. client-first (modern) development patterns

#### Detailed Notes

##### Overview

InterSystems IRIS supports two primary source control integration architectures, each with distinct characteristics and use cases.

##### Client-Side Integration

- **Tools**: VS Code with the ObjectScript extension using the Source Code File REST API
- **Workflow**: Developers maintain Git repositories on their local workstations, edit code in text editors, and synchronize changes to IRIS
- **REST API Methods**: GetDoc, PutDoc, GetDocNames, and Compile for retrieving, updating, and compiling code remotely
- **Benefits**: Aligns with contemporary development practices, supports standard Git workflows (branching, merging, pull requests)

##### Server-Side Integration

- **Framework**: %Studio.SourceControl class framework with hooks executing within the IRIS server
- **Event Hooks**: Intercept events such as before/after save, before/after compile, before/after delete, and check-in/check-out
- **Capabilities**: Direct access to IRIS internals, policy enforcement before allowing operations
- **Limitations**: Requires developers to work primarily within IRIS-centric tools

##### Hybrid Approach

- Developers use Git and VS Code for their daily workflow
- Server-side hooks provide additional validation, logging, or integration with enterprise systems
- Example: Client-side Git for version control with server-side hooks preventing deployment of classes without proper documentation

##### Choosing a Model

Development teams must choose their model based on:

- Team size
- Existing tooling
- CI/CD requirements
- Organizational standards

Modern IRIS development increasingly favors client-side integration due to its alignment with DevOps practices and cloud-native development patterns.

#### Documentation References

- [Source Code File REST API](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCF)
- [VS Code ObjectScript Extension](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO)
- [Source Control Hooks](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ASC)

### Detailed Notes
IRIS development can integrate with source control through server-side source-control hooks, client-side workspaces or a pipeline that exports and imports source. These approaches differ in where files are edited, how developers resolve conflicts, and when code is compiled. Choose one workflow that clearly defines the source of truth.

Review changes as text, build and test from versioned source, and retain a reproducible release artifact. Do not mistake a compiled class in a namespace for a complete source-control strategy. Protect secrets and generated files, and document the expected branch, namespace and deployment target.

#### Choose a workflow with a clear source of truth

In a client-side workflow, ObjectScript source lives in a repository workspace and is imported or compiled to the server. In a server-side workflow, source is edited on IRIS and then exported or committed through an approved process. Server-side hooks can enforce repository actions but do not by themselves guarantee that every developer has the same local build. A pipeline that imports versioned source into a clean instance can provide a repeatable deployment check.

For a team, choose one authoritative direction and make it visible: edit in the workspace, review a diff, commit source, and deploy from that commit. Do not let an untracked server edit silently become the production source. Keep generated or environment-specific files out of the repository unless they are deliberate inputs. Review class, routine, configuration, test, and migration changes together. A merge conflict in source should be resolved and compiled in a clean test namespace before deployment. Document how a developer refreshes from the repository and how an emergency server-side fix is exported back so the next deployment does not erase it.

#### Worked example — Make the source-to-server path reviewable

Use the client workflow to commit a changed `.cls` file, its tests and any nonsecret deployment merge. Review the diff, import to the target test namespace, compile and run checks. In a server workflow, configured `%Studio.SourceControl` hooks can validate or log save/compile/delete/check-in actions; they do not automatically make every server edit a Git commit.

The Source Code File REST API offers operations such as GetDoc, PutDoc, GetModifiedDocNames and Compile. Treat upload and compilation as separate outcomes and inspect both. For example, an automation should compare returned source hashes before overwriting, put the reviewed document, invoke compilation, then retain compilation errors and tests in its release record. Never resolve a class conflict by blindly taking the newer server file; resolve the source diff, compile the combined dependencies and verify behavior.

### Documentation References
- [Source control in InterSystems IRIS](https://docs.intersystems.com/irislatest/csp/docbook/Doc.View.cls?KEY=ASC)
- [VS Code workspaces and server connections](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO)

## 2. Imports class and schema changes safely

### Key Points
- Importing source and compiling it can affect dependencies, generated SQL schema and persistent data.
- Review the change set and compile in a representative non-production namespace first.
- Plan data conversion and compatibility separately from code-file import.

### Source Theory

#### 2. Implements mitigation strategies for updated class/schema imports

#### Key Points

- **Compilation Order**: Class compiler generates dependency lists and compiles dependencies first
- **Import Directive**: Use Import directive to resolve package dependencies during compilation
- **Incremental Compilation**: Compile modified dependencies automatically with /compile flag
- **Schema Conflicts**: Address table/column changes with $SYSTEM.SQL.Schema.ImportDDL() validation
- **Deployment Strategies**: Use $SYSTEM.OBJ.LoadDir() with flags for controlled imports
- **Rollback Protection**: Validate imports in test environments before production deployment

#### Detailed Notes

##### Overview

When importing updated classes and schema definitions into InterSystems IRIS, developers must implement strategies to mitigate risks associated with compilation dependencies, schema changes, and deployment failures.

##### Automatic Dependency Management

The class compiler automatically manages basic dependencies by:

- Generating a list of classes that must be compiled first
- Resolving inheritance hierarchies
- Determining storage structures for persistent classes

Complex scenarios require explicit management through Import directives and compilation flags.

##### Import Directive

- **Syntax**: `Import (Package1, Package2)` before the Class definition
- **Function**: Allows the compiler to resolve short class names by searching specified packages
- **Default Packages**: Current package, %Library, and User packages
- **Benefit**: Prevents compilation errors when classes reference other classes without fully qualified names

##### Compilation Flags

- **/compile**: Automatically compile modified dependencies
- **"ck"**: Compile with check compile
- **"d"**: Display output
- **"k"**: Keep source code

Use $SYSTEM.OBJ methods like Compile(), Load(), and CompileList() with these flags.

##### Schema-Related Challenges

- Persistent class changes affect underlying SQL tables and indices
- Conflicting changes (datatype modifications, adding required properties with existing data) can cause import failures

##### Mitigation Strategies

- Pre-validate schema changes using $SYSTEM.SQL.Schema.ImportDDL()
- Use Storage Default mechanism to customize class-to-storage mapping
- Implement data migration routines in %OnBeforeSave() or separate utility classes
- Test imports in non-production environments before production deployment

##### Deployment Best Practices

- Use $SYSTEM.OBJ.LoadDir() with flags "/compile/displaylog/displayerror"
- Maintain source control tags/branches corresponding to deployed versions
- Use GetModifiedDocNames REST API for hash-based change detection
- Export classes using $SYSTEM.OBJ.Export() for backup before major imports
- Maintain separate dev/test/prod environments with controlled promotion processes
- Implement automated testing that runs after imports

#### Documentation References

- [Class Compiler Basics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes_compiling)
- [Importing Packages](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_packages_import)
- [Loading and Compiling Code](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_compile)
- [Schema Evolution](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage_evolution)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Source Control Models**: Understand differences between client-side (REST API/Git) and server-side (%Studio.SourceControl hooks)
2. **REST API Methods**: Know key methods (GetDoc, PutDoc, GetDocNames, GetModifiedDocNames, Compile)
3. **VS Code Integration**: Understand how modern IDEs connect to IRIS using the Source Code File REST API
4. **Server-Side Hooks**: Recognize when server-side source control hooks execute (save, compile, delete operations)
5. **Compilation Dependencies**: Understand how the class compiler resolves dependencies and import directives
6. **Import Strategies**: Know how to use $SYSTEM.OBJ methods with appropriate flags for controlled imports
7. **Schema Changes**: Understand risks when importing updated persistent classes with schema modifications
8. **Rollback Protection**: Know techniques for validating imports and maintaining backup/recovery options

#### Common Exam Scenarios:

- Selecting appropriate source control integration approach for a development team
- Troubleshooting compilation errors related to package imports and dependencies
- Implementing deployment procedures that handle schema evolution safely
- Configuring VS Code connectivity to IRIS using the REST API
- Using GetModifiedDocNames to detect changed files and avoid conflicts
- Applying compilation flags to manage dependency updates during imports
- Designing rollback strategies for failed class/schema imports
- Distinguishing when to use client-side vs. server-side source control integration

#### Hands-On Practice Recommendations:

- Configure VS Code ObjectScript extension and connect to an IRIS instance
- Experiment with the Source Code File REST API using tools like Postman or curl
- Import classes using $SYSTEM.OBJ.Load() and CompileList() with various flags
- Create test scenarios that modify persistent class schemas and handle migration
- Use GetModifiedDocNames to track changes and implement change detection logic
- Practice export/import cycles with XML files as backup/recovery mechanism
- Implement simple %Studio.SourceControl subclass to understand server-side hooks
- Test deployment workflows across development, test, and production environments
- Use Import directives to resolve package dependencies in class definitions
- Validate schema changes using $SYSTEM.SQL.Schema methods before production import

#### Key Terms and Definitions:

- **Client-Side Integration**: Source control managed in developer workspace using Git and modern IDEs
- **Server-Side Integration**: Source control hooks executing within IRIS server during operations
- **Source Code File REST API**: HTTP REST API providing access to IRIS source code files for IDEs
- **GetDoc/PutDoc**: REST API methods to retrieve and update source code files remotely
- **GetModifiedDocNames**: REST API method returning file names with hash for change detection
- **%Studio.SourceControl**: Base class for implementing server-side source control hooks
- **Import Directive**: Class declaration directive specifying packages for short class name resolution
- **Compilation Flags**: Parameters like "ck", "d", "k" controlling compile behavior
- **Schema Evolution**: Process of modifying persistent class storage structures with existing data
- **$SYSTEM.OBJ**: System class providing methods for loading, compiling, and managing code
- **Storage Compiler**: Component determining storage structures for persistent/serial classes
- **Dependency Resolution**: Compiler process identifying and compiling dependent classes first
- **Incremental Compilation**: Compiling only modified classes and their changed dependencies
- **LoadDir()**: Method importing all source files from a directory with compilation options
- **Export/Import XML**: Backup/restore mechanism using XML file format for classes and routines

#### Important Configuration Points:

- REST API endpoint: `https://server:port/api/atelier/`
- API version paths: `/v1/` and `/v2/` for different API generations
- Authentication: Requires Authorization header with username/password credentials
- Content-Type: Must specify `application/json` for POST/PUT operations
- If-None-Match header: Enables conditional GET to retrieve only modified files
- Web application: REST API exposed through web app with %Api.Atelier dispatch class
- Compile flags: "/compile", "/displaylog", "/displayerror" for LoadDir operations
- Namespace context: All REST API calls specify target namespace in URL path

#### Risk Mitigation Checklist:

1. Always export classes to XML backup before major imports
2. Test schema changes in non-production environments first
3. Use GetModifiedDocNames hash values to detect concurrent modifications
4. Implement automated tests that run after imports to validate functionality
5. Maintain separate dev/test/prod environments with controlled promotion
6. Document dependencies and import order for complex class hierarchies
7. Use version control tags/branches corresponding to deployed versions
8. Validate DDL changes with $SYSTEM.SQL.Schema methods before import
9. Plan data migration strategies for persistent classes with existing data
10. Establish rollback procedures and practice recovery scenarios

### Detailed Notes
Class definitions can create or change SQL tables, properties, indexes, methods and storage behavior. Before importing a change, inspect its dependencies and generated effects. A successful source transfer does not prove that compilation succeeded or that existing data remains usable.

For schema changes, test against a copy with representative data and validate both old and new application paths when the rollout is staged. Prepare a backup and recovery plan for operations that alter stored data. Treat conflict resolution as a code review: do not overwrite a newer definition merely because it exists in the target namespace.

#### Import classes as schema changes

A persistent class definition may create or alter SQL tables, properties, indexes, storage layout, and methods. Before import, inspect the diff and dependencies, check whether the change is additive or destructive, and decide how existing rows will be populated or transformed. Compile in a disposable namespace with representative data and inspect the resulting SQL projection and indexes. A successful class compile does not prove that old data satisfies a new constraint or that a query still performs acceptably.

Use a migration plan for data transformations and keep a tested backup/restore point before irreversible changes. Import related classes in dependency order and stop if a compilation or migration status is an error. For a destructive column change, first verify all application versions no longer read it, then migrate and remove it in a later controlled step. Do not modify generated storage globals directly to “make the schema fit”; use supported class and SQL APIs. Record schema version and deployment order so an operator can tell which data shape is installed. Test both a fresh namespace and an upgrade from the previous release, because they exercise different paths.

#### Worked example — Import and compile with an explicit status gate

In a disposable namespace containing representative test data:

```objectscript
Set sc=$SYSTEM.OBJ.LoadDir("/workspace/src","ck",,1)
If $SYSTEM.Status.IsError(sc) {
    Do $SYSTEM.Status.DisplayError(sc)
} Else {
    Write "Source import and requested compilation succeeded",!
}
```

`ck` is an import/compiler flag string, not an operating-system command. Review the documented flags for the deployment. An individual compile can use `$SYSTEM.OBJ.Compile("Demo.Person","ck")` and must check its returned status too. Fully qualify referenced classes or use the class `Import` directive; `DependsOn`/`CompileAfter` can express ordering where required. Compilation success does not prove a schema migration is safe: inspect storage/schema changes, test old records and clients, and plan index rebuilds and data recovery. Keep logs plus a versioned source set and a tested data recovery point.

### Documentation References
- [Compiling classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_compile)
- [Persistent class storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage)
- [Source control in InterSystems IRIS](https://docs.intersystems.com/irislatest/csp/doc/Doc.View.cls?KEY=ASC)


![T2.3 — sections 1–2: Compares source-control workflows; Imports class and schema changes safely](visual-guide.png)

## Glossary & Cheat Sheet

- **Source of truth** — canonical versioned representation from which a release is built.
- **Compilation** — transformation of class or routine source into executable IRIS code.
- **Schema migration** — planned change to stored data or its relational structure.
- **Target namespace** — namespace in which imported definitions will be compiled or used.

### Visual recap

![T2.3 Glossary & Cheat Sheet | Source of truth; Compilation; Target namespace; Schema migration](visual-guide-glossary-01.png)

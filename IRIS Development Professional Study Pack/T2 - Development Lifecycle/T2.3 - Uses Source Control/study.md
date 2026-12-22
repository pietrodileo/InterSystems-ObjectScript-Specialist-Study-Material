# T2.3: Uses Source Control

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Compares source-control workflows

### Key Points
- Source control tracks reviewable source changes; a running namespace contains compiled runtime state.
- Compare server-side control, client workspaces and automated export/import with team needs.
- Keep generated artifacts, secrets and environment-specific files out of inappropriate commits.

### Detailed Notes
IRIS development can integrate with source control through server-side source-control hooks, client-side workspaces or a pipeline that exports and imports source. These approaches differ in where files are edited, how developers resolve conflicts, and when code is compiled. Choose one workflow that clearly defines the source of truth.

Review changes as text, build and test from versioned source, and retain a reproducible release artifact. Do not mistake a compiled class in a namespace for a complete source-control strategy. Protect secrets and generated files, and document the expected branch, namespace and deployment target.

### Documentation References
- [Source control in InterSystems IRIS](https://docs.intersystems.com/irislatest/csp/docbook/Doc.View.cls?KEY=ASC)
- [VS Code workspaces and server connections](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO)

## 2. Imports class and schema changes safely

### Key Points
- Importing source and compiling it can affect dependencies, generated SQL schema and persistent data.
- Review the change set and compile in a representative non-production namespace first.
- Plan data conversion and compatibility separately from code-file import.

### Detailed Notes
Class definitions can create or change SQL tables, properties, indexes, methods and storage behavior. Before importing a change, inspect its dependencies and generated effects. A successful source transfer does not prove that compilation succeeded or that existing data remains usable.

For schema changes, test against a copy with representative data and validate both old and new application paths when the rollout is staged. Prepare a backup and recovery plan for operations that alter stored data. Treat conflict resolution as a code review: do not overwrite a newer definition merely because it exists in the target namespace.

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

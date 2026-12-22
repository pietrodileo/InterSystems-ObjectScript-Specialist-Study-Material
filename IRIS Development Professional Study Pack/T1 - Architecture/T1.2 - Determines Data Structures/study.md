# T1.2: Determines Data Structures

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Distinguishes class roles

### Key Points
- Persistent classes represent stored objects and expose a relational table interface.
- Registered classes support runtime object behavior without implying persistent storage.
- Serial classes are intended to be embedded as values in other objects.

### Detailed Notes
Choose a class category from the required lifecycle. A persistent object can be saved and reopened through its generated object API and can be queried through SQL. A registered object can have properties and methods but does not acquire persistence merely because it is a class. A serial class describes values embedded within another object; it is not an independent persistent row by default.

These distinctions affect identity, storage, lifecycle and the available APIs. Review inheritance and the effective superclass chain when a class combines behavior. Do not infer persistence from a property declaration or from the fact that an object can be instantiated.

### Documentation References
- [Object-oriented programming and classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes)
- [Persistent objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)

## 2. Chooses indexes for access patterns

### Key Points
- Indexes accelerate selected lookup, ordering, uniqueness, or relationship checks at a write and storage cost.
- Standard, bitmap and bitslice indexes suit different data shapes and operations.
- Measure real queries and data distributions before adding or changing indexes.

### Detailed Notes
Start from the predicates and ordering used by important queries. A standard index can support value lookups and ordering; a bitmap index is suited to low-cardinality values and combinations of filters; a bitslice index can support certain numeric aggregate operations. Unique indexes can enforce a business key, while extent indexes support operations over a class's full set of rows.

Every maintained index adds storage and work when rows are inserted, updated or deleted. An index that exists is not proof that the optimizer will choose it: selectivity, statistics, query shape and runtime conditions matter. Inspect the plan and execution evidence with representative data.

### Documentation References
- [InterSystems SQL index types](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQLOPT_indices)
- [How InterSystems IRIS processes SQL statements](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)

## 3. Connects globals, objects, and SQL

### Key Points
- Globals are hierarchical persistent structures; objects and SQL expose higher-level models over stored data.
- A persistent class generally defines an extent that can be used as a table.
- A global's physical layout is an implementation detail unless the application deliberately owns that structure.

### Detailed Notes
An application can access persistent data through object methods or SQL. These interfaces support different operations and can be used together, but their semantics are not interchangeable. SQL queries project relational rows; object access works with object identity and behavior. Globals expose subscripted data and are important for low-level structures, but direct global manipulation can bypass class validation, callbacks, indexes and other invariants.

Design the stable contract first. Use globals directly when the application is intentionally managing a global structure, and use the persistent-class or SQL interfaces when those lifecycle and relational behaviors are required. Follow actual class storage definitions rather than guessing global names.

### Documentation References
- [Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_intro)
- [Persistent objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)
- [InterSystems SQL features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)

## 4. Chooses stream types

### Key Points
- Streams represent large text or binary content without treating the whole value as an ordinary scalar string.
- Global streams store content in IRIS databases; file streams store content in external files.
- Choose character or binary streams from the content and its encoding requirements.

### Detailed Notes
Use a character stream for text whose character encoding must be interpreted, and a binary stream for byte-oriented content such as an image or PDF. A global stream participates in database storage and backup design. A file stream places the content in the operating system's filesystem, so permissions, path availability, backup and replication need separate planning.

Streams are read through a cursor-like interface and can be written incrementally. A consumer that needs to read content again may need to rewind or create a new stream reference according to the API. Do not assume that global and file streams have the same operational recovery properties.

### Documentation References
- [Stream classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_streams)
- [Mirroring and external data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)

## 5. Uses IRIS JSON support

### Key Points
- Dynamic objects model JSON objects; dynamic arrays model ordered JSON arrays.
- Parsing and serialization are separate steps from validating an application's data contract.
- Use typed persistent classes when a stable schema, validation or relational mapping is needed.

### Detailed Notes
IRIS provides dynamic object and array APIs for working with JSON-shaped values without first defining a persistent class. They are useful for flexible request and response data, but the absence of a class schema does not make input trustworthy. Validate required fields, types, lengths, nested structure and allowed values before acting on a request.

For durable business data, consider whether an explicit class model provides better validation, relationships, indexing and SQL access. Converting between JSON and class data should preserve the application's intended null, missing-field and numeric semantics rather than relying on an assumed automatic mapping.

### Documentation References
- [Dynamic objects and arrays](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_dynamic)
- [Creating REST services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro)


![T1.2 — sections 1–3: Distinguishes class roles; Chooses indexes for access patterns; Connects globals, objects, and SQL](visual-guide-01.png)

![T1.2 — sections 4–5: Chooses stream types; Uses IRIS JSON support](visual-guide-02.png)

## Glossary & Cheat Sheet

- **Persistent class** — class whose instances have persistent storage and a relational table interface.
- **Registered class** — class whose objects participate in the runtime object model without persistence implied by the category.
- **Serial class** — class used to represent values embedded in another object.
- **Bitmap index** — index structure suited to filtering on values with relatively few distinct values.
- **Stream** — API for incrementally reading or writing large text or binary content.
- **Dynamic object / array** — JSON-shaped object or ordered collection without a fixed persistent class schema.

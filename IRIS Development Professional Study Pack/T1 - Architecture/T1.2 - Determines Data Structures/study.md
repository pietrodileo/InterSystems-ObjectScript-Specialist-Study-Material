# T1.2: Determines Data Structures

[Chapter contents](index.md) · [Practice quiz](quiz.md) · [Visual guide](visuals.md)

## 1. Distinguishes class roles

### Key Points
- Persistent classes represent stored objects and expose a relational table interface.
- Registered classes support runtime object behavior without implying persistent storage.
- Serial classes are intended to be embedded as values in other objects.

### Source Theory

**Concepts in context.** A **persistent class** gives its instances durable storage and a relational table interface. A **registered class** provides runtime object behavior without implying that instances are stored; a **serial class** represents a value embedded in a parent object and shares that parent’s persistence lifecycle. These roles differ in identity and storage, even though all are object classes. Choose a **bitmap index** for suitable filters over relatively few distinct values, while accounting for its storage and write-maintenance cost. A **stream** reads or writes large character or binary content incrementally. A **dynamic object / array** represents JSON-shaped key-value data or ordered values without a fixed persistent class schema; parsing JSON creates a structure but does not validate trust or business rules.


#### 1. Differentiates between registered objects, serial objects, and persistent classes

#### Key Points

- **Registered Objects (%RegisteredObject)**: Transient objects that exist only in memory without persistence
- **Persistent Classes (%Persistent)**: Objects saved to disk with full CRUD operations and SQL projection
- **Serial Objects (%SerialObject)**: Embedded objects serialized within parent persistent objects
- **Storage Location**: Registered (memory only), Serial (embedded in parent), Persistent (independent globals)

#### Detailed Notes

##### Overview

InterSystems IRIS provides three fundamental object class categories, each serving distinct architectural purposes.

##### Registered Objects (%RegisteredObject)

- **Nature**: Transient objects that exist only in memory during runtime
- **Capabilities**: Provide the core object interface including methods for creating instances, setting properties, and invoking instance methods
- **Limitation**: Cannot be saved to disk
- **Use Cases**: Ideal for temporary data structures, utility classes, and in-memory processing where persistence is not required

##### Persistent Classes (%Persistent)

- **Inheritance**: Extend %Persistent, which itself extends %RegisteredObject, inheriting all object interface capabilities
- **Persistence Interface**: Provides methods like %Save(), %OpenId(), %Delete(), and %Exists() for full CRUD operations
- **Storage**: Each persistent object instance is assigned a unique Object ID (OID) and stored in its own global node using a $List structure
- **SQL Projection**: Automatically projected to SQL tables, making them accessible through both object access and SQL queries
- **Default Storage**: Uses globals named with the class name appended with "D" for data and "I" for indexes

##### Serial Objects (%SerialObject)

- **Nature**: Special category designed for embedding within other objects
- **No Independent Identity**: Does not have an independent existence or unique OID
- **Storage**: Serialized and stored as part of parent object's data structure
- **Example**: An Address class defined as a serial object can be embedded in a Customer persistent class
- **SQL Projection**: Appear as multiple columns in the parent table, with column names formed by combining the property name, an underscore, and each embedded property name (e.g., Home_Street, Home_City)
- **Use Cases**: Ideal for complex data types that have no meaning independent of their parent entity

#### Documentation References

- [Object Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes_kinds)
- [Persistent Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj_intro)

### Detailed Notes
Choose a class category from the required lifecycle. A persistent object can be saved and reopened through its generated object API and can be queried through SQL. A registered object can have properties and methods but does not acquire persistence merely because it is a class. A serial class describes values embedded within another object; it is not an independent persistent row by default.

These distinctions affect identity, storage, lifecycle and the available APIs. Review inheritance and the effective superclass chain when a class combines behavior. Do not infer persistence from a property declaration or from the fact that an object can be instantiated.

#### Worked model: identity, value, and lifecycle

Use `Person` as a persistent class because a person must be saved and reopened by ID. Use `Address` as a serial value when it belongs to one person and is stored as part of that person; use a separate persistent `Address` only when it needs independent identity, sharing, and lifecycle. A registered helper such as `Formatter` has methods but no persistent identity. In memory, an object reference (OREF) points to a live object; a persistent ID identifies the saved record that can be reopened later. Those are related concepts, not interchangeable identifiers.

A safe creation walkthrough is: construct the `Person`, assign validated values, set the address value, call `%Save()`, inspect the returned `%Status`, and keep the generated ID only after success. A later request opens the record by ID and handles the not-found/status result before reading properties. Do not assume a failed `%Save()` throws an exception; status-returning APIs need explicit checks. A serialized embedded object does not usually have a separate ID to reopen, and keeping an OREF after a request does not make the object durable. Pick a class category from its identity, persistence, and relationship requirements, then check the class reference for exact method signatures and return values.

#### Worked example — Define serial values and persistent identity

Save these as two class files and compile in a disposable application namespace:

```objectscript
Class Demo.Address Extends %SerialObject
{
Property City As %String;
}
```

```objectscript
Class Demo.Person Extends %Persistent
{
Property Name As %String(MAXLEN = 100) [ Required ];
Property Address As Demo.Address;
}
```

Then use the Terminal:

```objectscript
Set p=##class(Demo.Person).%New()
Set p.Name="Ada",p.Address=##class(Demo.Address).%New()
Set p.Address.City="Rome"
Set sc=p.%Save()
If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) }
Else { Write "Saved ID: ",p.%Id(),! }
```

**Expected result:** the parent receives persistent identity; its serial address is embedded and has no independent persistent row ID. `%RegisteredObject` alone supplies in-memory object behavior. The reusable `Demo.Person` in the [container lab](../../examples/container-lab/README.md) is a smaller model for subsequent SQL/Python examples; use a fresh namespace when switching class definitions.

### Documentation References
- [Object-oriented programming and classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes)
- [Persistent objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)

## 2. Chooses indexes for access patterns

### Key Points
- Indexes accelerate selected lookup, ordering, uniqueness, or relationship checks at a write and storage cost.
- Standard, bitmap and bitslice indexes suit different data shapes and operations.
- Measure real queries and data distributions before adding or changing indexes.

### Source Theory

#### 2. Selects appropriate indexes for performance optimization

#### Key Points

- **Standard Indexes**: Ordered sets mapping property values to Object IDs for efficient lookups
- **Bitmap Indexes**: Use compressed bitstrings for low-cardinality columns and complex queries
- **Index Storage**: Stored in globals with "I" suffix, subscripted by index name and collated values
- **Performance Rule**: Index fields used in WHERE clauses to avoid full table scans

#### Detailed Notes

##### Overview

Index selection is critical for optimizing query performance in InterSystems IRIS.

##### Standard Indexes

- **Purpose**: Create an ordered mapping between one or more property values and the Object IDs of objects containing those properties
- **Global Structure**: Uses the class name with an "I" appended (e.g., ^MyApp.PersonI for MyApp.Person class)
- **Subscript Layout**:
- First subscript: Index name (allows multiple indexes in the same global)
- Second subscript: Collated data value (default SQLUPPER collation for case-insensitive sorting)
- Third subscript: Object ID
- **Benefit**: Enables rapid retrieval of objects matching specific criteria without scanning the entire extent

##### Bitmap Indexes

- **Structure**: Use compressed bitstrings where each bit position corresponds to an Object ID
- **How They Work**: For a given indexed value, the bitmap contains 1 for rows where that value is present and 0 where it is absent
- **Best For**: Low-cardinality columns (columns with few distinct values like State, Status, or Category) and complex queries combining multiple conditions
- **Bitstring Functions**: $Bit, $BitCount, $BitFind, $BitLogic for efficient logical operations (AND, OR) across multiple bitmap indexes
- **Limitation**: Only work with default storage structures using system-assigned numeric Object IDs

##### Index Selection Strategy

- **When to Index**: Fields frequently used in WHERE clauses, JOIN conditions, or ORDER BY clauses
- **Without Indexes**: The query optimizer must perform full table scans, examining every row to find matches
- **High-Cardinality Columns**: Use standard indexes for columns with many distinct values
- **Low-Cardinality Columns**: Consider bitmap indexes for columns with few distinct values
- **Overhead Awareness**: Indexes consume storage space and incur maintenance overhead during INSERT, UPDATE, and DELETE operations
- **Special Index Types**:
- IDKEY indexes: Define the unique identifier for objects
- Unique indexes: Enforce uniqueness constraints on specific fields or field combinations

#### Documentation References

- [Defining Indices](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persist_ch_indices)
- [Tuning SQL Performance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQLOPT)

### Detailed Notes
Start from the predicates and ordering used by important queries. A standard index can support value lookups and ordering; a bitmap index is suited to low-cardinality values and combinations of filters; a bitslice index can support certain numeric aggregate operations. Unique indexes can enforce a business key, while extent indexes support operations over a class's full set of rows.

Every maintained index adds storage and work when rows are inserted, updated or deleted. An index that exists is not proof that the optimizer will choose it: selectivity, statistics, query shape and runtime conditions matter. Inspect the plan and execution evidence with representative data.

#### Derive indexes from queries and rows

Suppose an order table has 100,000 rows, 5 statuses, 8,000 customers, and a creation date. A bitmap index can suit a low-cardinality field such as `Status`; a standard index can suit customer equality or ordered/range access. A compound index on `(CustomerID, CreatedAt)` can support a customer lookup followed by a date range because the leading key is useful to the access path. A compound order `(CreatedAt, CustomerID)` serves a different query shape. An index is not selected just because a column exists.

| Query shape | Candidate to investigate | Cost to include |
| --- | --- | --- |
| `Status = 'Open'` across many rows | bitmap or another suitable index | status distribution and update churn |
| `CustomerID = ?` | standard index | selectivity and write maintenance |
| customer plus date range | compound index with customer first | storage and insert/update cost |
| frequent insert, no filter | perhaps no extra index | avoid maintaining an unused structure |

These are candidates, not promises about the optimizer’s chosen plan. Unique means duplicate key values are rejected under the index’s definition; it is a data constraint as well as an access structure. Bitmap size does not follow from row cardinality alone: segment representation, key count, and implementation details matter. Measure representative plans and update cost before adding or dropping an index.

#### Worked example — Express index intent in class source

These declarations belong inside a persistent class with the corresponding properties:

```objectscript
Property Email As %String;
Property LastName As %String;
Property FirstName As %String;
Property Status As %String;
Index EmailKey On Email [ Unique ];
Index NameLookup On (LastName, FirstName);
Index StatusFilter On Status [ Type = bitmap ];
```

`EmailKey` enforces uniqueness as well as supporting lookups. `NameLookup` orders the compound key by LastName then FirstName. A low-cardinality Status is a bitmap candidate; a standard index is often a candidate for selective customer IDs or anchored prefixes such as `Email LIKE 'ada%'`. Verify the chosen plan and write cost. Bitslice indexes target certain numeric aggregate access patterns and are not interchangeable with bitmap indexes. Four distinct values alone do not determine exact index size: row IDs, distributions and actual storage matter. For existing data, use the supported index-build workflow and check duplicate-key failures before relying on a new unique index.

### Documentation References
- [InterSystems SQL index types](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQLOPT_indices)
- [How InterSystems IRIS processes SQL statements](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AGSOS)

## 3. Connects globals, objects, and SQL

### Key Points
- Globals are hierarchical persistent structures; objects and SQL expose higher-level models over stored data.
- A persistent class generally defines an extent that can be used as a table.
- A global's physical layout is an implementation detail unless the application deliberately owns that structure.

### Source Theory

#### 3. Understands relationships between globals, objects, and SQL

#### Key Points

- **Single Storage Model**: All three views access the same underlying global data structures
- **Global Structure**: Data stored in $List format, subscripted by Object ID in ^ClassNameD globals
- **SQL Projection**: Automatic table creation with columns matching properties, rows matching objects
- **Bidirectional Access**: Changes via objects, SQL, or globals immediately visible in all views

#### Detailed Notes

##### Overview

InterSystems IRIS implements a unique unified data architecture where globals, objects, and SQL are three different views of the same underlying multidimensional storage.

##### Object Storage Model

- **Storage Type**: Every persistent class that uses %Storage.Persistent (the default) stores object instances in global nodes
- **Storage Definition**: Automatically managed by the class compiler, determines how properties map to global structures
- **Default Naming**: Data is stored in a global named with the complete class name plus a "D" suffix (^MyApp.PersonD)
- **Node Structure**: Each object instance occupies a single global node subscripted by its Object ID
- **Property Storage**: All non-transient properties are stored within that node using a $List structure

##### SQL Projection

- **Automatic Table Creation**: Each persistent class becomes a table with the same name
- **Mapping**: Properties become columns, each object instance becomes a row
- **Object ID Access**: Becomes the table's ID column (also accessible as %ID or ROWID)
- **Bidirectional Definition**: Define classes first and get SQL tables automatically, or define tables via DDL and get persistent classes automatically
- **Identical Storage**: The storage structures are identical regardless of which approach you use

##### Access Method Consistency

- **Immediate Visibility**: Data inserted via SQL INSERT is immediately accessible via object methods like %OpenId(), and objects saved via %Save() are immediately queryable via SQL SELECT
- **Global Access**: Provides the lowest-level view with direct manipulation using SET, KILL, MERGE, $ORDER, and $QUERY

##### Choosing Access Methods

- **Object Access**: For transactional business logic with strong typing and encapsulation
- **SQL Access**: For set-based operations and reporting
- **Global Access**: For low-level optimization or specialized data structures

All three access methods maintain consistency because they operate on the same underlying storage.

#### Documentation References

- [Globals and Persistent Storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_storage)
- [SQL Projection of Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persist_ch_proj)

### Detailed Notes
An application can access persistent data through object methods or SQL. These interfaces support different operations and can be used together, but their semantics are not interchangeable. SQL queries project relational rows; object access works with object identity and behavior. Globals expose subscripted data and are important for low-level structures, but direct global manipulation can bypass class validation, callbacks, indexes and other invariants.

Design the stable contract first. Use globals directly when the application is intentionally managing a global structure, and use the persistent-class or SQL interfaces when those lifecycle and relational behaviors are required. Follow actual class storage definitions rather than guessing global names.

#### Follow one record through all three views

A persistent class defines object properties and generated SQL projection. Its compiled storage definition maps those properties to physical global nodes. SQL and object APIs can therefore view the same persisted record through different contracts:

| Layer | Example view of order `O-17` | Responsibility |
| --- | --- | --- |
| object API | `Order` instance with methods and status | application behavior and object lifecycle |
| SQL | row in projected `Order` table | joins, filtering, reporting, bulk data work |
| storage | generated global layout from compiled storage definition | physical persistence resolved by namespace/mapping |

Save through the class API, then select the same ID through SQL to confirm the projection. Inspect the class storage definition or generated mapping when diagnosing layout; never teach a generated global name as universal because package, storage definition, and configuration can vary. A raw `SET` to an implementation global can bypass validation, callbacks, index maintenance, and SQL invariants. It may make one global node look correct while the row projection or indexes remain inconsistent. Use supported object/SQL APIs for normal changes; if a repair must touch storage directly, follow a documented and reviewed recovery procedure.

#### Worked example — Read the same record as an object and a SQL row

Prerequisite: compile the lab's `Demo.Person` and save a row named Ada.

```objectscript
Set stmt=##class(%SQL.Statement).%New()
Set sc=stmt.%Prepare("SELECT ID,Name FROM Demo.Person WHERE Name = ?")
If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) }
Else {
    Set rs=stmt.%Execute("Ada")
    While rs.%Next() {
        Set p=##class(Demo.Person).%OpenId(rs.%Get("ID"))
        Write rs.%Get("Name")," / ",p.Name,!
    }
    If rs.%SQLCODE<0 { Write rs.%Message,! }
}
```

**Expected result:** SQL and the object show the same Name. Inspect the compiled class's Storage definition (`DataLocation`, `IdLocation`, `IndexLocation`) and namespace mappings to find the physical globals. Do not construct guessed names or modify generated data/index nodes directly: that can bypass validation, callbacks and index maintenance. Object relationship swizzling loads related objects on demand; an arbitrary global has no automatic SQL projection merely because it exists.

### Documentation References
- [Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_intro)
- [Persistent objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)
- [InterSystems SQL features](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_intro)

## 4. Chooses stream types

### Key Points
- Streams represent large text or binary content without treating the whole value as an ordinary scalar string.
- Global streams store content in IRIS databases; file streams store content in external files.
- Choose character or binary streams from the content and its encoding requirements.

### Source Theory

#### 4. Determines when to use stream data types appropriately

#### Key Points

- **Use Case**: Data exceeding string length limits (documents, images, videos, large text)
- **Stream Types**: Global streams (stored in database) vs. File streams (external files)
- **Character vs. Binary**: GlobalCharacter/FileCharacter for text, GlobalBinary/FileBinary for binary data
- **Temporary Streams**: TmpCharacter and TmpBinary for transient processing without persistence

#### Detailed Notes

##### Overview

Stream data types solve the problem of storing and manipulating data larger than standard string length limits in InterSystems IRIS. Streams are essential for handling large objects such as documents, images, videos, XML files, or any content that exceeds the maximum string size.

##### Stream Class Hierarchy

InterSystems IRIS provides six main stream classes, all inheriting from %Stream.Object which defines the common stream interface.

##### Global Streams

- **Classes**: %Stream.GlobalCharacter and %Stream.GlobalBinary
- **Storage**: Data within the database in global nodes
- **Chunking**: System automatically splits stream data into chunks smaller than 32KB and writes into sequential global nodes
- **Benefits**: Full database integration, backup, restore, mirroring, and transaction processing participation
- **Character Streams**: Handle text data with character encoding awareness
- **Binary Streams**: Handle raw binary data like images or PDFs
- **Use Cases**: When you need full database integration, transactional consistency, and manageable data volume

##### File Streams

- **Classes**: %Stream.FileCharacter and %Stream.FileBinary
- **Storage**: External files on the file system; database stores only a reference to the file path
- **Use Cases**: Extremely large objects, or when files need to be shared with external applications
- **Considerations**:
- Require careful backup procedures (both database and referenced files)
- Don't participate in database mirroring
- Introduce dependencies on file system paths and permissions

##### Temporary Streams

- **Classes**: %Stream.TmpCharacter and %Stream.TmpBinary
- **Purpose**: Provide stream interfaces for transient data that doesn't need persistence
- **Use Cases**: Processing pipelines, data transformations, building responses for web services

##### Common Stream Methods

- **Sequential Processing**: Read(), Write(), Rewind(), AtEnd()
- **Searching**: FindAt() for searching within streams
- **Error Handling**: Always check status return values and examine %objlasterror when setting Filename property

#### Documentation References

- [Working with Streams](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)
- [Stream Classes Reference](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?LIBRARY=%25SYS&CLASSNAME=%25Stream.Object)

### Detailed Notes
Use a character stream for text whose character encoding must be interpreted, and a binary stream for byte-oriented content such as an image or PDF. A global stream participates in database storage and backup design. A file stream places the content in the operating system's filesystem, so permissions, path availability, backup and replication need separate planning.

Streams are read through a cursor-like interface and can be written incrementally. A consumer that needs to read content again may need to rewind or create a new stream reference according to the API. Do not assume that global and file streams have the same operational recovery properties.

#### Choose the stream by content and durability

A PDF is bytes, so use a binary stream and preserve every byte; a UTF-8 note is text, so a character stream can interpret characters and encoding. A global stream stores its content in IRIS-managed database storage and participates in the corresponding database’s durability, backup, journaling, and mirror design. A file stream stores content outside that database, so filesystem ACLs, replication, and cleanup are separate responsibilities. Temporary streams suit short-lived intermediate work and should not be mistaken for durable records.

When processing a large object, use a bounded buffer and a loop: read a chunk, write or transmit the chunk, check the operation result, and stop at end-of-stream. Rewind or reopen before a second pass because a stream has a current position. For a file upload, validate size and media type, create a destination with controlled access, and remove partial output if a later operation fails. Do not call a full-content conversion for a multi-gigabyte payload merely because the stream API permits reading it. Keep the stream reference in the persistent object, and state whether the stream’s physical location is covered by the same restore and failover plan as the record.

#### Worked example — Write and rewind a database-backed text stream

In a disposable namespace:

```objectscript
Set note=##class(%Stream.GlobalCharacter).%New()
Set sc=note.Write("First line"_$Char(10)_"Second line")
If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) }
Else {
    Set sc=note.Rewind()
    If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) }
    Else { Write note.Read(5),! }
}
```

**Expected result:** `First`. In an application, check status results, attach the stream to the owning persistent object and check its save result. Use `%Stream.GlobalBinary` for PDF bytes; `%Stream.GlobalCharacter` for text. A `%Stream.FileBinary` holds content in an external file, so database backup/mirroring alone does not recover its bytes. Read large content in chunks, and define cleanup for abandoned streams. SQL BLOB/CLOB access and scalar string limits are different interfaces to account for.

### Documentation References
- [Stream classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_streams)
- [Mirroring and external data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config)

## 5. Uses IRIS JSON support

### Key Points
- Dynamic objects model JSON objects; dynamic arrays model ordered JSON arrays.
- Parsing and serialization are separate steps from validating an application's data contract.
- Use typed persistent classes when a stable schema, validation or relational mapping is needed.

### Source Theory

#### 5. Leverages JSON support in InterSystems IRIS

#### Key Points

- **Dynamic Entities**: %DynamicObject and %DynamicArray for runtime JSON structures without predefined schemas
- **Literal Constructors**: Use {} and [] syntax to create JSON objects and arrays inline
- **Serialization**: %ToJSON(), %FromJSON(), %FromJSONFile() for converting between JSON and objects
- **JSON Adaptor**: %JSON.Adaptor enables any class to export/import JSON with mapping parameters

#### Detailed Notes

##### Overview

InterSystems IRIS provides comprehensive native JSON support through multiple complementary approaches.

##### Dynamic Entities

- **Classes**: %Library.DynamicObject and %Library.DynamicArray
- **Flexibility**: Create and manipulate JSON structures at runtime without predefining schemas
- **Literal Constructors**: `set obj = {"name":"John", "age":30}` or `set arr = ["value1", "value2"]`
- **Dynamic Expressions**: Use parentheses for runtime evaluation, e.g., `{"date":($ZD($H,3))}`

##### Dynamic Entity Operations

**Property Access:**

- Dot syntax: `obj.name`
- Method syntax: `obj.%Get("name")`

**Modification:**

- `obj.age = 31` or `obj.%Set("age", 31)`
- `obj.%Remove("name")` to remove properties

**Array Operations:**

- `%Push()` and `%Pop()` for stack operations
- Methods can be chained for fluent interfaces

**Serialization:**

- `%ToJSON()`: Serialize dynamic entity to canonical JSON string
- `%FromJSON()` and `%FromJSONFile()`: Deserialize JSON strings or files back to dynamic entities

##### %JSON.Adaptor for Typed Classes

- **Purpose**: Enable any registered, serial, or persistent class to import and export JSON
- **Usage**: Add %JSON.Adaptor as a superclass
- **Methods Gained**: %JSONExport(), %JSONExportToStream(), %JSONExportToString(), %JSONImport()
- **Customization**: Property parameters for custom field names, inclusion/exclusion, and special formatting
- **XData Mapping Blocks**: Define multiple mappings for different JSON representations
- **%JSON.Formatter**: Additional control over JSON output formatting with indentation and line breaks

##### JSON and SQL Integration

- Store JSON in VARCHAR fields
- Use JSON functions in SQL queries
- Create indexes on JSON properties for efficient querying

This comprehensive JSON support makes InterSystems IRIS ideal for modern API-driven applications, microservices architectures, and scenarios requiring flexible schema-less data alongside traditional relational structures.

#### Documentation References

- [Using JSON](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON)
- [JSON Adaptor](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_adaptor)

#### Source study recap

### Exam Preparation Summary

#### Critical Concepts to Master:

1. **Object Class Hierarchy**: Understand %RegisteredObject, %Persistent, and %SerialObject inheritance and use cases
2. **Index Selection**: Know when to use standard vs. bitmap indexes based on cardinality and query patterns
3. **Unified Data Model**: Grasp how globals, objects, and SQL represent the same underlying storage
4. **Stream Selection**: Choose appropriate stream types based on data size, type, and storage requirements
5. **JSON Approaches**: Differentiate between dynamic entities and %JSON.Adaptor for different scenarios

#### Common Exam Scenarios:

- Determining which object class type to use for a given business requirement
- Selecting optimal index strategy for a persistent class with specific query patterns
- Explaining how object changes are visible in SQL and vice versa
- Choosing between global streams and file streams for large binary data
- Implementing JSON import/export for RESTful APIs and web services

#### Hands-On Practice Recommendations:

- Create examples of registered, serial, and persistent classes with relationships
- Define and test both standard and bitmap indexes, examining global structure
- Access the same data via ObjectScript objects, SQL queries, and direct global commands
- Implement classes with stream properties and practice reading/writing large data
- Build classes with %JSON.Adaptor and work with dynamic entities for schema-less data
- Use Management Portal SQL interface to examine global structure and index storage
- Practice examining global structures using Terminal and ^%G utility

#### Key Documentation Sections:

- GOBJ.pdf: Complete object-oriented programming reference (Sections 2, 11, 23, 24)
- GGBL.pdf: Global structure and storage details (Section 6)
- GJSON.pdf: JSON integration and dynamic entities (Sections 1-6)
- GSQL.pdf: SQL projection and query optimization (Sections 11, 19)

#### Memory Aids:

- **RPS Hierarchy**: Registered (memory) -> Persistent (disk) -> Serial (embedded)
- **Index Naming**: ClassD (data), ClassI (indexes), global suffix pattern
- **Stream Types**: Global (in database), File (external), Tmp (temporary)
- **JSON Classes**: Dynamic (runtime), Adaptor (compile-time mapping)

### Detailed Notes
IRIS provides dynamic object and array APIs for working with JSON-shaped values without first defining a persistent class. They are useful for flexible request and response data, but the absence of a class schema does not make input trustworthy. Validate required fields, types, lengths, nested structure and allowed values before acting on a request.

For durable business data, consider whether an explicit class model provides better validation, relationships, indexing and SQL access. Converting between JSON and class data should preserve the application's intended null, missing-field and numeric semantics rather than relying on an assumed automatic mapping.

#### Parse shape first, then validate meaning

For the JSON input `{"id":"O-104","lines":[{"sku":"A-7","qty":2}]}`, dynamic entities allow the application to inspect a flexible shape without first defining a class. Arrays are zero-based, so the first line is index `0`, not `1`. A representative ObjectScript walkthrough is:

```objectscript
set order = ##class(%DynamicObject).%FromJSON("{""id"":""O-104"",""lines"":[{""sku"":""A-7"",""qty"":2}]}")
set line = order.%Get("lines").%Get(0)
write line.%Get("sku")
```

The expected value is `A-7`. A parser can tell whether a value is present and decode its JSON type, but the application must still validate rules such as positive quantity, allowed SKU, and ownership. Missing, explicit `null`, empty string, and zero can have different meanings; do not silently collapse them in business logic. For stable public contracts, `%JSON.Adaptor` can map JSON to a typed class and back; a dynamic object is more flexible but gives less compile-time structure. Test a round trip, nested update, missing field, `null`, wrong type, and unknown field. Confirm exact adaptor behavior and property mappings for the target release.

#### Worked example — Parse JSON, validate its type and iterate an array

```objectscript
Set payload={"quantity":2,"address":{"city":"Rome"}}
If payload.%GetTypeOf("quantity")'="number" { Write "Expected number",! }
Else {
    Set qty=payload.%Get("quantity")
    If (qty<1)!(qty>100)!(qty\1'=qty) { Write "Out of range",! }
    Else { Write "Accepted quantity: ",qty,! }
}
Do payload.address.%Set("city","Milan")
Set fruit=["apple","banana"]
Write fruit.%Get(1),!
Write payload.%ToJSON(),!
```

**Expected result:** accepts 2, prints `banana` (dynamic arrays are zero-based), and serializes the changed city. To parse text or a supported stream, use `##class(%DynamicObject).%FromJSON(...)` and catch malformed-input exceptions. Parsing is not persistence: map validated fields into a persistent model, use `%JSON.Adaptor` on a suitable class, or deliberately store a JSON value/text with a size and query plan. In SQL, `JSON_OBJECT`/`JSON_ARRAY` construct JSON and `JSON_TABLE` projects JSON into relational columns; use their documented syntax for the target release.

### Documentation References
- [JSON_TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_jsontable)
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

### Visual recap

![T1.2 Glossary & Cheat Sheet | Persistent class; Registered class; Serial class; Bitmap index; Stream; Dynamic object / array](visual-guide-glossary-01.png)

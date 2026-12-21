[All topics](../../index.md) · [Practice quiz](quiz.md)

# T1.2: Creates Properties and Indexes

[Further Insights from the Exercises](<Approfondimenti esercizi/README.md>)

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T1.2.html). Reference links require internet access.

### Contents

1. [Sets max length for string properties (MAXLEN parameter, TRUNCATE)](#1-sets-max-length-for-string-properties-maxlen-parameter-truncate)
2. [Uses stream properties for large data sets (%Stream.GlobalCharacter, %Stream.FileBinary)](#2-uses-stream-properties-for-large-data-sets-streamglobalcharacter-streamfilebinary)
3. [Creates properties that calculate values dynamically or are auto-updated (Calculated, SqlComputed, SqlComputeOnChange)](#3-creates-properties-that-calculate-values-dynamically-or-are-auto-updated-calculated-sqlcomputed-sqlcomputeonchange)
4. [Creates and validates class member parameters and attributes (Required, InitialExpression, parameter keywords)](#4-creates-and-validates-class-member-parameters-and-attributes-required-initialexpression-parameter-keywords)
5. [Selects appropriate index type based on data distribution (standard, bitmap, bitslice)](#5-selects-appropriate-index-type-based-on-data-distribution-standard-bitmap-bitslice)
6. [Uses unique index methods (unique index, %ExistsId)](#6-uses-unique-index-methods-unique-index-existsid)
7. [Recalls how foreign keys enforce referential integrity (ForeignKey, OnDelete, NoAction, Cascade)](#7-recalls-how-foreign-keys-enforce-referential-integrity-foreignkey-ondelete-noaction-cascade)

[Glossary & Cheat Sheet](#glossary--cheat-sheet)

### Visual study guide — sections 1–4

![T1.2 visual summary of sections 1–4: 1. Sets max length for string properties (MAXLEN parameter, TRUNCATE); 2. Uses stream properties for large data sets (%Stream.GlobalCharacter, %Stream.FileBinary); 3. Creates properties that calculate values dynamically or are auto-updated (Calculated, SqlComputed, SqlComputeOnChange); 4. Creates and validates class member parameters and attributes (Required, InitialExpression, parameter keywords)](visual-guide-01-v2.png)

[View all chapter diagrams](visuals.md) · [Technical review notes](../../visual-technical-notes.md)

## 1. Sets max length for string properties (MAXLEN parameter, TRUNCATE)

### Key Points

- **MAXLEN** parameter controls the maximum length of a %String property (default is 50 characters)
- Setting `MAXLEN = ""` sets the limit to the maximum IRIS string length (~3.6 million characters)
- **TRUNCATE** parameter determines whether values exceeding MAXLEN are silently truncated or rejected
- MAXLEN affects SQL column definitions (VARCHAR size)
- Always set MAXLEN explicitly when the default of 50 is insufficient

### Detailed Notes

#### Overview

String properties in InterSystems IRIS have a default maximum length of 50 characters, which is often insufficient for real-world data. The `MAXLEN` parameter controls this limit and directly affects both object validation and the SQL column definition.

#### Setting MAXLEN

```objectscript
Class Sample.Patient Extends %Persistent
{
    /// Name with explicit max length
    Property Name As %String(MAXLEN = 200);

    /// Description with maximum IRIS string length (~3.6 MB)
    Property Notes As %String(MAXLEN = "");

    /// Uses the default MAXLEN of 50
    Property Code As %String;
}
```

In SQL, `MAXLEN` maps to the `VARCHAR` size:

- `Property Name As %String(MAXLEN = 200)` becomes `VARCHAR(200)`
- `Property Notes As %String(MAXLEN = "")` becomes `VARCHAR(MAXVAL)` (maximum IRIS string length, ~3.6 million characters)

#### The TRUNCATE Parameter

The `TRUNCATE` parameter controls what happens when a value exceeds MAXLEN:

- **TRUNCATE = 0** (default): The value is rejected, and `%Save()` returns an error status
- **TRUNCATE = 1**: The value is silently truncated to MAXLEN characters

```objectscript
Property ShortCode As %String(MAXLEN = 5, TRUNCATE = 1);
```

With TRUNCATE = 1, setting `ShortCode` to `"ABCDEFGH"` would silently store `"ABCDE"`.

#### Practical Considerations

- Always verify MAXLEN is sufficient for production data; the default of 50 is a common source of data truncation bugs
- For properties that store variable-length text (descriptions, notes, addresses), consider using `MAXLEN = ""`
- When data may exceed the maximum IRIS string length (~3.6 million characters / ~3.6 MB) — such as large PDFs, images, or documents — use a stream property instead
- Changing MAXLEN on an existing property may require rebuilding indices that include that property

### Documentation References

- [String Data Type](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_datatypes)
- [Property Parameters](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ_property)

## 2. Uses stream properties for large data sets (%Stream.GlobalCharacter, %Stream.FileBinary)

### Key Points

- **Streams** handle data too large for standard string properties (documents, images, files)
- **%Stream.GlobalCharacter**: Character data stored in globals (most common for text); **automatically compressed** by IRIS
- **%Stream.GlobalBinary**: Binary data stored in globals (images, PDFs stored in database); **automatically compressed** by IRIS
- **%Stream.FileCharacter**: Character data stored in external files on the file system (not compressed by default, but compressed subclasses exist)
- **%Stream.FileBinary**: Binary data stored in external files on the file system (not compressed by default, but compressed subclasses like `%Stream.FileBinaryGzip` exist)
- **Global-based streams are compressed automatically** — this is the recommended choice when IRIS compression is desired
- Streams use `Write()`, `Read()`, `Rewind()`, and `MoveToEnd()` methods instead of direct assignment
- **`WriteLine()`** is only available on character streams — it appends data followed by a line terminator

### Detailed Notes

#### Overview

When data exceeds the practical limits of a string property (or when handling binary content like images or documents), stream properties provide a chunked storage mechanism. Streams are read and written sequentially, making them suitable for large data that doesn't need random access.

#### Types of Streams

| Stream Class | Content Type | Storage Location | Compressed by IRIS |
| --- | --- | --- | --- |
| %Stream.GlobalCharacter | Text (character) | Database globals | Yes |
| %Stream.GlobalBinary | Binary | Database globals | Yes |
| %Stream.FileCharacter | Text (character) | External file system | No (by default) |
| %Stream.FileBinary | Binary | External file system | No (by default) |

#### Declaring Stream Properties

```objectscript
Class Sample.Document Extends %Persistent
{
    Property Title As %String(MAXLEN = 200);

    /// Large text content stored in globals
    Property Content As %Stream.GlobalCharacter;

    /// PDF file stored in the database
    Property Attachment As %Stream.GlobalBinary;
}
```

#### Writing to Streams

```objectscript
Set doc = ##class(Sample.Document).%New()
Set doc.Title = "My Report"

// Write text to the character stream
Do doc.Content.Write("This is the first paragraph of the report. ")
Do doc.Content.Write("This is the second paragraph.")
Do doc.Content.WriteLine("")  // adds a line with newline

// Save the object (stream data is saved with the object)
Set sc = doc.%Save()
```

#### Reading from Streams

```objectscript
Set doc = ##class(Sample.Document).%OpenId(1)

// Rewind to the beginning
Do doc.Content.Rewind()

// Read in chunks
While 'doc.Content.AtEnd {
    Set chunk = doc.Content.Read(32000)
    Write chunk
}
```

#### Key Stream Methods

- **Write(data)**: Appends data to the stream (all stream types)
- **WriteLine(data)**: Appends data followed by a line terminator (character streams only)
- **Read(len)**: Reads up to `len` characters/bytes from the current position
- **ReadLine()**: Reads one line of text
- **Rewind()**: Resets the read position to the beginning
- **MoveToEnd()**: Positions at the end for appending
- **Clear()**: Removes all content from the stream
- **Size**: Property that returns the total size of the stream
- **AtEnd**: Property that indicates whether the read position is at the end

#### File-Based Streams

```objectscript
// Write to an external file
Set fileStream = ##class(%Stream.FileCharacter).%New()
Set fileStream.Filename = "/tmp/output.txt"
Do fileStream.Write("Content for external file")
Set sc = fileStream.%Save()
```

#### Copying Between Streams

```objectscript
// Copy one stream to another
Do targetStream.CopyFrom(sourceStream)
```

#### Stream Compression

Global-based streams (`%Stream.GlobalCharacter` and `%Stream.GlobalBinary`) are **automatically compressed by IRIS** when stored in the database. This compression is transparent — data is compressed on write and decompressed on read without any additional code. This makes global-based streams the recommended choice when you want IRIS to handle compression automatically.

File-based streams (`%Stream.FileCharacter` and `%Stream.FileBinary`) are stored as regular files on the operating system's file system and are **not compressed by default**. However, IRIS provides compressed subclasses such as `%Stream.FileBinaryGzip` that store the file in gzip format.

**Exam tip**: When a question asks about storing large data that "should be automatically compressed by IRIS if possible," choose a global-based stream class (`%Stream.GlobalCharacter` for text, `%Stream.GlobalBinary` for binary data).

### Documentation References

- [Stream Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)
- [%Stream.GlobalCharacter](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)

## 3. Creates properties that calculate values dynamically or are auto-updated (Calculated, SqlComputed, SqlComputeOnChange)

### Key Points

- **Calculated** properties have no storage; their value is computed each time via a custom Get method
- **SqlComputed** properties have a SQL compute code expression that provides the value in SQL context
- **SqlComputeOnChange** specifies which properties trigger recalculation on INSERT or UPDATE
- Calculated properties without SqlComputed will appear as NULL in SQL queries
- **Transient** properties exist in memory only (not stored) but differ from Calculated in that they can be set

### Detailed Notes

#### Overview

InterSystems IRIS provides several mechanisms for properties whose values are derived from other data rather than stored independently. Choosing the right mechanism depends on whether the value needs to be available in SQL, whether it should be stored for indexing, and when it should be recalculated.

#### Calculated Properties

A Calculated property has no storage. Each time the property is accessed, the system calls the property's Get method to compute the value.

```objectscript
Class Sample.Person Extends %Persistent
{
    Property FirstName As %String;
    Property LastName As %String;

    /// Full name computed on access
    Property FullName As %String [ Calculated, SqlComputeCode = {
        Set {*} = {FirstName} _ " " _ {LastName}
    }, SqlComputed ];

    Method FullNameGet() As %String
    {
        Return ..FirstName _ " " _ ..LastName
    }
}
```

Key characteristics:

- No storage allocated for the property
- `Get` method is called every time the property is accessed in ObjectScript
- Cannot be SET directly (no `Set` method)
- Must also specify `SqlComputed` and `SqlComputeCode` if the value should be visible in SQL

#### SqlComputed Properties

`SqlComputed` provides a value in the SQL context. Combined with storage, the value can be indexed.

```objectscript
Property AgeGroup As %String [ SqlComputeCode = {
    Set {*} = $Select({Age}<18:"Minor", {Age}<65:"Adult", 1:"Senior")
}, SqlComputed, SqlComputeOnChange = Age ];
```

In the `SqlComputeCode`:

- `{*}` refers to the property being computed
- `{PropertyName}` refers to other properties in the same class
- `{%%INSERT}` is true during INSERT operations
- `{%%UPDATE}` is true during UPDATE operations

#### SqlComputeOnChange

This keyword specifies which property changes should trigger recalculation:

```objectscript
Property TotalPrice As %Numeric [ SqlComputeCode = {
    Set {*} = {Quantity} * {UnitPrice}
}, SqlComputed, SqlComputeOnChange = (Quantity, UnitPrice) ];
```

- When `Quantity` or `UnitPrice` changes (via INSERT or UPDATE), `TotalPrice` is automatically recomputed
- Specify `%%INSERT` to only compute on new records
- Specify multiple trigger properties in parentheses
- Without `SqlComputeOnChange`, the value is computed on every INSERT and UPDATE

#### Stored Computed vs Calculated

| Feature | Calculated + SqlComputed | SqlComputed (not Calculated) |
| --- | --- | --- |
| Value stored on disk | No | Yes |
| Can be indexed | No | Yes |
| SQL visibility | Computed on each query | Stored, fast retrieval |
| Object access | Via Get method | Direct from storage |

#### Transient Properties

Transient properties are in-memory only (not stored) but unlike Calculated properties, they can be set:

```objectscript
Property TempResult As %String [ Transient ];
```

### Documentation References

- [Calculated Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_datatypes)
- [SqlComputed Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_tables)

## 4. Creates and validates class member parameters and attributes (Required, InitialExpression, parameter keywords)

### Key Points

- **Required** keyword ensures a property must have a value before %Save() succeeds
- **InitialExpression** sets a default value when %New() creates an object
- **Property parameters** (MAXLEN, MINVAL, MAXVAL, VALUELIST, etc.) constrain allowed values
- **Class parameters** define constants accessible throughout the class via `..#ParamName`
- Validation occurs during %Save() and respects all constraints

### Detailed Notes

#### Overview

Class members in InterSystems IRIS can be configured with various keywords and parameters that control validation, default values, and behavior. These attributes are essential for building robust data models that enforce business rules at the object level.

#### The Required Keyword

When a property is marked `Required`, `%Save()` will fail if the property has no value:

```objectscript
Class Sample.Order Extends %Persistent
{
    Property OrderNumber As %String [ Required ];
    Property CustomerName As %String [ Required ];
    Property OrderDate As %Date [ InitialExpression = {+$HOROLOG} ];
    Property Status As %String [ InitialExpression = "NEW" ];
}
```

Attempting to save without setting `OrderNumber` or `CustomerName` returns a `%Status` error.

#### InitialExpression

`InitialExpression` provides a default value assigned when `%New()` creates an instance:

```objectscript
Property CreatedDate As %Date [ InitialExpression = {+$HOROLOG} ];
Property Active As %Boolean [ InitialExpression = 1 ];
Property Counter As %Integer [ InitialExpression = 0 ];
```

Note: Expressions within `{ }` are evaluated at runtime. Without braces, the value is a literal constant.

#### Common Property Parameters

```objectscript
Class Sample.Product Extends %Persistent
{
    /// String with constrained length
    Property Name As %String(MAXLEN = 100, MINLEN = 1);

    /// Numeric with range constraints
    Property Price As %Numeric(MAXVAL = 99999.99, MINVAL = 0, SCALE = 2);

    /// Enumerated values
    Property Category As %String(VALUELIST = ",Electronics,Clothing,Food,Other");

    /// Display values for the enumeration
    Property Priority As %String(
        VALUELIST = ",H,M,L",
        DISPLAYLIST = ",High,Medium,Low"
    );

    /// Pattern-matched string
    Property ZipCode As %String(PATTERN = "5N.1(1""-""4N)");
}
```

#### Class Parameters

Class parameters define constants for the entire class:

```objectscript
Class Sample.Config Extends %Persistent
{
    Parameter DEFAULTCATEGORY = "General";
    Parameter MAXRETRIES As %Integer = 3;
    Parameter TABLENAME = "Products";

    Method GetCategory() As %String
    {
        Return ..#DEFAULTCATEGORY
    }
}
```

Parameters can be overridden in subclasses:

```objectscript
Class Sample.SpecialConfig Extends Sample.Config
{
    Parameter DEFAULTCATEGORY = "Special";
}
```

#### Validation Behavior

Validation occurs at several points: 1. **Property Set**: Type checking happens when a property value is set 2. **%Save()**: Required checks, VALUELIST validation, MAXLEN/MINLEN checks 3. **%ValidateObject()**: Can be called explicitly to validate without saving 4. **SQL INSERT/UPDATE**: Same validation applies through SQL operations

```objectscript
Set order = ##class(Sample.Order).%New()
// OrderNumber is Required but not set
Set sc = order.%Save()
// sc contains an error - Required field missing
If $$$ISERR(sc) {
    Do $System.Status.DisplayError(sc)
    // Displays: "ERROR #7201: Property 'OrderNumber' required"
}
```

### Documentation References

- [Property Keywords](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ_property)
- [Class Parameters](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes_parameters)

### Visual study guide — sections 5–7

![T1.2 visual summary of sections 5–7: 5. Selects appropriate index type based on data distribution (standard, bitmap, bitslice); 6. Uses unique index methods (unique index, %ExistsId); 7. Recalls how foreign keys enforce referential integrity (ForeignKey, OnDelete, NoAction, Cascade)](visual-guide-02.png)

[View all chapter diagrams](visuals.md) · [Technical review notes](../../visual-technical-notes.md)

## 5. Selects appropriate index type based on data distribution (standard, bitmap, bitslice)

![Standard index key-to-row-ID mapping, bitmap value vectors, and bitslice vectors for numeric values](index-structures-standard-bitmap-bitslice.png)

![Bitmap AND and OR filtering across row IDs, and a bitslice sum reconstructed from binary positions](index-bitwise-operations.png)

### Key Points

- **Standard index** (B-tree): Best for high-cardinality data (many unique values); supports equality and range queries
- **Bitmap index**: Best for low-cardinality data (few distinct values); excellent for complex AND/OR queries
- **Bitslice index**: Specialized for aggregate operations (SUM, COUNT, AVG) on numeric data
- Index type selection depends on data distribution, query patterns, and update frequency
- Bitmap indexes use positive integer bitmap identifiers. Some table layouts require a `%BID` property

### Detailed Notes

#### Overview

Indexes dramatically improve query performance, but choosing the wrong index type can waste storage and slow down write operations. Understanding the characteristics of each index type and matching them to data patterns is crucial.

#### Standard (B-tree) Indexes

Standard indexes organize data in a balanced tree structure, making them efficient for:

- Equality lookups (`WHERE Name = 'Smith'`)
- Range queries (`WHERE Age > 30 AND Age < 50`)
- Sorting operations (`ORDER BY`)
- High-cardinality columns (many unique values like names, dates, IDs)

```objectscript
Index NameIdx On Name;
Index DOBIdx On DOB;
Index CompoundIdx On (LastName, FirstName);
```

#### Bitmap Indexes

Bitmap indexes use bit strings where each bit represents a row. They are extremely efficient for:

- Low-cardinality columns (gender, status, category, state codes)
- Complex queries combining multiple conditions with AND/OR
- COUNT operations

```objectscript
Index GenderIdx On Gender [ Type = bitmap ];
Index StatusIdx On Status [ Type = bitmap ];
Index StateIdx On State [ Type = bitmap ];
```

Requirements and limitations:

- Use a compatible positive integer row ID or add `%BID` where required by the ID layout
- Often less suitable for high-cardinality data because each distinct entry can add a bitmap
- INSERT/UPDATE/DELETE operations are somewhat slower due to bit manipulation

A query like `SELECT COUNT(*) FROM Patients WHERE Gender = 'F' AND State = 'CA'` can use a bitwise AND on two bitmap indexes when the optimizer chooses that plan.

#### Bitslice Indexes

Bitslice indexes decompose numeric values into their binary representation, storing each bit position separately. They accelerate:

- SUM aggregation
- COUNT with conditions on the indexed value
- AVG computations (derived from SUM/COUNT)

```objectscript
Index AmountBSIdx On Amount [ Type = bitslice ];
```

A query like `SELECT SUM(Amount) FROM Orders WHERE Status = 'Shipped'` can combine a bitmap index on Status with a bitslice index on Amount when the optimizer chooses that plan.

#### Build a bitslice index from four records

**1. Write each value in binary.** IDs 1–4 have amounts 5, 3, 5 and 6. Three bits cover all four values. From left to right, the bit positions have weights 4, 2 and 1. For example, 5 is `101`: use 4, skip 2, and use 1. The value 3 is `011`: keep the leading zero so that each weight stays in the same column.

![Step 1. Row IDs 1 through 4 have amounts 5, 3, 5 and 6, written as 101, 011, 101 and 110 under weights 4, 2 and 1.](worked-three-indexes.png)

**2. Build the bitmap for weight 4.** In step 1, `101` is the binary amount for **one** record with value 5. Now take just its first digit, the bit of weight 4. Do the same for each of the four records, keeping their ID order:

| Row ID | Amount in binary | Bit of weight 4 |
|---:|:---:|:---:|
| 1 | **1**01 (5) | 1 |
| 2 | **0**11 (3) | 0 |
| 3 | **1**01 (5) | 1 |
| 4 | **1**10 (6) | 1 |

Put those four answers side by side to get `1011`. Read it as **ID 1: yes, ID 2: no, ID 3: yes, ID 4: yes** to the question “Is the bit of weight 4 set?” That four-bit bitmap is the **slice for weight 4**. Repeat the same operation with the middle digit for weight 2 (`0101`) and the rightmost digit for weight 1 (`1110`).

![Step 2. In ID order 1, 2, 3 and 4, the amounts are 5, 3, 5 and 6. Their weight-4 bits are 1, 0, 1 and 1, which give the slice 1011.](worked-bitslice-build-weight-four.png)

**3. Read the finished index.** Each purple row is a slice for a bit weight. To recover the amount for ID 4, read down its column: `110` gives 4 + 2 = 6. In the green equality bitmap, each row answers a different question: does this ID have this exact amount? For amount 5, the green row is `1010`, selecting IDs 1 and 3. In a standard index, ordered key 3 points to ID 2, key 5 to IDs 1 and 3, and key 6 to ID 4.

![Step 3. The finished bitslice has rows for weights 4, 2 and 1. Reading down ID 4 gives 110, or 6. The equality bitmap underneath has rows for amounts 3, 5 and 6.](worked-bitslice-compare-indexes.png)

#### Inspect the bitmap and bitslice in the index global

The four-record diagram shows IDs 1–4. To see the physical index, compile a persistent class named `GuideVerify.SliceDemo` with an integer `Amount` and these two index declarations:

```objectscript
Index AmountBM On Amount [ Type = bitmap ];
Index AmountBS On Amount [ Type = bitslice ];
```

With the four amounts inserted in order, IRIS 2026.1 put both indexes in `^GuideVerify.SliceDemoI` using the class's default storage. Read the three subscripts as follows:

- **Bitslice.** In `("AmountBS",3,1)`, `AmountBS` names the index and `3` identifies the third plane. IRIS numbers the planes from 1, starting at the least significant bit. The weight of plane `n` is `2^(n - 1)`, so plane 3 has weight 4. Each bit in the node answers whether the corresponding record has its weight-4 bit set.
- **Bitmap.** In `("AmountBM",5,1)`, `AmountBM` names the index and `5` is the indexed amount. Each bit in the node answers whether the corresponding record has amount 5.
- **Chunk.** The final `1` in both nodes selects chunk 1, which covers bitmap IDs 0 through 63,999. All four IDs in the example are in this chunk.

![IRIS index global nodes for both indexes. The first stored position belongs to ID 0. For ID 4, position 5 in planes 3, 2 and 1 gives 1, 1 and 0, recovering 6.](worked-bitmap-bitslice-global-nodes.png)

The leading zero is the slot for ID 0, which has no record in this example. In the bitmap, amount 5 therefore has the prefix `01010` in positions 1–5, with set bits at positions 2 and 4 (IDs 1 and 3). The weight-4 slice has prefix `01011`. Keep position **5** fixed and read down planes 3, 2 and 1 to recover ID 4: `110` gives 6.

The global stores encoded bitstrings. Use `$BIT` to print the first five positions of each example node:

```objectscript
SET bitmap=^GuideVerify.SliceDemoI("AmountBM",5,1)
SET slice=^GuideVerify.SliceDemoI("AmountBS",3,1)
FOR pos=1:1:5 { WRITE $BIT(bitmap,pos) }  // 01010
WRITE !
FOR pos=1:1:5 { WRITE $BIT(slice,pos) }   // 01011
```

The same global also has a bitmap extent node, `^GuideVerify.SliceDemoI("$SliceDemo",1)`, which marks the four existing IDs. Check the compiled storage definition for the global name in another class. [InterSystems IRIS index documentation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_indexes).

In the color example, walking across the red bitmap gives IDs 1, 3 and 6. The first grid starts at ID 1 for teaching. IRIS bitmap chunk numbering places ID 0 at the first position of chunk 1, so ID 1 is position 2. A table configured with `%BID` can have a bitmap identifier distinct from the SQL row ID.

![The red bitmap identifies IDs 1, 3 and 6 and shows the extra initial position in the physical first chunk.](worked-bitmap-row-ids.png)

For the logical bitmap identifier `id`, the chunk is `(id \ 64000) + 1` and the bit position is `(id # 64000) + 1`. The ID ranges in the image show the portion used in this example. The comparison below them assumes 100,000 logical positions per value and a hypothetical 16 bytes per standard index entry. Real index sizes depend on ID distribution, encoding, compression and metadata.

![Two chunks for IDs through 100,000 and logical bitmap size at three distinct-value counts, compared with a hypothetical standard index model.](worked-bitmap-chunks-space.png)

A logical complement needs an eligible population. In the example, `NOT Red` is calculated over eight existing non-null rows. In a real query, account for gaps in IDs, the existing-record mask and SQL NULL semantics. Counting the set bits of the AND result gives 2.

![Two eight-ID input bitmaps followed by their AND, OR, XOR and bounded complement results.](worked-bitmap-operations.png)

#### Compare ten columns and reconstruct a filtered sum

The ten-column diagram keeps the row IDs fixed. In the bitmap, follow an equality row across to find IDs. In the bitslice, follow an ID column down to recover a value. With 100,000 rows and all 256 integer values from 0 to 255 present, the simplified equality model uses 256 logical bitmaps (3.2 MB) and the unsigned numeric model uses eight planes (100 KB). These are decimal units and logical counts. Real storage includes additional representation details such as nulls, signs, scale and compression.

![Ten ID columns with four green equality rows and two purple weighted planes. ID 2 has both weight bits set.](worked-ten-record-indexes.png)

For orders with amounts 5, 3, 7, 2 and 6, the shipped mask keeps IDs 1, 3 and 4. Apply this mask to every amount plane. Count the resulting set bits and multiply by the weight, giving 8 + 4 + 2 = 14. This is a conceptual aggregation path. Inspect the actual query plan to learn whether IRIS selected it.

![Shipped-order bitmap, amount bit planes and masked planes, with two matching bits at each weight and a total of 14.](worked-filtered-sum.png)

#### Build and change the five-record example

Begin with amounts 5, 3, 7, 2 and 5. Draw the four green equality rows and the three purple binary-weight rows. The schematic nodes below show the value or plane key followed by a chunk number. The displayed bit sequences omit the ID-0 position and are readable strings for the exercise. Actual global layout and encoding come from the compiled storage definition.

```text
^I("BM",5,1) = 10001     equality for value 5
^I("BS",1,1) = 11101     weight 1
^I("BS",2,1) = 01110     weight 2
^I("BS",3,1) = 10101     weight 4
```

![The five original amounts represented by four equality masks and three weighted planes.](worked-five-record-indexes.png)

The full sum is `4 × 1 + 3 × 2 + 3 × 4 = 22`. Retaining only ID 5 gives 5. Compare this with an all-equal input and an all-distinct input. Using the same three-plane model, those cases require 5 and 25 equality bits respectively, with 15 plane bits in each. Now change ID 5 from 5 to 7. The ID moves between two equality rows and changes one bit in the weight-2 plane.

![All-equal and all-distinct values shown with the same three-plane model and the corresponding equality rows.](worked-index-distributions.png)

![The new state after ID 5 changes from 5 to 7. Its weight-2 bit is set and its equality membership moves from 5 to 7.](worked-index-update.png)

Use a read-only lab after building indexes on representative data. Inspect the actual index subtrees and compare a lookup, a Boolean filter and a numeric aggregate with their SQL plans. [Defining and building indexes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_indexes)

#### Index Selection Decision Matrix

| Data Characteristic | Recommended Index Type |
| --- | --- |
| High cardinality (names, dates, IDs) | Standard |
| Low cardinality (gender, status, type) | Bitmap |
| Numeric aggregation (amounts, quantities) | Bitslice |
| Frequent equality + range queries | Standard |
| Complex AND/OR filtering | Bitmap (on multiple properties) |
| Rarely updated reference data | Bitmap (ideal) |
| Frequently updated data | Standard (lower write overhead) |

#### Cardinality and the actual fraction matched

Cardinality describes how many distinct values a column contains. Predicate selectivity here means the fraction of rows that match one condition. For the 100,000-vehicle example, a licence plate matches one row (0.001%) and red matches 40,000 rows (40%). Two columns with the same distinct-value count can also have different distributions. A two-valued column can split evenly or give one value most of the rows. Inspect the fraction for the particular predicate and compare plan cost using representative data.

![Two bars on the same scale show one matching licence plate and 40,000 red vehicles out of 100,000 rows.](worked-selectivity.png)

Continue with T3.5 §1 to collect table statistics and §2 to compare the access paths. [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable)

#### Building and Rebuilding Indexes

```objectscript
// Rebuild all indexes for a class
Do ##class(Sample.Person).%BuildIndices()

// Rebuild specific index
Do ##class(Sample.Person).%BuildIndices($ListBuild("NameIdx"))

// Purge and rebuild
Do ##class(Sample.Person).%PurgeIndices()
Do ##class(Sample.Person).%BuildIndices()
```

### Documentation References

- [Index Definitions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_indexes)
- [Bitmap Indexes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_indexes)

## 6. Uses unique index methods (unique index, %ExistsId)

### Key Points

- A **unique index** enforces that no two objects can have the same value for the indexed property
- Unique indexes automatically generate `Exists` methods for checking existence
- **%ExistsId(id)** checks if an object with a given ID exists without opening it
- Unique indexes project as SQL UNIQUE constraints
- The **IdKey** index type makes the indexed properties the object ID

### Detailed Notes

#### Overview

Unique indexes enforce data integrity by preventing duplicate values. They also provide efficient existence-checking methods. Understanding unique indexes is important for both data modeling and performance optimization.

#### Defining a Unique Index

```objectscript
Class Sample.Employee Extends %Persistent
{
    Property EmployeeID As %String [ Required ];
    Property SSN As %String [ Required ];
    Property Email As %String;

    /// Ensure no duplicate EmployeeIDs
    Index EmployeeIDIdx On EmployeeID [ Unique ];

    /// Ensure no duplicate SSNs
    Index SSNIdx On SSN [ Unique ];

    /// Compound unique index
    Index NameDOBIdx On (LastName, FirstName, DOB) [ Unique ];
}
```

If you attempt to save an object with a duplicate value in a unique-indexed property, `%Save()` returns an error.

#### Generated Existence Methods

For each unique index, the class compiler generates an `Exists` method:

```objectscript
// Check if an employee with EmployeeID "E12345" exists
If ##class(Sample.Employee).EmployeeIDIdxExists("E12345", .id) {
    Write "Employee exists with ID: ", id, !
}
```

The `Exists` method:

- Takes the indexed property value(s) as input
- Returns a boolean (1 = exists, 0 = does not exist)
- Optionally returns the object ID via an output parameter

#### %ExistsId() for ID-Based Checks

The `%ExistsId()` class method checks if an object with a specific ID exists without opening it:

```objectscript
If ##class(Sample.Employee).%ExistsId(42) {
    Write "Object 42 exists", !
} Else {
    Write "Object 42 does not exist", !
}
```

This is much more efficient than opening the object to check existence, as it only checks the global node without loading data into memory.

#### IdKey Indexes

An `IdKey` index makes the indexed properties the actual object identifier instead of the system-assigned integer:

```objectscript
Class Sample.Country Extends %Persistent
{
    Property Code As %String(MAXLEN = 3);
    Property Name As %String(MAXLEN = 100);

    Index CodeIdx On Code [ IdKey ];
}
```

With an IdKey index:

- `Code` becomes the object ID: `Set country = ##class(Sample.Country).%OpenId("USA")`
- No system-assigned integer ID
- Bitmap indexes cannot be used (IDs are not positive integers)
- The IdKey property cannot be modified after saving

#### Unique Index vs Primary Key in SQL

A unique index projects as a SQL UNIQUE constraint. An `IdKey` index projects as the PRIMARY KEY. A class can have multiple unique indexes but only one IdKey.

### Documentation References

- [Unique Indexes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_indexes)
- [%ExistsId](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage)

## 7. Recalls how foreign keys enforce referential integrity (ForeignKey, OnDelete, NoAction, Cascade)

### Key Points

- **ForeignKey** defines a relationship between two persistent classes, enforcing that references are valid
- **OnDelete** controls behavior when the referenced object is deleted: NoAction, Cascade, SetNull
- **OnUpdate** controls behavior when the referenced key changes (rarely used since IDs are immutable)
- Foreign keys are validated during %Save() and enforced in SQL operations
- Foreign keys reference a **unique index or IdKey** in the target class

### Detailed Notes

#### Overview

Foreign keys enforce referential integrity by ensuring that relationships between objects remain valid. When a class declares a foreign key, it guarantees that the referenced object exists in the target class before the referencing object can be saved.

#### Defining Foreign Keys

```objectscript
Class Sample.Order Extends %Persistent
{
    Property OrderDate As %Date;
    Property CustomerID As %Integer;

    /// Foreign key referencing the Customer class
    ForeignKey CustomerFK(CustomerID)
        References Sample.Customer(CustomerIDIdx);
}

Class Sample.Customer Extends %Persistent
{
    Property CustomerID As %Integer;
    Property Name As %String;

    Index CustomerIDIdx On CustomerID [ Unique ];
}
```

The foreign key declaration specifies: 1. A name for the constraint (`CustomerFK`) 2. The local property(ies) (`CustomerID`) 3. The referenced class and unique index (`Sample.Customer(CustomerIDIdx)`)

#### OnDelete Actions

The `OnDelete` keyword controls what happens when a referenced (parent) object is deleted:

```objectscript
ForeignKey CustomerFK(CustomerID)
    References Sample.Customer(CustomerIDIdx)
    [ OnDelete = cascade ];
```

| OnDelete Value | Behavior |
| --- | --- |
| **noaction** (default) | Deletion fails if referencing objects exist |
| **cascade** | Referencing objects are automatically deleted |
| **setnull** | Foreign key property in referencing objects is set to NULL |
| **setdefault** | Foreign key property is set to its default value |

#### Delete the same department under three policies

Department 1 has employees 101 and 102. Department 2 has employee 103. Apply each policy independently to the same starting data, with a nullable key in the `SetNull` case. `NoAction` rejects the department delete, `Cascade` deletes its referencing employee rows and `SetNull` clears the employees' keys. Department 2 and its employee remain in every case.

![NoAction rejects the delete and preserves Department 1 with both referencing employees.](worked-foreign-key-noaction.png)

![Cascade deletes Department 1 and its two referencing employee rows.](worked-foreign-key-cascade.png)

![SetNull deletes Department 1 and keeps the employees with NULL department keys.](worked-foreign-key-setnull.png)

A property holding an object reference allows navigation such as `emp.Department.Name`. A foreign key can require `Employee.DepartmentCode` to match a unique `Department.Code`, even when `Code` and the persistent internal ID differ. An inverse `Relationship` allows both sides to navigate the association. Its referential action depends on the declared cardinality and `OnDelete`. With defaults, the `Parent` side reference cascades when its parent is deleted, and the `One` side reference uses `NoAction`.

To check the schema, use the referenced unique index explicitly in the class definition and attempt to save an employee with a missing non-null department code. Handle the resulting error status. Use SQL or read from a fresh process when verifying `SetNull`, since an object already opened in memory can retain its previous field value. Treat an update to a referenced key as its own test. [Foreign-key OnDelete](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ_foreignkey_ondelete) · [Relationship OnDelete](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ_property_ondelete)

#### NoAction Example

```objectscript
// With NoAction (default), this fails if orders reference the customer
Set sc = ##class(Sample.Customer).%DeleteId(1)
// Returns error: "Foreign key constraint violation"
```

#### Cascade Example

```objectscript
// With Cascade, deleting a customer also deletes all their orders
ForeignKey CustomerFK(CustomerID)
    References Sample.Customer(CustomerIDIdx)
    [ OnDelete = cascade ];

// Deleting customer 1 also deletes all orders where CustomerID = 1
Set sc = ##class(Sample.Customer).%DeleteId(1)
```

#### Insert Validation

Foreign keys are checked on INSERT/SAVE. Attempting to save an order with a CustomerID that doesn't exist in the Customer table returns an error:

```objectscript
Set order = ##class(Sample.Order).%New()
Set order.CustomerID = 9999  // No such customer
Set sc = order.%Save()
// Error: foreign key constraint violation
```

#### Compound Foreign Keys

Foreign keys can reference compound (multi-property) unique indexes:

```objectscript
ForeignKey LocationFK(Country, City)
    References Sample.Location(CountryCityIdx);
```

#### Important Considerations

- Foreign keys add overhead to INSERT, UPDATE, and DELETE operations
- They are enforced at both the object level (%Save) and SQL level
- The referenced index must be a unique index or IdKey
- Foreign keys project as SQL FOREIGN KEY constraints
- Use them judiciously: they improve data integrity but impact write performance

### Documentation References

- [Foreign Keys](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ_foreignkey)
- [Referential Integrity](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_foreignkeys)

## Exam Preparation Summary

### Critical Concepts to Master:

1. Default MAXLEN for %String is 50; always set it explicitly for real-world properties
2. TRUNCATE = 1 silently cuts data; TRUNCATE = 0 (default) returns an error
3. Stream types: GlobalCharacter/GlobalBinary (database), FileCharacter/FileBinary (filesystem)
4. Stream I/O: Write(), Read(), Rewind(), AtEnd, Size
5. Calculated vs SqlComputed: Calculated has no storage; SqlComputed can be stored and indexed
6. SqlComputeOnChange determines when recomputation occurs
7. Required keyword causes %Save() to fail if property is empty
8. InitialExpression values in braces are evaluated at runtime
9. Standard indexes for high cardinality, bitmap for low cardinality, bitslice for aggregates
10. Bitmap indexes use positive integer bitmap identifiers, with `%BID` required for some table layouts
11. Unique indexes generate Exists methods; %ExistsId() checks by ID
12. Foreign key OnDelete: noaction (default blocks delete), cascade (deletes children), setnull

### Common Exam Scenarios:

- Choosing between MAXLEN adjustment and a stream property for large data
- Identifying whether a computed property will be visible in SQL (needs SqlComputed + SqlComputeCode)
- Selecting the correct index type given a description of the data distribution
- Predicting what happens when you delete a parent object with foreign key constraints
- Determining if %Save() will succeed given Required properties and validation parameters

### Hands-On Practice Recommendations:

- Create properties with various MAXLEN settings and test boundary conditions
- Build a class with stream properties and practice Write/Read/Rewind operations
- Create Calculated and SqlComputed properties and query them via SQL to see the difference
- Set up bitmap and standard indexes, then compare query plans
- Define foreign keys with different OnDelete actions and test deletion behavior

## Glossary & Cheat Sheet

### Key terms

- **String validation**
  - `MAXLEN` — Sets the maximum string length.
  - `TRUNCATE` — Controls truncation of overlong string values.
  - `%Status` — Reports validation or save failure to the caller.
- **Stream types**
  - **Global streams** — Store data in IRIS globals.
  - **File streams** — Read or write operating-system files.
  - **Character streams** — Handle text and character encoding.
  - **Binary streams** — Preserve raw bytes.
- **Computed values**
  - **Calculated** — Computes a property through its getter.
  - **SqlComputed** — Marks a SQL-computed property.
  - **SqlComputeCode** — Supplies the SQL computation logic.
  - **SqlComputeOnChange** — Controls which changes trigger recomputation.
  - **Backfill** — Initializes or verifies rows that predate the new computation.
- **Class member parameters**
  - **Required** — Requires a property value at validation time.
  - **InitialExpression** — Supplies a value when an instance is created.
  - **Parameter** — Defines class or member configuration such as a datatype limit.
- **Index selection**
  - **Standard index** — Maps indexed keys to row IDs.
  - **Bitmap index** — Represents row membership for each indexed key using bits.
  - **Bitslice index** — Organizes numeric values by bit to support aggregation.
  - **Selectivity** — Describes how strongly a predicate narrows the matching rows.
- **Unique keys and references**
  - **Index-generated methods** — Open, test or delete rows by the specific index key.
  - `%ExistsId` — Tests existence using the persistent ID.
  - **ForeignKey** — Enforces a reference to a related row.
  - **OnDelete** — Specifies the referential action when the referenced row is deleted.
- **ObjectScript commands**
  - `DO` — Invokes a routine, label or method.
  - `ELSE` — Runs the alternative branch when the condition is false.
  - `IF` — Runs the following command or block when its condition is true.
  - `RETURN` — Returns control, optionally with a value, to the caller.
  - `WHILE` — Repeats the block while its condition holds.
  - `WRITE` — Sends formatted output to the current device.
  - `%ID` — Exposes the row's persistent identifier in SQL.
  - `OPEN` — Opens the specified I/O device.
  - `READ` — Reads input from the current device.
- **System variables and macros**
  - `$HOROLOG` — Reports local date and time as day and seconds fields.
  - `$SYSTEM` — Provides shorthand access to the IRIS %SYSTEM package.
  - `$$$ISERR` — Tests whether a status indicates an error.
  - `$$$ISOK` — Tests whether a status indicates success.
- **SQL statements and clauses**
  - `SELECT` — Reads rows and expressions from one or more sources.
  - `FROM` — Names the source tables or queries.
  - `WHERE` — Keeps rows whose predicate is true.
  - `ORDER BY` — Chooses the order in which result rows appear.
  - `UPDATE` — Changes values in existing rows.
  - **SET (SQL)** — Defines the columns and expressions updated by an UPDATE.
  - `&sql` — Embeds a SQL statement in ObjectScript.
  - `SQLCODE` — Reports the result of an Embedded SQL operation.

### System methods and functions

- `##class(%Stream.FileCharacter).%New()` — Creates a character stream backed by a file.
- `##class(%Stream.GlobalCharacter).%New()` — Creates a character stream backed by an IRIS global.
- `##class(App.Record).%BuildIndices($LISTBUILD("IndexName"))` — Builds the named index for stored records.
- `##class(App.Record).%DeleteId(id)` — Deletes the record with the supplied persistent ID.
- `##class(App.Record).%ExistsId(id)` — Tests whether an object with the given ID exists.
- `##class(App.Record).%New()` — Creates a new in-memory instance of the class.
- `##class(App.Record).%OpenId(id, concurrency, .status)` — Opens a record by ID. The concurrency and status arguments are optional.
- `##class(App.Record).%PurgeIndices($LISTBUILD("IndexName"))` — Clears entries from the named index for a subsequent rebuild.
- `$CHAR(code1, code2)` — Builds a string from character codes.
- `$LENGTH(text, delimiter)` — Counts delimited fields. Omit the delimiter to count characters.
- `$LISTBUILD(value1, value2)` — Encodes values as an ObjectScript list.
- `$SELECT(condition:value, 1:default)` — Returns the value for the first true condition.
- `$SYSTEM.Status.DisplayError(status)` — Writes error details to the current device.
- `$SYSTEM.Status.IsError(status)` — Tests whether the status represents an error.
- `$ZDATETIME(daySecondPair, dateFormat, timeFormat)` — Formats a day-and-seconds pair as date and time text.
- `COUNT(*)` — Counts rows, regardless of whether individual fields are NULL.
- `file.Open("WSA")` — Opens a file for stream writes in append mode.
- `obj.%Id()` — Returns the persistent ID of the open object.
- `obj.%Save()` — Persists the object and returns a status.
- `obj.%ValidateObject()` — Validates the object and returns a status.
- `stream.Clear()` — Clears contents and resets the stream.
- `stream.CopyFrom(source)` — Copies data from the source stream into the destination.
- `stream.MoveToEnd()` — Moves the stream cursor to the end.
- `stream.Read(length)` — Reads up to the requested number of characters or bytes.
- `stream.ReadLine()` — Reads a line at the current stream position.
- `stream.Rewind()` — Moves the stream cursor back to the start.
- `stream.Write(data)` — Writes the supplied data to the stream.
- `stream.WriteLine(text)` — Writes text followed by a line terminator.
- `SUM(column)` — Adds the non-NULL values.

Official reference: [Defining persistent classes and indexes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_defpersobj).

### Visual recap

![T1.2 Glossary & Cheat Sheet — Key terms and core syntax, 1/4: String validation; Stream types; Computed values; Class member parameters; Index selection; Unique keys and references](visual-guide-glossary-01.png)
![T1.2 Glossary & Cheat Sheet — Key terms and core syntax, 2/4: Unique keys and references; ObjectScript commands; System variables and macros; SQL statements and clauses](visual-guide-glossary-02.png)
![T1.2 Glossary & Cheat Sheet — System methods and functions, 3/4: System methods and functions](visual-guide-glossary-03.png)
![T1.2 Glossary & Cheat Sheet — System methods and functions, 4/4: System methods and functions](visual-guide-glossary-04.png)

[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T1.2: Creates Properties and Indexes

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T1.2.html). Reference links require internet access.

## 5. Selects appropriate index type based on data distribution (standard, bitmap, bitslice)

![T1.2 visual summary of sections 5–7: 5. Selects appropriate index type based on data distribution (standard, bitmap, bitslice); 6. Uses unique index methods (unique index, %ExistsId); 7. Recalls how foreign keys enforce referential integrity (ForeignKey, OnDelete, NoAction, Cascade)](../visual-guide-02.png)

*This diagram covers sections 5–7; use the matching numbered panel for this page.* [Chapter diagrams](../visuals.md) · [Technical review notes](../../../visual-technical-notes.md)

![Standard index key-to-row-ID mapping, bitmap value vectors, and bitslice vectors for numeric values](../index-structures-standard-bitmap-bitslice.png)

![Bitmap AND and OR filtering across row IDs, and a bitslice sum reconstructed from binary positions](../index-bitwise-operations.png)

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

![Step 1. Row IDs 1 through 4 have amounts 5, 3, 5 and 6, written as 101, 011, 101 and 110 under weights 4, 2 and 1.](../worked-three-indexes.png)

**2. Build the bitmap for weight 4.** In step 1, `101` is the binary amount for **one** record with value 5. Now take just its first digit, the bit of weight 4. Do the same for each of the four records, keeping their ID order:

| Row ID | Amount in binary | Bit of weight 4 |
|---:|:---:|:---:|
| 1 | **1**01 (5) | 1 |
| 2 | **0**11 (3) | 0 |
| 3 | **1**01 (5) | 1 |
| 4 | **1**10 (6) | 1 |

Put those four answers side by side to get `1011`. Read it as **ID 1: yes, ID 2: no, ID 3: yes, ID 4: yes** to the question “Is the bit of weight 4 set?” That four-bit bitmap is the **slice for weight 4**. Repeat the same operation with the middle digit for weight 2 (`0101`) and the rightmost digit for weight 1 (`1110`).

![Step 2. In ID order 1, 2, 3 and 4, the amounts are 5, 3, 5 and 6. Their weight-4 bits are 1, 0, 1 and 1, which give the slice 1011.](../worked-bitslice-build-weight-four.png)

**3. Read the finished index.** Each purple row is a slice for a bit weight. To recover the amount for ID 4, read down its column: `110` gives 4 + 2 = 6. In the green equality bitmap, each row answers a different question: does this ID have this exact amount? For amount 5, the green row is `1010`, selecting IDs 1 and 3. In a standard index, ordered key 3 points to ID 2, key 5 to IDs 1 and 3, and key 6 to ID 4.

![Step 3. The finished bitslice has rows for weights 4, 2 and 1. Reading down ID 4 gives 110, or 6. The equality bitmap underneath has rows for amounts 3, 5 and 6.](../worked-bitslice-compare-indexes.png)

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

![IRIS index global nodes for both indexes. The first stored position belongs to ID 0. For ID 4, position 5 in planes 3, 2 and 1 gives 1, 1 and 0, recovering 6.](../worked-bitmap-bitslice-global-nodes.png)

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

![The red bitmap identifies IDs 1, 3 and 6 and shows the extra initial position in the physical first chunk.](../worked-bitmap-row-ids.png)

For the logical bitmap identifier `id`, the chunk is `(id \ 64000) + 1` and the bit position is `(id # 64000) + 1`. The ID ranges in the image show the portion used in this example. The comparison below them assumes 100,000 logical positions per value and a hypothetical 16 bytes per standard index entry. Real index sizes depend on ID distribution, encoding, compression and metadata.

![Two chunks for IDs through 100,000 and logical bitmap size at three distinct-value counts, compared with a hypothetical standard index model.](../worked-bitmap-chunks-space.png)

A logical complement needs an eligible population. In the example, `NOT Red` is calculated over eight existing non-null rows. In a real query, account for gaps in IDs, the existing-record mask and SQL NULL semantics. Counting the set bits of the AND result gives 2.

![Two eight-ID input bitmaps followed by their AND, OR, XOR and bounded complement results.](../worked-bitmap-operations.png)

#### Compare ten columns and reconstruct a filtered sum

The ten-column diagram keeps the row IDs fixed. In the bitmap, follow an equality row across to find IDs. In the bitslice, follow an ID column down to recover a value. With 100,000 rows and all 256 integer values from 0 to 255 present, the simplified equality model uses 256 logical bitmaps (3.2 MB) and the unsigned numeric model uses eight planes (100 KB). These are decimal units and logical counts. Real storage includes additional representation details such as nulls, signs, scale and compression.

![Ten ID columns with four green equality rows and two purple weighted planes. ID 2 has both weight bits set.](../worked-ten-record-indexes.png)

For orders with amounts 5, 3, 7, 2 and 6, the shipped mask keeps IDs 1, 3 and 4. Apply this mask to every amount plane. Count the resulting set bits and multiply by the weight, giving 8 + 4 + 2 = 14. This is a conceptual aggregation path. Inspect the actual query plan to learn whether IRIS selected it.

![Shipped-order bitmap, amount bit planes and masked planes, with two matching bits at each weight and a total of 14.](../worked-filtered-sum.png)

#### Build and change the five-record example

Begin with amounts 5, 3, 7, 2 and 5. Draw the four green equality rows and the three purple binary-weight rows. The schematic nodes below show the value or plane key followed by a chunk number. The displayed bit sequences omit the ID-0 position and are readable strings for the exercise. Actual global layout and encoding come from the compiled storage definition.

```text
^I("BM",5,1) = 10001     equality for value 5
^I("BS",1,1) = 11101     weight 1
^I("BS",2,1) = 01110     weight 2
^I("BS",3,1) = 10101     weight 4
```

![The five original amounts represented by four equality masks and three weighted planes.](../worked-five-record-indexes.png)

The full sum is `4 × 1 + 3 × 2 + 3 × 4 = 22`. Retaining only ID 5 gives 5. Compare this with an all-equal input and an all-distinct input. Using the same three-plane model, those cases require 5 and 25 equality bits respectively, with 15 plane bits in each. Now change ID 5 from 5 to 7. The ID moves between two equality rows and changes one bit in the weight-2 plane.

![All-equal and all-distinct values shown with the same three-plane model and the corresponding equality rows.](../worked-index-distributions.png)

![The new state after ID 5 changes from 5 to 7. Its weight-2 bit is set and its equality membership moves from 5 to 7.](../worked-index-update.png)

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

![Two bars on the same scale show one matching licence plate and 40,000 red vehicles out of 100,000 rows.](../worked-selectivity.png)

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

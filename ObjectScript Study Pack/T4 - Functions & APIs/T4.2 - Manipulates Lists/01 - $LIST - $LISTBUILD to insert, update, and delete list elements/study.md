[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T4.2: Manipulates Lists

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T4.2.html). Reference links require internet access.

## 1. $LIST/$LISTBUILD to insert, update, and delete list elements

![T4.2 visual summary of sections 1–3: 1. $LIST/$LISTBUILD to insert, update, and delete list elements; 2. $LISTGET and $LISTNEXT for retrieval; 3. Converting lists to/from strings](../visual-guide-01-v2.png)

*This diagram covers sections 1–3; use the matching numbered panel for this page.* [Chapter diagrams](../visuals.md) · [Technical review notes](../../../visual-technical-notes.md)

### Key Points

- **$LISTBUILD($LB)**: Creates a list from comma-separated values: $LB("Alice", 30, "NY")
- **$LIST for read**: $LIST(list, position) extracts element at position (1-based)
- **$LIST for write**: SET $LIST(list, position) = value replaces an element
- **$LIST range**: $LIST(list, from, to) extracts a sublist
- **Undefined elements**: $LB("a",,"c") creates a list with an undefined second element
- **Appending**: SET $LIST(list, \*+1) = value appends to the end of a list
- **Removing**: `SET $LIST(list, position) = ""` keeps an empty slot. `SET $LIST(list, from, to) = ""` removes the range

### Detailed Notes

#### Overview

Lists in ObjectScript are encoded binary structures (not delimited strings). They are created with $LISTBUILD (abbreviated $LB) and manipulated with $LIST (abbreviated $LI). Lists preserve data types internally and can contain strings, numbers, and undefined elements.

#### Creating Lists with $LISTBUILD

```objectscript
 // Create a simple list
 SET myList = $LISTBUILD("Alice", 30, "New York")

 // Shorthand $LB
 SET colors = $LB("Red", "Green", "Blue")

 // List with undefined element (note the double comma)
 SET sparse = $LB("first",, "third")

 // Empty list
 SET empty = $LB()

 // Single element
 SET single = $LB("only")
```

#### Reading List Elements with $LIST

```objectscript
 SET person = $LB("Alice", 30, "New York")

 // Extract individual elements (1-based indexing)
 WRITE $LIST(person, 1), !    // Alice
 WRITE $LIST(person, 2), !    // 30
 WRITE $LIST(person, 3), !    // New York

 // $LI shorthand
 WRITE $LI(person, 1), !      // Alice

 // Extract a sublist (from position 2 to 3)
 SET subset = $LIST(person, 2, 3)
 // subset is $LB(30, "New York")

 // Extract from position to end
 SET fromSecond = $LIST(person, 2, *)
 // fromSecond is $LB(30, "New York")
```

#### Index the list from both ends

For `$LB("A","B","C","D","E")`, position 2 reads B as a scalar. The range `$LIST(x,2,2)` returns a one-element encoded list. `$LIST(x,2,4)` returns the encoded B, C, D slice. Positions relative to `*` are evaluated against the current length. On the SET side, `*+1` appends a value.

![Positions 1 through 5, positions relative to the end and the inclusive slice from 2 through 4.](../worked-list-ruler.png)

#### Modifying List Elements with SET $LIST

```objectscript
 SET person = $LB("Alice", 30, "New York")

 // Update an element
 SET $LIST(person, 2) = 31
 // person is now $LB("Alice", 31, "New York")

 // Append to the end using *+1
 SET $LIST(person, *+1) = "alice@example.com"
 // person is now $LB("Alice", 31, "New York", "alice@example.com")

 // Replace first element
 SET $LIST(person, 1) = "Bob"
```

#### Trace the resulting positions after an edit

Predict the result of each edit starting from A B C D E. A single-position SET replaces one value, and SET at `*+1` appends. To rebuild with A B E, concatenate the encoded list from positions 1 through 2 with the encoded range from 5 through 5. Use `ZWRITE` and `$LISTLENGTH` to verify each result.

![Three independent list edits showing a replacement, append and reconstruction of A B E.](../worked-list-edits.png)

#### Removing Elements

Concatenating the retained sublists is one way to rebuild the list after deletion:

```objectscript
 SET list = $LB("A", "B", "C", "D", "E")

 // Remove element at position 3 ("C")
 SET list = $LIST(list, 1, 2) _ $LIST(list, 4, *)
 // Result: $LB("A", "B", "D", "E")

 // Remove first element
 SET list = $LIST(list, 2, *)
 // Result: $LB("B", "D", "E")

 // Remove last element
 SET list = $LIST(list, 1, *-1)
 // Result: $LB("B", "D")
```

#### Remove a range or retain an empty slot

Setting a single element to the empty string retains the element and its position. Setting an inclusive range to the empty string removes the range. To remove just one slot with the range form, use the same position for both boundaries.

```objectscript
 SET x = $LB("A","B","C","D","E")
 SET cleared = x, removed = x
 SET $LIST(cleared,3) = ""
 SET $LIST(removed,3,3) = ""
 ZWRITE cleared, removed
 WRITE $LISTLENGTH(cleared), " ", $LISTLENGTH(removed), ! // 5 4
```

![A five-element list with an empty third element versus a four-element list where D and E shift one position left.](../worked-list-clear-delete.png)

[$LIST](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flist)

#### Building Lists Incrementally

```objectscript
 SET list = ""
 FOR i = 1:1:5 {
     SET list = list _ $LB(i * 10)
 }
 // list is $LB(10, 20, 30, 40, 50)
```

### Documentation References

- [$LISTBUILD Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistbuild)
- [$LIST Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flist)
- [List Operations](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_commands)

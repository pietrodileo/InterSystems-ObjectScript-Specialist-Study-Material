[All topics](../../index.md) · [Practice quiz](quiz.md)

# T4.1: Traverses and Sorts Arrays

[Further Insights from the Exercises](<Approfondimenti esercizi/README.md>)

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T4.1.html). Reference links require internet access.

### Contents

1. [Subscript sorting (canonical numeric order)](#1-subscript-sorting-canonical-numeric-order)
2. [Traversing subscript subset with $ORDER](#2-traversing-subscript-subset-with-order)
3. [Multi-level traversal with $ORDER](#3-multi-level-traversal-with-order)
4. [$DATA to check node existence](#4-data-to-check-node-existence)

[Glossary & Cheat Sheet](#glossary--cheat-sheet)

### Visual study guide — sections 1–4

![T4.1 visual summary of sections 1–4: 1. Subscript sorting (canonical numeric order); 2. Traversing subscript subset with $ORDER; 3. Multi-level traversal with $ORDER; 4. $DATA to check node existence](visual-guide-01.png)

[View all chapter diagrams](visuals.md) · [Technical review notes](../../visual-technical-notes.md)

## 1. Subscript sorting (canonical numeric order)

### Key Points

- **Canonical numeric order**: Numeric subscripts sort by numeric value: -2, 0, 1, 10
- **String order**: Non-numeric subscripts sort in ASCII collation order after all numerics
- **Mixed subscripts**: Numerics come first, then strings: -2, 0, 1, 10, "A", "B", "a"
- **Canonical form**: A number is canonical if it equals its own numeric interpretation (no leading zeros, no trailing zeros after decimal)
- **Empty string**: The empty string "" sorts before all other subscripts
- **Case sensitivity**: Uppercase letters sort before lowercase ("A" &lt; "B" &lt; "a" &lt; "b")

### Detailed Notes

#### Overview

InterSystems IRIS stores global and local array subscripts in a well-defined collation order. Understanding this order is essential for traversing arrays predictably. The default collation places canonical numeric values first (sorted by numeric value), followed by non-numeric string values (sorted by ASCII/Unicode byte order).

#### Canonical Numeric Order

A subscript is treated as numeric if it is in **canonical form** -- meaning it equals the result of adding zero to it. For example, `1`, `-2`, `3.14`, and `0` are canonical, while `"01"`, `"3.0"`, and `"+5"` are not (those are treated as strings). Canonical numerics sort by their numeric value, so the order is: -2, -1, 0, 0.5, 1, 2, 10, 100.

```objectscript
 // Demonstrate subscript ordering
 SET data(-2) = "neg two"
 SET data(0) = "zero"
 SET data(1) = "one"
 SET data(10) = "ten"
 SET data("A") = "letter A"
 SET data("B") = "letter B"
 SET data("a") = "letter a"

 // Traversing will yield: -2, 0, 1, 10, "A", "B", "a"
 SET key = ""
 FOR {
     SET key = $ORDER(data(key))
     QUIT:key=""
     WRITE key, " = ", data(key), !
 }
```

#### String Collation

Non-canonical subscripts are stored as strings and sort by their byte values. This means uppercase ASCII letters (A-Z, codes 65-90) sort before lowercase letters (a-z, codes 97-122). Strings that look like numbers but are not canonical ("01", "3.0", "+5") sort as strings, not numbers.

```objectscript
 // "01" is NOT canonical numeric -- it sorts as a string
 SET arr(1) = "canonical one"
 SET arr("01") = "string zero-one"

 // Both nodes exist separately!
 // $ORDER yields: 1, then "01"
 SET key = ""
 FOR {
     SET key = $ORDER(arr(key))
     QUIT:key=""
     WRITE key, " -> ", arr(key), !
 }
 // Output: 1 -> canonical one
 //         01 -> string zero-one
```

#### Practical Implications

#### Worked sort: strings with numeric prefixes

Under standard subscript collation, quotes alone do not make a subscript textual: `"4"` is canonical and identifies the same node as `4`. A suffix such as `A`, `s` or `h` makes the whole value noncanonical. Sorting does **not** extract the leading number from `"10A"` or `"-8.12h"`.

For the input `"10A", "2B", "4", "C8", "-2e", "1a", "1A", "a1", "A1", "1.3G", "0.1s", "-8.12h", "1ab"`, forward traversal produces:

```text
4
"-2e"
"-8.12h"
"0.1s"
"1.3G"
"10A"
"1A"
"1a"
"1ab"
"2B"
"A1"
"C8"
"a1"
```

- `4` is the only canonical number, so it comes before every string, including the strings starting with a minus sign.
- Compare strings character by character, stopping at the first difference. For `"-2e"` and `"-8.12h"`, the minus signs tie, then `2` precedes `8`. Their numeric prefixes do not determine their order.
- Among the strings starting with `1`, the next characters are `.`, `0`, `A` and `a`, in that order. This puts `"1.3G"` before `"10A"` before `"1A"` before `"1a"`.
- If a string is an exact prefix of another, the shorter one comes first: `"1a"` precedes `"1ab"`.
- ASCII uppercase letters precede lowercase letters: `"A1"`, then `"C8"`, then `"a1"`.

```objectscript
Set values = $LISTBUILD("10A","2B","4","C8","-2e","1a","1A","a1","A1","1.3G","0.1s","-8.12h","1ab")
For i=1:1:$LISTLENGTH(values) {
    Set sample($LIST(values,i)) = 1
}
Set key = ""
For {
    Set key = $ORDER(sample(key))
    Quit:key=""
    Write key, !
}
```

These are standard collation rules; a global configured with a different collation can behave differently. See [T4.4: logical operators, Follows and Sorts After](#topic=T4.4) for `]` versus `]]`, short-circuit evaluation and negative modulo. Those operators belong to T4.4, while this section explains array subscript order.

When designing globals, choose subscripts carefully. If you need predictable numeric sort, ensure values are canonical. If you mix types, be aware that `-3`, `0`, `5` sort first, then `"Apple"`, `"Banana"`, `"apple"` follow. This ordering is consistent across local arrays, process-private globals, and persistent globals.

### Documentation References

- [Subscript Sorting](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables)
- [Canonical Form](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables)
- [Collation and Subscript-Level Mapping](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_structure)

## 2. Traversing subscript subset with $ORDER

### Key Points

- **$ORDER(array(subscript))**: Returns the next subscript at the same level after the given subscript
- **Empty string start**: Use `""` as starting subscript to get the first subscript
- **Loop termination**: $ORDER returns `""` when no more subscripts exist
- **Direction parameter**: $ORDER(array(subscript), direction) where 1=forward (default), -1=reverse
- **Value by reference**: $ORDER(array(subscript), direction, .datavalue) retrieves data in one call
- **Subscript subset**: Combine $ORDER with a starting point to traverse a portion of an array

### Detailed Notes

#### Overview

$ORDER is the fundamental function for traversing arrays in ObjectScript. It returns the next subscript at the same level, enabling iteration through all nodes of a global or local array. The function is efficient because it follows the internal B-tree structure directly.

#### Basic $ORDER Loop

The standard pattern starts with an empty string and loops until $ORDER returns an empty string:

```objectscript
 // Basic forward traversal
 SET ^colors(1) = "Red"
 SET ^colors(2) = "Green"
 SET ^colors(5) = "Blue"
 SET ^colors(10) = "Yellow"

 SET key = ""
 FOR {
     SET key = $ORDER(^colors(key))
     QUIT:key=""
     WRITE "Key: ", key, " Value: ", ^colors(key), !
 }
 // Output: Key: 1 Value: Red
 //         Key: 2 Value: Green
 //         Key: 5 Value: Blue
 //         Key: 10 Value: Yellow
```

#### Starting from a Specific Point

You can start traversal from any subscript -- $ORDER returns the NEXT subscript after the one you provide:

```objectscript
 // Start traversing from subscript 3 (gets next one: 5)
 SET key = 3
 FOR {
     SET key = $ORDER(^colors(key))
     QUIT:key=""
     WRITE key, " = ", ^colors(key), !
 }
 // Output: 5 = Blue
 //         10 = Yellow
```

#### Reverse Traversal with Direction -1

Pass -1 as the second argument to traverse in reverse order:

```objectscript
 // Reverse traversal
 SET key = ""
 FOR {
     SET key = $ORDER(^colors(key), -1)
     QUIT:key=""
     WRITE key, " = ", ^colors(key), !
 }
 // Output: 10 = Yellow
 //         5 = Blue
 //         2 = Green
 //         1 = Red
```

#### Retrieving Data with the Third Argument

The third argument (passed by reference) retrieves the node's data value in the same call, avoiding a separate global reference:

```objectscript
 // Efficient: get key AND value in one operation
 SET key = ""
 FOR {
     SET key = $ORDER(^colors(key), 1, value)
     QUIT:key=""
     WRITE key, " = ", value, !
 }
```

This is more efficient for globals because it avoids a second disk/cache lookup per iteration.

### Documentation References

- [$ORDER Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_forder)
- [Traversing Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_using#GGBL_using_traversing)

## 3. Multi-level traversal with $ORDER

### Key Points

- **Multi-level arrays**: Globals often have multiple subscript levels: ^data(level1, level2, level3)
- **Nested loops**: Use one $ORDER loop per subscript level
- **$ORDER at each level**: Each inner loop starts with "" and traverses all subscripts at that level
- **Reverse traversal**: Use direction -1 at any level for reverse order
- **$QUERY alternative**: Traverses all nodes at all levels in a single call (returns full subscript reference)

### Detailed Notes

#### Overview

Real-world globals typically have multiple subscript levels. To traverse all data, you nest $ORDER loops, one for each level. Each loop independently iterates its subscript level within the context set by the outer loops.

#### Two-Level Traversal

```objectscript
 // Build a two-level structure
 SET ^students("Math", "Alice") = 95
 SET ^students("Math", "Bob") = 87
 SET ^students("Science", "Alice") = 92
 SET ^students("Science", "Charlie") = 88

 // Nested traversal
 SET subject = ""
 FOR {
     SET subject = $ORDER(^students(subject))
     QUIT:subject=""
     WRITE "Subject: ", subject, !
     SET student = ""
     FOR {
         SET student = $ORDER(^students(subject, student), 1, grade)
         QUIT:student=""
         WRITE "  ", student, " = ", grade, !
     }
 }
 // Output:
 //   Subject: Math
 //     Alice = 95
 //     Bob = 87
 //   Subject: Science
 //     Alice = 92
 //     Charlie = 88
```

#### Three-Level Traversal

```objectscript
 // Three-level structure: ^data(year, month, day) = info
 SET ^data(2025, 1, 15) = "Event A"
 SET ^data(2025, 3, 1) = "Event B"
 SET ^data(2025, 3, 20) = "Event C"
 SET ^data(2026, 1, 5) = "Event D"

 SET year = ""
 FOR {
     SET year = $ORDER(^data(year))
     QUIT:year=""
     SET month = ""
     FOR {
         SET month = $ORDER(^data(year, month))
         QUIT:month=""
         SET day = ""
         FOR {
             SET day = $ORDER(^data(year, month, day), 1, info)
             QUIT:day=""
             WRITE year, "-", month, "-", day, ": ", info, !
         }
     }
 }
```

#### Reverse Traversal at Any Level

```objectscript
 // Reverse outer level, forward inner level
 SET subject = ""
 FOR {
     SET subject = $ORDER(^students(subject), -1)
     QUIT:subject=""
     WRITE "Subject: ", subject, !
     SET student = ""
     FOR {
         SET student = $ORDER(^students(subject, student), 1, grade)
         QUIT:student=""
         WRITE "  ", student, " = ", grade, !
     }
 }
 // Output: Science first, then Math (reverse alphabetical)
```

#### Using $QUERY for Flat Traversal

$QUERY traverses all nodes at all levels in a single loop, returning the full reference as a string:

```objectscript
 SET ref = "^students"
 FOR {
     SET ref = $QUERY(@ref)
     QUIT:ref=""
     WRITE ref, " = ", @ref, !
 }
 // Output:
 //   ^students("Math","Alice") = 95
 //   ^students("Math","Bob") = 87
 //   ^students("Science","Alice") = 92
 //   ^students("Science","Charlie") = 88
```

#### Follow the full reference through the tree

In the student tree, `$QUERY` visits Alice then Bob under Math and Alice then Charlie under Science. Each return value is the full reference to a node with a value, so a repeated leaf name stays unambiguous. `$ORDER` returns the next subscript at a chosen level. Use `$QUERY(^students)` for the first descendant of the literal root, then `$QUERY(@ref)` when `ref` contains the name of the node visited. Use `@ref` to read that node.

![Four numbered student leaves grouped by Math and Science in depth-first visit order.](worked-query-tree.png)

Name indirection resolves a string as a reference. `$QUERY(ref)` instead treats `ref` as the local variable being traversed. Use `@ref@(subscript)` where the base reference is dynamic and a subscript is supplied separately. When `a="b"`, `b="c"` and `c=42`, each additional `@` resolves one level in the chain. For a dynamic routine or method action, keep the target set small and controlled. See T4.6 §1 for method dispatch.

![Variables a, b and c with each additional dereference shown until the value 42 is reached.](worked-indirection-chain.png)

[$QUERY](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fquery) · [ObjectScript indirection](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_op_indirection)

### Documentation References

- [$ORDER Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_forder)
- [$QUERY Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fquery)
- [Traversing Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_using#GGBL_using_traversing)

## 4. $DATA to check node existence

### Key Points

- **$DATA returns 0**: Node does not exist
- **$DATA returns 1**: Node exists and has data, but no descendants
- **$DATA returns 10**: Node has descendants but no data at this level
- **$DATA returns 11**: Node has both data and descendants
- **$D shorthand**: $D is a valid abbreviation for $DATA
- **Two-argument form**: $DATA(var, target) stores the node's value in target if it exists

### Detailed Notes

#### Overview

$DATA (abbreviated $D) is the standard way to check whether a variable or global node exists before accessing it. It returns an integer that indicates both whether data exists at that node and whether descendant nodes exist below it.

#### Return Values Explained

```objectscript
 KILL myarray
 SET myarray(1) = "data"
 SET myarray(2, "child") = "nested"
 SET myarray(3) = "parent"
 SET myarray(3, "child") = "nested"

 WRITE $DATA(myarray(0)), !     // 0  - does not exist
 WRITE $DATA(myarray(1)), !     // 1  - has data, no children
 WRITE $DATA(myarray(2)), !     // 10 - no data, has children
 WRITE $DATA(myarray(3)), !     // 11 - has data AND children
```

#### Read the two digits as two questions

Use the left position to record whether descendants are present and the right position to record whether the node itself holds data. A branch without a value returns 10, so it admits traversal but a direct read can raise `<UNDEFINED>`. A node explicitly assigned the empty string has data. Test for data using `$DATA(node)#2`.

![Four $DATA results arranged by whether the node contains data and has descendants.](worked-data-node-grid.png)

[$DATA](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)

#### Using $DATA in Conditional Logic

```objectscript
 // Check if a node exists before reading
 IF $DATA(^config("timeout")) {
     SET timeout = ^config("timeout")
 } ELSE {
     SET timeout = 30  // default
 }

 // More concise: check for data presence (1 or 11)
 // Use modular arithmetic: $DATA returns 1 or 11 when data exists
 IF $DATA(^config("timeout")) # 2 {
     // Node has data (return value is 1 or 11)
     SET timeout = ^config("timeout")
 }

 // Check for descendants (10 or 11)
 IF $DATA(^config("timeout")) \ 10 {
     // Node has descendant subscripts
     WRITE "Has child nodes", !
 }
```

#### Two-Argument Form

The second argument receives the node's value (if data exists), avoiding a separate read:

```objectscript
 IF $DATA(^config("timeout"), value) # 2 {
     WRITE "Timeout is: ", value, !
 } ELSE {
     WRITE "No timeout configured", !
 }
```

#### Common Pattern: Checking Variable Existence

```objectscript
 // Check if a local variable is defined
 IF '$DATA(myVar) {
     SET myVar = "default"
 }

 // Shorthand $D
 IF $D(^globalNode) WRITE "Exists", !

 // $DATA on undefined variables returns 0
 KILL x
 WRITE $D(x), !    // 0
 SET x = 5
 WRITE $D(x), !    // 1
 SET x(1) = 10
 WRITE $D(x), !    // 11
```

#### $DATA vs $GET

$DATA tells you IF something exists; $GET retrieves the value with a default. They serve different purposes:

```objectscript
 // $GET returns the value or a default
 SET timeout = $GET(^config("timeout"), 30)

 // $DATA tells you about existence and structure
 SET status = $DATA(^config("timeout"))
```

### Documentation References

- [$DATA Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [Multidimensional Arrays](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables)

## Exam Preparation Summary

### Critical Concepts to Master:

1. **Subscript collation**: Canonical numerics sort first by value, then strings sort by ASCII byte order
2. **Canonical form**: Know which values are canonical (1, -2, 3.14) vs non-canonical ("01", "3.0", "+5")
3. **$ORDER pattern**: Empty string start, FOR loop, QUIT:key="" termination
4. **$ORDER direction**: 1 for forward (default), -1 for reverse
5. **$ORDER third argument**: Retrieves data by reference, more efficient for globals
6. **Nested $ORDER**: One loop per subscript level for multi-level traversal
7. **$DATA return values**: 0 (nothing), 1 (data only), 10 (children only), 11 (both)
8. **$DATA modular arithmetic**: `# 2` to check for data, `\ 10` to check for descendants

### Common Exam Scenarios:

- Predicting the order of subscripts in a mixed numeric/string array
- Writing a correct $ORDER loop to traverse a global
- Determining the output of nested $ORDER traversal
- Choosing between $DATA, $GET, and $ORDER for a given task
- Identifying canonical vs non-canonical subscript values
- Using $ORDER with direction -1 for reverse traversal
- Using $QUERY vs nested $ORDER for flat traversal

### Hands-On Practice Recommendations:

- Create arrays with mixed numeric and string subscripts and verify the traversal order
- Write nested $ORDER loops for two-level and three-level globals
- Experiment with $DATA on nodes with and without data and descendants
- Use $ORDER with the third argument and compare performance to separate reads
- Practice reverse traversal and traversal from a specific starting point
- Try $QUERY on multi-level globals and compare to nested $ORDER approach

## Glossary & Cheat Sheet

### Key terms

- **Sparse multidimensional array**
  - **Subscript** — Identifies a branch or leaf in the tree.
  - **Node value** — Can exist independently of child nodes.
- **Collation**
  - **Canonical numeric subscript** — Sorts numerically under standard collation.
  - **Text subscript** — Sorts as text, so 02 is distinct from canonical 2.
- **Traversal**
  - `$ORDER` — Returns the next sibling subscript, or the previous one with direction -1.
  - `$QUERY` — Returns a full reference to the next or previous node.
  - **Nested loops** — Visit each level of a multidimensional structure.
- **Node state**
  - `$DATA` — Returns 0, 1, 10 or 11 for neither, value only, descendants only or both.
  - `$GET` — Reads a value without raising an undefined-variable error.
  - `KILL` — Removes a variable or a node and its descendants.
- **ObjectScript commands**
  - `ELSE` — Runs the alternative branch when the condition is false.
  - `FOR` — Repeats a block or command according to a loop specification.
  - `IF` — Runs the following command or block when its condition is true.
  - `QUIT` — Leaves the current loop, block or invocation as determined by context.
  - `SET` — Assigns a value to a variable, property or assignable expression.
  - `WHILE` — Repeats the block while its condition holds.
  - `WRITE` — Sends formatted output to the current device.

### System methods and functions

- `$DATA(node)` — Reports whether a node has data, descendants, both or neither.
- `$GET(node, default)` — Returns the node value or a default.
- `$ORDER(node, -1)` — Finds the previous sibling subscript.
- `$ORDER(node, direction)` — Returns the next or previous sibling subscript.
- `$QUERY(node, direction)` — Returns the next or previous full node reference.

Official reference: [ObjectScript $ORDER](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_forder).

### Visual recap

![T4.1 Glossary & Cheat Sheet — Key terms and core syntax, 1/2: Sparse multidimensional array; Collation; Traversal; Node state; ObjectScript commands](visual-guide-glossary-01.png)
![T4.1 Glossary & Cheat Sheet — System methods and functions, 2/2: System methods and functions](visual-guide-glossary-02.png)

[All topics](../../index.md) · [Practice quiz](quiz.md)

# T5.3: Diagnoses Common Errors

[Further Insights from the Exercises](<Approfondimenti esercizi/README.md>)

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T5.3.html). Reference links require internet access.

### Contents

1. [&lt;SUBSCRIPT&gt; errors](#1-subscript-errors)
2. [&lt;PROTECT&gt; errors](#2-protect-errors)
3. [&lt;FRAMESTACK&gt; errors](#3-framestack-errors)
4. [&lt;UNDEFINED&gt; errors](#4-undefined-errors)
5. [&lt;INVALID OREF&gt; errors](#5-invalid-oref-errors)
6. [&lt;CLASS DOES NOT EXIST&gt; errors](#6-class-does-not-exist-errors)
7. [&lt;METHOD DOES NOT EXIST&gt; errors](#7-method-does-not-exist-errors)
8. [&lt;PROPERTY DOES NOT EXIST&gt; errors](#8-property-does-not-exist-errors)
9. [&lt;SYNTAX&gt; errors](#9-syntax-errors)
10. [Other important errors to remember](#10-other-important-errors-to-remember)

[Glossary & Cheat Sheet](#glossary--cheat-sheet)

### Visual study guide — sections 1–3

![T5.3 visual summary of sections 1–3: 1. <SUBSCRIPT> errors; 2. <PROTECT> errors; 3. <FRAMESTACK> errors](visual-guide-01.png)

[View all chapter diagrams](visuals.md) · [Technical review notes](../../visual-technical-notes.md)

## 1. &lt;SUBSCRIPT&gt; errors

### Key Points

- An invalid subscript or an oversized encoded key can raise `<SUBSCRIPT>`.
- Check whether the database permits empty global subscripts.
- A valid array node with no assigned value can raise `<UNDEFINED>` when read directly.
- A single-element `$LIST` read beyond the end of a valid list raises `<NULL VALUE>`.

### Detailed Notes

Validate the key before looking up the value. A global reference must satisfy the database rules for subscripts and fit within the encoded key length limit. A valid reference can still point to a node with no stored value.

#### Empty global subscript

When null subscripts are disabled, evaluating `^Orders("")` can raise `<SUBSCRIPT>`. If an order ID must be nonempty, check it before constructing the reference.

```objectscript
Set orderId=""
If orderId="" {
    Write "Missing order ID",!
} Else {
    Write $Get(^Orders(orderId),"Unknown order"),!
}
```

`$GET` supplies a fallback for an absent value. IRIS must still evaluate the reference, so the fallback cannot protect against a malformed key.

#### Encoded key length

A global reference includes the global name and the encoded subscripts. If each level of a hierarchy appends more text to a path used as a key, the reference can grow too long even while the path fits in a string. Use a short identifier as the key and store the full path as the node value.

#### Missing array node

```objectscript
New items
Set items(1)="Apple",items(3)="Cherry"
; Write items(2)                 ; <UNDEFINED>
Write $Get(items(2),"Missing"),!  ; Missing
If $Data(items(2))#2 {
    Write items(2),!
}
```

The subscript 2 is legal. The missing value causes the failure. The expression `$DATA(items(2))#2` checks whether the node itself has a value, even if it has descendants.

#### List position beyond the end

A list position identifies an element inside an encoded value. For a single-element read, `$LIST` raises `<NULL VALUE>` when the requested positive position exceeds the list length.

```objectscript
Set fruits=$ListBuild("Apple","Banana","Cherry")
Write $ListGet(fruits,5,"N/A"),!  ; N/A
Write $List(fruits,5)             ; <NULL VALUE>
```

Use `$LISTGET` for an optional element or `$LISTDATA` to test whether a position contains a value. Even a position within the list length can be undefined.

### Documentation References

- [&lt;SUBSCRIPT&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_system)
- [$GET Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fget)
- [$DATA Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [$LIST Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flist)
- [$LISTGET Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistget)

## 2. &lt;PROTECT&gt; errors

### Key Points

- **Database read-only**: Writing to a global in a read-only or mounted read-only database
- **Insufficient permissions**: Process lacks the required resource privileges to access a database
- **Namespace access denied**: Process not permitted to switch to or operate in a namespace
- **Role missing database resource**: User's roles do not include Read-Write access to the database resource
- **System globals**: Certain system globals are protected and cannot be modified by application code
- **Resolution**: Check database properties, user roles, and resource allocations in Management Portal

### Detailed Notes

#### Overview

`<PROTECT>` errors occur when a process attempts an operation that violates security constraints or database access permissions. These errors are security-related and require understanding of the InterSystems IRIS security model: resources, roles, and database permissions.

`<PROTECT>` indicates that IRIS blocked an operation because of access permissions, such as writing a global or updating a table without the required privileges. Reproduce the failure with the same user and namespace, then check the operation and permissions involved. A retry or a `CATCH` block can report the error, but it does not grant access.

#### Writing to a Read-Only Database

```objectscript
// ERROR: Database is mounted read-only
// (e.g., IRISSYS or a database mounted for backup)
Set ^SomeGlobal = "value"   // <PROTECT> if database is read-only

// Checking if you can write to the current namespace:
ClassMethod CanWrite() As %Boolean
{
    TRY {
        Set testKey = "##TEST##" _ $JOB
        Set ^CacheTemp(testKey) = 1
        Kill ^CacheTemp(testKey)
        Return 1
    }
    CATCH ex {
        If ex.Name = "<PROTECT>" {
            Return 0
        }
        THROW ex
    }
}
```

#### Handling in Application Code

```objectscript
ClassMethod SaveData(key As %String, value As %String) As %Status
{
    TRY {
        Set ^AppData(key) = value
        Return $$$OK
    }
    CATCH ex {
        If ex.Name = "<PROTECT>" {
            // Provide a clear message to the user
            Return $$$ERROR($$$GeneralError,
                "Cannot write to database. Check that the database " _
                "is not read-only and that your account has " _
                "Read-Write access to the database resource.")
        }
        Return ex.AsStatus()
    }
}
```

#### Common Causes and Resolutions

```text
Cause: Database is read-only
  Check: Management Portal > System Administration > Configuration >
         System Configuration > Local Databases
  Fix:   Change database from Read-Only to Read-Write

Cause: User lacks database resource permission
  Check: Management Portal > System Administration > Security >
         Users > [user] > Roles tab
  Fix:   Add a role that has Read-Write on the database resource

Cause: Application runs as UnknownUser with minimal privileges
  Check: Management Portal > System Administration > Security >
         Users > UnknownUser
  Fix:   Assign appropriate roles or configure application to
         authenticate properly

Cause: Namespace default database differs from expectation
  Check: Management Portal > System Administration > Configuration >
         System Configuration > Namespaces
  Fix:   Verify the global database mapping for the namespace
```

#### Programmatic Security Check

```objectscript
ClassMethod CheckDatabaseAccess(namespace As %String) As %String
{
    // Get the default database for a namespace
    Set db = ##class(%SYS.Namespace).GetGlobalDest(namespace)
    Write "Global database: ", db, !

    // Check current user's roles
    Write "Current user: ", $USERNAME, !
    Write "Current roles: ", $ROLES, !

    Return db
}
```

### Documentation References

- [&lt;PROTECT&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_gen#RERR_PROTECT)
- [Database Security](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCAS_dbsecurity)
- [Resources, Roles, and Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCAS_roles)
- [Managing Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCAS_dbsrv)

## 3. &lt;FRAMESTACK&gt; errors

### Key Points

- **Infinite recursion**: Most common cause; a method calls itself without a proper base case
- **Excessive call depth**: Even non-recursive code can exhaust the frame stack with deeply nested call chains
- **Indirect recursion**: Method A calls Method B, which calls Method A, creating an infinite loop
- **Frame stack**: Fixed-size stack that stores return addresses and context for each method call
- **Base case**: Every recursive method must have a condition that stops the recursion
- **Iterative alternatives**: Convert deep recursion to iterative loops when possible

### Detailed Notes

#### Overview

`<FRAMESTACK>` errors occur when the execution call stack overflows. Each method call, DO command, or XECUTE pushes a frame onto the stack. When the stack is exhausted (typically after thousands of nested calls), IRIS raises a `<FRAMESTACK>` error. The most common cause is infinite recursion.

A recursive walk needs a base case, and each recursive call must make progress toward it. If `Walk(node)` calls `Walk(node)` again with the same input, the stack grows until IRIS raises `<FRAMESTACK>`. Trace a small input and confirm that every path either changes the input toward the base case or returns.

#### Infinite Recursion - Direct

```objectscript
// ERROR: No base case - infinite recursion
ClassMethod BadFactorial(n As %Integer) As %Integer
{
    // Missing: If n <= 1 Return 1
    Return n * ..BadFactorial(n - 1)   // Never stops!
    // Calls: BadFactorial(5) -> BadFactorial(4) -> ... -> BadFactorial(-9999) -> <FRAMESTACK>
}

// FIX: Add a proper base case
ClassMethod Factorial(n As %Integer) As %Integer
{
    If n <= 1 {
        Return 1    // BASE CASE - stops recursion
    }
    Return n * ..Factorial(n - 1)
}
```

#### Infinite Recursion - Indirect

```objectscript
// ERROR: Indirect recursion - A calls B, B calls A
ClassMethod ProcessA(data As %String)
{
    // Some processing...
    Set data = data _ "A"
    Do ..ProcessB(data)     // Calls B
}

ClassMethod ProcessB(data As %String)
{
    // Some processing...
    Set data = data _ "B"
    Do ..ProcessA(data)     // Calls A -> infinite loop!
}

// FIX: Add termination condition
ClassMethod ProcessA(data As %String, depth As %Integer = 0)
{
    If depth > 100 {
        Write "Maximum processing depth reached", !
        Return
    }
    Set data = data _ "A"
    Do ..ProcessB(data, depth + 1)
}

ClassMethod ProcessB(data As %String, depth As %Integer = 0)
{
    If depth > 100 {
        Write "Maximum processing depth reached", !
        Return
    }
    Set data = data _ "B"
    Do ..ProcessA(data, depth + 1)
}
```

#### Converting Recursion to Iteration

```objectscript
// RECURSIVE version - may cause <FRAMESTACK> for deep trees
ClassMethod TraverseTree(node As %String)
{
    Quit:node=""
    Write node, !
    Set child = $ORDER(^Tree(node, ""))
    While child '= "" {
        Do ..TraverseTree(child)    // Recursive call
        Set child = $ORDER(^Tree(node, child))
    }
}

// ITERATIVE version - uses an explicit stack (no <FRAMESTACK> risk)
ClassMethod TraverseTreeIterative(startNode As %String)
{
    // Use a local array as an explicit stack
    Set stackTop = 1
    Set stack(stackTop) = startNode

    While stackTop > 0 {
        // Pop from stack
        Set node = stack(stackTop)
        Set stackTop = stackTop - 1

        If node = "" Continue

        Write node, !

        // Push children onto stack
        Set child = $ORDER(^Tree(node, ""))
        While child '= "" {
            Set stackTop = stackTop + 1
            Set stack(stackTop) = child
            Set child = $ORDER(^Tree(node, child))
        }
    }
}
```

#### Catching Errors

```objectscript
ClassMethod SafeRecursion(data As %String) As %Status
{
    TRY {
        Do ..DeepRecursiveProcess(data, 0)
        Return $$$OK
    }
    CATCH ex {
        If ex.Name = "<FRAMESTACK>" {
            Return $$$ERROR($$$GeneralError,
                "Operation exceeded maximum recursion depth. " _
                "Data may be too deeply nested.")
        }
        Return ex.AsStatus()
    }
}

ClassMethod DeepRecursiveProcess(data As %String, depth As %Integer)
{
    // Guard clause: prevent <FRAMESTACK> with explicit limit
    If depth > 500 {
        Throw ##class(%Exception.General).%New(
            "MaxDepth", 5001, , "Recursion depth exceeded 500")
    }
    // ... recursive processing ...
}
```

### Documentation References

- [&lt;FRAMESTACK&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_gen#RERR_FRAMESTACK)
- [Process Memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSTU_process)
- [Maximum Per-Process Memory](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSTU_process)

### Visual study guide — sections 4–6

![T5.3 visual summary of sections 4–6: 4. <UNDEFINED> errors; 5. <INVALID OREF> errors; 6. <CLASS DOES NOT EXIST> errors](visual-guide-02.png)

[View all chapter diagrams](visuals.md) · [Technical review notes](../../visual-technical-notes.md)

## 4. &lt;UNDEFINED&gt; errors

### Key Points

- **Undefined local variable**: Using a variable that was never assigned a value
- **Undefined global**: Referencing a global node that does not exist (reading, not setting)
- **Typo in variable name**: Misspelling a variable name creates a different (undefined) variable
- **Variable not initialized**: Code path reaches a variable use before its assignment
- **$GET to prevent**: Use $GET(variable, default) to safely access potentially undefined variables
- **$DATA to check**: Use $DATA(variable) to test existence before accessing

### Detailed Notes

#### Overview

`<UNDEFINED>` is the most common runtime error in ObjectScript. It occurs when code attempts to read the value of a variable (local or global) that has no value assigned. The error message includes the variable name, making it relatively easy to diagnose. Prevention relies on defensive coding practices.

`<UNDEFINED>` means code read a variable or global node that has no assigned value; it is different from a defined variable containing an empty string. For optional display data, `$GET(nickname,"guest")` supplies a fallback without defining `nickname`. For required data, find out why it is missing and report or repair that condition instead of silently substituting a default.

#### Undefined Local Variable

```objectscript
// ERROR: Variable never assigned
ClassMethod UndefinedExample()
{
    // Write result  // <UNDEFINED> - 'result' was never set

    // Common pattern: conditional assignment
    Set inputValue = ""
    If inputValue '= "" {
        Set processed = $ZCONVERT(inputValue, "U")
    }
    // ERROR: If inputValue was "", 'processed' was never set
    Write processed   // <UNDEFINED> *processed

    // FIX: Initialize before conditional
    Set processed = ""
    If inputValue '= "" {
        Set processed = $ZCONVERT(inputValue, "U")
    }
    Write processed, !   // Safe - always has a value
}
```

#### Typos in Variable Names

```objectscript
// ERROR: Typo creates a different variable
ClassMethod TypoExample()
{
    Set customerName = "John Doe"

    // ... many lines later ...

    // Typo: 'custormerName' instead of 'customerName'
    Write custormerName   // <UNDEFINED> *custormerName

    // ObjectScript is case-sensitive for variable names!
    Set myValue = 42
    Write MyValue         // <UNDEFINED> *MyValue  (capital M!)
    Write myvalue         // <UNDEFINED> *myvalue  (lowercase v!)
    Write myValue, !      // Correct: 42
}
```

#### Variable Not Initialized on All Code Paths

```objectscript
// ERROR: Variable only set on some branches
ClassMethod ConditionalBug(type As %String) As %String
{
    If type = "A" {
        Set result = "Type A processing"
    }
    ElseIf type = "B" {
        Set result = "Type B processing"
    }
    // What if type = "C"? 'result' is never set!
    Return result    // <UNDEFINED> *result when type = "C"

    // FIX: Initialize with default before conditionals
}

ClassMethod ConditionalFixed(type As %String) As %String
{
    Set result = "Unknown type: " _ type    // Default value

    If type = "A" {
        Set result = "Type A processing"
    }
    ElseIf type = "B" {
        Set result = "Type B processing"
    }
    Return result    // Always has a value
}
```

#### Using $GET to Prevent

```objectscript
ClassMethod SafeAccessExamples()
{
    // $GET with local variables
    Set name = $GET(undefinedVar)           // Returns ""
    Set name = $GET(undefinedVar, "N/A")   // Returns "N/A"

    // $GET with global variables
    Set config = $GET(^Config("timeout"), 30)  // Default 30 if not set

    // $GET with object properties (when object might be "")
    Set obj = ##class(MyApp.Person).%OpenId(999)
    // If ID 999 doesn't exist, obj = ""
    // obj.Name would cause an error, but:
    If obj '= "" {
        Set name = obj.Name
    }
    Else {
        Set name = "Not found"
    }

    // $GET with multidimensional array
    Set data(1) = "first"
    Set data(3) = "third"
    // data(2) is not set
    For i = 1:1:3 {
        Write i, ": ", $GET(data(i), "(empty)"), !
    }
    // Output:
    // 1: first
    // 2: (empty)
    // 3: third
}
```

#### Using $DATA to Check Existence

```objectscript
ClassMethod DataCheckExamples()
{
    Set ^Config("host") = "localhost"
    Set ^Config("port") = 8080
    // ^Config("password") is not set

    // $DATA returns:
    // 0 - node does not exist
    // 1 - node has data, no children
    // 10 - node has children, no data
    // 11 - node has both data and children

    If $DATA(^Config("password")) {
        Set pw = ^Config("password")
    }
    Else {
        Write "Password not configured!", !
    }

    // Compact form using $DATA's truthiness
    Set host = $SELECT($DATA(^Config("host")):^Config("host"), 1:"127.0.0.1")
}
```

#### Undefined Global Reference

```objectscript
// ERROR: Reading a global that doesn't exist
Kill ^TempData
Write ^TempData(1)    // <UNDEFINED> *^TempData(1)

// FIX: Use $GET
Write $GET(^TempData(1), "not set"), !

// FIX: Use $DATA
If $DATA(^TempData(1)) {
    Write ^TempData(1), !
}

// NOTE: Setting a global never causes <UNDEFINED>
Set ^TempData(1) = "value"   // Always works (assuming no <PROTECT>)
```

#### Comprehensive Defensive Pattern

```objectscript
Include %occStatus

ClassMethod ProcessRecord(id As %Integer) As %Status
{
    TRY {
        // Defensive: validate inputs
        If '$DATA(id) || (id = "") {
            Return $$$ERROR($$$GeneralError, "ID is required")
        }

        // Defensive: check object exists before using
        Set obj = ##class(MyApp.Record).%OpenId(id, , .sc)
        $$$ThrowOnError(sc)
        If obj = "" {
            Return $$$ERROR($$$GeneralError, "Record not found: " _ id)
        }

        // Defensive: use $GET for optional properties
        Set category = $GET(obj.Category, "General")
        Set priority = $GET(obj.Priority, 3)

        // Defensive: use $GET for global lookups
        Set config = $GET(^AppConfig("maxRetries"), 5)

        Return $$$OK
    }
    CATCH ex {
        If ex.Name = "<UNDEFINED>" {
            Return $$$ERROR($$$GeneralError,
                "Undefined variable: " _ ex.Data _ " at " _ ex.Location)
        }
        Return ex.AsStatus()
    }
}
```

### Documentation References

- [&lt;UNDEFINED&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_gen#RERR_UNDEFINED)
- [$GET Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fget)
- [$DATA Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [Local Variables](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables)

## 5. &lt;INVALID OREF&gt; errors

### Key Points

- **Calling method on non-object**: Using dot syntax on a value that is not a valid object reference (empty string, number)
- **Failed %OpenId**: `%OpenId()` returns `""` when the ID doesn't exist; calling a method on that result triggers the error
- **Expired OREF**: Object reference becomes invalid after the object is closed or goes out of scope
- **$ISOBJECT check**: Always verify an OREF is valid with `$ISOBJECT()` before accessing properties or methods
- **%Status checking**: Use the status output parameter of `%OpenId()` to detect and handle open failures
- **Common pattern**: Open → check → use; never assume `%OpenId()` succeeds

### Detailed Notes

#### Overview

`<INVALID OREF>` errors occur when code attempts to call a method or access a property on a value that is not a valid object reference. The most common cause is using the result of `%OpenId()` without checking whether it returned a valid object. If the requested ID does not exist, `%OpenId()` returns `""`, and any subsequent dot-syntax access on that value triggers `<INVALID OREF>`.

#### Failed %OpenId Leading to INVALID OREF

```objectscript
// ERROR: %OpenId returns "" when ID doesn't exist
ClassMethod DisplayPerson(id As %Integer)
{
    Set person = ##class(MyApp.Person).%OpenId(id)
    // If id 999 doesn't exist, person = ""
    Write person.Name, !    // <INVALID OREF> error!
}

// FIX: Check with $ISOBJECT before use
ClassMethod DisplayPersonSafe(id As %Integer) As %Status
{
    Set person = ##class(MyApp.Person).%OpenId(id)
    If '$ISOBJECT(person) {
        Write "Person not found: ", id, !
        Return $$$ERROR($$$GeneralError, "Person not found: " _ id)
    }
    Write person.Name, !
    Return $$$OK
}
```

#### Expired or Killed Object Reference

```objectscript
// ERROR: OREF becomes invalid after object is killed
ClassMethod OrefScopeIssue()
{
    Set obj = ##class(%ArrayOfDataTypes).%New()
    Do obj.SetAt("value1", "key1")

    // Kill the object
    Set obj = ""

    // Now obj is "" (empty string), not an OREF
    Do obj.SetAt("value2", "key2")    // <INVALID OREF> error!

    // FIX: Check before use
    If $ISOBJECT(obj) {
        Do obj.SetAt("value2", "key2")
    }
}
```

#### Using %Status Output Parameter

```objectscript
// BEST PRACTICE: Use the status parameter of %OpenId
ClassMethod ProcessRecord(id As %Integer) As %Status
{
    Set record = ##class(MyApp.Record).%OpenId(id, , .sc)
    If $$$ISERR(sc) {
        // Open failed - sc contains the reason
        Return sc
    }
    If '$ISOBJECT(record) {
        Return $$$ERROR($$$GeneralError, "Record not found: " _ id)
    }

    // Safe to use record
    Set record.Status = "Processed"
    Return record.%Save()
}
```

### Documentation References

- [&lt;INVALID OREF&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_gen#RERR_INVALID_OREF)
- [$ISOBJECT Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fisobject)
- [%OpenId Method](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_openid)

## 6. &lt;CLASS DOES NOT EXIST&gt; errors

### Key Points

- **Misspelled class name**: Typo in the class name used with `##class()` causes immediate failure
- **Missing package name**: Using a short class name without the full package path
- **Class not compiled**: The class exists in source but has not been compiled yet
- **Case sensitivity**: Class names in ObjectScript are case-sensitive
- **Verify with %Dictionary**: Use `##class(%Dictionary.ClassDefinition).%ExistsId()` to check at runtime
- **IDE auto-complete**: Use Studio or VS Code with ObjectScript extensions to prevent typos

### Detailed Notes

#### Overview

`<CLASS DOES NOT EXIST>` errors occur when code references a class that cannot be found in the class dictionary. This typically happens due to typos in `##class()` calls, missing package prefixes, or referencing a class that has not been compiled. The error includes the class name that was not found, making diagnosis straightforward.

#### Typo in Class Name

```objectscript
// ERROR: Misspelled class name
ClassMethod CreatePerson() As %Status
{
    // Typo: "Perso" instead of "Person"
    Set person = ##class(MyApp.Perso).%New()    // <CLASS DOES NOT EXIST>

    // FIX: Correct the class name
    Set person = ##class(MyApp.Person).%New()
}
```

#### Missing Package Prefix

```objectscript
// ERROR: Missing the full package path
ClassMethod OpenRecord() As %Status
{
    // Missing "MyApp." package prefix
    Set obj = ##class(Person).%New()    // <CLASS DOES NOT EXIST>

    // FIX: Include the full package name
    Set obj = ##class(MyApp.Person).%New()
}
```

#### Wrong Class Path in System Calls

```objectscript
// ERROR: Wrong class hierarchy for system utilities
// Common mistake with SQL statistics gathering
Do $SYSTEM.SQL.Stats.GatherTableStats("MyApp.Person")
// <CLASS DOES NOT EXIST> if the correct path differs

// FIX: Use the correct class path
Do $SYSTEM.SQL.Stats.Table.GatherTableStats("MyApp.Person")
```

#### Runtime Class Existence Check

```objectscript
// Checking if a class exists before using it
ClassMethod SafeCreateObject(className As %String) As %RegisteredObject
{
    // Check if the class exists in the dictionary
    If '##class(%Dictionary.ClassDefinition).%ExistsId(className) {
        Write "Class does not exist: ", className, !
        Return ""
    }

    // Safe to create an instance
    Set obj = $CLASSMETHOD(className, "%New")
    Return obj
}
```

### Documentation References

- [&lt;CLASS DOES NOT EXIST&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_gen#RERR_CLASS_DOES_NOT_EXIST)
- [##class Syntax](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_commands#GCOS_commands_class)
- [%Dictionary.ClassDefinition](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cdictclassdef)

### Visual study guide — sections 7–9

![T5.3 visual summary of sections 7–9: 7. <METHOD DOES NOT EXIST> errors; 8. <PROPERTY DOES NOT EXIST> errors; 9. <SYNTAX> errors](visual-guide-03.png)

[View all chapter diagrams](visuals.md) · [Technical review notes](../../visual-technical-notes.md)

## 7. &lt;METHOD DOES NOT EXIST&gt; errors

### Key Points

- **Misspelled method name**: Typo in the method name when calling it on an object or class
- **Missing % prefix**: Many system methods start with `%` (e.g., `%Save()` not `Save()`)
- **Instance vs class method**: Calling an instance method as a class method or vice versa
- **Method not in class**: Method exists in a different class or superclass than expected
- **$CLASSMETHOD/$METHOD**: These system functions can trigger this error with wrong method names
- **Check class definition**: Verify method exists and its type (instance vs class) before calling

### Detailed Notes

#### Overview

`<METHOD DOES NOT EXIST>` errors occur when code attempts to call a method that is not defined in the target class (or any of its superclasses). The most common causes are typos in method names, forgetting the `%` prefix on system methods, and confusing instance methods with class methods. The error message includes both the method name and the class name.

#### Missing % Prefix on System Methods

```objectscript
// ERROR: Forgetting the % prefix on system methods
ClassMethod SavePerson() As %Status
{
    Set person = ##class(MyApp.Person).%New()
    Set person.Name = "John"

    // Wrong: Save() does not exist - the method is %Save()
    Set sc = person.Save()    // <METHOD DOES NOT EXIST>

    // FIX: Use the correct method name with % prefix
    Set sc = person.%Save()
    Return sc
}
```

#### Instance Method Called as Class Method

```objectscript
// ERROR: Calling an instance method as a class method
ClassMethod ProcessExample()
{
    // %Save is an instance method, not a class method
    Set sc = ##class(MyApp.Person).%Save()    // <METHOD DOES NOT EXIST>

    // FIX: Create or open an instance first, then call the method
    Set person = ##class(MyApp.Person).%New()
    Set person.Name = "Jane"
    Set sc = person.%Save()    // Correct: called on instance
}
```

#### Typo in Method Name

```objectscript
// ERROR: Misspelled method name
ClassMethod QueryExample()
{
    Set stmt = ##class(%SQL.Statement).%New()

    // Wrong: "Preapre" instead of "Prepare"
    Set sc = stmt.Preapre("SELECT Name FROM MyApp.Person")    // <METHOD DOES NOT EXIST>

    // FIX: Correct spelling
    Set sc = stmt.%Prepare("SELECT Name FROM MyApp.Person")
}
```

#### Using $CLASSMETHOD Safely

```objectscript
// Dynamic method dispatch - verify method exists first
ClassMethod DynamicCall(className As %String, methodName As %String) As %String
{
    // Check if the method exists in the class
    Set methodDef = className _ "||" _ methodName
    If '##class(%Dictionary.MethodDefinition).%ExistsId(methodDef) {
        Write "Method does not exist: ", className, ".", methodName, !
        Return ""
    }

    // Safe to call
    Return $CLASSMETHOD(className, methodName)
}
```

### Documentation References

- [&lt;METHOD DOES NOT EXIST&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_gen#RERR_METHOD_DOES_NOT_EXIST)
- [$CLASSMETHOD Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fclassmethod)
- [$METHOD Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fmethod)

## 8. &lt;PROPERTY DOES NOT EXIST&gt; errors

### Key Points

- **Misspelled property name**: Typo in the property name when accessing via dot syntax
- **Wrong class assumption**: Object is of a different class than expected, lacking the property
- **Case sensitivity**: Property names are case-sensitive in ObjectScript
- **Dynamic property access**: Using `$PROPERTY()` with an incorrect property name
- **Check class definition**: Use `%Dictionary.PropertyDefinition` to verify property existence at runtime
- **Computed properties**: Some properties may be calculated and not stored — but they still exist in the class definition

### Detailed Notes

#### Overview

`<PROPERTY DOES NOT EXIST>` errors occur when code attempts to access a property that is not defined in the object's class. This is similar to `<METHOD DOES NOT EXIST>` but for properties. The error message includes the property name and the class name. Common causes include typos, case-sensitivity issues, and accessing a property on the wrong class.

#### Typo in Property Name

```objectscript
// ERROR: Misspelled property name
ClassMethod DisplayPerson(id As %Integer)
{
    Set person = ##class(MyApp.Person).%OpenId(id)
    If '$ISOBJECT(person) Return

    // Wrong: "Naem" instead of "Name"
    Write person.Naem, !    // <PROPERTY DOES NOT EXIST>

    // FIX: Correct the property name
    Write person.Name, !
}
```

#### Wrong Class Assumption

```objectscript
// ERROR: Assuming the wrong class
ClassMethod ProcessItem(item As %RegisteredObject)
{
    // Caller passes a %ArrayOfDataTypes but code assumes MyApp.Person
    Write item.Name, !    // <PROPERTY DOES NOT EXIST> if item is not a Person

    // FIX: Check the class before accessing specific properties
    If item.%IsA("MyApp.Person") {
        Write item.Name, !
    }
    Else {
        Write "Unexpected object type: ", item.%ClassName(1), !
    }
}
```

#### Dynamic Property Access with $PROPERTY

```objectscript
// ERROR: Wrong property name in dynamic access
ClassMethod GetPropertyValue(obj As %RegisteredObject, propName As %String) As %String
{
    // If propName is wrong, this triggers <PROPERTY DOES NOT EXIST>
    Return $PROPERTY(obj, propName)
}

// FIX: Validate property existence first
ClassMethod GetPropertyValueSafe(obj As %RegisteredObject, propName As %String) As %String
{
    Set className = obj.%ClassName(1)
    Set propDef = className _ "||" _ propName
    If '##class(%Dictionary.PropertyDefinition).%ExistsId(propDef) {
        Write "Property does not exist: ", className, ".", propName, !
        Return ""
    }
    Return $PROPERTY(obj, propName)
}
```

### Documentation References

- [&lt;PROPERTY DOES NOT EXIST&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_gen#RERR_PROPERTY_DOES_NOT_EXIST)
- [$PROPERTY Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fproperty)
- [%Dictionary.PropertyDefinition](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cdictpropdef)

## 9. &lt;SYNTAX&gt; errors

### Key Points

- **Compile-time detection**: Most syntax errors are caught when the class or routine is compiled
- **Runtime with XECUTE**: Syntax errors in dynamically executed code (`XECUTE`, `$XECUTE`) occur at runtime
- **Missing closing delimiters**: Unmatched parentheses, braces, or quotes are common causes
- **Wrong operator**: Using an invalid operator or operator in the wrong context
- **String quoting**: Missing or mismatched quotes in string literals
- **Indirection**: Syntax errors in `@variable` indirection expressions are detected at runtime

### Detailed Notes

#### Overview

`<SYNTAX>` errors indicate that the ObjectScript parser cannot interpret the code due to a structural problem. Most syntax errors are caught at compile time, preventing the code from running at all. However, syntax errors can also occur at runtime when using dynamic code execution (`XECUTE` command, `$XECUTE` function) or indirection (`@`), since these construct and parse code strings at runtime.

#### Missing Closing Parenthesis

```objectscript
// ERROR: Missing closing parenthesis (caught at compile time)
ClassMethod CompileError()
{
    Set x = $LENGTH("hello"    // <SYNTAX> - missing closing )

    // FIX: Match all parentheses
    Set x = $LENGTH("hello")
}
```

#### Unbalanced Braces

```objectscript
// ERROR: Missing closing brace (caught at compile time)
ClassMethod BraceError()
{
    If x = 1 {
        Write "one", !
    // Missing closing }     // <SYNTAX>

    // FIX: Ensure every { has a matching }
    If x = 1 {
        Write "one", !
    }
}
```

#### Runtime Syntax Error with XECUTE

```objectscript
// ERROR: Syntax error in dynamic code (caught at RUNTIME)
ClassMethod DynamicCodeError()
{
    Set code = "Set x = $LENGTH(""hello"""    // Missing closing )

    // This compiles fine - the string is valid
    // But executing it causes <SYNTAX> at runtime
    XECUTE code    // <SYNTAX> error at runtime!

    // FIX: Validate dynamic code carefully
    Set code = "Set x = $LENGTH(""hello"")"
    XECUTE code    // Works correctly
}
```

#### Syntax Error with Indirection

```objectscript
// ERROR: Invalid expression in indirection
ClassMethod IndirectionError()
{
    Set expr = "1 + + 2"    // Invalid expression
    Set result = @expr       // <SYNTAX> at runtime

    // FIX: Validate the expression
    Set expr = "1 + 2"
    Set result = @expr       // Works: result = 3
}
```

#### Common Syntax Mistakes

```objectscript
// Common syntax errors and their fixes:

// 1. Missing dot before method call in same class
//    Do MyMethod()     // <SYNTAX> in instance context
//    Do ..MyMethod()   // Correct for instance methods

// 2. Wrong string quoting (doubling quotes inside strings)
//    Set x = "He said "hello""    // <SYNTAX>
//    Set x = "He said ""hello"""  // Correct

// 3. Missing comma in function arguments
//    Set x = $EXTRACT(str 1 3)    // <SYNTAX>
//    Set x = $EXTRACT(str, 1, 3)  // Correct

// 4. Using = instead of == in expressions (not an error but a logic bug)
//    Note: ObjectScript uses = for both assignment and comparison
//    depending on context, so this is valid syntax
```

### Documentation References

- [&lt;SYNTAX&gt; Error](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_gen#RERR_SYNTAX)
- [XECUTE Command](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cxecute)
- [Indirection](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_commands)

## 10. Other important errors to remember

### Key Points

- `<STORE>` means the process has exhausted its available memory.
- `<NULL VALUE>` can occur when a list operation requires a defined element.
- `<FUNCTION>` identifies an unknown function or an invalid use of a function.
- `<DIVIDE>` means the divisor evaluated to zero.
- `<PARAMETER>` can occur when a call supplies more arguments than a routine label declares.

### Detailed Notes

Start with the operation that failed and inspect its inputs. For example, a list lookup can fail because the input has the wrong format or because a particular element has no value. Each cause calls for a different fix.

#### 10.1 — `<STORE>` — Insufficient process memory

Local variables and arrays occupy process memory. A process can exhaust its allocation even when the computer has free memory and the database has plenty of disk space. Look for data that accumulates between iterations or batches.

**Example — Measuring the cost of a local array**

```objectscript
New rows,i
Write $Storage,!
For i=1:1:100 {
    Set rows(i)=$Justify("X",1000)
}
Write $Storage,!
Kill rows
Write $Storage,!
```

Each iteration adds a new 1,000-character value. The loop stops after 100 rows so you can compare the available storage before and after the batch. With no bound and no cleanup, the array could eventually cause `<STORE>`. An endless loop that reuses a single small value need not exhaust memory.

`$STORAGE` reports the storage available to the process. `Kill rows` removes the local variable and its descendants, making their storage available for reuse. For a large import, process one batch at a time and release it before reading the next. If you only need a total, keep a running sum.

| Error | What grows | What to check |
|---|---|---|
| `<STORE>` | Total process memory in use | Local arrays and retained intermediate results |
| `<MAXSTRING>` | One string beyond the supported length | Concatenation inside a loop, including intermediate results |
| `<FRAMESTACK>` | Nested execution frames | Calls that keep nesting without returning |

For example, repeatedly appending chunks to one string can hit the string length limit even when plenty of process memory remains. Use a stream for large text and process it in chunks.

#### 10.2 — `<NULL VALUE>` — Missing required value

A single-element read with `$LIST` requires a defined element. A list can contain an omitted position, an explicitly stored empty string and a numeric zero. Only the omitted position lacks a value.

```objectscript
Set values=$ListBuild("red",,"",0)
Write $ListLength(values),!           ; 4
Write $ListData(values,2),!           ; 0
Write $ListData(values,3),!           ; 1
Write $ListGet(values,2,"missing"),!  ; missing
Write $ListGet(values,3,"missing"),!  ; prints a blank line
Write $List(values,4),!               ; 0
```

The two consecutive commas reserve position 2. Position 3 contains a defined empty string, so the fallback does not apply. Counting positions with `$LISTLENGTH` alone cannot tell you whether an element is defined.

**Example — Two ways a single-element read can fail**

Evaluate the following expressions separately using the list above.

```objectscript
Write $List(values,2)  ; <NULL VALUE> because the element was omitted
Write $List(values,5)  ; <NULL VALUE> because the list has only four positions
```

Use `$LISTDATA` when a required value is missing and you need to report it. Use `$LISTGET` when a default is appropriate.

**Distinguishing an invalid list from a missing element**

```objectscript
Set text="red,green,blue"
Write $ListValid(text),!  ; 0
; Write $List(text,2)     ; would raise <LIST>
Set colors=$ListFromString(text,",")
Write $List(colors,2),!   ; green
```

`<LIST>` means the input is not a valid encoded list. Check the format with `$LISTVALID` before reading unfamiliar input. Convert delimited text with `$LISTFROMSTRING` when that is the intended format. A fallback in `$LISTGET` handles a missing element in a valid list. It cannot repair malformed input.

If the variable holding the list was never assigned, evaluating the variable itself can raise `<UNDEFINED>` before the list operation runs.

#### 10.3 — `<FUNCTION>` — Invalid function usage

Check the spelling, invocation syntax and permitted arguments. ObjectScript uses different syntax for built-in functions, user-written functions and methods.

| Syntax | Meaning |
|---|---|
| `$Length(text)` | Intrinsic function |
| `$$Double(5)` | Extrinsic function in the current routine |
| `$$Double^MathUtils(5)` | Extrinsic function in another routine |
| `..Double(5)` | Method in the current class context |
| `##class(Demo.Math).Double(5)` | Class method |

**Example — Calling a user-defined function**

```objectscript
Main
    Write $Length("ObjectScript"),!  ; 12
    Write $$Double(5),!              ; 10
    Quit
Double(x)
    Quit x*2
```

Writing `$Double(5)` would ask IRIS to resolve an intrinsic function. The second dollar sign tells IRIS to call the routine label. Some invalid calls are caught during compilation. For a runtime failure, inspect the exact error name because a function can have a more specific diagnostic.

**Related error — `<SELECT>`**

`$SELECT` evaluates conditions from left to right and returns the value paired with the first true condition. If all conditions are false, it raises `<SELECT>`.

```objectscript
Set temperature=18
; Write $Select(temperature<0:"Freezing",temperature>30:"Hot")  ; <SELECT>
Write $Select(temperature<0:"Freezing",temperature>30:"Hot",1:"Mild")
```

At 18 degrees neither comparison succeeds. The final condition `1` is always true, so the expression returns `"Mild"`. Put the fallback last so it cannot hide a more specific match.

#### 10.4 — `<DIVIDE>` — Division by zero

The divisor is the operand on the right. Ordinary division, integer division and modulo all require it to be nonzero. A zero numerator is valid when the divisor is nonzero.

| Expression | Result |
|---|---|
| `0 / 10` | `0` |
| `10 / 0` or `0 / 0` | `<DIVIDE>` |
| `10 \ 0` | `<DIVIDE>` during integer division |
| `10 # 0` | `<DIVIDE>` during modulo |
| `10 / ""` or `10 / "ABC"` | `<DIVIDE>` after numeric conversion |
| `10 / count` when count has no value | `<UNDEFINED>` while reading count |

**Example — An empty batch**

```objectscript
Set total=0,count=0
If count>0 {
    Write total/count,!
} Else {
    Write "No readings",!
}
```

With no readings there is no average. With three readings that add up to zero, the average is zero. Keeping the two outcomes distinct prevents an empty dataset from looking like a measurement.

When the divisor comes from text, validate the input before arithmetic. An empty string and a string with no numeric prefix both evaluate numerically to zero. A check for an empty string alone misses values such as `"ABC"`.

#### 10.5 — `<PARAMETER>` — Too many arguments

A formal parameter is a variable declared on a label. An actual argument is a value supplied by the caller. Compare the call with the label definition, counting arguments in order.

```objectscript
Main
    Do Display("Maya",25)           ; Maya 25
    Do Display("Maya")              ; Maya Unknown
    ; Do Display("Maya",25,"Rome")  ; <PARAMETER>
    Quit
Display(name,age)
    Write name," ",$Get(age,"Unknown"),!
    Quit
```

The label declares two parameters. The third call supplies three arguments, so IRIS cannot bind the extra value. Remove the extra argument or change the definition if the label really needs a third input.

Omitting an argument is a different case. In the second call, reading `age` directly could raise `<UNDEFINED>`. Here `$GET` supplies a default because age is optional. Validate required arguments explicitly.

**Example — An extrinsic function**

```objectscript
Main
    Write $$Add(10,20),!       ; 30
    ; Write $$Add(10,20,30)    ; <PARAMETER>
    Quit
Add(a,b)
    Quit a+b
```

The same limit applies when calling a fixed-arity label with `$$`. A method declared with a variable-length argument list can accept a varying number of inputs.

```objectscript
ClassMethod DisplayValues(values...)
{
    For i=1:1:$Get(values,0) {
        Write values(i),!
    }
}
```

Here the count controls the loop and the numbered nodes hold the supplied values. With no arguments, the default count of zero lets the loop finish without reading any elements.

#### 10.6 — Quick diagnostic comparison

| Error | First diagnostic check |
|---|---|
| `<STORE>` | Is the process retaining data across iterations? |
| `<MAXSTRING>` | Is a single string growing beyond its limit? |
| `<NULL VALUE>` | Does the requested list position contain a defined element? |
| `<LIST>` | Is the input a valid encoded list? |
| `<FUNCTION>` | Is the function name and invocation syntax valid? |
| `<SELECT>` | Can all the conditions be false? |
| `<DIVIDE>` | What is the numeric value of the divisor? |
| `<PARAMETER>` | Does the call pass too many arguments to the label? |
| `<UNDEFINED>` | Does the variable or array node have a value? |
| `<FRAMESTACK>` | Which calls keep nesting? |
| `<SUBSCRIPT>` | Is the subscript permitted and the encoded key within its limit? |

Read the error name and location in `$ZERROR`, then isolate the failing expression. Inspect its inputs before changing the code. After correcting the cause, repeat the operation with a normal value and with the boundary value that triggered the failure.

### Documentation References

- [System Errors (Angle Bracket Errors)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_system)
- [$STORAGE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vstorage)
- [$LIST](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flist)
- [$LISTDATA](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistdata)
- [$LISTGET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistget)
- [$LISTVALID](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistvalid)
- [$LISTFROMSTRING](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistfromstring)
- [$SELECT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fselect)
- [$GET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fget)
- [$ZERROR](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzerror)

## Exam Preparation Summary

### Critical Concepts to Master:

1. Distinguish an invalid subscript (`<SUBSCRIPT>`) from a missing list element (`<NULL VALUE>` on a single-element `$LIST` read).
2. : Understand the relationship between databases, resources, roles, and access permissions
3. : Recognize infinite recursion (direct and indirect) as the primary cause
4. : Know that reading (not setting) an undefined variable causes the error, and ex.Data contains the variable name
5. : Occurs when calling a method or property on a non-object; always check `$ISOBJECT()` after `%OpenId()`
6. : Typos in `##class()`, missing package names, or uncompiled classes
7. : Missing `%` prefix on system methods, instance vs class method confusion
8. : Typos in property names, wrong class assumption, case sensitivity
9. : Usually caught at compile time, but can occur at runtime with `XECUTE` or indirection
10. **$GET as prevention**: $GET is the primary defensive tool for both  and  prevention
11. **$DATA for checking**: $DATA returns 0 for non-existent nodes, non-zero for existing
12. **Error names in ex.Name**: Know the angle-bracket format: , , , , , etc.
13. **Base cases**: Every recursive method must have a condition that terminates recursion

### Common Exam Scenarios:

- Given code that accesses a global subscript, determine if a `<SUBSCRIPT>` error can occur
- Identifying the cause of a  error (read-only database, missing role, resource permission)
- Spotting infinite recursion in code and identifying the fix (add base case)
- Recognizing that a variable used in one branch of an IF but not another can cause
- Choosing between $GET and $DATA for a given defensive coding scenario
- Determining which $LIST function is safe for potentially out-of-range access ($LISTGET)
- Identifying case-sensitivity issues in variable names that lead to
- Recognizing that `%OpenId()` can return `""` and that using dot syntax on it causes
- Spotting typos in class names, method names, or property names that cause "DOES NOT EXIST" errors
- Distinguishing between compile-time  errors and runtime  from XECUTE/indirection
- Knowing that `Save()` is wrong but `%Save()` is correct (missing % prefix pattern)

### Hands-On Practice Recommendations:

- Deliberately cause each error type and examine the exception object
- Write recursive methods with and without base cases to observe
- Create code that uses $GET and $DATA defensively, then remove the guards to see the errors
- Set up a read-only database and try writing to it to observe
- Write a method with a typo in a variable name and observe the  error with ex.Data
- Practice converting recursive algorithms to iterative ones using explicit stacks
- Use $LISTGET vs $LIST with out-of-range positions to understand the difference
- Open a non-existent ID with `%OpenId()` and try accessing a property to see
- Deliberately misspell a class name in `##class()` to see
- Call `Save()` instead of `%Save()` to see
- Use XECUTE with malformed code to observe runtime  errors
- Build a comprehensive error handler that identifies each error type and provides specific guidance

## Glossary & Cheat Sheet

### Key terms

- **&lt;SUBSCRIPT&gt; and &lt;UNDEFINED&gt;**
  - `<SUBSCRIPT>` — Signals an invalid subscript operation.
  - `<UNDEFINED>` — Signals a read from an undefined variable or node.
  - `$DATA` — Checks for a value or descendants.
  - `$GET` — Supplies a default when an undefined value is expected.
- **&lt;PROTECT&gt; and &lt;FRAMESTACK&gt;**
  - `<PROTECT>` — Signals a protected operation or insufficient access.
  - `<FRAMESTACK>` — Signals exhausted call frames, often from uncontrolled recursion.
  - **Base case** — Terminates a recursive algorithm.
- **&lt;INVALID OREF&gt;**
  - **Invalid object reference** — Prevents safe access to an instance's methods or properties.
  - `$ISOBJECT` — Tests whether a value is an object reference.
  - **Construction and open status** — Help identify why a reference was unavailable.
- **Missing class, method or property**
  - **Namespace and compilation** — Determine whether the definition is available.
  - **Dispatch kind** — Determines whether the call needs a class or instance receiver.
  - **Metadata inspection** — Checks that the target member exists and that its name matches.
- **&lt;SYNTAX&gt;**
  - **Syntax error** — Reports code the parser cannot accept.
  - **First reported error** — Can identify the malformed bracket, argument, postconditional or indirection that triggered later errors.
- **ObjectScript commands**
  - `CATCH` — Receives the exception raised in the corresponding TRY block.
  - `DO` — Invokes a routine, label or method.
  - `ELSE` — Runs the alternative branch when the condition is false.
  - `ELSEIF` — Tests an additional condition after a false branch.
  - `FOR` — Repeats a block or command according to a loop specification.
  - `IF` — Runs the following command or block when its condition is true.
  - `KILL` — Removes a variable or a node and all its descendants.
  - `NEW` — Saves an existing local binding and creates a fresh one for the current scope.
  - `QUIT` — Leaves the current loop, block or invocation as determined by context.
  - `RETURN` — Returns control, optionally with a value, to the caller.
  - `SET` — Assigns a value to a variable, property or assignable expression.
  - `THROW` — Raises an exception object.
  - `TRY` — Begins a block watched for exceptions.
  - `WHILE` — Repeats the block while its condition holds.
  - `WRITE` — Sends formatted output to the current device.
  - `XECUTE` — Executes a string as ObjectScript commands.
  - `ZNAMESPACE` — Switches the current process to another namespace.
- **System variables and macros**
  - `$JOB` — Identifies the current process.
  - `$ROLES` — Lists the roles active for the current process.
  - `$SYSTEM` — Provides shorthand access to the IRIS %SYSTEM package.
  - `$USERNAME` — Identifies the authenticated user.
  - `$$$ERROR` — Builds an error status from its code and arguments.
  - `$$$GeneralError` — Identifies the general-error code used with message text.
  - `$$$ISERR` — Tests whether a status indicates an error.
  - `$$$OK` — Supplies a success status.
  - `$$$ThrowOnError` — Throws if the supplied status indicates an error.

### System methods and functions

- `##class(%ArrayOfDataTypes).%New()` — Creates an empty array collection.
- `##class(%Exception.General).%New(name, code, location, data)` — Creates a general exception carrying diagnostic context.
- `##class(%SQL.Statement).%New()` — Creates a dynamic SQL statement object.
- `##class(%Stream.FileCharacter).%New()` — Creates a character stream backed by a file.
- `##class(%SYS.Namespace).GetGlobalDest(namespace, globalName)` — Resolves the database mapped to the global.
- `##class(App.Record).%ExistsId(id)` — Tests whether an object with the given ID exists.
- `##class(App.Record).%OpenId(id, concurrency, .status)` — Opens a record by ID. The concurrency and status arguments are optional.
- `$CLASSMETHOD(className, methodName, arg)` — Invokes a class method selected at runtime.
- `$DATA(node)` — Reports whether a node has data, descendants, both or neither.
- `$EXTRACT(text, from, to)` — Returns a substring by character position.
- `$FIND(text, needle, start)` — Returns the position after the match, or zero.
- `$GET(node, default)` — Returns the node value or a default.
- `$ISOBJECT(obj)` — Indicates whether the value is an object reference.
- `$LENGTH(text, delimiter)` — Counts delimited fields. Omit the delimiter to count characters.
- `$LIST(list, position)` — Reads the element at the specified position.
- `$LISTBUILD(value1, value2)` — Encodes values as an ObjectScript list.
- `$LISTGET(list, position, default)` — Reads an element or supplies a default.
- `$LISTLENGTH(list)` — Counts list positions.
- `$METHOD(obj, methodName, arg)` — Invokes an instance method selected at runtime.
- `$ORDER(node, direction)` — Returns the next or previous sibling subscript.
- `$PIECE(text, delimiter, from, to)` — Returns one or more delimited fields.
- `$PROPERTY(obj, propertyName)` — Reads a property selected at runtime.
- `$SELECT(condition:value, 1:default)` — Returns the value for the first true condition.
- `$SYSTEM.SQL.Stats.Table.GatherTableStats(tableName)` — Gathers optimizer statistics for the named table.
- `$XECUTE(code)` — Executes an ObjectScript command string that returns a value.
- `$ZCONVERT(text, mode)` — Converts case or applies an encoding mode.
- `array.SetAt(value, key)` — Sets a value at the named key in an array collection.
- `ex.AsStatus()` — Converts an exception object to a status.
- `obj.%ClassName(1)` — Returns the fully qualified class name. Omit 1 for the short name.
- `obj.%IsA(className)` — Tests membership in the object's primary class hierarchy.
- `obj.%Save()` — Persists the object and returns a status.
- `stmt.%Prepare(sql)` — Prepares a dynamic statement and returns a status.
- `stream.LinkToFile(fileName)` — Associates a file stream with a path.
- `stream.ReadLine()` — Reads a line at the current stream position.

Official reference: [ObjectScript errors](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_errors).

### Visual recap

![T5.3 Glossary & Cheat Sheet — Key terms and core syntax, 1/5: &lt;SUBSCRIPT&gt; and &lt;UNDEFINED&gt;; &lt;PROTECT&gt; and &lt;FRAMESTACK&gt;; &lt;INVALID OREF&gt;; Missing class, method or property; &lt;SYNTAX&gt;; ObjectScript commands](visual-guide-glossary-01.png)
![T5.3 Glossary & Cheat Sheet — Key terms and core syntax, 2/5: ObjectScript commands; System variables and macros](visual-guide-glossary-02.png)
![T5.3 Glossary & Cheat Sheet — System methods and functions, 3/5: System methods and functions](visual-guide-glossary-03.png)
![T5.3 Glossary & Cheat Sheet — System methods and functions, 4/5: System methods and functions](visual-guide-glossary-04.png)
![T5.3 Glossary & Cheat Sheet — System methods and functions, 5/5: System methods and functions](visual-guide-glossary-05.png)

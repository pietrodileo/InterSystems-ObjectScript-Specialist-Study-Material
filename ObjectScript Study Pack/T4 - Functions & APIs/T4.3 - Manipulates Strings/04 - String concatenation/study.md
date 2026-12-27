[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T4.3: Manipulates Strings

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T4.3.html). Reference links require internet access.

## 4. String concatenation

![T4.3 visual summary of sections 1–4: 1. $PIECE for delimited strings; 2. $EXTRACT for substrings; 3. $REPLACE, $TRANSLATE, $ZSTRIP; 4. String concatenation](../visual-guide-01-v2.png)

*This diagram covers sections 1–4; use the matching numbered panel for this page.* [Chapter diagrams](../visuals.md) · [Technical review notes](../../../visual-technical-notes.md)

### Key Points

- **Concatenation operator (_)**: The underscore joins strings: "Hello" _ " " _ "World"
- **Message templates**: Use `$$$FormatText` for numbered placeholders; `_` remains the concatenation operator
- **Type coercion**: Non-string values are automatically converted when concatenated
- **Building strings in loops**: Common pattern to build output incrementally
- **$CHAR for special characters**: Use $CHAR(n) to concatenate non-printable characters

### Detailed Notes

#### Overview

ObjectScript uses the underscore character (_) as its string concatenation operator. Use explicit concatenation for joining fragments or the system formatting macros for message templates.

`_` joins values exactly as supplied; it does not add spaces or separators for you. For example, `first _ " " _ last` produces `Ada Lovelace`, while `first _ last` produces `AdaLovelace`. Add separators explicitly, and format dates or numbers before concatenating them when the output needs a particular representation.

#### Basic Concatenation

```objectscript
 SET first = "John"
 SET last = "Smith"

 // Simple concatenation
 SET fullName = first _ " " _ last
 WRITE fullName, !                  // John Smith

 // Multiple concatenations
 SET greeting = "Hello, " _ first _ " " _ last _ "!"
 WRITE greeting, !                  // Hello, John Smith!

 // Numeric coercion
 SET age = 42
 SET msg = first _ " is " _ age _ " years old"
 WRITE msg, !                       // John is 42 years old
```

#### Dynamic messages with numbered placeholders

Concatenation joins fragments; formatting associates arguments with slots in a template; replacement searches existing content. These operations can produce the same sentence, but express different intentions. Formatting keeps message wording separate from values, which is useful for application notices, log entries and error descriptions.

The `$$$FormatText(text,arg1,arg2,...)` system macro requires `%occMessages.inc` (also included by `%occInclude.inc`). In a routine use `#Include %occMessages`; at class level use `Include %occMessages`. Macros expand during compilation, so compile this routine or class rather than pasting `$$$...` directly into Terminal.

```objectscript
Include %occMessages

Class Study.DynamicMessages Extends %RegisteredObject
{
ClassMethod Demo()
{
    SET name="Mario", role="Student"
    WRITE "My name is "_name_" and I am a "_role,!
    // Expected: My name is Mario and I am a Student
    WRITE $$$FormatText("My name is %1 and I am a %2",name,role),!
    // Expected: My name is Mario and I am a Student
    WRITE $$$FormatText("%1 (%2): welcome, %1",name,role),!
    // Expected: Mario (Student): welcome, Mario
    WRITE $$$FormatText("%3 / %2 / %1","A","B","C"),!
    // Expected: C / B / A
}
}
```

![Numbered placeholders associate message slots with argument values](../worked-placeholder-values.png)

`%1`, `%2`, `%3`, and so on identify argument positions. Repeating `%1` reuses argument 1; it does not consume another argument. Supply every referenced value and prefer explicit numbering to ambiguous tokens. The system-macro reference specifies variadic arguments without a portable numeric maximum: do not infer a nine-argument limit or promise unlimited capacity. Consult the installed include/class definition for implementation limits. This is message substitution, not C `printf` width, precision or type formatting. Format dates/numbers separately; formatting alone does not localize a literal message. Message dictionaries and `$$$Text` provide the translation workflow.

A native method avoids the macro include and can be called from Terminal:

```objectscript
 WRITE ##class(%Library.MessageDictionary).FormatText("%1 is a %2","Mario","Student"),!
 // Expected: Mario is a Student
```

The related macros `$$$FormatTextHTML` and `$$$FormatTextJS` format first and then apply HTML or JavaScript escaping respectively. Choose the output context; plain `$$$FormatText` performs no such escaping. Avoid double escaping and use the correct serializer for structured output. For error handling, a formatted string is still text, not a `%Status`; use the status/exception mechanisms described in T5.2. For logs, omit credentials and other sensitive values.

#### Repeated identical tokens: one statement can contain two calls

No documented general-purpose sequential `%S`/`printf` formatter was found in the official system-macro, string-function and MessageDictionary references reviewed for this supplement. This is a bounded documentation finding, not a claim that no product-specific or user-defined utility exists. The native `FormatText()` method above uses numbered slots; it does not assign successive values to identical `%S` tokens.

```objectscript
 SET template="My name is %S and I am a %S"
 WRITE $CHANGE($CHANGE(template,"%S","Mario",1),"%S","Student",1),!
 // Expected: My name is Mario and I am a Student
```

The inner call changes the first token; the outer call changes the next remaining token. There is one `WRITE` statement containing **two `$CHANGE` calls**, not one formatting call. If replacement values themselves contain `%S`, a later call may replace that inserted text. Prefer redesigning the template as `%1` and `%2` for arbitrary values.

**Try it: log a failed import.** Produce `Import 42 failed: missing city` from separate ID and reason values; then repeat the ID at the end of the message.

```objectscript
 // In compiled code with Include %occMessages:
 SET id=42, reason="missing city"
 SET message=$$$FormatText("Import %1 failed: %2 (ID %1)",id,reason)
 WRITE message,!
 // Expected: Import 42 failed: missing city (ID 42)
```

**Worked solution:** both `%1` slots use the ID, while `%2` uses the reason. Pass the resulting string to the application's logging interface; changing message wording must not change its status code or exception type.

#### Special Characters with $CHAR

```objectscript
 // Newline character
 SET crlf = $CHAR(13, 10)
 SET multiLine = "Line 1" _ crlf _ "Line 2"

 // Tab character
 SET tab = $CHAR(9)
 SET tsv = "Col1" _ tab _ "Col2" _ tab _ "Col3"

 // Double quote within a string
 SET quoted = "He said " _ $CHAR(34) _ "hello" _ $CHAR(34)
 WRITE quoted, !                    // He said "hello"
```

#### Building Strings in Loops

```objectscript
 // Build a comma-separated list
 SET result = ""
 SET sep = ""
 FOR i = 1:1:5 {
     SET result = result _ sep _ i
     SET sep = ","
 }
 WRITE result, !                    // 1,2,3,4,5

 // Alternative: build then strip trailing separator
 SET result = ""
 FOR i = 1:1:5 {
     SET result = result _ i _ ","
 }
 SET result = $E(result, 1, *-1)    // Remove trailing comma
 WRITE result, !                    // 1,2,3,4,5
```

#### Concatenation vs WRITE

```objectscript
 // WRITE outputs directly (more efficient for display)
 WRITE "Name: ", first, " ", last, !

 // Concatenation builds a string value (for storage/return)
 SET output = "Name: " _ first _ " " _ last
 RETURN output
```

### Documentation References

- [System Macros](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_appx_sysmacros)
- [String Localization](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSTRLOC_intro)
- [%Library.MessageDictionary](https://docs.intersystems.com/irislatest/csp/documatic/%25CSP.Documatic.cls?CLASSNAME=%25Library.MessageDictionary&LIBRARY=%25SYS)
- [Concatenation Operator](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators#GCOS_operators_string)
- [$CHAR Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fchar)

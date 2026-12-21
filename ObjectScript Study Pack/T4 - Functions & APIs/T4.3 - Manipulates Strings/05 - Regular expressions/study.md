[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T4.3: Manipulates Strings

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T4.3.html). Reference links require internet access.

## 5. Regular expressions

![T4.3 visual summary of sections 5–7: 5. Regular expressions; 6. $ZCONVERT for encoding; 7. Escaping special characters](../visual-guide-02.png)

*This diagram covers sections 5–7; use the matching numbered panel for this page.* [Chapter diagrams](../visuals.md) · [Technical review notes](../../../visual-technical-notes.md)

### Key Points

- **$MATCH(string, regex)**: Returns 1 if the entire string matches the regex pattern
- **$LOCATE(string, regex, start, end, value)**: Searches for a regex match within the string
- **Pattern match operator (?)**: ObjectScript native pattern syntax (not regex): string ? pattern
- **ICU regex syntax**: $MATCH and $LOCATE use ICU regular expression syntax
- **$LOCATE returns position**: Returns the starting position of the match (0 if no match)

### Detailed Notes

#### Overview

ObjectScript offers two pattern matching systems: ICU regular expressions ($MATCH, $LOCATE) and the native ObjectScript pattern match operator (?). Regular expressions are more powerful and flexible; the native operator is simpler for basic validation.

#### Choose a tool and read the quantifier

Use `$MATCH` to test an entire string against a regular expression. Use `$LOCATE` to find a matching substring and obtain its position. The native `?` operator tests a whole value using its own pattern grammar. In the ASCII examples below, `[A-Z]{2}[0-9]{3}` and `2U3N` accept `AB123`. Regex quantifiers follow the entity they repeat. In native patterns the count comes first. The examples describe ASCII inputs so that broader character classes and locale settings do not imply equivalence for all strings.

![Regular expression quantifiers alongside equivalent native patterns for the stated ASCII examples.](../worked-regex-pattern-key.png)

[$MATCH](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fmatch) · [$LOCATE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flocate)

#### $MATCH: Full String Match

```objectscript
 // $MATCH tests if ENTIRE string matches the regex
 WRITE $MATCH("hello123", "[a-z]+\d+"), !        // 1 (matches)
 WRITE $MATCH("hello123!", "[a-z]+\d+"), !        // 0 (! not matched)

 // Email validation
 SET email = "user@example.com"
 WRITE $MATCH(email, "[^@]+@[^@]+\.[^@]+"), !     // 1

 // Phone number format
 SET phone = "555-123-4567"
 WRITE $MATCH(phone, "\d{3}-\d{3}-\d{4}"), !      // 1

 // Case-insensitive with (?i)
 WRITE $MATCH("Hello", "(?i)hello"), !             // 1
```

#### $LOCATE: Search Within String

`$LOCATE` returns the 1-based position of the first match. The output variable `end` is exclusive. It gives the position of the first character after the match.

```objectscript
 SET text = "The price is $42.50 today"

 // Find a number pattern
 SET pos = $LOCATE(text, "\d+\.?\d*")
 WRITE "Found at position: ", pos, !              // 15

 // With start position, end position, and matched value
 SET start = 1
 SET pos = $LOCATE(text, "\d+\.?\d*", start, end, matched)
 WRITE "Match: ", matched, !                      // 42.50
 WRITE "Search start: ", start, !                 // 1
 WRITE "Match start: ", pos, !                    // 15
 WRITE "Match end: ", end, !                      // 20 (exclusive)

```

#### Advance from one match to the next

For `abc 123 def 456 ghi 789` and `\d+`, the matches start at 5, 13 and 21. Their end positions are 8, 16 and 24, each immediately after the matched substring. Pass bare local output variables for `end` and `matched`. After each successful match, use `end` as the next start. Stop when the returned position is zero.

![The three digit spans in the original sample, with each start, match position and end boundary shown.](../worked-locate-trace.png)

```objectscript
 SET text = "abc 123 def 456 ghi 789", start = 1
 FOR {
     SET pos = $LOCATE(text,"\d+",start,end,matched)
     QUIT:pos=0
     WRITE pos, " ", end, " ", matched, !
     SET start = end
 }
```

This loop assumes a consuming pattern. For a pattern that can match an empty string, advance past an empty match using its position and stop before the next start exceeds the supported range. The result variables are used only after a match. [$LOCATE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flocate)

#### Native Pattern Match Operator (?)

```objectscript
 // Pattern syntax: count + code
 // N = numeric, A = alphabetic, P = punctuation
 // E = any character, L = lowercase, U = uppercase

 // Exactly 3 digits
 WRITE "123" ? 3N, !                // 1
 WRITE "12A" ? 3N, !                // 0

 // Variable count: .N means "zero or more digits"
 WRITE "123" ? .N, !                // 1
 WRITE "" ? .N, !                   // 1

 // 1 or more alpha followed by 1 or more numeric
 WRITE "abc123" ? 1.A1.N, !         // 1

 // Literal characters in quotes
 WRITE "2025-01-15" ? 4N1"-"2N1"-"2N, !   // 1

 // US phone: (555) 123-4567
 WRITE "(555) 123-4567" ? 1"("3N1") "3N1"-"4N, !  // 1
```

### Documentation References

- [$MATCH Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fmatch)
- [$LOCATE Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flocate)
- [Pattern Matching](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators#GCOS_operators_pattern)
- [Regular Expressions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_regexp)

[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T4.3: Manipulates Strings

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T4.3.html). Reference links require internet access.

## 3. $REPLACE, $TRANSLATE, $ZSTRIP

![T4.3 visual summary of sections 1–4: 1. $PIECE for delimited strings; 2. $EXTRACT for substrings; 3. $REPLACE, $TRANSLATE, $ZSTRIP; 4. String concatenation](../visual-guide-01-v2.png)

*This diagram covers sections 1–4; use the matching numbered panel for this page.* [Chapter diagrams](../visuals.md) · [Technical review notes](../../../visual-technical-notes.md)

### Key Points

- **$REPLACE**: Replaces all occurrences of a substring: $REPLACE(string, old, new)
- **$TRANSLATE($TR)**: Character-by-character replacement: $TR(string, fromChars, toChars)
- **$TRANSLATE deletion**: If toChars is shorter, unmatched fromChars are deleted
- **$ZSTRIP**: Removes characters by category/mask: $ZSTRIP(string, mask, removeChars, keepChars)
- **$ZSTRIP masks**: "&lt;" strip leading, "&gt;" strip trailing, "\*" strip all, "&lt;&gt;" strip both ends

### Detailed Notes

#### Overview

These three functions handle different string transformation needs: $REPLACE for substring replacement, $TRANSLATE for character-level mapping, and $ZSTRIP for removing categories of characters.

Choose based on what the data looks like: `$REPLACE` targets a complete substring (for example, change `12` to `18` in `A-12-Rome`), `$TRANSLATE` maps individual characters (every hyphen can become a slash), and `$ZSTRIP` removes characters according to its mode. They are not interchangeable: `$TRANSLATE` works character by character, while `$REPLACE` can target a multi-character string.

#### $CHANGE, $REPLACE and $TRANSLATE: choose the coordinate system

```objectscript
$CHANGE(string,searchstr,replacestr,occurrences,begin)
$REPLACE(string,searchstr,replacestr,start,count,case)
$TRANSLATE(string,identifier,associator)
```

| Decision | $CHANGE | $REPLACE | $TRANSLATE |
| --- | --- | --- | --- |
| Match unit | Substring | Substring | Individual character |
| Where to begin | `begin`: occurrence number | `start`: character position | Entire input |
| Replacement limit | `occurrences` (argument 4) | `count` (argument 5) | All matching characters |
| Original prefix | Preserved | Excluded when `start>1` | Preserved unless mapped/deleted |
| Case | Sensitive | Sensitive; `case=1` ignores case | Sensitive |
| Delete | `replacestr=""` | `replacestr=""` | Omit/shorten `associator` |

**Read optional arguments by name, not by their position alone.** A fourth argument of `1` limits `$CHANGE` to one match; it tells `$REPLACE` to start at character 1 and leaves its replacement count unlimited.

```objectscript
 // Begin with occurrence 2; change just one match; keep the prefix.
 WRITE $CHANGE("cat cat cat cat","cat","dog",1,2),!
 // Expected: cat dog cat cat

 // Begin at character 5; return only that suffix; change one match.
 WRITE $REPLACE("cat cat cat cat","cat","dog",5,1),!
 // Expected: dog cat cat

 // Independent character mappings: a -> X, b -> Y; c is unchanged.
 WRITE $TRANSLATE("abcabc","ab","XY"),!
 // Expected: XYcXYc
```

![Substring replacement coordinates and character mapping](../worked-replacement-coordinates.png)

**Defaults and boundaries.** For `$CHANGE`, omitting `occurrences` changes every match; use `-1` with `begin` for all remaining matches. Omitted `begin`, 0 and 1 select the first occurrence. An oversized positive limit changes only the matches available. A missing match leaves the string intact. Use documented positive counts or `-1`; the reference does not define every nonpositive count/begin combination, so do not import `$REPLACE` coercion rules.

For `$REPLACE`, omitted `start` means 1; zero, negative, empty or nonnumeric starts act as 1. A start past the string returns `""`. Omitted `count` means -1 (all); 0 and negative values other than -1 mean no replacements. Empty/nonnumeric counts act as 0. `case=0` is sensitive; any nonzero numeric value ignores case. Empty input returns empty output; empty search returns the input. All three return a value: assign it to retain a change. Avoid substring edits on encoded `$LIST` data.

```objectscript
 WRITE $CHANGE("cat cat cat cat","cat","dog",-1,2),!
 // Expected: cat dog dog dog
 WRITE $REPLACE("Cat cat","cat","dog",1,-1,1),!
 // Expected: dog dog
 WRITE $REPLACE("cat cat","cat","dog",5,0),!
 // Expected: cat (the prefix is still excluded)
 WRITE $REPLACE("cat","cat","dog",9),!
 // Expected: empty string
 WRITE $CHANGE("a-b-a","a",""),!
 // Expected: -b-
 WRITE $TRANSLATE("abcabc","ab"),!
 // Expected: cc
 WRITE $TRANSLATE("abcabc","ab","X"),!
 // Expected: XcXc (b has no corresponding replacement and is deleted)
```

**Try it: repair only the third tag.** Predict `$CHANGE("id|id|id","id","KEY",1,3)` and `$REPLACE("id|id|id","id","KEY",7,1)` before looking at the solution.

**Worked solution:** `id|id|KEY` versus `KEY`. The third occurrence begins at character 7. Both choose it, but only `$CHANGE` returns the untouched prefix. For full-string occurrence edits choose `$CHANGE`; for a transformed suffix choose `$REPLACE`; for a character alphabet or deletion set choose `$TRANSLATE`.

#### $REPLACE: Substring Replacement

```objectscript
 SET str = "Hello World, Hello IRIS"

 // Replace all occurrences
 WRITE $REPLACE(str, "Hello", "Hi"), !
 // Output: Hi World, Hi IRIS

 // Case-sensitive
 WRITE $REPLACE(str, "hello", "hi"), !
 // Output: Hello World, Hello IRIS (no change -- case mismatch)

 // Remove by replacing with empty string
 WRITE $REPLACE(str, " Hello", ""), !
 // Output: Hello World, IRIS

 // Replace multi-character sequences
 SET path = "C:\Users\Admin\Documents"
 WRITE $REPLACE(path, "\", "/"), !
 // Output: C:/Users/Admin/Documents
```

#### $TRANSLATE: Character-by-Character Mapping

```objectscript
 // Map characters one-to-one
 SET str = "Hello World"
 WRITE $TRANSLATE(str, "lo", "LO"), !
 // Output: HeLLO WOrLd

 // $TR shorthand
 WRITE $TR(str, "HW", "hw"), !
 // Output: hello world

 // Delete characters (toChars shorter than fromChars)
 SET phone = "(555) 123-4567"
 WRITE $TR(phone, "()- ", ""), !
 // Output: 5551234567

 // ROT13 encoding
 SET msg = "Hello"
 SET from = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
 SET to   = "NOPQRSTUVWXYZABCDEFGHIJKLMnopqrstuvwxyzabcdefghijklm"
 WRITE $TR(msg, from, to), !
 // Output: Uryyb

 // Convert to uppercase (simple ASCII)
 SET lower = "hello world"
 WRITE $TR(lower, "abcdefghijklmnopqrstuvwxyz", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"), !
 // Output: HELLO WORLD
 // Better: use $ZCONVERT(lower, "U") -- see item 6
```

#### $ZSTRIP: Category-Based Removal

```objectscript
 SET str = "  Hello 123 World!  "

 // Strip leading and trailing whitespace
 WRITE $ZSTRIP(str, "<>W"), !
 // Output: Hello 123 World!

 // Strip all whitespace
 WRITE $ZSTRIP(str, "*W"), !
 // Output: Hello123World!

 // Strip leading whitespace only
 WRITE $ZSTRIP(str, "<W"), !
 // Output: Hello 123 World!  (trailing space preserved)

 // Strip all non-numeric characters
 SET mixed = "abc123def456"
 WRITE $ZSTRIP(mixed, "*A"), !
 // Output: 123456 (strips all alpha, leaving digits)

 // Strip specific characters
 SET data = "###Hello###"
 WRITE $ZSTRIP(data, "<>", "#"), !
 // Output: Hello (strips # from both ends)

 // Common masks:
 // "W" = whitespace, "A" = alphabetic, "N" = numeric
 // "P" = punctuation, "C" = control characters
 // "L" = lowercase, "U" = uppercase, "E" = everything

 // Strip all punctuation
 SET text = "Hello, World! How are you?"
 WRITE $ZSTRIP(text, "*P"), !
 // Output: Hello World How are you
```

### Documentation References

- [$CHANGE Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fchange)
- [$REPLACE Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_freplace)
- [$TRANSLATE Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ftranslate)
- [$ZSTRIP Function](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fzstrip)

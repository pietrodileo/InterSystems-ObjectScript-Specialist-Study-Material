[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T5.3: Diagnoses Common Errors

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

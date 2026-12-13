[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T5.3: Diagnoses Common Errors

## 10. Other important errors to remember

### Key Points

- `<STORE>` points to process memory. Check what the process keeps in local variables.
- `<NULL VALUE>` and `<DIVIDE>` depend on the value used by a particular operation.
- For `<FUNCTION>`, check the function and how it is used. For `<PARAMETER>`, compare the call with the label's formal parameter list.

### Detailed Notes

Start with the expression that failed. A long-running loop, for example, can run out of memory while collecting rows or fail on a single row whose divisor is zero.

#### `<STORE>` — process memory exhausted

Suppose an import saves every row in a local array. Even if each row is small, keeping all of them can exhaust the process's available memory. Watch `$STORAGE` at intervals and check which arrays keep growing. If you only need a total, keep a running sum.

```objectscript
Set total = 0
For i=1:1:1000 {
    Set total = total + i
}
Write total  ; 500500
```

In Q10, writing to `^Tree` does not make a full database the meaning of `<STORE>`. Check the length of the global key separately.

#### `<NULL VALUE>` — a required value is missing

In Q9, the two consecutive commas reserve a position without supplying a value. Compare that with the explicit empty string at position 4. A single-element read with `$LIST` requires a defined element.

```objectscript
Set items = $ListBuild(10,20,,"")
Write $ListGet(items,3,"missing")  ; missing
Write $ListGet(items,4,"missing")  ; prints the empty string
Write $List(items,3)               ; <NULL VALUE>
```

Use `$LISTGET` when a fallback makes sense. If the element is mandatory, validate it with `$LISTDATA` and report the missing input.

#### `<DIVIDE>` — zero divisor

An empty batch has a count of zero. Decide what an average means for that batch before dividing. A total of zero with a positive count is a valid average of zero.

```objectscript
Set total=0, count=0
If count>0 {
    Write total/count
} Else {
    Write "No scores"
}
```

#### `<FUNCTION>` — unknown or misused function

Check the spelling and the calling convention. A single dollar sign introduces an intrinsic function. Two dollar signs call a user-written function. For example, if you defined a local label `Double(x)`, use `$$Double(4)`. Writing `$Double(4)` asks IRIS to find an intrinsic function and can be rejected when the code is parsed.

#### `<PARAMETER>` — too many arguments for a label

Here the function exists. Compare the number of values inside the call with the formal parameters on the label. The first call passes one value and returns 8. The second passes two values to a label that accepts one.

```objectscript
Demo
    Write $$Double(4),!
    Write $$Double(4,5)  ; <PARAMETER>
    Quit
Double(x)
    Quit x*2
```

A variadic method that accepts zero or more arguments is a different case. An empty argument list alone does not establish a `<PARAMETER>` error.

### Documentation References

- [System Errors (Angle Bracket Errors)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RERR_system)
- [$LIST](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flist)
- [$LISTGET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistget)

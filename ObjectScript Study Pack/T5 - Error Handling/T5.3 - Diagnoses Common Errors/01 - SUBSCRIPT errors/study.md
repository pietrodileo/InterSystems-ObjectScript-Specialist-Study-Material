[Topic contents](../index.md) · [Full topic guide](../study.md) · [All topics](../../../index.md)

# T5.3: Diagnoses Common Errors

Saved 2 November 2026 from [exam-prep.es](https://exam-prep.es/exams/objectscript/knowledge/T5.3.html). Reference links require internet access.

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

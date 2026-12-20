# T4.6 · 01 — Validate a reference before questioning the class

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q10](../quiz.md#question-10-multiple) · [Q11](../quiz.md#question-11-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

x="Hello" is not an object; emp is an instance of Employee who inherits from Person and Entity.

```objectscript
if $ISOBJECT(obj) {
  write obj.%IsA("App.Person")
}
```

## Step-by-Step Reasoning

$ISOBJECT avoids calling a method on a value that is not a valid oref. %IsA examines compatibility in the hierarchy, not only the exact name of the concrete class. A Employee can meet multiple membership controls.

## Why the Distractor Is Plausible

Call %IsA to check if something is an object: the call already assumes a valid reference.

## What to Take Away

Separate validity of reference and type compatibility.

![Scheme of the three depths of T4.6; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Employee extends Person. Can a Employee have %IsA("App.Person")=1 while calling Employee?

<details>
<summary>Solution and Reasoning</summary>

Yes: the test follows heredity.

</details>

## References and Clarifications

- [Object APIs](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_objapi)
- [$METHOD](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fmethod)
- [$PROPERTY](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fproperty)
- [Riferimento classi e metadati](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

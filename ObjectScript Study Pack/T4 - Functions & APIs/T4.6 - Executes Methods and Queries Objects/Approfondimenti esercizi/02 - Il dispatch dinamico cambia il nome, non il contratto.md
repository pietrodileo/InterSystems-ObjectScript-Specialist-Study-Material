# T4.6 · 02 — Dynamic dispatch changes the name, not the contract

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q4](../quiz.md#question-4-single) · [Q7](../quiz.md#question-7-single) · [Q12](../quiz.md#question-12-single) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

An Add method is chosen by a string and invoked with 10 and 20; a Timeout property is selected by name.

```objectscript
set methodName="Add"
set result=$METHOD(obj,methodName,10,20)
set $PROPERTY(config,"Timeout")=30
```

## Step-by-Step Reasoning

The dynamic call returns 30 if Add has the contract described. The API does not correct any name received from the outside: it controls the set of allowed methods/properties and arguments. Dynamic writing acts on the same config instance.

## Why the Distractor Is Plausible

Confuse reflection with no validation or consider a string any safe method to expose.

## What to Take Away

The name can be decided at runtime, but the boundaries of the operation remain explicit.

![Scheme of the three depths of T4.6; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

A user freely chooses the name of the administrative method to invoke. As long as the method exists?

<details>
<summary>Solution and Reasoning</summary>

No, it is necessary to limit and authorize the operations on display.

</details>

## References and Clarifications

- [Object APIs](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_objapi)
- [$METHOD](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fmethod)
- [$PROPERTY](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fproperty)
- [Riferimento classi e metadati](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

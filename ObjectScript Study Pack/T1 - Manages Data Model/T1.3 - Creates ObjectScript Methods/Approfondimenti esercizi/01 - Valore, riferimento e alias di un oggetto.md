# T1.3 · 01 — Value, reference and alias of an object

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q4](../quiz.md#question-4-single) · [Q6](../quiz.md#question-6-single) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

The quiz compares scalar parameters, a past array with .myCount and two variables that contain the same oref.

```objectscript
set myCount = 0
set myCount("extra") = 999
set sc = ##class(App.Reports).GetStats(.myCount)
```

## Step-by-Step Reasoning

In the example GetStats writes counts("total")=100 but does not touch the value to the root node or extra: 0 and 999 remain. For an object, copying the earf creates an alias of the same object: changing a property through an alias is observable from the other.

## Why the Distractor Is Plausible

Confuse a copy of the orph with a deep copy of the object or believe that writing a child eliminates the other nodes of the array.

## What to Take Away

Draw separately the variable, reference and object; for arrays it indicates exactly the modified nodes.

![Scheme of the three depths of T1.3; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

a and b point to the same object. b.Status="Active". What does a.Status read? If b is reassigned to another oref, to change target?

<details>
<summary>Solution and Reasoning</summary>

a.Status Law Active; reassigning b does not change the reference contained in a.

</details>

## References and Clarifications

- [Definition and call of methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_methods)
- [Invocation and arguments](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_invoking)
- [Transition by reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=TOS_PassByRef)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T1.3 · 02 — The state explains the sequence of answers

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q10](../quiz.md#question-10-single) · [Q14](../quiz.md#question-14-single) · [Q17](../quiz.md#question-17-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

Counter.Value starts from 0 and Increment has amount=1 as default. Calls are Increment(), Increment(5), Increment().

```objectscript
set c = ##class(App.Counter).%New()
write c.Increment(), " "
write c.Increment(5), " "
write c.Increment()
```

## Step-by-Step Reasoning

Trace the property after each call: 0+1=1; 1+5=6; 6+1=7. The default concerns the omitted argument, not the reset of the state. An instance method works on its object; a ClassMethod does not automatically receive that instance.

## Why the Distractor Is Plausible

Recommend from zero to every call or think that a class method has implicit access to the property of the object created elsewhere.

## What to Take Away

To predict an output, build a table before/after any effect on the state.

![Scheme of the three depths of T1.3; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

A second object from 0. After the three calls on c, d.Increment() what returns?

<details>
<summary>Solution and Reasoning</summary>

1: the two instances have been separated.

</details>

## References and Clarifications

- [Definition and call of methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_methods)
- [Invocation and arguments](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_invoking)
- [Transition by reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=TOS_PassByRef)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

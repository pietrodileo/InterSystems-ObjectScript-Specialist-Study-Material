# T2.2 · 01 — A branch can exist without value in the knot

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q8](../quiz.md#question-8-single) · [Q9](../quiz.md#question-9-single) · [Q11](../quiz.md#question-11-multiple). This analysis explains the underlying concept and adds a variation.

## Scenario

Phone has children 1 and 2 but no value assigned exactly to Phone.

```objectscript
set data("Phone",1) = "555-0100"
set data("Phone",2) = "555-0200"
write $DATA(data("Phone"))
```

## Step-by-Step Reasoning

The result is 10: there are descendants, not a direct value. $DATA distinguishes two independent properties. If you also check the date("Phone")="home", the result becomes 11. A direct reading of the valueless branch is not equivalent to reading its children.

## Why the Distractor Is Plausible

Use IF $DATA(node) as sufficient proof that WRITE node is valid: even 10 is true, but the direct value is missing.

## What to Take Away

To test the presence of the value, use the unit component, for example $DATA(node)#2.

![Scheme of the three depths of T2.2; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

A knot has a value and no son. How much does $DATA return? And after you added a son?

<details>
<summary>Solution and Reasoning</summary>

First 1, then 11.

</details>

## References and Clarifications

- [$DATA](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)
- [Global and process data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_globals)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

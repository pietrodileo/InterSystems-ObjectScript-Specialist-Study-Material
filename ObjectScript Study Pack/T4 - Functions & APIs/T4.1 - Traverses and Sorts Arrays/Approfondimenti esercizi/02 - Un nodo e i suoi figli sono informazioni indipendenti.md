# T4.1 · 02 — A knot and its children are independent information

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q4](../quiz.md#question-4-single) · [Q9](../quiz.md#question-9-multiple) · [Q12](../quiz.md#question-12-single) · [Q14](../quiz.md#question-14-single) · [Q17](../quiz.md#question-17-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

warehouse has both Main value and children aisle1 and aisle2.

```objectscript
write $DATA(^inventory("warehouse"))
set timeout=$GET(^settings("timeout"),30)
```

## Step-by-Step Reasoning

$DATA returns 11 when there are values and children. $GET allows a default for a missing value without claiming that descendants are missing. To check only the presence of the value considers $DATA(node)#2. The default 30 is not automatically written in the storage.

## Why the Distractor Is Plausible

Think that $GET creates the knot, or treat $DATA=10 as proof that the value of the father is legible.

## What to Take Away

Presence of the branch, presence of the value and assignment of a default are different operations.

![Scheme of the three depths of T4.1; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

timeout doesn't exist. After $GET(...,30), does global automatically contain 30?

<details>
<summary>Solution and Reasoning</summary>

No: a value is returned without creating the persistent configuration.

</details>

## References and Clarifications

- [$ORDER](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_forder)
- [$DATA](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [$GET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fget)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T4.1 · 03 — End control precedes access

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q2](../quiz.md#question-2-single) · [Q7](../quiz.md#question-7-single) · [Q11](../quiz.md#question-11-single) · [Q15](../quiz.md#question-15-single) · [Q16](../quiz.md#question-16-multiple). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

A multidimensional crossing requires a slider for each level. When $ORDER returns ", the cycle is finished.

## Step-by-Step Reasoning

Update the key, check the terminator and only then read the value. In the nested cycle reset the internal cursor for each external key. A ordKey typo instead of key introduces a different variable, not a new equivalent name.

## Why the Distractor Is Plausible

Use an uninitialized key or read arr(key) before checking key="".

## What to Take Away

The sentinel describes the status of the cursor; it is not a normal line to process.

![Scheme of the three depths of T4.1; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

At the first step $ORDER returns "". How many readings of arr(key) must do the correct cycle?

<details>
<summary>Solution and Reasoning</summary>

Zero.

</details>

## References and Clarifications

- [$ORDER](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_forder)
- [$DATA](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [$GET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fget)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

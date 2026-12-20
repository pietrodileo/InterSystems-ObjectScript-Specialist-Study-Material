# T3.2 · 03 — A slider requires status, control and closure

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q7](../quiz.md#question-7-single) · [Q10](../quiz.md#question-10-single) · [Q14](../quiz.md#question-14-single) · [Q16](../quiz.md#question-16-single). This analysis explains the underlying concept and adds a variation.

## Scenario

Five successful FETCH are followed by a FETCH with SQLCODE=100. The code should not process a sixth non-existent line.

## Step-by-Step Reasoning

For each FETCH, check SQLCODE before using host variables. Zero indicates success, 100 indicates the end of data, and a negative value indicates a SQL error. The quiz retrieves 5 rows. Handle OPEN and CLOSE on the error path too. With Dynamic SQL, read the status from the result object. Local indicators apply to Embedded SQL.

## Why the Distractor Is Plausible

Read values after the failed FETCH or interpret SQLCODE=100 as the same as a negative error.

## What to Take Away

The termination condition must precede the processing of the current value.

![Scheme of the three depths of T3.2; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

The first FETCH returns 100. How many lines do you process?

<details>
<summary>Solution and Reasoning</summary>

Zero. Do not use the previous variable values as if they were a valid line.

</details>

## References and Clarifications

- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)
- [Macro](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_macros)
- [SQL context variables](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_variables)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

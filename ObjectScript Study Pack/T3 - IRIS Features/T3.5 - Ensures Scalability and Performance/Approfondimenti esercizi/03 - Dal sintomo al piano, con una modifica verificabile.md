# T3.5 · 03 — From the symptom to the plane, with a verifiable change

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q2](../quiz.md#question-2-single) · [Q7](../quiz.md#question-7-single) · [Q8](../quiz.md#question-8-single) · [Q12](../quiz.md#question-12-single) · [Q13](../quiz.md#question-13-multiple). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

In development the query is rapid; in production the data are more numerous and distributed differently.

## Step-by-Step Reasoning

It identifies large scans, intermediate candidates and repeated accesses; formulates a concrete hypothesis. Apply a change at a time and compares results and costs. The text order of the clauses does not demonstrate alone the physical order of execution.

## Why the Distractor Is Plausible

Add indiscriminate indexes or read WHERE after JOIN in the text as proof that the engine will only filter at the end.

## What to Take Away

Diagnosis connects a cost observed to a testable cause, not to a stylistic rule.

![T3.5 wallpaper diagram; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

A new index slows down the scripts and does not reduce the time of the query. Just the fact that it's used to keep it?

<details>
<summary>Solution and Reasoning</summary>

No: evaluate the overall benefit and maintenance cost.

</details>

## References and Clarifications

- [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable)
- [Piani e query SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_queries)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

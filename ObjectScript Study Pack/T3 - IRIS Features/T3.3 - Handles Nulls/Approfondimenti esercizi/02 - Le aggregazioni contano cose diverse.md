# T3.3 · 02 — aggregations count different things

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q4](../quiz.md#question-4-single) · [Q7](../quiz.md#question-7-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

The Score rows are 10,NULL,20,NULL,30.

## Step-by-Step Reasoning

COUNT(*) counts five rows; COUNT(Score) only three non-NULL values. SUM is 60 and AVG uses 60/3=20. Replace NULL with zero before AVG changes the question: the average on five values becomes 12. It is not a simple cosmetic modification of the result.

## Why the Distractor Is Plausible

Use total rows as AVG(Score) or treat NULL as zero without a domain decision.

## What to Take Away

Before formula you define the population: existing rows or available sizes.

![Scheme of the three depths of T3.3; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Add a sixth line Score=0. New COUNT(Score), COUNT(*) and AVG?

<details>
<summary>Solution and Reasoning</summary>

4, 6 and 15: zero is a measure present and participates in the average.

</details>

## References and Clarifications

- [Elements of SQL and NULL language](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_langelements)
- [AVG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_avg)
- [COALESCE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_coalesce)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

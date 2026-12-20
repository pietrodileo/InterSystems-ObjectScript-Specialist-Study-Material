# T3.3 · 03 — UNKNOWN does not pass a WHERE filter

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q5](../quiz.md#question-5-single) · [Q8](../quiz.md#question-8-single) · [Q11](../quiz.md#question-11-single) · [Q13](../quiz.md#question-13-single) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

On 100 people, 30 have Boston, 20 City NULL and 50 a different city. City<>Boston selects only 50 rows.

## Step-by-Step Reasoning

The comparison with NULL yields UNKNOWN instead of TRUE. WHERE keeps only TRUE. To include rows with no city, write City<>'Boston' OR City IS NULL. When calculating Total-Discount, use COALESCE(Discount,0) only if zero is the appropriate default.

## Why the Distractor Is Plausible

Play “non Boston” as a Boston auto complement including NULL, or expect NOT to turn UNKNOWN into TRUE.

## What to Take Away

An unknown data requires an explicit rule: exclude it, include it or replace it with a justified value.

![Scheme of the three depths of T3.3; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

With 30 Boston,20 NULL,50 other cities, how many lines does City<>Boston OR City IS NULL?

<details>
<summary>Solution and Reasoning</summary>

70: 50 different cities plus 20 missing values.

</details>

## References and Clarifications

- [Elements of SQL and NULL language](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_langelements)
- [AVG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_avg)
- [COALESCE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_coalesce)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

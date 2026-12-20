# T1.2 · 02 — An index responds to a specific question

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q6](../quiz.md#question-6-single) · [Q7](../quiz.md#question-7-single) · [Q8](../quiz.md#question-8-single) · [Q11](../quiz.md#question-11-single) · [Q15](../quiz.md#question-15-multiple). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

Two bitmaps represent the ID with Status=Shipped and Region=North. The intersection identifies candidates; a composite index instead serves a different type of research.

## Step-by-Step Reasoning

Use concrete sets: Shipped={1,3,5}, North={3,4,5}; AND={3,5}. A composite index (SensorId,ReadingTime) can be useful for SensorId equal to a value and time interval on the second field. The order of the fields counts. The final reading of the row depends on the required columns and the floor cover.

## Why the Distractor Is Plausible

Say that any bitmap always avoids any reading of the data, or that the order of the columns of a composite index does not change anything.

## What to Take Away

Filter parts, cardinality and columns returned; then choose the access structure.

![Scheme of the three depths of T1.2; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

With Shipped={2,4,6} and North={1,4,6}, which ID meet both conditions?

<details>
<summary>Solution and Reasoning</summary>

{4, 6}. Reading the rows may be necessary to retrieve properties the plan does not cover.

</details>

## References and Clarifications

- [Types of data and constraints](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_datatypes)
- [Tables and indices](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_tables)
- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

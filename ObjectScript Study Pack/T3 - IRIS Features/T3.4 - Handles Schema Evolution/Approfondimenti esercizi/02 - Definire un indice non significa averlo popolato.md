# T3.4 · 02 — Defining an index does not mean having populated it

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q7](../quiz.md#question-7-single) · [Q8](../quiz.md#question-8-single) · [Q11](../quiz.md#question-11-single) · [Q12](../quiz.md#question-12-single) · [Q15](../quiz.md#question-15-multiple). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

Add StatusIdx to a class with many existing lines.The future maintenance code does not show that past rows are already indexed.

## Step-by-Step Reasoning

The definition and construction of historical data are two steps. For type changes or collation verify the necessary reconstruction and the build options provided. The SQL DDL CREATE INDEX path also manages the population according to its options; do not generalize the behavior of only compiled to each interface.

## Why the Distractor Is Plausible

Declare the index ready because it appears in the class, or change bitmaps in standard reusing without checking old data.

## What to Take Away

The derived structure must be consistent with data, type and comparison rule.

![Scheme of the three depths of T3.4; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Do you change the collation but the row data remains the same. Is it irrelevant to the index?

<details>
<summary>Solution and Reasoning</summary>

No: indexed keys depend on the comparison rule and must be made consistent.

</details>

## References and Clarifications

- [Class Storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage)
- [CREATE INDEX](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_createindex)
- [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

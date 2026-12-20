# T3.3 · 01 — Absent, empty and NUL are not synonymous

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q3](../quiz.md#question-3-single) · [Q6](../quiz.md#question-6-single) · [Q9](../quiz.md#question-9-single) · [Q10](../quiz.md#question-10-single) · [Q12](../quiz.md#question-12-single) · [Q14](../quiz.md#question-14-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

ObjectScript "" has zero length; $CHAR(0) has one length. Their SQL projection is different.

```objectscript
write $LENGTH(""), !
write $LENGTH($CHAR(0)), !
write $CHAR(0) = ""
```

## Step-by-Step Reasoning

The results are 0, 1, and 0. When mapping a IRIS value between SQL and ObjectScript, SQL NULL corresponds to "", while a SQL zero-length string corresponds to $CHAR(0). A variable that has never been defined has no value. Reading it directly may produce UNDEFINED.

## Why the Distractor Is Plausible

Make the NUL byte equivalent, a characterless string and an identifier never assigned.

## What to Take Away

Draw the value at the application level and its representation; the name “null” alone is ambiguous.

![Scheme of the three depths of T3.3; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

SQL INSERT of two blank strings and a NULL: how many rows satisfy IS NULL?

<details>
<summary>Solution and Reasoning</summary>

One. The two blank SQL strings remain non NULL values.

</details>

## References and Clarifications

- [Elements of SQL and NULL language](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_langelements)
- [AVG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_avg)
- [COALESCE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_coalesce)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

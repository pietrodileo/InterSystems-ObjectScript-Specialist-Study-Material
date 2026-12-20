# T1.2 · 03 — Strings, Streams, and Derived Values

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q2](../quiz.md#question-2-single) · [Q4](../quiz.md#question-4-single) · [Q5](../quiz.md#question-5-single) · [Q12](../quiz.md#question-12-single) · [Q14](../quiz.md#question-14-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

A megabyte report and a FullName derived from two names pose two distinct problems: data volume and value origin.

```objectscript
do report.Write("Introduction")
do report.Write($CHAR(10))
do report.Write("Risultati")
do report.Rewind()
set first = report.Read(12)
```

## Step-by-Step Reasoning

For large content, use the API stream, reading and writing blocks. For a derived value ask who calculates it, when it is updated and if it is stored: a SQL formula is not automatically a ObjectScript jetter. The code is a fragment that presupposes reports already initialized as a stream.

## Why the Distractor Is Plausible

Use %String as if it has unlimited capacity or assume that all computed are stored and updated in the same way.

## What to Take Away

Size, reading position and calculation policy are three independent decisions.

![Scheme of the three depths of T1.2; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

Add a field derived from an existing table. Your formula shows that all old records are already materialized?

<details>
<summary>Solution and Reasoning</summary>

No: you need to check the keywords and the update mechanism, and possibly rebuild the data.

</details>

## References and Clarifications

- [Types of data and constraints](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_datatypes)
- [Tables and indices](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_tables)
- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

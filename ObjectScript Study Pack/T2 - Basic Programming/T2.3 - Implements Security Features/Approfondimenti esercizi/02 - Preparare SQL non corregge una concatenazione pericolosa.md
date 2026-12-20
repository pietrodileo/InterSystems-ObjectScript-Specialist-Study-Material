# T2.3 · 02 — Preparing SQL does not correct a dangerous concatenation

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q14](../quiz.md#question-14-single) · [Q15](../quiz.md#question-15-multiple). This analysis explains the underlying concept and adds a variation.

## Scenario

The user’s name is pasted into the SQL text before the preparation. %Prepare already receives a new syntactic structure.

```objectscript
set sql = "SELECT Name FROM Patient WHERE Name = ?"
set stmt = ##class(%SQL.Statement).%New()
set sc = stmt.%Prepare(sql)
; Check sc before executing
set rs = stmt.%Execute(userInput)
```

## Step-by-Step Reasoning

With the placeholder, the SQL scheme remains fixed and userInput is passed as a value. A sequence of apex and operators remains a data. If the column name is dynamic, the binding of values is not enough: the identifier's choice must come from a allowed set.

## Why the Distractor Is Plausible

Say that the use of %SQL.Statement makes any string safe or attempt to parameterize an identifier as if it were a value.

## What to Take Away

Separate the query code from the data; independently check the structural parts that remain dynamic.

![Scheme of the three depths of T2.3; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

You have WHERE Name=? but ORDER BY chains with free text. Name binding also protects ORDER BY?

<details>
<summary>Solution and Reasoning</summary>

No: the identifier or the direction should be selected from permitted values.

</details>

## References and Clarifications

- [SQL Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privileges)
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)
- [Requires](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ_method_requires)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

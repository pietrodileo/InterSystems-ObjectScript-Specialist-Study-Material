# T1.2 · 01 — Validation is part of the contract

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q3](../quiz.md#question-3-single) · [Q13](../quiz.md#question-13-single) · [Q16](../quiz.md#question-16-single) · [Q17](../quiz.md#question-17-single) · [Q18](../quiz.md#question-18-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

Name and Category vale Toys are missing in the quiz product, excluding VALUELIST; Price is in the range. In the Salary=25000 purple MINVAL=30000.

```objectscript
Property Name As %String(MAXLEN = 200) [ Required ];
Property Salary As %Numeric(MINVAL = 30000);
```

## Step-by-Step Reasoning

Required controls a requirement other than the numerical range and the list of values. The fact that the assignment in memory has occurred does not prove that %Save will succeed. InitialExpression acts on the new instance, it does not correct data already persisted.

## Why the Distractor Is Plausible

Think that the absence of an exception in the assignment guarantees a valid rescue or that a default is a migration.

## What to Take Away

The result to be observed is the status of the operation; the constraints must be controlled all, without stopping at the first seemingly plausible field.

![Scheme of the three depths of T1.2; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Name is present, Category is valid, Salary=29999. The only fact that Salary is a number makes the record valid?

<details>
<summary>Solution and Reasoning</summary>

No: the numerical type and the MINVAL bond are distinct requirements.

</details>

## References and Clarifications

- [Types of data and constraints](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_datatypes)
- [Tables and indices](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_tables)
- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

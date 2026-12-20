# T1.4 · 01 — The JSON and ObjectScript parser speak different languages

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q3](../quiz.md#question-3-single) · [Q7](../quiz.md#question-7-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

Patient.active=true is a ObjectScript assignment: true is interpreted as a variable name. In a JSON literal it is a boolean instead.

```objectscript
set patient = {"active":true,"address":null}
write patient.%IsDefined("address")
write patient.%IsDefined("phone")
write patient.%GetTypeOf("address")
```

## Step-by-Step Reasoning

The first control is worth 1, the second 0, the type of address is null. A property present with null is not an absent property. To explicitly set the Boolean type via API uses %Set with boolean type.

## Why the Distractor Is Plausible

Write true out of the literal as if it were a constant ObjectScript; use the null value as proof that the key does not exist.

## What to Take Away

Distinguish code language, serialized format and JSON type of single property.

![Scheme of the three depths of T1.4; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

address:null and no phone property: %IsDefined returns the same result for both?

<details>
<summary>Solution and Reasoning</summary>

No. The address property exists, but phone does not.

</details>

## References and Clarifications

- [Dynamic JSON creation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_create)
- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

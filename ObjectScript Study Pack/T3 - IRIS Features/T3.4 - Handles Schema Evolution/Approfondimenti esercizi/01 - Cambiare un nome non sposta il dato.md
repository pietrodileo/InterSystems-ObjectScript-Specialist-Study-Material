# T3.4 · 01 — Changing a name does not move the data

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q4](../quiz.md#question-4-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q10](../quiz.md#question-10-single) · [Q14](../quiz.md#question-14-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

Name occupies the slot 2. The renamed property FullName is associated with a new blank slot: the original data can still be present in the slot 2.

## Step-by-Step Reasoning

Distinguish the pattern that describes a property from the already saved bytes. A new association reads a different position, does not convert past rows. Before correcting the storage, verify the complete definition, subtypes and SQL/object paths. A change of type also requires a decision on incompatible values.

## Why the Distractor Is Plausible

To believe that recompiling mimics all values or that a seemingly empty field demonstrates the physical loss of the old content.

## What to Take Away

A schema change must also declare the fate of pre-existing data.

![Scheme of the three depths of T3.4; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Add Phone with InitialExpression="N/A".The old records are all updated automatically?

<details>
<summary>Solution and Reasoning</summary>

No: the default creation is not equivalent to a backfill of existing data.

</details>

## References and Clarifications

- [Class Storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage)
- [CREATE INDEX](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_createindex)
- [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

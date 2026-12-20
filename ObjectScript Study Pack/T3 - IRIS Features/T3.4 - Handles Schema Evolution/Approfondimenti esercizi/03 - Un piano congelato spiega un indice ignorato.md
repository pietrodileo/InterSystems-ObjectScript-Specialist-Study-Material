# T3.4 · 03 — A frozen plan explains an ignored index

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q9](../quiz.md#question-9-single) · [Q13](../quiz.md#question-13-single) · [Q16](../quiz.md#question-16-single) · [Q17](../quiz.md#question-17-single). This analysis explains the underlying concept and adds a variation.

## Scenario

Built index and updated statistics do not change the critical query plan: it is frozen.

## Step-by-Step Reasoning

Separate index availability, quality of statistics and freedom to re-optimize. A frozen plan keeps a previous choice. Compare the new alternative on representative load and decide whether to defrost; do not promise that the new index is still faster.

## Why the Distractor Is Plausible

Repeat TUNE TABLE or a purge as a universal recipe without checking the floor status.

## What to Take Away

A modification of the structure makes possible new choices; does not oblige any queries to use them.

![Scheme of the three depths of T3.4; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

The new plan uses an index but reads more blocks than the old. Which one do you choose?

<details>
<summary>Solution and Reasoning</summary>

What better meets the targets measured on the representative load, not the one with the newest name.

</details>

## References and Clarifications

- [Class Storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage)
- [CREATE INDEX](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_createindex)
- [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

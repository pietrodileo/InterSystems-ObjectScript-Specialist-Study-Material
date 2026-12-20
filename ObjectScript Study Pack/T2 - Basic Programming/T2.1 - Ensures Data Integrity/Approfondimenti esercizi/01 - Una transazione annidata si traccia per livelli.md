# T2.1 · 01 — A nested transaction is traced to levels

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q3](../quiz.md#question-3-single) · [Q14](../quiz.md#question-14-single) · [Q15](../quiz.md#question-15-single) · [Q18](../quiz.md#question-18-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

Order.status is written at level 1; total and items at level 2; TROLLBACK 1 cancels only the internal level; notes are then written at level 1.

```objectscript
TSTART
SET ^Order(101,"status") = "Processing"
TSTART
SET ^Order(101,"total") = 250
TROLLBACK 1
SET ^Order(101,"notes") = "Reviewed"
TCOMMIT
```

## Step-by-Step Reasoning

Assuming an initial context without transactions, the levels are 0→1→2→1→0. They remain status and notes; total returns to the previous value. An internal TCOMMIT reduces the annihilation: it does not make the writings autonomous and irrevocable compared to an external rollback.

## Why the Distractor Is Plausible

Read the number 1 of TROLLBACK as “nothing” or consider an internal commit a separate transaction already definitive.

## What to Take Away

Note the level and set of scripts after each command; thus distinguish partial and total rollback.

![Scheme of the three depths of T2.1; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

If instead of TROLLBACK 1 use TROLLBACK without argument, what is the final level immediately after the command?

<details>
<summary>Solution and Reasoning</summary>

0: the entire open transaction is canceled, not only the internal level.

</details>

## References and Clarifications

- [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)
- [LOCK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)
- [Transactions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

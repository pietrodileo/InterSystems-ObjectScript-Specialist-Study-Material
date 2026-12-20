# T2.1 · 03 — The more the sign changes the lock set

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q12](../quiz.md#question-12-single) · [Q13](../quiz.md#question-13-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

Two incremental acquisitions are followed by a simple acquisition.

```objectscript
LOCK +^Order(1)
LOCK +^Order(2)
LOCK ^Order(3)
```

## Step-by-Step Reasoning

After the first command the set is {1}; after the second {1,2}; the form without + releases the previous locks and acquires 3. It remains therefore only {3}. The form - instead releases the indicated resource, respecting the count of acquisitions.

## Why the Distractor Is Plausible

Read LOCK ^Order(3) as a third addition. The lack of the most modifies the meaning of the command.

## What to Take Away

Do not observe only the current record: check the entire set of assets possessed.

![Scheme of the three depths of T2.1; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

Replace the last row with LOCK +^Order(3). What resources remain possessed?

<details>
<summary>Solution and Reasoning</summary>

1,2,3, assuming that all acquisitions succeed.

</details>

## References and Clarifications

- [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)
- [LOCK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)
- [Transactions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

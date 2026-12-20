# T3.5 · 01 — A selective index saves candidates, not every reading

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q4](../quiz.md#question-4-single) · [Q5](../quiz.md#question-5-single) · [Q9](../quiz.md#question-9-single) · [Q11](../quiz.md#question-11-single) · [Q14](../quiz.md#question-14-multiple) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

On 100 lines, Active recurs 80 times: an abstract average of one third per state hides a very unbalanced distribution.

## Step-by-Step Reasoning

An index that returns 80 ID can still require many row readings if required columns are not covered. A rare value can have a very different cost. Evaluate candidate rows, cover, order required and distribution. A AND bitmap combines ID sets but does not automatically make the final projection free.

## Why the Distractor Is Plausible

Deduce the cost from the sole presence of an index or use the average selectivity as if all values were equivalent.

## What to Take Away

The correct question is how many candidates and how many actual accesses produce this plan for this value.

![Scheme of the three depths of T3.5; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Rare status finds 2 lines, Active finds 80. Can you expect identical costs from the same index?

<details>
<summary>Solution and Reasoning</summary>

No: distribution, coverage and readings of rows can make different costs.

</details>

## References and Clarifications

- [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable)
- [Piani e query SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_queries)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

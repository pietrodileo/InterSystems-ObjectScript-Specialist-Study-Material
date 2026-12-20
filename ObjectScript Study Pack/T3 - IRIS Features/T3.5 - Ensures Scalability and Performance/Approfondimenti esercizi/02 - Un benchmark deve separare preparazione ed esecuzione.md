# T3.5 · 02 — A benchmark must separate preparation and execution

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q6](../quiz.md#question-6-single) · [Q10](../quiz.md#question-10-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

You want to compare the repeated cost of a query. Prepare it in each iteration also measures the preparation.

```objectscript
set start = $ZHOROLOG
for i=1:1:100 {
  ; Execute the prepared query and consume the results
}
set avg = ($ZHOROLOG - start) / 100
```

## Step-by-Step Reasoning

Define what mistresses: prepare, execute, fetch or the entire user path. Run the same job and consume the results in both alternatives. The average of 100 tests does not describe the worst case. Cold and warm cases are different conditions to report.

## Why the Distractor Is Plausible

Compare a query that reads all results with one that returns only the first, or confuse a sporadic compilation with the constant cost.

## What to Take Away

The comparison is valid only if it includes the same operating boundary and the same load.

![Scheme of the three depths of T3.5; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

It takes 10 ms for execute but another 90 for fetch; B 30 and 20. Who completes the data first?

<details>
<summary>Solution and Reasoning</summary>

B: 50 ms versus 100 ms. The only execute would have suggested the opposite.

</details>

## References and Clarifications

- [TUNE TABLE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable)
- [Piani e query SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_queries)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

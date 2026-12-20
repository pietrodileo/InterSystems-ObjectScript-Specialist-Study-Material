# T2.2 · 03 — Measure duration, quantity and cost separately

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q10](../quiz.md#question-10-single) · [Q13](../quiz.md#question-13-multiple) · [Q14](../quiz.md#question-14-multiple) · [Q15](../quiz.md#question-15-single). This analysis explains the underlying concept and adds a variation.

## Scenario

A block lasts less than a second; the only full hour does not allow a useful measure.

```objectscript
set start = $ZHOROLOG
; Run the code being measured
set elapsed = $ZHOROLOG - start
```

## Step-by-Step Reasoning

$ZHOROLOG is second to start with fractions and crosses the boundary of the day without having to dispose of dates. The duration does not explain alone: compare it with counts of operations, readings and row profile. Repeat with representative input and separate heating from the measured phase.

## Why the Distractor Is Plausible

Use a timestamp formatted as number or assign slowness to the CPU from only total time.

## What to Take Away

An explicit measurement unit and a reproducible load make observations comparable.

![Scheme of the three depths of T2.2; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

100 executions take 2.5 seconds. What is the average, without confusing it with a percentile?

<details>
<summary>Solution and Reasoning</summary>

0.025 seconds, i.e. 25 ms. The average does not describe the latency queues alone.

</details>

## References and Clarifications

- [$DATA](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)
- [Global and process data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_globals)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T5.1 · 02 — The timer must measure a real interval

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q4](../quiz.md#question-4-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

A transformation must be timed with a second counter, not with the date representation, time used as a number.

```objectscript
set start=$ZHOROLOG
; trasformazione
set elapsed=$ZHOROLOG-start
```

## Step-by-Step Reasoning

$ZH shorts $ZHOROLOG and includes fractions of a second from startup. The subtraction of two $HOROLOG forces instead a conversion of the prefix day and loses the hourly component: it does not represent the desired duration. It also documents the platform and the load if the benchmark must be repeatable.

## Why the Distractor Is Plausible

Use the print format of a date as if it were a chronometer or attribute meaning to a number without units.

## What to Take Away

Before subtraction verify that the two operands are size in the same unit.

![Scheme of the three depths of T5.1; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Start 100,250 seconds from start and end 100,875: how long does the block last?

<details>
<summary>Solution and Reasoning</summary>

0,625 seconds. The numbers here are expressed as decimal quantities, not as $HOROLOG. pairs

</details>

## References and Clarifications

- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)
- [Macro](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_macros)
- [Performance Monitoring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_perfmon)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

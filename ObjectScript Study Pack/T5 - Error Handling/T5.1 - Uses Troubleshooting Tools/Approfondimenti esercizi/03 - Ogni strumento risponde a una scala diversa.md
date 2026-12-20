# T5.1 · 03 — Each instrument responds to a different scale

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q5](../quiz.md#question-5-single) · [Q8](../quiz.md#question-8-single) · [Q9](../quiz.md#question-9-single) · [Q14](../quiz.md#question-14-single) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

The system is slow: a dashboard shows the global picture, while the cost can focus in a row or in a query.

## Step-by-Step Reasoning

Use system metrics to understand the type of pressure; SQL plan and statistics for a query; a row profiler for a method. Correcting times, readings and frequency helps to locate the cause. A single cache report does not show the number of physical readings alone or identifies the responsible line.

## Why the Distractor Is Plausible

Choose the tool before the application or treat an aggregate correlation as proof of the application cause.

## What to Take Away

Switch from the general symptom to the specific point while maintaining comparable measurements.

![Scheme of the three depths of T5.1; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

The process uses a lot of time but the query is short. Is it sensible to insist only on the SQL plan?

<details>
<summary>Solution and Reasoning</summary>

No: it expands the measurement to the code and other expectations of the process.

</details>

## References and Clarifications

- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)
- [Macro](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_macros)
- [Performance Monitoring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_perfmon)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

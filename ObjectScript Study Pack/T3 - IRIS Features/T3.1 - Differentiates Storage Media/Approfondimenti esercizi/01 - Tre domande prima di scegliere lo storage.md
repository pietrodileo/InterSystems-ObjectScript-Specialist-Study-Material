# T3.1 · 01 — Three questions before choosing storage

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q8](../quiz.md#question-8-single) · [Q13](../quiz.md#question-13-single) · [Q15](../quiz.md#question-15-multiple). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

A parsing produces many temporary data; a queue must survive the process. The size is not the only criterion.

## Step-by-Step Reasoning

For each specific structure visibility, duration and need for recovery. A PPG allows private work data and is eliminated at the end of the process. A global in temporary database can be shared but does not offer duration through reboot. A global in durable database is a candidate for a queue to be kept, with journaling and appropriate configuration.

## Why the Distractor Is Plausible

Confuse shared with durable or assume that each name with ^ means the same type of persistence.

## What to Take Away

Storage is a contract choice: who reads, when deleted, how it recovers.

![Scheme of the three depths of T3.1; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Two processes must share a reconstructable cache. PPG is the correct choice?

<details>
<summary>Solution and Reasoning</summary>

No, it's private. It needs a shared space with a cache-compatible duration.

</details>

## References and Clarifications

- [Global and process data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_globals)
- [Variabili e scope](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

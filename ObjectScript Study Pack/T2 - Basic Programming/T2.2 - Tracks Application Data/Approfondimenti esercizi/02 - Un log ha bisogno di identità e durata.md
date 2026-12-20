# T2.2 · 02 — A log needs identity and duration

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q4](../quiz.md#question-4-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q7](../quiz.md#question-7-single) · [Q12](../quiz.md#question-12-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

The quiz uses a global process-private for a work log and compares $INCREMENT with random keys.

```objectscript
set id = $INCREMENT(^||queryLog)
set ^||queryLog(id) = $LISTBUILD($HOROLOG,"query completata")
```

## Step-by-Step Reasoning

The identification meter without collision between the insertions on the same node. A random key does not exclude overwriting. ^|queryLog isolates the process and is eliminated at its termination: useful for temporary work, unsuitable as the only trace of a crash to investigate after.

## Why the Distractor Is Plausible

Confuse “private” with “persistent”, or choose a temporary structure for an audit to be kept.

## What to Take Away

Before the log format, decide who has to read it and until it has to survive.

![Scheme of the three depths of T2.2; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

You need to analyze a batch tomorrow, after the process has ended. Is ^||queryLog sufficient on its own?

<details>
<summary>Solution and Reasoning</summary>

No: export or write the necessary events in a storage with proper duration.

</details>

## References and Clarifications

- [$DATA](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)
- [Global and process data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_globals)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

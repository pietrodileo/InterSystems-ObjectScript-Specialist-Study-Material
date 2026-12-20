# T3.1 · 03 — A shared counter does not make the whole work atomic

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q7](../quiz.md#question-7-single) · [Q9](../quiz.md#question-9-single) · [Q11](../quiz.md#question-11-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

More workers want to assign an identifier to each element of the tail.

```objectscript
set id = $INCREMENT(^QueueCounter)
set ^Queue(id) = payload
```

## Step-by-Step Reasoning

$INCREMENT coordinates the allocation on the same node; the next SET is another operation. A crash between the two rows can leave a ID allocated without element. The survival of the tail and counter depends on the database, journaling and recovery strategy, not only on the increase.

## Why the Distractor Is Plausible

Exchange the atomity of a single allocation with a complete transaction or with a sequence without holes.

## What to Take Away

Define separately identity, atomicity of payload and duration.

![Scheme of the three depths of T3.1; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

A worker allocates 8 and exits before SET. Does the next ID have to be 8?

<details>
<summary>Solution and Reasoning</summary>

No: the allocation can leave a hole; do not build the count of the works from the maximum ID.

</details>

## References and Clarifications

- [Global and process data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_globals)
- [Variabili e scope](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T3.1 · 02 — A process does not coincide with a user session

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q4](../quiz.md#question-4-single) · [Q10](../quiz.md#question-10-single) · [Q12](../quiz.md#question-12-single) · [Q14](../quiz.md#question-14-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

Two web requests from the same user can be served by different processes. ^||sessionState does not guarantee continuity between requests.

## Step-by-Step Reasoning

The prefix ^||| selects the private context of the current process. In the B process, ^||counter is a structure other than that of the A process. Although the names are identical, they are not the same data. For the session state, it uses a mechanism linked to the identity of the session and its duration.

## Why the Distractor Is Plausible

Deduce that two requests from the same user see the same PPG or use a private meter as a total of all workers.

## What to Take Away

The isolation key must be aligned with the logical entity: process, session, user or work.

![Scheme of the three depths of T3.1; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

A increment ^||counter a 10. B reads its "||counter never set: receives 10?

<details>
<summary>Solution and Reasoning</summary>

No: in context B that node is not defined.

</details>

## References and Clarifications

- [Global and process data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_globals)
- [Variabili e scope](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

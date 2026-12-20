# T5.2 · 03 — A composite error requires a structured representation

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q14](../quiz.md#question-14-single) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

Validation collects more problems. %Status should not be treated as a single sentence to be chained by hand.

## Step-by-Step Reasoning

Use the API of composition and decomposition of status to keep individual errors. To show the user uses the required text conversion; to make decisions keep the structured result. The object returned by %New and the status of %Save still belong to different channels.

## Why the Distractor Is Plausible

Concatenate texts and then try to reliably obtain codes and fields, or access a property of an empty oref.

## What to Take Away

Separating machine format, presentation and validity of the reference avoids secondary errors that mask the first.

![Scheme of the three depths of T5.2; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

Two constraints fail. Is it enough to show only the last string of error by ignoring the first?

<details>
<summary>Solution and Reasoning</summary>

No, if the contract requires a complete validation: it retains and presents both in a structured manner.

</details>

## References and Clarifications

- [%Status](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_status)
- [$STACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fstack)
- [TRY/CATCH](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrycatch)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

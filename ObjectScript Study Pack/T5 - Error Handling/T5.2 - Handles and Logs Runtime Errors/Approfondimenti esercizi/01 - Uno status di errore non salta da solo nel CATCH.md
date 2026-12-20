# T5.2 · 01 — An error status does not jump alone in the CATCH

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q2](../quiz.md#question-2-single) · [Q4](../quiz.md#question-4-single) · [Q6](../quiz.md#question-6-multiple) · [Q7](../quiz.md#question-7-single) · [Q9](../quiz.md#question-9-multiple) · [Q11](../quiz.md#question-11-multiple) · [Q16](../quiz.md#question-16-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

Step1 returns an error %Status within TRY. The caller can return it immediately or convert it into an exception.

## Step-by-Step Reasoning

TRY intercepts exceptions, not every value that represents a failure. If the code executes IF $$$ISERR(sc) RETURN sc, it normally ends with an error status and does not enter the CATCH. An explicit conversion with the API/macro predicted allows instead to use the exception path.

## Why the Distractor Is Plausible

Consider TRY automatic verification of all values returned or confuse $$$ISERR with a command that launches errors.

## What to Take Away

Choose a contract and make explicit conversions to the border between status and exceptions.

![Scheme of the three depths of T5.2; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

A method returns error sc without THROW. The only fact that it is in TRY guarantees the CATCH?

<details>
<summary>Solution and Reasoning</summary>

No.

</details>

## References and Clarifications

- [%Status](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_status)
- [$STACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fstack)
- [TRY/CATCH](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrycatch)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

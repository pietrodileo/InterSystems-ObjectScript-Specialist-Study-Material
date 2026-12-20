# T5.1 · 01 — A compilation error is resolved in its stage

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q6](../quiz.md#question-6-single) · [Q7](../quiz.md#question-7-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-single) · [Q12](../quiz.md#question-12-multiple) · [Q13](../quiz.md#question-13-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

The LogError macro is not defined, or %Strig is written instead of %String. No runtime control can complete that compilation.

## Step-by-Step Reasoning

First classify the message: pre-processor and includes, syntax, type resolution or dependency. Check that the actual include contains the macro and that dependencies can be compiled. Return capital is not the problem: ObjectScript commands do not distinguish that case.

## Why the Distractor Is Plausible

Change the exception management code when the error still prevents you from producing the executable code.

## What to Take Away

The failing phase limits the set of possible causes.

![Scheme of the three depths of T5.1; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

The compiler reports macro DbName undefined. Checking the database at runtime is the first useful step?

<details>
<summary>Solution and Reasoning</summary>

No: verification includes, definition of macro and preprocessing.

</details>

## References and Clarifications

- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)
- [Macro](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_macros)
- [Performance Monitoring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_perfmon)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

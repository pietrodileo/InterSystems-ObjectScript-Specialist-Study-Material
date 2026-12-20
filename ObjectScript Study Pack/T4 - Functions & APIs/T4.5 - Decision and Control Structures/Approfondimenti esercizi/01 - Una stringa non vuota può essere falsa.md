# T4.5 · 01 — A non-empty string can be false

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q3](../quiz.md#question-3-multiple) · [Q7](../quiz.md#question-7-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-single) · [Q14](../quiz.md#question-14-multiple). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

"abc" is not empty but in the Boolean context the numerical conversion produces zero; "1abc" produces a non-nuclear value.

## Step-by-Step Reasoning

ObjectScript evaluates the numerical value in the Boolean context. So "",0,"0","abc" are false in the examples, while "1abc" and "2dogs" are true. To ask "non-empty text" explicitly compares to ""; do not rely on the boolean value of the content.

## Why the Distractor Is Plausible

Transfer the rule “every non-empty string is true” from other languages.

## What to Take Away

Before IF decide whether you are asking for a boolean, presence or validity of format.

![Scheme of the three depths of T4.5; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

"abc" must be accepted because it is a non-empty description. IF value correctly expresses this requirement?

<details>
<summary>Solution and Reasoning</summary>

No: It explicitly checks that value is defined and different from ".

</details>

## References and Clarifications

- [RETURN](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_creturn)
- [QUIT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cquit)
- [$SELECT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fselect)
- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

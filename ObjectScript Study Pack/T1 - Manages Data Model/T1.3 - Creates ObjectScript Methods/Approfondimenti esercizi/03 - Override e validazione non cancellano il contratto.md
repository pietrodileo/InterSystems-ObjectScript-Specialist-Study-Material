# T1.3 · 03 — Override and validation do not cancel the contract

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q7](../quiz.md#question-7-single) · [Q9](../quiz.md#question-9-single) · [Q12](../quiz.md#question-12-single) · [Q18](../quiz.md#question-18-single). This analysis explains the underlying concept and adds a variation.

## Scenario

A subclass redefines a validation: inherited and specific control must both be respected.

## Step-by-Step Reasoning

In the quiz the method calls first ##super(). If the inherited status signals error, it propagates; otherwise it checks Email. Email is not empty but without @ fails specific control. The override chooses the executed body, but does not make the predictions of the father irrelevant.

## Why the Distractor Is Plausible

Ignore the status returned by the father, or treat override and overload as synonyms.

## What to Take Away

A valid specialization adds rules while maintaining the necessary contract of inherited behavior.

![Scheme of the three depths of T1.3; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

The control of the father fails and the email control would be valid. Is it correct to return success?

<details>
<summary>Solution and Reasoning</summary>

No: the previous failure must be propagated or handled explicitly.

</details>

## References and Clarifications

- [Definition and call of methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_methods)
- [Invocation and arguments](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_invoking)
- [Transition by reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=TOS_PassByRef)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

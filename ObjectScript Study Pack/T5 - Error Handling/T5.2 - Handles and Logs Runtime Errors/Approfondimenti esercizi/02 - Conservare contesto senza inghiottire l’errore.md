# T5.2 · 02 — Keep context without swallowing error

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q5](../quiz.md#question-5-single) · [Q8](../quiz.md#question-8-single) · [Q10](../quiz.md#question-10-single) · [Q12](../quiz.md#question-12-single) · [Q13](../quiz.md#question-13-multiple) · [Q17](../quiz.md#question-17-multiple) · [Q18](../quiz.md#question-18-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

The manager wants to record the failure and then leave the caller the final decision.

```objectscript
try {
  ; Operation that may throw an exception
} catch ex {
  ; Log the name, location, and relevant context
  throw ex
}
```

## Step-by-Step Reasoning

Relaunching the same object keeps the exception information better than always returning a generic success. Message, Location, work identity and stack available answer different questions. Avoid registering sensitive data unnecessary. For the stack you explicitly choose current context or error information available.

## Why the Distractor Is Plausible

Capture everything and continue as if the result was valid, or replace the original cause with a message without position.

## What to Take Away

A useful log accompanies propagation; it does not implicitly replace it.

![Scheme of the three depths of T5.2; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

You log the error but return OK. Can the caller distinguish the failed job from the completed one?

<details>
<summary>Solution and Reasoning</summary>

No: the contract gives him success, unless there is another explicit channel.

</details>

## References and Clarifications

- [%Status](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_status)
- [$STACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fstack)
- [TRY/CATCH](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrycatch)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T2.1 · 02 — LOCK is a protocol between participants

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q4](../quiz.md#question-4-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q7](../quiz.md#question-7-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-single) · [Q16](../quiz.md#question-16-multiple). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

The A process gets a LOCK on ^Patient(42). The B process performs SET without attempting that LOCK.

```objectscript
LOCK +^Patient(42):5
IF $TEST {
  ; Update protected across cooperating processes
  LOCK -^Patient(42)
}
```

## Step-by-Step Reasoning

The ordinary LOCK does not magically intercept every SET: B can write if it does not respect the protocol. The timeout limits the waiting and $TEST indicates the acquisition. Lock and transaction solve different problems: exclusion between participants and atomicity of updates.

## Why the Distractor Is Plausible

Think that global becomes physically non-scriptivable, or use TSTART as a substitute for the exclusion required by application logic.

## What to Take Away

All competitors must agree on the same resource and acquisition order.

![Scheme of the three depths of T2.1; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Two processes use different LOCK resources to change the same record. The only presence of LOCK guarantees serialization?

<details>
<summary>Solution and Reasoning</summary>

No: there is no conflict on the same resource, so the protocol does not coordinate those paths.

</details>

## References and Clarifications

- [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)
- [LOCK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)
- [Transactions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

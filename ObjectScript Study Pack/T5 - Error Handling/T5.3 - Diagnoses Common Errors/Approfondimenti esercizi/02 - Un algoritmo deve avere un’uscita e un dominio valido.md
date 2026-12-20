# T5.3 · 02 — An algorithm must have a valid output and domain

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q4](../quiz.md#question-4-single) · [Q16](../quiz.md#question-16-single) · [Q17](../quiz.md#question-17-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

A recursion lacks the basic case, a link back to the node already visited, or an average receives zero values.

## Step-by-Step Reasoning

For a recurrence it identifies the basic case and a quantity that decreases. For a graph with cycles it maintains a set of visits or a justified limit. For an average it controls n>0 before dividing: the result on an empty set is a contract decision, not a value to invent. An infinite cycle must not immediately generate a stack error.

## Why the Distractor Is Plausible

Expect an exception to interrupt a logical cycle or attribute to all forms of failure the same error.

## What to Take Away

Define prediction and advancement test before trusting the happy case.

![Scheme of the three depths of T5.3; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

The linked list makes 1→2→3→1. Just wait until currents become empty?

<details>
<summary>Solution and Reasoning</summary>

No: it will not become. Take a node already visited and manage the cycle.

</details>

## References and Clarifications

- [Diagnosis of errors](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzerror)
- [$GET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fget)
- [$LISTGET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistget)
- [FOR](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cfor)
- [Namespace e database, incluso read-only](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [Definition and call of methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_methods)
- [System Limits](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_appx_limits)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

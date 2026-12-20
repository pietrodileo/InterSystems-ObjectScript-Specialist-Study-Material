# T5.3 · 01 — The first cause is searched in the actual name and value

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q2](../quiz.md#question-2-single) · [Q3](../quiz.md#question-3-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q8](../quiz.md#question-8-single) · [Q13](../quiz.md#question-13-single) · [Q14](../quiz.md#question-14-single) · [Q18](../quiz.md#question-18-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

ordKey and key are different variables; City and City as well. A cycle that reads after the sentinel can also attempt a node without value.

```objectscript
set key=""
for {
  set key=$ORDER(data(key))
  quit:key=""
  write data(key),!
}
```

## Step-by-Step Reasoning

Check the exact name and verify that the value is defined along that path. The correct loop exits before reading data(""). A missing value yields UNDEFINED, while SUBSCRIPT signals a subscript that is invalid in that context. Check the object reference before accessing customer.Email.

## Why the Distractor Is Plausible

Correct the data in the database when the code uses a wrong identifier, or always assign the same error category to any failed access.

## What to Take Away

Play the first education that fails and annotates by operating, value and context.

![Scheme of the three depths of T5.3; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

You set city="Rome" but read City. Am I the same variable?

<details>
<summary>Solution and Reasoning</summary>

No: variable names distinguish uppercases and lowercases.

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

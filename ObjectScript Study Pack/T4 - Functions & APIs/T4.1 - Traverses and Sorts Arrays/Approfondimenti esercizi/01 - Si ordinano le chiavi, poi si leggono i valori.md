# T4.1 · 01 — You order the keys, then you read the values

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q3](../quiz.md#question-3-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q8](../quiz.md#question-8-single) · [Q10](../quiz.md#question-10-single) · [Q13](../quiz.md#question-13-single) · [Q18](../quiz.md#question-18-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

arr(1)=A, arr(3)=B, arr(10)=C, arr(2)=D. The insert does not set the crossing order.

```objectscript
set key=""
for {
  set key=$ORDER(arr(key))
  quit:key=""
  write arr(key)
}
```

## Step-by-Step Reasoning

The canonical numerical keys are crossed 1,2,3,10. Reading the associated values you get ADBC. In the scenario with 1.10 numerical, that subscript is equivalent to 1.1, not to a version “one point ten”.

## Why the Distractor Is Plausible

Print AB CD because you remember the code order or compare numbers as arbitrary texts.

## What to Take Away

Build a key table→value and order it according to the rules of the container before calculating the output.

![Scheme of the three depths of T4.1; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Which keys precede 10: 2 and 3, or only 1?

<details>
<summary>Solution and Reasoning</summary>

Also 2 and 3: in the numerical order 1<2<3<10.

</details>

## References and Clarifications

- [$ORDER](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_forder)
- [$DATA](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fdata)
- [$GET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fget)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

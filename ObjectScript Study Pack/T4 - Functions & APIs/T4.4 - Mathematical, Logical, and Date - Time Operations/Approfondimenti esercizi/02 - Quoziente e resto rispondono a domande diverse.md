# T4.4 · 02 — Daily and rest answer different questions

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q4](../quiz.md#question-4-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

47 elements are distributed in groups of 8. The whole quotient and the rest are not interchangeable.

```objectscript
write 47 \ 8, !
write 47 # 8
```

## Step-by-Step Reasoning

The whole quotient is 5 and the rest is 7: five complete groups of eight and seven residual elements. For negative values, the operator’s convention: in example -7#3 is worth 2. A formula per page or bucket must declare even if it starts from zero or from one.

## Why the Distractor Is Plausible

Use the rest as page number or forget the border between zero-based index and human numbering.

## What to Take Away

Connect each operator to a concrete amount and check the cases on the exact edge of the group.

![Scheme of the three depths of T4.4; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

With 48 elements and groups of 8, how many complete groups and how many residues?

<details>
<summary>Solution and Reasoning</summary>

6 e 0.

</details>

## References and Clarifications

- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)
- [$HOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vhorolog)
- [$ZTIMESTAMP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vztimestamp)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

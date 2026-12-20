# T4.4 · 01 — The brackets make the calculation explicit

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q3](../quiz.md#question-3-single) · [Q11](../quiz.md#question-11-single) · [Q13](../quiz.md#question-13-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

10-2*3+1 is rated progressively in ObjectScript.

```objectscript
write 10 - 2 * 3 + 1, !
write 10 - (2 * 3) + 1
```

## Step-by-Step Reasoning

In the first row: 10-2=8, 8*3=24, 24+1=25. In the second the product is worth 6 and the result is 5. Automatically importing the arithmetic precedence of another language changes output.

## Why the Distractor Is Plausible

To implicitly give the usual precedence of multiplication and division.

## What to Take Away

Use brackets to express your intention, even when you know the assessment rule.

![Scheme of the three depths of T4.4; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

What are the values of `2+3*4` and `2+(3*4)`?

<details>
<summary>Solution and Reasoning</summary>

20 e 14.

</details>

## References and Clarifications

- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)
- [$HOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vhorolog)
- [$ZTIMESTAMP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vztimestamp)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T3.2 · 01 — The operator decides how to interpret the data

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q4](../quiz.md#question-4-single) · [Q11](../quiz.md#question-11-single) · [Q15](../quiz.md#question-15-single). This analysis explains the underlying concept and adds a variation.

## Scenario

"5 apples" and "3 oranges" are strings, but + requires a numerical conversion while _ concatena.

```objectscript
set x = "5 apples", y = "3 oranges"
write x + y, !
write x _ y
```

## Step-by-Step Reasoning

With + are used the numerical prefixes 5 and 3: result 8. With _ the texts remain entire: 5 apples3 oranges. "abc3.14" does not have a useful numerical prefix and in that context it is worth 0; the number is not searched in the middle of the string.

## Why the Distractor Is Plausible

Interpret + as a concatenation or think that any number contained in the text is extracted.

## What to Take Away

Permissive conversion is an evaluation rule, not an input validation.

![Scheme of the three depths of T3.2; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

How much is "10abc20"+5? And "abc20"+5?

<details>
<summary>Solution and Reasoning</summary>

15 and 5: counts the prefix, not the figure in the middle.

</details>

## References and Clarifications

- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)
- [Macro](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_macros)
- [SQL context variables](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_variables)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T3.2 · 02 — Macros belong to compilation

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q6](../quiz.md#question-6-single) · [Q12](../quiz.md#question-12-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

TaxRate is defined in the include and replaced in the code before execution.

```objectscript
Include MyApp.Constants

Class MyApp.Tax
{
ClassMethod GetTax(amount As %Numeric) As %Numeric
{
  return amount * $$$TaxRate
}
}
```

## Step-by-Step Reasoning

With #Define TaxRate 0.07 in the file includes, the compiled formula uses 0.07. The call with 100 returns 7. If the include text changes, the code already compiled does not automatically become a dynamic reading of that file.

## Why the Distractor Is Plausible

Look for a TaxRate runtime variable or put an included in the wrong point and believe that you have made the macro available to the whole class.

## What to Take Away

Distinguish compile time and execution time; macro errors diagnose in the first.

![Scheme of the three depths of T3.2; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Modify the macro to 0.08 but do not recompile the class. Can you assume that the next GetTax uses the new value?

<details>
<summary>Solution and Reasoning</summary>

No: the replacement took place in the previous compilation.

</details>

## References and Clarifications

- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)
- [Macro](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_macros)
- [SQL context variables](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_variables)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

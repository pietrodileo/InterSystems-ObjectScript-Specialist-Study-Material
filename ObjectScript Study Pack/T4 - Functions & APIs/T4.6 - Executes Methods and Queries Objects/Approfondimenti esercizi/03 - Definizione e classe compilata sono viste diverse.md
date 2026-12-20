# T4.6 · 03 — Definition and compiled class are different views

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q8](../quiz.md#question-8-single) · [Q9](../quiz.md#question-9-single) · [Q13](../quiz.md#question-13-single) · [Q14](../quiz.md#question-14-multiple). This analysis explains the underlying concept and adds a variation.

## Scenario

You want to generate a membership table and also include methods inherited from the compiled class.

## Step-by-Step Reasoning

The definition describes what is stated in the source; the compiled metadata describes the result after compilation and resolution of inheritance. Choose the view according to the question. For each property distinguishes the name ObjectScript, type, Required and name of the SQL column: they are not all the same string.

## Why the Distractor Is Plausible

Use the only source definition to declare that an inherited member does not exist or assume identity between property name and name SQL.

## What to Take Away

Ask if you are documenting the local statement or the actual contract completed.

![Scheme of the three depths of T4.6; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

A method is inherited and does not appear as a local statement. Does this prove that the instance cannot call it?

<details>
<summary>Solution and Reasoning</summary>

No: the compiled view and hierarchy can include it.

</details>

## References and Clarifications

- [Object APIs](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_objapi)
- [$METHOD](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fmethod)
- [$PROPERTY](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fproperty)
- [Riferimento classi e metadati](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

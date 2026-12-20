# T4.3 · 02 — Replace sequences and translating characters

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q7](../quiz.md#question-7-single) · [Q8](../quiz.md#question-8-single) · [Q18](../quiz.md#question-18-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

banana is transformed with $REPLACE and $TRANSLATE using the same characters, but the two functions have different units.

```objectscript
write $REPLACE("banana","an","X"), !
write $TRANSLATE("banana","an","XY")
```

## Step-by-Step Reasoning

$REPLACE recognizes the sequence an and replaces it with X: bXXa. $TRANSLATE map each to in X and each n in Y: bXYXYX. A word or sequence search is therefore not equivalent to a single character transformation table.

## Why the Distractor Is Plausible

Treat XY as a single replacement of an inside $TRANSLATE.

## What to Take Away

Ask yourself if the operation acts on substrings or independent characters.

![Scheme of the three depths of T4.3; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

With $TRANSLATE("banana","an","") what remains?

<details>
<summary>Solution and Reasoning</summary>

b: all a and all n.

</details>

## References and Clarifications

- [$PIECE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fpiece)
- [$EXTRACT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fextract)
- [$TRANSLATE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ftranslate)
- [$REPLACE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_freplace)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

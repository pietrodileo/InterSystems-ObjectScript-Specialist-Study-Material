# T4.2 · 01 — Omitted element, blank string and absent index

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q3](../quiz.md#question-3-single) · [Q11](../quiz.md#question-11-single) · [Q12](../quiz.md#question-12-multiple). This analysis explains the underlying concept and adds a variation.

## Scenario

x=$LISTBUILD("A","C") contains an omitted position. The narrow reading of the second position raises NULL VALUE.

```objectscript
set x=$LISTBUILD("A",,"C")
write $LISTGET(x,2,"N/A"), !
write $LISTGET(x,5,"N/A")
```

## Step-by-Step Reasoning

Both protected readings return N/A: an omitted position and one beyond the end share the fallback. An explicit element "" is instead a defined vacuum value and should not be equated to omission. The list must however be valid: the default does not sanction arbitrary bytes.

## Why the Distractor Is Plausible

Suppose that each position below $LISTLENGTH contains a readable value with $LIST, or that the fallback distinguishes itself all causes.

## What to Take Away

Choose the API according to the contract: mandatory reading or optional value with default.

![Scheme of the three depths of T4.2; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

x=$LB("A",""C"). $LISTGET(x,2,"N/A") returns N/A?

<details>
<summary>Solution and Reasoning</summary>

No: Returns the explicit blank string.

</details>

## References and Clarifications

- [$LISTGET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistget)
- [$LISTNEXT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistnext)
- [$LIST](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flist)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

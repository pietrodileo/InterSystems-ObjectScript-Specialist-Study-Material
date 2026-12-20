# T4.3 · 01 — Field position and character position

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q3](../quiz.md#question-3-single) · [Q4](../quiz.md#question-4-single) · [Q15](../quiz.md#question-15-single) · [Q17](../quiz.md#question-17-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

Smith^John^New York^NY has four fields. Changing the third does not require to calculate character offsets.

```objectscript
set rec="Smith^John^New York^NY"
set $PIECE(rec,"^",3)="Boston"
write rec
write $PIECE("A-B-C-D-E","-",2,4)
```

## Step-by-Step Reasoning

The record becomes Smith^John^Boston^NY. The inclusive range 2..4 returns B-C-D. $EXTRACT(9,16) selects eight characters. In a fixed-width format, spaces are part of the output.

## Why the Distractor Is Plausible

Apply the field index as if it were a character offset or mentally remove the spaces of the fixed record.

## What to Take Away

Before manipulating the text, define the position unit: field or character.

![Scheme of the three depths of T4.3; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

Quanti caratteri include l’intervallo 9..16?

<details>
<summary>Solution and Reasoning</summary>

Otto: 16-9+1.

</details>

## References and Clarifications

- [$PIECE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fpiece)
- [$EXTRACT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fextract)
- [$TRANSLATE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ftranslate)
- [$REPLACE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_freplace)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

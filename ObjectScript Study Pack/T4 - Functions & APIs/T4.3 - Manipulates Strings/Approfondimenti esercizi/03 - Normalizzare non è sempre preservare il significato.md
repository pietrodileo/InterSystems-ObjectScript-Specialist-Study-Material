# T4.3 · 03 — Normalizing is not always preserving the meaning

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q9](../quiz.md#question-9-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-single) · [Q12](../quiz.md#question-12-single) · [Q13](../quiz.md#question-13-single) · [Q14](../quiz.md#question-14-single) · [Q16](../quiz.md#question-16-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

Remove spaces at the edges and remove all spaces produces different results. Also coding HTML and converting into uppercase respond to distinct objectives.

## Step-by-Step Reasoning

For "  Hello World  ", trimming the ends preserves the internal space. Removing all spaces produces HelloWorld. Choose normalization rules that fit the data. A name, a code, and display text have different requirements. A HTML-encoded value may still need different handling for SQL, URL, or other contexts.

## Why the Distractor Is Plausible

Apply a universal destructive transformation or interpret encoding as authorization or parameterization.

## What to Take Away

Specifies the desired result with an example before choosing the operation.

![Scheme of the three depths of T4.3; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

For a full name, you want to delete the external spaces: "Ada Lovelace" must become "AdaLovelace"?

<details>
<summary>Solution and Reasoning</summary>

No: the internal space is significant and must be preserved.

</details>

## References and Clarifications

- [$PIECE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fpiece)
- [$EXTRACT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fextract)
- [$TRANSLATE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ftranslate)
- [$REPLACE](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_freplace)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

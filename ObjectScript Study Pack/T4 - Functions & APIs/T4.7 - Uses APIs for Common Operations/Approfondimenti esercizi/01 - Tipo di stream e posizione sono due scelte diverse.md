# T4.7 · 01 — Type of stream and location are two different choices

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q3](../quiz.md#question-3-single) · [Q4](../quiz.md#question-4-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q7](../quiz.md#question-7-multiple). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

Read a text file, store a PDF and copy a content require similar API but different representations.

```objectscript
do stream.Rewind()
while 'stream.AtEnd {
  set line=stream.ReadLine()
  write line,!
}
```

## Step-by-Step Reasoning

Character is by text, Binary by bytes that do not have to undergo textual conversions. Files and Global decide support, not the type of content. Rewind makes explicit the location. The copy must declare which source position it intends to use and control the available status.

## Why the Distractor Is Plausible

Use Character for a PDF or assume that each ReadLine starts from the first line.

## What to Take Away

Choose first content and support, then manage the cursor.

![Scheme of the three depths of T4.7; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

A PDF must be treated as a text because it is eventually a file?

<details>
<summary>Solution and Reasoning</summary>

No: Use a binary representation to preserve the bytes.

</details>

## References and Clarifications

- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)
- [Client HTTP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_http)
- [Electronic mail](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_email)
- [FTP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_ftp)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

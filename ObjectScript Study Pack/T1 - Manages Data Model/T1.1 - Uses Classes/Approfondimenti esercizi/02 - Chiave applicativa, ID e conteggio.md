# T1.1 · 02 — Application key, ID and counting

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q2](../quiz.md#question-2-single) · [Q5](../quiz.md#question-5-single) · [Q18](../quiz.md#question-18-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

MessageId="JTE810" is a unique application key. It is not automatically the internal ID of the record. In another example, the ID meter is worth 5 but only two lines are shown.

```objectscript
set sc = ##class(Sample.EmailMessage).MIIdxDelete("JTE810")
```

## Step-by-Step Reasoning

MIIdxDelete identifies the record by the unique index value. %DeleteId takes a ID. In the example, a counter of 5 means the next allocated value may be 6. The table can contain fewer than five rows, and iterating from 1 to the counter may encounter gaps.

## Why the Distractor Is Plausible

Pass a business key to a method that accepts the ID; interpret the maximum ID as COUNT(*).

## What to Take Away

Always ask yourself what identity the API requires: key, ID or reference in memory. They're not interchangeable.

![Scheme of the three depths of T1.1; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

ID 1, 2 and 8. How many lines are there? Can you assume that the ID 3 exists?

<details>
<summary>Solution and Reasoning</summary>

Three rows; no. ID is not a guaranteed range without holes.

</details>

## References and Clarifications

- [Class Storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage)
- [Persistent Objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)
- [Object APIs](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_objapi)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

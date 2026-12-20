# T1.4 · 03 — A stream reads from the current position

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q8](../quiz.md#question-8-single) · [Q9](../quiz.md#question-9-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-single) · [Q13](../quiz.md#question-13-single) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

More Writes produce a sequence of characters. To read from the beginning, the key point is to make rewinding explicit.

```objectscript
set s = ##class(%Stream.GlobalCharacter).%New()
do s.Write("ABC")
do s.Write("DEF")
do s.Rewind()
write s.Read(3)
write s.Read(3)
```

## Step-by-Step Reasoning

After Rewind, the first reading returns ABC and the second DEF. Size describes the overall size, not the remaining characters. AtEnd affects the location. A row also includes a termination convention other than a number of characters reading.

## Why the Distractor Is Plausible

Confuse size with slider, or expect each Read to start again.

## What to Take Away

Draw the cursor as part of the condition of the container, exactly as for an iterator.

![Scheme of the three depths of T1.4; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

After reading ABC, Rewind and then Read(2): what do you get?

<details>
<summary>Solution and Reasoning</summary>

AB: Rewind brings the reading back to the beginning.

</details>

## References and Clarifications

- [Dynamic JSON creation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_create)
- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

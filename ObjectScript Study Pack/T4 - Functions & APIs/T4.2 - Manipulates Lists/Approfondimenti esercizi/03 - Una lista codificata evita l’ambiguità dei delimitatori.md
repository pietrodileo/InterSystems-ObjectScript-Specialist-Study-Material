# T4.2 · 03 — An encoded list avoids the ambiguity of delimiters

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q2](../quiz.md#question-2-single) · [Q4](../quiz.md#question-4-single) · [Q5](../quiz.md#question-5-single) · [Q7](../quiz.md#question-7-single) · [Q9](../quiz.md#question-9-single) · [Q10](../quiz.md#question-10-single) · [Q13](../quiz.md#question-13-single) · [Q14](../quiz.md#question-14-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

The value of an element may contain the character that a delimited string uses as a separator.

```objectscript
set x=$LISTBUILD("A|B","C")
write $LISTLENGTH(x), !
write $LISTGET(x,1)
```

## Step-by-Step Reasoning

The list has two elements and the first is A|B. If you use | as the delimiter without escaping the values, A|B|C cannot uniquely represent the two original elements. The $LIST functions use 1-based positions. The range 2..4 contains three elements.

## Why the Distractor Is Plausible

Think that converting to delimited text and reverting is always reversible or using JSON zero-based indices.

## What to Take Away

The format of the container is part of the meaning of the data: not to choose only the most readable one to the eye.

![Scheme of the three depths of T4.2; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

A|B and C become A|B|C. How many fields do you see a naive parser to delimiter |?

<details>
<summary>Solution and Reasoning</summary>

Three, losing the original structure to two elements.

</details>

## References and Clarifications

- [$LISTGET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistget)
- [$LISTNEXT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistnext)
- [$LIST](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flist)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

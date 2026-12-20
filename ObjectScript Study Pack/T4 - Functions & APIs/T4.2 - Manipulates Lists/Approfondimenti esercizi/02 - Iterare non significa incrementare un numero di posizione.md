# T4.2 · 02 — Iterare does not mean increasing a position number

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q6](../quiz.md#question-6-single) · [Q8](../quiz.md#question-8-single) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

For a sequential scan $LISTNEXT updates an internal pointer passed by reference.

```objectscript
set ptr=0
while $LISTNEXT(items,ptr,value) {
  if $DATA(value)#2 { write value,! }
  else { write "elemento omesso",! }
}
```

## Step-by-Step Reasoning

ptr is to be initialized to zero and left to function. The return value indicates whether an element has been encountered; it does not guarantee that the element has a defined value. Value control keeps the cycle correct even with omissions. The code assumes items as a valid list.

## Why the Distractor Is Plausible

Do ptr=ptr+1 or print value without managing the omitted elements.

## What to Take Away

A format slider is different from the element’s logical index.

![Scheme of the three depths of T4.2; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

You also want to number the items you visit. Do you have to use ptr as a counter?

<details>
<summary>Solution and Reasoning</summary>

No: Keep a separate counter, increased at each visit.

</details>

## References and Clarifications

- [$LISTGET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistget)
- [$LISTNEXT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistnext)
- [$LIST](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flist)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T5.3 · 03 — An optional value requires an explicit policy

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q7](../quiz.md#question-7-multiple) · [Q9](../quiz.md#question-9-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-multiple) · [Q12](../quiz.md#question-12-single) · [Q15](../quiz.md#question-15-multiple). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

The list 10,20, omitted,40 fails to the third close reading. Using a default can avoid error, but changes the meaning of calculation.

```objectscript
set x=$LISTBUILD(10,20,,40)
set item=$LISTGET(x,3,0)
```

## Step-by-Step Reasoning

$LISTGET here returns zero, but decides that a missing data is a rule of the problem. You can refuse the record or exclude it from the media with a separate count. Similarly, a global access error requires distinguishing permissions, destination and database modes: it is not resolved by changing the default of reading.

## Why the Distractor Is Plausible

Hide any problem with $GET/$LISTGET or grant extended privileges without identifying resource and route.

## What to Take Away

A fallback is correct when the domain authorizes it; otherwise it makes a data quality error silent.

![Scheme of the three depths of T5.3; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

For the average of 10,20, omitted,40, ignore the missing and replace it with zero give the same answer?

<details>
<summary>Solution and Reasoning</summary>

No: 70/3 versus 70/4. You have to choose and document politics.

</details>

## References and Clarifications

- [Diagnosis of errors](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzerror)
- [$GET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fget)
- [$LISTGET](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_flistget)
- [FOR](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cfor)
- [Namespace e database, incluso read-only](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro)
- [Definition and call of methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_methods)
- [System Limits](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_appx_limits)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

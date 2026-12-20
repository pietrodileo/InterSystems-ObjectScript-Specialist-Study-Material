# T4.4 · 03 — Civil date, time and duration have different representations

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q7](../quiz.md#question-7-single) · [Q8](../quiz.md#question-8-single) · [Q9](../quiz.md#question-9-multiple) · [Q10](../quiz.md#question-10-single) · [Q12](../quiz.md#question-12-single) · [Q14](../quiz.md#question-14-multiple) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it does not reproduce only the response of the quiz.

## Scenario

$HOROLOG represents day, second. $ZTIMESTAMP describes date/time UTC with fractions; $ZHOROLOG is a second counter from startup.

```objectscript
set h=$HOROLOG
set day=$PIECE(h,",",1)
set seconds=$PIECE(h,",",2)
```

## Step-by-Step Reasoning

The h components are not a single numeral duration. To add days to a single date work on the day component; to maintain a timestamp also recomposes the time. At midnight pass the seconds will clear and the day increases. The UTC/local choice must be made explicit.

## Why the Distractor Is Plausible

Subtract two day strings,seconds and call the result “second traverses”.

## What to Take Away

Choose the representation from the operation: calendar, instant or interval.

![Scheme of the three depths of T4.4; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

23:59:50 plus 20 seconds: just hold the same day and write 00:00:10?

<details>
<summary>Solution and Reasoning</summary>

No, you need to increase the day.

</details>

## References and Clarifications

- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)
- [$HOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vhorolog)
- [$ZTIMESTAMP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vztimestamp)
- [$ZHOROLOG](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vzhorolog)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

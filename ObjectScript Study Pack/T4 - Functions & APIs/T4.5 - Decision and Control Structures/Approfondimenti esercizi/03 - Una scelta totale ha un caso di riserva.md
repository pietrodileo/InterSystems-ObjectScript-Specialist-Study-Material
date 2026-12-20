# T4.5 · 03 — A total choice has a reserve case

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q4](../quiz.md#question-4-single) · [Q12](../quiz.md#question-12-single) · [Q13](../quiz.md#question-13-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

Two post-condition SET manage x>5 and x<5. With x=5 none of the two assigns result.

```objectscript
set result="equal"
set:x>5 result="big"
set:x<5 result="small"
```

## Step-by-Step Reasoning

The explicit initialization defines the outcome of the x=5 border. Similarly, a $SELECT that does not find true conditions generates an error: a final 1:default branch makes total choice when the domain requires a fallback.

## Why the Distractor Is Plausible

Examine only the case 10 of the quiz and not the threshold, or let a previous result value mask the missing branch.

## What to Take Away

For each selection try a value below, one on the threshold and one above.

![T4.5 wallpaper diagram; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

x is worth exactly 5. In the fragment what is result?

<details>
<summary>Solution and Reasoning</summary>

EQ. Without initialization it may remain a previous or undefined value.

</details>

## References and Clarifications

- [RETURN](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_creturn)
- [QUIT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cquit)
- [$SELECT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fselect)
- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

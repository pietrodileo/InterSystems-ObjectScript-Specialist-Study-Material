# T4.5 · 02 — Jump, get out of the cycle and go back to the caller

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q8](../quiz.md#question-8-multiple) · [Q9](../quiz.md#question-9-single) · [Q15](../quiz.md#question-15-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

The quiz uses CONTINUE to skip the peers and RETURN to finish a method just finds the result.

```objectscript
set count=0
for i=1:1:10 {
  continue:i#2=0
  set count=count+1
}
write count
```

## Step-by-Step Reasoning

Even values skip the rest of the iteration. Odd values increment count, which reaches 5. An argumentless QUIT exits the loop in the appropriate context. RETURN exits the method with the result. To return the index from the method, avoid writing QUIT i inside the FOR.

## Why the Distractor Is Plausible

Use CONTINUE as if it completes the cycle or use QUIT with value instead of RETURN.

## What to Take Away

Note the target of each jump: iteration, cycle or method.

![Scheme of the three depths of T4.5; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

In one method you find the target to position 2 and you want to return 2 immediately. What command does the return express?

<details>
<summary>Solution and Reasoning</summary>

RETURN 2 in method.

</details>

## References and Clarifications

- [RETURN](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_creturn)
- [QUIT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cquit)
- [$SELECT](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fselect)
- [Operatori](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_operators)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

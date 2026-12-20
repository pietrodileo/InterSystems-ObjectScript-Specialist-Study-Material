# T1.4 · 02 — JSON arrays start from scratch and are shared by reference

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q2](../quiz.md#question-2-single) · [Q5](../quiz.md#question-5-single) · [Q6](../quiz.md#question-6-single) · [Q12](../quiz.md#question-12-single) · [Q14](../quiz.md#question-14-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

obj.values is [10,20,30]. Assign it to arr does not clone the array. %Set(1,99) modifies the second element.

```objectscript
set obj = {"values":[10,20,30]}
set arr = obj.values
do arr.%Set(1,99)
write obj.%ToJSON()
```

## Step-by-Step Reasoning

The indices are 0, 1, and 2. arr and obj.values refer to the same structure. After the write, both show [10,99,30]. The JSON serialization describes the current state.

## Why the Distractor Is Plausible

Use the one-based numbering of $LIST lists for a %DynamicArray or presume a deep copy.

## What to Take Away

Type of container and semantics of the reference determine the effect of mutation.

![Scheme of the three depths of T1.4; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

With [10,20,30], what element changes with %Set(0,7)?

<details>
<summary>Solution and Reasoning</summary>

The first; the result is [7,20,30].

</details>

## References and Clarifications

- [Dynamic JSON creation](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_create)
- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

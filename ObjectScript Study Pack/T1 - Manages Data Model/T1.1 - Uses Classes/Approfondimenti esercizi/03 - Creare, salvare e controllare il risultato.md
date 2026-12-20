# T1.1 · 03 — Create, save and control the result

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q3](../quiz.md#question-3-single) · [Q6](../quiz.md#question-6-single) · [Q9](../quiz.md#question-9-single) · [Q12](../quiz.md#question-12-single) · [Q14](../quiz.md#question-14-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

The API alternating quiz that return an object and API that return %Status. They are two different result channels.

```objectscript
set obj = ##class(Clinic.Patient).%New("John Smith")
if $ISOBJECT(obj) {
  set sc = obj.%Save()
  do $SYSTEM.Status.DisplayError(sc)
}
```

## Step-by-Step Reasoning

%New creates the instance and recalls %OnNew with arguments; it returns a reference if the construction succeeds. %Save validates and saves a persistent object, returning %Status. A ID available after the save does not replace status control. %OpenId also uses output status when it is necessary to distinguish a load failure.

## Why the Distractor Is Plausible

Check %New as if it were %Status, call ownership on ", or call %Save on a class that only extends %RegisteredObject.

## What to Take Away

Separate existence of the object, outcome of the transaction and border of the transaction.

![Scheme of the three depths of T1.1; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

An object was created with %New but was not saved. Does it already have a persistent line for the only fact that it exists?

<details>
<summary>Solution and Reasoning</summary>

No. The construction in memory and persistent writing are separate operations.

</details>

## References and Clarifications

- [Class Storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage)
- [Persistent Objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)
- [Object APIs](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_objapi)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

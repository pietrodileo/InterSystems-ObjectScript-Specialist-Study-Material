# T1.1 · 01 — From the index name to the real global

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-single) · [Q16](../quiz.md#question-16-multiple). This analysis explains the underlying concept and adds a variation.

## Scenario

BME is the bitmap extent index. Its location is declared in storage: an intuitive name does not replace that map.

```xml
<Index name="BME">
  <Location>^EW3K.DuIo.3</Location>
</Index>
```

## Step-by-Step Reasoning

Find BME in the class, locate the same name in the storage definition, and read its Location. Then resolve the global mapping from namespace to database. In this example the answer is ^EW3K.DuIo.3 regardless of the suffix used in other sample classes.

## Why the Distractor Is Plausible

Choose ^Sample.PatientI because it ends with I, or confuse DefaultData with a database. DefaultData names a data definition.

## What to Take Away

The logical model, the global and the database are three distinct levels. A physical diagnosis requires all three.

![Scheme of the three depths of T1.1; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

If SKUIdx has Location ^A1B2.C3D4.3 but IndexLocation ends with .I, where are you looking for SKUIdx?

<details>
<summary>Solution and Reasoning</summary>

In the specific location ^A1B2.C3D4.3; the generic value does not override the explicit mapping.

</details>

## References and Clarifications

- [Class Storage](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storage)
- [Persistent Objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj)
- [Object APIs](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_objapi)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

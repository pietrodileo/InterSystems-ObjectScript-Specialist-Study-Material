# T2.3 · 01 — Authorizing an operation requires a resource

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q1](../quiz.md#question-1-single) · [Q2](../quiz.md#question-2-single) · [Q3](../quiz.md#question-3-single) · [Q4](../quiz.md#question-4-single) · [Q8](../quiz.md#question-8-single) · [Q9](../quiz.md#question-9-multiple). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

AppAdmin sought as a substrand also corresponds to SuperAppAdmin. Control does not prove the exact membership of the role or privilege required.

```objectscript
ClassMethod Manage() As %Status [ Requires = "%App_Manage:RW" ]
{
  ; Method body protected by the resource permission
  return $$$OK
}
```

## Step-by-Step Reasoning

Requires expresses the resource requirement and is checked before the body. A programmatic control of permissions allows instead to decide how to represent the failure. If you are looking for a role, use an exact comparison of the elements and not a search for substring.

## Why the Distractor Is Plausible

Equire the name of a role to the actual permission, or ignore the difference between exception and status returned.

## What to Take Away

First define the capacity required by the operation; then choose the point and the way to deny it.

![Scheme of the three depths of T2.3; this file corresponds to panel 1](schema-esercizi.png)

*Read panel 1; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

“SuperAppAdmin” contains “AppAdmin”: is it a valid test of the AppAdmin role?

<details>
<summary>Solution and Reasoning</summary>

No, it's just a partial textual correspondence.

</details>

## References and Clarifications

- [SQL Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privileges)
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)
- [Requires](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ_method_requires)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

# T2.3 · 03 — SQL privilege and execution context

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q7](../quiz.md#question-7-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-multiple) · [Q12](../quiz.md#question-12-single) · [Q13](../quiz.md#question-13-single). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

The user has SELECT but not UPDATE. The quiz offers a UPDATE Embedded SQL: SQL privileges are not automatically verified on this path.

## Step-by-Step Reasoning

The application is responsible for checking privileges in Embedded SQL. The absence of automatic SQL checking leaves other system permissions in effect. Ordinary Dynamic SQL enforces SQL privileges. A partial REVOKE from ALL does not establish that SELECT is the only privilege left.

## Why the Distractor Is Plausible

Generalize “the user does not have UPDATE” to each execution path or believe that ALL minus three privileges always equals read-only.

## What to Take Away

Authorization also depends on the path; check actual privileges and the point where they are applied.

![Scheme of the three depths of T2.3; this file corresponds to panel 3](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

Does a host variable :status make a UPDATE Embedded SQL immune to any authorization problem?

<details>
<summary>Solution and Reasoning</summary>

No: binding values and control of privileges solve separate problems.

</details>

## References and Clarifications

- [SQL Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privileges)
- [Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql)
- [Requires](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROBJ_method_requires)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

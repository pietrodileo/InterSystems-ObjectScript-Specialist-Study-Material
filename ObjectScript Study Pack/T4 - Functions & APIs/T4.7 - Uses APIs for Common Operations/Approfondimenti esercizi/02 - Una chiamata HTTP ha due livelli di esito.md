# T4.7 · 02 — A HTTP call has two success levels

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q8](../quiz.md#question-8-single) · [Q9](../quiz.md#question-9-single) · [Q10](../quiz.md#question-10-single) · [Q11](../quiz.md#question-11-multiple) · [Q15](../quiz.md#question-15-multiple). The study reworks the concept and adds a variant; it not only reproduces the response of the quiz.

## Scenario

The client sends a request; the server can respond 404 even if the communication has happened correctly.

## Step-by-Step Reasoning

Check the client operation status first. If there is a response, check its HTTP status and body. Read the JSON body from the response stream before deserializing it. Server, port, TLS, Content-Type, and credentials are separate settings.

## Why the Distractor Is Plausible

Interpret the presence of the body as an application success or confuse a IRIS status with the HTTP code.

## What to Take Away

Transport, protocol and content have different error contracts.

![Scheme of the three depths of T4.7; this file corresponds to panel 2](schema-esercizi.png)

*Read panel 2; the other two link the case to the other details of the chapter.*

## Variation: Try It Before Reading the Solution

The connection manages but the server returns 500. Has the application been successful?

<details>
<summary>Solution and Reasoning</summary>

No: the transport path has succeeded, but the HTTP response signals a server error.

</details>

## References and Clarifications

- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)
- [Client HTTP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_http)
- [Electronic mail](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_email)
- [FTP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_ftp)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

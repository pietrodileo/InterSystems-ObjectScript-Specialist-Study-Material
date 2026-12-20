# T4.7 · 03 — Message and sending channel have distinct roles

[Exercise Insights Index](README.md) · [Original Quiz](../quiz.md) · [Study](../study.md)

**Source Exercises:** [Q12](../quiz.md#question-12-single) · [Q13](../quiz.md#question-13-single) · [Q14](../quiz.md#question-14-single). The study reworks the concept and adds a variant; it does not only reproduce the response of the quiz.

## Scenario

For the email an object represents recipients and content; another handles the SMTP communication.

## Step-by-Step Reasoning

%Net.MailMessage contains the message data; %Net.SMTP manages sending via server. Constructing the message does not show that it was delivered to the server, and acceptance SMTP does not test the recipient’s reading. FTP uses another API and another protocol, with its own configuration and responses.

## Why the Distractor Is Plausible

Exchange the construction of the payload with the final delivery or use a API because the name looks similar.

## What to Take Away

Draw an arrow for each passing of responsibility and identifies the verifiable result of each.

![Scheme of the three depths of T4.7; this file corresponds to the 3 panel](schema-esercizi.png)

*Read panel 3; the other two link the case to the other chapter details.*

## Variation: Try It Before Reading the Solution

Have you created MailMessage with To, Subject and Body. Has the email already been sent?

<details>
<summary>Solution and Reasoning</summary>

No: va passato al canale SMTP configurato e occorre controllare l’esito dell’invio.

</details>

## References and Clarifications

- [Stream Properties](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream)
- [Client HTTP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_http)
- [Electronic mail](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_email)
- [FTP](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GNET_ftp)

[Chapter-Specific Notes](README.md#clarifications-on-the-quiz) · [Review Methodology and Limitations](../../../approfondimenti-esercizi.md#methodology-and-limitations)

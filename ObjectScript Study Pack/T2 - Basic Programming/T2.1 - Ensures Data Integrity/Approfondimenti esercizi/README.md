# T2.1 — Further Insights from the Exercises

## In-Depth Analysis of All 18 Questions

[Open the Question-by-Question Analysis](<Domanda per domanda/README.md>) · [Diagrams and Panel Explanations](tavole-esercizi.md)

Each question now has a specific comment, a further concept and a variant with solution.The following three cases are additional thematic paths.The images are in English.


[Study](../study.md) · [Quiz](../quiz.md) · [All Exercise Insights](../../../approfondimenti-esercizi.md)

Three cross paths, to be added to the individual cards, to understand the mechanism behind the answers: scenario, reasoning, distractor, reusable rule and variant with solution. Q references refer to the downloaded quiz; the numbering is local to the chapter.

![T2.1 — three diagrams applied to the exercises](schema-esercizi.png)

![Further exercise insights](schema-esercizi-extra.png)

[Read examples and explanations of panels](tavole-esercizi.md).

## Suggested Learning Path

1. [A nested transaction is traced to levels](<01 - Una transazione annidata si traccia per livelli.md>) — Q1, Q2, Q3, Q14, Q15, Q18
2. [LOCK is a protocol between participants](<02 - LOCK è un protocollo tra partecipanti.md>) — Q4, Q5, Q6, Q7, Q10, Q11, Q16
3. [The more the sign changes the lock set](<03 - Il segno più cambia l’insieme dei lock.md>) — Q12, Q13

[Index of all 18 questions of the chapter](mappa-domande.md). The paths are thematic; each question also has an individual tab in the dedicated subfolder.

## Clarifications on the Quiz

Q8: the escalation threshold is configurable and a large lock is not equivalent to blocking any type of reading. In the cases considered the rollback relates to transactional updates: it does not automatically restore local or normal variables LOCK; $INCREMENT/$SEQUENCE have specific rules.

These clarifications apply to new insights. These clarifications apply to the study commentary. The original answers are available for comparison.

## Documentation

- [TROLLBACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback)
- [LOCK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock)
- [Transactions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp)

Snippets are didactic fragments: when using sample or macro classes, they assume their definitions and include. They do not constitute complete implementations or have been performed in IRIS.

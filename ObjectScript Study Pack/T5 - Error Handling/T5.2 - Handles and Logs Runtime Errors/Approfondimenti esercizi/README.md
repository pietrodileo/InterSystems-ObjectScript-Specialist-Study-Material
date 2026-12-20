# T5.2 — Further Insights from the Exercises

## In-Depth Analysis of All 18 Questions

[Open the Question-by-Question Analysis](<Domanda per domanda/README.md>) · [Diagrams and Panel Explanations](tavole-esercizi.md)

Each question now has a specific comment, a further concept and a variant with solution.The following three cases are additional thematic paths.The images are in English.


[Study](../study.md) · [Quiz](../quiz.md) · [All Exercise Insights](../../../approfondimenti-esercizi.md)

Three cross paths, to be added to the individual cards, to understand the mechanism behind the answers: scenario, reasoning, distractor, reusable rule and variant with solution. Q references refer to the downloaded quiz; the numbering is local to the chapter.

![T5.2 — three diagrams applied to the exercises](schema-esercizi.png)

![Further exercise insights](schema-esercizi-extra.png)

[Read examples and explanations of panels](tavole-esercizi.md).

## Suggested Learning Path

1. [An error status does not jump alone in the CATCH](<01 - Uno status di errore non salta da solo nel CATCH.md>) — Q2, Q4, Q6, Q7, Q9, Q11, Q16
2. [Keep context without swallowing error](<02 - Conservare contesto senza inghiottire l’errore.md>) — Q1, Q5, Q8, Q10, Q12, Q13, Q17, Q18
3. [A composite error requires a structured representation](<03 - Un errore composto richiede una rappresentazione strutturata.md>) — Q3, Q14, Q15

[Index of all 18 questions of the chapter](mappa-domande.md). The paths are thematic; each question also has an individual tab in the dedicated subfolder.

## Clarifications on the Quiz

Q17 is imprecise. $STACK returns the current depth. $STACK(-1) refers to the highest level that has information, including error information. Logging the stack in CATCH cannot guarantee reconstruction of every frame already unwound.

These clarifications apply to new insights. These clarifications apply to the study commentary. The original answers are available for comparison.

## Documentation

- [%Status](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_status)
- [$STACK](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fstack)
- [TRY/CATCH](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrycatch)

Snippets are didactic fragments: when using sample or macro classes, they assume their definitions and include. They do not constitute complete implementations or have been performed in IRIS.

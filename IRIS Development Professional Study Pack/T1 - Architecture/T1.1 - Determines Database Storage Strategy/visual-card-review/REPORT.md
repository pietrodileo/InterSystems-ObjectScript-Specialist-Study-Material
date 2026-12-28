# T1.1 — Illustrated visual study cards

Completato il passaggio sulle schede illustrate. **7 nuove + 1 riutilizzata = 8 schede distinte**, senza superare il limite. Le **16 figure tecniche precedenti** restano una raccolta separata; tutte le 20 immagini preesistenti, comprese le tre guide storiche inattive, hanno hash invariati.

## Inventario, collocazione e copertura

| ID | File | Obiettivi | Collocazione | Stato |
| --- | --- | --- | --- | --- |
| 1 | [worked-card-namespaces-mappings.png](../worked-card-namespaces-mappings.png) | 1, 3 | Full explanation 1 | Nuova, verificata |
| 2 | [worked-card-database-storage.png](../worked-card-database-storage.png) | 1, 2, 6, 7 | Full explanation 2 | Nuova, verificata |
| 3 | [worked-card-ecp-sharding.png](../worked-card-ecp-sharding.png) | 2, 5, 9 | Full explanation 5 | Nuova, verificata |
| 4 | [worked-card-mirroring-recovery.png](../worked-card-mirroring-recovery.png) | 4, 6, 7 | Full explanation 4 | Nuova, verificata |
| 5 | [worked-card-analytics-interop.png](../worked-card-analytics-interop.png) | 8, 9 | Full explanation 9 | Nuova, verificata |
| 6 | [worked-card-storage-cheatsheet.png](../worked-card-storage-cheatsheet.png) | 1, 2, 3, 6, 7, 10 | Riepiloghi / Chapter Diagrams | Nuova, verificata |
| 7 | [worked-card-scale-availability-cheatsheet.png](../worked-card-scale-availability-cheatsheet.png) | 2, 4, 5, 6, 8, 9 | Riepiloghi / Chapter Diagrams | Nuova, verificata |
| 8 | [worked-card-complete-cheatsheet.png](../worked-card-complete-cheatsheet.png) | Recap dei concetti 1, 3, 4, 5, 8, 9; completato dalle schede 6–7 | Glossary & Cheat Sheet / Gallery | Riusata con byte identici |

[Matrice completa dei dieci obiettivi](COVERAGE.md). Upgrade, sicurezza e REST sono espliciti nella scheda 6, senza introdurre nuovi obiettivi. Il recap storico non viene presentato come autosufficiente per tutti e dieci: è la raccolta complessiva a garantire la copertura.

Cinque schede sono dentro le Full Explanations, due riepiloghi prima del Chapter summary, una nel Glossary esistente. Ogni scheda compare una sola volta nella sorgente Study. Gallery: 23 figure Theory (7 schede + 16 diagrammi), 1 scheda Glossary. Il numero 24 rappresenta le immagini complessive, non 24 schede illustrate. Le tre vecchie guide illustrate visual-guide-01/02/03 restano su disco come storia, fuori dalla raccolta attiva.

## Produzione e identità visiva

Riferimento effettivamente utilizzato in ogni generazione: visual-guide-glossary-01.png del capitolo, coerente con la specifica allegata. Tutte le schede: **1536 × 1024, 3:2**, quattro pannelli, carta quadrettata chiara, capsule navy, marker turchesi, definizioni ciano/lavanda/menta e avvertenze gialle. Illustrazioni tecniche, confronti, esempi e limiti sono integrati nella stessa composizione.

Produzione con il tool integrato **imagegen**, seguita dal flusso ibrido richiesto per correggere formule, etichette e relazioni sensibili. Controllate singolarmente a risoluzione nativa e confrontate con il riferimento; [contact sheet completa](contact-sheet.png), [anteprima](contact-sheet-preview.png). Le varianti scartate non sono registrate né consegnate come schede aggiuntive.

Sorgenti e prompt: [cards.json](../visual-card-sources/cards.json), [production.json](../visual-card-sources/production.json), SVG compositi con livello di correzione modificabile, [patches](../visual-card-sources/hybrid-patches.json) e [template](../visual-card-sources/template.svg). [Standard riutilizzabile](../../../../VISUAL-STUDY-CARD-STYLE-GUIDE.md).

Correzioni verificate: collegamenti APP/REPORT direttamente a LOOKUP; mapping numerici semiaperti su DemoFacility; divisione per 0,75 nel budget; ritorno dei risultati dagli shard al coordinatore o al merge; default globals→DATA e routines→CODE; arbiter separato dai flussi dati; trasferimento asincrono distinto dal failover; terminologia ingest/deliver e distinzione BI/ML/productions.

La scheda 8 usa un alias attivo worked-card-complete-cheatsheet.png, identico byte per byte a visual-guide-glossary-01.png. La convenzione worked-* fa conservare il PNG originale al renderer PDF, evitando la sua compressione JPEG predefinita. Il file storico resta invariato; è sempre **una** scheda distinta. Nessuna modifica al motore PDF.

## Accuratezza e fonti

[17 pagine ufficiali InterSystems](SOURCES.md) aperte nuovamente e collegate alle schede, oltre alla pagina ufficiale della certificazione. Le affermazioni sono confrontate con i passaggi pertinenti e con la teoria già verificata. irislatest mostra edizioni 2026.2/2026.3; non sono introdotti limiti numerici di prodotto o procedure operative dipendenti dalla versione. I calcoli sono esempi dichiarati, non default IRIS.

## Verifiche

- **100 test applicativi passati**, zero errori e zero skip, sia nella copia aggiornata da origin/main sia nella cartella principale dopo l’integrazione. La ricostruzione delle sette schede dai sorgenti SVG produce gli stessi hash approvati; l’ottava resta identica alla sorgente. Il test esistente del recap riconosce il nuovo alias T1.1 e verifica anche la perfetta uguaglianza dei byte col file storico.
- Controllo dedicato: **8/8 schede**, dieci obiettivi coperti, 24 immagini distinte referenziate, 20 immagini precedenti invariate.
- Eliminando le sole inserzioni delle schede e ripristinando il nome del recap, la sorgente Study coincide byte per byte con la versione iniziale: teoria, Key Points, esempi, codice, glossary e diagrammi preservati.
- Chrome reale: 320, 390, 768, 1440 e 1920 px, light/dark; nessun overflow, immagine mancante, titolo tagliato, risposta HTTP locale errata o errore JavaScript. Proporzioni 3:2 e filtro colore none.
- Viewer mobile aperto sulla nuova scheda; controllo dello zoom con incremento effettivo delle dimensioni.
- PDF Study e Full chapter generati dal worker esistente. Full chapter: **57 pagine**, 22.23 MiB; Study: 19.88 MiB. Full chapter contiene tutte le otto schede, oltre ai diagrammi; nessun renderer alternativo.
- [Risultati browser](browser-validation.json), [controlli di raccolta](collection-validation.json), [controlli PDF](pdf-validation.json).

Il PDF completo è stato renderizzato pagina per pagina. L'ispezione del PDF verifica gli stessi pixel sorgente per tutte le otto schede, una sola collocazione per scheda, limiti di pagina e proporzioni delle immagini. Contact sheet PDF e pagine contenenti le schede sono conservate qui accanto per la revisione visiva.

## Limiti dichiarati

- Il formato finale è nativo 1536 × 1024, non 3072 × 2048. Rispetta il minimo; non è stato presentato un ingrandimento come dettaglio aggiuntivo.
- Su telefono occorre il viewer con zoom per leggere i testi minuti. Nessuna inversione automatica in dark mode.
- I compositi SVG includono l'illustrazione raster: le correzioni sono vettoriali modificabili e il copy è strutturato, ma non ogni glifo o disegno è un oggetto vettoriale autonomo. La tipografia generata riprende il riferimento; non è identificata come lo stesso font esatto.
- Nessuna istanza IRIS è stata usata per eseguire mapping, failover, upgrade o modelli. Questa revisione verifica contenuti e rappresentazioni, senza dichiarare test live di una topologia.
- L'esportazione preserva i PNG nativi e aumenta la dimensione dei PDF. I byte effettivi sono registrati nel report browser.

## Scope

Intervento limitato a T1.1, documentazione riutilizzabile e strumenti di validazione. Nessuna modifica di produzione a tutor/, header, sidebar, navigazione, profilo, home, temi, Gallery, viewer, quiz o progressi. Nessun altro capitolo o contenuto ObjectScript modificato da questo intervento. Il lavoro locale indipendente nella cartella principale è preservato. T1.2 non avviato.

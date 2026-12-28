# T1.1 — Rapporto di implementazione

Data: 28 dicembre 2026. Intervento locale completato su **IRIS Development Professional — T1.1 Determines Database Storage Strategy**. Nessuna estensione a T1.2 e nessuna pubblicazione effettuata.

## Risultato editoriale

Tutti i dieci obiettivi mantengono titoli, ordine e numerazione. La verifica della [KSA ufficiale](https://www.intersystems.com/certifications/intersystems-iris-development-professional/) conferma dieci abilità T1.1 e base d'esame IRIS v2024.1+. Lo standard è documentato in [STUDY-CONTENT-STANDARD.md](../../../../STUDY-CONTENT-STANDARD.md).

| Aspetto | Prima | Dopo |
| --- | --- | --- |
| Obiettivi | 10 | Gli stessi 10, tutti coperti |
| Key Points separati | Assenti nel pilot integrato | 50 punti, 5 per obiettivo, con termini in grassetto |
| Full explanation | Testo integrato senza disclosure standard | Detailed Notes nel componente Full explanation esistente, sottosezioni descrittive |
| Esempi | 10 worked example validi | Tutti conservati e approfonditi, più APP/REPORT/LOOKUP e ulteriori scenari numerici/operativi |
| Figure di teoria | 3 overview raccolte in fondo | 3 overview nuove e 13 figure inline (6 concettuali, 7 worked) |
| Glossario | Testo e card esistenti | Identici byte per byte |
| Confronti | Tabelle già utili ma alcuni passaggi densi | 12 tabelle nel rendering, confronto dei meccanismi e criteri di scelta espliciti |
| Codice | Snippet con alcune precondizioni distribuite | Contesto, configurazione, privilegi, risultato atteso, effetti e cleanup chiariti |
| Fonti | Collegamenti esistenti, incluse chiavi non accessibili | 31 pagine ufficiali verificate, 5 chiavi sostituite con destinazioni ufficiali reperite |

Il testo passa da circa 7.200 a circa 10.700 parole. La misura descrive l'ampliamento, non è il criterio di accettazione: contano copertura, correttezza, scenari e leggibilità.

## Contenuto conservato, riorganizzato ed espanso

**Conservato:** spiegazioni tecniche valide del pilot, tutti i dieci titoli dei worked example usati dalla metadata di copertura, argomenti e rimandi a lezioni successive, riepilogo di capitolo, archivi fonte e loro attribuzioni, glossario completo. I tre vecchi overview PNG restano fisicamente presenti e invariati, ma non sono più le figure attive della teoria.

**Riorganizzato:** ogni obiettivo usa Key Points, Detailed Notes e Documentation References. Le sottosezioni scendono a livello 4, coerentemente con il parser. Liste e grassetti evidenziano definizioni, relazioni e vincoli. Non sono stati aggiunti un renderer né componenti UI.

**Espanso:** risoluzione di global/routine/package e dipendenze dello storage delle classi; differenza fra confini logici e fisici; capacità e throughput; migrazione/cutover; RPO/RTO e dipendenze del servizio; ECP e sharding; memoria privata e cache condivise; criteri di accettazione degli upgrade; protezione di artefatti e chiavi; backlog e drenaggio delle produzioni; freschezza BI; identità del chiamante e autorizzazione del record REST.

**Correzioni tecniche:** il payload di 30 milioni di messaggi da 4 KiB è 114,4 GiB, non 123 GiB. La distinzione fra Read/Write del database e permessi di altre risorse è più precisa. È esplicitato che il mirror non sincronizza utenti, ruoli, namespace e mapping. iKnow è qualificato per release/deployment supportati. Le cinque chiavi documentali non accessibili sono registrate con i sostituti in SOURCES.md; non si afferma che siano necessariamente guaste in ogni edizione del prodotto.

**Nuovi esempi:** APP e REPORT risolvono Country in LOOKUP con output Italy/Italy; rimozione del mapping e possibile riapparizione dei dati locali; budget di spazio con riserva sul totale finale; drain netto di un backlog durante nuovo ingest; matrice di accettazione degli upgrade; controllo del percorso completo verso il record REST. Le percentuali e le misure sono ipotesi illustrative, non default IRIS né promesse di performance.

## Asset e integrazione

[DIAGRAM-INVENTORY.md](DIAGRAM-INVENTORY.md) documenta ciascuna figura, il suo scopo, categoria e obiettivi. [coverage.json](coverage.json) e [COVERAGE.md](COVERAGE.md) associano ogni obiettivo a punti chiave, spiegazione, esempio, codice o N/A motivato, confronto, overview, figura inline e riferimenti.

Sono stati creati **16 PNG a 1536 × 1024**, con JSON semantico e **16 SVG modificabili**. Il generatore usa Sharp già disponibile nell'ambiente; nessuna dipendenza applicativa è stata introdotta. Le sei figure concettuali non replicano assets Specialist: quel corso dispone di ottime figure su classi, indici e lock, ma non di sostituti equivalenti per questi scenari di architettura. La card di glossario esistente è l'unico asset didattico riutilizzato invariato.

Le immagini sono registrate automaticamente dai riferimenti in study.md: **16 voci di teoria uniche** in Gallery e Chapter Diagrams, più la card di glossario separata. Il viewer mobile apre e ingrandisce il nuovo esempio condiviso. Tutte le nuove immagini usano il prefisso worked- perché il PDF esistente lo richiede per mantenere la posizione inline; la categoria educativa resta distinta nella metadata. Questa convenzione è stata aggiunta allo standard dopo l'ispezione del primo PDF.

## Verifiche effettivamente svolte

- Pull richiesto da AGENTS.md: git pull --ff-only --autostash origin main, riuscito; repository già aggiornato. Lavoro locale preservato.
- Suite completa: **98/98 test passati**, nessun fallimento o skip. Output in [tests.txt](tests.txt). L'unico test esistente aggiornato è iris-source-theory.test.mjs, nelle asserzioni relative al passaggio intenzionale dal pilot integrato al formato Key Points/Full explanation. Nessuna domanda o risposta dei quiz modificata.
- git diff --check: passato.
- Generatore diagrammi: 16 esportazioni prodotte correttamente. Revisione visiva tramite contact sheet e figure rappresentative; corretta la posizione di alcune etichette delle frecce.
- Applicazione reale servita localmente, Chromium headless: **320, 390, 768, 1440 e 1920 px**, ogni larghezza in light e dark. Dieci sezioni e dieci Full explanation, 13 immagini inline, 12 tabelle, 5 blocchi di codice/output. Nessun overflow globale, titolo troncato, immagine mancante, errore JavaScript o risposta HTTP locale fallita.
- Gallery: 16 immagini di teoria, senza duplicati; Chapter Diagrams: 16; metadata: 13 posizioni inline. Viewer mobile effettivamente aperto. Confronto con ObjectScript T1.2 esplicitamente selezionato, sette sezioni e branding Specialist corretto.
- PDF prodotto tramite **chapterPdf(..., 'study', iris)** e il **worker/template esistente**, senza motore alternativo. Anteprima [iris-dev-t1.1-study.pdf](iris-dev-t1.1-study.pdf): **32 pagine A4**, circa 2.49 MiB, 167 link, dieci sezioni Key Points. Verificata la presenza e posizione di **16 immagini, ciascuna una sola volta** nel modello PDF. Tutte le pagine rasterizzate; contact sheet e pagine rappresentative con testo, tabella, codice e diagrammi ispezionati. Corretto un piccolo blocco di codice che inizialmente attraversava una pagina.
- Fonti ufficiali: 31 destinazioni documentali e KSA controllate attraverso ricerca web ufficiale; ledger con titolo, edizione osservata e affermazione supportata in [SOURCES.md](SOURCES.md) e sources.json. irislatest ha restituito edizioni 2026.2/2026.3: non è una release fissata.
- Scope: baseline e hash mostrano modifiche soltanto a study.md e visuals.md di T1.1 fra i testi del corso IRIS. Numerazione, glossario e quiz invariati; nessuna modifica apportata da questo intervento a capitoli successivi, Specialist, UI generale, motori o progresso. I diff di altri file già presenti o modificati in parallelo nell'area di lavoro sono lasciati intatti e non fanno parte di questa consegna.

[Le misure browser](browser-validation.json), [le verifiche PDF](pdf-validation.json), [il controllo dello scope](scope-validation.json) e gli screenshot sono conservati in questa cartella. Il sito è statico: il workflow Pages archivia il repository e genera PDF; questa validazione usa i file correnti e il medesimo worker a livello capitolo, evitando un archivio di HEAD che escluderebbe le modifiche locali. Non è stato eseguito un deploy o un rebuild PDF dell'intero corso, estraneo alla preview richiesta.

## Limiti e questioni residue

**Nessuna istanza IRIS collegata.** Il connettore riporta connected=false. Snippet, mapping, privilegi, failover e upgrade hanno revisione documentale/statica e risultati attesi; non sono dichiarati eseguiti. La validazione su una specifica versione e configurazione IRIS rimane un passo operativo per chi esegue il laboratorio.

Il renderer condiviso presenta i blocchi di codice con il proprio formato monospace/escape; non è stato introdotto un nuovo evidenziatore sintattico. Su schermi piccoli i diagrammi mantengono proporzioni e viewer di ingrandimento esistenti: per leggere i dettagli delle architetture complete si usa lo zoom. Le verifiche visive coprono i nuovi contenuti e campioni rappresentativi, non ogni possibile browser, stampante o configurazione del sistema.

Nessun altro errore di Practice/Apply che richieda una modifica fuori scope è stato individuato durante questa revisione. Non sono stati riscritti tali contenuti né l'archivio della teoria importata.

## Criteri di completamento

- [x] Tutti i dieci obiettivi T1.1 coperti nella matrice.
- [x] Key Points con liste e grassetti; Full Explanations approfondite.
- [x] Esempi realistici e codice contestualizzato con verifica documentale dichiarata.
- [x] Tre riepiloghi e tredici figure integrate, sorgenti modificabili e diagrammi controllati.
- [x] Confronti utili e fonti ufficiali verificate.
- [x] Rendering desktop/mobile, light/dark e PDF verificati con artefatti.
- [x] Capitoli successivi, glossario, quiz, UI generale e lavoro locale preservati.
- [x] Standard editoriale documentato e applicato.

## File e riproducibilità

L'elenco completo di tutti i file creati o modificati **da questo intervento** è in [FILES.md](FILES.md) e files.json. Esclude i diff locali indipendenti. I tre script sono build-iris-t11-diagrams.mjs, validate-iris-t11.mjs e inspect-iris-t11-pdf.py nella cartella .github/scripts. Sharp/Playwright e pypdf/pypdfium2/Pillow sono strumenti di authoring/QA, non dipendenze del sito. Su questo host si usa NODE_PATH della runtime Codex e COURSE_PDF_CHROMIUM con il percorso di Chrome. Il server di validazione resta locale e viene chiuso al termine.

Per capitoli futuri: partire da audit e matrice degli obiettivi; adottare lo stesso formato; motivare N/A invece di riempire quote; verificare fonti e ipotesi; esportare figure worked-*; ripetere browser/PDF e controllo dello scope. Questa raccomandazione non autorizza né avvia T1.2. Attendere la revisione del proprietario.

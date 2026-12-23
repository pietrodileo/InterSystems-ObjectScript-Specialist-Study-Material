# IRIS Development Professional — piano operativo Full explanation

Documento di consegna per l'agente che implementerà gli approfondimenti. Data: 23 dicembre 2026. Lingua delle istruzioni: italiano; lingua dei contenuti da realizzare nel corso: inglese.

**Aggiornamento operativo — 23 dicembre 2026.** Il proprietario ha confermato che l'autorizzazione comprende riproduzione, adattamento e redistribuzione dei contenuti; ha inoltre richiesto push e deploy. È stato realizzato localmente il pilot editoriale completo di T1.1: la guida integrata sostituisce la teoria importata attiva in quel capitolo, mantenendo archivio, hash, 10 sezioni KSA e quiz. Per T1.1 prevalgono questo formato, il chiarimento tecnico e la rimozione dell'attribuzione ripetuta descritti nella revisione corrente, non le vecchie istruzioni qui sotto che chiedevano teoria verbatim in `Source Theory`. Pubblicare e verificare il pilot, poi fermarsi in attesa della revisione dell'utente prima di estendere il lavoro agli altri 13 capitoli. L'autorizzazione di pubblicazione è già data.

## Obiettivo e autorizzazione

Il proprietario vuole che Study contenga esattamente la teoria delle pagine inglesi di exam-prep.es, mentre Full explanation deve aggiungere ragionamento, casi d'uso, esempi svolti, codice, immagini e schemi come nel corso ObjectScript Specialist. Ha esplicitamente confermato in questa conversazione che il permesso di riproduzione comprende anche le pagine Study. La richiesta corrente autorizza l'importazione della teoria e la preparazione di questo piano; l'implementazione degli approfondimenti è affidata all'agente successivo. Non confondere le note originali con le Detailed Notes del sito: queste ultime appartengono alla teoria di base importata.

## Stato locale e ingresso nel progetto

Repository: `/Users/pietrodileo/Documents/ChatGPT/Objectscript specialist/tutor-release`; branch `codex/iris-development-professional`. Leggere `AGENTS.md`, controllare `git status --short`, quindi tentare `git pull origin main` preservando il lavoro locale. In questo turno il pull è fallito per DNS su github.com; nessun reset/rebase è stato eseguito. Esisteva già una modifica non committata a T1.1/3 e il vecchio `HANDOFF-IRIS-DEVELOPMENT-FULL-EXPLANATIONS.md`: preservarli. Questo nuovo piano aggiorna le istruzioni operative precedenti alla luce della richiesta successiva dell'utente.

Non eseguire commit, push o deploy senza una richiesta dell'utente. Il presente piano e le modifiche di importazione sono solo locali.

## Verifica delle fonti completata

- Indice: [exam-prep.es IRIS Development Professional](https://exam-prep.es/exams/iris-dev/index.html).
- Scaricate tutte le **14 pagine Study inglesi**, con **65 sezioni numerate** e **14 riepiloghi Exam Preparation**. Archivio HTML integrale: `IRIS Development Professional Study Pack/sources/exam-prep/knowledge/T*.html`.
- Riscari­cati tutti i **14 JSON Quiz**: uguaglianza semantica JSON con gli originali già presenti; totale **326 domande importate**. La banca attiva aggiunge **56 originali**, per **382**. Non sovrascrivere le risposte corrette e le spiegazioni già revisionate con quelle grezze della fonte.
- Sono archiviati anche indice e viewer Quiz. Nelle 14 pagine Study non ci sono immagini di lezione da recuperare. L'importazione copre il materiale didattico inglese raggiunto da quei 14 link; non pretende di archiviare traduzioni ES, login/reporting, CSS/JS del sito o tutta la documentazione esterna collegata.
- La teoria completa è stata inserita nei blocchi `### Source Theory` dei 14 `study.md`. La formattazione HTML è convertita in Markdown; testi, esempi, elenchi e riferimenti sono conservati con attribuzione e permesso. Anche i riepiloghi finali sono inclusi.
- Le 62 posizioni KSA, i titoli esistenti, i quiz/ID e le `### Detailed Notes` originali restano stabili. Le Full explanation non sono state ampliate in questo turno. T1.1/3 conserva la precedente spiegazione estesa già presente all'inizio.
- Manifest con hash SHA-256, testo importato e mapping: `IRIS Development Professional Study Pack/sources/exam-prep/study-import-manifest.json`. Importer offline ripetibile: `.github/scripts/import-iris-source-theory.py`.

### Mapping delle differenze di struttura

| Capitolo | Fonte → corso | Motivazione |
| --- | --- | --- |
| T1.1 | fonte 1–9 → corso 1–9; corso 10 resta originale | Secure REST è KSA, manca nella pagina fonte |
| T3.2 | fonte 1 JDBC e 2 ODBC → corso 1 | Un'unica voce KSA per connessioni |
| T3.4 | fonte 1+2 → corso 1; fonte 3/4/5 → corso 2/3/4 | Implementazione e confronto spec/code-first accorpati |
| T4.3 | fonte 1+2 → corso 1; fonte 3/4/5 → corso 2/3/4 | Journaling dentro/fuori transazione accorpato |
| T4.4 | fonte 1/2/3 → corso 1/2/3; fonte 4 WQM → corso 3 supplementare | WQM presente in fonte e quiz, non voce KSA separata |
| Altri | corrispondenza 1:1 | Nessun cambiamento di posizione |

Il riepilogo fonte è aggiunto all'ultima sezione mappata di ciascun capitolo. Non aggiungere sezioni numerate che spostino i riferimenti di navigazione e progresso.

## Architettura dei contenuti da rispettare

- File teorico per ogni capitolo: percorso esplicito nelle schede sotto. `### Source Theory` è la base importata; mantenerla fedele e attribuita. Le correzioni e integrazioni vanno chiaramente spiegate nello strato aggiuntivo.
- `### Detailed Notes` alimenta Full explanation. `tutor/content.mjs::studySections` mantiene l'intero paragrafo introduttivo dentro Full explanation quando è presente Source Theory. Per gli altri corsi conserva il comportamento precedente. `tutor/app.mjs::renderTheory` mostra Source Theory prima del disclosure e Detailed Notes dentro.
- Il parser usa titoli `## N. ...`, `### Key Points`, `### Source Theory`, `### Detailed Notes`, `### Documentation References`. Dentro un approfondimento usare `####`/`#####`; non introdurre un'altra sezione `## N.` e non rinominare i delimitatori.
- Markdown supportato: paragrafi, sottotitoli, codice fenced, elenchi, tabelle e link HTTPS. Le immagini inline richiedono un PNG con nome semplice e registrazione nei `diagrams` caricati per il capitolo: vedere `loadCourse`, `visuals.md`, `studyDiagramSizes` e gli esempi Specialist. Non basta aggiungere un file o un riferimento Markdown sconosciuto. Mermaid non viene renderizzato automaticamente: esportare un'immagine se si usa come sorgente del diagramma.
- I PDF leggono il `study.md` integrale, non soltanto l'oggetto parsato. Verificare che includano teoria importata, spiegazione aggiuntiva, codice e figure, con ordine coerente e nessun testo HTML visibile. Il PDF completo statico sarà ricostruito dal workflow quando verrà autorizzata la pubblicazione.
- Mantenere quiz, `practice-feedback.json`, `question-audit.json`, source IDs, import/export e persistenza intatti. Usare le spiegazioni Practice come evidenza e punto di partenza, non spostarle o cancellarle.

## Metodo didattico e criterio di completamento

Ogni scheda richiede un approfondimento specifico, non una parafrasi più lunga dei Key Points. Partire da ciò che la teoria di base già dice; spiegare il perché, il meccanismo e i limiti. Una sezione è pronta quando contiene:

1. Un caso d'uso realistico con requisiti e ipotesi dichiarati.
2. Una spiegazione dei passaggi, con almeno un esempio svolto e risultato atteso. Codice eseguibile dove appropriato, configurazione annotata per temi operativi, tabelle di stato per transazioni/lock e numeri dichiaratamente illustrativi per capacità/performance.
3. Un errore frequente o controesempio collegato a domande concrete, con ragione per cui non funziona; evitare semplici chiavi di risposta da memorizzare.
4. Uno schema quando chiarisce struttura, tempo o scelte. Le schede propongono figure, non impongono 62 immagini decorative: raggruppare solo quando resta chiaro il collegamento al concetto e inserire il riferimento nella spiegazione pertinente.
5. Fonte ufficiale per comportamento API/configurazione, release applicabile e distinzione fra comportamento documentato e consiglio progettuale. Verificare l'esistenza di firme, opzioni e classi; non inventare chiamate per rendere breve l'esempio.
6. Collegamento esplicito ai concetti richiesti dalle domande associate, compresi i distrattori che rivelano incomprensioni. Gli ID nelle schede sono gli ID attivi del tutor: Q1–Q4 originali; per gli importati source ID = active ID − 4.

Non usare il numero di parole come unico criterio di qualità. Le note attuali sono perlopiù sintesi brevi: la misura riportata sotto documenta lo stato iniziale, non impone un target arbitrario. Non richiedere allo studente una installazione IRIS per seguire il ragionamento; fornire output atteso e walkthrough nel browser. Eseguire/verificare gli esempi su IRIS quando disponibile; in caso contrario dichiarare esattamente quale verifica documentale è stata fatta e non chiamarli “testati”.

### Riferimento di profondità ObjectScript Specialist

Studiare i pattern, non copiare temi estranei: `ObjectScript Study Pack/T1 - Manages Data Model/T1.2 - Creates Properties and Indexes/study.md` per dataset→indici→query; `ObjectScript Study Pack/T2 - Basic Programming/T2.1 - Ensures Data Integrity/study.md` per journaling/lock/rollback; le figure `worked-*` e il relativo registro in `tutor/content.mjs`. Cercare il percorso effettivo se un nome è diverso. Ogni figura deve avere caption e alt leggibili, coerenza con il testo e numeri controllati.

## Priorità per l'implementazione

**P0 — chiarimenti di correttezza e prerequisites dei quiz:** T1.1/3–4–7, T1.2/3–4, T3.1/1–2, T3.2/1, T3.3/1–6, T3.4/1–3, T4.1/1, T4.3/1–4, T4.4/1–3. La teoria fedele conserva anche affermazioni discutibili: non considerare l'importazione una validazione tecnica.

**P1 — esempi e scenari di decisione:** completare gli altri temi seguendo dipendenze: storage/data structures → CRUD → SQL/REST/Python → error/transactions/locks → delivery/performance. Per gli argomenti P0 fare prima la verifica delle API/versioni, poi esempi e figure.

**P2 — coerenza finale:** eliminare ripetizioni fra capitoli tramite rimandi brevi senza privare nessuna sezione del proprio esempio, aggiornare glossary e visual index solo dove serve, validare browser/PDF e copertura delle 382 domande.

### Affermazioni della fonte da chiarire o verificare per prime

Questi sono punti di lavoro, non un nuovo audit completo di correttezza del sito. Usare il registro dei 94 riferimenti ufficiali già presente, poi verificare la pagina/versione pertinente.

- T1.1/3: fonte accosta facility 1–100 a `(1):(100)`; conservare e rendere visibile il chiarimento già scritto sull'estremo superiore escluso, con `(1):(101)` e test dei confini. [Namespace mappings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap).
- T1.1/4: verificare quali DB possono essere mirrored (incluso caso IRISAUDIT), differenza async reporting/DR, consistenza del database set e stream esterni contro global-backed. Non promettere RPO zero per async.
- T1.1/5: percentuali cache, espansione DB, intervalli flush e licensing non sono tuning universale; qualificare rilascio, carico e contesto. La frase generica “journaling required for transactions” necessita eccezioni/ambito espliciti.
- T1.1/6: rolling mirror upgrade solo per percorso supportato, non ricetta valida per tutte le versioni. Code/data separation non permette due versioni engine nella stessa istanza.
- T1.1/7 e T4.2/1: distinguere DB, journal/audit, online backup ed export; la cifratura DB non prova che ogni copia derivata sia cifrata. Rimandare alle pagine ufficiali backup/encryption del registro.
- T1.1/9: iKnow compare nei quiz; verificare disponibilità/supporto della release, non generalizzare al prodotto corrente.
- T1.2/2–3: nessuna formula esatta spazio bitmap dalla sola cardinalità; nessun nome globale generato fisso o promessa di coerenza SQL dopo SET raw.
- T2.1 e T2.2: verificare routine MONLBL/PROFILE/TRACE, parametri JOB, opzioni iris-main, variabili di container/CPF; esempi senza password e controlli veri dei risultati CI.
- T3.1: distinguere Embedded Python, Native SDK, DB-API, Python Gateway e PEX; `iris.ref`, `.value`, bytes, namespace e shortcut classe con release; non inventare `iris` API equivalenti fra runtime diversi.
- T3.2: tabella connectionSecurityLevel/authentication method dipendente da driver e piattaforma. TLS non implica validazione del nome né autorizzazione business; token OAuth solo dove il driver ufficiale lo supporta.
- T3.3/1 e /6: distinguere syntax check alla compilazione routine e compilazione SQL normalmente al primo uso; Embedded SQL non applica direttamente gli stessi controlli SQL delle altre interfacce. Documentare SQL security, `%CHECKPRIV` e autorizzazione applicativa. [SQL privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privileges).
- T3.3/3–5: piano è stima, non runtime; full scan può essere corretto; refresh statistics/invalidazione cache solo secondo condizioni documentate; statement statistics non provano da sole che un indice sia inutile.
- T3.4/1–2: formato OpenAPI del generator supportato, classi generabili e proprietà del codice; separare IAM gateway da `/api/mgmnt`, `^%REST` e `%REST.API` di gestione/discovery IRIS.
- T3.4/3: JWT è formato di token; OAuth ruoli e verifica token non equivalgono a RBAC sul record; CORS non è autenticazione. Non mostrare configurazioni che accettano qualsiasi token/certificato.
- T4.1/1: QUIT nel TRY non equivale sempre a ritorno dal metodo; `%Status` errato non genera sempre un'eccezione; loggare non implica recuperare. Non attribuire a DisplayString uno stack trace completo.
- T4.1/5: numeri di limiti solo con release, unità e condizioni documentate; stringa lunga non sostituisce stream per payload grandi.
- T4.3: matrice journaling/transaction/IRISTEMP e locali; rollback non cancella la storia dal journal. Verificare la frase fonte su TCOMMIT con `$TLEVEL=0`, sync commit, transaction suspension e automatic rollback: niente nuovi assoluti. [Journaling overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal).
- T4.3/3–4: helper rispetta entry `$TLEVEL`; eccezione, disconnect e terminazione di processo non sono lo stesso evento. Rollback DB non annulla file/HTTP né variabili locali.
- T4.4: convenzione advisory, contatori, shared/exclusive, deferred unlock, `#"I"`, lock `#"E"` e SQL escalation sono concetti distinti. Optimistic check/write deve essere atomico o protetto.
- T4.4 WQM: `Initialize`/`Queue`/`Sync` e firme reali; Setup/Teardown per worker; non ricopiare un timeout inventato su WaitForComplete; failure nel worker deve emergere al coordinator. [Work Queue Manager](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GWORK_intro).

## Schede di implementazione — tutte le 62 sezioni

I riferimenti proposti derivano dalle spiegazioni Practice revisionate già nel repository, non costituiscono una nuova verifica di ogni pagina in questa sessione. Leggerli prima di scrivere il codice. Il conteggio delle parole riguarda solo le Detailed Notes attuali, non la teoria importata. I riferimenti domanda sono selezionati per il concetto e possono apparire in più schede.

### T1.1 — T1.1: Determines Database Storage Strategy

File da modificare: `IRIS Development Professional Study Pack/T1 - Architecture/T1.1 - Determines Database Storage Strategy/study.md`.

#### T1.1/1 — Selects databases for namespaces

Stato: circa 89 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Namespace, database fisico, default globals/routines, mapping e confine di risorsa: manca una configurazione completa con percorso di risoluzione e conseguenze operative.
- **Esempio da realizzare:** Disegnare APP e REPORT con CODE, DATA e LOOKUP; seguire una lettura e una scrittura condivisa; confrontare isolamento tenant e condivisione controllata.
- **Visual proposto:** Mappa namespace→default→override→database, con legenda per dati condivisi e separati.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q7, Q8, Q12, Q13, Q14. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Adding Mappings to a Namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap); [Configuring Local Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_database); [Configuring Mirroring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/2 — Plans storage for expected growth

Stato: circa 90 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Manca un dimensionamento motivato: dati, indici, crescita, retention, filesystem, limiti configurati; ECP, sharding e multivolume rispondono a vincoli diversi.
- **Esempio da realizzare:** Caso 100 GB→10 TB: esplicitare ipotesi e margine; scegliere tra CPU applicativa, cache e IOPS misurati; mostrare perché aumentare maximum size non aggiunge capacità fisica.
- **Visual proposto:** Tabella sintomo/misura/intervento e grafico crescita/capacità.
- **Evidenza dagli esercizi:** Q3, Q9, Q10, Q11, Q12, Q23, Q24. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Configuring Local Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_database); [InterSystems IRIS Scalability Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_scalability); [Overview of Distributed Caching](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_ecp_oview). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/3 — Structures globals for mappings

Stato: circa 397 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** L'ampliamento già presente è una buona base: completare collation, più livelli, confini alfabetici e verifica pre/post mapping; conservare la correzione già fatta.
- **Esempio da realizzare:** Tabella di routing per facility 1,99,100,101,200,201 e anni 2019/2020; controesempio (1):(100); spiegare wildcard di nome e migrazione separata.
- **Visual proposto:** Albero di global e linea degli intervalli con estremo destro aperto.
- **Evidenza dagli esercizi:** Q1, Q7, Q13, Q14, Q15, Q16. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Adding Mappings to a Namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap); [Configuring Local Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_database). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/4 — Designs for mirroring

Stato: circa 84 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Mancano ruoli failover/DR/reporting, lag e dipendenze fuori database; mirror, backup ed ECP vanno separati.
- **Esempio da realizzare:** Guasto con DATA e CODE nel mirror, allegati file esterni, IRISAUDIT escluso: inventario di cosa recupera e cosa richiede piano distinto; dichiarare RPO/RTO e lag da misurare.
- **Visual proposto:** Topologia primary/backup/async con flussi journal e file esterni.
- **Evidenza dagli esercizi:** Q2, Q8, Q17, Q18, Q19, Q20, Q38, Q39. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Configuring Mirroring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config); [Mirroring Architecture and Planning](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/5 — Plans configuration for scale

Stato: circa 92 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Manca una diagnosi guidata dei buffer globali/routine, gmheap, processi e lock table, senza soglie universali.
- **Esempio da realizzare:** Due misurazioni: cache insufficiente contro CPU satura; proporre un singolo cambiamento con metrica e rollback; spiegare stateless application server ECP e data server condiviso.
- **Visual proposto:** Albero decisionale risorsa→evidenza→esperimento.
- **Evidenza dagli esercizi:** Q3, Q10, Q21, Q22, Q23, Q24, Q35. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Configuring Local Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_database); [InterSystems IRIS Scalability Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_scalability); [Overview of Distributed Caching](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_ecp_oview). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/6 — Plans for upgrades

Stato: circa 79 parole nelle note aggiuntive; sezioni fonte 6.

- **Lacuna/obiettivo:** Manca un runbook che separi versione motore, database, codice, compatibilità, migrazione e recupero.
- **Esempio da realizzare:** Due moduli su database distinti della stessa istanza: spiegare impatto comune dell'upgrade; sequenza mirror subordinata alla matrice di compatibilità ufficiale e test delle query.
- **Visual proposto:** Checklist prima/durante/dopo e matrice dipendenze/versioni.
- **Evidenza dagli esercizi:** Q25, Q26, Q27, Q28. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Upgrade an Instance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCI); [Upgrade a Mirrored System](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCI_mirror). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/7 — Includes security in storage design

Stato: circa 76 parole nelle note aggiuntive; sezioni fonte 7.

- **Lacuna/obiettivo:** Manca una matrice protezione/artefatto: risorse DB, TLS, cifratura, audit, journal, backup e stream esterni.
- **Esempio da realizzare:** Caso dati sanitari e finanziari separati: definire ruoli/risorse; verificare esplicitamente la protezione del backup e la disponibilità delle chiavi durante restore.
- **Visual proposto:** Matrice artefatti×controlli; nessun diagramma di algoritmi crittografici.
- **Evidenza dagli esercizi:** Q29, Q30, Q31, Q32. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Using Encrypted Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dbmgmt); [Data-Element Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dee); [Auditing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AAUDIT). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/8 — Evaluates interoperability

Stato: circa 76 parole nelle note aggiuntive; sezioni fonte 8.

- **Lacuna/obiettivo:** Mancano stima dello spazio messaggi, retention/purge e confini tra codice production, configurazione e stato runtime.
- **Esempio da realizzare:** 1 milione messaggi/giorno×30 giorni: assumere dimensione media e overhead, includere indici/journal; valutare purge e backlog; non inventare mapping di global di produzione.
- **Visual proposto:** Flusso service/process/operation con punti di persistenza e linea retention.
- **Evidenza dagli esercizi:** Q33, Q34, Q35, Q36. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Creating a Production](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ECONFIG_production); [Defining Reusable Items for Use in Settings](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ECONFIG_reusable); [Adding Mappings to a Namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/9 — Evaluates IRIS BI tradeoffs

Stato: circa 87 parole nelle note aggiuntive; sezioni fonte 9.

- **Lacuna/obiettivo:** Mancano confronto BI/SQL, costo build/incremental refresh, lag reporting e ciclo di vita iKnow richiesto dai quiz.
- **Esempio da realizzare:** Dashboard con freshness <5 minuti: confronto query diretta, ETL e async reporting con metriche e limiti; iKnow come approfondimento condizionato alla release/supporto.
- **Visual proposto:** Tabella freshness/costo/isolation e percorso dati OLTP→analytics.
- **Evidenza dagli esercizi:** Q37, Q38, Q39, Q40, Q41. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Mirroring Architecture and Planning](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set); [Conceptual Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GIKNOW_intro); [Using InterSystems Natural Language Processing (NLP)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GIKNOW). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.1/10 — Designs secure REST access

Stato: circa 91 parole nelle note aggiuntive; sezioni fonte assente (KSA-only).

- **Lacuna/obiettivo:** La fonte Study non contiene questa voce KSA: mantenere la teoria originale e aggiungere un esempio architetturale di autorizzazione.
- **Esempio da realizzare:** GET /patients/:id: verificare identità, relazione clinica, risorse, binding ID e risposta priva di dati sensibili; rimandare a T3.4/T4.2 per implementazione.
- **Visual proposto:** Sequenza client→TLS/auth→business authorization→database.
- **Evidenza dagli esercizi:** Q4. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Using Encrypted Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dbmgmt); [Data-Element Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dee); [Auditing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AAUDIT). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T1.2 — T1.2: Determines Data Structures

File da modificare: `IRIS Development Professional Study Pack/T1 - Architecture/T1.2 - Determines Data Structures/study.md`.

#### T1.2/1 — Distinguishes class roles

Stato: circa 104 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Mancano identità, OREF/OID, vita in memoria e differenza tra serial incorporato e persistent indipendente.
- **Esempio da realizzare:** Person persistent con Address serial e Formatter registered; mostrare %New/%Save/%OpenId, errori di status e cosa può essere riaperto separatamente.
- **Visual proposto:** Albero oggetti in memoria→record persistente con Address incorporato.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q23, Q28. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Defining Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes); [Introduction to Persistent Objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj_intro). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.2/2 — Chooses indexes for access patterns

Stato: circa 103 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Mancano costruzione dei key, ordine dell'indice composto, vincolo Unique, selectivity e costo di scrittura; la cardinalità non determina da sola dimensione bitmap.
- **Esempio da realizzare:** Piccolo dataset ordini con Status/CustomerID/Date: derivare chiavi standard/compound e bitset illustrativi; query uguaglianza, prefisso e intervallo; confrontare piani senza garantire scelte.
- **Visual proposto:** Griglia righe→chiavi/bitmap, con ID reali e assunzioni esplicite; richiamo al modello Specialist.
- **Evidenza dagli esercizi:** Q2, Q7, Q8, Q9, Q22, Q25, Q27. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Define and Build Indexes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_indexes). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.2/3 — Connects globals, objects, and SQL

Stato: circa 105 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Manca un walkthrough classe→SQL projection→Storage/DataLocation→global→mapping e dei rischi del SET diretto.
- **Esempio da realizzare:** Salvare un record via oggetto e leggerlo con SQL; leggere la definizione storage compilata senza assumere nome ^Package.ClassD; spiegare indici/callback bypassati da scritture raw.
- **Visual proposto:** Un record con tre viste coerenti; nessun nome globale generato presentato come universale.
- **Evidenza dagli esercizi:** Q10, Q11, Q12. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Persistent Objects and Storage Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storageglobals); [Defining Persistent Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_defpersobj). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.2/4 — Chooses stream types

Stato: circa 104 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Mancano chunking, posizione/rewind, encoding character/binary e differenze di backup/transaction/mirror tra stream global e file.
- **Esempio da realizzare:** Scrivere e rileggere un PDF per blocchi con status check e cleanup; contrasto testo UTF-8/binary; matrice global/file/temporary con ubicazione fisica.
- **Visual proposto:** Decision tree placement→durabilità→tipo; flusso lettura a chunk.
- **Evidenza dagli esercizi:** Q3, Q13, Q14, Q15, Q16. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Working with Streams](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_propstream); [Working with Persistent Objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.2/5 — Uses IRIS JSON support

Stato: circa 96 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Mancano array base zero, missing/null/tipi, nested update, %FromJSON/%ToJSON, adaptor e proiezioni SQL.
- **Esempio da realizzare:** Parsing di ordine con righe, lettura indice 1, modifica nested, round trip; confronto schema flessibile e classe typed con %JSON.Adaptor; distinguere parsing e validazione business.
- **Visual proposto:** JSON annidato↔dynamic entities↔classe persistente; esempio JSON_TABLE con versione.
- **Evidenza dagli esercizi:** Q4, Q17, Q18, Q19, Q20, Q21, Q24, Q26, Q29. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Creating and Modifying Dynamic Entities](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_create); [Converting Dynamic Entities to and from JSON](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_converting); [Using the JSON Adaptor](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GJSON_adaptor). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T1.3 — T1.3: Plans Data Lifecycle

File da modificare: `IRIS Development Professional Study Pack/T1 - Architecture/T1.3 - Plans Data Lifecycle/study.md`.

#### T1.3/1 — Compares data retrieval models

Stato: circa 96 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Manca lo stesso problema risolto in SQL, oggetti e MDX con costi e prerequisiti; MDX richiede modello analitico.
- **Esempio da realizzare:** Ordini singoli con metodi business, aggregazione mensile SQL e cube con misure/dimensioni; mostrare swizzling e costo di letture correlate senza assoluti prestazionali.
- **Visual proposto:** Matrice requisito→modello e percorso lazy-loading.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q7, Q8, Q11. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Introduction to MDX](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=D2GMDX_intro_mdx); [Working with Persistent Objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj); [Object Concurrency Options](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_concurrency). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.3/2 — Plans create, read, update, and delete

Stato: circa 98 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Manca un ciclo CRUD completo con %Status, not found, callback, %Save atomicity e concorrenza esplicita.
- **Esempio da realizzare:** Creare cliente, salvarlo, riaprirlo, aggiornare e cancellare; secondo caso conto+ledger nella stessa transazione; distinguere atomicità save e operazione business multipla.
- **Visual proposto:** Diagramma stati nuovo/persistito/modificato/cancellato con failure path.
- **Evidenza dagli esercizi:** Q2, Q7, Q9, Q10, Q11, Q12. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Transaction Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp); [Working with Persistent Objects](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_persobj); [Object Concurrency Options](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_concurrency). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T1.3/3 — Estimates workload performance

Stato: circa 90 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Mancano lettura delle metriche prepare/execute/global refs/I/O, skew dei parametri e stima dei carichi concorrenti.
- **Esempio da realizzare:** Confrontare 1k/100k righe e parametri frequenti/rari, stesso piano e runtime; ipotesi prima dell'indice; users registrati vs sessioni attive vs TPS.
- **Visual proposto:** Tabella prima/dopo e timeline di attesa lock contro esecuzione.
- **Evidenza dagli esercizi:** Q3, Q4, Q13, Q14, Q15, Q16. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Interpreting an SQL Query Plan](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_interpret); [Analyze SQL Statements and Statistics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_analyze); [Table Statistics for Query Optimizer](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_opttable). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T2.1 — T2.1: Uses Recommended Development Tools and Workflows

File da modificare: `IRIS Development Professional Study Pack/T2 - Development Lifecycle/T2.1 - Uses Recommended Development Tools and Workflows/study.md`.

#### T2.1/1 — Connects with VS Code

Stato: circa 95 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Manca una configurazione riutilizzabile client-side contro isfs server-side: server profile, namespace, save/import/compile e credenziali.
- **Esempio da realizzare:** Due workspace con lo stesso server: tracciare dove vive il file e chi è source of truth; esempio settings senza password; distinguere estensioni ObjectScript e Server Manager.
- **Visual proposto:** Flusso file locale/Git→API→namespace contro isfs→server.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q7, Q8, Q29, Q32. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Use Visual Studio Code as a Development Environment for InterSystems Applications](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.1/2 — Uses the debugger

Stato: circa 89 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Manca una sessione guidata launch/attach con breakpoint, stack, watch e contesto del processo HTTP.
- **Esempio da realizzare:** Metodo con errore di input; fermarsi prima del ramo, ispezionare variabile, step into/out; attach alla richiesta con configurazione documentata, non debugger su produzione reale.
- **Visual proposto:** Timeline richiesta HTTP→processo→breakpoint→ripresa.
- **Evidenza dagli esercizi:** Q9, Q10, Q11, Q30. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Run and Debug Your ObjectScript Code](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=GVSCO_DEBUG). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.1/3 — Plans container development

Stato: circa 85 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Manca un Compose minimo annotato: host/container ports, rete interna, source mount contro durable database volume, readiness e secrets.
- **Esempio da realizzare:** IRIS+frontend+broker: spiegare ogni campo, password-file montato, CPF merge e healthcheck supportato; riavvio container che conserva dati; immagine versionata.
- **Visual proposto:** Schema host/container/network/volumes con porte ai due lati.
- **Evidenza dagli esercizi:** Q3, Q12, Q13, Q14, Q15, Q28, Q33. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Running InterSystems Products in Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK); [Configuration Merge in Deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.1/4 — Chooses diagnostic tools

Stato: circa 97 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Manca una scelta motivata fra Portal, Terminal, debugger, profiling MONLBL/PROFILE e TRACE; i nomi vanno verificati.
- **Esempio da realizzare:** Stesso caso: query lenta→plan/Statement Index, routine CPU→MONLBL, flusso→TRACE, stato processi→Portal; raccolta e interpretazione di un output breve.
- **Visual proposto:** Matrice domanda diagnostica/tool/output/limite.
- **Evidenza dagli esercizi:** Q2, Q16, Q17, Q18. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Examining Routine Performance Using ^%SYS.MONLBL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl); [System Administration Guide](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.1/5 — Generates code documentation

Stato: circa 84 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Manca il risultato concreto dei commenti /// e la distinzione tra class reference, README e contratto REST.
- **Esempio da realizzare:** Classe con descrizione metodo/parametri/return/errori; mostrare output atteso Documatic e significato dei tag supportati nella release; non inventare tag.
- **Visual proposto:** Mini mappa sorgente commentato→reference generata.
- **Evidenza dagli esercizi:** Q19, Q20, Q21. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Defining Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.1/6 — Chooses background execution

Stato: circa 88 parole nelle note aggiuntive; sezioni fonte 6.

- **Lacuna/obiettivo:** Mancano avvio riuscito contro completamento, processo separato, namespace/argomenti, stato durabile e retry idempotente.
- **Esempio da realizzare:** Import job con ^JobStatus(jobID), $TEST subito dopo JOB con timeout, errore nel figlio e checkpoint; nessuna dipendenza da locali del parent.
- **Visual proposto:** Due swimlane parent/child e stati queued/running/succeeded/failed.
- **Evidenza dagli esercizi:** Q4, Q22, Q23, Q24, Q25, Q26, Q27, Q31, Q34. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [JOB (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T2.2 — T2.2: Integrates with CI-CD Pipelines

File da modificare: `IRIS Development Professional Study Pack/T2 - Development Lifecycle/T2.2 - Integrates with CI-CD Pipelines/study.md`.

#### T2.2/1 — Chooses a deployment model

Stato: circa 86 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Manca un pipeline artifact concreto che distingua build immutabile, configurazione runtime e dati durevoli; installazione tradizionale come alternativa.
- **Esempio da realizzare:** Dockerfile/CI schematico che importa/compila e controlla status; promuovere stesso digest tra ambienti; Kubernetes come confronto e non prerequisito.
- **Visual proposto:** Build→registry→deploy con volumi e config separati.
- **Evidenza dagli esercizi:** Q5, Q6, Q7, Q33. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Introduction to Configuration Merge](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_intro); [Configuration Merge in Deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy); [Running InterSystems Products in Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.2/2 — Applies CPF configuration

Stato: circa 96 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Manca un merge CPF minimo con sezioni spiegate, applicazione documentata, variabili supportate e verifica configurazione effettiva.
- **Esempio da realizzare:** Due merge dev/prod: cambiare percorso e buffer senza includere secret; spiegare ISC_CPF_MERGE_FILE e startup contro applicazione manuale; niente copia cieca del CPF completo.
- **Visual proposto:** Base CPF+delta ambiente→config risolta→verifica.
- **Evidenza dagli esercizi:** Q1, Q8, Q9, Q10, Q27. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Introduction to Configuration Merge](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_intro); [Configuration Merge in Deployment](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCMF_deploy); [Running InterSystems Products in Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.2/3 — Runs unit tests

Stato: circa 78 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Mancano un test eseguibile, fixture, cleanup, lifecycle manager e propagazione di fallimento alla CI.
- **Esempio da realizzare:** TestCase con test positivo/negativo di Customer.Save; quattro hook, ^UnitTestRoot, RunTest e DebugRunTestCase distinti; output test fallito→exit/build failure controllato.
- **Visual proposto:** Sequenza setup-all/setup-one/test/teardown-one/teardown-all.
- **Evidenza dagli esercizi:** Q2, Q11, Q12, Q13, Q14, Q15. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Extending the %UnitTest.TestCase Class](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_testcase); [Executing Unit Tests Using the %UnitTest.Manager Methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_execute); [Macros of the %UnitTest.TestCase Class](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_macros). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.2/4 — Tests application integrations

Stato: circa 95 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Mancano confini dei test e gestione stato/dependency failure; passaggio HTTP→DB e production message tracing.
- **Esempio da realizzare:** Test endpoint con verifica DB e cleanup; simulare timeout/malformed payload; distinguere test double da integrazione reale; esempio TestProduction solo su API verificata.
- **Visual proposto:** Schema unit/integration/end-to-end e ownership dei dati fixture.
- **Evidenza dagli esercizi:** Q4, Q16, Q17, Q18, Q19. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Compiling and Deploying Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes_compile); [Executing Unit Tests Using the %UnitTest.Manager Methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_execute); [Running InterSystems Products in Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.2/5 — Plans production-scale testing

Stato: circa 89 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Manca una specifica misurabile: percentili, concorrenza, warm-up, dataset e criteri di pass/fail; controlli statici non provano assenza di vulnerabilità.
- **Esempio da realizzare:** 500 ms p95 e 100 utenti: workload, misura, durata, error rate; test RBAC e audit e configurazione TLS; confronto throughput/latency e limiti dell'ambiente CI.
- **Visual proposto:** Distribuzione latenza con p50/p95/p99 e tabella requisito/test/soglia.
- **Evidenza dagli esercizi:** Q20, Q21, Q22, Q23, Q24. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Compiling and Deploying Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes_compile); [Executing Unit Tests Using the %UnitTest.Manager Methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_execute); [Running InterSystems Products in Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.2/6 — Promotes changes safely

Stato: circa 96 parole nelle note aggiuntive; sezioni fonte 6.

- **Lacuna/obiettivo:** Mancano runbook di promozione, hotfix reconciliation, schema migration e rollback dati separato dal rollback immagine.
- **Esempio da realizzare:** Aggiungere proprietà/indice e modificare REST: compatibility gate, canary/smoke test, criteri stop; rollback artefatto vs restore/compensazione dati; production config e credenziali separati.
- **Visual proposto:** Pipeline dev→QA→staging→prod con gate e percorso di recupero.
- **Evidenza dagli esercizi:** Q3, Q25, Q26, Q28, Q29, Q30, Q31, Q32, Q34. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Compiling and Deploying Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes_compile); [Executing Unit Tests Using the %UnitTest.Manager Methods](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GUNITTEST_execute); [Running InterSystems Products in Containers](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ADOCK). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T2.3 — T2.3: Uses Source Control

File da modificare: `IRIS Development Professional Study Pack/T2 - Development Lifecycle/T2.3 - Uses Source Control/study.md`.

#### T2.3/1 — Compares source-control workflows

Stato: circa 92 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Mancano ownership del sorgente e dettaglio API/hook: sincronizzazione editor non equivale a versionamento Git.
- **Esempio da realizzare:** Confronto local Git + GetDoc/PutDoc/Compile e server-side %Studio.SourceControl; conflitto di due developer risolto nel sorgente, compilazione/test; hook solo se verificati.
- **Visual proposto:** Sequence diagram edit/save/import/compile/check-in per due workflow.
- **Evidenza dagli esercizi:** Q1, Q3, Q5, Q6, Q7, Q8, Q9. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Compiling and Deploying Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes_compile); [Persistent Objects and Storage Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storageglobals); [Integrating InterSystems IRIS with Source Control Systems](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ASC). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T2.3/2 — Imports class and schema changes safely

Stato: circa 96 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Manca un caso schema su dati esistenti: risoluzione nomi Import, dependency ordering, load, compile, index build e recovery.
- **Esempio da realizzare:** Rinominare proprietà e cambiare datatype con dati incompatibili; log/status e compilazione dipendenze; distinguere CompileAfter/DependsOn e ricerca nomi; nessun flag presentato come migrazione automatica.
- **Visual proposto:** Checklist import→compile→migrate→validate con failure branch.
- **Evidenza dagli esercizi:** Q2, Q4, Q10, Q11, Q12, Q13, Q14. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Compiling and Deploying Classes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_classes_compile); [Persistent Objects and Storage Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_storageglobals). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T3.1 — T3.1: Uses Python with InterSystems IRIS

File da modificare: `IRIS Development Professional Study Pack/T3 - Data Retrieval/T3.1 - Uses Python with InterSystems IRIS/study.md`.

#### T3.1/1 — Describes Embedded Python

Stato: circa 108 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Manca un laboratorio completo interop OS/Python: Language=python, iris.cls/gref/ref, tipi, bytes, self, namespace, SQL ed eccezioni.
- **Esempio da realizzare:** Piccola classe Patient più metodo Python che legge global, esegue SQL parametrico, usa output ByRef e salva oggetto; gestire %Status ed eccezioni, installazione package nel runtime server; separare shortcut 2024.2+.
- **Visual proposto:** Processo IRIS con runtime Python incorporato e canali dati/status/eccezioni.
- **Evidenza dagli esercizi:** Q1, Q4, Q5, Q6, Q7, Q8, Q9, Q14, Q15, Q16, Q17, Q18, Q19, Q20, Q21, Q22, Q23, Q24. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Deciding How to Use InterSystems IRIS with Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GPYDEV_processes); [Introduction and Configuration](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_prereqs); [Bridge the Gap Between ObjectScript and Embedded Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GEPYTHON_sharedata). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.1/2 — Chooses a Python integration strategy

Stato: circa 103 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Manca una matrice corretta per Embedded, DB-API, pyODBC, Native SDK, external Python/gateway e PEX; API e ruoli non sono intercambiabili.
- **Esempio da realizzare:** Tre casi: dashboard Flask SQL remota, client che accede global via Native API, production che chiama Python esterno; includere deployment, permessi, process boundary e failure mode.
- **Visual proposto:** Decision tree SQL/global/in-process/production component.
- **Evidenza dagli esercizi:** Q2, Q3, Q10, Q11, Q12, Q13. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Deciding How to Use InterSystems IRIS with Python](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GPYDEV_processes). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T3.2 — T3.2: Connects to InterSystems IRIS

File da modificare: `IRIS Development Professional Study Pack/T3 - Data Retrieval/T3.2 - Connects to InterSystems IRIS/study.md`.

#### T3.2/1 — Configures secure JDBC and ODBC connections

Stato: circa 104 parole nelle note aggiuntive; sezioni fonte 1, 2.

- **Lacuna/obiettivo:** Mancano due configurazioni annotate JDBC e ODBC, dipendenze driver, DSN platform/bitness, TLS trust/name e autenticazione distinta.
- **Esempio da realizzare:** JDBC IRISDataSource con securityLevel 10 e trust verificato; ODBC Windows system/user DSN e UNIX config ISC_SSLconfigurations; rotazione certificato con diagnosi, nessun bypass; OAuth driver versionato.
- **Visual proposto:** Stack app→driver→TLS/auth→namespace→SQL rights e tabella opzioni/versione/piattaforma.
- **Evidenza dagli esercizi:** Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10, Q11, Q12, Q13, Q14. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Using the JDBC Driver](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BJAVA_connecting); [JDBC Quick Reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BJAVA_refapi); [Defining an ODBC Data Source on UNIX®](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=BNETODBC_unixodbc). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T3.3 — T3.3: Uses SQL with InterSystems IRIS

File da modificare: `IRIS Development Professional Study Pack/T3 - Data Retrieval/T3.3 - Uses SQL with InterSystems IRIS/study.md`.

#### T3.3/1 — Distinguishes Embedded and Dynamic SQL

Stato: circa 119 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Mancano due implementazioni equivalenti con bind, prepare/execute/fetch/status e tempi di compilazione/cache corretti.
- **Esempio da realizzare:** Stessa SELECT in &sql e %SQL.Statement: SQLCODE, %SQLCODE, %Status e parametri; forma dinamica con filtro opzionale e valori bind; distinguere syntax check, entity validation e execution.
- **Visual proposto:** Timeline source→routine compile→first execution→cached reuse.
- **Evidenza dagli esercizi:** Q1, Q2, Q5, Q6, Q7, Q31. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Using Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_esql); [%CHECKPRIV (SQL)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_checkpriv); [SQL Users, Roles, and Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privileges). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.3/2 — Uses IRIS SQL features

Stato: circa 101 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Mancano risultati concreti arrow navigation, TOP+ORDER BY e controlli privilegi sui riferimenti.
- **Esempio da realizzare:** Dataset Employee/Company con output di arrow e JOIN equivalente; TOP parametrico secondo interfaccia e default optimizer con eccezioni documentate; bitmap come feature e non SQL syntax esclusiva.
- **Visual proposto:** Relazioni tabelle e confronto query/output/piano.
- **Evidenza dagli esercizi:** Q8, Q9, Q10, Q11, Q33. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Interpreting an SQL Query Plan](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_interpret); [Analyze SQL Statements and Statistics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_analyze); [Using the SQL Shell Interface](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_shell). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.3/3 — Interprets query plans

Stato: circa 100 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Manca la lettura guidata di un piano, separando stime da misure; full scan non implica automaticamente errore.
- **Esempio da realizzare:** Due distribuzioni: scan conveniente e indice selettivo; annotare access path, join, estimated rows e selettività; mostrare Show Plan/deferred/SHOW STATEMENT senza eseguire query.
- **Visual proposto:** Piano annotato con numeri stimati chiaramente etichettati.
- **Evidenza dagli esercizi:** Q3, Q12, Q13, Q14, Q15, Q32, Q34. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Interpreting an SQL Query Plan](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_interpret); [Analyze SQL Statements and Statistics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_analyze); [Using the SQL Shell Interface](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_shell). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.3/4 — Reads Statement Index evidence

Stato: circa 91 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Manca prioritizzazione da frequenza×costo, confronto metriche, query cache e limiti delle prove sull'uso indici.
- **Esempio da realizzare:** Tre query: lenta rara, moderata frequente, frequente veloce; scegliere intervento da tempo totale e I/O; index candidate da verificare, non rimuovere indice da un unico campione.
- **Visual proposto:** Tabella Statement Index prima/dopo con identificazione query e periodo osservazione.
- **Evidenza dagli esercizi:** Q16, Q17. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Interpreting an SQL Query Plan](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_interpret); [Analyze SQL Statements and Statistics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_analyze); [Using the SQL Shell Interface](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_shell). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.3/5 — Plans table statistics

Stato: circa 80 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Mancano istogrammi/skew, dati rappresentativi, sample, privilegi e conseguenze di stats cambiate/non cambiate.
- **Esempio da realizzare:** Carico dati sbilanciato, TUNE TABLE, confronto selectivity e piano/cache; mostrare sintassi ufficiale e %ALTER_TABLE+%ALTER con SQL security attiva.
- **Visual proposto:** Distribuzione valori→statistiche→stima→piano, con condizioni di invalidazione.
- **Evidenza dagli esercizi:** Q18, Q19, Q20, Q21, Q22. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [TUNE TABLE (SQL)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_tunetable). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.3/6 — Applies SQL security

Stato: circa 105 parole nelle note aggiuntive; sezioni fonte 6.

- **Lacuna/obiettivo:** Manca una prova comparativa Embedded/Dynamic/JDBC/ODBC con SQL security configurata; identità, risorse DB e business authorization separati.
- **Esempio da realizzare:** Ruolo Billing con SELECT colonne e GRANT OPTION distinto; negare Salary, eseguire %CHECKPRIV dove pertinente; niente equivalenza tra system privilege e permesso SQL inverso.
- **Visual proposto:** Matrice interfaccia×enforcement e diagramma livelli autorizzazione.
- **Evidenza dagli esercizi:** Q4, Q9, Q23, Q24, Q25, Q26, Q27, Q28, Q29, Q30. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Using Embedded SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_esql); [%CHECKPRIV (SQL)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_checkpriv); [SQL Users, Roles, and Privileges](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_privileges). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T3.4 — T3.4: Creates REST Services

File da modificare: `IRIS Development Professional Study Pack/T3 - Data Retrieval/T3.4 - Creates REST Services/study.md`.

#### T3.4/1 — Chooses a REST implementation

Stato: circa 90 parole nelle note aggiuntive; sezioni fonte 1, 2.

- **Lacuna/obiettivo:** Mancano endpoint completo e ciclo spec-first .spec/.disp/.impl, manual UrlMap e generazione sicura.
- **Esempio da realizzare:** GET /patients/:id e POST /patients: route parameter, %request body, status/content type/serialization, 404/201; OpenAPI 2.0 definitions per generator supportato e cosa viene sovrascritto rigenerando.
- **Visual proposto:** Richiesta→web application→dispatch→implementation→response; tabella ownership classi.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q7, Q8, Q9, Q10, Q11, Q16, Q17, Q19, Q20, Q22, Q23, Q24, Q25, Q26. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Modifying the Specification Class](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_specification); [Introduction to Creating REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro); [Creating a REST Service Manually](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_csprest). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.4/2 — Describes API Manager

Stato: circa 91 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Manca distinzione fra API Manager gateway e REST management/discovery IRIS, che la fonte tende a mescolare.
- **Esempio da realizzare:** Upstream Service+Route con rate limit/monitoring; a lato /api/mgmnt,^%REST,%REST.API come tooling gestione; IAM non implementa validazione business del payload.
- **Visual proposto:** Topologia gateway→upstream e control plane separato dal traffico.
- **Evidenza dagli esercizi:** Q2, Q18, Q28. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [InterSystems API Manager](https://docs.intersystems.com/components/csp/docbook/DocBook.UI.Page.cls?KEY=PAGE_apimgr). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.4/3 — Secures REST services

Stato: circa 83 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Mancano token validation/claims/scope/authorization, OAuth ruoli e configurazione web app; CORS non è autenticazione.
- **Esempio da realizzare:** Richiesta valida e quattro rifiuti: token scaduto, audience errata, scope insufficiente, paziente non autorizzato; responsabilità endpoint/gateway; TLS e OnPreDispatch contestualizzati.
- **Visual proposto:** Sequenza auth server/client/resource server e matrice 401/403/validation.
- **Evidenza dagli esercizi:** Q3, Q12, Q13, Q14, Q15, Q27, Q29. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Securing REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_securing); [OAuth 2.0 and OpenID Connect](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_iam_oauth); [Creating a REST Service Manually](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_csprest). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T3.4/4 — Documents REST services

Stato: circa 86 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Manca un contratto verificabile con esempi success/error, parametri required, versioning e drift runtime/spec.
- **Esempio da realizzare:** OpenAPI breve per GET/POST con definitions per versione supportata, esempi 201/400/404; modifica compatibile e breaking con piano client migration.
- **Visual proposto:** Contract→generation→implementation→contract test→documentation.
- **Evidenza dagli esercizi:** Q4, Q10, Q11, Q19, Q21, Q25. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Modifying the Specification Class](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_specification); [Introduction to Creating REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro); [Creating a REST Service Manually](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_csprest). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T4.1 — T4.1: Writes Defensive Code

File da modificare: `IRIS Development Professional Study Pack/T4 - Code/T4.1 - Writes Defensive Code/study.md`.

#### T4.1/1 — Handles errors deliberately

Stato: circa 97 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Mancano canali %Status/exception/SQLCODE, QUIT nel TRY, rethrow e confine di recupero; log non equivale a successo.
- **Esempio da realizzare:** Tre mini tracce: %Save ritorna errore senza throw, QUIT salta SaveResult e prosegue dopo TRY/CATCH, worker per-record log/cleanup/rethrow secondo policy.
- **Visual proposto:** Flowchart con success, returned failure ed exception e stato finale.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q7, Q10, Q13, Q15, Q18, Q21, Q22, Q24. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Using TRY-CATCH](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_trycatch); [Using Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.1/2 — Diagnoses performance

Stato: circa 83 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Manca una diagnosi progressiva sistema→processo→routine/query, con profiling/trace e timer adatti.
- **Esempio da realizzare:** Caso CPU-bound e I/O-bound: metriche Portal, MONLBL, plan e Statement Index; timer monotono se disponibile o $HOROLOG corretto oltre mezzanotte.
- **Visual proposto:** Albero evidenza→ipotesi→tool→validazione.
- **Evidenza dagli esercizi:** Q3, Q8, Q14, Q23. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Examining Routine Performance Using ^%SYS.MONLBL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCM_monlbl); [Analyze SQL Statements and Statistics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOE_analyze). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.1/3 — Manages process memory

Stato: circa 85 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Mancano distinzioni shared buffers/process-private memory/locals/OREF/process-private globals e un esperimento di crescita.
- **Esempio da realizzare:** Loop che accumula OREF/local array, misura prima/dopo e cleanup; confrontare streaming/batch; spiegare $STORAGE e STORE senza assumere che gmheap corregga memoria locale.
- **Visual proposto:** Mappa memoria condivisa contro privata e grafico uso per batch.
- **Evidenza dagli esercizi:** Q2, Q9, Q11, Q17. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [$STORAGE (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_vstorage); [ObjectScript Variables and Scope](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCOS_variables). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.1/4 — Chooses process execution

Stato: circa 85 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Mancano lifecycle controllato job, start/complete/retry/cancel e rilascio risorse; evitare terminazione forzata come percorso normale.
- **Esempio da realizzare:** Job import con heartbeat, checkpoint e cancellazione cooperativa; verificare startup, registrare failure e rendere retry idempotente.
- **Visual proposto:** Macchina a stati del processo con failure/retry e cleanup.
- **Evidenza dagli esercizi:** Q4, Q19, Q20. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [JOB (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob); [Transaction Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.1/5 — Accounts for system limits

Stato: circa 94 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Mancano limiti concreti verificati e strategia oltre il limite; distinguere caratteri/byte, string length, encoded global reference e subscript depth.
- **Esempio da realizzare:** Esempio stringa grande→stream, global key troppo lungo→chiave surrogate, molti job→pool; tabella release/fonte/limite senza inventare portata licensing.
- **Visual proposto:** Tabella limite/sintomo/redesign con link ufficiale e versione.
- **Evidenza dagli esercizi:** Q12, Q16, Q19. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [General System Limits](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_appx_limits); [JOB (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_cjob); [Transaction Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T4.2 — T4.2: Writes Secure Code

File da modificare: `IRIS Development Professional Study Pack/T4 - Code/T4.2 - Writes Secure Code/study.md`.

#### T4.2/1 — Protects stored data with encryption

Stato: circa 138 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Manca un uso applicativo completo delle API gestite di cifratura e matrice database/field/journal/audit/backup/file; gestione chiavi per restore.
- **Esempio da realizzare:** Caso valore recuperabile via API documentata AESCBCManagedKeyEncrypt/decrypt e controllo errori; workflow key file→activation→database e restore autorizzato; limitarsi all'integrazione delle API esistenti.
- **Visual proposto:** Mappa ciclo dati e custodia chiavi; nessuna analisi degli algoritmi.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q7, Q8, Q9, Q28. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Data-Element Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dee); [Using Encrypted Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dbmgmt); [Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.2/2 — Connects securely to external systems

Stato: circa 103 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Mancano configurazione outbound %Net.HttpRequest HTTPS/SSLConfiguration, trust/name validation e credenziali adapter.
- **Esempio da realizzare:** Chiamata HTTPS configurata, controllare %Status e HTTP code; distinguere CA trust e mutual TLS; produzione usa Credentials attese dall'adapter; niente secret nel sorgente.
- **Visual proposto:** Flusso client TLS→server e tabella configurazione/identità/secret.
- **Evidenza dagli esercizi:** Q4, Q10, Q11, Q12, Q29. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Data-Element Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dee); [Using Encrypted Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dbmgmt); [Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.2/3 — Prevents SQL injection

Stato: circa 97 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Manca una comparazione inseguro/sicuro e limiti del binding per identifier/order direction; LIKE pattern è un valore.
- **Esempio da realizzare:** Ricerca Products Name LIKE ? con wildcard nel valore e ID typed; scelta tabella/colonna mappata ad allow-list fissa, least privilege e validazione business.
- **Visual proposto:** Percorso input→validation→allow-list struttura/bind valore→execute.
- **Evidenza dagli esercizi:** Q2, Q13, Q14, Q15. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Using Dynamic SQL](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSQL_dynsql). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.2/4 — Prevents remote code execution

Stato: circa 100 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Mancano confini tra dato e comportamento per XECUTE, indirection e dynamic dispatch; encoding HTML dipende dal contesto.
- **Esempio da realizzare:** Sostituire request class/method arbitrario con mappa di azioni fisse e argomenti validati; esempio output text-node con encoding; trattare solo prevenzione e codice applicativo sicuro.
- **Visual proposto:** Diagramma request→action allow-list→handler fisso; matrice contesti output/encoding.
- **Evidenza dagli esercizi:** Q3, Q16, Q17, Q18, Q19. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [$XECUTE (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fxecute); [Securing REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_securing); [$ZCONVERT (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_fzconvert). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.2/5 — Applies the IRIS security model

Stato: circa 89 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Mancano percorso users→roles→resources→permissions, %DB/%Service/%Admin/custom e autorizzazione sul singolo record.
- **Esempio da realizzare:** Ruoli Physician/Nurse/Billing, risorsa App_MyApp senza % riservato, Security.Check all'ingresso e relazione clinica sul paziente; audit senza dati sensibili.
- **Visual proposto:** Matrice ruoli×operazioni×risorse e decisione record-level.
- **Evidenza dagli esercizi:** Q4, Q20, Q21, Q22, Q23, Q24, Q25, Q26, Q27. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Data-Element Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dee); [Using Encrypted Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dbmgmt); [Encryption](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T4.3 — T4.3: Ensures Data Integrity

File da modificare: `IRIS Development Professional Study Pack/T4 - Code/T4.3 - Ensures Data Integrity/study.md`.

#### T4.3/1 — Relates journaling to transactions

Stato: circa 95 parole nelle note aggiuntive; sezioni fonte 1, 2.

- **Lacuna/obiettivo:** Manca la matrice journal on/off×transaction in/out×IRISTEMP/local/process-private e lettura dei marker; flush e commit distinti.
- **Esempio da realizzare:** Traccia SET locali/global, TSTART/rollback/crash: journal entries rimangono, recovery annulla incompleti; non dire che qualunque storage è sempre journaled in transazione.
- **Visual proposto:** Tabella journaling/rollback/recovery e timeline journal→commit→crash.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q7, Q15, Q16, Q17, Q19, Q24. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Transaction Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp); [TROLLBACK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback); [TCOMMIT (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.3/2 — Controls journal volume

Stato: circa 96 parole nelle note aggiuntive; sezioni fonte 3.

- **Lacuna/obiettivo:** Manca una riduzione motivata delle scritture e confronto N transazioni contro batch, con tradeoff lock/atomicità/recovery.
- **Esempio da realizzare:** 1000 update ripetuti contro final state e batch: stimare operazioni, misurare journal bytes e latenza; niente disabilitazione journaling dei dati critici né soglie universali.
- **Visual proposto:** Tabella writes/marker/journal volume/lock duration con dati dichiarati illustrativi.
- **Evidenza dagli esercizi:** Q2, Q8, Q9, Q21. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Journaling Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal); [TROLLBACK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.3/3 — Manages transactions

Stato: circa 103 parole nelle note aggiuntive; sezioni fonte 4.

- **Lacuna/obiettivo:** Manca la traccia di $TLEVEL e ownership del caller nei nested; errore status non equivale a exception, lock e commit distinti.
- **Esempio da realizzare:** Outer+inner con TCOMMIT/TROLLBACK/TROLLBACK 1; entryLevel e cleanup solo dei livelli posseduti, check %Status; input utente fuori dalla transazione.
- **Visual proposto:** Timeline livelli e tabella valori dopo ogni istruzione, compreso outer rollback dopo inner commit.
- **Evidenza dagli esercizi:** Q3, Q10, Q11, Q13, Q14, Q18, Q25, Q26. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Transaction Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp); [TROLLBACK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback); [TCOMMIT (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.3/4 — Recognizes rollback behavior

Stato: circa 91 parole nelle note aggiuntive; sezioni fonte 5.

- **Lacuna/obiettivo:** Mancano processo/non-interactive termination, network disconnect, crash recovery e stato non transazionale; remote side effects non sono annullati dal rollback DB.
- **Esempio da realizzare:** Errore HTTP dopo update: status+HTTP check, rollback del proprio scope, idempotency/compensation esterna; distinguere locali/file, connection loss e vera terminazione processo.
- **Visual proposto:** Matrice evento→process lifecycle→transaction outcome→cleanup e swimlane DB/remote.
- **Evidenza dagli esercizi:** Q4, Q12, Q17, Q18, Q20, Q22, Q23, Q24. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [Transaction Processing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GAPPS_tp); [TROLLBACK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctrollback); [TCOMMIT (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_ctcommit). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

### T4.4 — T4.4: Implements Concurrency Controls

File da modificare: `IRIS Development Professional Study Pack/T4 - Code/T4.4 - Implements Concurrency Controls/study.md`.

#### T4.4/1 — Explains application locks

Stato: circa 100 parole nelle note aggiuntive; sezioni fonte 1.

- **Lacuna/obiettivo:** Mancano contatori incrementali, advisory convention, timeout/$TEST, gerarchia e shared/exclusive compatibility.
- **Esempio da realizzare:** Due processi sullo stesso lock e un writer che lo ignora; LOCK normale/+/-/senza argomenti, acquisizione ripetuta e rilascio bilanciato, #S e ^$LOCK.
- **Visual proposto:** Tabella compatibilità e ledger processo/lock/count/esito.
- **Evidenza dagli esercizi:** Q1, Q5, Q6, Q7, Q8, Q13, Q15, Q17, Q20, Q23, Q26. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [LOCK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock); [^$LOCK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_slock). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.4/2 — Uses locks safely

Stato: circa 95 parole nelle note aggiuntive; sezioni fonte 2.

- **Lacuna/obiettivo:** Mancano deadlock timeline, deferred unlock contro #I, concorrenza oggetti e optimistic revalidation atomica.
- **Esempio da realizzare:** A→B contro B→A; ordine comune e timeout; shared read poi esclusivo con recheck version prima dello write, gestione conflitto; DEFAULTCONCURRENCY verificato per release.
- **Visual proposto:** Timeline due processi e timeline lock release al boundary transazionale.
- **Evidenza dagli esercizi:** Q2, Q9, Q10, Q18, Q21, Q22, Q24, Q25, Q27, Q29. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [LOCK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock); [Object Concurrency Options](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_concurrency). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

#### T4.4/3 — Chooses row and table locking

Stato: circa 106 parole nelle note aggiuntive; sezioni fonte 3, 4.

- **Lacuna/obiettivo:** Mancano confronto row/table/isolation, SQL escalation contro #E ObjectScript e Work Queue Manager presente nella fonte/quiz ma non KSA.
- **Esempio da realizzare:** SQL LOCK table IN EXCLUSIVE MODE e batch concorrente; due processi per dirty read/isolation. Sottosezione supplementare WQM Initialize/Queue/Sync, callback per-worker, status/errorlog e unità indipendenti; verificare firme, niente WaitForComplete(timeout) inventato.
- **Visual proposto:** Matrice row/table/isolation; diagramma coordinator→workers con Setup/Teardown per worker e Sync finale.
- **Evidenza dagli esercizi:** Q3, Q4, Q11, Q12, Q14, Q16, Q19, Q28, Q30, Q31, Q32, Q33, Q34. Nell’appendice è riportato il concetto atteso per ciascuna domanda.
- **Punto di partenza ufficiale:** [LOCK (SQL)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RSQL_lock); [Object Concurrency Options](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GOBJ_concurrency); [LOCK (ObjectScript)](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=RCOS_clock). Gli altri riferimenti sono nelle spiegazioni dei quiz associati.

## Esecuzione e controlli richiesti all'agente implementatore

1. Salvare inventario iniziale di file e modifiche dell'utente, leggere source-audit/question-audit e il manifest. Non reimportare i quiz grezzi. L'importer ricostruisce solo Source Theory; non deve essere usato per modificare Detailed Notes.
2. Affrontare i chiarimenti P0 con documentazione della versione. Per ogni scheda scrivere in inglese il caso, il walkthrough, il risultato e il controesempio. Tenere una checklist delle 62 schede con stato scritto/verificato/figura/quiz coverage.
3. Preparare dataset piccoli condivisi (Patient/Address, Order/Customer, Account/Ledger) con definizioni complete e nomi coerenti. Dichiarare cosa è pseudocodice e cosa è pronto da eseguire. Verificare gli error path, non soltanto il percorso felice.
4. Realizzare le figure indicate dove migliorano la spiegazione, possibilmente riusando una figura su più sezioni correlate con rimandi espliciti. Registrare PNG, dimensioni, caption e alt nell'infrastruttura già presente; verificare Gallery e PDF. Nessuna immagine di questa lista è stata prodotta in questa consegna.
5. Controllare ogni riga dell'appendice: il concetto della domanda deve risultare spiegato prima di Practice, con definizioni e prerequisiti; integrare anche il perché dei distrattori importanti usando `feedback.alternatives`. Non basta un link alla risposta. Questa mappa copre tutti i 382 ID; una domanda può richiedere più sezioni.
6. Eseguire `node --test tutor/*.test.mjs`, `node --check tutor/app.mjs`, `node --check tutor/content.mjs` e `git diff --check`. Per prove API, usare un IRIS della release dichiarata se disponibile; documentare limiti altrimenti.
7. Verificare in browser il caricamento di entrambi i corsi, teoria fonte fuori da Full explanation e integrazione dentro, codice/tabelle/link/figure, ricerca di termini presenti solo nella fonte, navigazione delle 62 sezioni, Practice/Review e persistenza. Controllare 320/390/768/1440 CSS px, temi chiaro/scuro, tastiera e PDF capitolo/completo. Non presentare i test Node come sostituto della verifica browser.
8. Confrontare i 14 Source Theory con il manifest per confermare che gli approfondimenti non abbiano modificato la fonte. Confermare 14 capitoli/62 posizioni, 382 domande e ID invariati, import/export compatibile. Terminare con una consegna che elenca schede completate e limiti reali, senza pubblicare automaticamente.

## Appendice — copertura domanda per domanda

Le seguenti righe derivano dalle **risposte attive revisionate**, non dalle chiavi grezze del sito. Il testo completo di domanda, tutte le opzioni, ragionamento, esempi e riferimenti si trovano nei `quiz.md` del capitolo e in `practice-feedback.json`; le correzioni sono in `question-audit.json`. Le sintesi qui sotto sono troncate quando lunghe e servono da indice di copertura, non da materiale didattico finale. L'assegnazione delle sezioni è il piano editoriale da seguire e verificare nella stesura.

### Esercizi T1.1

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T1.1/1, T1.1/3 | A data move or copy; changing the mapping does not migrate existing global nodes |
| Q2 | T1.1/4 | Mirror the IRIS database and plan a separate replication and recovery path for external files |
| Q3 | T1.1/2, T1.1/5 | Choose a scaling design after measuring the workload and identify whether more compute, ECP, sharding, or another approach fits |
| Q4 | T1.1/10 | Grant the service identity only required resources and enforce caller and record-level business authorization |
| Q5 | T1.1/1 | Create separate databases for each tenant and map each to a dedicated namespace |
| Q6 | T1.1/1 | A custom database for application code / A custom database for application data |
| Q7 | T1.1/1, T1.1/3 | Use global mappings to map specific lookup globals from a shared database into each namespace |
| Q8 | T1.1/1, T1.1/4 | Use a Mirror Async Reporting member to query production data |
| Q9 | T1.1/2 | Use multiple smaller databases instead of one large monolithic database / Plan for horizontal sharding of data across databases based on access patterns / Implement data archival strategies to move historical data to separate databases |
| Q10 | T1.1/2, T1.1/5 | Plan for SSD-based storage with enterprise-grade NVMe drives to handle increased IOPS |
| Q11 | T1.1/2 | Maximum database size (on database properties) |
| Q12 | T1.1/1, T1.1/2 | Different data retention and archival requirements for different data types / Distinct backup/restore schedules based on data criticality / Independent scalability requirements for different functional areas / Security requirements mandating physical separation of sensitive data |
| Q13 | T1.1/1, T1.1/3 | Map only the specific global ^ProductCatalog from the shared database |
| Q14 | T1.1/1, T1.1/3 | All namespaces will see the same data in ^Utils regardless of which namespace updates it / Updates to ^Utils from any mapped namespace affect all namespaces / Global mappings can select a first-subscript range, with an inclusive lower bound and an exclusive upper bound |
| Q15 | T1.1/3 | Use first-subscript ranges [1900,2020) for the archive database and [2020,10000) for the active database |
| Q16 | T1.1/3 | ^Customer(customerID,attribute) - entity-specific globals with natural keys |
| Q17 | T1.1/4 | Application data databases containing transactional data / Application code databases containing class definitions |
| Q18 | T1.1/4 | Planning for potential data loss up to the async member's journal lag |
| Q19 | T1.1/4 | Mirror both databases in the same mirror set for consistent failover |
| Q20 | T1.1/4 | Place journal files and database files on separate storage failure domains where feasible / Each mirrored database increases network bandwidth requirements between mirror members |
| Q21 | T1.1/5 | Global buffer cache size on application servers |
| Q22 | T1.1/5 | Process capacity and licensing requirements for the actual connection and application model / Global buffer pool size relative to working set size / ECP network MTU size and latency for distributed architectures / Lock table size for concurrent transaction workloads |
| Q23 | T1.1/2, T1.1/5 | Implement ECP with multiple application servers and a shared database server |
| Q24 | T1.1/2, T1.1/5 | Stateless application servers using ECP to access shared database servers |
| Q25 | T1.1/6 | Plan and test every module against the upgraded instance; separate databases do not create independent engine versions |
| Q26 | T1.1/6 | Separating application code databases from data databases / Using global mappings instead of hard-coded cross-namespace references / Maintaining detailed documentation of database dependencies and mappings / Keeping IRIS system databases (IRISSYS, IRISLIB) without custom modifications |
| Q27 | T1.1/6 | Follow the documented mirror upgrade procedure, upgrade the backup, and perform the prescribed controlled failover |
| Q28 | T1.1/6 | Having separate databases allows isolated testing and restore from backup if issues arise |
| Q29 | T1.1/7 | Requirements to protect database blocks at rest / Requirements to protect particular sensitive field values / Requirements for physical separation of sensitive data for access control / Audit logging requirements for all data access operations |
| Q30 | T1.1/7 | Enable IRIS database encryption and manage the required encryption keys |
| Q31 | T1.1/7 | Create separate databases for financial and medical data with resource-level security |
| Q32 | T1.1/7 | Configuring a separate audit database to store audit records / Using triggers or code to write audit records for critical operations / Enabling system-wide audit logging in IRIS |
| Q33 | T1.1/8 | Use separate databases for message storage, production configuration, and application data |
| Q34 | T1.1/8 | Implementing automated message purging after the retention period / Using high-performance storage (SSD) for the message database due to write volume / Ensuring adequate disk volume capacity for 30 days of message storage |
| Q35 | T1.1/5, T1.1/8 | Increase global buffer cache to reduce queue read/write latency |
| Q36 | T1.1/8 | Deploy versioned production code independently of runtime message data, while handling environment settings separately |
| Q37 | T1.1/9 | BI queries may consume significant CPU and memory, impacting transaction processing |
| Q38 | T1.1/4, T1.1/9 | Copy or restore the production database to a separate IRIS instance for BI queries / Use database mirroring with BI queries directed to the async mirror member / Schedule BI ETL jobs during off-peak hours to a separate analytics database |
| Q39 | T1.1/4, T1.1/9 | A reporting async mirror member, with monitored journal transfer and dejournaling lag |
| Q40 | T1.1/9 | Avoid the delay of the periodic ETL pipeline; actual freshness still depends on the query and analytics design |
| Q41 | T1.1/9 | iKnow domain storage requires additional database space for indexed text / iKnow processing is CPU-intensive and may require dedicated application servers / iKnow indexing can generate significant journal data during initial builds |

### Esercizi T1.2

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T1.2/1 | A serial class embedded in the persistent object |
| Q2 | T1.2/2 | Bitmap index |
| Q3 | T1.2/4 | A global binary stream |
| Q4 | T1.2/5 | The application still needs to validate field type, range and authorization |
| Q5 | T1.2/1 | %RegisteredObject provides in-memory objects without automatically supplying database persistence / %SerialObject data is stored within the same database record as its parent class / An ordinary concrete %Persistent class with SQL projection enabled exposes its stored extent as an SQL table |
| Q6 | T1.2/1 | Create Address as a %SerialObject class embedded in the Patient class |
| Q7 | T1.2/2 | Index SSNIdx On SSN [ Unique ]; |
| Q8 | T1.2/2 | A Status property with values 'Active', 'Inactive', 'Pending' (3 distinct values) / A Gender property with values 'M', 'F', 'Other' (3 distinct values) |
| Q9 | T1.2/2 | Create a compound index on (LastName, FirstName) |
| Q10 | T1.2/3 | Inspect the compiled storage definition; generated names may be hashed and storage may be customized |
| Q11 | T1.2/3 | An ordinary SQL-projected persistent class can expose the same stored data through SQL and object access / With the default row-oriented object storage, property values are commonly encoded in global nodes as lists |
| Q12 | T1.2/3 | Inspect the compiled storage definition DataLocation, then account for namespace mappings |
| Q13 | T1.2/4 | %Stream.GlobalBinary |
| Q14 | T1.2/4 | When the required value may exceed the supported scalar string length / When storing very large text or binary data that benefits from chunked access / When storing data that needs to be accessed via SQL BLOB/CLOB operations |
| Q15 | T1.2/4 | ReportText handles character encoding and translation; ReportPDF stores raw binary data |
| Q16 | T1.2/4 | %Stream.GlobalBinary for transactional documents, %Stream.FileBinary for non-transactional large files |
| Q17 | T1.2/5 | %DynamicObject |
| Q18 | T1.2/5 | {}.%FromJSON(jsonString) / ##class(%DynamicObject).%FromJSON(jsonString) / Set obj = {}.%FromJSON(stream) |
| Q19 | T1.2/5 | "John" as a string |
| Q20 | T1.2/5 | %Library.DynamicObject |
| Q21 | T1.2/5 | JSON_TABLE() in the FROM clause, mapping JSON values into relational columns / JSON_OBJECT() to construct a JSON object from SQL values / JSON_ARRAY() to construct a JSON array from SQL values |
| Q22 | T1.2/2 | The existing standard Email index can support the anchored prefix; inspect the plan to see whether it is chosen |
| Q23 | T1.2/1 | %Persistent - standard database storage |
| Q24 | T1.2/5 | Outputs: banana |
| Q25 | T1.2/2 | Bitmap index on Status (low cardinality) / Standard index on CustomerID (frequently queried) / Compound index on (OrderDate, Status) for date-range queries with status filter |
| Q26 | T1.2/5 | Set patient.address.city = "Boston" (direct assignment) / Do patient.address.%Set("city","Boston") (nested access) |
| Q27 | T1.2/2 | The exact size requires actual ID distribution, storage characteristics and measurement; cardinality alone is insufficient |
| Q28 | T1.2/1 | %SerialObject data is embedded in the parent object's global structure |
| Q29 | T1.2/5 | Parse JSON string into %DynamicObject and map properties to persistent class instances / Store the entire JSON response in a %DynamicObject property for flexible schema / Use %JSON.Adaptor to automatically serialize/deserialize persistent objects to/from JSON / Store JSON as plain text in %String… |

### Esercizi T1.3

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T1.3/1 | MDX over an appropriate analytical model |
| Q2 | T1.3/2 | In a transaction that checks each operation and rolls back if any required step fails |
| Q3 | T1.3/3 | Compare the plan and runtime statistics for representative common and rare values |
| Q4 | T1.3/3 | Data volume and growth / Concurrent users and transaction size / Query patterns and data distribution |
| Q5 | T1.3/1 | MDX queries against a Business Intelligence cube |
| Q6 | T1.3/1 | Object access is preferred for single-record transactional operations with business logic / SQL is optimal for set-based operations across multiple records / Object access automatically handles swizzling for lazy loading of related objects |
| Q7 | T1.3/1, T1.3/2 | Object access as shown above for transactional operations |
| Q8 | T1.3/1 | Execute a SQL SELECT with GROUP BY clauses for aggregations |
| Q9 | T1.3/2 | The code above is correct - %New(), set properties, %Save(), check status |
| Q10 | T1.3/2 | %Save() returns a %Status value indicating success or failure / %Save() automatically saves embedded objects, collections, and streams / %Save() executes atomically - it either saves everything or rolls back completely / %Save() calls %OnBeforeSave() and %OnAfterSave() callback methods |
| Q11 | T1.3/1, T1.3/2 | The code is correct - swizzling automatically loads the Company object when accessed |
| Q12 | T1.3/2 | Concurrency 0 means no locking - maximum performance but no atomic write guarantees |
| Q13 | T1.3/3 | Keep transactions short with narrow scope to minimize lock duration / Higher concurrency levels provide stronger isolation but increase lock contention / Swizzling can trigger cascading lock acquisitions on related objects |
| Q14 | T1.3/3 | Investigate excessive row access, including whether the plan uses an unsuitable table scan |
| Q15 | T1.3/3 | Inspect the IRIS query plan and statistics, then evaluate suitable indexes with representative data |
| Q16 | T1.3/3 | Data volume impacts query performance through index selection and table scan costs / Concurrent user counts affect lock contention and transaction throughput / Performance metrics (prepare/execute time, globals, disk I/O) enable capacity planning / The SQL query optimizer generates plans based on… |

### Esercizi T2.1

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T2.1/1 | A client-side workspace connected to a server |
| Q2 | T2.1/4 | Use routine profiling such as ^%SYS.MONLBL, then confirm findings under the representative workload |
| Q3 | T2.1/3 | A Docker Compose file |
| Q4 | T2.1/6 | Use an explicitly monitored background-work pattern with durable status and idempotent retry behavior |
| Q5 | T2.1/1 | Whether developers need to work with source files stored locally on their workstations or directly on the IRIS server |
| Q6 | T2.1/1 | InterSystems ObjectScript / InterSystems Server Manager |
| Q7 | T2.1/1 | Open the server namespace as an isfs:// workspace folder |
| Q8 | T2.1/1 | {"host":"192.168.1.100","port":52773,"username":"developer","ns":"MYAPP","active":true} |
| Q9 | T2.1/2 | To pause execution at that line, allowing you to inspect variable values and step through code |
| Q10 | T2.1/2 | Setting breakpoints on ObjectScript code lines / Viewing and modifying local variable values during execution / Stepping over, into, and out of method calls / Watch expressions to monitor specific variables or expressions |
| Q11 | T2.1/2 | To configure debugging launch configurations and attach settings |
| Q12 | T2.1/3 | The first number is the host port, the second is the container port |
| Q13 | T2.1/3 | volumes: to persist database files and share source code / environment: to pass supported container environment settings, without committing secrets / networks: to enable communication between IRIS and other services / command: to customize IRIS startup parameters |
| Q14 | T2.1/3 | volumes: - ./src:/home/irisowner/src |
| Q15 | T2.1/3 | --password-file /run/secrets/iris-password |
| Q16 | T2.1/4 | Management Portal |
| Q17 | T2.1/4 | SQL query execution and routine viewer / SQL query execution and schema browser / System configuration and monitoring |
| Q18 | T2.1/4 | Start the Terminal from the InterSystems launcher, or run "iris session <instance>" from the host shell |
| Q19 | T2.1/5 | %CSP.Documatic |
| Q20 | T2.1/5 | Inline comments in ObjectScript code using // / Class descriptions using /// comments preceding the class definition / Method documentation using /// comments / Separate README files in the repository / Documenting parameter purposes and default values |
| Q21 | T2.1/5 | /// This method calculates the total ClassMethod CalculateTotal() As %Numeric |
| Q22 | T2.1/6 | JOB |
| Q23 | T2.1/6 | JOB ImportData^DataLoader(filename) |
| Q24 | T2.1/6 | The background job runs in a separate process with its own memory space / Use an explicit shared-state or inter-process communication mechanism for ongoing coordination / You can specify job parameters like namespace and process priority / Error handling in the background job should be implemente… |
| Q25 | T2.1/6 | $TEST |
| Q26 | T2.1/6 | In the job: SET ^JobStatus($JOB) = "Processing record " _ recordNum |
| Q27 | T2.1/6 | JOB routine^package(params):("MYAPP") |
| Q28 | T2.1/3 | Define separate services for each component and use networks to connect them |
| Q29 | T2.1/1 | objectscript.conn - defines server connections / objectscript.export - configures code export settings / Server connection profiles managed by the InterSystems Server Manager extension |
| Q30 | T2.1/2 | {"type": "objectscript", "request": "attach"} |
| Q31 | T2.1/6 | JOB ProcessData^DataHandler(param1, param2, param3) |
| Q32 | T2.1/1 | Define named server profiles and select the intended server and namespace for each workspace / Share nonsecret workspace settings and use the extension credential handling for authentication / Set up .gitignore to exclude sensitive connection information / Configure isfs:// URI scheme for server-… |
| Q33 | T2.1/3 | To specify a CPF file containing configuration changes that will be merged with the default configuration |
| Q34 | T2.1/6 | Implement a polling mechanism that checks a global or file for job status updates |

### Esercizi T2.2

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T2.2/2 | Apply environment-specific, reviewed configuration merge files |
| Q2 | T2.2/3 | Extend %UnitTest.TestCase and add test methods |
| Q3 | T2.2/6 | Compile and test against representative existing data / Check old and new client compatibility during the rollout / Validate the target configuration and required permissions |
| Q4 | T2.2/4 | Integration tests covering dependency failure and response validation |
| Q5 | T2.2/1 | Build a derived IRIS container image with the application code and required dependencies |
| Q6 | T2.2/1 | Build application code into the container image during the Docker build process / Use CPF merge files to apply environment-specific configurations at runtime / Use supported environment settings to supply documented startup configuration inputs |
| Q7 | T2.2/1 | Use Kubernetes ConfigMaps and CPF merge files to apply environment-specific settings |
| Q8 | T2.2/2 | Memory settings such as gmheap and global buffers / Application-specific namespace and database architecture |
| Q9 | T2.2/2 | ISC_CPF_MERGE_FILE=/config/merge.cpf iris start IRIS |
| Q10 | T2.2/2 | [config] section for system-wide settings / [Databases] section for database file locations / [Namespaces] section for application namespace configuration / [Startup] for documented startup settings such as PasswordHash / [ECPServers] section for distributed cache configuration |
| Q11 | T2.2/3 | The test does not clean up created data, potentially affecting other tests |
| Q12 | T2.2/3 | OnBeforeAllTests() - runs once before all tests in the class / OnAfterAllTests() - runs once after all tests in the class / OnBeforeOneTest() - runs before each individual test method / OnAfterOneTest() - runs after each individual test method |
| Q13 | T2.2/3 | Configure ^UnitTestRoot, execute %UnitTest.Manager.RunTest() with documented arguments, inspect test results and explicitly set CI failure status |
| Q14 | T2.2/3 | $$$AssertEquals(arg1, arg2, test_description) / $$$AssertSuccess(test_description) / $$$AssertStatusOK(arg1, test_description) / $$$AssertTrue(arg1, test_description) |
| Q15 | T2.2/3 | Executes already loaded test classes without loading or deleting them |
| Q16 | T2.2/4 | Sending HTTP requests to the REST service and verifying the database state changes |
| Q17 | T2.2/4 | Use test doubles (mocks/stubs) for external service dependencies / Create dedicated test databases that are reset before each test run / Use WireMock or similar tools to simulate external HTTP services / Implement test data builders to create consistent test scenarios |
| Q18 | T2.2/4 | %UnitTest.TestProduction for production testing with trace analysis |
| Q19 | T2.2/4 | Run integration tests against a temporary IRIS instance created per build / Use Docker Compose to spin up IRIS and dependent services for testing / Run independent integration tests in parallel with isolated state and adequate resources / Implement integration tests as part of the deployment veri… |
| Q20 | T2.2/5 | Performance tests using tools like Apache JMeter or Gatling with percentile assertions |
| Q21 | T2.2/5 | Security: use static checks to identify potentially unsafe SQL construction for further investigation / Performance - database query response time under concurrent load / Maintainability - code complexity metrics and technical debt analysis / Scalability - testing horizontal scaling with load bal… |
| Q22 | T2.2/5 | Static code analysis to detect unsafe dynamic SQL construction patterns |
| Q23 | T2.2/5 | Implement load testing with 100 concurrent users and assert query response times |
| Q24 | T2.2/5 | Validate that Role-Based Access Control (RBAC) is enforced correctly / Test that audit logging captures security-relevant events / Verify that encryption is properly configured for sensitive data at rest / Test authentication mechanisms against common attack vectors |
| Q25 | T2.2/6 | Create a hotfix branch, test in Staging, deploy to Production, then merge back to main branch |
| Q26 | T2.2/6 | The criticality and risk level of the change being deployed / The time of day and business operating hours / The availability of rollback mechanisms (backups, blue-green deployment) / The testing coverage and pass rate in lower environments |
| Q27 | T2.2/2 | Parameterize supported merge inputs using the documented environment-variable mechanism, then validate the resolved target paths |
| Q28 | T2.2/6 | Data migration scripts must be tested and may require downtime or blue-green deployment |
| Q29 | T2.2/6 | Blue-green deployment - switch traffic between two identical environments / Canary deployment - gradually roll out to a subset of users first / Feature flags - enable/disable features without redeployment / Rolling deployment - gradually update instances one at a time |
| Q30 | T2.2/6 | Version the exported production source and deploy its required dependencies and environment-specific settings explicitly |
| Q31 | T2.2/6 | Application source code (.cls, .mac, .int files) / CPF merge files for environment-specific configuration / Unit and integration test code / Deployment automation scripts and Dockerfiles |
| Q32 | T2.2/6 | Run a suite of smoke tests that verify critical functionality |
| Q33 | T2.2/1 | Load and compile code during the Docker build using iris session commands |
| Q34 | T2.2/6 | Prepare a recoverable data backup or recovery point appropriate to the change before production deployment / Use versioned immutable application artifacts, with a separate durable-data and migration plan / Maintain detailed deployment runbooks and automation scripts / Test rollback procedures reg… |

### Esercizi T2.3

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T2.3/1 | Version source files and make the import/compile workflow explicit |
| Q2 | T2.3/2 | Review schema and data effects, test against representative data and plan migration/recovery |
| Q3 | T2.3/1 | Compare and resolve the source diff, then compile and test the merged result |
| Q4 | T2.3/2 | Successful compilation and appropriate tests in the intended namespace |
| Q5 | T2.3/1 | Client-side workflows version local source files; server-side workflows can invoke configured %Studio.SourceControl integration inside IRIS |
| Q6 | T2.3/1 | GetDoc - Retrieves source code content for a specified file / PutDoc - Updates or creates source code files remotely / GetModifiedDocNames - Returns file names with hash values for change detection / Compile - Compiles specified source code files |
| Q7 | T2.3/1 | The Source Code File REST API |
| Q8 | T2.3/1 | Before save - allows validation before a class is saved / After compile - allows logging or integration after successful compilation / Before delete - allows prevention of unauthorized deletions / Check-in/check-out operations - manages version control state |
| Q9 | T2.3/1 | Implement a hybrid approach with client-side Git for modern workflows and server-side hooks for validation and logging |
| Q10 | T2.3/2 | The Class Compiler |
| Q11 | T2.3/2 | Use the Import directive at the top of the class to specify search packages / Use fully qualified class names in all references / Use explicit dependency declarations such as DependsOn or CompileAfter where compilation ordering requires them |
| Q12 | T2.3/2 | Test the import and compilation against representative data in a non-production environment, and verify migration and recovery |
| Q13 | T2.3/2 | Load the required source set and compile it using documented options / Capture the compilation output and deployment log / Check returned status and compilation errors |
| Q14 | T2.3/2 | Retain versioned deployable source, recoverable data backups, and a tested schema migration/recovery plan |

### Esercizi T3.1

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T3.1/1 | Embedded Python |
| Q2 | T3.1/2 | The Python DB-API driver |
| Q3 | T3.1/2 | Whether Python runs in the IRIS process or across a client boundary / Runtime and package deployment ownership / Required IRIS feature access and security model |
| Q4 | T3.1/1 | The configured server Python runtime and package installation path |
| Q5 | T3.1/1 | ClassMethod Analyze() As %Status [ Language = python ] |
| Q6 | T3.1/1 | The iris module provides access to IRIS globals via iris.gref() / The iris module supports transaction control with iris.tstart() and iris.tcommit() |
| Q7 | T3.1/1 | import iris test = iris.cls("User.Test") byref = iris.ref(None) test.bar(byref) result = byref.value |
| Q8 | T3.1/1 | The %Service_CallIn service is not enabled |
| Q9 | T3.1/1 | Creating SQL stored procedures and functions in Python / Augmenting existing IRIS classes with Python methods / Reading and writing globals directly from Python |
| Q10 | T3.1/2 | DB-API - for external SQL client access |
| Q11 | T3.1/2 | Use the Python Gateway/external-server interface; use PEX when implementing supported production components |
| Q12 | T3.1/2 | Embedded Python eliminates network latency through in-process execution |
| Q13 | T3.1/2 | Native API for Python |
| Q14 | T3.1/1 | Embedded Python - by writing Python methods in IRIS classes |
| Q15 | T3.1/1 | iris._Regex.Matcher / iris.cls('%Regex.Matcher') |
| Q16 | T3.1/1 | The integer 1 |
| Q17 | T3.1/1 | result = iris.execute('return $zversion') |
| Q18 | T3.1/1 | Python exceptions automatically propagate to ObjectScript and can be caught in TRY-CATCH blocks / Python exceptions are wrapped as %Exception.PythonException in ObjectScript / ObjectScript $zerror is populated with the Python exception details |
| Q19 | T3.1/1 | sql = iris.sql.prepare('SELECT * FROM Sample.Person'); rs = sql.execute() |
| Q20 | T3.1/1 | Use ##class(%SYS.Python).Bytes(data) to wrap the binary data |
| Q21 | T3.1/1 | Use 'self' to access instance properties and methods / Use iris.cls(__name__) for current-class members; supported newer releases also provide short class-reference syntax / Instance properties are accessed as self.PropertyName |
| Q22 | T3.1/1 | To the Terminal (console) where IRIS is running |
| Q23 | T3.1/1 | p = iris.cls('Sample.Person')._New(); p.Name = 'Smith'; sc = p._Save() |
| Q24 | T3.1/1 | iris.system.Process.SetNamespace('SAMPLES') |

### Esercizi T3.2

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T3.2/1 | TLS with certificate validation / Authentication with a dedicated least-privilege IRIS identity / A SQL privilege and business-authorization review |
| Q2 | T3.2/1 | Certificate and server-identity validation |
| Q3 | T3.2/1 | Grant only the required query permissions |
| Q4 | T3.2/1 | Client trust material, certificate chain/identity, server TLS configuration and driver settings |
| Q5 | T3.2/1 | The certificate in the client's trust store does not match the server's identity |
| Q6 | T3.2/1 | 10 |
| Q7 | T3.2/1 | setServerName(String host) / setConnectionSecurityLevel(10) / setPortNumber(int port) / setDatabaseName(String namespace) |
| Q8 | T3.2/1 | In the Windows Registry under HKLM\SOFTWARE\ODBC |
| Q9 | T3.2/1 | Authentication Method = 2 / Security Level = 10 / SSL Server Name = <configuration-name> |
| Q10 | T3.2/1 | odbcinst |
| Q11 | T3.2/1 | 2 |
| Q12 | T3.2/1 | ISC_SSLconfigurations |
| Q13 | T3.2/1 | Named DSNs use platform configuration: the Windows Registry or UNIX initialization files / File DSNs are stored as text files with a .dsn extension / DSN-less connections supply connection settings without requiring a previously named DSN / Windows system DSNs can be made available to multiple users |
| Q14 | T3.2/1 | ACCESSTOKEN=<token> |

### Esercizi T3.3

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T3.3/1 | Embedded SQL |
| Q2 | T3.3/1 | Map an approved external choice to a fixed allow-listed table identifier, and bind ordinary values |
| Q3 | T3.3/3 | Plans and runtime statistics for representative values and data distributions |
| Q4 | T3.3/6 | Embedded SQL does not itself enforce SQL privileges, so the application must authorize the operation |
| Q5 | T3.3/1 | Dynamic SQL, because queries can be constructed at runtime |
| Q6 | T3.3/1 | Its SQL is normally compiled on first execution; the containing routine receives syntax checking at routine compilation / SQL syntax is checked during routine compilation, while table/entity checks can be deferred until execution / It uses the &sql() syntax in ObjectScript code |
| Q7 | T3.3/1 | Either ? for positional parameters or :varname for named host variables |
| Q8 | T3.3/2 | Arrow syntax for navigating object references without explicit JOINs |
| Q9 | T3.3/2, T3.3/6 | SELECT privilege on the source table / SELECT privilege on the ID field of referenced tables / SELECT privilege on the referenced columns in target tables |
| Q10 | T3.3/2 | It changes optimization from 'fastest time to return all data' to 'fastest time to return first row' |
| Q11 | T3.3/2 | Use a Dynamic SQL input parameter (?) or a supported input host variable (:var), according to the execution interface |
| Q12 | T3.3/3 | To display the query execution strategy without actually running the query |
| Q13 | T3.3/3 | Table access methods (full table scan vs. index scan) / Which indexes are being used by the query / Join strategies (nested loop, hash join, merge join) / Selectivity values for predicates / Estimated row counts at each step |
| Q14 | T3.3/3 | The predicate is highly selective and will filter out most rows |
| Q15 | T3.3/3 | Set executemode=deferred, issue the query, then use SHOW STATEMENT |
| Q16 | T3.3/4 | Information about prepared SQL statements, including execution metadata and query plan |
| Q17 | T3.3/4 | Frequently-executed queries that might benefit from optimization / Which indexes are being utilized during query execution / Rarely-used queries that might be candidates for removal / Unused indexes that waste storage and maintenance overhead / Missing indexes that could improve query performance |
| Q18 | T3.3/5 | To gather statistics on map size, extent size, and field selectivity for the query optimizer |
| Q19 | T3.3/5 | After significant data loads that change data distribution / When query performance degrades unexpectedly / After schema changes that affect data distribution |
| Q20 | T3.3/5 | Dependent cached queries are recompiled to use changed tuning values; unchanged values do not require that recompilation |
| Q21 | T3.3/5 | The percentage of table rows to sample when gathering statistics |
| Q22 | T3.3/5 | %ALTER_TABLE administrative privilege / %ALTER privilege on the specific table |
| Q23 | T3.3/6 | ODBC connections, JDBC connections, Dynamic SQL, and SQL Shell |
| Q24 | T3.3/6 | It assumes applications using Embedded SQL implement their own authorization logic |
| Q25 | T3.3/6 | SELECT / INSERT / UPDATE / DELETE / REFERENCES |
| Q26 | T3.3/6 | Fine-grained control allowing SELECT privilege on specific columns rather than entire tables |
| Q27 | T3.3/6 | Use the %CHECKPRIV command |
| Q28 | T3.3/6 | SQL privileges implicitly grant related system privileges, but system privileges do not grant SQL privileges |
| Q29 | T3.3/6 | No privilege checking is performed; the application must handle authorization |
| Q30 | T3.3/6 | Use: GRANT SELECT ON Patient TO Billing WITH GRANT OPTION / The WITH GRANT OPTION allows Billing role members to grant SELECT to others |
| Q31 | T3.3/1 | Prepared statements are cached and reused, avoiding re-preparation overhead |
| Q32 | T3.3/3 | No suitable index exists, or the optimizer determined scanning is more efficient than index lookups |
| Q33 | T3.3/2 | Arrow syntax (->) for implicit joins / TOP clause with query optimization / Bitmap indexing for data warehousing / %CHECKPRIV for privilege verification |
| Q34 | T3.3/3 | Use Show Plan in the Management Portal SQL interface |

### Esercizi T3.4

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T3.4/1 | Specification-first REST service generation |
| Q2 | T3.4/2 | A separate gateway component that can monitor, control and govern HTTP API traffic |
| Q3 | T3.4/3 | TLS for transport and supported caller authentication / Authorization for operations and data scope / Input validation and parameterized database values |
| Q4 | T3.4/4 | The versioned API contract and consumer-facing examples/documentation |
| Q5 | T3.4/1 | %CSP.REST |
| Q6 | T3.4/1 | Using XData UrlMap block in the service class / Using the OpenAPI specification with spec-first approach |
| Q7 | T3.4/1 | XData UrlMap |
| Q8 | T3.4/1 | <Route Url="/patient/:id" Method="GET" Call="GetPatient"/> |
| Q9 | T3.4/1 | GET - retrieve resources / POST - create new resources / PUT - update existing resources / DELETE - remove resources / OPTIONS - describe communication options |
| Q10 | T3.4/1, T3.4/4 | OpenAPI 2.0 (Swagger), in the format supported by the IRIS generator |
| Q11 | T3.4/1, T3.4/4 | API contract is defined before implementation / Generation of dispatch code and initial implementation stubs / Better collaboration between frontend and backend teams / Automatic documentation generation |
| Q12 | T3.4/3 | Configure the OAuth resource-server/client metadata and the web application delegated-authentication path, with the documented authentication routine |
| Q13 | T3.4/3 | Parameter HandleCorsRequest = 1; |
| Q14 | T3.4/3 | Basic Authentication (username/password) / JWT-based authentication with proper token validation in a supported configuration / OAuth 2.0 / Kerberos / Client-certificate authentication enforced by an appropriately configured gateway or delegated-authentication layer |
| Q15 | T3.4/3 | System Administration > Security > Applications > Web Applications |
| Q16 | T3.4/1 | To access HTTP request data including headers, parameters, and body |
| Q17 | T3.4/1 | Set %response.ContentType = "application/json" Write myObject.%ToJSON() |
| Q18 | T3.4/2 | Real-time monitoring of API calls and performance / Rate limiting and throttling / API analytics and reporting / Developer portal for API documentation |
| Q19 | T3.4/1, T3.4/4 | definitions |
| Q20 | T3.4/1 | 201 Created |
| Q21 | T3.4/4 | Use nouns for resource names (e.g., /patients, not /getPatients) / Use HTTP methods to indicate operations (GET, POST, PUT, DELETE) / Define an explicit versioning policy; a versioned URL is one possible approach / Use meaningful HTTP status codes |
| Q22 | T3.4/1 | Delegates handling to another REST class |
| Q23 | T3.4/1 | pId parameter in the method signature |
| Q24 | T3.4/1 | Set HTTP status code appropriately and return error details in JSON format |
| Q25 | T3.4/1, T3.4/4 | A specification (.spec), dispatch (.disp), and initial implementation (.impl) class |
| Q26 | T3.4/1 | application/json / application/xml / text/plain / multipart/form-data / application/x-www-form-urlencoded / application/octet-stream |
| Q27 | T3.4/3 | A pre-dispatch hook where application checks can run before the route handler |
| Q28 | T3.4/2 | Represent an upstream HTTP API, with Routes determining which gateway requests reach it |
| Q29 | T3.4/3 | A trusted OAuth authorization server and its metadata/configuration / The documented IRIS OAuth client/resource-server configuration / Token authentication and authorization on the REST resource server / HTTPS/TLS trust and server certificates for the relevant communication paths |

### Esercizi T4.1

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T4.1/1 | Check the documented status result and handle failure before continuing |
| Q2 | T4.1/3 | Inspect process memory use and limits, allocation behavior and request size under representative load |
| Q3 | T4.1/2 | Statement Index/runtime SQL statistics for the query and profiling or tracing for the routine path |
| Q4 | T4.1/4 | Idempotent operations or durable progress that prevents duplicate effects |
| Q5 | T4.1/1 | If an exception is not handled within a <code>CATCH</code> block, it can propagate up the call stack and potentially terminate the process. / A plain QUIT directly in TRY leaves that block and continues after the whole TRY/CATCH construct / <code>CATCH</code> blocks allow error details to be logg… |
| Q6 | T4.1/1 | Use TRY/CATCH around each recoverable work unit, log safely, clean up, and continue according to policy |
| Q7 | T4.1/1 | The TRY block ends, SaveResult is skipped, and execution continues after TRY/CATCH |
| Q8 | T4.1/2 | Use ^%SYS.MONLBL to measure routine and line execution activity / Use SQL Query Plans to identify inefficient queries |
| Q9 | T4.1/3 | Use $STORAGE to monitor available process memory and identify operations consuming excessive local variable space |
| Q10 | T4.1/1 | When you need to handle errors in legacy code that doesn't support TRY-CATCH |
| Q11 | T4.1/3 | Kill local variables when they are no longer needed using KILL / Use %New() and %OpenId() methods efficiently to avoid keeping unnecessary object references / Monitor and limit the use of private globals in processes |
| Q12 | T4.1/5 | 3,641,144 characters (approximately 3.6MB) |
| Q13 | T4.1/1 | Validate input, bind SQL values, authorize operations and check database statuses before accepting success |
| Q14 | T4.1/2 | Use $HOROLOG for coarse elapsed time, correctly accounting for the day and seconds components / Use ^%SYS.MONLBL for routine/line execution measurements |
| Q15 | T4.1/1 | It re-throws the caught exception to the caller, allowing further handling up the call stack |
| Q16 | T4.1/5 | 253 subscript levels |
| Q17 | T4.1/3 | Steadily increasing process private memory over time / Growing number of private globals associated with the process / <STORE> errors appearing in the application error log |
| Q18 | T4.1/1 | Wrap each individual API call in its own TRY-CATCH block and collect errors in a list |
| Q19 | T4.1/4, T4.1/5 | Effective capacity depends on configured process limits, operating-system resources and the applicable licensing model |
| Q20 | T4.1/4 | Assess capacity and permissions, then check whether process startup actually succeeded / Implement proper cleanup in error handlers to release resources when a process fails |
| Q21 | T4.1/1 | Use %SQL.Statement with embedded parameter markers (?) and bind parameters |
| Q22 | T4.1/1 | Return a formatted diagnostic description of the exception; inspect stack details separately when needed |
| Q23 | T4.1/2 | Use ^%SYS.MONLBL profiling to identify routine/line hot spots / Use the Management Portal's System Performance view to identify CPU-intensive processes |
| Q24 | T4.1/1 | Catch and log failures, then continue only where the recovery policy permits |

### Esercizi T4.2

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T4.2/1 | Block-level database encryption with managed key planning |
| Q2 | T4.2/3 | Use a bound parameter for the customer ID |
| Q3 | T4.2/4 | Untrusted input may select executable behavior, creating a remote-code-execution path |
| Q4 | T4.2/2, T4.2/5 | TLS protects data in transit / Roles grant users permissions to resources / Database or data-element encryption protects stored data |
| Q5 | T4.2/1 | $SYSTEM.Encryption.AESCBCManagedKeyEncrypt() |
| Q6 | T4.2/1 | Create an encryption key file via Management Portal or externally / Activate the encryption key through the Database Encryption page / Create a new database with 'Encrypt database' set to Yes |
| Q7 | T4.2/1 | Use $SYSTEM.Encryption.AESCBCManagedKeyEncrypt() in a method that stores the encrypted value |
| Q8 | T4.2/1 | An encrypted copy of the encryption key with a unique key ID |
| Q9 | T4.2/1 | Database files (IRIS.DAT) / Journal files / The IRISAUDIT database when configured for database encryption |
| Q10 | T4.2/2 | Set the SSLConfiguration property of the request and enable its HTTPS behavior |
| Q11 | T4.2/2 | The appropriate trusted CA chain or trust anchor used to validate the external server certificate |
| Q12 | T4.2/2 | Use SSL/TLS for the database connection when supported / Use protected credential storage supported by the relevant gateway/connector, or an approved secret-delivery mechanism / Use parameterized queries for all dynamic SQL operations |
| Q13 | T4.2/3 | Set sql = "SELECT Name FROM Person WHERE ID = " _ patientId Set rs = ##class(%SQL.Statement).%ExecDirect(,sql) |
| Q14 | T4.2/3 | Set searchTerm = %request.Data("search",1) Set sql = "SELECT * FROM Products WHERE Name LIKE ?" Set pattern = "%" _ searchTerm _ "%" Set rs = ##class(%SQL.Statement).%ExecDirect(,sql,pattern) |
| Q15 | T4.2/3 | Use supported bound parameters for ordinary SQL values and allow-list dynamic identifiers / Validate input types and business constraints before use / Grant only necessary SQL privileges to application database users |
| Q16 | T4.2/4 | Set code = "Set x = " _ %request.Data("value",1) XECUTE code |
| Q17 | T4.2/4 | Validate methodName against a whitelist, then use Do $METHOD($THIS,methodName) |
| Q18 | T4.2/4 | XECUTE / $XECUTE() / $CLASSMETHOD(className,methodName,args), when the targets are not constrained |
| Q19 | T4.2/4 | Write $ZCVT(comment,"O","HTML") |
| Q20 | T4.2/5 | %DB resources |
| Q21 | T4.2/5 | %DB (Database resources) / %Service (Service access resources) / %Admin (Administrative resources) / The documented %Development resource or release-specific development resources / An application-defined resource such as App_MyApp, without a reserved leading percent sign |
| Q22 | T4.2/5 | If $SYSTEM.Security.Check("%DB_USER","W") { ... } |
| Q23 | T4.2/5 | They allow developers to create custom resources for application-specific authorization |
| Q24 | T4.2/5 | Assign resources to roles, then assign roles to users / Create roles that match business functions (e.g., Physician, Nurse, Billing) / Regularly audit role assignments and resource permissions |
| Q25 | T4.2/5 | Check $SYSTEM.Security.Check("App_MyApp","U") and reject the operation using its documented error contract if false |
| Q26 | T4.2/5 | Application-level authorization checking specific patient-provider relationships |
| Q27 | T4.2/5 | Database encryption for data at rest / TLS/SSL for data in transit / Input validation and parameterized queries / Role-based access control (RBAC) / Audit logging of security events |
| Q28 | T4.2/1 | Use data-element encryption with $SYSTEM.Encryption.AESCBCManagedKeyEncrypt() |
| Q29 | T4.2/2 | Use the protected production Credentials facility with the entry format expected by that adapter |

### Esercizi T4.3

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T4.3/1 | Database changes in the active transaction scope |
| Q2 | T4.3/2 | Review whether redundant writes can be removed while preserving recovery and application requirements |
| Q3 | T4.3/3 | TROLLBACK 1 |
| Q4 | T4.3/4 | The transaction ended with rollback or another failure path; inspect the operation and error handling before reporting success |
| Q5 | T4.3/1 | The update is journaled according to the journal write/flush policy; no enclosing TCOMMIT is needed to make it eligible for journaling |
| Q6 | T4.3/1 | Individual operations are journaled as they execute / Journal entries are marked as part of a transaction / All changes are committed atomically at TCOMMIT / Large transactions can span multiple journal files |
| Q7 | T4.3/1 | None of the SET operations persist - automatic rollback occurs |
| Q8 | T4.3/2 | Compute the required final values and remove redundant database writes while preserving business and recovery semantics |
| Q9 | T4.3/2 | Place journal files on fast dedicated storage (SSD) / Evaluate journal file size and switching overhead using workload measurements / Set journal buffer size appropriate to workload |
| Q10 | T4.3/3 | Wrap both operations in a single transaction  TSTART SET ^Customer(id,"Balance")=newBalance SET ^AuditLog($INCREMENT(^AuditLog))=... TCOMMIT  |
| Q11 | T4.3/3 | Keep the transaction as short as the required atomic work permits; there is no universal safe seconds limit |
| Q12 | T4.3/4 | System crash or power failure before TCOMMIT / Termination of a non-interactive process while its transaction is incomplete / Explicit TROLLBACK command |
| Q13 | T4.3/3 | User input (READ) occurs within the transaction, keeping it open indefinitely while holding uncommitted changes |
| Q14 | T4.3/3 | Set entryLevel = $TLEVEL Try { TStart Set ^Data(key)=value TCommit } Catch ex { While $TLEVEL>entryLevel { TRollback 1 } Throw ex } |
| Q15 | T4.3/1 | The journal entries remain, and a ROLLBACK marker is written to the journal |
| Q16 | T4.3/1 | Line 1: SET ^Config("Setting1")="Value1" / Line 2: SET ^Data(1)="Test" / Line 4: SET ^Data(2)="Test2" / Line 5: SET ^Config("Setting2")="Value2" |
| Q17 | T4.3/1, T4.3/4 | Automatically rolls back the incomplete transaction |
| Q18 | T4.3/3, T4.3/4 | Set entryLevel=$TLEVEL, ok=1 Try { TStart Set ^Data(1)="A" Set ^Data(2)="B" TCommit } Catch ex { While $TLEVEL>entryLevel { TRollback 1 } Do LogError(ex.DisplayString()) Set ok=0 } Quit ok |
| Q19 | T4.3/1 | Rollback capability - changes outside transactions cannot be rolled back; changes within transactions can be rolled back until TCOMMIT / Journal markers - operations outside transactions have no transaction markers; operations within transactions have TSTART/TCOMMIT markers |
| Q20 | T4.3/4 | If the owning non-interactive process terminates, its incomplete transaction is rolled back; a network failure alone does not establish when that process terminates |
| Q21 | T4.3/2 | There are 1000 independent transaction boundaries and associated overhead; batching is appropriate only if it preserves the required atomicity and recovery behavior |
| Q22 | T4.3/4 | Keep transactions as short as the required atomic work permits / Collect user input before entering a database transaction where possible / Handle both exceptions and failure statuses and explicitly roll back the scope owned by the operation / Monitor $TLEVEL to ensure transactions are properly c… |
| Q23 | T4.3/4 | Create and configure a %Net.HttpRequest instance, check its returned %Status and HTTP response status, roll back the owned database scope on failure, and plan idempotency/compensation for remote effects |
| Q24 | T4.3/1, T4.3/4 | All 500 operations are rolled back - no TCOMMIT means no commit |
| Q25 | T4.3/3 | Always acquire locks in a consistent order across all processes to prevent deadlocks / Use an atomic version-predicate update or a brief protected version recheck before saving an optimistic edit / Keep transaction scope minimal - only include operations that must be atomic |
| Q26 | T4.3/3 | $TLEVEL |

### Esercizi T4.4

| ID attivo | Full explanation da coprire | Concetto richiesto dalla risposta revisionata |
| --- | --- | --- |
| Q1 | T4.4/1 | It coordinates only code that follows the same locking convention |
| Q2 | T4.4/2 | Define a consistent global acquisition order and keep lock duration short |
| Q3 | T4.4/3 | IRIS may attempt a broader table-level lock instead of continuing with individual row locks |
| Q4 | T4.4/3 | Row-level locking, then verify actual contention and transaction behavior |
| Q5 | T4.4/1 | Acquire advisory lock names that coordinate processes following the same lock convention |
| Q6 | T4.4/1 | $TEST |
| Q7 | T4.4/1 | It releases all locks held by the current process |
| Q8 | T4.4/1 | LOCK +^NewLock |
| Q9 | T4.4/2 | Use an explicit bounded timeout when the operation must not wait indefinitely / Use the same lock reference names consistently across all processes / Hold locks for the minimum time necessary to complete the critical operation / Check $TEST after LOCK with timeout to verify acquisition |
| Q10 | T4.4/2 | Use optimistic concurrency with a version counter to detect and reject conflicting updates |
| Q11 | T4.4/3 | Row locks target individual rows; table locks create broader conflicts according to their mode and the reader isolation |
| Q12 | T4.4/3 | READ UNCOMMITTED |
| Q13 | T4.4/1 | LOCK +^MyLock:5 |
| Q14 | T4.4/3 | When performing bulk operations affecting most or all rows in a table / When you need to prevent all concurrent modifications during a complex transaction / When rebuilding indexes or performing table maintenance |
| Q15 | T4.4/1 | InterSystems IRIS automatically releases all locks held by the terminated process |
| Q16 | T4.4/3 | LOCK table_name IN EXCLUSIVE MODE |
| Q17 | T4.4/1 | It releases the lock on ^MyLock while maintaining other locks |
| Q18 | T4.4/2 | It assumes conflicts are rare and detects them at save time / It typically uses version numbers or timestamps to detect conflicts / It is well-suited for stateless web applications |
| Q19 | T4.4/3 | Use row-level locks with appropriate isolation levels |
| Q20 | T4.4/1 | LOCK +^Data(id)#"S" |
| Q21 | T4.4/2 | When the enclosing transaction finishes at the outermost boundary, subject to the documented rollback/lock semantics |
| Q22 | T4.4/2 | It immediately releases the lock, bypassing the default deferred-until-TCOMMIT behavior |
| Q23 | T4.4/1 | Multiple processes can hold the same shared lock simultaneously / A shared lock prevents exclusive locks on the same resource / An exclusive lock prevents shared locks on the same resource / They coordinate cooperating read-only access against code that requests incompatible write locks |
| Q24 | T4.4/2 | LOCK - places the unlock in deferred state, so the incompatible lock remains effective until the transaction ends |
| Q25 | T4.4/2 | Always acquire multiple locks in a consistent, predetermined order |
| Q26 | T4.4/1 | To query information about locks currently held by processes |
| Q27 | T4.4/2 | The default locking behavior when objects of the class are accessed |
| Q28 | T4.4/3 | Allow sufficiently many compatible escalating lock references to consolidate at a broader parent lock reference |
| Q29 | T4.4/2 | Optimistic revalidation of the previously read value under a brief exclusive lock |
| Q30 | T4.4/3 | To distribute independent work units across multiple background worker jobs for parallel execution |
| Q31 | T4.4/3 | Call Initialize() to get a queue handle, call Queue() for each work unit, then call Sync() to wait for completion |
| Q32 | T4.4/3 | Sync is the documented completion call; the legacy WaitForComplete has the same qspec/errorlog parameter shape, not an extra timeout |
| Q33 | T4.4/3 | Once per worker job — Setup runs before the first item, Teardown after the last item that worker processes |
| Q34 | T4.4/3 | Prefer independent work units; synchronize any shared mutable data with an explicit locking strategy / Pass all needed data as arguments to Queue() rather than relying on variables from the calling process / Always check the status returned by Sync() to detect errors in work items / Choose work u… |

## Verifiche svolte sull'importazione

- 84/84 test Node superati, inclusi tre nuovi test su completezza 65 sezioni/14 riepiloghi, hash degli originali, ricerca della nuova teoria, separazione Full explanation e comportamento legacy.
- `node --check` per app/content e `git diff --check` superati. Importer eseguito due volte con hash invariati dei 14 study.md.
- Confronto delle Detailed Notes con HEAD: unica differenza T1.1/3, già presente prima di questo lavoro; nessun altro approfondimento modificato dall'importazione.
- Confronto testuale normalizzato di 209 blocchi HTML→Markdown (Key Points, Detailed Notes, References e riepiloghi): nessuna differenza nelle sequenze lessicali, normalizzando la numerazione degli elenchi. Questo controllo non è una validazione tecnica delle affermazioni.
- Chromium locale: T1.1 teoria mapping fuori dal disclosure e chiarimento dei confini dentro; T3.2 JDBC e ODBC nella stessa sezione; T4.4 WQM supplementare; caricamento ObjectScript senza attribuzione fonte impropria. Nessun errore JavaScript osservato.
- T1.1 alle larghezze 320/390/768/1440, temi chiaro/scuro: nessun overflow globale misurato; screenshot desktop ispezionato. Non è stato svolto un audit visuale di tutte le 14 pagine.
- Testata la trasformazione Markdown→struttura PDF per presenza di teoria fonte e chiarimento; non è stato rigenerato/ispezionato il PDF completo finale, né sono stati eseguiti esempi su un'istanza IRIS.

## Limiti della consegna corrente

L'audit conferma la completezza dell'importazione rispetto ai 14 Study e ai 14 Quiz inglesi dell'indice scaricato. Non certifica la correttezza di ogni affermazione del sito né l'esecuzione di tutti gli esempi su IRIS. Le lacune indicate sono soprattutto di profondità e spiegazione applicata nelle note aggiuntive, dopo l'importazione della base completa; non significano che ogni termine fosse totalmente assente dal corso. Gli approfondimenti, le figure proposte e la validazione runtime IRIS sono lavoro da realizzare. Le verifiche browser campionate e la struttura PDF sopra descritte non sostituiscono il controllo finale di tutte le nuove spiegazioni e delle future figure.

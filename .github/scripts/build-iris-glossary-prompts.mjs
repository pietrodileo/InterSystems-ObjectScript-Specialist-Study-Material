import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCourse } from '../../tutor/content.mjs';

const scriptFile = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(scriptFile), '../..');
const packRoot = path.join(repoRoot, 'IRIS Development Professional Study Pack');
const outputPath = path.join(packRoot, 'glossary-image-prompts.json');

const panelsByTopic = {
  'T1.1': [
    { title: 'Namespaces, databases and mappings', terms: ['Namespace', 'Database', 'Global mapping'], diagram: 'Show a namespace as a labeled logical workspace that resolves a global through a mapping to a separate database cylinder. Add a small warning that routing changes resolution but does not move existing nodes.' },
    { title: 'Two ways to scale distributed work', terms: ['ECP', 'Sharding'], diagram: 'Contrast several application servers with shared access to a data server against table rows partitioned across data nodes. Use separate, clearly differentiated diagrams.' },
    { title: 'Mirroring and recovery boundaries', terms: ['Mirror'], diagram: 'Show a primary instance sending journaled changes to a failover backup and an asynchronous member. Put an external file folder outside the mirror boundary.' },
    { title: 'Analytics and message integration', terms: ['BI cube', 'IntegratedML', 'Interoperability production'], diagram: 'Show a dimensional analytics cube beside a predictive-model workflow and a message-based production pipeline. Keep BI aggregation, machine learning and message routing visually distinct.' },
  ],
  'T1.2': [
    { title: 'Class roles and object lifecycle', terms: ['Persistent class', 'Registered class', 'Serial class'], diagram: 'Show a stored object linked to a table, an in-memory helper object, and an embedded value inside a parent object.' },
    { title: 'Indexes match different access needs', terms: ['Bitmap index'], diagram: 'Show a small status column transformed into colored bit rows used to combine filters; include a small amber write-cost cue.' },
    { title: 'Large content uses streams', terms: ['Stream'], diagram: 'Show large text and binary files read or written in chunks, with global storage inside the database and file storage outside it.' },
    { title: 'Flexible JSON-shaped data', terms: ['Dynamic object / array'], diagram: 'Show a JSON object with named key-value pairs beside an ordered array, both parsed into in-memory structures and serialized back to JSON.' },
  ],
  'T1.3': [
    { title: 'Four operations in a data lifecycle', terms: ['CRUD'], diagram: 'Show create, read, update and delete as four distinct steps around one application record.' },
    { title: 'Multidimensional analytics', terms: ['MDX'], diagram: 'Show a cube with dimensions and measures being queried from different perspectives; keep it separate from a relational table.' },
    { title: 'Measure speed and volume', terms: ['Latency', 'Throughput'], diagram: 'Contrast a stopwatch for per-operation completion time with a conveyor of completed operations per unit time.' },
    { title: 'Compare against a baseline', terms: ['Baseline'], diagram: 'Show the same controlled workload before and after one change with two equal-height, unscaled bar sets. Do not use a trend arrow or imply that the change improved or worsened the result; no numeric values.' },
  ],
  'T2.1': [
    { title: 'A workspace and its IRIS target', terms: ['Client-side workspace'], diagram: 'Show a developer editing local project files and explicitly selecting an IRIS server and namespace.' },
    { title: 'Declarative environment settings', terms: ['CPF', 'Configuration merge'], diagram: 'Show a reviewed base configuration and environment-specific file being merged into an effective IRIS deployment configuration; keep secrets outside.' },
    { title: 'Profile execution evidence', terms: ['Profile'], diagram: 'Show a sampled execution path with one highlighted slow routine and qualitative bars labelled “hot path” and “other”; do not show numbers or percentages, and do not claim profiling proves a cause.' },
    { title: 'Work beyond a request', terms: ['Background process'], diagram: 'Show a foreground request starting a monitored job that continues independently, with status and completion returning later.' },
  ],
  'T2.2': [
    { title: 'Integrate changes, deliver releases', terms: ['CI', 'CD'], diagram: 'Show a versioned change entering automated build and validation, then a reviewed artifact moving through delivery or deployment.' },
    { title: 'Configuration travels with the release', terms: ['CPF'], diagram: 'Show reviewed environment configuration applied at deployment while credential and key icons remain in a protected secret store.' },
    { title: 'Test across service boundaries', terms: ['Integration test'], diagram: 'Show a test client calling an IRIS service and checking success, timeout and malformed-response outcomes against a real boundary.' },
    { title: 'Promote with health gates', terms: ['Promotion'], diagram: 'Show one versioned artifact moving through development, test, staging and production with explicit health checks at each stage.' },
  ],
  'T2.3': [
    { title: 'One canonical versioned source', terms: ['Source of truth'], diagram: 'Show reviewed source control feeding workspace and automated import paths, with one clearly marked canonical source.' },
    { title: 'Source becomes runnable code', terms: ['Compilation'], diagram: 'Show a class or routine source file passing through the IRIS compiler into executable runtime form.' },
    { title: 'Import into the intended namespace', terms: ['Target namespace'], diagram: 'Show reviewed source entering a specifically named namespace, then being compiled and tested there.' },
    { title: 'Plan schema changes as migrations', terms: ['Schema migration'], diagram: 'Show a before-and-after table shape, representative data validation, a migration step and a recovery path.' },
  ],
  'T3.1': [
    { title: 'Python inside the IRIS process', terms: ['Embedded Python'], diagram: 'Show ObjectScript and Python working side by side in one IRIS process with shared access to IRIS data and services.' },
    { title: 'External Python client interfaces', terms: ['DB-API', 'Native API'], diagram: 'Show an external Python process connecting across a network through database-driver and native-client interfaces.' },
    { title: 'A gateway crosses process boundaries', terms: ['Python Gateway'], diagram: 'Show an IRIS production component passing work through a gateway to an external Python process and receiving a result.' },
    { title: 'The process boundary changes operations', terms: ['Process boundary'], diagram: 'Contrast an in-process call with a network call and label the separate deployment, security, communication and failure zones.' },
  ],
  'T3.2': [
    { title: 'Java and native relational drivers', terms: ['JDBC', 'ODBC'], diagram: 'Show a Java client using a JDBC driver and another client using an ODBC driver to reach the IRIS SQL service.' },
    { title: 'Protect the connection in transit', terms: ['TLS'], diagram: 'Show an encrypted tunnel between client and server with a lock and a verified server certificate.' },
    { title: 'Trust the expected server identity', terms: ['Trust store'], diagram: 'Show trusted certificate authorities in a client trust store validating the server certificate chain and hostname.' },
    { title: 'Grant only the needed permissions', terms: ['Least privilege'], diagram: 'Show an application identity receiving a narrow set of SQL permissions while unrelated resources remain closed.' },
  ],
  'T3.3': [
    { title: 'SQL fixed at compile time or prepared at runtime', terms: ['Embedded SQL', 'Dynamic SQL'], diagram: 'Show a schematic ObjectScript source card compiling to a routine beside abstract runtime SQL text being prepared and executed with bound values. Do not show executable code, SQL syntax or placeholder examples.' },
    { title: 'A plan depends on estimated selectivity', terms: ['Query plan', 'Selectivity'], diagram: 'Show a query optimizer comparing table scan and index paths after estimating how narrowly a predicate filters rows.' },
    { title: 'Find important statements and plans', terms: ['Statement Index'], diagram: 'Show a registry of SQL text, selected plan, execution count and runtime evidence, with frequent and slow statements highlighted.' },
    { title: 'Identity and SQL permissions', terms: ['SQL privilege'], diagram: 'Show an authenticated database identity passing through a SQL privilege check before an operation is allowed.' },
  ],
  'T3.4': [
    { title: 'Describe the HTTP service contract', terms: ['REST service', 'OpenAPI'], diagram: 'Show an API specification describing resources, methods and schemas, then linking to an IRIS REST service.' },
    { title: 'A gateway manages API traffic', terms: ['IAM'], diagram: 'Show external HTTP consumers reaching an API gateway that monitors and controls traffic before the IRIS service.' },
    { title: 'Verify identity, then check permission', terms: ['Authentication', 'Authorization'], diagram: 'Show a caller identity being verified first, followed by a separate permission decision for a requested operation.' },
    { title: 'Retries without duplicate effects', terms: ['Idempotency'], diagram: 'Show two repeated requests with the same idempotency key producing one business effect and a consistent response.' },
  ],
  'T4.1': [
    { title: 'A status value reports an outcome', terms: ['`%Status`'], diagram: 'Show an IRIS operation returning a structured status that branches into success handling or explicit error handling.' },
    { title: 'Available memory and process limit differ', terms: ['`$STORAGE`', '`$ZSTORAGE`'], diagram: 'Show a process memory gauge with current available space and a separate configured limit marker; do not include numeric defaults.' },
    { title: 'Find the code path consuming time', terms: ['Profile'], diagram: 'Show sampled execution evidence highlighting a hot routine in a call path, without claiming it proves causality.' },
    { title: 'Large data and safe retries', terms: ['Stream', 'Idempotent job'], diagram: 'Show a large file read in chunks and a retryable job using a stable key to avoid repeating the same business effect.' },
  ],
  'T4.2': [
    { title: 'Encrypt the database or selected values', terms: ['Database encryption', 'Data-element encryption'], diagram: 'Contrast a lock around an entire database cylinder with a lock around one selected field in a record.' },
    { title: 'Secure data in transit', terms: ['TLS'], diagram: 'Show a client-server connection protected by a TLS tunnel and a validated server certificate.' },
    { title: 'Keep input out of SQL structure', terms: ['SQL injection'], diagram: 'Show unsafe string concatenation blocked with a red cross and bound values passed safely through a prepared statement.' },
    { title: 'Constrain executable paths and access', terms: ['Remote code execution', 'Resource'], diagram: 'Show untrusted input blocked from an interpreter while an authenticated identity passes only through approved resource gates.' },
  ],
  'T4.3': [
    { title: 'Journals record database changes', terms: ['Journal'], diagram: 'Show database updates recorded as journal entries that support recovery, separate from a backup copy.' },
    { title: 'Group related work', terms: ['Transaction', '`$TLEVEL`'], diagram: 'Show nested transaction depth around related database writes, with the outer scope deciding the final outcome.' },
    { title: 'Commit or reverse database changes', terms: ['Commit', 'Rollback'], diagram: 'Show a successful transaction committing changes and a failed one rolling back database updates.' },
    { title: 'External effects need compensation', terms: ['Compensation'], diagram: 'Show a database rollback beside an external email or payment that cannot be undone by that rollback, followed by a compensating action.' },
  ],
  'T4.4': [
    { title: 'Coordinate cooperating processes', terms: ['Application lock'], diagram: 'Show two workers requesting the same named application lock, one waiting until the holder releases it.' },
    { title: 'Lock scope changes contention', terms: ['Row lock', 'Table lock'], diagram: 'Contrast a lock on one row with a broader table lock that affects more concurrent work.' },
    { title: 'Escalation widens the protected scope', terms: ['Lock escalation'], diagram: 'Show several fine-grained locks becoming a broader lock, without showing a universal threshold.' },
    { title: 'Detect waits and avoid cycles', terms: ['Deadlock', '`$TEST`'], diagram: 'Show two processes waiting in a cycle and a timed lock attempt whose success indicator is checked before work proceeds.' },
  ],
};

const stylePrompt = [
  'Create one English technical glossary visual card for an InterSystems IRIS developer certification study pack. Use the SECOND attached reference image as the mandatory graphic style reference; ignore the first attached draft because it is rejected.',
  'Match the reference closely: landscape 3:2 canvas at 1536×1024, pale-blue graph-paper background, a large dark-navy rounded title capsule, a light-cyan rounded subtitle bar, exactly four large rounded teaching panels in a two-by-two grid, dark-navy outlined borders, turquoise numbered circles, bold rounded headings, and rich but readable technical illustrations. Use navy, cyan/sky blue, violet, mint green and amber; use red only for a failure or unsafe path. Draw functional diagrams with thick clean outlines, directional arrows, database cylinders, documents, nodes, locks, shields, cubes, people, checkmarks and warning symbols where they explain the concept. Keep the high text density and illustration-to-text balance of the reference. Each panel should combine a substantial diagram with compact term-and-definition rows; do not make a uniform grid of identical glossary tiles.',
  'Use precise English spelling for every technical term below and preserve every supplied definition exactly. Do not invent extra definitions, API names, version tags, performance percentages, default values, thresholds, or guarantees. Use qualitative diagram labels unless the prompt supplies a literal value. Do not add product logos or brand marks. Do not render executable code or syntax examples. Include every listed term once. Keep the graphics subordinate to the supplied meanings. Use the chapter code and title as the main title and “Glossary & Cheat Sheet | Core concepts” as the subtitle. Do not add a generic overall-flow strip or unrelated content.',
].join(' ');

const revisionPrompts = {
  'T1.3': 'Use case: infographic-diagram. Asset type: educational glossary visual card. Input images: Image 1 is the existing T1.3 card and is the edit target. Image 2 is the ObjectScript Specialist glossary card and is the mandatory style reference. Edit only panel 4, “Compare against a baseline,” in Image 1. Keep the title, subtitle, panels 1–3, panel 4 wording, glossary definitions, grid-paper background, palette, typography, borders, panel positions and 1536×1024 landscape layout unchanged. In panel 4, show the same controlled workload before and after a single change with two equal-height, unscaled bar sets. Remove any visual suggestion that results necessarily improve or worsen; do not use a rising/falling arrow and do not add numeric values. Preserve the reference image’s bold navy rounded headings, cyan subtitle, four navy-bordered panels, turquoise numbered circles, pastel blue/violet/mint/amber palette and clean technical illustrations. Render every term and existing definition exactly as in the target. Avoid adding any new content, labels, logos or marks.',
};

function parseTerms(glossary) {
  return glossary.split(/\r?\n/).flatMap(line => {
    const match = line.match(/^- \*\*(.+?)\*\* — (.+)$/);
    return match ? [{ term: match[1], definition: match[2] }] : [];
  });
}

const read = relativePath => readFile(path.join(packRoot, relativePath), 'utf8');
const chapters = await loadCourse(read);
const prompts = [];

for (const chapter of chapters) {
  const panels = panelsByTopic[chapter.topic];
  if (!panels) throw new Error(`Missing prompt layout for ${chapter.topic}.`);
  const terms = parseTerms(chapter.glossary);
  const termMap = new Map(terms.map(item => [item.term, item]));
  const assignedTerms = panels.flatMap(panel => panel.terms);
  const unassigned = terms.map(item => item.term).filter(term => !assignedTerms.includes(term));
  const unknown = assignedTerms.filter(term => !termMap.has(term));
  const duplicate = assignedTerms.filter((term, index) => assignedTerms.indexOf(term) !== index);
  if (unassigned.length || unknown.length || duplicate.length) {
    throw new Error(`${chapter.topic}: unassigned=${unassigned.join(', ')} unknown=${unknown.join(', ')} duplicate=${duplicate.join(', ')}`);
  }

  const prompt = [
    stylePrompt,
    `Chapter title: ${chapter.title}.`,
    ...panels.map((panel, index) => [
      `Panel ${index + 1} heading: ${panel.title}.`,
      `Diagram brief: ${panel.diagram}`,
      'Render these term rows verbatim:',
      ...panel.terms.map(term => {
        const item = termMap.get(term);
        return `- ${item.term}: ${item.definition}`;
      }),
    ].join('\n')),
  ].join('\n\n');

  prompts.push({
    topic: chapter.topic,
    title: chapter.title,
    folder: chapter.folder,
    filename: 'visual-guide-glossary-01.png',
    source: 'The definitions and exact term labels are taken from this chapter’s Glossary & Cheat Sheet.',
    panels,
    prompt,
    ...(revisionPrompts[chapter.topic] ? { revisionPrompt: revisionPrompts[chapter.topic] } : {}),
  });
}

await writeFile(outputPath, `${JSON.stringify({
  styleReference: 'ObjectScript Study Pack/T1 - Manages Data Model/T1.1 - Uses Classes/visual-guide-glossary-01.png',
  stylePrompt,
  prompts,
}, null, 2)}\n`, 'utf8');
console.log(`Wrote ${prompts.length} chapter prompts to ${path.relative(repoRoot, outputPath)}.`);

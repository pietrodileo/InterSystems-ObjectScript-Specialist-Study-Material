# Study Content Standard

Reference implementation: IRIS Development Professional T1.1. Applies to future course revisions; it does not authorize changes to other chapters.

## Structure and language

Keep each course's language and the exact existing numbered objective titles. Use `#` for the chapter, `## N.` for objectives, `### Key Points`, `### Detailed Notes`, and `### Documentation References` as parser boundaries. Detailed Notes is displayed as **Full explanation**. Use `####` for descriptive subsections and `#####` only for a necessary subdivision. Do not invent numbered objectives. Keep the chapter summary and Glossary & Cheat Sheet boundaries stable.

## Key Points and explanations

Give each objective 4–6 concise `- ` bullets. Bold the term or rule that makes each point useful for revision. Explain a distinction or behavior rather than repeating the objective. Never bold an entire paragraph. Begin Detailed Notes with a short orienting paragraph, then develop the mental model, mechanism, choices, and consequences in focused subsections. Prefer short paragraphs; use lists for parallel criteria and prose for causal explanations.

Explain what, why, how, dependencies, alternatives, operational consequences, and limits at the depth needed by the objective. Address performance and security when relevant. Clearly distinguish product behavior from design advice, hypothetical measurements, and release-dependent procedures. Do not inflate length with unrelated administration material. Cross-reference existing deeper lessons without changing them.

## Examples and comparisons

Each objective needs a realistic scenario with initial conditions, decision, observed or expected outcome, and trade-offs. Retain useful existing worked-example titles because coverage metadata may reference them. Code is optional for architecture topics. For code, state execution context, namespace, configuration, permissions, sample data, side effects, cleanup, expected output, and verification level. Use fenced blocks with a language. Never claim runtime execution without a real runtime. Keep commands off production data and avoid publishing secrets.

Use compact tables for distinctions that students might confuse: purpose, physical location, ownership, failure behavior, or costs. Prefer 2–4 columns; explain wide relationships in successive small tables. Show units and assumptions for every calculation. A table must support a decision rather than serve as a generic feature checklist.

## Visuals and integration

Provide overview diagrams that collectively cover every objective, concept diagrams beside the mechanism, and worked-example diagrams beside the scenario. Choose quantities by educational need. Check existing assets first; reuse identical concepts without changing shared assets in place. Keep editable sources and reproducible export instructions. Use the existing PNG pipeline and simple filenames; references in study.md automatically register Chapter Diagrams and Gallery entries. Do not repeat the same filename in the chapter: registration currently does not deduplicate. Default image dimensions are 1536 × 1024; use those dimensions unless explicit renderer metadata supports another size.

Every figure needs meaningful alt text, a caption explaining its inference, named components, labeled arrows, legible type, and high contrast on its own background. Distinguish references, data movement, replication, and control flow. A mapping must not look like a copy; remote access must not look like sharding; failover must not look like normal dual-primary operation. Use color plus text or line patterns, never color alone. Verify boundaries, arithmetic, direction, labels, and failure assumptions against the text and documentation. At mobile scale, retain the existing enlarge/download behavior.

**PDF placement contract:** the existing PDF pipeline embeds only `worked-*.png` references directly inside Study. Use that prefix for new figures that must remain near the explanation, including conceptual and overview figures. Their educational category belongs in the diagram inventory, independently of the filename. Other registered PNGs appear in the chapter diagram appendix. Verify actual placement in a generated PDF, not merely image presence.

## Sources and verification

Use official InterSystems product documentation, class reference, Learning Services, and certification objectives. Preserve source archives, attribution, and licenses. Paraphrase explanations. Record access date, page title, applicable release, and claim supported in a chapter source ledger. `irislatest` is a moving reference: inspect the returned title/version and do not call it a fixed release. Check both HTTP success and actual document content; redirects to a landing/error page are not verification. Correct a broken key only after locating its replacement. Remove or qualify unverified claims. Distinguish documentation review, static checks, numerical checks, and IRIS execution in reports.

## Desktop, mobile, and PDF

Use the existing renderer and PDF worker. No separate course UI. Inspect 320, 390, 768, 1440, and 1920 px in light/dark modes. Check heading/list/bold/code/table rendering, overflow, broken images, captions, enlargement, and Gallery uniqueness. Compare an ObjectScript reference page. Use scroll containers already supplied for tables/code rather than changing the general layout.

Generate a chapter preview using the existing PDF model/worker when available. Inspect headings, contents, code, images, captions, links, page breaks, and margins. Static Markdown parsing alone is not visual PDF validation. Preserve chapter numbering and the PDF template. Record missing tooling or unperformed checks explicitly.

## Completion gate

Maintain a matrix for **every** existing objective: Key Points, explanation, scenario, code or reason for N/A, comparison or reason for N/A, overview, inline/worked figures, official sources, and unresolved gaps. Include a before/after audit, diagram inventory, exact changed-file list, build/test results, screenshots, and PDF preview. Preserve quizzes, Practice, Apply, glossary, source archives, other chapters, general UI, and unrelated local work. Run existing checks and adapt only obsolete assertions that intentionally describe the previous editorial structure. Any unresolved runtime or visual validation must remain visible in the report. Stop at the authorized chapter.

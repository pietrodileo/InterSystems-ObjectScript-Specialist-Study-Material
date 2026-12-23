# InterSystems IRIS Development Professional Study Pack

An independent study companion for the InterSystems IRIS Development Professional certification. It follows the official KSA outline and uses original lessons, examples, review scenarios, and illustrations alongside original and imported practice questions.

## Course structure

The tutor groups the 14 official chapters into four areas: Architecture, Development Lifecycle, Data Retrieval, and Code. Each chapter follows the ObjectScript Specialist tutor pattern: chapter overview, numbered Study sections, Practice questions with answer explanations, stepwise Review scenarios, and visual study guides.

The 22 visual guides are generated from the original prompts in [image-generation-prompts.json](image-generation-prompts.json). The same guide images are embedded in their chapter Study pages and catalogued in [visual-index.md](visual-index.md).

The practice bank contains 382 questions: 56 original scenarios and 326 questions from [exam-prep.es](https://exam-prep.es/exams/iris-dev/index.html), reproduced with permission confirmed by the tutor maintainer. On 23 December 2026, all 382 questions were reviewed against official InterSystems documentation and adapted to the ObjectScript Specialist explanation structure: the correct-answer reasoning, a specific explanation for every incorrect option, worked examples where useful, and direct official references.

The [question review](question-audit.md) records the scope, corrections and limitations. Original source downloads remain unchanged in `sources/exam-prep/`; the active bank contains the reviewed versions. Question IDs are retained, and recorded selections are re-evaluated against corrected keys when the course loads.

On 23 December 2026 the maintainer explicitly confirmed that reproduction permission also covers the site's Study pages. All 14 English Study pages (65 source sections plus 14 exam-preparation recaps) are now archived under `sources/exam-prep/knowledge/` and reproduced in each chapter's `Source Theory` blocks, outside Full explanation. HTML formatting is converted to Markdown; lesson wording, examples and reference links are retained. The source-to-KSA mapping and snapshot hashes are recorded in `sources/exam-prep/study-import-manifest.json`. The 14 quiz JSON files were fetched again and are semantically identical to the existing snapshots (326 questions).

The imported theory preserves the source's claims; it is not an independent technical endorsement. Existing `Detailed Notes` remain the additional Full explanation layer, including the previous mapping-boundary clarification. The detailed implementation plan is [IRIS-DEVELOPMENT-FULL-EXPLANATION-PLAN.md](../IRIS-DEVELOPMENT-FULL-EXPLANATION-PLAN.md). Its expansions and visual assets have not yet been implemented.

## Sources and version scope

- [Official certification outline](https://www.intersystems.com/certifications/intersystems-iris-development-professional/)
- [InterSystems IRIS documentation](https://docs.intersystems.com/irislatest/)
- [Supplementary topic map](https://exam-prep.es/exams/iris-dev/index.html)
- [Source review and coverage notes](source-audit.md)

The official certification outline states that its questions are based on InterSystems IRIS v2024.1 and later. Explanations avoid version-specific defaults unless the section links to documentation that establishes them.

## Navigation

Start with [the course index](index.md). The tutor loads this pack by certification ID so its progress, drafts, and resume position remain separate from ObjectScript Specialist.

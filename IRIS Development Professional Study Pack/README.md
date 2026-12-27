# InterSystems IRIS Development Professional Study Pack

Practical Study examples now cover all 62 skill sections, including IOPS, read/write mapping, CPF syntax, Dockerfile/Compose, ObjectScript and both Python execution modes. See the [practical coverage review](./study-practical-audit.md) and [downloadable container/Python lab](./examples/container-lab/README.md).

An independent study companion for the InterSystems IRIS Development Professional certification. It follows the official KSA outline and uses original lessons, examples, review scenarios, and illustrations alongside original and imported practice questions.

## Course structure

The tutor groups the 14 official chapters into four areas: Architecture, Development Lifecycle, Data Retrieval, and Code. Each chapter follows the ObjectScript Specialist tutor pattern: chapter overview, numbered Study sections, Practice questions with answer explanations, stepwise Review scenarios, and visual study guides.

The 22 visual guides are generated from the original prompts in [image-generation-prompts.json](image-generation-prompts.json). The same guide images are embedded in their chapter Study pages and catalogued in [visual-index.md](visual-index.md).

The practice bank contains 382 questions: 56 original scenarios and 326 questions from [exam-prep.es](https://exam-prep.es/exams/iris-dev/index.html), reproduced with permission confirmed by the tutor maintainer. On 23 December 2026, all 382 questions were reviewed against official InterSystems documentation and adapted to the ObjectScript Specialist explanation structure: the correct-answer reasoning, a specific explanation for every incorrect option, worked examples where useful, and direct official references.

The [question review](question-audit.md) records the scope, corrections and limitations. Original source downloads remain unchanged in `sources/exam-prep/`; the active bank contains the reviewed versions. Question IDs are retained, and recorded selections are re-evaluated against corrected keys when the course loads.

On 23 December 2026 the maintainer explicitly confirmed permission to reproduce, editorially adapt, and redistribute the site's English Study pages. The original pages (65 source sections plus 14 chapter recaps) remain archived under `sources/exam-prep/knowledge/`, with source-to-KSA mappings and snapshot hashes in `sources/exam-prep/study-import-manifest.json`. The T1.1 pilot consolidates its nine imported source sections with the chapter's original explanations under the ten stable KSA objectives. The other 13 chapters retain their imported source wording pending editorial review. The 14 quiz JSON files were fetched again and are semantically identical to the existing snapshots (326 questions).

T1.1's technical statements and references were checked against InterSystems documentation during the pilot; this is not a full release-by-release audit. The original source snapshots preserve provenance, while the active pilot text is an editorial adaptation. The course-level source citation remains in this README and the section mapping remains in the manifest. Source-derived content is covered by its separate permission, not by the repository's proposed educational-materials licence. The implementation and coverage plan is [IRIS-DEVELOPMENT-FULL-EXPLANATION-PLAN.md](../IRIS-DEVELOPMENT-FULL-EXPLANATION-PLAN.md); the T1.1 pilot is complete, and further chapters await approval.

## Sources and version scope

- [Official certification outline](https://www.intersystems.com/certifications/intersystems-iris-development-professional/)
- [InterSystems IRIS documentation](https://docs.intersystems.com/irislatest/)
- [Supplementary topic map](https://exam-prep.es/exams/iris-dev/index.html)
- [Source review and coverage notes](source-audit.md)

The official certification outline states that its questions are based on InterSystems IRIS v2024.1 and later. Explanations avoid version-specific defaults unless the section links to documentation that establishes them.

## Navigation

Start with [the course index](index.md). The tutor loads this pack by certification ID so its progress, drafts, and resume position remain separate from ObjectScript Specialist.

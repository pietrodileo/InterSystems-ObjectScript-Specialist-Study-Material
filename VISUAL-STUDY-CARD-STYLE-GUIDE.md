# Illustrated Visual Study Card Style Guide

This standard complements [STUDY-CONTENT-STANDARD.md](STUDY-CONTENT-STANDARD.md). It governs illustrated study cards, separately from precise technical diagrams. T1.1 is the reference implementation. Application branding does not change this shared educational palette.

## Authoritative reference and inventory

Reference: [T1.1 complete core-concept cheat sheet](IRIS%20Development%20Professional%20Study%20Pack/T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/visual-guide-glossary-01.png). It matches the supplied written specification and is reused unchanged. The earlier teal UI mockups describe chapter layout, not the illustrated-card identity.

T1.1 has **exactly eight active distinct cards**, including the reused reference: five explanation cards, two new summary cards and the existing complete glossary recap. The sixteen existing technical diagrams remain separate. Historical inactive illustrated guides are retained on disk, not registered as extra collection members. Contact sheets and editable sources are production evidence, not additional study cards.

Do not exceed eight without explicit approval. Do not inflate counts with separate examples, definitions or warning images. Put those elements inside the appropriate card. Inspect existing assets before generating replacements.

## Canvas and visual system

- Landscape **3:2**, at least **1536 × 1024**. Native **3072 × 2048** is preferred when supported; upscaling is not extra source detail. T1.1 final cards are natively 1536 × 1024.
- Very light graph paper with regular square cells, approximately 20 px at reference resolution. Grid remains visible but subordinate to text. No gradients or photographic paper texture.
- Dark rounded title capsule, centered bold white rounded lettering, around 70–85% of canvas width. Cyan outlined subtitle directly below. Together approximately 12% of canvas height.
- Prefer a compact **2 × 2** panel grid with narrow gutters. Each white rounded panel mixes illustrations and explanations, with a navy heading capsule and overlapping numbered turquoise badge.
- Use consistent 3–5 px navy outlines at reference resolution, rounded caps, flat pastel fills and simple dimensional technical drawings. Never substitute sparse boxes and arrows for the illustrated lesson.

| Colour | HEX | Use |
| --- | --- | --- |
| Dark navy | `#0B1946` | Text, outlines, arrows, heading capsules |
| Graph paper white | `#F0FAFF` | Canvas |
| Grid blue | `#ACDCEB` | Fine grid |
| Pastel cyan | `#A5E0F6` | Definitions, subtitle, components |
| Pastel lavender | `#E1D1FA` | Mechanisms, comparisons |
| Pastel mint | `#C1F3DB` | Shared resources, results |
| Bright turquoise | `#7CF0DF` | Number markers |
| Warning yellow | `#FFE69A` | Rules and limitations |
| Illustration blue | `#71C9EF` | Databases and servers |

Do not recolour cards to match individual course themes. Dark mode must retain the original light artwork.

## Typography and density

All technical text is English. Use friendly rounded, bold sans typography similar to the reference. Suggested sizes at 1536 × 1024: title 44–56 px, subtitle 28–34, panel heading 25–32, component labels 20–26, explanation 16–20, brief annotations 14–17. Prefer larger text when space allows. T1.1 generated lettering follows the reference; deterministic corrections use Calibri Bold, a locally available font, with Arial fallback. Font files are not redistributed.

Explanation targets: 3–4 panels, 4–8 concepts, 12–25 meaningful illustrated elements, 2–4 mini-scenarios, roughly 200–300 words and 1–2 warnings. Summary targets: 4–5 panels, 8–12 concepts, 20–30 meaningful elements, 3–5 mechanisms, roughly 300–400 words and 1–3 warnings. Counts are design guidance, not artificial acceptance quotas. Include labels and definitions when assessing density.

Aim for 40–45% diagrams/illustrations, 35–40% educational text, 10–15% headings and 5–10% spacing. Integrate both text and visuals in every panel. Avoid long paragraphs, giant icons, filler symbols, illegible microtext or empty central space.

Definition strips pair a bold outlined term capsule with a useful one- or two-sentence explanation on cyan, lavender or mint. Yellow warning strips state a specific technical rule, with an appropriate warning icon. Do not replace explanations with isolated keywords.

## Technical illustration grammar

Use the same database cylinders, server roles, document/code symbols, class folders, global trees, envelopes, gears, keys, shields, cubes and charts throughout the series. Their placement and labels must communicate a real mechanism.

Every arrow must have a verified source, destination, direction and meaning. Label ambiguous flows. Dashed health evidence must not imply database replication. Distinguish a logical route from data movement. For sharding, show query fan-out and result merging separately. A database's free blocks and filesystem growth capacity are not interchangeable. Never add unsupported numbers to make a chart look finished; mark illustrative assumptions explicitly.

## Production and technical verification

1. Map existing chapter objectives to the proposed cards; preserve theory and useful diagrams.
2. Verify definitions, limits, numerical examples and relationships against official documentation for the relevant release. Keep a linked source ledger; `irislatest` is a moving reference.
3. Prepare the exact educational copy, component labels, panel plan and warnings before generation. T1.1's reusable composition manifest is [cards.json](IRIS%20Development%20Professional%20Study%20Pack/T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/visual-card-sources/cards.json).
4. Supply the reference during every initial generation. Preserve the full prompt set and corrections. T1.1 uses built-in imagegen, not an external CLI provider.
5. Inspect the complete image at native resolution. Recheck all text, units, formulas, arrowheads, role names and warnings. Compare directly with the reference.
6. Correct generative errors. A hybrid composition may preserve illustrated artwork while rendering sensitive text/relationships deterministically. Keep the final SVG composition and correction layer editable. The generated underlying illustration and lettering remain raster; a wrapper SVG does not make them fully vector-editable.
7. Re-render final PNGs from their SVG sources using `node .github/scripts/build-iris-t11-cards.mjs` with `sharp` available. Do not add a package-manager dependency merely to use host-provided tools. Exact typography on a different host requires the same locally available fonts; the committed PNG remains the approved render.
8. Integrate each asset once in the appropriate Study or Glossary source. Retain descriptive alt text, captions and the existing enlargement control. T1.1 uses `worked-card-*` for inline Study/PDF placement, following the existing exporter convention. The reused complete recap has a byte-identical active alias `worked-card-complete-cheatsheet.png` so the exporter retains native PNG detail instead of its normal compressed JPEG path; this is one distinct card, not a ninth asset.
9. Verify count, objective coverage, source preservation, Gallery registration and PDF image placement. Render desktop/mobile in both themes and exercise enlargement. Export both Study and Glossary using their existing mechanisms; Glossary cards belong to the separate Glossary export; the Full chapter export includes all eight cards.
10. Inspect individual final cards, an eight-card contact sheet and rendered PDF pages. Record actual results and remaining limitations. Do not claim pixel-perfect typeface identity or live IRIS execution without evidence.

## Acceptance criteria

The final registered collection must respect the chapter's explicit cap, be educationally dense and visually consistent, contain no observed text/technical defects, preserve aspect ratio and have no cropped content. Every objective must have an explicit coverage mapping. Fine print may require the existing image viewer on a phone; do not pretend a 1536 px sheet is readable at 320 px without enlargement. The PDF must contain the artwork at original aspect ratio and usable printed/zoomed size. UI, other chapters, exercises and quizzes stay outside this content upgrade.

Editable template: [template.svg](IRIS%20Development%20Professional%20Study%20Pack/T1%20-%20Architecture/T1.1%20-%20Determines%20Database%20Storage%20Strategy/visual-card-sources/template.svg). This blank production template is not an additional study card.

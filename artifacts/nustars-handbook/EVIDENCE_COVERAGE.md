# Evidence coverage inventory (maintainers)

Derived from `src/data/seed.json` (unchanged) and owner-approved additive excerpts in `src/data/reviewed-analyses.ts`. Requested examples come from the demo feedback; they are not historical events unless listed as represented.

## Design choices (shown first on component pages)
- Fins: Material, Planform, Attachment (seed rows `material`, `shape`, `attach`).
- Recovery: Deployment scheme, Flight computers (`scheme`, `fc`).
- Mapping lives in `src/lib/knowledge.ts` (`QUALITATIVE_ROW_IDS`).

## Requested test examples
| Example | Status | Record |
| --- | --- | --- |
| Fin flutter analysis | Represented | Fins test "Flutter check, G10 against aluminum" (2025–26); Flutter margin row |
| Static load test | Represented | Fins test "Fin can static load test" (2025–26) |
| Static normal force analysis | Represented as predicted analysis | "Fin Normal Force" (2024–25), CDR p. 236, §A.1.1, Table A.1; distinct from "Fin FEA at 5° angle of attack" (2023–24) |
| Thrust plate FEA | Represented as simulation | "Thrust Plate FEA" (2024–25), CDR p. 239, §A.1.3, Figure A.2 |

## Original-source review

The [Fins analysis review](FINS_ANALYSIS_REVIEW.md) locates separately headed **Fin Normal Force** and **Thrust Plate FEA** sections in the 2024–25 CDR, printed pp. 236 and 239 (PDF pages 248 and 251). Exact evidence and prediction/simulation limits are recorded there. The owner approved these two additive records on 2026-11-02. Fins now has nine catalog records: seven protected baseline records plus two analyses, not nine successful tests. Other located season evidence remains in the review only; no complete Drive coverage is claimed.

## Open items
- Open questions: `openQuestion` records. Documentation gaps: `missingFromDocs` records, collapsed under "Documentation gaps" with their original `open-N` anchors.

## Media
No photos or videos are in the seed, which remains unchanged. The separate
`src/data/media.json` baseline was approved by the owner on 2026-11-02 after
read-only inspection of the original Drive PDF and visual verification of the
figures below. The component page renders explicit Drive links, not embedded
images. No Drive crawl, writes, generated descriptions or inferred rocket/test
attributions were used.

Source: [Team 84 Project Technical Report for the 2026 IREC](https://drive.google.com/file/d/1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ/view).
The source title and 2026 competition identify the season consistently with the
existing 2025–26 report citation. PDF page numbers match the printed pages.

| Component | Season | Location | Exact caption |
| --- | --- | --- | --- |
| Fins | 2025–26 | p. 11, Fig. 5 | Manufactured Fin Assembly |
| Fins | 2025–26 | p. 47, Fig. 36 | Fin deflection testing setup and load application configuration. |

Figure 36's exact panel captions are “(a) Fin Assembly Deflection Testing Setup”
and “(b) Fin Assembly Deflection Testing with 151.5 lbf Applied”.
Accessible link descriptions use these captions and the cited figure/page only.
Drive may require sign-in and may ignore the page fragment; the visible page and
figure references remain available for manual navigation.

The podium extended abstract was also inspected read-only; no additional media
records from it were proposed. No video records or other-season photos are
verified by this collection. Existing source citation counts describe seed
evidence; the additive media records display their own provenance separately.
Future media additions require original-asset verification and owner approval of
a new additive baseline before changing the collection or its integrity checks.

### Additional media review and selected drawings

The [Fins process-media review](FINS_MEDIA_REVIEW.md), dated 2026-11-03,
shortlists design drawings, sketches and a test-results plot from six bounded
source reviews. It found no additional verified NUSTARS manufacturing/testing
photo or playable team video within that scope.

The owner subsequently selected **only Figures 3.17 and 3.18** for link-only
display. `src/data/reviewed-media.ts` adds these without altering the two-photo
baseline or protected seed:

| Component | Season | Kind | Location | Exact source caption |
| --- | --- | --- | --- | --- |
| Fins | 2024–25 | CAD / technical drawing | Printed p. 19 / PDF page 31 | Figure 3.17: Fin Clamp Subassembly Drawing |
| Fins | 2024–25 | CAD / technical drawing | Printed p. 20 / PDF page 32 | Figure 3.18: Fin System Assembly |

Original: [Northwestern University - 2025 - CDR Report.pdf](https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view).
These are historical design drawings, not photographs or evidence of completed
manufacturing, testing or flight validation. Inclusion is not engineering approval.
The sketch set and Figure 37 plot remain unselected and unintegrated. The
2023–24 drawing/table span discrepancy remains unresolved and that drawing is
excluded. Native-Doc export positions are not used as printed-page references.

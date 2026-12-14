# NUSTARS Knowledge Handbook

A read-only, source-linked handbook for finding Northwestern NUSTARS rocket component knowledge across seasons.

## Approved direction

- One working React + TypeScript + Vite application, in `artifacts/nustars-handbook`.
- Home is a to-scale, nose-left rocket map with a season switcher.
- Fins and Recovery have complete seed-backed values, history, tests, questions, and source evidence.
- The remaining components list the source files supplied in the seed and are marked “Not documented yet”.
- Official NUSTARS horizontal wordmark, black header and charcoal-gray body with lighter neutral evidence surfaces, restrained Northwestern purple `#4E2A84` interactions, Oswald 300 display headings, IBM Plex Sans interface/evidence text, and IBM Plex Mono numbers. The handbook links back to [nustars.org](https://nustars.org/) without replacing its own navigation.
- Browse only: no database, sign-in, editing, suggestions, or review workflow. Pass 2 adds deterministic search, season pages, and mobile refinements.

## Sources and evidence rules

The source-of-truth inputs are:

- `attached_assets/Launchpad_build_brief_and_UX_audit_1793558692027.md`
- `attached_assets/launchpad-seed_1793558692038.json`
- The user's approved pass-1 scope and rocket dimensions, which override the brief where they differ.
- `attached_assets/Team84_Northwestern_University_Project_Technical_Report_1793310246161.pdf`

The seed is copied unchanged into the app. Render its values, quotes, reasons, notes, and contradictions without generated engineering summaries. Missing information remains “Not in docs” or “Not set yet”. Google Drive is read-only: the app links to sources and never writes to them. Historical evidence is not reviewed current guidance.

## Rocket provenance

All dimensions are in inches.

| Season | Source | Dimensions |
| --- | --- | --- |
| 2023–24 | [Student Launch CDR, p. 22, Table 3.7](https://drive.google.com/file/d/1Pf3SSHQYwSOQAKD84roL87Qpr11EdqC5/view) | Total 119; elliptical nose 6; payload 32; transition 3; remaining airframe 78; diameters 6.17 and 5.15; fins root 12, tip 6, span 4.7, sweep 3, aft offset 0.5. |
| 2024–25 | [Student Launch CDR, p. 37, Table 3.3](https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view) | Total 104.75; diameter 5.15; sections 27, 2, 26, 2, 20, 3, 24.75; fins root 10, tip 4, span 5.25, sweep 8. These are PDR dimensions; the CDR says the forward airframe was lengthened later. Nose shape is not stated. |
| 2025–26 | [IREC report, pp. 7, 8, 11](https://drive.google.com/file/d/1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ/view) | Total 108 and diameter 5: p. 7 Table 2. Von Kármán nose 21.15: p. 11. Fins root 10, tip 2, semi-span 5.25, sweep 10: p. 8 Table 3. |

ATLAS section boundaries other than the nose are **approximate, from Figure 3**, not manufacturing dimensions. The measured forward / avionics / booster proportions are 78:43:191, distributed over the documented remaining length of 86.85. The drawing retains normalized lengths internally, but the interface reports only **≈22, ≈12, and ≈53 inches** because the figure does not justify decimal precision. See `.agents/scripts/measure_atlas_figure.py`. The section contents follow the report's p. 7 text. Where fin position is unstated, the root trailing edge is placed at the aft end and labeled as an assumption. The unstated 2024–25 nose profile is illustrative rather than verified geometry.

## Student maintenance guide

### Finding the cited page in Drive

Drive may open a PDF at its first page even when a link includes a page number.
The handbook therefore shows both the **printed page** and the **PDF page**
(the position you enter in the viewer) where these have been checked. For
example, printed p. 37 of the 2024–25 CDR is PDF page 49.
Use **Copy quote**, **Copy table rows**, or **Copy caption** to copy the recorded
evidence exactly, then search within the original document. If automatic copying
is unavailable, a selected text box appears for manual copying.
Some recorded evidence is explicitly a list of values, not a verbatim sentence.

See [the source and link audit](artifacts/nustars-handbook/SOURCE_AUDIT.md) for
record-level checks, source identities and unresolved discrepancies. Verified
navigation metadata lives separately in
`artifacts/nustars-handbook/src/data/citation-audit.json`; the seed is unchanged.
Never invent a PDF position or apply a document-wide offset without checking the
individual page footer. Native Docs use section headings where no stable page is
known; Slides use verified slide numbers. Unknown positions stay explicit.
Copy buttons reproduce the existing record, not a corrected or AI-written quote.
When the original differs, record the discrepancy for owner review first.
The handbook does not host document copies, change Drive permissions, or guarantee
that every student's Google account can open each source.

### Demo feedback: evidence coverage

Component pages prioritize historical design choices, tests and analysis, and reasons for changes. The numerical comparison is retained as a reference, not presented as the whole engineering record. The catalog covers the protected seed plus owner-approved additive analysis excerpts; it is **not a complete index of the Drive**.

See also [the component evidence inventory](artifacts/nustars-handbook/EVIDENCE_COVERAGE.md) for the presentation mapping and record types.

| Requested example | What the current Fins catalog supports | Source location |
| --- | --- | --- |
| Static normal force analysis | **Fin Normal Force** (2024–25), expected analytical load, not measured validation. Separate from the unchanged **Fin FEA at 5° angle of attack** (2023–24). | Student Launch CDR 2024–25, printed p. 236, §A.1.1, Table A.1 (PDF page 248) |
| Fin flutter analysis | **Flutter check, G10 against aluminum**, plus the Flutter margin parameter and its source evidence. | Fin Flutter Calculations, Calculator2 tab; parameter citations remain in the app |
| Thrust plate FEA | **Thrust Plate FEA** (2024–25), explicitly labeled simulation, not measured test evidence. | Student Launch CDR 2024–25, printed p. 239, §A.1.3, Figure A.2 (PDF page 251) |
| Static load test | **Fin can static load test**, retaining the measured deflection, FEA comparison and fixture limitations exactly as recorded. | Fin can extended abstract (podium); no page recorded |
| Design/manufacturing/testing media | Two owner-approved Fins photos and two separately approved CAD/technical drawings; explicit Drive links, not embedded images. No video records. The seed remains unchanged. | 2026 IREC report, p. 11 Fig. 5 and p. 47 Fig. 36; 2024–25 CDR printed pp. 19–20 / PDF 31–32, Figs. 3.17–3.18 |

The protected seed contains seven historical records each for Fins and Recovery, including problems and maintenance—not seven successful validation tests. Fins now has nine catalog records after two owner-approved additions. Missing document coverage is not proof that a test never happened.

The [Fins analysis source review](artifacts/nustars-handbook/FINS_ANALYSIS_REVIEW.md) preserves the exact excerpts, evidence limits, page offsets and approval scope. The owner approved **additive records** on 2026-11-02, not a baseline replacement. `src/data/reviewed-analyses.ts` contains those excerpts; `src/data/seed.ts` appends them to the shared catalog so component, season and search views use the same records. Keep collection order append-only: existing `test-N` links must not change. Historical excerpts being approved for inclusion does not make their engineering conclusions current approved guidance. No generated engineering summaries are added.

Before adding media, a maintainer must verify the actual asset, its Drive link, season, component, caption and source location/figure or timestamp where applicable. Do not infer which rocket or test a photograph depicts. Before expanding analysis coverage, copy the supporting evidence exactly and use the protected-baseline review process below. This update does not authorize generated summaries, a Drive crawl or a change to the evidence policy.

You do not need to know web development to find the content: `artifacts/nustars-handbook/src/data/seed.json` holds protected component knowledge; `src/data/reviewed-analyses.ts` holds approved additive analysis excerpts; `src/data/rockets.ts` holds rocket dimensions, document IDs, pages and drawing assumptions (all under the same application directory). The separate `src/data/media.json` holds the two Fins photo-figure records approved by the owner on 2026-11-02, including exact captions and provenance. Their approval covers these records and link-only presentation, not new engineering guidance or a replacement seed. See the evidence inventory for the source-review details. Future media additions need the same original-asset verification and owner approval before changing that baseline and its tests. Do not change a drawing to make a missing dimension look documented.

`src/data/reviewed-media.ts` adds only the 2024–25 CDR drawing pair selected by the owner on 2026-11-03, without editing the photo baseline. Media kind, original source title, exact caption, verified printed/PDF location and inclusion date remain visible. `FINS_MEDIA_REVIEW.md` records the selection and verification boundary. The sketch set and Figure 37 were not selected; the disputed 2023–24 geometry drawing remains excluded. Display approval is not engineering approval.

### Add or correct a value

There is no edit button in this read-only website. Ask a team maintainer to review a proposed data-file change:

1. Open the original Drive document. Find the exact sentence or table row supporting the value.
2. Record the document link, season and page or section. Copy the evidence exactly, including units. **Never paraphrase the source sentence.**
3. Find the component in `seed.json`, then its parameter in `rows`, then its season in `cells`. Copy the structure of a nearby entry rather than inventing new field names.
4. For documented information, use `status: "value"` and fill `value`, `source` and `evidence`. The source ID must exist in the top-level `sources` object. Quotes use `type: "quote"` and `text`; tables use `type: "table"`, `header` and `rows`.
5. If the information is missing, keep `notInDocs` or `notSetYet`. If documents disagree, retain both sources and quotations using the existing disagreement entries as examples. Do not choose a winner without evidence.
6. Have the owner review the proposed change. The current seed is a protected baseline: use an explicitly approved additive collection for new records, or coordinate an intentional baseline replacement and integrity-test update with the maintainer, rather than bypassing a failed hash check. Until approved, leave live content unchanged.
7. Preview the affected page and open its evidence panel. Verify the text and Drive link, then run the checks below.

### Add a component

Copy an existing `notStarted` component entry in `seed.json`. Give it a unique `id`, its displayed `name`, an existing `group`, any documented aliases, and its actual `driveDocs` links. Keep it `notStarted` until sourced rows are ready. The component index and `/c/<id>` page are data-driven. Do not add placeholder facts. A new rocket-map connection also needs an explicit entry in `rockets.ts`; not every component needs a rocket section.

### Run the website

In Replit, use the configured `artifacts/nustars-handbook: web` workflow, then open Preview. The Run control starts the configured workflows. No database setup is required.

On another computer, install Node.js 24 and pnpm, open a terminal in the project folder, and run:

```sh
pnpm install
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/nustars-handbook run dev
```

Open the local address printed by the command. Keep the terminal running while using the website. Stop it with Ctrl+C. To make a production build:

```sh
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/nustars-handbook run build
```

## Styling without changing the approved appearance

`artifacts/nustars-handbook/src/main.tsx` imports `src/index.css` once. That file
owns the CSS import order; do not import styles again from a page or component.
All page styles are loaded up front, so navigating between routes cannot change
which styles win.

- `src/nustars-theme.css`: the single token source, including responsive header
  offsets, motion timings, evidence status colors, and UI-library compatibility
  tokens. Keep canvas ink (`--ns-on*`) distinct from ink on evidence sheets
  (`--ns-text`, `--nu-ink*`). The charcoal canvas is not a global dark-mode switch.
- `src/pages/rocket.css`, `src/pages/seasons.css`, and `src/components/search.css`:
  feature layouts, drawing states, and responsive behavior.
- `src/styles/handbook.css`: shared structure, evidence tables and panels,
  focus/pressed states, deep-link highlights, and reduced-motion behavior.
- `src/styles/surfaces.css`: the shared NUSTARS shell and component presentation,
  including the neutral-sheet treatment across features.
- `src/styles/ui-compat.css`: the existing Tailwind base and reusable UI elevation
  contract, kept separate from handbook components.

Extend the owning component rule rather than appending another theme or token
override. Preserve the existing 639px/640px boundaries: some feature layouts and
the shared mobile evidence layout intentionally use different breakpoints.
Check both desktop and phone widths, plus any affected hover, focus, selected,
and portal states. Dynamically applied classes (including `is-flash`,
`field-to`, result types, and status chips) are active styles, not dead selectors.
Do not change source evidence or rocket drawing coordinates as part of styling.

## Development checks

Search and season checks are included in:

```sh
pnpm --filter @workspace/nustars-handbook test
```

Search uses the brief's detailed scoring algorithm. One specification conflict is resolved explicitly: its algorithm gives component aliases weight 1 on rows, while the earlier master prompt says page-only. The implemented algorithm uses weight 1, not title weight, on rows. Equal search scores retain source order, making results deterministic. Search navigation focuses the matching row after opening its history; ordinary page navigation focuses the page title.

Use the managed `artifacts/nustars-handbook: web` workflow for preview.

### Browser regressions

With that workflow running, run the Chromium checks through the shared preview proxy:

```sh
pnpm --filter @workspace/nustars-handbook run test:e2e:types
pnpm --filter @workspace/nustars-handbook run test:e2e
```

Outside Replit, start the website as described above in a separate terminal, install
the matching browser once, and supply the running server's URL:

```sh
pnpm --filter @workspace/nustars-handbook exec playwright install chromium
HANDBOOK_E2E_BASE_URL=http://localhost:5173 pnpm --filter @workspace/nustars-handbook run test:e2e
```

The suite uses Replit's Chromium when available, otherwise Playwright's installed
Chromium. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` can select a different executable.
It does not start a duplicate app server. A missing server or browser fails the run;
there are no silent skips. The base URL must serve the handbook at `/`.

Both desktop (1440 px) and phone (Pixel 7) projects check same-page and cross-page
search arrivals, focused and visible evidence anchors, rocket section selection,
season URLs/reloads, and season-to-component evidence links. Dedicated checks
cover Fins values/history, keyboard value navigation and missing values,
Recovery's disagreeing sources, and phone sheet focus trapping and restoration
after close, Escape, or backdrop dismissal. Source links are checked without
opening Drive or requiring sign-in. The verified seed and search implementation
are not modified or imported into the browser expectations.

Tests use isolated browser contexts, reduced motion, retrying assertions rather
than timed sleeps, and no automatic retries. To check repeatability explicitly:

```sh
pnpm --filter @workspace/nustars-handbook run test:e2e --repeat-each=2
```

Failure screenshots, traces and the HTML report are written under
`generated-artifacts/handbook-e2e/`, excluded from Git and deployment.
Inspect the report with:

```sh
pnpm --filter @workspace/nustars-handbook exec playwright show-report ../../generated-artifacts/handbook-e2e/report
```

The registered `handbook-unit`, `handbook-types`, and `handbook-browser`
validation checks run these checks before task completion. Keep the managed web
workflow running when browser validation is triggered.

```sh
pnpm --filter @workspace/nustars-handbook run typecheck
pnpm --filter @workspace/nustars-handbook run build
node --test scripts/handbook-data.test.mjs
```

## Archived work

- Previous Guided path, Evidence trail, and System map prototypes: `artifacts/mockup-sandbox/src/archive/nustars-handbook/`.
- Superseded Drive-crawl/LLM-tagging and alternative-design prompts: `attached_assets/archive/`.

These are retained for history, not active product specifications. No Drive files were moved or modified.

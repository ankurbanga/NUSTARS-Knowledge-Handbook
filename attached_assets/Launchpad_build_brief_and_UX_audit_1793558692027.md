# Launchpad build brief and UX audit

Nov 1, 2026 · @Ash

## What we are building

Launchpad is a team wiki with one page per rocket component. Each page shows the values by season, why each one changed, tests and problems, open questions and sources. Every value links to the exact sentence it came from, and nothing on the page is generated.

**What NUSTARS asked for**

- All information in one place. Today the Drive is split across rocket, engine and rover teams.
- A timeline of what changed each year and how it performed.
- A way to ask "what have we done on X?" Their example was fins: measurements, material, and what happened in past years.
- Something engineers can keep editing after the hackathon team leaves.
- They liked the MIT Rocket Team wiki as a model.

**Rules the product never breaks**

1. No generated text. Values, reasons and test results are copied word for word, with the document and page.
2. Gaps stay visible. Cells say "Not in docs", "Documents disagree" or "Needs check" instead of guessing.
3. Search matches words plus a fixed synonym list. It returns pages and rows, never a written answer.
4. Engineers change values through a suggestion that needs a source link and the quoted sentence. A reviewer approves it before it shows.
5. The team Drive is read-only to us. Nothing is written, commented on or moved there.

**Current state.** The [clickable prototype](https://claude.ai/artifact/G9rDQjxbU6go8eW2mXfntG) has full Fins and Recovery pages (37 and 29 values), season pages, search and a suggest-and-review flow. The other ten components list the Drive files to start from. Its 109 quotes from the three season reports were machine-checked against the report text.

## Master prompt

Paste this as the first message in a new chat or in Replit Plan mode, and attach `launchpad-seed.json` and `launchpad-prototype.html`. It already includes the audit fixes below, so the rebuild is version 2, not a copy.

```text
ROLE
You are a senior front-end engineer building an internal engineering wiki. Follow this brief exactly. If something is unclear, ask. Never invent data or features.

PRODUCT
Launchpad is a knowledge base for NUSTARS, Northwestern's rocketry team. For each rocket component it answers "what have we built before, what changed, and why?" season by season, so new members ramp up fast.

ATTACHED FILES
- launchpad-seed.json: the only data source. Verified values copied from the team's Google Drive, each with document, page and exact quote. Read-only: never edit its text.
- launchpad-prototype.html: a working single-file prototype. Use it as the reference for layout, wording and behaviour.

NON-NEGOTIABLE RULES
1. No generated content: no AI summaries, paraphrased reasons or inferred values. Render only what is in the data.
2. Every value opens its evidence: source document, page or section, the verbatim quote or table row, and an "Open in Drive" link.
3. Gaps are shown, never filled: "Not in docs", "Not set yet", "Sources disagree", "Needs check".
4. Search is deterministic: lowercase, drop stop words, singularize, expand with a fixed synonym list, match word prefixes, rank by field weight. No LLM, no embeddings, no fuzzy library filtering.
5. Changes are suggestions. Value, source and verbatim quote are required, and a reviewer approves before it shows. Record who suggested, who approved, and when.
6. Google Drive is read-only: link to it, never write to it.

USERS AND TOP TASKS (test every screen against these)
A. New member: "What fin material have we used, and why did it change?" Answer in one search or two clicks.
B. Subteam lead: "What failed in testing last season?"
C. Engineer: "This value is wrong or missing." Submit a sourced suggestion in under a minute.

INFORMATION ARCHITECTURE
- Header: product name, search trigger ("/" and Cmd/Ctrl+K), theme toggle.
- Left nav: Home; Seasons; Components grouped by the four groups in the seed. A group with one page links straight to it.
- Home: search box as the main action with four example queries; components in progress with value counts; not-started components collapsed with their doc counts; seasons list.
- Component page: title, counts, "Suggest a change"; sticky section tabs (Values, Why it changed, Tests and problems, Open questions, Sources); a one-line prototype notice.
- Season page: every change, test and open item in that season across components, with previous and next season links.
- Empty component page: the Drive docs to start from and "Add the first value".

VALUES TABLE (the core screen)
- Rows are parameters grouped by section. Columns are seasons, oldest to newest. The parameter column is sticky.
- A value whose compareKey differs from the previous season gets a subtle green fill AND a non-colour marker, with "was X" on hover and focus. Controls: "Highlight changes" toggle and an "Only rows that changed" filter.
- Clicking a value opens a DETAIL PANEL docked on the right (400px, table stays visible): value, season, status chips, "Changed from X", source and location, evidence (quote or small table), notes, the other source when sources disagree, "Open in Drive", "Mark reviewed", "Suggest a change". Arrow keys move between cells and the panel follows.
- Clicking a parameter name opens ROW HISTORY in the same panel: each season's value and quote, the reason for each change (or "No reason written down" with "Add the reason"), and related tests.
- Under 640px, replace the table with one card per parameter listing the seasons vertically. The panel becomes a bottom sheet.

OTHER SECTIONS
- Why it changed: grouped by season transition. Each item shows the parameter, old and new as a word diff, and the quoted reason with its source, or "No reason written down".
- Tests and problems: vertical timeline grouped by season, with type label, result label, quote and source.
- Open questions: team-raised questions (quoted) and gaps found while building ("Missing from docs").
- Sources: every cited document with season, type and times cited.
- Callouts from the seed (the drogue-charge pattern on Recovery) sit right after the table.

SEARCH (command palette)
- Result groups: Values, Why it changed, Tests and problems, Open questions, Pages, Documents.
- A Values result shows the parameter across all seasons inline, so the answer is visible without leaving search.
- Show which synonyms were used ("Also matching chute: parachute") and an honest empty state.
- Enter opens the page, scrolls to the row and opens its row history.
- Component aliases count only toward page results, never toward value rows.

SUGGEST AND REVIEW
- Fields: parameter (or a new one), season, value*, source document* (from the seed list or a pasted link), page or section, verbatim quote*, reason (only if the source states one). Errors sit beside fields; focus moves to the first error.
- A draft bar counts pending suggestions. The review dialog shows each as old and new with its quote and source.
- Reviewer view: approve or reject with a note. Approved values overlay the seed and show "Reviewed by NAME on DATE".

DESIGN (GitHub internal-tool feel, not a template)
- GitHub Primer primitives for color (light and dark), 6px radius, 14px UI text, 1px borders, muted box headers. Mona Sans for headings, system font for body, tabular numbers in tables.
- Patterns: Primer Box, Label, UnderlineNav, Timeline, Flash and word-diff colors; Confluence-style page tree and breadcrumbs.
- Motion: Primer motion tokens. Hover 100ms, state change 200ms, enter 300ms ease-out, exit 200ms. Animate only transform and opacity. Every button has a pressed state. No animation when search opens from the keyboard. Honor prefers-reduced-motion.
- Never: hero sections, stat tiles, gradients, glass effects, emoji, purple accents, Inter, all-caps eyebrow labels, identical rounded cards with soft shadows, arrows on buttons.

TECH
React + TypeScript + Vite. Radix primitives (or shadcn/ui) restyled with the Primer tokens. cmdk for the palette with shouldFilter={false} so our own search ranks results. Express + PostgreSQL for suggestions and reviews only. Vitest and Playwright for tests.

QUALITY BAR
WCAG AA contrast; visible focus; skip link; focus moves to the page title on navigation; 44px touch targets on touch screens; no horizontal page scroll at 390px; polite live-region announcements; empty, loading and error states on every screen. Before calling any phase done, run its tests and show the output.
```

## Replit build plan

Build in nine small phases, one per message, each ending in tests the agent must run and show. Smaller models do well when each step is narrow and checked; they drift when handed the whole app at once.

**How to work with a weaker model on Replit**

- Turn on [Plan mode](https://docs.replit.com/features/agent/plan-mode.md) before each phase. Agent then plans without touching code, and you approve with Build here.
- Upload both files into a /reference folder in the project rather than pasting them, since the prototype alone is 188 KB. Then paste only the phase prompt plus the spec lines it needs. End every prompt with "Do not edit src/data/seed.json."
- Ask it to list the files it will change before it changes them.
- If the look drifts toward a generic template, paste the DESIGN block again with a screenshot of the prototype.
- [Power mode](https://docs.replit.com/core-concepts/agent/agent-modes) uses fewer credits per task; Max mode uses more capable models. If you can choose, use Max for phases 3, 5 and 7 (detail panel, search ranking, review backend) and Power for the rest. Which models you get depends on your plan ([model selector](https://docs.replit.com/features/agent/model-selector.md)).
- Commit after every phase whose tests pass, so a bad step can be rolled back.

**Phases**

0. **Plan.** "Read the master prompt and both files. Reply with a task plan only: folders, components and data functions, in the order of phases 1 to 8. No code yet."
1. **Data layer.** "Copy launchpad-seed.json to src/data/seed.json unchanged. Write TypeScript types that match it exactly. Write pure functions: valueCount(component); isChanged(row, seasonIndex), true when both cells are values, neither has a designNote, and (compareKey ?? value) differs, ignoring case; rowHistory(component, rowId); sourcesCited(component). Add Vitest tests. No UI."
   - Done when tests show Fins 37 values and Recovery 29; changed cells Fins 11 and Recovery 12; every value cell has a known source id and evidence; a hash test fails if seed.json changes.
2. **App shell.** "Header, left nav, routes for / , /c/:component, /c/:component/:row/:season and /s/:season, Primer tokens with light and dark themes, a skip link, and focus to the h1 on every route change."
   - Done when all 12 component pages and 4 season pages render their titles, the console is clean, and Playwright finds no horizontal scroll at 1440px and 390px.
3. **Values table, detail panel, row history.** Use the VALUES TABLE section of the master prompt.
   - Done when Fins, Material, 2025–26 shows "Aluminum 6061-T6", the IREC Project Technical Report at p. 8, and a quote starting "The fins were initially". The panel never covers the clicked cell. Arrow keys move the selection. Clicking "Material" lists all four seasons and the change reasons. Recovery, Main deploys at, 2025–26 shows both 1,000 ft and 600 ft with their sources.
4. **Why it changed, tests, open questions, sources, callout.**
   - Done when the section counts match the seed: Fins 11 changes, 7 tests, 6 open items, 8 sources; Recovery 10, 7, 6 and 6.
5. **Search palette.** Use the SEARCH section of the master prompt and the search spec below.
   - Done when every query in the search test table below returns the expected first result.
6. **Home, season pages, empty component pages.**
   - Done when the season pages list these changes and tests: 2023–24 3 and 4; 2024–25 8 and 3; 2025–26 8 and 7; 2026–27 2 and 0.
7. **Suggest and review.** "Express + PostgreSQL. Table suggestions: component, row, season, value, source id or URL, location, quote, reason, suggested\_by, created\_at, status. Table reviews: suggestion id, reviewer, decision, note, decided\_at. Approved suggestions overlay the seed at read time; the seed file never changes."
   - Done when a missing quote shows an error beside the field and moves focus there; an approved value shows in the table with "Reviewed by"; a rejected one does not; the seed hash test still passes.
8. **Polish and mobile.** Motion tokens, pressed states, mobile parameter cards, bottom sheet, 44px touch targets, reduced motion, dark mode.
   - Done when the QA checklist at the end of this doc passes.

**Search test table** (results from the current prototype)

| Query | Expected first result |
| --- | --- |
| drogue charge | Recovery: Drogue charge, primary / backup |
| chute size | Recovery: Drogue parachute |
| why aluminum | Fins: Material, G10 fiberglass to Aluminum 6061-T6 (a change) |
| what have we done on fin flutter | Fins: Flutter margin |
| g10 | Fins: Material |
| parachute failed | Recovery: Flight test 4 (a test) |
| recovery | Recovery (the page) |
| fin can | Fins (the page) |
| xyzzy | Empty state that says nothing matched |

## Data model and seed file

`launchpad-seed.json` (93 KB) holds every verified value from the prototype in a clean schema, so a new build starts from checked data instead of re-reading the Drive. It covers 12 components, 4 seasons, 4 groups and 10 source documents. Fins and Recovery are filled: 21 parameters, 66 values, 21 changes, 14 tests and 12 open items. The other 10 components list 25 Drive files to start from.

&#91;embedded content: how a value reaches the page · 6 steps, 1 review gate\]

The seed loads first. After that, every new or corrected value enters as a suggestion and goes live only once a reviewer approves it; a rejected one goes back to its author with a note.

**Shape of the file**

| Object | Key fields | Notes |
| --- | --- | --- |
| meta | copiedFrom, copiedOn, reviewedByTeam, rules | reviewedByTeam is false for everything today |
| seasons | id, label, competition, project | 2023-24 to 2026-27; 2026-27 is "In design" |
| groups | id, name | The four 2026-27 Design folders; confirm with NUSTARS |
| sources | title, season, kind, url | Keyed by id, such as irec26 or sl25cdr |
| components | id, name, group, aliases, status | status is draft or notStarted |
| component.rows | id, section, label, cells | One cell per season id |
| cell | status, value, compareKey, designNote, flag, source, evidence, note, otherSource | status is value, notInDocs or notSetYet |
| cell.evidence | type plus text, or header and rows | quote and table are verbatim; values means numbers read from a sheet or notes |
| component.changes | season, label, items | Each item: parameter, from, to, reason (quote and source) or null |
| component.tests | season, kind, title, date, result, evidence, source | result carries a label and a tone |
| component.openItems | season, kind, text, source | kind is openQuestion (quoted) or missingFromDocs |
| component.callouts | title, items, context | The drogue-charge pattern on Recovery |
| component.driveDocs | title, season, driveId, url | Only on not-started components |

Of the 66 values, 42 are backed by a quote and 20 by a table row. Two are flagged "Sources disagree" and two "Needs check". Another 6 cells are "Not in docs" and 12 are "Not set yet".

**Rules for adding a value** (put these in the suggest form's help text)

1. Find the sentence or table row in a Drive file and copy it exactly.
2. Write the value as the document does, with units: in, ft, g, ft/s.
3. Use compareKey when two spellings mean the same thing. For example, 0.1875 in and 0.187 in both get "3/16", so no change is flagged.
4. Never fill a gap with a guess. When two documents disagree, keep both: add otherSource and set the flag.
5. Use evidence type "values" only when the numbers come from a spreadsheet or notes with no sentence to quote.

## Design and interaction spec

The look comes from GitHub's open-source Primer system, so the build should copy its tokens rather than invent a palette. Everything below is from Primer primitives 11.10, the same package the prototype used.

**Color tokens**

| Role | Light | Dark | Used for |
| --- | --- | --- | --- |
| Text | #1f2328 | #f0f6fc | Body and values |
| Muted text | #59636e | #9198a1 | Captions, sources, "Not in docs" |
| Accent | #0969da | #4493f8 | Links, focus ring, selected cell |
| Success | #1a7f37 | #3fb950 | Passed, Reviewed, open question icon |
| Attention | #9a6700 | #d29922 | Needs check, Sources disagree, callout |
| Danger | #d1242f | #f85149 | Errors, Discard |
| Page | #ffffff | #0d1117 | Background |
| Muted surface | #f6f8fa | #151b23 | Box headers, table header, header bar |
| Border | #d1d9e0 | #3d444d | Every 1px rule |
| Changed value fill | #aceebb | #2ea04366 | New value in a diff or changed cell |
| Old value fill | #ffcecb | #f8514966 | Old value in a diff, with strikethrough |
| Active tab line | #fd8c73 | #f78166 | Section tabs |

Type: Mona Sans 600 for headings (32, 20 and 16px), the system UI font at 14/20 for everything else, 12px for labels, tabular numbers in tables. Radius 6px on controls and boxes, 12px on overlays. Spacing steps of 4, 8, 12, 16, 24 and 32px.

**Motion** (Primer functional motion tokens)

| Moment | Duration | Easing | Applies to |
| --- | --- | --- | --- |
| Hover | 100 ms | cubic-bezier(0.25, 0.1, 0.25, 1) | Buttons, rows, cells, links: background and border only |
| State change | 200 ms | cubic-bezier(0.6, 0, 0.2, 1) | Expand and collapse, toggles, "changed" highlight on and off |
| Enter | 300 ms | cubic-bezier(0.3, 0.8, 0.6, 1) | Detail panel slides in 16px and fades in; dialogs scale from 0.98; toasts |
| Exit | 200 ms | cubic-bezier(0.7, 0.1, 0.75, 0.9) | Closing panels, dialogs and toasts |

- Pressed state on every button: background one step darker and a 1px downward shift while held.
- Animate only transform and opacity. List the properties; never transition "all".
- No animation when search opens from the keyboard, since it is opened many times a day.
- Under prefers-reduced-motion, keep a 100 ms fade and drop all movement.
- These sit inside the ranges NN/g recommends: about 100 ms for simple feedback, 200 to 300 ms for larger changes, and entrances slightly longer than exits.

**Which building block for which pattern**

| Pattern | Build with | Why |
| --- | --- | --- |
| Detail panel and row history | A plain aside region, not a modal | The table must stay usable beside it; Esc closes and focus returns to the cell |
| Mobile bottom sheet | shadcn/ui Sheet with side set to bottom | Built on Dialog, so focus trap and Esc come built in |
| Command palette | cmdk with shouldFilter={false} | Keyboard handling for free; our own search does the ranking |
| Suggest and review | Radix Dialog | Focus trap, Esc and labelled title |
| Hint on labels | Radix Tooltip with a delay | For "Needs check" and "Sources disagree" |
| Section tabs | Anchor links with scroll spy | All sections live on one page, so these are not real tabs |
| Box, Label, Timeline, Flash, word diff | Hand-written CSS with the tokens | Small, and it keeps the Primer look exact |

**Search algorithm**

1. Lowercase the query, strip punctuation, drop stop words, and singularize words longer than 3 letters.
2. Words that signal intent shift ranking: why, reason, change and changed favor the change list; test, tested and flight favor tests; question, open and unknown favor open items.
3. Expand each remaining word with the synonym list below. A synonym match counts 0.8 of an exact match.
4. Score each item by where the best match lands: title (component plus parameter name) 5, values 3, anywhere else 1. Component aliases are "anywhere else" for rows, so "drogue" does not pull up every Recovery row.
5. Every query word must match. If nothing matches all of them, show partial matches and say so.
6. Multiply by type: values 1.2, pages 1.1, changes 1.0, tests 0.9, open items 0.7, documents 0.6. Intent words add 2 to changes and 1.5 to tests or open items. A query equal to a page name adds 20.
7. Group results by type, show at most 6 values and 4 of everything else, and print which synonyms were used.

```json
{
  "stopWords": ["what","whats","have","has","we","weve","done","do","did","does","on","the","of","a","an","for","is","was","were","how","about","our","in","to","used","use","it","its","deal","with","and","or","past","year","years","been","any","all","show","me","tell","which","why","there","last","this","that"],
  "synonyms": {
    "chute": ["parachute","chute"], "parachute": ["parachute","chute"],
    "charge": ["charge","black powder","ejection"], "powder": ["black powder","charge"], "ejection": ["ejection","charge"], "bp": ["black powder","charge"],
    "altimeter": ["altimeter","flight computer","telemega","easymini","blue raven"], "computer": ["computer","altimeter","telemega","easymini","blue raven"],
    "material": ["material","g10","fiberglass","aluminum","6061"], "made": ["material","g10","fiberglass","aluminum"],
    "measurement": ["chord","span","sweep","thickness","number of fins","planform"], "dimension": ["chord","span","sweep","thickness","planform"],
    "geometry": ["chord","span","sweep","thickness","planform","geometry"], "size": ["size","diameter","dimension"], "shape": ["shape","planform","geometry"],
    "harness": ["harness","shock cord"], "cord": ["cord","harness"],
    "clamp": ["clamp","fin can","attachment"], "attachment": ["attachment","clamp","fin can"], "mount": ["mount","attachment","clamp"],
    "aluminum": ["aluminum","6061"], "aluminium": ["aluminum","6061"], "fiberglass": ["fiberglass","g10"], "fibreglass": ["fiberglass","g10"], "g10": ["g10","fiberglass"],
    "deploy": ["deploy","deployment","separation"], "separation": ["separation","deploy"],
    "fail": ["fail","problem"], "failure": ["fail","problem"], "problem": ["problem","fail"], "issue": ["problem","fail"],
    "altitude": ["altitude","deploys at"," ft"]
  }
}
```

## UI/UX audit

The prototype is trustworthy, but it makes people work too hard for the question NUSTARS actually asked: what happened to one parameter over the years. The biggest fix is a docked side panel that shows a whole row's history, followed by a phone layout and real interaction feedback.

Method: I rebuilt the published prototype, rendered it at 1440px and 390px, measured it in the browser, and checked it against Vercel's [Web Interface Guidelines](https://vercel.com/design/guidelines) and NN/g's [animation guidance](https://www.nngroup.com/articles/animation-duration/).

**What already works**

- Every value opens the sentence and page it came from.
- Gaps and disagreements are visible instead of smoothed over.
- A search result shows the parameter across all seasons, so the answer appears without leaving search. It also says which synonyms it used.
- Season pages give the year-by-year timeline NUSTARS asked for.
- A suggestion can't be saved without a source and a quote.

**Problems, ranked**

| # | Problem | Evidence | Fix | Priority |
| --- | --- | --- | --- | --- |
| 1 | A row's story is split across the page | To answer "fin material over the years" you need the table, the Why it changed section and the test timeline. The Fins page is 4,997px tall, and the first change sits below the whole table. | Clicking a parameter name opens row history in a side panel: every season's value and quote, the reason for each change, related tests. | Before demo |
| 2 | Value details cover what you're comparing | The popover is 528px tall on a 900px screen (59%) and sits over the neighbouring seasons. | Dock the detail panel on the right at 400px. The table stays visible and arrow keys move between cells. | Before demo |
| 3 | Values don't look clickable | The only cue is a grey hint in the table header. There is no icon, underline or tip before the first click. | Dotted underline and a source icon on hover and focus, plus a one-time tip: "Click any value to see where it came from." | Before demo |
| 4 | Phones show one season at a time | At 390px only 1 of 4 season columns fits, and the first table row starts at y=665 on an 844px screen. | Under 640px, one card per parameter with the seasons stacked; shrink the header block. | Before demo |
| 5 | Changes are marked by color alone | The green fill has 1.34:1 contrast against white. 11 of 44 Fins cells and 12 of 40 Recovery cells are green, and the legend sits under the table. | Add a small changed marker and "was X" text, move the legend above the table, add "Only rows that changed". | Before demo |
| 6 | Nothing responds when you act | The stylesheet has 0 pressed-state rules and 2 transitions (nav chevron, mobile drawer). Popover, dialogs, search and toasts appear instantly. | Apply the motion table in the design spec, with a pressed state on every button. | Before demo |
| 7 | Status labels need decoding | "Check", "2 sources", "Not in docs" and "Not set yet" are explained only in the legend under the table. | Rename to "Needs check" and "Sources disagree", add tooltips, put the legend on top. | Before demo |
| 8 | Touch targets are small | On the phone Fins page, 96 of 113 visible controls are under 44px, including every button (32px) and nav row (32px). | Raise controls to 44px when the pointer is coarse. | Next |
| 9 | No one to ask | No owner, author or contact appears anywhere, so a new member can't tell who knows a value. | An "Ask" line per component with each season's lead, and "Suggested by" and "Approved by" on values. | Next |
| 10 | Home leads with zeros | 10 of 12 component rows read 0 values, 0 reviewed and 0 open questions. | Show components in progress first, collapse the not-started ones, add "Recently changed". | Next |
| 11 | Focus doesn't follow navigation | No skip link, and focus stays where it was after a page change. | Add a skip link and focus the page title on every route change. | Next |
| 12 | Links can't point at a value | Routes stop at the component (#fins). The open panel and the search query aren't in the URL. | Routes like /c/fins/material/2025-26, so a value can be pasted into a team chat. | Next |
| 13 | Reviews live in one browser | "Mark as reviewed" saves to this browser only. | Store reviewer and date on the server (phase 7). | Next |
| 14 | Nav groups with one child | Payload mechanical, Payload electrical and Safety each hold one page under a different name. | Link the group itself, or name the page after the group. | Later |
| 15 | Long quotes crowd the timeline | The longest test quotes run 3 lines on desktop and about twice that on phones. | Clamp to 3 lines with "Show full quote". | Later |

## References

Refero is worth using, but not for the reason you'd expect. It's a library of real product screens, user flows and site styles for web and iOS. Its docs don't mention animation, motion or video, and it doesn't ship components as code. Its agent connection needs a paid Pro, Team or Lifetime plan, which is why our call to it in the earlier session failed. For hover, press and transition behavior, use the motion sources below. For working components, use Radix or shadcn/ui.

| Resource | What it gives you | Use it for |
| --- | --- | --- |
| [Refero](https://doc.refero.design/mcp/getting-started) | Real screens, flows and site styles for web and iOS; style records sometimes include component HTML ([data model](https://doc.refero.design/mcp/data-model)) | Seeing how shipped products lay out a detail panel, history view or data table |
| [Mobbin](https://mobbin.com/blog/mobbin-vs-page-flows) | 620,000+ screens and 153,400+ flows for web and iOS. Flows are video, so you can scrub a transition. Pro is $10 a month billed yearly, with a limited free plan | The real motion references you were looking for: panels, sheets, palettes. The numbers come from Mobbin's own comparison page |
| [Page Flows](https://mobbin.com/blog/mobbin-vs-page-flows) | Annotated screen recordings of real journeys on iOS, Android, web and email. $8.25 a month billed yearly | Step-by-step flows with notes, such as review and approval |
| [Primer components](https://primer.style/product/components/) | GitHub's components and patterns, such as [Overlay](https://primer.style/product/components/overlay/) and [Dialog](https://primer.style/components/dialog) | The exact behavior of the patterns we already copy |
| Primer primitives 11.10 (npm) | Color, size and motion tokens: hover 100 ms, state change 200 ms, enter 300 ms, exit 200 ms | The token values in the design spec |
| [Radix Primitives](https://www.radix-ui.com/primitives) | Unstyled, accessible [Popover](https://www.radix-ui.com/primitives/docs/components/popover), [Dialog](https://www.radix-ui.com/primitives/docs/components/dialog), Tooltip and more | Correct focus and keyboard handling without writing it |
| [shadcn/ui](https://ui.shadcn.com/docs/components) | Copy-in components, including a [Sheet](https://ui.shadcn.com/docs/components/base/sheet) that opens from any side | The mobile bottom sheet; a common enough library that Replit's agent should handle it well |
| [cmdk](https://fixdevs.pages.dev/blog/cmdk-not-working/) | Command palette with keyboard navigation; shouldFilter={false} turns off its built-in filtering | The search palette, with our own ranking |
| [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) | Concrete rules for interactions, animation, forms, performance and accessibility; also [packaged as an agent command](https://vercel.com/changelog/web-interface-guidelines-now-available-as-an-agent-command) | A checklist to paste into Replit for the polish phase |
| [Emil Kowalski, Great animations](https://emilkowal.ski/ui/great-animations) and [Animations on the Web](https://animations.dev/learn/making-it-feel-right/intro) | Ease-out for responsiveness, most animations under 300 ms, transform and opacity only, no animation on keyboard-triggered actions | Tuning the detail panel and palette |
| [NN/g, Executing UX animations](https://www.nngroup.com/articles/animation-duration/) | About 100 ms for simple feedback, 200 to 300 ms for larger changes, entrances slightly longer than exits | Justifying the timing to the team |
| [Rauno Freiberg, Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design) | An essay on the small interaction details that make an interface feel right | Design inspiration for the polish pass |

You don't need an animation library for this app. Vercel's guidelines say to prefer CSS, then the Web Animations API, then a JavaScript library, and every transition in the motion table is plain CSS.

## QA checklist

Run this before anyone from NUSTARS sees the build. The first three groups are pass or fail; the last is a five-minute test with someone who hasn't seen the app.

**Data integrity**

- [ ] The seed hash test passes, so seed.json is unchanged.
- [ ] Fins shows 37 values and Recovery 29, and every one opens a source, a location and evidence.
- [ ] Spot-check 10 random quotes against the Drive files by hand.
- [ ] No text anywhere was written by a model: summaries, reasons and labels come from the seed or the UI copy.
- [ ] Nothing writes to Google Drive. Any Google API access uses read-only scopes.
- [ ] The "not yet reviewed by the team" notice shows until NUSTARS reviews the values.

**Behavior**

- [ ] Every query in the search test table returns its expected first result.
- [ ] The detail panel never covers the clicked cell; arrow keys move the selection; Esc closes and returns focus.
- [ ] Clicking a parameter name shows its full row history.
- [ ] A suggestion without a quote is blocked with an error beside the field, and focus moves there.
- [ ] An approved suggestion shows with reviewer and date; a rejected one never shows.

**Layout and access**

- [ ] No horizontal page scroll at 1440, 1024 and 390px.
- [ ] Light and dark themes both pass AA contrast; changed values carry a non-color marker.
- [ ] Every control is reachable by keyboard, with a visible focus ring and a skip link.
- [ ] Controls are 44px tall on touch screens.
- [ ] Under reduced motion, nothing moves; only fades remain.
- [ ] The browser console shows zero errors on every page.

**Five-minute hallway test** (one new member, no help)

- [ ] "What fin material have we used, and why did it change?" Answered in under 60 seconds.
- [ ] "What went wrong with drogue deployment?" They find the callout or the tests.
- [ ] "This value is wrong; fix it." A sourced suggestion is submitted in under 60 seconds.

## Sources

- [Refero MCP: getting started](https://doc.refero.design/mcp/getting-started) and [data model](https://doc.refero.design/mcp/data-model)
- [Refero Styles, notes by Nicolas Deville](https://notes.nicolasdeville.com/ai/refero-styles/)
- [Mobbin vs Page Flows](https://mobbin.com/blog/mobbin-vs-page-flows) (Mobbin's own comparison)
- [Replit Agent modes](https://docs.replit.com/core-concepts/agent/agent-modes), [model selector](https://docs.replit.com/features/agent/model-selector.md) and [Plan mode](https://docs.replit.com/features/agent/plan-mode.md)
- [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines)
- [Emil Kowalski, Great animations](https://emilkowal.ski/ui/great-animations)
- [NN/g, Executing UX Animations: Duration and Motion Characteristics](https://www.nngroup.com/articles/animation-duration/)
- [shadcn/ui Sheet](https://ui.shadcn.com/docs/components/base/sheet)
- [cmdk troubleshooting, shouldFilter](https://fixdevs.pages.dev/blog/cmdk-not-working/)
- Primer primitives 11.10.0 motion tokens, read from the npm package

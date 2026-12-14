# NUSTARS Knowledge Handbook

A read-only website that helps Northwestern rocketry students find component values, design changes, tests and original evidence across seasons.

## Start here

The student maintenance guide is `README.md`. No database, sign-in, API credentials, or Drive connection is needed to browse the handbook. Drive links open the original documents.

- Application: `artifacts/nustars-handbook`
- Verified content: `artifacts/nustars-handbook/src/data/seed.json`
- Rocket dimensions and provenance: `artifacts/nustars-handbook/src/data/rockets.ts`
- Original specification and seed: `attached_assets/`
- Superseded prompts and mockups remain in archive folders.

Use the managed workflow `artifacts/nustars-handbook: web` for preview. The API server and mockup sandbox are not dependencies of this browse-only application.

## Content rules

Never paraphrase evidence, invent missing values, or generate engineering summaries. Every addition or correction must include its exact source sentence or table rows, Drive document and page. Preserve conflicting sources. Missing values remain visible.

The supplied seed remains unchanged during implementation. Future sourced updates require owner approval, either for a separate additive collection or for deliberately replacing this baseline and updating its integrity test. The owner approved two additive 2024–25 Fins analysis excerpts on 2026-11-02; see the Fins source review and `src/data/reviewed-analyses.ts`. Inclusion approval is not engineering design approval.

Follow the official NUSTARS site's black header, charcoal-gray body and horizontal wordmark, with readable lighter neutral evidence panels and Northwestern purple as the only interaction accent. Use Oswald (weight 300) for display headings, IBM Plex Sans for interface/evidence text, and IBM Plex Mono for numbers. Do not import the official site's licensed Interface font or Squarespace scripts/styles. Search is deterministic; no model-generated answers or fuzzy matching.

## Checks

```sh
pnpm --filter @workspace/nustars-handbook run typecheck
node --test scripts/handbook-data.test.mjs
```

See README for running locally and maintaining content. Do not run database migration commands for this app.

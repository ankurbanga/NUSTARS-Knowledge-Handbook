/**
 * Typed, read-only catalog: protected seed plus owner-approved additive records.
 * The seed file itself is never modified.
 */
import seed from './seed.json';
import { reviewedAnalyses } from './reviewed-analyses';

export type Season = { id: string; label: string; competition: string; project: string | null };
export type Group = { id: string; name: string; note?: string };
export type Source = { title: string; season: string | null; kind: string; url: string; coversSeveralSeasons?: boolean };
export type SourceRef = { id: string; location: string | null };
export type Evidence = { type: string; text?: string; header?: string[]; rows?: string[][] };
export type Cell = {
  status: string; value?: string; compareKey?: string | null; designNote?: string | null; flag?: string | null;
  source?: SourceRef; evidence?: Evidence; note?: string | null;
  otherSource?: { value?: string; source?: SourceRef; evidence?: Evidence };
  alsoIn?: { source?: SourceRef; evidence?: Evidence };
  seeComponent?: string | null;
};
export type Row = { id: string; section: string; label: string; cells: Record<string, Cell> };
export type Quoted = { text: string; source: SourceRef | null };
export type ChangeItem = { parameter: string; rowId: string; from: string | null; to: string | null; kept: string | null; goal: string | null; reason: Quoted | null; note: string | null; source: SourceRef | null; related: Quoted | null };
export type Change = { season: string; label: string; items: ChangeItem[] };
export type Test = { season: string; kind: string; title: string; date: string | null; result: { label: string; tone: string } | null; evidence: Evidence | null; contextEvidence?: Evidence; evidenceLimits?: string; extra: string | null; source: SourceRef | null };
export type OpenItem = { season: string; kind: string; prefix: string | null; text: string; textIsQuote: boolean; source: SourceRef | null };
export type Callout = { title: string; items?: { season: string; quote: string; source: SourceRef | null }[]; context?: { quote: string; source: SourceRef | null } | null };
export type DriveDoc = { title: string; season: string; driveId: string; url: string };
export type ComponentData = {
  id: string; name: string; group: string; aliases: string[]; status: string; note?: string | null;
  rows?: Row[]; changes?: Change[]; tests?: Test[]; openItems?: OpenItem[]; callouts?: Callout[];
  driveDocs?: DriveDoc[]; seasonReportsCoverIt?: boolean;
};

export const seasons = seed.seasons as Season[];
export const groups = seed.groups as Group[];
// Append only: baseline indices are evidence URLs used by search and season pages.
export const components: ComponentData[] = (seed.components as unknown as ComponentData[]).map((component) => {
  const additions = reviewedAnalyses.filter((entry) => entry.component === component.id);
  return additions.length
    ? { ...component, tests: [...(component.tests ?? []), ...additions.map((entry) => entry.record)] }
    : component;
});
export const sources = seed.sources as Record<string, Source>;
export const evidenceTypes = seed.meta.evidenceTypes as Record<string, string>;
export const groupNames: Record<string, string> = Object.fromEntries(groups.map((g) => [g.id, g.name]));

export const seasonById = (id?: string | null) => seasons.find((s) => s.id === id);
export const seasonLabel = (id?: string | null) => seasonById(id)?.label ?? id ?? '';
export const componentFor = (id?: string | null) => components.find((c) => c.id === id);
export const sourceFor = (id?: string | null) => (id ? sources[id] : undefined);
export const documentedComponents = () => components.filter((c) => c.rows?.length);

export const valueCount = (component: ComponentData) =>
  component.rows?.reduce((n, row) => n + Object.values(row.cells).filter((c) => c.status === 'value').length, 0) ?? 0;

export const cellValue = (cell?: Cell) =>
  !cell ? 'Not in docs'
    : cell.status === 'notInDocs' ? 'Not in docs'
      : cell.status === 'notSetYet' ? 'Not set yet'
        : cell.value ?? 'Not in docs';

const sameValue = (a: Cell, b: Cell) => (a.compareKey ?? a.value ?? '').toLowerCase() === (b.compareKey ?? b.value ?? '').toLowerCase();

/** True when both cells are values, neither carries a design note, and (compareKey ?? value) differs, ignoring case. */
export const changedAt = (row: Row, i: number) => {
  if (i < 1) return false;
  const prev = row.cells[seasons[i - 1].id], current = row.cells[seasons[i].id];
  return prev?.status === 'value' && current?.status === 'value' && !prev.designNote && !current.designNote && !sameValue(prev, current);
};
export const rowIsChanged = (row: Row) => seasons.some((_, i) => changedAt(row, i));

/* Stable in-page anchors, shared by component pages, season pages and search. */
export const changeAnchor = (groupIndex: number, itemIndex: number) => `change-${groupIndex}-${itemIndex}`;
export const testAnchor = (index: number) => `test-${index}`;
export const openAnchor = (index: number) => `open-${index}`;

export type SeasonChange = { component: ComponentData; change: Change; groupIndex: number; item: ChangeItem; itemIndex: number };
export type SeasonTest = { component: ComponentData; test: Test; index: number };
export type SeasonOpen = { component: ComponentData; item: OpenItem; index: number };
export type SeasonDocument = { title: string; kind: string; url: string; component?: ComponentData; sourceId?: string };

/** Everything the catalog records for one season, across components. */
export function seasonRecord(seasonId: string) {
  const changes: SeasonChange[] = [];
  const tests: SeasonTest[] = [];
  const openItems: SeasonOpen[] = [];
  const documents: SeasonDocument[] = [];
  for (const component of components) {
    (component.changes ?? []).forEach((change, groupIndex) => {
      if (change.season !== seasonId) return;
      change.items.forEach((item, itemIndex) => changes.push({ component, change, groupIndex, item, itemIndex }));
    });
    (component.tests ?? []).forEach((test, index) => { if (test.season === seasonId) tests.push({ component, test, index }); });
    (component.openItems ?? []).forEach((item, index) => { if (item.season === seasonId) openItems.push({ component, item, index }); });
  }
  for (const [sourceId, source] of Object.entries(sources)) {
    if (source.season === seasonId) documents.push({ title: source.title, kind: source.kind, url: source.url, sourceId });
  }
  for (const component of components) {
    for (const doc of component.driveDocs ?? []) {
      if (doc.season === seasonId) documents.push({ title: doc.title, kind: 'Drive file', url: doc.url, component });
    }
  }
  return { changes, tests, openItems, documents };
}

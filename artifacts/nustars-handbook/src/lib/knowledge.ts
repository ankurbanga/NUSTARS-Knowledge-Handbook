/**
 * Pure helpers that reorganise catalog records for reading. Nothing here adds
 * engineering text: labels are row ids, recorded kinds or counts.
 */
import { openAnchor, testAnchor, type ComponentData, type OpenItem, type Row, type Test } from '../data/seed';

/** Rows that record a design choice rather than a dimension, by existing row id. */
export const QUALITATIVE_ROW_IDS: Record<string, string[]> = {
  fins: ['material', 'shape', 'attach'],
  recovery: ['scheme', 'fc'],
};

export function qualitativeRows(component: ComponentData): Row[] {
  const ids = QUALITATIVE_ROW_IDS[component.id] ?? [];
  const rows = component.rows ?? [];
  return ids.map((id) => rows.find((r) => r.id === id)).filter((r): r is Row => Boolean(r));
}

export const ALL = 'all';
export type TestFilter = { season: string; kind: string };
export const NO_FILTER: TestFilter = { season: ALL, kind: ALL };

export type IndexedTest = { test: Test; index: number; anchor: string };
export const indexedTests = (component: ComponentData): IndexedTest[] =>
  (component.tests ?? []).map((test, index) => ({ test, index, anchor: testAnchor(index) }));

export const testMatches = (test: Test, filter: TestFilter) =>
  (filter.season === ALL || test.season === filter.season) && (filter.kind === ALL || test.kind === filter.kind);

export const filterTests = (component: ComponentData, filter: TestFilter) =>
  indexedTests(component).filter(({ test }) => testMatches(test, filter));

/** Recorded kinds in first-appearance order, with counts. */
export function testKinds(component: ComponentData): [string, number][] {
  const counts = new Map<string, number>();
  for (const t of component.tests ?? []) counts.set(t.kind, (counts.get(t.kind) ?? 0) + 1);
  return [...counts.entries()];
}
export function testSeasons(component: ComponentData): string[] {
  return [...new Set((component.tests ?? []).map((t) => t.season))];
}

export const isGap = (item: OpenItem) => item.kind === 'missingFromDocs';
export type IndexedOpen = { item: OpenItem; index: number; anchor: string };
export function splitOpenItems(component: ComponentData) {
  const all = (component.openItems ?? []).map((item, index) => ({ item, index, anchor: openAnchor(index) }));
  return { questions: all.filter((o) => !isGap(o.item)), gaps: all.filter((o) => isGap(o.item)) };
}

/** What must be revealed so that `anchor` is reachable, given the current UI state. */
export function revealFor(component: ComponentData, anchor: string, filter: TestFilter): { resetFilter: boolean; openGaps: boolean } {
  const test = /^test-(\d+)$/.exec(anchor);
  const open = /^open-(\d+)$/.exec(anchor);
  const t = test ? component.tests?.[Number(test[1])] : undefined;
  const o = open ? component.openItems?.[Number(open[1])] : undefined;
  return { resetFilter: Boolean(t && !testMatches(t, filter)), openGaps: Boolean(o && isGap(o)) };
}

/** Index-page summary derived only from record counts. */
export function knowledgeSummary(component: ComponentData) {
  const changes = component.changes ?? [];
  const items = changes.flatMap((c) => c.items);
  return {
    choices: qualitativeRows(component).length,
    changes: items.length,
    reasons: items.filter((i) => i.reason).length,
    tests: component.tests?.length ?? 0,
    kinds: testKinds(component).map(([k]) => k),
    questions: splitOpenItems(component).questions.length,
  };
}

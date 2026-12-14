/** Presentation labels and deterministic helpers shared by component and season pages. */
import { seasons, sourceFor, type ComponentData, type Row, type Source, type SourceRef } from '../data/seed';

export const humanize = (key: string) => {
  const words = key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const FLAG_INFO: Record<string, { label: string; hint: string }> = {
  documentsDisagree: { label: 'Sources disagree', hint: 'Two documents give different values. Both are shown with their sources.' },
  needsCheck: { label: 'Needs check', hint: 'Copied from the documents, but the seed marks it for confirmation.' },
};
export const flagInfo = (flag: string) => FLAG_INFO[flag] ?? { label: humanize(flag), hint: '' };

export const STATUS_HINT: Record<string, string> = {
  notInDocs: 'No document in the seed states this value.',
  notSetYet: 'This season has not set a value yet.',
};

export const EVIDENCE_CAPTION: Record<string, string> = {
  quote: 'Quote · word for word',
  table: 'Table row · word for word',
  values: 'Values · as listed, not a verbatim sentence',
};

export const OPEN_KIND: Record<string, string> = { openQuestion: 'Open question', missingFromDocs: 'Missing from docs' };

export const toneClass = (tone?: string) => (tone === 'success' ? 'chip-success' : tone === 'attention' ? 'chip-attention' : '');

/* ── Citation index for the Sources table ── */
export type Citation = { id: string; source: Source; count: number; locations: string[]; unlocated: number };
export function citationsFor(component: ComponentData): Citation[] {
  const refs: (SourceRef | null | undefined)[] = [];
  for (const row of component.rows ?? []) for (const cell of Object.values(row.cells)) refs.push(cell.source, cell.otherSource?.source, cell.alsoIn?.source);
  for (const change of component.changes ?? []) for (const item of change.items) refs.push(item.reason?.source, item.source, item.related?.source);
  for (const test of component.tests ?? []) refs.push(test.source);
  for (const item of component.openItems ?? []) refs.push(item.source);
  for (const callout of component.callouts ?? []) refs.push(callout.context?.source, ...(callout.items ?? []).map((x) => x.source));
  const byId = new Map<string, Citation>();
  for (const ref of refs) {
    if (!ref?.id) continue;
    const source = sourceFor(ref.id);
    if (!source) continue;
    const entry = byId.get(ref.id) ?? { id: ref.id, source, count: 0, locations: [], unlocated: 0 };
    entry.count += 1;
    if (ref.location) { if (!entry.locations.includes(ref.location)) entry.locations.push(ref.location); }
    else entry.unlocated += 1;
    byId.set(ref.id, entry);
  }
  const order = (c: Citation) => (c.source.season ? seasons.findIndex((s) => s.id === c.source.season) : seasons.length);
  return Array.from(byId.values()).sort((a, b) => order(a) - order(b) || a.source.title.localeCompare(b.source.title));
}

/* ── Related tests: deterministic keyword match, shown to the reader ── */
const RELATED_TERMS: Record<string, string[]> = {
  'fins/material': ['G10', 'aluminum', 'fiberglass'],
  'fins/attach': ['fin can', 'clamp', 'slot', 'modular'],
  'fins/active': ['servo', 'fin tab'],
  'fins/flutter': ['flutter'],
  'recovery/scheme': ['dual-deploy', 'dual deploy', 'stack'],
  'recovery/drogue': ['drogue parachute', 'under drogue'],
  'recovery/main': ['main parachute deploy', 'main parachute is', 'under main'],
  'recovery/drogue-chg': ['drogue charge', 'charges'],
  'recovery/main-chg': ['main parachute charges'],
  'recovery/cord': ['shock cord', 'harness'],
  'recovery/fc': ['Blue Raven', 'EasyMini', 'TeleMega', 'flight computer'],
  'recovery/v-drogue': ['under drogue'],
  'recovery/v-main': ['under main'],
};
export const termsFor = (component: ComponentData, row: Row) => RELATED_TERMS[`${component.id}/${row.id}`] ?? [row.label];
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function relatedTests(component: ComponentData, row: Row) {
  const patterns = termsFor(component, row).map((term) => new RegExp(`(^|[^a-z0-9])${escapeRegExp(term.toLowerCase())}`));
  return (component.tests ?? []).filter((test) => {
    const haystack = [test.title, test.evidence?.text, ...(test.evidence?.rows?.flat() ?? []), test.contextEvidence?.text, test.extra].filter(Boolean).join(' ').toLowerCase();
    return patterns.some((pattern) => pattern.test(haystack));
  });
}

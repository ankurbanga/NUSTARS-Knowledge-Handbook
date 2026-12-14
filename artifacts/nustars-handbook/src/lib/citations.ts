import audit from '../data/citation-audit.json';
import { sources, type Evidence, type SourceRef } from '../data/seed';

export const citationKey = (id: string, location?: string | null) => `${id}|${location ?? ''}`;
/** A missing mapping must never acquire an inferred PDF position. */
export function sourceLocationFor(url: string, location?: string | null, evidence?: Evidence | string | null): string {
  const id = Object.entries(sources).find(([, source]) => source.url.split('#')[0] === url.split('#')[0])?.[0]
    ?? ({ '1Pf3SSHQYwSOQAKD84roL87Qpr11EdqC5': 'sl24cdr', '1Is3TGEChjLwQFNEfohbS2fqxJENFjd38': 'sl25cdr', '1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ': 'irec26' } as Record<string,string>)[url.match(/\/d\/([^/]+)/)?.[1] ?? ''];
  const entry = (audit.locations as Record<string, { label: string }>)[citationKey(id ?? '', location)];
  if (entry) return entry.label;
  const text = typeof evidence === 'string' ? evidence : evidence?.text;
  const evidenceLocation = text && audit.evidenceLocations.find((item) => item.source === id && text.includes(item.text));
  if (evidenceLocation && !/\bpp?\.\s*\d/.test(location ?? '')) return evidenceLocation.label;
  if (id && sources[id]?.kind === 'PDF') {
    const pages = (audit.verifiedPrintedPages as Record<string, Record<string, number>>)[id] ?? {};
    // Read every explicitly cited group; do not apply a blanket offset to a document.
    const groups = [...(location ?? '').matchAll(/\bpp?\.\s*(\d+)(?:[–-](\d+))?/g)];
    const physical = groups.map((match) => {
      const start = Number(match[1]), end = Number(match[2] ?? start);
      if (end < start || end - start > 100) return null;
      const range = Array.from({ length: end - start + 1 }, (_, i) => pages[String(start+i)]);
      if (range.some((page) => page === undefined)) return null;
      return range.length > 1 ? `${range[0]}–${range.at(-1)}` : `${range[0]}`;
    });
    const printed = location?.replace(/\s*\(PDF page \d+\)/, '').replace(/\b(p{1,2}\.)/, 'Printed $1') || 'Printed page not recorded';
    if (groups.length && physical.every((page) => page !== null)) {
      return `${printed} · PDF ${groups.length > 1 || groups[0][2] ? 'pages' : 'page'} ${physical.join(', ')}`;
    }
    return `${printed} · PDF page not verified`;
  }
  return location || 'Page or section not recorded';
}
export function citationLocation(ref?: SourceRef | null, evidence?: Evidence | string | null): string {
  return ref ? sourceLocationFor(sources[ref.id]?.url ?? '', ref.location, evidence) : 'No source location recorded';
}
/** A Drive page fragment is not a working page jump. Keep manual location visible. */
export const originalDriveUrl = (url: string) => url.replace(/#page=\d+$/, '');

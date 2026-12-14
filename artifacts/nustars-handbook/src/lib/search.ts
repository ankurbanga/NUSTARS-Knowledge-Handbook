/**
 * Deterministic handbook search, exactly as specified in the Launchpad brief
 * ("Search algorithm"):
 *
 * 1. Lowercase, strip punctuation, drop stop words, singularize words longer than 3 letters.
 * 2. Intent words shift ranking: why/reason/change/changed favour changes; test/tested/flight
 *    favour tests; question/open/unknown favour open items.
 * 3. Expand each remaining word with the fixed synonym list; a synonym match counts 0.8.
 * 4. Score by where the best match lands: title 5, values 3, anywhere else 1. Component
 *    aliases are "anywhere else" (weight 1) for every record of the component: rows, changes,
 *    tests and open items. They reach title weight only on the component's own page.
 * 5. Every query word must match; otherwise show partial matches and say so.
 * 6. Multiply by type (values 1.2, pages 1.1, changes 1.0, tests 0.9, open items 0.7,
 *    documents 0.6). Intent words add 2 to changes and 1.5 to tests or open items.
 *    A query equal to a page name adds 20.
 * 7. Group by type, at most 6 values and 4 of everything else, and report the synonyms used.
 *
 * No language model, embeddings or fuzzy matching. Pure functions, no DOM.
 */
import {
  components, seasons, sources, groupNames, seasonLabel, cellValue, valueCount,
  changeAnchor, testAnchor, openAnchor, type Evidence,
} from '../data/seed';
import { rockets, allSectionNames, sectionLengthText, sectionDiameterText, diameterText, FINS } from '../data/rockets';

/* ── Fixed lists, copied verbatim from the brief ── */
export const STOP_WORDS: readonly string[] = ['what', 'whats', 'have', 'has', 'we', 'weve', 'done', 'do', 'did', 'does', 'on', 'the', 'of', 'a', 'an', 'for', 'is', 'was', 'were', 'how', 'about', 'our', 'in', 'to', 'used', 'use', 'it', 'its', 'deal', 'with', 'and', 'or', 'past', 'year', 'years', 'been', 'any', 'all', 'show', 'me', 'tell', 'which', 'why', 'there', 'last', 'this', 'that'];

export const SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  chute: ['parachute', 'chute'], parachute: ['parachute', 'chute'],
  charge: ['charge', 'black powder', 'ejection'], powder: ['black powder', 'charge'], ejection: ['ejection', 'charge'], bp: ['black powder', 'charge'],
  altimeter: ['altimeter', 'flight computer', 'telemega', 'easymini', 'blue raven'], computer: ['computer', 'altimeter', 'telemega', 'easymini', 'blue raven'],
  material: ['material', 'g10', 'fiberglass', 'aluminum', '6061'], made: ['material', 'g10', 'fiberglass', 'aluminum'],
  measurement: ['chord', 'span', 'sweep', 'thickness', 'number of fins', 'planform'], dimension: ['chord', 'span', 'sweep', 'thickness', 'planform'],
  geometry: ['chord', 'span', 'sweep', 'thickness', 'planform', 'geometry'], size: ['size', 'diameter', 'dimension'], shape: ['shape', 'planform', 'geometry'],
  harness: ['harness', 'shock cord'], cord: ['cord', 'harness'],
  clamp: ['clamp', 'fin can', 'attachment'], attachment: ['attachment', 'clamp', 'fin can'], mount: ['mount', 'attachment', 'clamp'],
  aluminum: ['aluminum', '6061'], aluminium: ['aluminum', '6061'], fiberglass: ['fiberglass', 'g10'], fibreglass: ['fiberglass', 'g10'], g10: ['g10', 'fiberglass'],
  deploy: ['deploy', 'deployment', 'separation'], separation: ['separation', 'deploy'],
  fail: ['fail', 'problem'], failure: ['fail', 'problem'], problem: ['problem', 'fail'], issue: ['problem', 'fail'],
  altitude: ['altitude', 'deploys at', ' ft'],
};

export type Intent = 'change' | 'test' | 'open';
export const INTENT_WORDS: Readonly<Record<string, Intent>> = {
  why: 'change', reason: 'change', change: 'change', changed: 'change',
  test: 'test', tested: 'test', flight: 'test',
  question: 'open', open: 'open', unknown: 'open',
};

export type ResultType = 'value' | 'change' | 'test' | 'open' | 'rocket' | 'page' | 'document';
export const FIELD_WEIGHT = { title: 5, value: 3, other: 1 } as const;
export const SYNONYM_WEIGHT = 0.8;
/** Rocket sections are navigational dimension rows; they rank with pages (not in the brief, which predates them). */
export const TYPE_WEIGHT: Readonly<Record<ResultType, number>> = { value: 1.2, page: 1.1, rocket: 1.1, change: 1.0, test: 0.9, open: 0.7, document: 0.6 };
export const INTENT_BONUS: Readonly<Record<Intent, number>> = { change: 2, test: 1.5, open: 1.5 };
export const PAGE_NAME_BONUS = 20;
export const GROUP_LIMIT = { value: 6, other: 4 } as const;
export const GROUP_NAMES: Readonly<Record<ResultType, string>> = {
  value: 'Values', change: 'Why it changed', test: 'Tests and problems', open: 'Open questions',
  rocket: 'Rocket sections', page: 'Pages', document: 'Documents',
};
const BASE_ORDER: ResultType[] = ['value', 'change', 'test', 'open', 'rocket', 'page', 'document'];

/** Example queries shown on the home page and in the empty palette. */
export const EXAMPLE_QUERIES = ['why aluminum', 'drogue charge', 'what have we done on fin flutter', 'parachute failed'];

/* ── Index items ── */
export type SeasonValue = { season: string; value: string; isGap: boolean; flag?: string | null };
export type SearchTarget =
  | { kind: 'row'; component: string; rowId: string }
  | { kind: 'anchor'; component: string; anchor: string }
  | { kind: 'page'; href: string }
  | { kind: 'rocket'; section: string }
  | { kind: 'external'; url: string };
export type SearchItem = {
  key: string;
  type: ResultType;
  title: string;
  sub?: string;
  /** Title field: component plus parameter name (weight 5). */
  tHay: string;
  /** Values field (weight 3). */
  vHay?: string;
  /** Everything else, including component aliases for rows (weight 1). */
  hay: string;
  /** The page name; the +20 bonus applies when the query equals it. */
  names?: string[];
  seasonValues?: SeasonValue[];
  target: SearchTarget;
};

const norm = (text: string) => text.toLowerCase().replace(/[–—]/g, '-').replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
const join = (...parts: (string | null | undefined)[]) => norm(parts.filter(Boolean).join(' '));
const evidenceText = (e?: Evidence | null) => (e ? [e.text, ...(e.rows?.flat() ?? [])].filter(Boolean).join(' ') : '');

export function buildIndex(): SearchItem[] {
  const items: SearchItem[] = [];

  for (const c of components) {
    const group = groupNames[c.group] ?? '';
    items.push({
      key: `page:${c.id}`, type: 'page', title: c.name,
      sub: `${group} · ${c.rows?.length ? `${valueCount(c)} values` : `not documented yet, ${c.driveDocs?.length ?? 0} Drive files`}`,
      tHay: join(c.name, c.aliases.join(' ')), hay: join(c.name, c.aliases.join(' '), group),
      names: [c.name], target: { kind: 'page', href: `/c/${c.id}` },
    });
    if (!c.rows?.length) continue;
    const cName = c.name, aliases = c.aliases.join(' ');

    for (const row of c.rows) {
      const cells = seasons.map((s) => row.cells[s.id]);
      const values = cells.filter((x) => x?.status === 'value').flatMap((x) => [x.value, x.otherSource?.value]).filter(Boolean).join(' ');
      const evidence = cells.flatMap((x) => [evidenceText(x?.evidence), evidenceText(x?.otherSource?.evidence), evidenceText(x?.alsoIn?.evidence), x?.note, x?.designNote]).filter(Boolean).join(' ');
      items.push({
        key: `value:${c.id}:${row.id}`, type: 'value', title: `${cName}: ${row.label}`,
        tHay: join(cName, row.label), vHay: join(values),
        hay: join(cName, aliases, row.section, row.label, values, evidence),
        seasonValues: seasons.map((s) => ({ season: s.label, value: cellValue(row.cells[s.id]), isGap: row.cells[s.id]?.status !== 'value', flag: row.cells[s.id]?.flag })),
        target: { kind: 'row', component: c.id, rowId: row.id },
      });
    }

    (c.changes ?? []).forEach((change, gi) => change.items.forEach((it, ii) => {
      const what = it.from != null || it.to != null ? `, ${it.from ?? 'Not in docs'} to ${it.to ?? 'Not in docs'}` : it.kept ? `, kept ${it.kept}` : it.goal ? `, ${it.goal}` : '';
      const tHay = join(cName, it.parameter, it.from, it.to, it.kept, it.goal);
      items.push({
        key: `change:${c.id}:${gi}:${ii}`, type: 'change', title: `${cName}: ${it.parameter}${what}`,
        sub: `${change.label}. ${it.reason ? `“${it.reason.text}”` : 'No reason written down.'}`,
        tHay, hay: join(tHay, aliases, it.reason?.text, it.note, it.related?.text, 'why reason change changed'),
        target: { kind: 'anchor', component: c.id, anchor: changeAnchor(gi, ii) },
      });
    }));

    (c.tests ?? []).forEach((t, i) => {
      const tHay = join(cName, t.title, t.kind);
      items.push({
        key: `test:${c.id}:${i}`, type: 'test', title: `${cName}: ${t.title}`,
        sub: `${seasonLabel(t.season)}, ${t.kind}${t.result ? `, ${t.result.label}` : ''}. ${evidenceText(t.evidence)}`,
        tHay, hay: join(tHay, aliases, t.result?.label, evidenceText(t.evidence), evidenceText(t.contextEvidence), t.evidenceLimits, t.extra, 'test tested testing'),
        target: { kind: 'anchor', component: c.id, anchor: testAnchor(i) },
      });
    });

    (c.openItems ?? []).forEach((o, i) => {
      const tHay = join(cName, o.text);
      items.push({
        key: `open:${c.id}:${i}`, type: 'open', title: `${o.prefix ? `${o.prefix}: ` : ''}${o.text}`,
        sub: `${cName}, ${seasonLabel(o.season)}, ${o.kind === 'openQuestion' ? 'open question' : 'missing from docs'}`,
        tHay, hay: join(tHay, aliases, o.prefix, 'open question unknown missing'),
        target: { kind: 'anchor', component: c.id, anchor: openAnchor(i) },
      });
    });
  }

  for (const s of seasons) {
    const facts = [s.competition, s.project].filter(Boolean).join(' · ');
    items.push({
      key: `page:season:${s.id}`, type: 'page', title: `${s.label} season`, sub: facts,
      tHay: join(s.label, s.id, 'season'), hay: join(s.label, s.id, 'season', facts),
      names: [s.label, s.id, `${s.label} season`], target: { kind: 'page', href: `/s/${s.id}` },
    });
  }

  /* Rocket sections: one item per section name, with every drawn season inline. */
  for (const name of allSectionNames()) {
    const perSeason = rockets.map((spec) => ({ spec, section: spec.sections.find((x) => x.name === name) }));
    const values = perSeason.map(({ section }) => (section ? sectionLengthText(section) : '')).join(' ');
    const linked = perSeason.flatMap(({ section }) => (section ? [components.find((c) => c.id === section.component)?.name, section.contents] : []));
    const diameters = perSeason.map(({ section }) => (section ? `diameter ${sectionDiameterText(section)}` : '')).join(' ');
    items.push({
      key: `rocket:${name}`, type: 'rocket', title: `Rocket: ${name} length`,
      tHay: join('rocket', name, 'length'), vHay: join(values),
      hay: join('rocket', name, 'length section', values, diameters, ...linked),
      seasonValues: perSeason.map(({ spec, section }) => ({ season: spec.season, value: section ? sectionLengthText(section) : 'Not in this drawing', isGap: !section })),
      target: { kind: 'rocket', section: name },
    });
  }
  const finValues = rockets.map((r) => `root ${r.fins.root} in, tip ${r.fins.tip} in, span ${r.fins.span} in, sweep ${r.fins.sweep} in`);
  items.push({
    key: 'rocket:Fins', type: 'rocket', title: 'Rocket: Fins',
    tHay: join('rocket fins planform'), vHay: join(finValues.join(' ')), hay: join('rocket fins planform root tip span sweep chord', finValues.join(' ')),
    seasonValues: rockets.map((r, i) => ({ season: r.season, value: finValues[i], isGap: false })),
    target: { kind: 'rocket', section: FINS },
  });
  items.push({
    key: 'rocket:overall', type: 'rocket', title: 'Rocket: Overall length',
    tHay: join('rocket overall length'), vHay: join(rockets.map((r) => `${r.length} in`).join(' ')), hay: join('rocket overall total length', rockets.map((r) => `${r.length} in`).join(' ')),
    seasonValues: rockets.map((r) => ({ season: r.season, value: `${r.length} in`, isGap: false })),
    target: { kind: 'rocket', section: '' },
  });
  items.push({
    key: 'rocket:diameter', type: 'rocket', title: 'Rocket: Body diameter',
    tHay: join('rocket body diameter'), vHay: join(rockets.map(diameterText).join(' ')), hay: join('rocket body diameter airframe', rockets.map(diameterText).join(' ')),
    seasonValues: rockets.map((r) => ({ season: r.season, value: diameterText(r), isGap: false })),
    target: { kind: 'rocket', section: '' },
  });

  for (const [id, d] of Object.entries(sources)) {
    items.push({
      key: `doc:${id}`, type: 'document', title: `${d.season ? `${seasonLabel(d.season)} ` : ''}${d.title}`,
      sub: `${d.kind}${d.coversSeveralSeasons || !d.season ? ', covers several seasons' : ''}`,
      tHay: join(d.title, d.kind), hay: join(d.title, d.kind, d.season, 'document'),
      target: { kind: 'external', url: d.url },
    });
  }
  for (const c of components) for (const d of c.driveDocs ?? []) {
    items.push({
      key: `doc:${c.id}:${d.driveId}`, type: 'document', title: `${seasonLabel(d.season)} ${d.title}`, sub: `${c.name} · Drive file`,
      tHay: join(d.title), hay: join(d.title, c.name, d.season, 'document'),
      target: { kind: 'external', url: d.url },
    });
  }
  return items;
}

/* ── Query processing ── */
export type Tokenized = { tokens: string[]; intents: Intent[]; ignored: string[]; intentOnly: string[] };

export function singularize(word: string) {
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.endsWith('ies') ? `${word.slice(0, -3)}y` : word.slice(0, -1);
  return word;
}

export function tokenize(query: string): Tokenized {
  const words = norm(query).replace(/'/g, '').replace(/[^a-z0-9.\-/ ]+/g, ' ').split(/\s+/)
    .map((w) => w.replace(/^[.\-/]+|[.\-/]+$/g, '')).filter(Boolean);
  const tokens: string[] = [], intents: Intent[] = [], ignored: string[] = [], intentOnly: string[] = [];
  for (const raw of words) {
    const intent = INTENT_WORDS[raw];
    if (intent && !intents.includes(intent)) intents.push(intent);
    // "why" and "reason" only signal intent; "change" and "changed" also stay as words.
    if (intent === 'change' && raw !== 'change' && raw !== 'changed') { if (!intentOnly.includes(raw)) intentOnly.push(raw); continue; }
    if (STOP_WORDS.includes(raw)) { if (!ignored.includes(raw)) ignored.push(raw); continue; }
    const word = singularize(raw);
    if (!tokens.includes(word)) tokens.push(word);
  }
  return { tokens, intents, ignored, intentOnly };
}

/** The token first, then its fixed synonyms. */
export function expand(token: string): string[] {
  const list = SYNONYMS[token] ? [...SYNONYMS[token]] : [token];
  if (!list.includes(token)) list.unshift(token);
  return list;
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const prefixCache = new Map<string, RegExp>();
/** Word-prefix match for plain words; substring match for short or non-alphabetic terms. */
export function wordHit(hay: string, term: string) {
  if (term.length <= 2 || /[^a-z]/.test(term)) return hay.includes(term);
  let re = prefixCache.get(term);
  if (!re) { re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(term)}`); prefixCache.set(term, re); }
  return re.test(hay);
}

export function scoreItem(item: SearchItem, q: Tokenized, expansions: string[][], requireAll: boolean) {
  const { tokens } = q;
  let total = 0, hits = 0;
  for (let i = 0; i < tokens.length; i++) {
    let best = 0;
    for (const term of expansions[i]) {
      const weight = term === tokens[i] ? 1 : SYNONYM_WEIGHT;
      if (wordHit(item.tHay, term)) best = Math.max(best, FIELD_WEIGHT.title * weight);
      else if (item.vHay && wordHit(item.vHay, term)) best = Math.max(best, FIELD_WEIGHT.value * weight);
      else if (wordHit(item.hay, term)) best = Math.max(best, FIELD_WEIGHT.other * weight);
    }
    if (best > 0) hits++;
    else if (requireAll) return 0;
    total += best;
  }
  if (!hits) return 0;
  if (item.type === 'page' && item.names) {
    const phrase = tokens.join(' ');
    if (item.names.some((name) => tokenize(name).tokens.join(' ') === phrase)) total += PAGE_NAME_BONUS;
  }
  let multiplier = TYPE_WEIGHT[item.type];
  if (q.intents.includes('change') && item.type === 'change') multiplier += INTENT_BONUS.change;
  if (q.intents.includes('test') && item.type === 'test') multiplier += INTENT_BONUS.test;
  if (q.intents.includes('open') && item.type === 'open') multiplier += INTENT_BONUS.open;
  return total * multiplier * (hits / tokens.length);
}

export type Ranked = { item: SearchItem; score: number };
export type ResultGroup = { type: ResultType; name: string; items: Ranked[]; total: number };
export type SearchResponse = {
  query: string;
  tokens: string[];
  ignored: string[];
  intentOnly: string[];
  intents: Intent[];
  /** Synonyms actually used, e.g. { token: 'chute', terms: ['parachute'] }. */
  expansions: { token: string; terms: string[] }[];
  /** Every term searched for, for highlighting. */
  terms: string[];
  partial: boolean;
  groups: ResultGroup[];
  total: number;
  first: Ranked | null;
};

let defaultIndex: SearchItem[] | null = null;
export const getIndex = () => (defaultIndex ??= buildIndex());

export function search(query: string, index: SearchItem[] = getIndex()): SearchResponse {
  const q = tokenize(query);
  const expansionLists = q.tokens.map(expand);
  const empty: SearchResponse = { query, tokens: q.tokens, ignored: q.ignored, intentOnly: q.intentOnly, intents: q.intents, expansions: [], terms: [], partial: false, groups: [], total: 0, first: null };
  if (!q.tokens.length) return empty;

  const rank = (requireAll: boolean) => index
    .map((item) => ({ item, score: scoreItem(item, q, expansionLists, requireAll) }))
    .filter((r) => r.score > 0);
  let ranked = rank(true);
  let partial = false;
  if (!ranked.length && q.tokens.length > 1) { partial = true; ranked = rank(false); }
  ranked.sort((a, b) => b.score - a.score); // stable: ties keep index order

  let order = q.intents.includes('change') ? (['change', ...BASE_ORDER.filter((t) => t !== 'change')] as ResultType[])
    : q.intents.includes('test') ? (['test', ...BASE_ORDER.filter((t) => t !== 'test')] as ResultType[])
      : q.intents.includes('open') ? (['open', ...BASE_ORDER.filter((t) => t !== 'open')] as ResultType[])
        : BASE_ORDER;
  const topType = ranked[0]?.item.type;
  if ((topType === 'page' || topType === 'rocket') && order[0] !== topType) order = [topType, ...order.filter((t) => t !== topType)];

  const groups = order.map((type) => {
    const all = ranked.filter((r) => r.item.type === type);
    return { type, name: GROUP_NAMES[type], items: all.slice(0, type === 'value' ? GROUP_LIMIT.value : GROUP_LIMIT.other), total: all.length };
  }).filter((g) => g.items.length);

  const expansions = q.tokens
    .map((token, i) => ({ token, terms: expansionLists[i].filter((t) => t !== token).map((t) => t.trim()) }))
    .filter((e) => SYNONYMS[e.token] && e.terms.length);
  const terms = Array.from(new Set(expansionLists.flat().map((t) => t.trim()).filter((t) => t.length >= 2)));

  return { ...empty, expansions, terms, partial, groups, total: ranked.length, first: groups[0]?.items[0] ?? null };
}

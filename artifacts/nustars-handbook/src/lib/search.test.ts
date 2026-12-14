/**
 * Search acceptance tests. Run: pnpm --filter @workspace/nustars-handbook test
 * The expected first results come from the "Search test table" in the Launchpad brief.
 * Nothing in src/lib/search.ts mentions these queries; the ranking is the brief's algorithm.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { search, tokenize, expand, buildIndex, STOP_WORDS, SYNONYMS, type ResultType } from './search';
import { componentFor, seasonRecord } from '../data/seed';
import { NO_FILTER, revealFor } from './knowledge';

test('approved analyses have deterministic, reachable catalog and season targets', () => {
  const fins = componentFor('fins')!;
  for (const [query, title, anchor] of [
    ['normal force', 'Fin Normal Force', 'test-7'],
    ['thrust plate FEA', 'Thrust Plate FEA', 'test-8'],
    ['static normal force analysis', 'Fin Normal Force', 'test-7'],
  ]) {
    const response = search(query);
    // Broad wording can enter the existing partial-match fallback. Do not change
    // ranking or rename a source heading just to force a query-specific first hit.
    const result = response.groups.find((group) => group.type === 'test')!.items[0].item;
    assert.equal(result.title, `Fins: ${title}`);
    if (!response.partial) assert.equal(response.first!.item, result);
    assert.deepEqual(result.target, { kind: 'anchor', component: 'fins', anchor });
    assert.deepEqual(search(query), search(query, buildIndex()));
    const index = Number(anchor.split('-')[1]);
    assert.equal(fins.tests![index].title, title);
    assert.ok(seasonRecord('2024-25').tests.some((entry) => entry.component.id === 'fins' && entry.index === index));
    assert.deepEqual(revealFor(fins, anchor, { season: '2025-26', kind: 'Ground test' }), { resetFilter: true, openGaps: false });
    assert.deepEqual(revealFor(fins, anchor, NO_FILTER), { resetFilter: false, openGaps: false });
  }
});

const ACCEPTANCE: [query: string, type: ResultType, title: string][] = [
  ['drogue charge', 'value', 'Recovery: Drogue charge, primary / backup'],
  ['chute size', 'value', 'Recovery: Drogue parachute'],
  ['why aluminum', 'change', 'Fins: Material, G10 fiberglass to Aluminum 6061-T6'],
  ['what have we done on fin flutter', 'value', 'Fins: Flutter margin'],
  ['g10', 'value', 'Fins: Material'],
  ['parachute failed', 'test', 'Recovery: Flight test 4'],
  ['recovery', 'page', 'Recovery'],
  ['fin can', 'page', 'Fins'],
];

for (const [query, type, title] of ACCEPTANCE) {
  test(`acceptance: "${query}" → ${title}`, () => {
    const result = search(query);
    assert.ok(result.first, `no results for "${query}"`);
    assert.equal(result.first.item.type, type);
    assert.equal(result.first.item.title, title);
    assert.equal(result.groups[0].items[0], result.first, 'first result is the first item of the first group');
  });
}

test('acceptance: "xyzzy" → honest empty state', () => {
  const result = search('xyzzy');
  assert.equal(result.total, 0);
  assert.equal(result.groups.length, 0);
  assert.equal(result.first, null);
  assert.equal(result.partial, false);
  assert.deepEqual(result.tokens, ['xyzzy']);
});

const BRIEF = fileURLToPath(new URL('../../../../attached_assets/Launchpad_build_brief_and_UX_audit_1793558692027.md', import.meta.url));
test('stop words and synonyms are exactly the lists in the brief', { skip: !existsSync(BRIEF) && 'brief not found' }, () => {
  const markdown = readFileSync(BRIEF, 'utf8');
  const block = markdown.match(/```json\n([\s\S]*?)```/);
  assert.ok(block, 'json block in brief');
  const lists = JSON.parse(block[1]) as { stopWords: string[]; synonyms: Record<string, string[]> };
  assert.deepEqual([...STOP_WORDS], lists.stopWords);
  assert.deepEqual(Object.fromEntries(Object.entries(SYNONYMS).map(([k, v]) => [k, [...v]])), lists.synonyms);
});

test('tokenize: lowercase, strip punctuation, drop stop words, singularize > 3 letters', () => {
  const q = tokenize('What have we done on the Fins’ CHARGES, chutes?');
  assert.deepEqual(q.tokens, ['fin', 'charge', 'chute']);
  assert.deepEqual(q.ignored, ['what', 'have', 'we', 'done', 'on', 'the']);
  assert.deepEqual(tokenize('gas').tokens, ['gas'], 'three-letter words are not singularized');
  assert.deepEqual(tokenize('assemblies').tokens, ['assembly']);
  assert.deepEqual(tokenize('harness').tokens, ['harness'], 'words ending in ss are kept');
});

test('intent words shift ranking', () => {
  assert.deepEqual(tokenize('why aluminum').intents, ['change']);
  assert.deepEqual(tokenize('why aluminum').intentOnly, ['why']);
  assert.deepEqual(tokenize('flight test').intents, ['test']);
  assert.deepEqual(tokenize('open question').intents, ['open']);
  assert.equal(search('why aluminum').groups[0].type, 'change');
  assert.equal(search('drogue test').groups[0].type, 'test');
});

test('synonyms used are reported', () => {
  const result = search('chute size');
  assert.deepEqual(result.expansions, [
    { token: 'chute', terms: ['parachute'] },
    { token: 'size', terms: ['diameter', 'dimension'] },
  ]);
  assert.deepEqual(expand('made'), ['made', 'material', 'g10', 'fiberglass', 'aluminum']);
});

test('partial matches are flagged when no item has every word', () => {
  const result = search('aluminum xyzzy');
  assert.equal(result.partial, true);
  assert.ok(result.total > 0);
});

test('component aliases never reach title weight on value rows', () => {
  for (const item of buildIndex().filter((i) => i.type === 'value')) {
    const [component, label] = item.title.split(': ');
    assert.equal(item.tHay, `${component} ${label}`.toLowerCase().replace(/[–—]/g, '-'));
  }
  // "drogue" is a Recovery alias; it must not put the Recovery page above drogue rows.
  assert.equal(search('drogue').first?.item.title, 'Recovery: Drogue parachute');
});

test('values show every season inline', () => {
  const material = search('g10').first!.item;
  assert.deepEqual(material.seasonValues?.map((v) => v.season), ['2023–24', '2024–25', '2025–26', '2026–27']);
});

test('rocket sections are indexed with every drawn season', () => {
  const result = search('nose cone length');
  assert.equal(result.first?.item.type, 'rocket');
  assert.equal(result.first?.item.title, 'Rocket: Nose cone length');
  assert.deepEqual(result.first?.item.seasonValues?.map((v) => `${v.season} ${v.value}`), ['2023–24 6 in', '2024–25 27 in', '2025–26 21.15 in']);
  const booster = buildIndex().find((i) => i.key === 'rocket:Booster');
  assert.deepEqual(booster?.seasonValues?.map((v) => v.value), ['Not in this drawing', '24.75 in', '≈ 53 in']);
});

test('result groups follow the brief limits and names', () => {
  const result = search('recovery');
  for (const group of result.groups) assert.ok(group.items.length <= (group.type === 'value' ? 6 : 4));
  assert.deepEqual(result.groups.map((g) => g.name).filter((n) => !['Values', 'Why it changed', 'Tests and problems', 'Open questions', 'Rocket sections', 'Pages', 'Documents'].includes(n)), []);
});

test('search is deterministic', () => {
  for (const [query] of ACCEPTANCE) assert.deepEqual(search(query), search(query));
});

test('stop-word-only query returns nothing and reports the ignored words', () => {
  const result = search('what have we done');
  assert.equal(result.total, 0);
  assert.deepEqual(result.tokens, []);
  assert.deepEqual(result.ignored, ['what', 'have', 'we', 'done']);
});

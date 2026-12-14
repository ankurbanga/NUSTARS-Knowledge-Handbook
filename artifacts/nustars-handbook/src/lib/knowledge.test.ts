import { test } from 'node:test';
import assert from 'node:assert/strict';
import { componentFor } from '../data/seed';
import { ALL, NO_FILTER, filterTests, knowledgeSummary, qualitativeRows, revealFor, splitOpenItems, testKinds } from './knowledge';

const fins = componentFor('fins')!;
const recovery = componentFor('recovery')!;

test('qualitative rows come from existing seed rows', () => {
  assert.deepEqual(qualitativeRows(fins).map((r) => r.label), ['Material', 'Planform', 'Attachment']);
  assert.deepEqual(qualitativeRows(recovery).map((r) => r.id), ['scheme', 'fc']);
});

test('catalog filters by season and kind, reset shows everything, empty is possible', () => {
  assert.equal(filterTests(fins, NO_FILTER).length, fins.tests!.length);
  assert.deepEqual(filterTests(fins, { season: '2025-26', kind: ALL }).map((t) => t.anchor), ['test-3', 'test-4', 'test-5', 'test-6']);
  assert.deepEqual(filterTests(fins, { season: ALL, kind: 'Analysis' }).map((t) => t.test.title), ['Fin FEA at 5° angle of attack', 'Flutter check, G10 against aluminum', 'Fin Normal Force', 'Thrust Plate FEA']);
  assert.equal(filterTests(fins, { season: '2024-25', kind: 'Analysis' }).length, 2);
  assert.equal(filterTests(fins, { season: '2026-27', kind: 'Analysis' }).length, 0);
  assert.ok(testKinds(recovery).some(([k]) => k === 'Team note'));
});

test('questions and documentation gaps are split by recorded kind, keeping anchors', () => {
  for (const c of [fins, recovery]) {
    const { questions, gaps } = splitOpenItems(c);
    assert.equal(questions.length + gaps.length, c.openItems!.length);
    assert.ok(questions.every((q) => q.item.kind === 'openQuestion'));
    assert.ok(gaps.every((g) => g.item.kind === 'missingFromDocs' && g.anchor === `open-${g.index}`));
  }
});

test('arrivals reveal filtered tests and collapsed gaps', () => {
  assert.deepEqual(revealFor(fins, 'test-0', { season: '2025-26', kind: ALL }), { resetFilter: true, openGaps: false });
  assert.deepEqual(revealFor(fins, 'test-3', { season: '2025-26', kind: ALL }), { resetFilter: false, openGaps: false });
  assert.deepEqual(revealFor(fins, 'open-3', NO_FILTER), { resetFilter: false, openGaps: true });
  assert.deepEqual(revealFor(fins, 'open-0', NO_FILTER), { resetFilter: false, openGaps: false });
});

test('index summary counts only existing records', () => {
  const s = knowledgeSummary(fins);
  assert.equal(s.tests, 9);
  assert.equal(s.choices, 3);
  assert.equal(s.questions, 3);
});

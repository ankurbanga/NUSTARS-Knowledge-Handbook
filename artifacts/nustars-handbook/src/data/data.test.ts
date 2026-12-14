/**
 * Data integrity tests for the seed and the rocket geometry.
 * Run: pnpm --filter @workspace/nustars-handbook test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { componentFor, seasons, seasonRecord, valueCount, changedAt } from './seed';
import baseline from './seed.json';
import { analysisApproval, reviewedAnalyses } from './reviewed-analyses';
import { rockets, rocketForSeason, sectionLengthText, sectionLengthSpoken, diameterText, diameterForComparison } from './rockets';
import media from './media.json';
import { drawingApproval, mediaRecords, reviewedMedia, mediaKindLabels } from './reviewed-media';
import { sourceLocationFor, originalDriveUrl } from '../lib/citations';

const SEED_SHA256 = 'e118ed80d98b5b8eef41e8c5a065b734622c1442552d0372973e61e21e68bbe2';

test('approved photo baseline retains the two verified Fins figures, with exact captions and provenance', () => {
  const bytes = readFileSync(fileURLToPath(new URL('./media.json', import.meta.url)));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), 'cedc6e72eecb0246fc0dfec9c7bed486653be200a50b74d5251b8ebdfb8f9f4c', 'media baseline changes require owner approval');
  assert.equal(media.baseline.approvedOn, '2026-11-02');
  assert.equal(media.baseline.driveId, '1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ');
  assert.deepEqual(media.records.map((r) => [r.component, r.season, r.page, r.figure, r.caption, r.panelCaptions]), [
    ['fins', '2025-26', 11, '5', 'Manufactured Fin Assembly', []],
    ['fins', '2025-26', 47, '36', 'Fin deflection testing setup and load application configuration.', [
      '(a) Fin Assembly Deflection Testing Setup',
      '(b) Fin Assembly Deflection Testing with 151.5 lbf Applied',
    ]],
  ]);
  assert.equal(new Set(media.records.map((r) => r.id)).size, media.records.length);
  for (const record of media.records) {
    assert.ok(componentFor(record.component));
    assert.ok(seasons.some((s) => s.id === record.season));
    assert.equal(record.url, `https://drive.google.com/file/d/${media.baseline.driveId}/view#page=${record.page}`);
  }
});

test('only the owner-selected drawing pair is additive, with exact captions and verified locations', () => {
  assert.equal(drawingApproval.selection, 'sl25-clamp-assembly-pair');
  assert.equal(drawingApproval.approvedOn, '2026-11-03');
  assert.equal(mediaRecords.length, 4);
  assert.deepEqual(mediaRecords.slice(0, 2), media.records.map((record) => ({
    ...record, kind: 'photo', sourceTitle: media.baseline.sourceTitle,
    location: `p. ${record.page}, Fig. ${record.figure}`, approvedOn: media.baseline.approvedOn,
  })));
  assert.deepEqual(reviewedMedia.map((r) => [r.id, r.caption, r.figure, sourceLocationFor(r.url, r.location)]), [
    ['sl25-fin-clamp-subassembly', 'Figure 3.17: Fin Clamp Subassembly Drawing', '3.17', 'Printed p. 19, Fig. 3.17 · PDF page 31'],
    ['sl25-fin-system-assembly', 'Figure 3.18: Fin System Assembly', '3.18', 'Printed p. 20, Fig. 3.18 · PDF page 32'],
  ]);
  for (const record of reviewedMedia) {
    assert.equal(record.component, 'fins');
    assert.equal(record.season, '2024-25');
    assert.equal(record.kind, 'technical-drawing');
    assert.equal(record.sourceTitle, 'Northwestern University - 2025 - CDR Report.pdf');
    assert.equal(record.approvedOn, drawingApproval.approvedOn);
    assert.deepEqual(record.panelCaptions, []);
    assert.equal(record.url, 'https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view');
    assert.equal(originalDriveUrl(record.url), record.url);
    assert.match(record.evidenceLimits!, /not assembly photographs/);
    assert.match(record.evidenceLimits!, /current engineering approval/);
  }
  assert.equal(new Set(mediaRecords.map((r) => r.id)).size, mediaRecords.length);
  assert.deepEqual(mediaRecords.map((r) => r.kind), ['photo', 'photo', 'technical-drawing', 'technical-drawing']);
  assert.deepEqual(Object.values(mediaKindLabels).map((kind) => kind.label), ['Photo', 'CAD / technical drawing', 'Design sketch', 'Test-results plot']);
});

test('seed.json is unchanged', () => {
  const bytes = readFileSync(fileURLToPath(new URL('./seed.json', import.meta.url)));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), SEED_SHA256);
});

test('approved analyses append without changing any baseline record or anchor', () => {
  assert.equal(analysisApproval.decision, 'Approve additive records');
  assert.equal(reviewedAnalyses.length, 2);
  assert.equal(new Set(reviewedAnalyses.map((entry) => entry.id)).size, 2);
  for (const original of baseline.components) {
    const actual = componentFor(original.id)!;
    const originalTests = 'tests' in original ? original.tests ?? [] : [];
    const additions = reviewedAnalyses.filter((entry) => entry.component === original.id);
    assert.deepEqual(actual.tests?.slice(0, originalTests.length) ?? [], originalTests);
    if (additions.length) {
      assert.deepEqual(actual, { ...original, tests: [...originalTests, ...additions.map((entry) => entry.record)] });
    } else assert.deepEqual(actual, original);
  }
  for (const { component, record } of reviewedAnalyses) {
    assert.ok(componentFor(component));
    assert.equal(record.kind, 'Analysis');
    assert.equal(record.season, '2024-25');
    assert.equal(record.result?.tone, 'neutral');
    assert.equal(record.source?.id, 'sl25cdr');
    assert.ok(record.evidenceLimits);
  }
  const [normal, thrust] = reviewedAnalyses.map((entry) => entry.record);
  assert.deepEqual(normal.evidence?.rows, [
    ['Density, ρ [slug/ft³]', '0.00238'], ['Angle of Attack, α [deg]', '6.00'],
    ['Angle of Attack, α [rad]', '0.10'], ['Lift Coefficient, CL', '0.66'],
    ['Maximum Velocity, V [ft/s]', '703'], ['Fin Area, S [ft²]', '0.3159'],
    ['Fin Normal Force [lbf]', '122.05'],
  ]);
  assert.match(normal.source!.location!, /p\. 236.*PDF page 248/);
  assert.match(normal.contextEvidence!.text!, /These calculations will be used later to test and validate as-built fin and fin clamp hardware\./);
  assert.match(thrust.source!.location!, /p\. 239.*PDF page 251/);
  assert.match(thrust.evidence!.text!, /approximately 781\.5 lbf/);
});

test('Fins has 37 values and Recovery 29', () => {
  assert.equal(valueCount(componentFor('fins')!), 37);
  assert.equal(valueCount(componentFor('recovery')!), 29);
});

test('changed cells: Fins 11, Recovery 12', () => {
  const changed = (id: string) => componentFor(id)!.rows!.reduce((n, row) => n + seasons.filter((_, i) => changedAt(row, i)).length, 0);
  assert.equal(changed('fins'), 11);
  assert.equal(changed('recovery'), 12);
});

test('season pages include approved additions alongside the brief records', () => {
  const expected: Record<string, [number, number]> = { '2023-24': [3, 4], '2024-25': [8, 5], '2025-26': [8, 7], '2026-27': [2, 0] };
  for (const [season, [changes, tests]] of Object.entries(expected)) {
    const record = seasonRecord(season);
    assert.equal(record.changes.length, changes, `${season} changes`);
    assert.equal(record.tests.length, tests, `${season} tests`);
  }
});

test('raw section lengths sum to the documented overall length', () => {
  for (const spec of rockets) {
    const sum = spec.sections.reduce((n, s) => n + s.length, 0);
    assert.ok(Math.abs(sum - spec.length) < 1e-9, `${spec.season}: ${sum} ≠ ${spec.length}`);
  }
});

test('2025–26 approximate lengths display as whole inches everywhere', () => {
  const atlas = rocketForSeason('2025-26')!;
  assert.deepEqual(atlas.sections.map(sectionLengthText), ['21.15 in', '≈ 22 in', '≈ 12 in', '≈ 53 in']);
  assert.deepEqual(atlas.sections.slice(1).map(sectionLengthSpoken), [
    'approximately 22 inches, measured from Figure 3',
    'approximately 12 inches, measured from Figure 3',
    'approximately 53 inches, measured from Figure 3',
  ]);
  assert.deepEqual(atlas.sections.slice(1).map((s) => s.length), [21.71, 11.97, 53.17], 'raw geometry kept');
});

test('2023–24 diameter shows forward and aft; 2024–25 compares against aft', () => {
  const old = rocketForSeason('2023-24')!, mid = rocketForSeason('2024-25')!, atlas = rocketForSeason('2025-26')!;
  assert.equal(diameterText(old), '6.17 in forward / 5.15 in aft');
  assert.equal(diameterForComparison(old), 5.15);
  assert.equal(mid.diameter, diameterForComparison(old), '2024–25 diameter is unchanged from the 2023–24 aft diameter');
  assert.notEqual(atlas.diameter, diameterForComparison(mid));
});

test('section contents are verbatim and the bold clause is part of the sentence', () => {
  for (const spec of rockets) for (const s of spec.sections) {
    if (!s.contentsEmphasis) continue;
    assert.ok(s.contents?.includes(s.contentsEmphasis), `${s.name} emphasis is inside the sentence`);
  }
  const atlas = rocketForSeason('2025-26')!;
  assert.match(atlas.sections[1].contentsEmphasis!, /main parachute/);
  assert.match(atlas.sections[3].contentsEmphasis!, /drogue parachute/);
});

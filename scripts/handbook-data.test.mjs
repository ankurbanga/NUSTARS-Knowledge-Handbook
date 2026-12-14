import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { rockets, sectionPath, finPath, SCALE, physicalX } from "../artifacts/nustars-handbook/src/data/rockets.ts";

const original = readFileSync(new URL("../attached_assets/launchpad-seed_1793558692038.json", import.meta.url));
const copied = readFileSync(new URL("../artifacts/nustars-handbook/src/data/seed.json", import.meta.url));
const seed = JSON.parse(copied);
const hash = data => createHash("sha256").update(data).digest("hex");

test("seed remains byte-for-byte identical to the verified attachment", () => {
  assert.equal(hash(original), "e118ed80d98b5b8eef41e8c5a065b734622c1442552d0372973e61e21e68bbe2");
  assert.equal(hash(copied), hash(original));
});

for (const [id, count, changes, tests, questions] of [
  ["fins", 37, 11, 7, 6],
  ["recovery", 29, 10, 7, 6],
]) {
  test(`${id}: exact value and section counts`, () => {
    const component = seed.components.find(c => c.id === id);
    assert.equal(component.rows.flatMap(r => Object.values(r.cells)).filter(c => c.status === "value").length, count);
    assert.equal(component.changes.flatMap(c => c.items).length, changes);
    assert.equal(component.tests.length, tests);
    assert.equal(component.openItems.length, questions);
  });
  test(`${id}: every populated value has known source and verbatim evidence`, () => {
    const component = seed.components.find(c => c.id === id);
    for (const row of component.rows) for (const [season, cell] of Object.entries(row.cells)) {
      if (cell.status !== "value") continue;
      assert.ok(seed.sources[cell.source.id], `${row.id}/${season} missing source`);
      assert.ok(cell.evidence, `${row.id}/${season} missing evidence`);
      assert.ok(cell.evidence.text || cell.evidence.rows?.length, `${row.id}/${season} empty evidence`);
    }
  });
}

test("Fins / Material / 2025–26 contains the required source and quotation", () => {
  const component = seed.components.find(c => c.id === "fins");
  const cell = component.rows.find(r => r.label === "Material").cells["2025-26"];
  assert.equal(cell.value, "Aluminum 6061-T6");
  assert.equal(cell.source.id, "irec26");
  assert.match(cell.source.location, /p\. 8/);
  assert.match(cell.evidence.text, /^The fins were initially/);
});

test("all twelve components remain available and ten retain their source-file lists", () => {
  assert.equal(seed.components.length, 12);
  assert.equal(seed.components.filter(c => c.status === "notStarted").length, 10);
  for (const c of seed.components.filter(c => c.status === "notStarted")) {
    assert.ok(Array.isArray(c.driveDocs));
  }
});

test("rocket sections sum to sourced overall lengths using one equal-axis scale", () => {
  for (const rocket of rockets) {
    assert.ok(Math.abs(rocket.sections.reduce((sum, s) => sum + s.length, 0) - rocket.length) < .001);
    assert.equal(physicalX(rocket.length) - physicalX(0), rocket.length * SCALE);
    for (let i = 0; i < rocket.sections.length; i++) assert.ok(!/NaN|undefined/.test(sectionPath(rocket, i)));
    assert.ok(!/NaN|undefined/.test(finPath(rocket, 1)));
  }
  assert.equal(rockets[0].fins.offset, .5);
  assert.deepEqual(rockets[2].sections.filter(s => s.approximate).map(s => s.length), [21.71, 11.97, 53.17]);
  assert.equal(rockets[2].sections[0].approximate, undefined);
});

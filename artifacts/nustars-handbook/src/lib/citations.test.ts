import test from 'node:test';
import assert from 'node:assert/strict';
import { citationLocation, originalDriveUrl, sourceLocationFor } from './citations';
import { sources } from '../data/seed';

test('verified printed pages resolve to physical PDF positions, not guessed offsets', () => {
  assert.equal(citationLocation({ id:'sl24cdr', location:'p. 9, §3.2' }), 'Printed p. 9, §3.2 · PDF page 18');
  assert.equal(citationLocation({ id:'sl25cdr', location:'p. 37, Table 3.3' }), 'Printed p. 37, Table 3.3 · PDF page 49');
  assert.equal(citationLocation({ id:'sl25cdr', location:'p. 236, §A.1.1, Table A.1 (PDF page 248)' }), 'Printed p. 236, §A.1.1, Table A.1 · PDF page 248');
  assert.match(citationLocation({ id:'sl24cdr',location:'p. 99' }),/PDF page not verified/);
});
test('multiple groups and ranges retain all locations', () => {
  assert.equal(citationLocation({id:'sl24cdr',location:'p. 2, §2.1 and pp. 10–11'}),'Printed p. 2, §2.1 and pp. 10–11 · PDF pages 11, 19–20');
  assert.equal(citationLocation({id:'irec26',location:'pp. 35–36, flight test setups'}),'Printed pp. 35–36, flight test setups · PDF pages 35–36');
});
test('missing and non-PDF locations are honest, evidence resolves only within its source', () => {
  assert.equal(citationLocation({id:'abstract',location:null}),'Printed page not recorded · PDF page not verified');
  assert.equal(citationLocation({id:'abstract',location:null},{type:'quote',text:'At 568 N, the maximum deflection was 13.76 mm'}),'Unpaginated abstract · PDF page 2');
  assert.equal(citationLocation({id:'finsdr1',location:null},'RC > 10'),'Slide 16 · Fin Geometry - Python Open Rocket Tool');
  assert.equal(citationLocation({id:'recdr1',location:null},'RC > 10'),'Page or section not recorded');
  assert.equal(citationLocation({id:'flutter',location:'Calculator2 tab'}),'Calculator2 (lower T method) tab · cells C27:D28 and G27:H28');
});
test('rocket and photo citations resolve the same source, not a browser page-jump promise', () => {
  assert.equal(sourceLocationFor(sources.irec26.url+'#page=47','p. 47, Fig. 36'),'Printed p. 47, Fig. 36 · PDF page 47');
  assert.equal(originalDriveUrl(sources.irec26.url+'#page=47'),sources.irec26.url);
  assert.equal(originalDriveUrl('https://docs.google.com/document/d/id/edit#heading=h.a'),'https://docs.google.com/document/d/id/edit#heading=h.a');
});

test('approved drawing locations use reviewed PDF positions; native Docs retain section locations', () => {
  assert.equal(sourceLocationFor(sources.sl25cdr.url, 'p. 19, Fig. 3.17'), 'Printed p. 19, Fig. 3.17 · PDF page 31');
  assert.equal(sourceLocationFor(sources.sl25cdr.url, 'p. 20, Fig. 3.18'), 'Printed p. 20, Fig. 3.18 · PDF page 32');
  assert.equal(sourceLocationFor(sources.fincan.url, 'Design Alternatives table, rows 1–7'), 'Design Alternatives table, rows 1–7');
});

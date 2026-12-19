import test from 'node:test';
import assert from 'node:assert/strict';
import { decodePledge, demo, economics, encodePledge, estimateKg, lots } from '../src/domain.js';

const khalas = lots.find(l => l.id === 'lot-khalas');
const dabbas = lots.find(l => l.id === 'lot-dabbas');

test('a lot confirms when pledges within the farmer price reach the minimum', () => {
  const result = economics(dabbas, demo); // 70 + 45 = 115, over the 100 kg minimum
  assert.equal(result.kg, 115);
  assert.equal(result.count, 2);
  assert.equal(result.revenue, 1150);
  assert.equal(result.fee, 57.5);
  assert.equal(result.net, 712.5); // 1150 - 57.5 fee - 230 packing - 150 fixed
  assert.equal(result.deposit, 345);
  assert.equal(result.confirmed, true);
});

test('a lot below its minimum stays open and reports what is still needed', () => {
  const result = economics(khalas, demo); // 60 + 40 + 20 = 120, under the 150 kg minimum
  assert.equal(result.kg, 120);
  assert.equal(result.confirmed, false);
  assert.equal(result.needed, 30);
  assert.equal(result.progress, 0.8);
});

test('a higher farmer price excludes buyers whose maximum is lower', () => {
  assert.equal(economics(khalas, demo, 27).kg, 100); // excludes the 20 kg pledge capped at AED 26
  assert.equal(economics(khalas, demo, 31).kg, 0);
  assert.equal(economics(khalas, demo, 31).net, 0);
});

test('capacity keeps whole pledges together', () => {
  assert.equal(economics({ ...khalas, maxKg: 100 }, demo).kg, 100);
  assert.equal(economics({ ...khalas, maxKg: 50 }, demo).kg, 40);
});

test('kg estimate uses editable planning assumptions', () => {
  assert.equal(estimateKg({ people: 200, days: 30 }), 216);
  assert.equal(estimateKg({ people: 0, days: 30 }), 1);
});

test('pledge codes round-trip and invalid codes are rejected', () => {
  const pledge = { lot: 'lot-khalas', type: 1, kg: 80, by: '2027-02-05', maxPrice: 30, org: 'Masjid Committee' };
  const decoded = decodePledge('Pledge: ' + encodePledge(pledge));
  assert.deepEqual({ ...decoded, id: undefined, source: undefined }, { ...pledge, id: undefined, source: undefined });
  assert.equal(decodePledge('LIP1.abc'), null);
  assert.equal(decodePledge('hello'), null);
  assert.equal(decodePledge(encodePledge({ ...pledge, kg: 99999 })), null);
  assert.equal(decodePledge(encodePledge({ ...pledge, lot: 'unknown' })), null);
});

import { rulesParse, sanitize } from '../src/parse.js';

test('rules parser reads English and Arabic order messages', () => {
  assert.deepEqual(rulesParse('We run a mosque iftar for 200 people, need 150 kg khalas'), { people: 200, kg: 150, variety: 0, type: 1 });
  const ar = rulesParse('شركتنا تبي دباس لـ ٣٠٠ موظف طوال رمضان');
  assert.equal(ar.people, 300); assert.equal(ar.days, 30); assert.equal(ar.variety, 1); assert.equal(ar.type, 0);
  assert.deepEqual(rulesParse('hello'), {});
});

test('sanitize drops invalid fields and unknown keys', () => {
  assert.deepEqual(sanitize({ people: 99999, kg: '120', type: 9, variety: 1, by: '2028-01-01', org: '  Acme  ', evil: 'x' }), { kg: 120, variety: 1, org: 'Acme' });
  assert.deepEqual(sanitize(null), {});
});

test('two different pledges on the same lot get different ids and both pool', () => {
  const a = encodePledge({ lot: 'lot-khalas', type: 0, kg: 90, by: '2027-02-04', maxPrice: 30, org: 'Office A' });
  const b = encodePledge({ lot: 'lot-khalas', type: 1, kg: 60, by: '2027-02-05', maxPrice: 28, org: 'Mosque B' });
  const pa = decodePledge(a), pb = decodePledge(b);
  assert.ok(pa && pb);
  assert.notEqual(pa.id, pb.id);
  // simulate the app's dedup-on-add
  let pledges = [];
  for (const p of [pa, pb]) if (!pledges.some(q => q.id === p.id)) pledges.push(p);
  assert.equal(pledges.length, 2);
  // the same code pasted twice is still deduped to one
  const again = decodePledge(a);
  if (!pledges.some(q => q.id === again.id)) pledges.push(again);
  assert.equal(pledges.length, 2);
});

import { rulesParse as rp2 } from '../src/parse.js';
test('keyword reader understands uni iftar', () => {
  assert.equal(rp2('i want for uni iftar for 120 people').type, 2);
});

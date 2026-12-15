import test from 'node:test';
import assert from 'node:assert/strict';
import { decodePledge, demo, economics, encodePledge, estimateKg, lots } from '../src/domain.js';

const khalas = lots.find(l => l.id === 'lot-khalas');
const dabbas = lots.find(l => l.id === 'lot-dabbas');

test('a lot confirms when pledges within the farmer price reach the minimum', () => {
  const result = economics(khalas, demo);
  assert.equal(result.kg, 190); // 90 + 60 + 40; the 25 kg pledge caps at AED 26 and is excluded
  assert.equal(result.count, 3);
  assert.equal(result.revenue, 5320);
  assert.equal(result.fee, 266);
  assert.equal(result.net, 4334);
  assert.equal(result.deposit, 1596);
  assert.equal(result.confirmed, true);
});

test('a lot below its minimum stays open and reports what is still needed', () => {
  const result = economics(dabbas, demo);
  assert.equal(result.kg, 45);
  assert.equal(result.confirmed, false);
  assert.equal(result.needed, 55);
  assert.equal(result.progress, 0.45);
});

test('a higher farmer price excludes buyers whose maximum is lower', () => {
  assert.equal(economics(khalas, demo, 31).kg, 40);
  assert.equal(economics(khalas, demo, 40).kg, 0);
  assert.equal(economics(khalas, demo, 40).net, 0);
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

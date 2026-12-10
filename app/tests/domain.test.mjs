import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregate, demo, economics } from '../src/domain.js';

test('demo demand aggregates by shared date, area, slot and experience', () => {
  const groups = aggregate(demo);
  assert.equal(groups.length, 3);
  assert.equal(groups[0].date, '2026-12-18');
  assert.equal(groups[0].people, 15);
  assert.equal(groups[0].price, 105);
  assert.equal(groups.reduce((total, g) => total + g.members.length, 0), demo.length);
});

test('incompatible dates, time slots and areas do not match', () => {
  const first = demo[0];
  const group = aggregate([first, { ...first, date: '2026-12-19' }, { ...first, area: 1 }, { ...first, slot: 1 }]);
  assert.equal(group.length, 4);
});

test('capacity preserves whole parties and revised prices exclude unaffordable requests', () => {
  const group = aggregate(demo)[0];
  const costs = { fixed: 420, variable: 28, capacity: 10 };
  const result = economics(group, costs);
  assert.deepEqual(result, { seats: 10, eligiblePeople: 15, minimum: 6, revenue: 1050, cost: 700, surplus: 350, viable: true });
  assert.equal(economics(group, costs, 116).seats, 5);
  assert.equal(economics(group, costs, 28).minimum, Infinity);
});

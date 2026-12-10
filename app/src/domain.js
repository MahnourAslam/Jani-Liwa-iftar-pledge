export const experiences = [
  ['Date grove & tasting', 'Walk among date palms and discover local varieties.', 'date-palm-operations.png'],
  ['Water in the desert', 'Explore how oasis agriculture makes use of scarce water.', 'liwa-map-aerial.png'],
  ['From palm to pantry', 'Explore how Emirati dates are grown and prepared.', 'liwa-oasis-hero.png'],
];
export const areas = ['Liwa Oasis', 'Mezaira’a'];
export const slots = ['Morning', 'Afternoon', 'Evening'];
export const demo = [
  [0, 0, 18, 0, 5, 120], [0, 0, 18, 0, 6, 105], [0, 0, 19, 0, 4, 115],
  [1, 1, 20, 1, 7, 85], [1, 1, 20, 1, 3, 90], [2, 0, 19, 1, 5, 95],
].map(([experience, area, day, slot, people, budget], i) => ({
  id: 'demo-' + i, experience, area, date: '2026-12-' + day, slot, people, budget, flexible: i === 2,
}));
const day = date => Date.parse(date + 'T00:00:00Z') / 86400000;
const iso = date => new Date(date * 86400000).toISOString().slice(0, 10);

// Each group must share at least one actual day. Requests are never counted twice.
export function aggregate(requests) {
  const groups = [];
  for (const request of requests) {
    const preferred = day(request.date);
    const start = preferred - Number(request.flexible);
    const end = preferred + Number(request.flexible);
    const group = groups.find(g => g.experience === request.experience && g.area === request.area &&
      g.slot === request.slot && g.start <= end && start <= g.end);
    if (group) {
      group.start = Math.max(group.start, start);
      group.end = Math.min(group.end, end);
      group.members.push(request);
    } else {
      groups.push({ id: request.id, experience: request.experience, area: request.area, slot: request.slot,
        start, end, members: [request] });
    }
  }
  return groups.map(g => ({
    ...g, date: iso(Math.max(g.start, Math.min(g.end, day(g.members[0].date)))),
    people: g.members.reduce((total, r) => total + r.people, 0),
    price: Math.min(...g.members.map(r => r.budget)),
  })).sort((a, b) => a.date.localeCompare(b.date));
}

export function economics(group, { fixed, variable, capacity }, price = group.price) {
  const eligible = group.members.filter(r => r.budget >= price);
  const eligiblePeople = eligible.reduce((total, r) => total + r.people, 0);
  // Find the fullest feasible attendance without splitting any visitor party.
  const possible = new Set([0]);
  for (const request of eligible) {
    for (const count of [...possible]) if (count + request.people <= capacity) possible.add(count + request.people);
  }
  const seats = Math.max(...possible);
  const margin = price - variable;
  const minimum = margin > 0 ? Math.max(1, Math.ceil(fixed / margin)) : margin === 0 && fixed === 0 ? 1 : Infinity;
  const revenue = seats * price;
  const cost = fixed + variable * seats;
  return { seats, eligiblePeople, minimum, revenue, cost, surplus: revenue - cost, viable: seats >= minimum };
}

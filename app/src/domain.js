// Liwa Iftar Pledge: pool Ramadan date pledges until a farm lot reaches its minimum.
export const buyerTypes = [
  'Company or office', 'Mosque or charity iftar', 'University club or society', 'Restaurant or caterer', 'Family or group',
];
export const varieties = ['Khalas', 'Dabbas'];
export const FEE_RATE = 0.05; // platform fee, shown to the buyer and to the farmer
export const DEPOSIT_RATE = 0.3;
export const RAMADAN_START = '2027-02-08'; // approximate, depends on moon sighting

// SAMPLE lots. Names and prices are placeholders until a real seller confirms a quote.
export const lots = [
  // Prices anchored to market retail (~AED 10/kg) checked with 3 date sellers on 19 Dec 2026.
  // Farm-gate bulk price is far lower (~AED 2.5-6/kg), which is the gap Jani addresses.
  { id: 'lot-khalas', farm: 'Liwa Oasis Farm', variety: 0, ask: 10, minKg: 150, maxKg: 600, packCost: 2, fixed: 150 },
  { id: 'lot-dabbas', farm: 'Liwa Oasis Farm', variety: 1, ask: 10, minKg: 100, maxKg: 300, packCost: 2, fixed: 150 },
];

export const demo = [
  // Khalas pool sits at 120/150 (80%) so a new pledge visibly completes it on screen.
  ['lot-khalas', 0, 60, '2027-02-04', 30, 'Demo company A'],
  ['lot-khalas', 1, 40, '2027-02-05', 30, 'Demo mosque committee'],
  ['lot-khalas', 2, 20, '2027-02-03', 26, 'Demo student club'],
  // Dabbas pool is already confirmed at 115/100 so the farmer view shows a confirmed lot.
  ['lot-dabbas', 0, 70, '2027-02-04', 34, 'Demo company B'],
  ['lot-dabbas', 3, 45, '2027-02-06', 30, 'Demo caterer'],
].map(([lot, type, kg, by, maxPrice, org], i) => ({ id: 'demo-' + i, lot, type, kg, by, maxPrice, org }));

// Rough planning estimate only. Defaults are editable assumptions, not measured values.
export function estimateKg({ people, days, datesPerPerson = 3, gramsPerDate = 12 }) {
  const grams = Math.max(0, people) * Math.max(0, days) * Math.max(0, datesPerPerson) * Math.max(0, gramsPerDate);
  return Math.max(1, Math.ceil(grams / 1000));
}

function fullestKg(pledges, capacity) {
  // Whole pledges only, never split a buyer's order.
  const possible = new Set([0]);
  for (const p of pledges) for (const count of [...possible]) if (count + p.kg <= capacity) possible.add(count + p.kg);
  return Math.max(...possible);
}

export function economics(lot, pledges, price = lot.ask, costs = lot) {
  const eligible = pledges.filter(p => p.lot === lot.id && p.maxPrice >= price);
  const eligibleKg = eligible.reduce((total, p) => total + p.kg, 0);
  const kg = fullestKg(eligible, lot.maxKg);
  const revenue = kg * price;
  const fee = Math.round(revenue * FEE_RATE * 100) / 100;
  const variable = kg * costs.packCost;
  const net = kg ? revenue - fee - variable - costs.fixed : 0;
  const confirmed = kg >= lot.minKg;
  return {
    kg, eligibleKg, count: eligible.length, revenue, fee, variable, net,
    perKg: kg ? net / kg : 0, share: revenue ? net / revenue : 0,
    deposit: Math.round(revenue * DEPOSIT_RATE), confirmed,
    needed: Math.max(0, lot.minKg - kg), progress: Math.min(1, kg / lot.minKg),
  };
}

const b64 = text => btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = text => decodeURIComponent(escape(atob(text.replace(/-/g, '+').replace(/_/g, '/'))));

// Pledges made on one phone can be sent to the team as a short code and pooled elsewhere.
export function encodePledge(p) {
  return 'LIP1.' + b64(JSON.stringify([p.lot, p.type, p.kg, p.by, p.maxPrice, p.org || '']));
}

export function decodePledge(code) {
  try {
    const text = String(code).trim().split(/\s+/).find(part => part.startsWith('LIP1.'));
    if (!text) return null;
    const [lot, type, kg, by, maxPrice, org] = JSON.parse(unb64(text.slice(5)));
    if (!lots.some(l => l.id === lot) || !Number.isInteger(type) || type < 0 || type >= buyerTypes.length) return null;
    if (!Number.isInteger(kg) || kg < 1 || kg > 5000 || !(maxPrice >= 1 && maxPrice <= 500)) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(by)) return null;
    return { id: 'code-' + text.slice(5), lot, type, kg, by, maxPrice, org: String(org || '').slice(0, 40), source: 'code' };
  } catch { return null; }
}

// Turns a pasted WhatsApp-style order message (Arabic or English) into pledge form fields.
// parseOrder() asks an AI endpoint when one is configured, and otherwise falls back to simple keyword rules.
// sanitize() is the single gate: whatever the AI or the rules return, only validated fields reach the form.
import { RAMADAN_START } from './domain.js';

const MAX_TEXT = 1200;

export function sanitize(raw) {
  const out = {};
  const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : undefined; };
  if (!raw || typeof raw !== 'object') return out;
  const people = int(raw.people, 1, 5000), days = int(raw.days, 1, 30), kg = int(raw.kg, 1, 5000);
  const type = int(raw.type, 0, 4), variety = int(raw.variety, 0, 1);
  if (people) out.people = people;
  if (days) out.days = days;
  if (kg) out.kg = kg;
  if (type !== undefined) out.type = type;
  if (variety !== undefined) out.variety = variety;
  if (typeof raw.org === 'string' && raw.org.trim()) out.org = raw.org.trim().slice(0, 40);
  if (typeof raw.by === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.by) && raw.by <= RAMADAN_START) out.by = raw.by;
  return out;
}

const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

export function rulesParse(text) {
  const s = digits(String(text).toLowerCase());
  const num = re => { const m = s.match(re); return m ? +m[1] : undefined; };
  const out = {};
  out.people = num(/(\d{1,4})\s*(?:people|persons|guests|attendees|workers|employees|worshippers|شخص|أشخاص|فرد|ضيف|ضيوف|صائم|موظف|عامل)/);
  out.kg = num(/(\d{1,4})\s*(?:kg|kgs|kilo|kilos|كجم|كيلو|كغ)/);
  out.days = /all of ramadan|whole ramadan|every day|طوال رمضان|كل يوم|الشهر كامل/.test(s) ? 30 : num(/(\d{1,2})\s*(?:days|day|يوم|ايام|أيام)/);
  if (/dabbas|دباس/.test(s)) out.variety = 1; else if (/khalas|khalaas|خلاص/.test(s)) out.variety = 0;
  if (/mosque|masjid|charity|مسجد|جامع|خيري|جمعية خيرية/.test(s)) out.type = 1;
  else if (/universit|\buni\b|college|club|society|student|جامعة|نادي|طلاب|طلبة/.test(s)) out.type = 2;
  else if (/restaurant|cater|hotel|مطعم|كاترينج|فندق/.test(s)) out.type = 3;
  else if (/company|office|corporate|staff|شركة|مكتب|مؤسسة|موظف/.test(s)) out.type = 0;
  else if (/family|عائلة|أسرة|اسرة/.test(s)) out.type = 4;
  return sanitize(out);
}

export async function parseOrder(text, endpoint) {
  const clean = String(text).trim().slice(0, MAX_TEXT);
  if (!clean) throw new Error('empty');
  if (endpoint) {
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: clean }) });
      if (res.ok) return { source: 'ai', fields: sanitize((await res.json()).fields) };
    } catch { /* fall through to rules */ }
  }
  return { source: 'rules', fields: rulesParse(clean) };
}

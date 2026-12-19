import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChartBar, Check, Copy, Leaf, Sparkle, Translate, Users, WhatsappLogo } from '@phosphor-icons/react';
import { parseOrder } from './parse.js';
import { FEE_RATE, RAMADAN_START, buyerTypes, decodePledge, demo, economics, encodePledge, estimateKg, lots, varieties } from './domain.js';

import heroImg from './assets/liwa-oasis-hero.png';
import farmImg from './assets/date-palm-operations.png';
import iconImg from './assets/jani-icon.png';

const key = 'liwa-iftar-pledge-v1';
const PARSE_URL = import.meta.env.VITE_PARSE_URL || ''; // URL of the deployed api/parse-worker.js; empty = keyword fallback
const TEAM_WHATSAPP = ''; // set to the team number, digits only with country code, e.g. 9715XXXXXXXX
const initial = { mode: 'demo', lang: 'en', pledges: [], demoPledges: demo, decisions: {}, prices: {}, costs: {}, notes: [] };
const typesAr = ['شركة أو مكتب', 'مسجد أو إفطار خيري', 'نادٍ أو جمعية جامعية', 'مطعم أو مزوّد طعام', 'عائلة أو مجموعة'];
const varietiesAr = ['خلاص', 'دباس'];
const nav = [['Pledge', Users], ['Farm', Leaf], ['Impact', ChartBar]];
const lotImages = [farmImg, heroImg];

const arNum = n => new Intl.NumberFormat('ar-u-nu-arab', { maximumFractionDigits: 2 }).format(n);
const money = (amount, ar) => ar ? `${arNum(amount)} درهم` : 'AED ' + new Intl.NumberFormat('en-AE', { maximumFractionDigits: 2 }).format(amount);
const kgUnit = ar => ar ? 'كغ' : 'kg';
const num = (n, ar) => ar ? arNum(n) : n;
const pct = (value, ar) => (ar ? arNum(Math.round(value * 100)) : Math.round(value * 100)) + '%';
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Dubai' }).format(new Date());
const dateLabel = date => new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dubai' });
const farmName = (farm, ar) => (ar && farm === 'Liwa Oasis Farm') ? 'مزرعة واحة ليوا' : farm;

const T = {
  en: {
    nav: { Pledge: 'Buyer', Farm: 'Farmer', Impact: 'Impact' },
    tag: 'LIWA, AL DHAFRA · RAMADAN 2027', title: 'Ramadan iftar, from Liwa farms.',
    text: 'Pledge dates from named Liwa farms for your office, mosque or club. Orders are pooled until a farm’s minimum lot is reached, and the farmer is paid directly.',
    plan: 'Make a pledge', lotsTitle: 'Open pools', sample: 'Sample pools. Farm names and prices are placeholders until a real seller confirms a quote.',
    pledged: 'pledged', min: 'minimum', open: 'Needs', confirmed: 'Lot confirmed',
    formTitle: 'Pledge dates for Ramadan', formNote: 'A pledge is a non-binding statement of intent. Nothing is paid now. Confirmation and deposit are agreed with the farmer.',
    lot: 'Lot', type: 'Who is pledging', org: 'Organisation name (optional)', people: 'People to serve', days: 'Days', estimate: 'Estimate kg',
    estimateNote: 'Planning estimate: 3 dates per person per day at about 12 g each. Edit the kg if you know better.',
    kg: 'Quantity (kg)', by: 'Deliver by', price: 'Highest price you would pay (AED per kg)',
    consent: 'I understand this is a non-binding statement of intent and no payment is taken.', submit: 'Submit pledge',
    saved: 'Pledge saved.', share: 'Send on WhatsApp', copy: 'Copy pledge code', copied: 'Copied', yourPledges: 'Your pledges this session',
    farmTitle: 'Pooled demand for your lot', farmText: 'See what buyers have pledged, what you would keep after packing and delivery, and decide whether to accept the lot.',
    accept: 'Accept lot', revise: 'Revise price', decline: 'Decline', save: 'Save price',
    paste: 'Paste an order message', pasteHint: 'e.g. Our mosque needs dates for 300 people for iftar, about 150 kg Khalas', fill: 'Fill the form', reading: 'Reading…',
    fillHelp: 'Paste a message above, then this reads it into the form.',
    viaAi: 'Read by AI. Check every field before submitting.', viaRules: 'Read by simple keyword rules (AI not connected). Check every field.', nothing: 'Could not find any details. Fill the form by hand.',
    buyerRole: 'You are viewing: Buyer view. Farmers: switch to the Farmer tab.',
    farmerRole: 'You are viewing: Farmer view. Buyers: switch to the Buyer tab.',
    demoBuyer: 'Demo data is showing. Switch the dataset to Local data on the Impact tab to record real pledges.',
    demoFarm: 'Demo data is showing. Switch the dataset to Local data on the Impact tab to see real pledges.',
    lang: 'العربية',
  },
  ar: {
    nav: { Pledge: 'مشترٍ', Farm: 'مزارع', Impact: 'الأثر' },
    tag: 'ليوا، الظفرة · رمضان ٢٠٢٧', title: 'إفطار رمضان من مزارع ليوا',
    text: 'تعهّد بتمور من مزارع ليوا لمكتبك أو مسجدك أو ناديك. تُجمَّع الطلبات حتى تبلغ كل دفعة الحد الأدنى للمزرعة، ويُدفع للمزارع مباشرة.',
    plan: 'قدّم تعهّدك', lotsTitle: 'الدفعات المفتوحة', sample: 'دفعات تجريبية: أسماء المزارع والأسعار نموذجية إلى أن يؤكّد بائع حقيقي سعره.',
    pledged: 'تم التعهّد', min: 'الحد الأدنى', open: 'المتبقي', confirmed: 'تم تأكيد الدفعة',
    formTitle: 'تعهّد بتمور رمضان', formNote: 'التعهّد تعبير عن نية غير ملزم، ولا يُدفع شيء الآن. يُتفق على التأكيد والعربون مع المزارع.',
    lot: 'الدفعة', type: 'نوع الجهة', org: 'اسم الجهة (اختياري)', people: 'عدد الأشخاص', days: 'عدد الأيام', estimate: 'احسب الكمية',
    estimateNote: 'تقدير للتخطيط: ٣ تمرات للشخص يومياً بوزن ١٢ غراماً تقريباً. عدّل الكمية إن كنت تعرف أفضل.',
    kg: 'الكمية (كغ)', by: 'التسليم قبل', price: 'أعلى سعر تقبله (درهم للكيلو)',
    consent: 'أفهم أن هذا تعبير عن نية غير ملزم ولا يتم أي دفع.', submit: 'أرسل التعهّد',
    saved: 'تم حفظ تعهّدك.', share: 'أرسل عبر واتساب', copy: 'نسخ رمز التعهّد', copied: 'تم النسخ', yourPledges: 'تعهّداتك في هذه الجلسة',
    farmTitle: 'الطلبات المجمّعة لدفعتك', farmText: 'اطّلع على ما تعهّد به المشترون، وما ستحصل عليه بعد التعبئة والتوصيل، ثم قرّر قبول الدفعة.',
    accept: 'قبول الدفعة', revise: 'تعديل السعر', decline: 'رفض', save: 'حفظ السعر',
    paste: 'الصق رسالة الطلب', pasteHint: 'مثال: مسجدنا يحتاج تمور لـ ٣٠٠ شخص للإفطار، حوالي ١٥٠ كغ خلاص', fill: 'عبّئ النموذج', reading: 'جارٍ القراءة…',
    fillHelp: 'الصق رسالة بالأعلى، ثم يقرأها هذا الزر ويملأ النموذج.',
    viaAi: 'قرأها الذكاء الاصطناعي. راجع كل حقل قبل الإرسال.', viaRules: 'قُرئت بقواعد كلمات بسيطة (الذكاء الاصطناعي غير متصل). راجع كل حقل.', nothing: 'لم نجد تفاصيل. عبّئ النموذج يدوياً.',
    buyerRole: 'أنت تشاهد: واجهة المشتري. للمزارعين: انتقلوا إلى تبويب «مزارع».',
    farmerRole: 'أنت تشاهد: واجهة المزارع. للمشترين: انتقلوا إلى تبويب «مشترٍ».',
    demoBuyer: 'تُعرض بيانات تجريبية. بدّل البيانات إلى «محلية» في تبويب الأثر لتسجيل تعهّدات حقيقية.',
    demoFarm: 'تُعرض بيانات تجريبية. بدّل البيانات إلى «محلية» في تبويب الأثر لرؤية التعهّدات الحقيقية.',
    lang: 'English',
  },
};

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(key)) || {};
    return { ...initial, ...saved, notes: saved.notes || [], pledges: saved.pledges || [] };
  } catch { return initial; }
}
function Metric({ label, value, detail }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}
function Bar({ value, label }) {
  return <div className="bar" role="img" aria-label={label}><i style={{ width: Math.round(value * 100) + '%' }} /></div>;
}
const lotOf = (state, lot) => ({ ...lot, ask: state.prices[lot.id] ?? lot.ask, ...(state.costs[lot.id] || {}) });
const typeName = (i, ar) => (ar ? typesAr : buyerTypes)[i];
const varietyName = (i, ar) => (ar ? varietiesAr : varieties)[i];
const Price = ({ amount, ar }) => <bdi>{money(amount, ar)}/{kgUnit(ar)}</bdi>;

function Buyer({ state, pledges, lang, onSubmit, navigate }) {
  const t = T[lang], ar = lang === 'ar';
  const form = useRef();
  const [lotId, setLotId] = useState(lots[0].id);
  const [kg, setKg] = useState(100);
  const [est, setEst] = useState({ people: 200, days: 30 });
  const [saved, setSaved] = useState(null);
  const [copied, setCopied] = useState(false);
  const [type, setType] = useState(0), [org, setOrg] = useState(''), [by, setBy] = useState('2027-02-05');
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState(''), [reading, setReading] = useState(false), [readNote, setReadNote] = useState('');
  const noticeRef = useRef();
  useEffect(() => { if (saved) noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [saved]);
  const lot = lotOf(state, lots.find(l => l.id === lotId));
  const [price, setPrice] = useState(lot.ask);
  useEffect(() => setPrice(lot.ask), [lotId, lot.ask]);

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const pledge = { id: crypto.randomUUID(), lot: lotId, type, org: org.trim().slice(0, 40),
      kg: Math.round(+data.get('kg')), by: data.get('by'), maxPrice: +data.get('price') };
    onSubmit(pledge);
    setMine(list => [...list, pledge]);
    setSaved(pledge);
    setCopied(false);
  }
  async function readMessage() {
    setReading(true); setReadNote('');
    try {
      const { source, fields: f } = await parseOrder(msg, PARSE_URL);
      if (!Object.keys(f).length) { setReadNote(t.nothing); return; }
      if (f.variety !== undefined) { const match = lots.find(l => l.variety === f.variety); if (match) setLotId(match.id); }
      if (f.people || f.days) setEst(e => ({ people: f.people ?? e.people, days: f.days ?? e.days }));
      if (f.kg) setKg(f.kg); else if (f.people) setKg(estimateKg({ people: f.people, days: f.days ?? est.days }));
      if (f.type !== undefined) setType(f.type);
      if (f.org) setOrg(f.org);
      if (f.by && f.by >= today()) setBy(f.by);
      setReadNote(source === 'ai' ? t.viaAi : t.viaRules);
    } catch { setReadNote(t.nothing); } finally { setReading(false); }
  }
  const savedLot = saved && lotOf(state, lots.find(l => l.id === saved.lot));
  const savedEco = saved && economics(savedLot, pledges, savedLot.ask, savedLot);
  const code = saved && encodePledge(saved);
  const message = saved && `Jani — Liwa Iftar Pledge (non-binding)\n${saved.kg} kg ${varieties[savedLot.variety]} from ${savedLot.farm}, deliver by ${saved.by}, up to AED ${saved.maxPrice}/kg.\n${buyerTypes[saved.type]}${saved.org ? ' · ' + saved.org : ''}\n${code}`;
  const wa = 'https://wa.me/' + TEAM_WHATSAPP + '?text=' + encodeURIComponent(message || '');
  async function copy() {
    try { await navigator.clipboard.writeText(code); setCopied(true); } catch { setCopied(false); }
  }

  return <>
    <section className="hero" style={{ '--photo': `url(${heroImg})` }}>
      <div className="hero-content"><span className="eyebrow">{t.tag}</span>
        <h1>{t.title}</h1><p>{t.text}</p>
        <div className="actions"><button className="primary" onClick={() => form.current.scrollIntoView({ behavior: 'smooth' })}>{t.plan} <ArrowRight /></button></div>
      </div>
      <div className="hero-caption"><span>{ar ? 'واحة ليوا، الظفرة' : 'LIWA OASIS, AL DHAFRA'}</span><small>{ar ? 'صورة توضيحية' : 'Illustrative landscape'}</small></div>
    </section>
    <main className="container">
      <p className="role" role="status"><Users /> {t.buyerRole}</p>
      {state.mode === 'demo' && <p className="banner" role="status">{t.demoBuyer}</p>}
      <section className="section-title"><div><span className="eyebrow">{t.lotsTitle}</span><h2>{ar ? 'اختر دفعة للانضمام إليها.' : 'Pick a pool to join.'}</h2></div><p>{t.sample}</p></section>
      <div className="lots">{lots.map((raw, i) => {
        const l = lotOf(state, raw), e = economics(l, pledges, l.ask, l);
        const atMin = (l.minKg * l.ask * (1 - FEE_RATE) - l.minKg * l.packCost - l.fixed) / l.minKg;
        return <button key={l.id} className={'lot ' + (lotId === l.id ? 'chosen' : '')} aria-pressed={lotId === l.id} onClick={() => setLotId(l.id)}>
          <div className="lot-img"><img src={lotImages[i % lotImages.length]} alt={ar ? 'نخيل في مزرعة بليوا' : 'Date palms in a Liwa farm'} />
            <span className={'pool-pill' + (e.confirmed ? ' done' : '')}>{pct(e.progress, ar)} {ar ? 'ممتلئة' : 'full'}</span></div>
          <div><span className="eyebrow">{farmName(l.farm, ar)}</span><h3>{varietyName(l.variety, ar)} · <Price amount={l.ask} ar={ar} /></h3>
            <Bar value={e.progress} label={`${e.kg} of ${l.minKg} kg`} />
            <p><b>{num(e.kg, ar)}</b> / {num(l.minKg, ar)} {kgUnit(ar)} {t.pledged} · {e.confirmed ? t.confirmed : `${t.open} ${num(e.needed, ar)} ${kgUnit(ar)}`}</p>
            <span className="join-tag">{lotId === l.id ? (ar ? '✓ مختارة' : '✓ Selected') : (ar ? 'انقر للانضمام لهذه الدفعة' : 'Tap to join this pool')}</span>
            <small>{ar
              ? <>يحصل المزارع على ما يقارب <Price amount={atMin} ar={ar} /> عند الحد الأدنى {num(l.minKg, ar)} كغ</>
              : <>Farmer keeps about <Price amount={atMin} ar={ar} /> at the {l.minKg} kg minimum</>}</small></div>
        </button>;
      })}</div>
      <section className="panel interest" ref={form}>
        <div><span className="eyebrow">{ar ? 'تعهّد' : 'PLEDGE'}</span><h2>{t.formTitle}</h2><p>{t.formNote}</p>
          <p className="fine">{ar ? `رمضان ٢٠٢٧ يبدأ تقريباً في ${RAMADAN_START}.` : `Ramadan 2027 begins around ${dateLabel(RAMADAN_START)} (subject to moon sighting).`}</p>
          {saved && <div className="notice" role="status" ref={noticeRef}><Check /><div><b>{t.saved}</b><br />{num(savedEco.kg, ar)} / {num(savedLot.minKg, ar)} {kgUnit(ar)} {t.pledged} · {savedEco.confirmed ? t.confirmed : `${t.open} ${num(savedEco.needed, ar)} ${kgUnit(ar)}`}.
            <div className="code" dir="ltr">{code}</div>
            <div className="actions"><button type="button" className="secondary" onClick={copy}><Copy /> {copied ? t.copied : t.copy}</button>
              <a className="primary link" href={wa} target="_blank" rel="noreferrer"><WhatsappLogo /> {t.share}</a></div></div></div>}
          {mine.length > 0 && <div className="my-pledges"><b>{t.yourPledges} ({num(mine.length, ar)})</b><ul>{mine.map((p, i) => <li key={i}><bdi>{num(p.kg, ar)} {kgUnit(ar)}</bdi> {varietyName(lots.find(l => l.id === p.lot).variety, ar)} · {typeName(p.type, ar)}{p.org ? ' · ' + p.org : ''}</li>)}</ul></div>}
        </div>
        <form onSubmit={submit}>
          <label className="wide">{t.paste}<textarea rows="3" value={msg} maxLength="1200" placeholder={t.pasteHint} onChange={e => setMsg(e.target.value)} /></label>
          <button type="button" className="secondary wide" disabled={reading || !msg.trim()} onClick={readMessage}><Sparkle /> {reading ? t.reading : t.fill}</button>
          {!msg.trim() && !readNote && <p className="fine wide">{t.fillHelp}</p>}
          {readNote && <p className="fine wide" role="status">{readNote}</p>}
          <label className="wide">{t.lot}<select value={lotId} onChange={e => setLotId(e.target.value)}>{lots.map(l => <option key={l.id} value={l.id}>{farmName(l.farm, ar)} · {varietyName(l.variety, ar)}</option>)}</select></label>
          {(() => {
            const pe = economics(lot, pledges, lot.ask, lot);
            const projected = Math.min(lot.maxKg, pe.kg + (+kg || 0));
            const projPct = Math.round(projected / lot.minKg * 100);
            const hint = pe.confirmed
              ? (ar ? 'هذه الدفعة بلغت حدها الأدنى. تعهّدك يُضاف إلى الطلب.' : 'This pool already met its minimum — your pledge adds to the order.')
              : projected >= lot.minKg
                ? (ar ? `كميتك (${num(+kg || 0, ar)} كغ) تُكمل هذه الدفعة! 🎉` : `Your ${(+kg || 0)} kg completes this pool! 🎉`)
                : (ar ? `كميتك تصل بالدفعة إلى ${num(projPct, ar)}٪` : `Your ${(+kg || 0)} kg brings this pool to ${projPct}%`);
            return <div className={'pool-status wide' + (projected >= lot.minKg ? ' done' : '')}>
              <div className="pool-head"><span>{ar ? 'أنت تنضم إلى دفعة:' : 'You are joining the pool:'} <b>{farmName(lot.farm, ar)} · {varietyName(lot.variety, ar)}</b></span><span className="pool-pct">{pct(pe.progress, ar)} {ar ? 'ممتلئة' : 'full'}</span></div>
              <Bar value={pe.progress} label={`${pe.kg} of ${lot.minKg} kg`} />
              <p className="pool-line">{num(pe.kg, ar)} / {num(lot.minKg, ar)} {kgUnit(ar)} · <strong>{hint}</strong></p>
            </div>;
          })()}
          <label>{t.type}<select name="type" value={type} onChange={e => setType(+e.target.value)}>{buyerTypes.map((_, i) => <option key={i} value={i}>{typeName(i, ar)}</option>)}</select></label>
          <label>{t.org}<input name="org" maxLength="40" value={org} onChange={e => setOrg(e.target.value)} /></label>
          <label>{t.people}<input type="number" min="1" max="5000" value={est.people} onChange={e => setEst({ ...est, people: +e.target.value })} /></label>
          <label>{t.days}<input type="number" min="1" max="30" value={est.days} onChange={e => setEst({ ...est, days: +e.target.value })} /></label>
          <button type="button" className="secondary wide" onClick={() => setKg(estimateKg(est))}>{t.estimate}</button>
          <p className="fine wide">{t.estimateNote}</p>
          <label>{t.kg}<input required name="kg" type="number" min="1" max="5000" value={kg} onChange={e => setKg(+e.target.value)} /></label>
          <label>{t.by}<input required type="date" name="by" min={today()} max={RAMADAN_START} value={by} onChange={e => setBy(e.target.value)} /></label>
          <label className="wide">{t.price}<input required name="price" type="number" min="1" max="500" value={price} onChange={e => setPrice(+e.target.value)} /></label>
          <label className="check wide"><input required type="checkbox" /> <span>{t.consent}</span></label>
          <button className="primary wide">{t.submit} <ArrowRight /></button>
        </form>
      </section>
    </main>
  </>;
}

function Farm({ state, pledges, lang, onPrice, onCosts, onDecision }) {
  const t = T[lang], ar = lang === 'ar';
  const [lotId, setLotId] = useState(lots[0].id);
  const [revising, setRevising] = useState(false);
  const lot = lotOf(state, lots.find(l => l.id === lotId));
  const e = economics(lot, pledges, lot.ask, lot);
  const mine = pledges.filter(p => p.lot === lotId);
  const decision = state.decisions[state.mode + ':' + lotId];
  const setCost = (name, value, max) => onCosts(lotId, { ...(state.costs[lotId] || {}), [name]: Math.max(0, Math.min(max, +value || 0)) });
  return <main className="container dashboard">
    <p className="role farmer" role="status"><Leaf /> {t.farmerRole}</p>
    <section className="dash-hero" style={{ '--photo': `url(${farmImg})` }}>
      <div className="heading"><span className="eyebrow">{ar ? 'للمزارع' : 'FOR THE FARMER'}</span><h1>{t.farmTitle}</h1><p>{t.farmText}</p></div>
      <div className="metrics"><Metric label={ar ? 'المُتعهَّد به' : 'Pledged within your price'} value={num(e.kg, ar) + ' ' + kgUnit(ar)} detail={`${num(e.count, ar)} ${ar ? 'تعهّد' : (e.count === 1 ? 'pledge' : 'pledges')} · ${t.min} ${num(lot.minKg, ar)} ${kgUnit(ar)}`} />
        <Metric label={ar ? 'إيراد الدفعة' : 'Lot revenue'} value={<bdi>{money(e.revenue, ar)}</bdi>} detail={ar ? 'بسعرك الحالي' : 'At your current price'} />
        <Metric label={ar ? 'صافي المزارع' : 'Farmer keeps'} value={<bdi>{money(e.net, ar)}</bdi>} detail={e.kg
          ? (ar ? <><Price amount={e.perKg} ar={ar} /> عند {num(e.kg, ar)} كغ متعهّد به</> : <><Price amount={e.perKg} ar={ar} /> at {e.kg} kg pledged</>)
          : (ar ? 'لا توجد تعهّدات بعد' : 'No pledges yet')} /></div>
    </section>
    {state.mode === 'demo' && <p className="banner" role="status">{t.demoFarm}</p>}
    <section className="board"><div className="panel">
      <span className="eyebrow">{ar ? 'التعهّدات' : 'PLEDGES'}</span><h2>{ar ? 'من يريد ماذا' : 'Who wants what'}</h2>
      <div className="actions">{lots.map(l => <button key={l.id} className="secondary" aria-pressed={lotId === l.id} onClick={() => { setLotId(l.id); setRevising(false); }}>{varietyName(l.variety, ar)}</button>)}</div>
      <Bar value={e.progress} label={`${e.kg} of ${lot.minKg} kg`} />
      <p>{e.confirmed ? <>{t.confirmed} · {ar ? 'العربون المقترح' : 'suggested deposit'} <bdi>{money(e.deposit, ar)}</bdi></> : `${t.open} ${num(e.needed, ar)} ${kgUnit(ar)}`}</p>
      <div className="opportunities">{mine.length === 0 && <p>{ar ? 'لا توجد تعهّدات بعد.' : 'No pledges for this lot yet.'}</p>}
        {mine.map(p => <div key={p.id} className="row"><div><strong>{typeName(p.type, ar)}{p.org ? ' · ' + p.org : ''}</strong>
          <small>{ar ? 'التسليم قبل' : 'By'} {dateLabel(p.by)} · {ar ? 'حتى' : 'up to'} <Price amount={p.maxPrice} ar={ar} />{p.maxPrice < lot.ask ? (ar ? ' · أقل من سعرك' : ' · below your price') : ''}</small></div><b>{num(p.kg, ar)}<small> {kgUnit(ar)}</small></b></div>)}</div>
    </div><aside className="panel calculator">
      <span className="eyebrow">{ar ? 'حاسبة المزارع' : 'FARMER CALCULATOR'}</span><h2>{ar ? 'ما الذي ستحصل عليه؟' : 'What would you keep?'}</h2>
      <label>{ar ? 'سعرك للكيلو (درهم)' : 'Your price per kg (AED)'}<input type="number" min="1" max="500" value={lot.ask} onChange={ev => onPrice(lotId, Math.max(1, Math.min(500, +ev.target.value || 1)))} /></label>
      <label>{ar ? 'تكلفة التعبئة للكيلو' : 'Packing cost per kg (AED)'}<input type="number" min="0" max="100" value={lot.packCost} onChange={ev => setCost('packCost', ev.target.value, 100)} /></label>
      <label>{ar ? 'تكلفة التوصيل الثابتة' : 'Fixed delivery cost (AED)'}<input type="number" min="0" max="10000" value={lot.fixed} onChange={ev => setCost('fixed', ev.target.value, 10000)} /></label>
      <hr />
      <div className="calc-results"><Metric label={ar ? 'رسوم المنصة' : 'Platform fee (5%)'} value={<bdi>{money(e.fee, ar)}</bdi>} detail={ar ? 'تظهر للمشتري والمزارع' : 'Shown to buyer and farmer'} /><Metric label={ar ? 'التعبئة والتوصيل' : 'Packing and delivery'} value={<bdi>{money(e.variable + (e.kg ? lot.fixed : 0), ar)}</bdi>} detail={ar ? 'تكاليف الدفعة' : 'Lot costs'} /></div>
      <div className="actions"><button className="primary" onClick={() => onDecision(lotId, { status: 'Lot accepted' })}>{t.accept}</button>
        <button className="secondary" onClick={() => setRevising(!revising)}>{t.revise}</button>
        <button className="secondary" onClick={() => onDecision(lotId, { status: 'Lot declined' })}>{t.decline}</button></div>
      {revising && <p className="fine">{ar ? 'عدّل السعر أعلاه، وستُستبعد التعهّدات التي سقفها أقل.' : 'Change the price above. Pledges with a lower maximum drop out automatically.'}</p>}
      {decision ? <p className={'decision set ' + (decision.status === 'Lot declined' ? 'no' : 'yes')} role="status"><Check weight="bold" /> {decision.status === 'Lot accepted' ? (ar ? 'تم قبول الدفعة' : 'Lot accepted') : (ar ? 'تم رفض الدفعة' : 'Lot declined')} · {ar ? 'محفوظ في هذا المتصفح' : 'saved in this browser'}</p>
        : <small className="decision" role="status">{ar ? 'بانتظار قرار المزارع' : 'Awaiting farmer decision'} · {ar ? 'محفوظ في هذا المتصفح فقط' : 'recorded in this browser only'}</small>}
    </aside></section>
  </main>;
}

function Impact({ state, pledges, lang, onAddCode, onNote, onExport, onClear, onMode }) {
  const t = T[lang], ar = lang === 'ar';
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [note, setNote] = useState({ role: '', text: '' });
  const rows = lots.map(l => ({ lot: lotOf(state, l), eco: economics(lotOf(state, l), pledges, lotOf(state, l).ask, lotOf(state, l)) }));
  const kg = pledges.reduce((s, p) => s + p.kg, 0);
  const net = rows.reduce((s, r) => s + r.eco.net, 0);
  const confirmed = rows.filter(r => r.eco.confirmed).length;
  const real = state.mode === 'local';
  function add(event) {
    event.preventDefault();
    const codes = code.split(/\s+/).filter(Boolean);
    const decoded = codes.map(decodePledge).filter(Boolean);
    if (!decoded.length) { setMsg(ar ? 'لم يُعثر على رمز تعهّد صالح.' : 'No valid pledge code found.'); return; }
    onAddCode(decoded);
    setMsg((ar ? `${arNum(decoded.length)} تعهّد أُضيف.` : `${decoded.length} pledge${decoded.length === 1 ? '' : 's'} added.`) + (decoded.length < codes.length ? (ar ? ' بعض الرموز غير صالحة.' : ' Some codes were not valid.') : ''));
    setCode('');
  }
  return <main className="container impact">
    <div className="heading"><span className="eyebrow">{ar ? 'الأثر والإثبات' : 'IMPACT AND EVIDENCE'}</span><h1>{ar ? 'احسب ما هو حقيقي.' : 'Count what is real.'}</h1>
      <p>{ar ? `تعكس الأرقام ${real ? 'التعهّدات والملاحظات المسجّلة في هذا المتصفح' : 'نشاطاً تجريبياً محاكى'}. لا تُؤخذ أي مدفوعات ولا شيء هنا بيع مؤكّد.` : `Figures reflect ${real ? 'pledges and notes recorded in this browser' : 'simulated demo activity'}. No payments are taken and nothing here is a confirmed sale.`}</p></div>
    <div className="metrics"><Metric label={ar ? 'التعهّدات' : 'Pledges'} value={num(pledges.length, ar)} detail={`${num(kg, ar)} ${kgUnit(ar)} ${ar ? 'متعهّد به (كل الأسعار)' : 'pledged (all prices)'}`} /><Metric label={ar ? 'الدفعات المؤكّدة' : 'Lots confirmed'} value={num(confirmed, ar)} detail={`${ar ? 'من' : 'of'} ${num(lots.length, ar)} ${ar ? 'دفعات مفتوحة' : 'open lots'}`} /><Metric label={ar ? 'صافي المزارع المُقدَّر' : 'Modelled farmer net'} value={<bdi>{money(net, ar)}</bdi>} detail={ar ? 'بعد التعبئة والتوصيل ورسوم ٥٪' : 'After packing, delivery and the 5% fee'} /><Metric label={ar ? 'ملاحظات المختبِرين' : 'Tester notes'} value={num(state.notes.length, ar)} detail={ar ? 'الدور وما قالوه' : 'Role and what they said'} /></div>
    <section className="panel">
      <span className="eyebrow">{ar ? 'تجميع تعهّدات من هواتف أخرى' : 'POOL PLEDGES FROM OTHER PHONES'}</span><h2>{ar ? 'أضف رموز التعهّد' : 'Add pledge codes'}</h2>
      <p>{ar ? `كل تعهّد يُنشئ رمزاً قصيراً. الصق هنا الرموز التي يرسلها المشترون عبر واتساب لتجميعها${real ? '.' : '. بدّل البيانات إلى «محلية» أولاً.'}` : `Each pledge makes a short code. Paste codes sent by buyers on WhatsApp here to pool them${real ? '.' : '. Switch the dataset to Local data first.'}`}</p>
      <form onSubmit={add}><label className="wide">{ar ? 'رموز التعهّد' : 'Pledge codes'}<textarea rows="3" value={code} onChange={e => setCode(e.target.value)} disabled={!real} /></label>
        {!real && <p className="fine wide">{ar ? 'متاح فقط مع البيانات المحلية. بدّل البيانات بالأسفل.' : 'Available with Local data only. Switch the dataset below.'}</p>}
        <button className="primary wide" disabled={!real || !code.trim()}>{ar ? 'أضف التعهّدات' : 'Add pledges'}</button></form>
      {msg && <p role="status">{msg}</p>}
    </section>
    <section className="panel">
      <span className="eyebrow">{ar ? 'اختبارات المستخدمين' : 'USER TESTS'}</span><h2>{ar ? 'ملاحظات المختبِرين' : 'Tester notes'}</h2>
      <form onSubmit={e => { e.preventDefault(); onNote({ id: crypto.randomUUID(), role: note.role.trim(), text: note.text.trim(), date: today() }); setNote({ role: '', text: '' }); }}>
        <label>{ar ? 'الدور فقط (بدون أسماء)' : 'Role only (no names)'}<input required value={note.role} onChange={e => setNote({ ...note, role: e.target.value })} placeholder={ar ? 'مثال: منسّق موارد بشرية' : 'e.g. HR coordinator'} /></label>
        <label className="wide">{ar ? 'ما قالوه أو تعثّروا فيه' : 'What they said or struggled with'}<textarea required rows="3" value={note.text} onChange={e => setNote({ ...note, text: e.target.value })} /></label>
        <button className="primary wide">{ar ? 'احفظ الملاحظة' : 'Save note'}</button></form>
      <ul className="notes">{state.notes.map(n => <li key={n.id}><b>{n.role}</b> · {dateLabel(n.date)}<br />{n.text}</li>)}</ul>
    </section>
    <section className="panel data-panel"><div><h2>{ar ? 'بيانات النموذج' : 'Prototype data'}</h2><p>{ar ? 'تبقى التعهّدات والملاحظات والقرارات في هذا المتصفح. البيانات التجريبية والمحلية منفصلة.' : 'Pledges, notes and decisions stay in this browser. Demo and local datasets are separate.'}</p>
      <label className="dataset"><span>{ar ? 'البيانات' : 'Dataset'}</span><select aria-label={ar ? 'البيانات' : 'Dataset'} value={state.mode} onChange={e => onMode(e.target.value)}><option value="demo">{ar ? 'بيانات تجريبية' : 'Demo data'}</option><option value="local">{ar ? 'بيانات محلية' : 'Local data'}</option></select></label></div>
      <div className="actions"><button className="secondary" onClick={onExport}>{ar ? 'تصدير JSON' : 'Export JSON'}</button><button className="secondary" onClick={onClear}>{state.mode === 'demo' ? (ar ? 'إعادة التجريبية' : 'Reset demo') : (ar ? 'مسح التعهّدات المحلية' : 'Clear local pledges')}</button></div></section>
  </main>;
}

export function App() {
  const [page, setPage] = useState('Pledge');
  const [state, setState] = useState(readState);
  const [storageError, setStorageError] = useState(false);
  const { mode, lang } = state;
  const t = T[lang], ar = lang === 'ar';
  const listKey = mode === 'demo' ? 'demoPledges' : 'pledges';
  const pledges = state[listKey];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
  }, [lang]);
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { setStorageError(true); }
  }, [state]);
  const set = patch => setState(s => ({ ...s, ...patch }));
  function navigate(next) { setPage(next); window.scrollTo(0, 0); }
  function exportData() {
    const body = JSON.stringify({ mode, pledges, decisions: state.decisions, prices: state.prices, notes: state.notes }, null, 2);
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'liwa-iftar-pledge-' + mode + '.json'; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function clear() {
    if (!confirm(mode === 'demo' ? 'Restore the original demo pledges?' : 'Remove all local pledges?')) return;
    set({ [listKey]: mode === 'demo' ? demo : [] });
  }
  return <><header className="topbar"><button className="brand" onClick={() => navigate('Pledge')}><img className="brand-logo" src={iconImg} alt="Jani" /> <span className={'brand-name' + (ar ? ' ar' : '')}>{ar ? 'جني' : 'Jani'}</span>{mode === 'demo' && <span className="demo-pill">{ar ? 'تجريبي' : 'Demo'}</span>}</button>
    <nav aria-label="Main navigation">{nav.map(([name, Icon]) => <button key={name} aria-current={page === name ? 'page' : undefined} onClick={() => navigate(name)}><Icon />{T[lang].nav[name]}</button>)}</nav>
    <div className="mode"><button className="secondary small" onClick={() => set({ lang: ar ? 'en' : 'ar' })} aria-label="Language"><Translate /> {t.lang}</button></div>
  </header>
  {storageError && <p className="storage-warning" role="alert">Browser storage is unavailable. Changes will last for this session only.</p>}
  {page === 'Pledge' && <Buyer key={mode} {...{ state, pledges, lang, navigate }} onSubmit={p => setState(s => ({ ...s, [listKey]: [...s[listKey], p] }))} />}
  {page === 'Farm' && <Farm key={mode} {...{ state, pledges, lang }} onPrice={(id, v) => setState(s => ({ ...s, prices: { ...s.prices, [id]: v } }))}
    onCosts={(id, v) => setState(s => ({ ...s, costs: { ...s.costs, [id]: v } }))} onDecision={(id, v) => setState(s => ({ ...s, decisions: { ...s.decisions, [mode + ':' + id]: v } }))} />}
  {page === 'Impact' && <Impact {...{ state, pledges, lang }} onAddCode={list => setState(s => ({ ...s, pledges: [...s.pledges, ...list.filter(p => !s.pledges.some(q => q.id === p.id))] }))}
    onNote={n => setState(s => ({ ...s, notes: [...s.notes, n] }))} onExport={exportData} onClear={clear} onMode={m => set({ mode: m })} />}
  <footer><span>{ar ? 'جني · هاكاثون تطوير · مسار المجتمع' : 'Jani · Tatweer Hackathon · Community track'}</span><span>{mode === 'demo' ? (ar ? 'وضع العرض · نشاط تجريبي' : 'Demonstration mode · Synthetic activity') : (ar ? 'نموذج محلي · نشاط في المتصفح فقط' : 'Local prototype · Browser-only activity')}</span></footer></>;
}

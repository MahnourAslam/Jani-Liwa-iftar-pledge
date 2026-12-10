import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, Leaf, MapPin, ChartBar, Users, Check, ArrowUpRight } from '@phosphor-icons/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { aggregate, areas, demo, economics, experiences, slots } from './domain.js';

const key = 'dhafra-harvest-v2';
const defaults = { fixed: 420, variable: 28, capacity: 18 };
const initial = { mode: 'demo', requests: [], demoRequests: demo, decisions: {}, costs: defaults };
const nav = [['Visitor', Compass], ['Farmer', Leaf], ['Map', MapPin], ['Impact', ChartBar]];
const asset = name => import.meta.env.BASE_URL + 'assets/' + name;
const money = amount => 'AED ' + new Intl.NumberFormat('en-AE', { maximumFractionDigits: 2 }).format(amount);
const dateLabel = date => new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dubai' });
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Dubai' }).format(new Date());
function readState() {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(key)) }; }
  catch { return initial; }
}
function status(decision) {
  return decision?.status || 'Awaiting host review';
}
function Metric({ label, value, detail }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}
function Heading({ tag, title, children }) {
  return <div className="heading"><span className="eyebrow">{tag}</span><h1>{title}</h1><p>{children}</p></div>;
}

function Visitor({ requests, groups, decisions, mode, onSubmit, navigate }) {
  const form = useRef();
  const [choice, setChoice] = useState(0);
  const [saved, setSaved] = useState('');
  const latest = requests.find(r => r.id === saved) || requests.findLast(r => !r.id.startsWith('demo-'));
  const match = latest && groups.find(g => g.members.some(r => r.id === latest.id));
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const id = crypto.randomUUID();
    onSubmit({ id, experience: choice, area: +data.get('area'), date: data.get('date'),
      slot: +data.get('slot'), people: +data.get('people'), budget: +data.get('budget'), flexible: data.has('flexible') });
    setSaved(id);
    event.currentTarget.reset();
  }
  return <>
    <section className="hero" style={{ '--photo': `url(${asset('liwa-oasis-hero.png')})` }}>
      <div className="hero-content"><span className="eyebrow"><MapPin weight="fill" /> LIWA, AL DHAFRA · UAE</span>
        <h1>Beyond the dunes,<br /> <em>the oasis.</em></h1>
        <p>Discover the working landscapes of Liwa. Tell us what you’d like to experience, and we’ll bring together visitors with compatible plans.</p>
        <div className="actions"><button className="primary" onClick={() => form.current.scrollIntoView({ behavior: 'smooth' })}>Plan your experience <ArrowRight /></button><button className="glass" onClick={() => navigate('Map')}>Explore Liwa <ArrowUpRight /></button></div>
      </div>
      <div className="hero-caption"><span>LIWA OASIS, AL DHAFRA</span><small>Illustrative landscape</small></div>
    </section>
    <main className="container">
      <section className="section-title"><div><span className="eyebrow">FARM EXPERIENCES</span><h2>Find your reason to stop.</h2></div><p>All experiences below are proposed. There are currently no confirmed farm experiences.</p></section>
      <div className="experiences">{experiences.map(([name, description, img], i) =>
        <button key={name} className={'experience ' + (choice === i ? 'chosen' : '')} aria-pressed={choice === i} onClick={() => setChoice(i)}>
          <img src={asset(img)} alt="" /><div><span className="eyebrow">PROPOSED</span><h3>{name}</h3><p>{description}</p></div>
        </button>)}</div>
      <section className="panel interest" ref={form}>
        <div><span className="eyebrow">VISITOR INTEREST</span><h2>Tell us your plans.</h2><p>Your interest is non-binding. Any visit requires a willing host and separate confirmation.</p>
          {match && <div className="notice" role="status"><Check /> <div><b>{saved ? 'Interest saved.' : 'Your latest interest'}</b><br />{match.people} {mode === 'demo' ? 'demo' : 'local'} visitors in this window · {dateLabel(match.date)} · {status(decisions[mode + ':' + match.id])}.</div></div>}
        </div>
        <form onSubmit={submit}>
          <label className="wide">Experience<select value={choice} onChange={e => setChoice(+e.target.value)}>{experiences.map(([name], i) => <option key={name} value={i}>{name}</option>)}</select></label>
          <label>Preferred area<select name="area">{areas.map((area, i) => <option key={area} value={i}>{area}</option>)}</select></label>
          <label>Preferred date<input required type="date" name="date" min={today()} defaultValue={mode === 'demo' && today() <= '2026-12-18' ? '2026-12-18' : today()} /></label>
          <label>Availability<select name="slot">{slots.map((slot, i) => <option key={slot} value={i}>{slot}</option>)}</select></label>
          <label>Group size<input required name="people" type="number" min="1" max="30" defaultValue="4" /></label>
          <label>Max budget per person (AED)<input required name="budget" type="number" min="1" max="1000" defaultValue="110" /></label>
          <label className="check"><input type="checkbox" name="flexible" /> Flexible by one day</label>
          <label className="check wide"><input required type="checkbox" /> Save my anonymous interest in this browser{mode === 'demo' ? ' as a demo entry' : ''}.</label>
          <button className="primary wide">Submit interest <ArrowRight /></button>
        </form>
      </section>
    </main>
  </>;
}

function Farmer({ groups, decisions, costs, onCosts, onDecision }) {
  const [pick, setPick] = useState('');
  const [revising, setRevising] = useState(false);
  const group = groups.find(g => g.id === pick) || groups[0];
  const decision = group && decisions[group.id];
  const calc = group && economics(group, costs, decision?.price);
  const gross = groups.reduce((sum, g) => sum + economics(g, costs).revenue, 0);
  const people = groups.reduce((sum, g) => sum + g.people, 0);
  return <main className="container dashboard">
    <section className="dash-hero" style={{ '--photo': `url(${asset('date-palm-operations.png')})` }}>
      <Heading tag="FARMER OPPORTUNITIES" title="Demand before infrastructure.">Review visitor interest against your operating costs before deciding whether to host.</Heading>
      <div className="metrics"><Metric label="Interested visitors" value={people} detail="Across all opportunity windows" /><Metric label="Potential gross revenue" value={money(gross)} detail="Projected at baseline price and capacity" /><Metric label="Viable windows" value={groups.filter(g => economics(g, costs).viable).length} detail="At your current cost assumptions" /></div>
    </section>
    <section className="board"><div className="panel">
      <span className="eyebrow">GROUPED INTEREST</span><h2>Opportunity windows</h2>
      {groups.length === 0 && <p>Submit visitor interest or switch to Demo data to explore example windows.</p>}
      <div className="opportunities">{groups.map(g => <button key={g.id} aria-pressed={group.id === g.id} onClick={() => { setPick(g.id); setRevising(false); }}>
        <div><strong>{experiences[g.experience][0]}</strong><small>{areas[g.area]} · {dateLabel(g.date)} · {slots[g.slot]}</small><small>{status(decisions[g.id])}</small></div><b>{g.people}<small> visitors</small></b>
      </button>)}</div>
      <div className="category"><h3>Demand by experience</h3>{experiences.map(([name], i) => {
        const total = groups.filter(g => g.experience === i).reduce((sum, g) => sum + g.people, 0);
        return <div key={name}><span>{name} <b>{total}</b></span><progress aria-label={name} value={total} max={people || 1} /></div>;
      })}</div>
    </div><aside className="panel calculator">
      <span className="eyebrow">HOST CALCULATOR</span><h2>Can this group work?</h2>
      {Object.entries({ fixed: 'Fixed session cost (AED)', variable: 'Cost per visitor (AED)', capacity: 'Maximum capacity' }).map(([name, label]) =>
        <label key={name}>{label}<input type="number" min={name === 'capacity' ? 1 : 0} max={name === 'capacity' ? 100 : undefined} value={costs[name]} onChange={e => onCosts({ ...costs, [name]: Math.max(name === 'capacity' ? 1 : 0, Math.min(name === 'capacity' ? 100 : Infinity, +e.target.value)) })} /></label>)}
      {group && <><hr /><h3>{experiences[group.experience][0]}</h3><p>{money(decision?.price ?? group.price)} / person · {calc.eligiblePeople} within budget · {calc.seats} fit capacity</p>
        <div className="calc-results"><Metric label="Break-even" value={Number.isFinite(calc.minimum) ? calc.minimum + ' people' : 'Unreachable'} detail={calc.viable ? 'Viable at these costs' : 'Below viable attendance'} /><Metric label="Projected surplus" value={money(calc.surplus)} detail={money(calc.revenue) + ' gross − ' + money(calc.cost) + ' costs'} /></div>
        {revising ? <form className="revision" onSubmit={e => { e.preventDefault(); onDecision(group.id, { status: 'Revised terms proposed', price: +new FormData(e.currentTarget).get('price') }); setRevising(false); }}>
          <label>Proposed price per person (AED)<input required name="price" type="number" min="1" max="1000" defaultValue={decision?.price ?? group.price} /></label>
          <div className="actions"><button className="primary">Save proposal</button><button className="secondary" type="button" onClick={() => setRevising(false)}>Cancel</button></div>
        </form> : <div className="actions">
          <button className="primary" onClick={() => onDecision(group.id, { ...decision, status: 'Accepted for follow-up' })}>Accept</button>
          <button className="secondary" onClick={() => setRevising(true)}>Revise terms</button>
          <button className="secondary" onClick={() => onDecision(group.id, { ...decision, status: 'Declined' })}>Decline</button>
        </div>}
        <small className="decision" role="status">{status(decision)} · Recorded in this browser only.</small>
      </>}
    </aside></section>
  </main>;
}

const points = [
  { type: 'Agriculture', name: 'Mezaira’a / Liwa Oasis', coords: [23.1323, 53.7966], description: 'Public regional reference for Liwa’s date-growing landscape.' },
  { type: 'Festival', name: 'Tal Moreeb', coords: [22.9805, 53.7866], description: 'Public landmark associated with the Liwa International Festival.', url: 'https://visitabudhabi.ae/en/campaign/liwa-international-festival-2026' },
  { type: 'Potential', name: 'Liwa oasis corridor', coords: [23.13, 53.70], description: 'Illustrative experience area. No participating farm or access is confirmed.' },
  { type: 'Demand', name: 'Liwa Oasis interest', coords: [23.14, 53.75], area: 0 },
  { type: 'Demand', name: 'Mezaira’a interest', coords: [23.16, 53.86], area: 1 },
];
function Geography({ requests, mode }) {
  const mapElement = useRef();
  const map = useRef();
  const layer = useRef();
  const [tileIssue, setTileIssue] = useState(false);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(points[0]);
  const visible = points.filter(p => filter === 'All' || p.type === filter);
  const count = p => requests.filter(r => r.area === p.area).reduce((sum, r) => sum + r.people, 0);
  useEffect(() => {
    const current = L.map(mapElement.current, { scrollWheelZoom: false }).setView([23.085, 53.79], 10);
    map.current = current;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' })
      .on('tileerror', () => setTileIssue(true)).on('tileload', () => setTileIssue(false)).addTo(current);
    layer.current = L.layerGroup().addTo(current);
    return () => current.remove();
  }, []);
  useEffect(() => {
    layer.current.clearLayers();
    for (const point of visible) {
      const color = { Demand: '#d3a34b', Agriculture: '#416845', Festival: '#864d38', Potential: '#596578' }[point.type];
      L.circleMarker(point.coords, { radius: point.type === 'Demand' ? 12 + Math.min(count(point), 30) / 2 : 9,
        weight: 2, color: '#fff9e7', fillColor: color, fillOpacity: 0.93 })
        .bindTooltip(point.name).on('click', () => setSelected(point)).addTo(layer.current);
    }
  }, [filter, requests]);
  return <main className="container">
    <Heading tag="GEOGRAPHIC DISCOVERY" title="Follow the oasis.">Explore public landmarks and area-level demand around Liwa. Cluster markers are approximate.</Heading>
    <div className="geo">
      <div className="map-frame"><div ref={mapElement} className="map" />{tileIssue && <p className="map-warning">Map tiles are unavailable. The location directory remains usable.</p>}</div>
      <aside className="panel map-side"><div className="actions filters" aria-label="Map layers">{['All', 'Agriculture', 'Festival', 'Potential', 'Demand'].map(type =>
        <button key={type} className="secondary" aria-pressed={filter === type} onClick={() => { setFilter(type); setSelected(points.find(p => type === 'All' || p.type === type)); }}>{type}</button>)}</div>
        <ul>{visible.map(point => <li key={point.name}><button aria-pressed={point === selected} onClick={() => { setSelected(point); map.current.panTo(point.coords); }}><MapPin /> {point.name}</button></li>)}</ul>
        <div className="map-detail"><span className="eyebrow">{selected.type === 'Demand' ? (mode === 'demo' ? 'SIMULATED DEMAND' : 'LOCAL INTEREST') : selected.type}</span><h3>{selected.name}</h3>
          <p>{selected.type === 'Demand' ? count(selected) + ' interested visitors in this broad area. Marker placement is illustrative.' : selected.description}</p>
          {selected.url && <a href={selected.url} target="_blank" rel="noreferrer">Official festival information <ArrowUpRight /></a>}
        </div>
      </aside>
    </div>
  </main>;
}

function Impact({ requests, groups, decisions, costs, onExport, onClear, mode }) {
  const people = requests.reduce((sum, r) => sum + r.people, 0);
  const compatible = groups.filter(g => g.members.length > 1).length;
  const projected = groups.reduce((sum, g) => sum + economics(g, costs).revenue, 0);
  const accepted = groups.filter(g => decisions[g.id]?.status === 'Accepted for follow-up').length;
  return <main className="container impact">
    <Heading tag="REGIONAL IMPACT" title="Measure what moves.">Track the path from visitor interest to farmer follow-up. Figures reflect {mode === 'demo' ? 'simulated demo activity' : 'activity in this browser'}.</Heading>
    <div className="metrics"><Metric label="Expressions of interest" value={requests.length} detail={people + ' interested visitors'} /><Metric label="Compatible groups" value={compatible} detail="Windows combining multiple requests" /><Metric label="Potential local spending" value={money(projected)} detail="Modelled gross spending at baseline prices" /><Metric label="Accepted opportunities" value={accepted} detail="Accepted for follow-up" /></div>
    <section className="realised"><div><span className="eyebrow">REALISED ACTIVITY</span><h2>Confirmed transactions</h2></div><strong>0 <small>· AED 0 realised</small></strong><p>The prototype has no booking or payment flow.</p></section>
    <section className="panel data-panel"><div><h2>Prototype data</h2><p>Entries and decisions stay in this browser. Demo and local datasets are separate.</p></div><div className="actions"><button className="secondary" onClick={onExport}>Export JSON</button><button className="secondary" onClick={onClear}>{mode === 'demo' ? 'Reset demo' : 'Clear local data'}</button></div></section>
  </main>;
}

export function App() {
  const [page, setPage] = useState('Visitor');
  const [state, setState] = useState(readState);
  const [storageError, setStorageError] = useState(false);
  const { mode, costs } = state;
  const listKey = mode === 'demo' ? 'demoRequests' : 'requests';
  const requests = state[listKey];
  const groups = useMemo(() => aggregate(requests), [requests]);
  const decisions = Object.fromEntries(groups.map(g => [g.id, state.decisions[mode + ':' + g.id]]));
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { setStorageError(true); }
  }, [state]);

  function navigate(next) { setPage(next); window.scrollTo(0, 0); }
  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ mode, requests, decisions, costs }, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dhafra-' + mode + '.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function clear() {
    if (!confirm(mode === 'demo' ? 'Restore the original demo dataset?' : 'Remove all requests and decisions from the local dataset?')) return;
    setState(s => ({ ...s, [listKey]: mode === 'demo' ? demo : [],
      decisions: Object.fromEntries(Object.entries(s.decisions).filter(([id]) => !id.startsWith(mode + ':'))) }));
  }
  return <><header className="topbar"><button className="brand" onClick={() => navigate('Visitor')}><span><Leaf weight="fill" /></span> Dhafra Harvest</button>
    <nav aria-label="Main navigation">{nav.map(([name, Icon]) => <button key={name} aria-current={page === name ? 'page' : undefined} onClick={() => navigate(name)}><Icon />{name}</button>)}</nav>
    <label className="mode"><span>Dataset</span><select aria-label="Dataset" value={mode} onChange={e => setState({ ...state, mode: e.target.value })}><option value="demo">Demo data</option><option value="local">Local data</option></select></label>
  </header>
  {storageError && <p className="storage-warning" role="alert">Browser storage is unavailable. Changes will last for this session only.</p>}
  {page === 'Visitor' && <Visitor key={mode} {...{ requests, groups, decisions: state.decisions, mode, navigate }} onSubmit={r => setState(s => ({ ...s, [listKey]: [...s[listKey], r] }))} />}
  {page === 'Farmer' && <Farmer key={mode} {...{ groups, decisions, costs }} onCosts={value => setState(s => ({ ...s, costs: value }))} onDecision={(id, value) => setState(s => ({ ...s, decisions: { ...s.decisions, [mode + ':' + id]: value } }))} />}
  {page === 'Map' && <Geography {...{ requests, mode }} />}
  {page === 'Impact' && <Impact {...{ requests, groups, decisions, costs, mode }} onExport={exportData} onClear={clear} />}
  <footer><span>Dhafra Harvest · Tatweer Hackathon · Community track</span><span>{mode === 'demo' ? 'Demonstration mode · Synthetic activity' : 'Local prototype · Browser-only activity'}</span></footer></>;
}

/* Robotics Industry Atlas, the shell. One linked database, one address per view.
   Views live in location.hash: #companies, #company-figure, #companies--un-logistics--st-seed.
   The shell draws the lists, the pages of one record and the forms into <main>. The views with robots in 3D, layers, budgets,
   the glossary and the map belong to the classic module (classic/atlas*.js): it is loaded on first use and mounted into
   div#atlas. site/host.js (window.atlasHost) says who owns an address; the bridge between the two is the object HOST below. */
'use strict';
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const url = u => /^https?:\/\//i.test(u || '') ? esc(u) : '#';
const slug = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const n0 = n => Number(n).toLocaleString('en-US'), pl = (n, a, b) => `${n0(n)} ${n === 1 ? a : b || a + 's'}`;
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), MONL = 'January February March April May June July August September October November December'.split(' ');
const fd = d => { if (!d) return ''; const [y, m, x] = d.split('-'); return (x ? +x + ' ' : '') + (m ? MON[m - 1] + ' ' : '') + y; };
const usd = m => m == null ? '' : m >= 1000 ? '$' + (m / 1000).toFixed(m % 1000 && m < 10000 ? 1 : 0).replace('.0', '') + 'B' : '$' + (m < 1 ? n0(Math.round(m * 1000)) + 'K' : (Math.round(m * 10) / 10) + 'M');
const price = p => p == null ? '' : '$' + (p < 10 ? p.toFixed(2).replace('.00', '') : n0(Math.round(p)));
const ext = (u, t, c = 't x', a = '') => `<a class="${c}" href="${url(u)}" target="_blank" rel="noopener"${a}>${/^b /.test(c) ? `<span class="nw">${t}</span>` : t.replace(/(\S+)$/, '<span class="nw">$1</span>')}</a>`;
const src = (u, w = 'Source') => u ? ext(u, w) : '';
const H = window.atlasHost;
/* The analytics tag counts one page for the whole atlas, because the part after the # is not a page to it. So every view after the first is
   also reported as a page_view, with the title of the view and an address without the token of an email link. The same view drawn again is not counted */
let seenV = '';
/* whoever subscribed on this device is not asked again by the window of the newsletter (NP) */
const gt = (n, p) => { if (/^newsletter_(signup|confirmed|switched)$/.test(n) || p && p.newsletter === 'yes') NP.joined(); try { if (window.gtag) window.gtag('event', n, p); } catch (e) {} (window.atlasLog ||= []).push([n, p]); };
const track = (n, p) => { if (n === 'atlas_view') { if (p.view === seenV) return; if (seenV) gt('page_view', { page_title: document.title, page_location: location.href.replace(/#(confirm|stop|hold)-.*$/, '#$1') }); seenV = p.view; } gt(n, p); };

/* ---------- words ---------- */
const UN = { production: 'Production', logistics: 'Warehouse and logistics', quality: 'Quality and inspection', maintenance: 'Maintenance', safety: 'Safety and security', facilities: 'Facilities and cleaning', lab: 'R&D and labs', delivery: 'Transport and delivery', stores: 'Stores and service', projects: 'Construction projects', fieldops: 'Field operations', care: 'Clinical operations', it: 'IT, data and AI', product: 'Product engineering' };
const IND = { auto: 'Automotive', electronics: 'Electronics and chips', manufacturing: 'Other manufacturing', logistics: 'Logistics and warehouses', retail: 'Retail', food: 'Food and restaurants', health: 'Hospitals and care', labs: 'Pharma and labs', construction: 'Construction', energy: 'Energy and mining', agri: 'Agriculture', defense: 'Defense and public safety', mobility: 'Road transport', buildings: 'Buildings and hotels', home: 'Homes', datacenter: 'Data centers', robotics: 'Robot makers' };
const LY = { 1: 'Training cloud', 2: 'Robot computers and chips', 3: 'Sensors', 4: 'Motors, joints and hands', 5: 'Training data', 6: 'Simulation', 7: 'Robot AI models', 8: 'Robot software and fleet tools', 9: 'Humanoids and general robots', 10: 'Robot arms and work cells', 11: 'Warehouse robots', 12: 'Field robots, drones, vehicles', 13: 'Integration, rental, manufacturing' };
const rName = c => c.rd.n.replace(/,? ?amount not disclosed/i, '').replace(/^Funding round$/, 'Round, stage not named'), rAmt = c => c.rd.usd ? usd(c.rd.usd) : ['public', 'owned', 'accelerator'].includes(c.st) ? esc(ST[c.st]) : 'Amount not published';
const ST = { preseed: 'Pre-seed', seed: 'Seed', accelerator: 'Accelerator', A: 'Series A', B: 'Series B', C: 'Series C', late: 'Series D and later', public: 'Public company', owned: 'Owned by another company', other: 'Other round', nf: 'Funding not confirmed' };
const KD = { deployment: 'Deployed', contract: 'Contract signed', pilot: 'Pilot', partner: 'Joint work', intent: 'Planned', ended: 'Ended', own: 'Own use' };
const KH = { deployment: 'in use at the customer', contract: 'not in use yet', pilot: 'a trial', partner: 'no purchase', intent: 'announced only', ended: 'the trial or contract is over', own: 'the maker uses it itself' };
const kd = d => d.own ? 'own' : d.k, KO = Object.keys(KD);
const legend = a => { const k = Object.keys(KD).filter(x => a.some(d => kd(d) === x)); return `<p class="sm lgd">${k.map(x => `<b>${KD[x]}</b>: ${KH[x]}`).join('. ')}.</p>`; };
const TA = { palletizing: 'Palletizing', picking: 'Picking', packing: 'Packing', 'truck-unloading': 'Truck unloading', 'tote-moving': 'Moving totes and carts', sorting: 'Sorting', 'inventory-scan': 'Inventory scanning', welding: 'Welding', 'painting-sanding': 'Painting and sanding', 'machine-tending': 'Machine tending', assembly: 'Assembly', kitting: 'Kitting', screwdriving: 'Screwdriving', 'metal-forming': 'Metal forming', inspection: 'Inspection', cleaning: 'Cleaning', cooking: 'Cooking', 'food-packing': 'Food packing', 'lab-handling': 'Lab handling', surgery: 'Surgery', 'hospital-delivery': 'Hospital delivery', patrol: 'Patrol', excavation: 'Excavation', 'layout-drilling': 'Layout and drilling', 'solar-install': 'Solar installation', weeding: 'Weeding', harvesting: 'Harvesting', spraying: 'Spraying', lawn: 'Lawn care', 'passenger-rides': 'Passenger rides', trucking: 'Trucking', 'last-mile': 'Last mile delivery', 'drone-delivery': 'Drone delivery', mapping: 'Mapping', 'training-data': 'Training data', simulation: 'Simulation', 'model-training': 'Model training', teleoperation: 'Remote control', 'fleet-management': 'Fleet management', 'safety-monitoring': 'Safety monitoring', companion: 'Companion', housework: 'Housework' };
const TP = { humanoids: 'Humanoids', 'physical-ai': 'Physical AI', industrial: 'Factory automation', warehouse: 'Warehouse and logistics', components: 'Parts and sensors', drones: 'Drones', mobility: 'Self-driving', construction: 'Construction', agri: 'Agriculture', medical: 'Medical', lab: 'Labs', defense: 'Defense', semiconductor: 'Chips', service: 'Service robots', research: 'Research', simulation: 'Simulation', safety: 'Safety' };
const FOR = { corporate: 'Corporations', founder: 'Founders', investor: 'Investors', researcher: 'Researchers', engineer: 'Engineers' };
const NK = { round: 'Round', deployment: 'Deployment', pilot: 'Pilot', acquisition: 'Acquisition', hire: 'Key hire', product: 'New product', rule: 'Regulation', contract: 'Contract' };
const IT = { vc: 'Venture fund', cvc: 'Corporate fund', accel: 'Accelerator', grant: 'Grant' };
const STG = { 'pre-seed': 'Pre-seed', seed: 'Seed', A: 'Series A', B: 'Series B', growth: 'Growth' };
/* a category of the price list → its buying guides and its parts in 3D, both views of the classic module; their names come from core.cx.
   GS: the buying guide a part of the price list was taken from (parts[].s) */
const PGD = { Batteries: [['battery'], ['battery']], Computers: [['compute'], ['compute']], Sensors: [['eyes', 'lidar', 'imu', 'angle', 'touch', 'tdk'], ['camera', 'lidar', 'imu', 'encoder', 'tactile']], 'Motors and joints': [['rotary', 'drive'], ['actuator', 'harmonic', 'screw']], 'Hands and grippers': [['hands'], ['hand', 'gripper', 'vacuum']], Manufacturing: [['shell'], []], 'Fleet and connectivity': [['radio'], []] };
const GS = { Batteries: 'battery', 'Robot computers': 'compute', Cameras: 'eyes', Lidar: 'lidar', 'Motion sensors': 'imu', 'Position sensors': 'angle', 'Joint motors': 'rotary', 'Wheel motors': 'drive', 'Robot hands': 'hands', 'Touch sensors': 'touch', 'Contract manufacturing': 'shell', 'Connectivity and safety': 'radio' };
/* what each status of a pilot or deployment means: the note of the classic Contracts list, in the words of this list */
const DEFS = [['Contract', 'a signed deal or an announced order', 'In the list it reads Contract signed'], ['Deployed', 'the system already does daily work for the customer'], ['Pilot', 'a limited trial'], ['Planned', 'the customer wants to buy (a memorandum, a letter of intent, a preorder), but there is no firm order'], ['Joint work', 'shared development, not a sale'], ['Ended', 'the job is done, or the customer moved to another system or closed that business'], ['Own use', 'the maker runs the robot at its own site']];
const STAT = { mass: 'Sold at scale', serial: 'In series production', pilot: 'Pilot', own: 'Used by its maker only' };

let D, RB = [], J = null, byId = new Map(), depBy = new Map(), depTo = new Map(), supOf = new Map(), supBy = new Map(), dealBy = new Map(), dealOf = new Map(), hireOf = new Map(), robOf = new Map(), partOf = new Map(), newsOf = new Map(), maB = new Map(), maT = new Map(), cxBy = new Map(), handOf = new Map(), handN = new Map(), feed = [], compare = [];
const push = (m, k, v) => { if (k == null) return; m.has(k) ? m.get(k).push(v) : m.set(k, [v]); };
const kind = id => (byId.get(id) || {})._k;
/* a robot has no page of its own in the shell: its address is its 3D view in the classic module (core.robots[].h) */
const href = id => { const e = byId.get(id); return !e ? '#companies' : e._k === 'rob' ? '#' + (e.h || 'robots') : `#${{ co: 'company', corp: 'corporate', inv: 'investor' }[e._k]}-${id}`; };
const ln = (id, t, c = 't') => byId.has(id) ? `<a class="${c}" href="${href(id)}">${esc(t || byId.get(id).n)}</a>` : esc(t);
const ago = (d, m) => { if (!d) return false; const [y, a] = d.split('-').map(Number), [Y, A] = D.date.split('-').map(Number); return (Y - y) * 12 + A - (a || 1) <= m; };
const depsOf = id => depBy.get(id) || [], real = a => a.filter(d => !d.own && !['partner', 'intent'].includes(d.k));
const buyers = id => real(depsOf(id)).filter(d => d.k !== 'ended');
/* different customers with a public name, newest first; a buyer without a name is not counted */
const cust = id => { const m = new Map(); for (const d of buyers(id)) if (!d.nn) d.to.length ? d.to.forEach(t => m.has(t[1]) || m.set(t[1], { id: t[1], n: (byId.get(t[1]) || {}).n })) : m.has(d.b) || m.set(d.b, { n: d.b }); return [...m.values()]; };
const custN = id => cust(id).length;
const custT = (id, n = 2) => { const a = cust(id); return a.length ? names(a, n) : buyers(id).length ? 'Customer not named' : ''; };
const who = d => { if (!d.to.length) return esc(d.b); let s = esc(d.b); for (const [, id] of d.to) { const e = byId.get(id); if (!e) continue; const f = esc(e.n.replace(/ (Group|Electronics)$/, '').split(' (')[0]); if (s.includes(f)) s = s.replace(f, `<a class="t" href="${href(id)}">${f}</a>`); else if (d.to.length === 1) return `<a class="t" href="${href(id)}">${s}</a>`; } return s; };
const stt = k => `<span class="st ${k}">${KD[k]}</span>`;
/* links from the lists into the classic module. cxA: a view core.cx names (a buying guide, a part in 3D). rob3: the robot of a record, when
   the maker has a robot of exactly that name in 3D */
const cxA = (h, cls = '', t) => { const x = cxBy.get(h); return x ? `<a${cls ? ` class="${cls}"` : ''} href="#${esc(h)}">${esc(t || x.n)}</a>` : ''; };
const rob3 = d => { if (!d.r) return ''; const k = d.r.toLowerCase(), r = (robOf.get(d.c) || []).find(x => x.n.toLowerCase() === k); return r && r.h ? `<a class="t" href="#${esc(r.h)}" title="Open ${esc(r.n)} in 3D">${esc(d.r)}</a>` : esc(d.r); };
/* the buying guide a part was taken from, and its 3D view when the part is one of the hands */
const partTo = p => { const g = p.s && has(GS, p.s) ? (x => x ? cxA(x.h, 't', 'Buying guide: ' + x.n) : '')(cxBy.get('market-' + GS[p.s])) : '', h = handN.get(p.n); return g || h ? `<small class="pl">${[g, h ? `<a class="t" href="#hands-${esc(h.id)}">See it in 3D</a>` : ''].filter(Boolean).join(' ')}</small>` : ''; };
/* under the filters of Parts and prices: the buying guides and the 3D parts of the chosen category */
const partsTo = () => { const c = (S.f.c || [])[0], g = c && has(PGD, c) ? PGD[c] : null, a = (p, ks) => ks.map(k => cxA(p + k)).filter(Boolean).join('');
  if (!g) return `<span><b>Go deeper</b><a href="#market-battery">Buying guides</a><a href="#inside">See parts in 3D</a><a href="#hands">${(D.hands || []).length} hands in 3D</a></span>`;
  const gd = a('market-', g[0]), d3 = a('inside-', g[1]) + (c === 'Hands and grippers' ? `<a href="#hands">All ${(D.hands || []).length} hands</a>` : '');
  return `${gd ? `<span><b>Buying guide</b>${gd}</span>` : ''}<span>${d3 ? `<b>See it in 3D</b>${d3}` : `<a href="#inside">See other parts in 3D</a>`}</span>`; };
/* a number a company gives for its whole fleet (core.cos[].fig): it has no customer, so it is not a record of the list */
const figs = () => D.cos.filter(c => c.fig).map(c => `<div class="hc"><b>All customers, ${esc(c.fig.n)}</b><p>${esc(c.fig.w)}</p><small>${ln(c.id)} <span>${fd(c.fig.d)}</span> ${src(c.fig.u)}</small></div>`).join('');
/* above the filters of Pilots, deployments and partnerships: what the statuses mean, and the six highlights of the classic list (core.topdeals)
   as one row of cards that scrolls sideways, so the list itself starts on the first screen. fill() hides the cards while a filter or a search is on */
const topDeals = () => `<section class="hl" aria-labelledby="hl-h"><div class="hlf"><h2 class="hlh" id="hl-h">Highlights</h2><details class="df"><summary>What the statuses mean</summary><p class="sm">${DEFS.map(([k, t, x]) => `<b>${k}</b>: ${t}.${x ? ` ${x}.` : ''}`).join(' ')} The scale is the one the source names. The date is the month of the source. Cloud contracts that have nothing to do with robots are left out.</p></details></div><div class="hls un">${(D.topdeals || []).map(t => `<div class="hc"><b>${esc(t.t)}</b><p>${esc(t.w)}</p><small>${ln(t.c)} ${has(KD, t.k) ? stt(t.k) : ''} ${src(t.u)}</small></div>`).join('')}${figs()}</div></section>`;
/* a button of a list that opens the one form with its kind chosen (the click handler notes the list the reader was on) */
const addB = (k, t, cl = '') => `<a class="b s${cl}" href="#suggest" data-add="${k}">${t}</a>`;
/* the drawing next to a company: its robot, or the kind of product it makes */
const pic = c => { const r = (robOf.get(c.id) || [])[0]; if (r) return r.pic; const p = (c.p || '') + ' ' + (c.d || ''), h = (...a) => (a.find(x => x[0].test(p)) || a[a.length - 1])[1]; return ({ 1: () => 'lcloud', 2: () => 'ccompute', 3: () => h([/lidar/i, 'clidar'], [/touch|tactile|skin/i, 'ctactile'], [/motion sensor|IMU|inertial/i, 'cimu'], [/encoder|position sensor/i, 'cencoder'], [/./, 'ccamera']), 4: () => h([/batter|cells/i, 'cbattery'], [/gripper|suction/i, 'cgripper'], [/hand/i, 'chand'], [/gear|reducer/i, 'charmonic'], [/./, 'cactuator']), 5: () => 'ldata', 6: () => 'lsim', 7: () => h([/robot arms?\b/i, 'tcobot'], [/./, 'lmodel']), 8: () => 'lfleet', 9: () => 'thumanoid', 10: () => h([/weld/i, 'tweldarm'], [/cook|kitchen|food/i, 'tcooker'], [/pallet/i, 'tpalletizer'], [/unload/i, 'tunloader'], [/./, 'tcobot']), 11: () => h([/forklift|pallet/i, 'tforklift'], [/drone/i, 'tquad'], [/shelf|shelves|grid|storage/i, 'tgridbot'], [/./, 'tamr']), 12: () => h([/drone|flying|aircraft/i, 'tquad'], [/excavat|earth|construction/i, 'tdigger'], [/tractor|farm|crop|weed|spray|field|orchard/i, 'tagdrone'], [/mow/i, 'tmower'], [/truck|taxi|driv|car\b|vehicle/i, 'ttaxi'], [/legged|quadruped|dog/i, 'tquadruped'], [/clean/i, 'tsweeper'], [/deliver/i, 'tcarrier'], [/./, 'trover']), 13: () => 'trobocell' }[c.l] || (() => 'tcobot'))(); };
const pimg = p => { const t = p.n + ' ' + (p.w || ''), h = (...a) => (a.find(x => x[0].test(t)) || a[a.length - 1])[1]; return ({ Sensors: () => h([/lidar|laser|mid-360|OS0/i, 'clidar'], [/encoder|AksIM|MA600|AS5047|TAD2141/i, 'cencoder'], [/tactile|touch|force|torque|gel|skin|papill/i, 'ctactile'], [/IMU|inertial|motion|gyro|MTi|BNO|BMI|ADIS|VN-100|HI14/i, 'cimu'], [/./, 'ccamera']), 'Motors and joints': () => h([/gear|reducer|harmonic|cycloid/i, 'charmonic'], [/screw/i, 'cscrew'], [/./, 'cactuator']), Batteries: () => 'cbattery', 'Hands and grippers': () => h([/suction|vacuum/i, 'cvacuum'], [/hand|finger/i, 'chand'], [/./, 'cgripper']), Software: () => h([/model/i, 'lmodel'], [/./, 'lfleet']), 'Training data': () => 'ldata', Arms: () => 'tcobot', 'Mobile bases and humanoids': () => h([/humanoid|G1|H1|H2/i, 'thumanoid'], [/dog|four-legged|quadruped/i, 'tquadruped'], [/./, 'tamr']), Simulation: () => 'lsim', Manufacturing: () => 'tgantry', 'Fleet and connectivity': () => 'lfleet', Computers: () => 'ccompute', 'Cloud and GPUs': () => 'lcloud', Safety: () => 'tguard' }[p.c] || (() => 'ccompute'))(); };
const img = (p, w) => `<img src="img/t/${esc(p)}.webp" alt="" width="${w}" height="${w}" loading="lazy">`;

function index() {
  /* a robot that works in two places has two records, the second one marked `same`: it keeps its own address, but lists, cards, counts and search show the robot once */
  RB = D.robots.filter(r => !r.same);
  D.cos.forEach(c => { c._k = 'co'; byId.set(c.id, c); }); D.corps.forEach(c => { c._k = 'corp'; byId.set(c.id, c); }); D.invs.forEach(c => { c._k = 'inv'; byId.set(c.id, c); }); D.robots.forEach(c => { c._k = 'rob'; byId.set(c.id, c); });
  for (const d of D.deps) { push(depBy, d.c, d); d.to.forEach(t => push(depTo, t[1], d)); }
  for (const s of D.sup) { push(supOf, s.m, s); push(supBy, s.b, s); }
  for (const d of D.deals) { push(dealBy, d.i, d); push(dealOf, d.c, d); }
  for (const a of dealBy.values()) a.sort((x, y) => (y.d || '').localeCompare(x.d || '')); for (const h of D.hires) push(hireOf, h.c, h); for (const r of RB) push(robOf, r.m, r); for (const p of D.parts) push(partOf, p.m, p); for (const n of D.news) n.co.forEach(c => push(newsOf, c, n)); for (const m of D.ma) { push(maB, m.b, m); push(maT, m.t, m); }
  for (const x of D.cx || []) if (!cxBy.has(x.h)) cxBy.set(x.h, x); for (const h of D.hands || []) { push(handOf, h.m, h); handN.set(h.n, h); }
  /* a deal that is not closed is an agreement, not a purchase */
  const open = D.ma.filter(m => m.s === 'announced');
  for (const n of D.news) if (n.k === 'acquisition' && open.some(m => n.t.includes(m.tn) || m.t && n.co.includes(m.t))) { n.t = n.t.replace(/ buys /, ' agrees to buy '); if (!/not closed|agree/i.test(n.w || '')) n.w = 'Announced, not closed. ' + (n.w || ''); }
  /* one feed out of everything that has a date */
  const seen = new Set(D.news.map(n => n.k + (n.co[0] || n.t) + n.d.slice(0, 7)));
  feed = D.news.map(n => ({ ...n }));
  const add = (k, c, d, t, w, u, usd) => { if (!d || !ago(d, 12) || seen.has(k + c + d.slice(0, 7))) return; feed.push({ k, co: [c], d, t, w, u, usd, l: (byId.get(c) || {}).l }); };
  for (const r of D.rounds) add('round', r.c, r.d, `${byId.get(r.c).n}: ${/^(Funding round|Round)/.test(r.n) ? 'new round' : r.n}${r.usd ? ', ' + usd(r.usd) : ''}`, r.by ? `Investors named: ${r.by}.` : '', r.u, r.usd);
  for (const d of D.deps) if (!d.own && ['pilot', 'deployment', 'contract'].includes(d.k)) add(d.k, d.c, d.d, `${byId.get(d.c).n} and ${d.b}`, d.w, d.u);
  for (const h of D.hires) add('hire', h.c, h.d, `${byId.get(h.c).n}: ${h.p}, ${h.t}`, h.f ? `Before: ${h.f}.` : '', h.u);
  for (const m of D.ma) if (ago(m.d, 12)) { const c = m.t || m.b; if (!D.news.some(n => n.k === 'acquisition' && (n.co.includes(m.t) && m.t || n.t.includes(m.tn)))) feed.push({ k: 'acquisition', co: [m.t, m.b].filter(x => byId.has(x)), d: m.d, t: `${m.bn} ${m.s === 'announced' ? 'agrees to buy' : 'buys'} ${m.tn}`, w: (m.s === 'announced' ? 'Announced, not closed. ' : m.s === 'reported' ? 'Press report. ' : '') + (m.w || ''), u: m.u, usd: m.usd, l: m.l }); }
  feed.sort((a, b) => b.d.localeCompare(a.d));
}

/* open code, models and data cost nothing; a price in euros is sorted by its number */
const isFree = p => p.usd == null && p.tier === 'open' && ['Software', 'Simulation', 'Training data'].includes(p.c), pv = p => p.usd ?? p.eur ?? (isFree(p) ? 0 : null);
/* the owner is named wherever a round would stand */
/* the price of a purchase: in dollars, in the words of the source, or none */
const maP = m => m.usd ? usd(m.usd) : m.px || 'Price not published';
const own = c => c.st === 'owned' ? (c.ow ? 'Owned by ' + c.ow : /family/i.test((c.rd || {}).n || '') ? 'Family-owned' : ST.owned) : c.nf ? ST.nf : c.st === 'other' ? 'Not applicable' : ST[c.st];
/* ---------- lists ---------- */
const reg = c => c.rg === 'US' ? ['US', ...(c.bay || /San Francisco|Palo Alto|Mountain View|San Jose|Fremont|Oakland|Berkeley|Redwood|San Mateo|Sunnyvale|Menlo Park|Santa Clara|Hayward|Emeryville|South San|Foster City|Burlingame|Los Altos/.test(c.hq || '') ? ['Bay'] : [])] : [c.rg];
const RG = { US: 'United States', Bay: 'San Francisco Bay Area', Europe: 'Europe', Asia: 'Asia', Canada: 'Canada', Other: 'Other', Remote: 'Remote', Online: 'Online' };
const names = (a, n = 2) => { const u = [...new Map(a.map(x => [x.id || x.n, x])).values()]; return u.slice(0, n).map(x => x.id ? ln(x.id, x.n) : esc(x.n)).join(', ') + (u.length > n ? ` and ${u.length - n} more` : ''); };
const band = e => e.free ? 'free' : e.min == null ? 'np' : e.min === 0 ? 'free' : e.min < 300 ? 'low' : e.min < 1000 ? 'mid' : 'high';
const LS = c => (c && (c.ls || [c.l])) || [], coF = (f, n) => [...new Set(n.co.flatMap(i => f(byId.get(i) || {}) || []))];
const months = d => d ? { 6: ago(d, 6), 12: ago(d, 12), 18: !ago(d, 18) } : {}, on = o => Object.keys(o).filter(k => o[k]);
/* a filter: key, name, options, values of a row, 1 = several values can be chosen */
const F_L = g => ['l', 'Product type', LY, g, 1], F_ST = g => ['st', 'Funding stage', ST, g, 1], F_IND = g => ['ind', 'Industry', IND, g], F_UN = g => ['un', 'Department', UN, g];
const rec = c => (depTo.get(c.id) || []).filter(d => (!S.f.l || LS(byId.get(d.c)).some(l => S.f.l.includes(String(l)))) && (!S.f.un || S.f.un.includes(d.un)));
const best = c => { const a = S.f.l || S.f.un ? rec(c) : depTo.get(c.id) || []; return real(a)[0] || a[0]; };
const L = {
  companies: {
    h: 'Companies', d: 'Robot makers, their suppliers and the software around them. Choose a department to see what it could put to work.', one: 'company', many: 'companies', cls: 'c-co', add: ['company', 'Add your company'], cols: ['Company', 'Department', 'Customers and pilots', 'Last round', 'Head office', ''], hc: [1, 4],
    rows: () => D.cos.filter(c => c.full || c.p === 'Robot maker' || c.p === 'Robot hands' || c.cat), un: 1, pr: ['ind', 'ta', 'mk', 'st'], ph: 'Name, task, robot or customer',
    f: [F_UN(c => c.un), ['ind', 'Industry', { ...IND, robotics: 'Sells to robot makers' }, c => c.ind], ['mk', 'Kind', { robot: 'Makes robots', supply: 'Parts, software or services' }, c => [LS(c).some(l => l > 8 && l < 13) ? 'robot' : 'supply']], ['ta', 'Task', TA, c => c.ta], F_L(LS), F_ST(c => [c.nf ? 'nf' : c.st]), ['rg', 'Head office', RG, reg], ['pf', 'Proof', { 1: 'Any named pilot or customer', work: 'Deployed or contract signed', trial: 'Pilots only', 3: 'Three customers or more' }, c => { const n = custN(c.id), w = buyers(c.id).some(d => d.k !== 'pilot' && !d.nn); return on({ 1: n, work: w, trial: n && !w, 3: n > 2 }); }], ['rd', 'Last round', { 6: 'In the last 6 months', 12: 'In the last 12 months', 18: 'More than 18 months ago' }, c => on(months(c.rd && c.rd.d))], ['j', 'Hiring', { 1: 'Has open jobs' }, c => [c.j && '1']]],
    s: { proof: ['Most customers', (a, b) => custN(b.id) - custN(a.id) || (b.full || 0) - (a.full || 0)], round: ['Newest round', (a, b) => ((b.rd || {}).d || '').localeCompare((a.rd || {}).d || '')], size: ['Largest round', (a, b) => ((b.rd || {}).usd || 0) - ((a.rd || {}).usd || 0)], name: ['Name', (a, b) => a.n.localeCompare(b.n)] },
    q: c => [c.n, c.p, c.d, c.fx, c.hq, c.uq, c.un.map(u => UN[u]), LS(c).map(l => LY[l]), (c.ta || []).map(t => TA[t]), (c.ind || []).map(t => IND[t]), (c.te || []).join(' '), (robOf.get(c.id) || []).map(r => r.n), cust(c.id).map(x => x.n)].flat().join(' '),
    r: c => `<div class="wi"><span class="pc">${img(pic(c), 64)}</span><div><a class="nm t" href="${href(c.id)}">${esc(c.n)}</a><small>${esc(c.d || c.p)}</small></div></div><div class="h" data-l="Department"><span>${esc(UN[c.un[0]])}</span></div><div data-l="Customers and pilots">${custN(c.id) ? `<b>${custN(c.id)}</b> <small>${custT(c.id)}</small>` : `<small>${custT(c.id) || 'None found yet'}</small>`}</div><div data-l="Last round">${c.rd && c.rd.d && c.st !== 'owned' ? `<b>${rAmt(c)}</b> <small>${esc(rName(c))}, ${fd(c.rd.d)}</small>` : `<small>${esc(own(c))}</small>`}</div><div class="h" data-l="Head office"><small>${esc(c.hq || 'Not found yet')}</small></div><label class="ck"><input type="checkbox" data-cmp="${c.id}"${compare.includes(c.id) ? ' checked' : ''}>Compare</label>` },
  corporates: {
    ph: 'Name or robot company', h: 'Corporations that use robots', d: 'Who already tests or runs robots, what they look for, and which role to ask for.', one: 'corporation', many: 'corporations', cls: 'c-corp', cols: ['Corporation', 'What it does with robots', 'Works with', 'How to approach'],
    rows: () => D.corps.filter(c => c.ind !== 'robotics' || (S.f.ind || []).includes('robotics') || S.q), f: [F_IND(c => [c.ind || (depTo.get(c.id) || [{}])[0].ind]), F_UN(c => [...new Set([...(c.int || []).map(i => i.un), ...(depTo.get(c.id) || []).map(d => d.un)])]), F_L(c => [...new Set((depTo.get(c.id) || []).flatMap(d => LS(byId.get(d.c))))]), ['w', 'How to approach', { pr: 'Has a startup program', vc: 'Has a venture arm', ro: 'Confirmed role to ask for' }, c => [c.pr && 'pr', c.vc && 'vc', (c.roles || []).length && 'ro']]],
    s: { most: ['Most robot companies', (a, b) => (b.full || 0) - (a.full || 0) || co2(b).length - co2(a).length], name: ['Name', (a, b) => a.n.localeCompare(b.n)] },
    q: c => [c.n, c.brief, IND[c.ind], (c.int || []).map(i => i.t), (depTo.get(c.id) || []).map(d => byId.get(d.c).n + ' ' + d.w)].flat().join(' '),
    r: c => { const f = S.f.l || S.f.un, d = best(c), a = f ? [...new Map(rec(c).map(x => [x.c, { id: x.c, n: byId.get(x.c).n }])).values()] : co2(c), ro = startRole(c); return `<div><a class="nm t" href="${href(c.id)}">${esc(c.n)}</a><small>${esc([IND[c.ind], c.hq].filter(Boolean).join(', '))}</small></div><div><p class="sm">${(f || !c.brief) && d ? `${ln(d.c)}: ${esc(d.w)} <span class="nw">${KD[kd(d)]}${d.d ? ', ' + fd(d.d) : ''}</span>` : esc(c.brief || '')}</p></div><div data-l="Works with">${a.length ? `<b>${pl(a.length, 'company', 'companies')}</b> <small>${names(a, 3)}</small>` : '<small>No pilots found yet</small>'}</div><div class="sm">${[c.pr && 'Startup program', c.vc && 'Venture arm', ro && `Ask for: ${esc(ro.t)}${ro.ok ? '' : ' (typical title)'}`].filter(Boolean).join('<br>')}</div>`; } },
  deployments: {
    ph: 'Company, customer or task', h: 'Pilots, deployments and partnerships', d: 'Which robot works at which company and at what stage. The date is the newest public record, not the start.', one: 'record', many: 'records', cls: 'c-dep', add: ['contract', 'Add a contract'], top: () => topDeals(), cols: ['Supplier', 'Customer', 'What it does there', 'Status', 'Record'],
    rows: () => D.deps, f: [F_IND(d => [d.ind]), F_UN(d => [d.un]), ['ta', 'Task', TA, d => d.ta], ['k', 'Status', KD, d => [kd(d)], 1], F_L(d => LS(byId.get(d.c))), ['y', 'Year', { 2026: '2026', 2025: '2025', 2024: '2024', old: 'Before 2024' }, d => [d.d ? (+d.d.slice(0, 4) < 2024 ? 'old' : d.d.slice(0, 4)) : null]]],
    s: { date: ['Newest', (a, b) => (b.d || '').localeCompare(a.d || '') || KO.indexOf(kd(a)) - KO.indexOf(kd(b))], cust: ['Customer', (a, b) => a.b.localeCompare(b.b)] },
    q: d => [byId.get(d.c).n, d.b, d.w, d.r, d.pl, IND[d.ind], UN[d.un], (d.ta || []).map(t => TA[t])].flat().join(' '),
    r: d => `<div>${ln(d.c, null, 'nm t')}<small>${d.r ? rob3(d) : esc(byId.get(d.c).p)}</small></div><div><b>${who(d)}</b><small>${esc(d.pl || '')}</small></div><div><p>${esc(d.w)}</p>${d.n || d.note ? `<small>${esc([d.n, d.note].filter(Boolean).join('. '))}</small>` : ''}</div><div>${stt(kd(d))}</div><div class="sm">${fd(d.d)}<br>${src(d.u)}</div>` },
  parts: {
    ph: 'Part, maker or robot', h: 'Parts and prices', d: 'What robot makers buy, what it costs, where to order it and who else buys from the same maker.', one: 'item', many: 'items', cls: 'c-part', cols: ['Part', 'Price', 'Made by', 'Also buy from this maker', 'Order'],
    rows: () => D.parts, f: [['c', 'Category', null, p => [p.c]], ['p', 'Price', { a: 'Free or under $100', b: '$100 to $1,000', c: '$1,000 to $10,000', d: '$10,000 to $50,000', e: 'Over $50,000', q: 'No public price' }, p => { const u = pv(p); return [u == null ? 'q' : u < 100 ? 'a' : u < 1000 ? 'b' : u < 1e4 ? 'c' : u < 5e4 ? 'd' : 'e']; }, 1], ['mx', 'Highest price', { 100: 'Up to $100', 500: 'Up to $500', 1000: 'Up to $1,000', 5000: 'Up to $5,000', 10000: 'Up to $10,000', 50000: 'Up to $50,000' }, p => { const u = pv(p); return u == null ? [] : [100, 500, 1000, 5000, 10000, 50000].filter(k => u <= k).map(String); }], ['ub', 'Proof', { 1: 'Its maker has named buyers' }, p => [partUse(p).length && '1']], ['o', 'Design', { open: 'Open source', nc: 'Open, not for commercial use' }, p => [['open', 'nc'].includes(p.tier) && p.tier]]],
    s: { use: ['Most used', (a, b) => partUse(b).length - partUse(a).length || (pv(a) ?? 1e12) - (pv(b) ?? 1e12)], low: ['Lowest price', (a, b) => (pv(a) ?? 1e12) - (pv(b) ?? 1e12)], high: ['Highest price', (a, b) => (pv(b) ?? -1) - (pv(a) ?? -1)] },
    q: p => [p.n, p.mn, p.w, p.c, p.s, p.note, partUse(p).map(x => x.n)].flat().join(' '),
    r: p => `<div class="wi"><span class="pc">${img(pimg(p), 64)}</span><div><b class="nm">${esc(p.n)}</b><small>${esc(p.w)}</small>${partTo(p)}</div></div><div>${p.eur ? `<b class="big">€${p.eur.toFixed(2)}</b>` : p.usd != null || isFree(p) ? `<b class="big">${p.usd ? price(p.usd) : 'Free'}</b><small>${p.usd && p.unit && p.unit !== 'each' ? esc(p.unit) : ''}</small>` : '<b>No public price</b>'}${p.tier === 'open' ? '<small>Open source</small>' : p.tier === 'nc' ? '<small>Open design, not for commercial use</small>' : ''}${p.note ? `<small>${esc(p.note)}</small>` : ''}${(p.al || []).map(a => `<small>Another seller: ${ext(a.u, price(a.usd))}</small>`).join('')}</div><div data-l="Made by">${p.m ? ln(p.m, p.mn) : esc(p.mn)}</div><div data-l="Also buy from this maker">${partUse(p).length ? `<span>${names(partUse(p), 3)}</span>` : p.usedBy ? `<small>${esc(p.usedBy)}</small>` : '<small>No named buyer yet</small>'}</div><div class="sm">${p.buy ? ext(p.buy, isFree(p) || p.usd === 0 ? 'Open the page' : p.usd != null || p.eur ? 'Order page' : 'Ask for a price', 't x', ` data-ev="part_order_click" data-n="${esc(p.n)}"`) : ''}${p.src && p.src !== p.buy ? '<br>' + src(p.src, 'Price source') : ''}</div>` },
  stack: {
    ph: 'Robot maker, supplier or part', h: 'Who uses which parts', d: 'Which supplier each robot maker uses, and the page that says so. “Press report” means neither side has confirmed it.', one: 'supplier link', many: 'supplier links', cls: 'c-sup', cols: () => [S.s === 'by' ? 'Robot maker' : 'Supplier', 'Part', 'Details', 'Proof', 'Source'],
    rows: () => D.sup, f: [['c', 'Part type', null, x => [x.c], 1], F_L(x => LS(byId.get(x.m))), ['p', 'Proof', { confirmed: 'Confirmed', reported: 'Press report' }, x => [x.s]], ['rg', 'Supplier based in', RG, x => x.b ? reg(byId.get(x.b)) : []]],
    s: { maker: ['By robot maker', (a, b) => (supOf.get(b.m) || []).length - (supOf.get(a.m) || []).length || a.m.localeCompare(b.m) || a.c.localeCompare(b.c)], by: ['By supplier', (a, b) => supN(b) - supN(a) || a.bn.localeCompare(b.bn) || a.m.localeCompare(b.m)] },
    grp: x => S.s === 'by' ? (x.b ? ln(x.b, x.bn) : esc(x.bn)) : ln(x.m), q: x => [byId.get(x.m).n, x.bn, x.p, x.c, x.r].join(' '),
    r: x => `<div>${S.s === 'by' ? ln(x.m, null, 'nm t') : x.b ? ln(x.b, x.bn, 'nm t') : `<b class="nm">${esc(x.bn)}</b>`}</div><div>${esc(x.c)}</div><div><p>${x.p === x.c ? (x.r ? `For ${esc(x.r)}` : '') : `${esc(x.p)}${x.r ? ` <span class="sm">for ${esc(x.r)}</span>` : ''}`}</p>${x.w ? `<small>${esc(x.w)}</small>` : ''}</div><div class="sm">${x.s === 'reported' ? 'Press report' : 'Confirmed'}</div><div class="sm">${x.d ? fd(x.d) + '<br>' : ''}${src(x.u)}</div>` },
  investors: {
    ph: 'Fund or company', h: 'Investors', d: 'Who funds robotics, at which stage, and which robotics companies they have backed.', one: 'investor', many: 'investors', cls: 'c-inv', cols: ['Investor', 'Stage and focus', 'Robotics deals', 'Contact'],
    rows: () => D.invs.filter(v => (dealBy.get(v.id) || []).length), f: [F_L(v => [...new Set([...(v.ls || []), ...(dealBy.get(v.id) || []).flatMap(d => d.c ? LS(byId.get(d.c)) : [d.l])])]), ['s', 'Funding stage', STG, v => v.stage || [...new Set((dealBy.get(v.id) || []).map(dst))], 1], ['t', 'Type', { ...IT, nr: 'Not recorded yet' }, v => [v.type || 'nr']], ['rg', 'Based in', { ...RG, nr: 'Not recorded yet' }, v => v.hq ? reg(v) : ['nr']], ['a', 'Active', { 1: 'Robotics deal in the last 12 months' }, v => [(dealBy.get(v.id) || []).some(d => ago(d.d, 12)) && '1']]],
    s: { most: ['Most robotics deals', (a, b) => (S.f.l || S.f.s ? fit(b).length - fit(a).length : 0) || (dealBy.get(b.id) || []).length - (dealBy.get(a.id) || []).length || (b.full || 0) - (a.full || 0)], new: ['Newest deal', (a, b) => ((dealBy.get(b.id) || [{}])[0].d || '').localeCompare((dealBy.get(a.id) || [{}])[0].d || '')], name: ['Name', (a, b) => a.n.localeCompare(b.n)] },
    q: v => [v.n, v.angle, v.hq, (dealBy.get(v.id) || []).map(d => d.cn)].flat().join(' '),
    r: v => { const d = dealBy.get(v.id) || [], m = S.f.l || S.f.s ? fit(v) : d; return `<div><a class="nm t" href="${href(v.id)}">${esc(v.n)}</a><small>${esc([IT[v.type], v.hq].filter(Boolean).join(', '))}</small></div><div class="sm">${esc((v.stage || []).map(s => STG[s]).join(', ') || [...new Set(d.map(x => x.rn).filter(Boolean))].slice(0, 2).join(', '))}${v.angle ? `<br>${esc(v.angle)}` : ''}</div><div data-l="Robotics deals">${S.f.l || S.f.s ? (m.length ? `<b>${m.length < d.length ? `${m.length} of ${pl(d.length, 'deal')} fit your choice` : pl(d.length, 'deal')}</b> ${m.slice(0, 3).map(x => `<small>${x.c ? ln(x.c, x.cn) : esc(x.cn)}: ${esc([x.rn, x.d && fd(x.d)].filter(Boolean).join(', '))}</small>`).join(' ')}` : `<b>No deal of this kind found</b> <small>Other robotics deals: ${names(d.map(x => ({ id: x.c, n: x.cn })), 2)}</small>`) : `<b>${pl(d.length, 'deal')}</b> <small>${names(d.map(x => ({ id: x.c, n: x.cn })), 4)}</small>`}</div><div class="sm">${v.apply ? ext(v.apply, lk(v.apply)) : 'No contact page found'}</div>`; } },
  rounds: {
    ph: 'Company or investor', h: 'Funding rounds', d: 'The latest public rounds, newest first.', one: 'round', many: 'rounds', cls: 'c-rnd', cols: ['Date', 'Company', 'Round', 'Investors named', ''],
    rows: () => D.rounds, f: [F_L(r => LS(byId.get(r.c))), F_IND(r => byId.get(r.c).ind), F_ST(r => [byId.get(r.c).st]), ['z', 'Size', { a: 'Under $10M', b: '$10M to $50M', c: '$50M to $200M', d: 'Over $200M' }, r => [r.usd == null ? null : r.usd < 10 ? 'a' : r.usd < 50 ? 'b' : r.usd < 200 ? 'c' : 'd'], 1], ['rg', 'Head office', RG, r => reg(byId.get(r.c))]],
    s: { date: ['Newest', (a, b) => (b.d || '').localeCompare(a.d || '')], size: ['Largest', (a, b) => (b.usd || 0) - (a.usd || 0)] }, q: r => [byId.get(r.c).n, byId.get(r.c).d, r.by, r.n].join(' '),
    r: r => `<div class="sm">${fd(r.d)}</div><div>${ln(r.c, null, 'nm t')}<small>${esc(byId.get(r.c).d)}</small></div><div>${r.usd ? `<b class="big">${usd(r.usd)}</b>` : '<b>Amount not published</b>'}<small>${esc(r.n)}</small></div><div data-l="Investors named">${invL(r)}</div><div class="sm">${src(r.u)}</div>` },
  acquisitions: {
    ph: 'Buyer or company', h: 'Acquisitions', d: 'Who buys robotics companies and the reason they give.', one: 'deal', many: 'deals', cls: 'c-ma', cols: ['Date', 'Buyer', 'Company bought', 'Reason given', 'Price'],
    rows: () => D.ma, f: [F_L(m => m.ls || [m.l]), ['bt', 'Buyer', { corporation: 'Corporation', 'robotics company': 'Robotics company', 'AI or software company': 'AI or software company', 'chip company': 'Chip company', 'private equity': 'Private equity', other: 'Other' }, m => [m.bt]], ['y', 'Year', { 2026: '2026', 2025: '2025', 2024: '2024' }, m => [m.d.slice(0, 4)]], ['s', 'Status', { closed: 'Closed', announced: 'Announced, not closed', reported: 'Press report', license: 'Team hired, technology licensed' }, m => [m.s]], ['p', 'Price', { 1: 'Price is public' }, m => [(m.usd || m.px) && '1']]],
    s: { date: ['Newest', (a, b) => b.d.localeCompare(a.d)], size: ['Largest', (a, b) => (b.usd || 0) - (a.usd || 0)] }, q: m => [m.bn, m.tn, m.a, m.w, (m.ls || []).map(l => LY[l])].flat().join(' '),
    r: m => `<div class="sm">${fd(m.d)}</div><div data-l="Buyer">${m.b ? ln(m.b, m.bn, 'nm t') : `<b class="nm">${esc(m.bn)}</b>`} <small>${esc(m.bt ? m.bt[0].toUpperCase() + m.bt.slice(1) : '')}</small></div><div data-l="Bought">${m.t ? ln(m.t, m.tn, 'nm t') : `<b class="nm">${esc(m.tn)}</b>`} <small>${esc(m.a)}</small></div><div><p class="sm">${esc(m.w)}</p>${m.note || m.s !== 'closed' ? `<small>${esc([m.s === 'announced' ? 'Announced, not closed' : m.s === 'reported' ? 'Press report' : m.s === 'license' ? 'Team hired, technology licensed' : '', m.note].filter(Boolean).join('. '))}</small>` : ''}</div><div>${m.usd || m.px ? `<b class="${m.usd ? 'big' : ''}">${esc(maP(m))}</b>` : '<small>Price not published</small>'}<small>${src(m.u)}</small></div>` },
  events: {
    ph: 'Event, city or topic', h: 'Events', d: 'Trade shows, summits, science conferences and investor days. Filter by topic, by who it is for and by price.', one: 'event', many: 'events', cls: 'c-ev', cols: ['Date', 'Event', 'Place', 'Ticket', ''], hc: [2], pr: ['t', 'f', 'p', 'ap', 'rg'], act: '<a class="b s" href="#submit-event">Submit an event</a>',
    grp: x => S.s && S.s !== 'date' ? '' : x.s ? MONL[+x.s.slice(5, 7) - 1] + ' ' + x.s.slice(0, 4) : 'Date not announced yet',
    rows: () => D.evs, f: [['t', 'Topic', TP, e => e.top, 1], ['f', 'Who it is for', FOR, e => e.f], ['p', 'Price', { free: 'Free entry', low: 'Under $300', mid: '$300 to $1,000', high: 'Over $1,000', np: 'No price yet' }, e => [band(e)], 1], ['y', 'Type', { 'trade show': 'Trade show', summit: 'Summit', science: 'Science conference', investor: 'Investor event', startup: 'Startup event', hackathon: 'Hackathon', 'meetup series': 'Meetup series' }, e => [e.type]], ['rg', 'Region', RG, e => [e.rg]], ['m', 'Format', { 'in person': 'In person', online: 'Online', hybrid: 'In person and online' }, e => [e.mode]], ['ap', 'For startups', { 1: 'Startups can apply' }, e => [e.ap && '1']]],
    s: { date: ['Soonest', (a, b) => (a.s || '9').localeCompare(b.s || '9')], price: ['Cheapest', (a, b) => (a.free ? 0 : a.min ?? 1e9) - (b.free ? 0 : b.min ?? 1e9)], dl: ['Startup deadline', (a, b) => (a.dl || '9').localeCompare(b.dl || '9') || (b.ap ? 1 : 0) - (a.ap ? 1 : 0) || (a.s || '9').localeCompare(b.s || '9')] }, q: e => [e.n, e.org, e.city, e.cc, e.w, e.top.map(t => TP[t])].flat().join(' '),
    r: e => `<div><b class="big">${edate(e)}</b></div><div>${ext(e.url, esc(e.n), 'nm t x', ` data-ev="event_open" data-n="${esc(e.n)}"`)}${e.hl ? ' <span class="hlt">Our pick</span>' : ''}<small>${esc(e.w)}</small><small>For ${esc(e.f.map(f => FOR[f].toLowerCase()).join(', '))}${e.size ? '. ' + esc(e.size) : ''}</small>${e.note ? `<small>${esc(e.note)}</small>` : ''}</div><div class="h"><small>${esc([e.city, e.cc].filter(Boolean).join(', ') || (e.mode === 'online' ? 'Online' : 'Place not announced'))}</small></div><div data-l="Ticket"><b>${eprice(e)}</b> ${e.pn ? `<small>${esc(e.pn)}</small>` : ''}</div><div class="sm">${e.dl ? `<b>Startups: apply by ${fd(e.dl)}</b><br>` : ''}${e.ap ? ext(e.ap, 'Apply as a startup', 't x', ` data-ev="event_startup_apply" data-n="${esc(e.n)}"`) + '<br>' : ''}${src(e.src, 'Date source')}</div>` },
  jobs: {
    ph: 'Role, company or city', h: 'Jobs in robotics', d: 'Open roles from the companies’ own job boards. The button opens the application on the company’s page.', one: 'open job', many: 'open jobs', cls: 'c-job', cols: ['Role', 'Company', 'Place', 'Posted', ''], load: 1,
    rows: () => J || [], f: [['f', 'Type of work', null, j => [j.f], 1], ['rg', 'Place', RG, j => [j.rg, j.r && 'Remote']], F_L(j => LS(byId.get(j.c))), F_ST(j => [byId.get(j.c).st]), ['d', 'Posted', { 7: 'In the last 7 days', 30: 'In the last 30 days' }, j => { const n = j.d ? (Date.parse(D.date) - Date.parse(j.d)) / 864e5 : 999; return [n <= 7 && '7', n <= 30 && '30']; }]],
    s: { date: ['Newest', (a, b) => (b.d || '').localeCompare(a.d || '')], co: ['Company', (a, b) => byId.get(a.c).n.localeCompare(byId.get(b.c).n)] }, q: j => [j.t, byId.get(j.c).n, j.l, j.f].join(' '),
    r: j => `<div><b class="nm">${esc(j.t)}</b><small>${esc(j.f)}</small></div><div>${ln(j.c)}<small>${esc(LY[byId.get(j.c).l])}</small></div><div class="sm">${esc(j.l || 'Not stated')}${j.r && !/remote/i.test(j.l || '') ? '. Remote possible' : ''}</div><div class="sm">${j.d ? fd(j.d) : 'No date'}</div><div>${ext(jobU(j.u), 'Apply', 'b s x', ` data-ev="job_apply_click" data-n="${esc(j.t)}" data-c="${j.c}"`)}</div>` },
  news: {
    ph: 'Company or word', h: 'News', d: 'Rounds, pilots, contracts, acquisitions and key hires of the last 12 months in one list.', one: 'news item', many: 'news items', cls: 'c-news', add: ['news', 'Send us your news'],
    /* while nothing is chosen the three top items of the week stand first (fill() puts them there), under a heading of their own */
    grp: n => picks().length ? '' : n.top ? 'Top stories' : 'Everything, newest first', cols: ['Date', 'Type', 'What happened', ''], pr: ['k', 'un', 'l', 'st', 't'],
    rows: () => feed, f: [['k', 'Type', NK, n => [n.k], 1], F_UN(n => coF(c => c.un, n)), F_L(n => n.co.length ? coF(LS, n) : [n.l]), F_ST(n => coF(c => c.st && [c.st], n)), ['t', 'Period', { 1: 'Last month', 3: 'Last 3 months', 6: 'Last 6 months' }, n => [ago(n.d, 1) && '1', ago(n.d, 3) && '3', ago(n.d, 6) && '6']], F_IND(n => coF(c => c.ind && [c.ind].flat(), n)), ['ta', 'Task', TA, n => coF(c => c.ta, n)], ['rg', 'Head office', RG, n => coF(c => c.hq !== undefined && reg(c), n)], ['pf', 'Proof', { 1: 'Company has a named customer' }, n => [n.co.some(i => kind(i) === 'co' && custN(i)) && '1']]],
    s: { date: ['Newest', (a, b) => b.d.localeCompare(a.d)] }, q: n => [n.t, n.w, n.co.map(c => (byId.get(c) || {}).n)].flat().join(' '),
    r: n => `<div class="sm">${fd(n.d)}</div><div><b>${NK[n.k]}</b>${n.top ? '<small class="tp">Top story</small>' : ''}</div><div><p class="nm">${newsT(n)}</p>${n.w ? `<small>${esc(n.w)}</small>` : ''}${n.y ? `<small class="wy"><b>Why it matters.</b> ${esc(n.y)}</small>` : ''}${n.k === 'round' && !n.co.length ? '<small>This company has no page in the atlas yet.</small>' : ''}</div><div class="sm">${src(n.u)}</div>` },
};
/* the stage of one deal, and the deals of an investor that fit the chosen product type and stage together */
const dst = d => { const s = slug(d.rn || ''); return /pre-seed/.test(s) ? 'pre-seed' : /seed|accelerator/.test(s) ? 'seed' : /series-a|pre-a/.test(s) ? 'A' : /series-b/.test(s) ? 'B' : /series|growth|pre-ipo/.test(s) ? 'growth' : null; };
const fit = v => (dealBy.get(v.id) || []).filter(x => (!S.f.l || (x.c ? LS(byId.get(x.c)) : [x.l]).some(l => S.f.l.includes(String(l)))) && (!S.f.s || S.f.s.includes(dst(x))));
const supN = x => x.b ? (supBy.get(x.b) || []).length : 1;
/* a link is called by what it opens */
const lk = u => /apply|submit|pitch|application/i.test(u) ? 'Apply' : /contact|get-in-touch|connect/i.test(u) ? 'Contact page' : /team|people|partners/i.test(u) ? 'Team page' : 'Website';
const co2 = c => [...new Map(real(depTo.get(c.id) || []).map(d => [d.c, { id: d.c, n: byId.get(d.c).n }])).values()];
const partUse = p => { if (p._u) return p._u; const s = (supBy.get(p.m) || []).filter(s => CTM[p.c] ? CTM[p.c].includes(s.c) : true).map(s => ({ id: s.m, n: byId.get(s.m).n })); return p._u = [...new Map(s.map(x => [x.id, x])).values()]; };
const CTM = { 'Cloud and GPUs': ['Cloud and GPUs'], Computers: ['Computer'], Sensors: ['Camera', 'Lidar', 'Motion sensor', 'Touch sensor'], 'Motors and joints': ['Motor or joint'], 'Hands and grippers': ['Hand or gripper'], Batteries: ['Battery'], Arms: ['Arm or base'], 'Mobile bases and humanoids': ['Arm or base'], Simulation: ['Simulation'], 'Training data': ['Training data'], Safety: ['Safety'], 'Fleet and connectivity': ['Connectivity'], Manufacturing: ['Manufacturing'], Software: ['Software', 'AI model'] };
const invL = r => { const d = (dealOf.get(r.c) || []).filter(x => x.u === r.u); if (!r.by) return '<small>Not named</small>'; let s = esc(r.by); for (const x of d) { const n = esc(byId.get(x.i).n.split(' (')[0]); if (s.includes(n)) s = s.replace(n, `<a class="t" href="${href(x.i)}">${n}</a>`); } return s; };
const edate = e => { if (!e.s) return 'Date not set'; const [, m, d] = e.s.split('-').map(Number), [, M, x] = (e.e || e.s).split('-').map(Number); return e.s === e.e || !e.e ? `${d} ${MON[m - 1]}` : m === M ? `${d} to ${x} ${MON[m - 1]}` : `${d} ${MON[m - 1]} to ${x} ${MON[M - 1]}`; };
const eprice = e => e.free ? (e.max > 0 ? `Free entry, up to ${price(e.max)}` : 'Free entry') : e.min == null ? (e.nc ? 'See the event page' : 'Not published yet') : e.max && e.max !== e.min ? `${price(e.min)} to ${price(e.max)}` : `From ${price(e.min)}`;
const jobU = u => u + (u.includes('?') ? '&' : '?') + 'utm_source=raisable-atlas&utm_medium=jobs' + (/lever\.co/.test(u) ? '&lever-source=Raisable%20Atlas' : '');
const newsT = n => { let s = esc(n.t); for (const c of n.co) { const e = byId.get(c); if (e && s.includes(esc(e.n))) s = s.replace(esc(e.n), `<a class="t" href="${href(c)}">${esc(e.n)}</a>`); } return s; };

/* the pages of one menu item, from the table GROUPS of host.js. A list of the shell shows how many records it holds; a classic view has no count */
const cnt = { companies: () => L.companies.rows().length, corporates: () => D.corps.filter(c => c.ind !== 'robotics').length, deployments: () => D.deps.length, investors: () => L.investors.rows().length, rounds: () => D.rounds.length, acquisitions: () => D.ma.length, parts: () => D.parts.length, stack: () => D.sup.length };
/* the open tab is always in sight */
const tabIn = () => $$('.tb [aria-current]').forEach(on => { const n = on.parentNode; if (n.scrollWidth > n.clientWidth) n.scrollLeft = on.offsetLeft - n.offsetLeft - 16; });
/* v is a view (companies, startup-5-money). Under the title of a list the row is a nav; above a classic view it stands inside nav#st, so there it is a div */
const tabs = (v, tag = 'nav') => { const g = H.group(v); return g && g.tabs.length ? `<${tag} class="tb"${tag === 'nav' ? ' aria-label="Views"' : ''}>${g.tabs.map(([k, n]) => `<a href="#${k}"${k === g.on ? ' aria-current="page"' : ''}>${n}${cnt[k] ? `<small>${n0(cnt[k]())}</small>` : ''}</a>`).join('')}</${tag}>` : ''; };
/* the first sentence is enough on a phone */
const lead = t => { const i = t.indexOf('. '); return `<p class="ld">${i < 0 ? t : `${t.slice(0, i + 1)}<span class="x2"> ${t.slice(i + 2)}</span>`}</p>`; };

/* ---------- words people type ---------- */
const STOP = new Set('a an the and or of for in at to on by from with that which who what where whom is are do does can could i we my our your me find show list all any best top robot robots robotic robotics company companies startup startups firm firms maker makers make makes making made uses use used using'.split(' '));
const stem = w => { if (/\d/.test(w) || w.length < 4) return w; const x = w.replace(/(ings?|ions?|ers?|ed|ies|es|s|y|e)$/, ''); return x.length > 3 ? x : w.replace(/s$/, ''); };
const SYN = { trail: ['truck'], contain: ['truck'], lorr: ['truck'], dexter: ['hand'], gripp: ['hand'], hospit: ['health', 'clinic'], medic: ['health', 'hospit'], farm: ['agri'], agricultur: ['agri', 'farm'], warehous: ['logistic'], logistic: ['warehous'], actuat: ['motor', 'joint'], motor: ['actuat'], car: ['auto'], automot: ['car', 'auto'], factor: ['production', 'manufactur'], cobot: ['arm'], drone: ['fly'], militar: ['defens'], defenc: ['defens'], amr: ['mobile', 'wheel'], cook: ['kitchen', 'food'], kitchen: ['cook', 'food'], retail: ['store'], shop: ['store', 'retail'] };
const words = q => { const a = slug(q.replace(/\bm\s*&\s*a\b/gi, 'acquisitions')).split('-').filter(Boolean), b = a.filter(w => !STOP.has(w)); return (b.length ? b : a).map(w => { const x = stem(w); return [...new Set([w.length < 4 ? w : x, ...(Object.hasOwn(SYN, x) ? SYN[x] : Object.hasOwn(SYN, w) ? SYN[w] : [])])]; }); };
const inText = (t, ws) => ws.every(a => a.some(w => t.includes(' ' + w)) || (a[0].length > 4 && t.includes(a[0])));

/* state of a list: filters, words, order, how many rows */
let S = { v: '', f: {}, q: '', s: '', n: 30, o: 0 };
const hay = new WeakMap(), text = (c, x) => { let h = hay.get(x); if (!h) hay.set(x, h = ' ' + slug(c.q(x)).replace(/-/g, ' ')); return h; };
let QW = ['', []]; const qw = () => QW[0] === S.q ? QW[1] : (QW = [S.q, words(S.q)])[1];
const passes = (c, x, skip) => (!S.q || inText(text(c, x), qw())) && c.f.every(([k, , , g]) => k === skip || !S.f[k] || (g(x) || []).some(v => S.f[k].includes(String(v))));
const found = c => c.rows().filter(x => passes(c, x)).sort(c.s[S.s] ? c.s[S.s][1] : Object.values(c.s)[0][1]);
const opts = (c, [k, , o, g]) => { const n = {}; for (const x of c.rows()) if (passes(c, x, k)) for (const v of new Set((g(x) || []).filter(Boolean).map(String))) n[v] = (n[v] || 0) + 1; const all = o ? Object.keys(o) : Object.keys(n).sort((a, b) => n[b] - n[a]); return all.filter(v => n[v] || (S.f[k] || []).includes(v)).map(v => [v, o ? o[v] : v, n[v] || 0]); };
const hashOf = () => [S.v, ...Object.entries(S.f).flatMap(([k, a]) => a.map(v => `${k}-${slug(v)}`)), S.q && 'q-' + slug(S.q), S.s && S.s !== Object.keys(L[S.v].s)[0] && 's-' + S.s].filter(Boolean).join('--');
const setHash = () => { try { history.replaceState(null, '', '#' + hashOf()); } catch (e) {} };
const setF = (k, a) => { if (a.length) S.f[k] = a; else delete S.f[k]; };
/* every choice that is on: key, value, words */
const picks = () => { const c = L[S.v]; return [...c.f.flatMap(f => (S.f[f[0]] || []).map(v => [f[0], v, f[2] ? f[2][v] : v, f[1]])), ...(S.q ? [['q', '', `“${S.q}”`, 'Search']] : [])]; };
const label = () => picks().map(p => p[2]).join(', ');

function list() {
  const c = L[S.v]; if (c.load && !J) { loadJobs().then(() => S.v === 'jobs' && list()); $('main').innerHTML = `<div class="in ph"><h1>${c.h}</h1><p class="ld">Loading the job list…</p></div>`; return; }
  const fs = c.f.filter(f => !c.un || f[0] !== 'un'), more = f => c.pr ? !c.pr.includes(f[0]) : false; if (fs.some(f => more(f) && S.f[f[0]]) && innerWidth > 760) S.o = 1;
  const F1 = f => f[4] ? `<details class="fi k ms${more(f) ? ' e' : ''}" data-ms="${f[0]}"><summary id="f-${f[0]}"><span>${f[1]}</span><b></b></summary><div class="mp" role="group" aria-label="${f[1]}"></div></details>` : `<label class="fi k${more(f) ? ' e' : ''}"><span>${f[1]}</span><select id="f-${f[0]}" data-f="${f[0]}"></select></label>`;
  $('main').innerHTML = `<div class="in"><div class="ph"><h1>${c.h}</h1>${lead(c.d)}${S.v === 'news' ? '<p class="hb"><button class="b y" data-follow="">Get the week in robotics</button></p>' : ''}${tabs(S.v)}</div>${c.un ? '<div class="un" id="un" role="group" aria-label="Department"></div>' : ''}${c.top ? c.top() : ''}
  <div class="fl" id="fl"${S.o ? ' data-o="1"' : ''}><div class="fg"><label class="fi q"><span>Search</span><input id="lq" type="search" autocomplete="off" placeholder="${c.ph}" value="${esc(S.q)}"></label><button class="b s fb${fs.some(more) ? ' dx' : ''}" id="fb" aria-expanded="${!!S.o}">Filters</button>${fs.map(F1).join('')}${Object.keys(c.s).length > 1 ? `<label class="fi k so"><span>Sort</span><select id="so">${Object.entries(c.s).map(([k, v]) => `<option value="${k}"${S.s === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>` : ''}</div></div>${S.v === 'parts' ? '<nav class="tg pg un" id="pg" aria-label="Buying guides and parts in 3D"></nav>' : ''}
  <div class="sb" id="sb"></div><div class="hr ${c.cls}" id="hr" aria-hidden="true"></div><div id="rows"></div></div>`;
  tabIn(); $('#lq').addEventListener('input', e => { S.q = e.target.value.trim(); S.n = 30; clearTimeout(list.t); list.t = setTimeout(() => { fill(); setHash(); if (S.q) track('atlas_search', { view: S.v, results: found(c).length }); }, 160); });
  $('#fb').onclick = () => { S.o = !S.o; $('#fl').dataset.o = S.o ? 1 : 0; $('#fb').setAttribute('aria-expanded', S.o); fill(); };
  $$('#fl select[data-f]').forEach(s => s.onchange = () => { setF(s.dataset.f, s.value ? [s.value] : []); S.n = 30; fill(); setHash(); track('atlas_filter', { view: S.v, filter: s.dataset.f, choice: s.value }); });
  $$('#fl details').forEach(d => { d.addEventListener('toggle', () => { const m = $('.mp', d); if (d.open && m) { d.classList.remove('rt0'); if (m.getBoundingClientRect().right > document.documentElement.clientWidth - 8) d.classList.add('rt0'); } }); d.addEventListener('change', e => { const k = d.dataset.ms, i = e.target.id; setF(k, $$('input:checked', d).map(x => x.value)); S.n = 30; fill(); setHash(); const n = document.getElementById(i); if (n) n.focus({ preventScroll: true }); track('atlas_filter', { view: S.v, filter: k, choice: (S.f[k] || []).join(', ').slice(0, 100) }); }); d.addEventListener('toggle', () => { if (d.open) $$('#fl details[open]').forEach(x => x !== d && (x.open = false)); }); d.addEventListener('keydown', e => { if (e.key === 'Escape' && d.open) { d.open = false; $('summary', d).focus(); } }); });
  const so = $('#so'); if (so) so.onchange = () => { S.s = so.value; fill(); setHash(); };
  fill();
}
const LK = ['un', 'ind', 'l', 'st', 'ta', 'rg'];
/* the updates of the same companies: the filters both lists understand */
const toNews = () => ['news', ...LK.flatMap(k => (S.f[k] || []).map(v => `${k}-${slug(v)}`)), S.f.pf && 'pf-1', 't-3'].filter(Boolean).join('--');
function fill() {
  if (S.v === 'companies') lastTask = (S.f.ta || [])[0] || ''; const c = L[S.v], pk = picks(), nf = pk.filter(p => p[0] !== 'q').length; let all = found(c);
  if (S.v === 'news' && !pk.length) all = [...all.filter(n => n.top), ...all.filter(n => !n.top)]; const pg = $('#pg'); if (pg) pg.innerHTML = partsTo(); const hl = $('main .hl'); if (hl) hl.classList.toggle('off', !!pk.length);
  for (const f of c.f) { const s = $('#f-' + f[0]); if (!s) continue; const o = opts(c, f), v = S.f[f[0]] || []; s.closest('.fi').classList.toggle('on', !!v.length);
    if (f[4]) { $('b', s).textContent = v.length ? v.map(x => f[2] ? f[2][x] : x).join(', ') : 'All'; $('.mp', s.parentNode).innerHTML = o.map(([k, t, n]) => `<label><input type="checkbox" id="o-${f[0]}-${slug(k)}" value="${esc(k)}"${v.includes(k) ? ' checked' : ''}><span>${esc(t)}</span><small>${n0(n)}</small></label>`).join(''); }
    else s.innerHTML = `<option value="">All</option>` + o.map(([k, t, n]) => v[0] === k ? `<option value="${esc(k)}" selected>${esc(t)}</option>` : `<option value="${esc(k)}">${esc(t)} (${n0(n)})</option>`).join(''); }
  $('#lq').closest('.fi').classList.toggle('on', !!S.q); $('#fb').textContent = innerWidth > 760 ? (S.o ? 'Fewer filters' : 'More filters') : S.o ? `Show ${pl(all.length, c.one, c.many)}` : nf ? `Filters (${nf})` : 'Filters';
  if (c.un) { const o = opts(c, c.f[0]), box = $('#un'), x = box.scrollLeft, u = (S.f.un || [])[0]; box.innerHTML = `<button aria-pressed="${!u}" data-un="">All departments</button>` + o.map(([v, t, n]) => `<button aria-pressed="${u === v}" data-un="${v}">${esc(t)}<small>${n}</small></button>`).join(''); box.scrollLeft = x; }
  $('#sb').innerHTML = `<strong role="status">${pl(all.length, c.one, c.many)}</strong>${pk.map(([k, v, t]) => `<button class="kx" data-off="${k}" data-v="${esc(v)}" aria-label="Remove ${esc(t)}">${esc(t)}<i aria-hidden="true"></i></button>`).join('')}${pk.length > 1 ? '<button class="cl" data-clear>Clear all</button>' : ''}${S.v === 'acquisitions' && all.length ? `<span class="sm">Price published for ${all.filter(m => m.usd || m.px).length} of ${all.length}</span>` : ''}${c.add && S.v === 'companies' ? addB(...c.add, ' adp') : ''}<div class="rt${c.add ? ' ad' : ''}">${S.v === 'companies' ? `<a class="t" href="#${toNews()}">News about these companies</a>` : ''}${c.act || ''}${c.add ? addB(...c.add) : ''}<button class="b s cp0" data-copy="table">Copy as table</button></div>`;
  const cols = typeof c.cols === 'function' ? c.cols() : c.cols; $('#hr').hidden = !all.length; $('#hr').innerHTML = cols.map((x, i) => `<span${(c.hc || []).includes(i) ? ' class="h"' : ''}>${x}</span>`).join('');
  let m = null; const gn = {}; if (c.grp) for (const x of all) { const k = c.grp(x); gn[k] = (gn[k] || 0) + 1; }
  const row = x => { let p = ''; if (c.grp) { const k = c.grp(x); if (k && k !== m) { m = k; p = `<h2 class="mo">${k}<small>${pl(gn[k], c.one, c.many)}</small></h2>`; } } return p + `<div class="r ${c.cls}">${c.r(x)}</div>`; };
  const ask1 = `<div class="ml"><p>Who raised, who put robots to work. 5 minutes, free.</p><button class="b s" data-follow="">Get the week in robotics</button></div>`;
  $('#rows').innerHTML = all.length ? all.slice(0, S.n).map((x, i) => row(x) + (i === Math.min(10, all.length) - 1 ? ask1 : '')).join('') + (all.length > S.n ? `<div class="more"><button class="b s" data-more>Show ${Math.min(30, all.length - S.n)} more</button><span class="sm">${n0(Math.min(S.n, all.length))} of ${n0(all.length)}</span></div>` : '') + tail(c) : empty(c, pk);
  cmpBar();
}
/* events without a price are never dropped in silence */
function tail(c) { if (S.v !== 'events' || !S.f.p || S.f.p.includes('np')) return ''; const k = S.f.p; S.f.p = ['np']; const n = found(c).length; S.f.p = k; const h = v => { S.f.p = v; const x = hashOf(); S.f.p = k; return x; }; return n ? `<p class="tl">${pl(n, 'more event fits', 'more events fit')}, but ${n === 1 ? 'its price is' : 'their prices are'} not published yet. <a class="t" href="#${h([...k, 'np'])}">Show ${n === 1 ? 'it' : 'them'} too</a></p>` : ''; }
function empty(c, pk) {
  if (!pk.length) return `<div class="em"><p class="big">${S.v === 'jobs' ? 'No open jobs are listed yet.' : 'Nothing here yet.'}</p>${S.v === 'jobs' ? '<p class="sm">Company pages link to the careers page of each company.</p><a class="b" href="#companies">See companies</a>' : ''}</div>`;
  const np = tail(c);
  const alt = pk.map(p => { const f = S.f, q = S.q; S.f = { ...f }; if (p[0] === 'q') S.q = ''; else setF(p[0], f[p[0]].filter(v => v !== p[1])); const n = found(c).length; S.f = f; S.q = q; return [p, n]; }).filter(x => x[1]).sort((a, b) => a[1] - b[1]).slice(0, 3);
  return `<div class="em"><p class="big">${pk.length > 1 ? S.v === 'events' && np ? 'No event of this kind is confirmed at this price.' : 'Nothing matches all of these at once.' : `Nothing found for ${esc(pk[0][2])}.`}</p>${np}${alt.length ? `<p class="sm">Remove one choice:</p>${alt.map(([p, n]) => `<button class="b s" data-off="${p[0]}" data-v="${esc(p[1])}">Without ${esc(p[2])}: ${n0(n)}</button>`).join('')}` : ''}<p class="sm" style="margin-top:18px">Is something missing? <a class="t" href="#suggest" data-add="${c.add ? c.add[0] : ''}">Tell us</a> and add a public page that shows it.</p></div>`;
}
const plain = h => { const d = document.createElement('div'); d.innerHTML = h.replace(/<(small|br|p|div)/g, ' <$1'); return d.textContent.replace(/\s+/g, ' ').trim(); };
const CQ = s => '"' + String(s ?? '').replace(/"/g, '""') + '"';
function csv() {
  const c = L[S.v];
  const T = { companies: ['Company,What it does,Department,Industries,Customers,Last round,Amount (USD M),Round date,Investors,Head office,Website', x => [x.n, x.d, UN[x.un[0]], x.ind.map(i => IND[i]).join('; '), cust(x.id).map(y => y.n).join('; '), (x.rd || {}).n, (x.rd || {}).usd, (x.rd || {}).d, (x.rd || {}).by, x.hq, x.site]], deployments: ['Supplier,Product,Customer,Place,What,Scale,Status,Date,Source', x => [byId.get(x.c).n, x.r, x.b, x.pl, x.w, x.n, KD[kd(x)], x.d, x.u]], stack: ['Robot maker,Part type,Part,Supplier,Proof,Date,Source', x => [byId.get(x.m).n, x.c, x.p, x.bn, x.s === 'reported' ? 'Press report' : 'Confirmed', x.d, x.u]], jobs: ['Role,Company,Place,Posted,Link', x => [x.t, byId.get(x.c).n, x.l, x.d, x.u]], events: ['Event,Start,End,City,Country,Lowest price (USD),Highest price (USD),Link', x => [x.n, x.s, x.e, x.city, x.cc, x.free ? 0 : x.min, x.max, x.url]], rounds: ['Date,Company,Round,Amount (USD M),Investors,Source', x => [x.d, byId.get(x.c).n, x.n, x.usd, x.by, x.u]], acquisitions: ['Date,Buyer,Company bought,Area,Status,Price (USD M),Reason,Source', x => [x.d, x.bn, x.tn, x.a, x.s, x.usd, x.w, x.u]], parts: ['Part,Category,Maker,Price (USD),Unit,Order page,Source', x => [x.n, x.c, x.mn, x.usd, x.unit, x.buy, x.src]], investors: ['Investor,Type,Based in,Robotics deals,Contact', x => [x.n, IT[x.type], x.hq, (dealBy.get(x.id) || []).map(d => d.cn).join('; '), x.apply]], news: ['Date,Type,What happened,Details,Source', x => [x.d, NK[x.k], x.t, x.w, x.u]] }[S.v] || [(typeof c.cols === 'function' ? c.cols() : c.cols).join(','), x => [plain(c.r(x))]];
  return T[0] + '\n' + found(c).map(x => T[1](x).map(CQ).join(',')).join('\n') + `\n"Robotics Industry Atlas by Raisable, data of ${fd(D.date)}"`;
}

/* ---------- the chain ---------- */
function chain(id) {
  const c = byId.get(id), li = (a, n) => a.slice(0, n).map(x => `<li>${x.id ? `<a href="${href(x.id)}">` : '<span class="no">'}<b>${esc(x.n)}</b>${x.w ? `<small>${esc(x.w)}</small>` : ''}${x.id ? '</a>' : '</span>'}</li>`).join('');
  const uq = a => { const m = new Map(); for (const x of a) if (!m.has(x.id || x.n)) m.set(x.id || x.n, x); return [...m.values()]; };
  let L1, R1, l, r, b = '', B0 = 1;
  if (c._k === 'corp') { l = uq((depTo.get(id) || []).map(d => ({ id: d.c, n: byId.get(d.c).n, w: `${KD[kd(d)]}${d.d ? ', ' + fd(d.d) : ''}` }))); L1 = 'Works with'; r = (c.int || []).map(i => ({ n: UN[i.un] || 'Interest', w: i.t })); R1 = 'Looks for';
    if (!r.length) { const m = {}; for (const d of real(depTo.get(id) || [])) (m[d.un] ||= new Set()).add(byId.get(d.c).n); r = Object.entries(m).sort((x, y) => y[1].size - x[1].size).map(([k, v]) => ({ n: UN[k], w: [...v].slice(0, 3).join(', ') })); R1 = 'Uses robots in'; } }
  else {
    const S1 = (supOf.get(id) || []).map(s => ({ id: s.b, n: s.bn, w: s.p })), P = (supBy.get(id) || []).map(s => ({ id: s.m, n: byId.get(s.m).n, w: s.p })).concat((c.ub || []).map(u => ({ n: u.n }))), B = depsOf(id).filter(d => d.k !== 'ended' && !d.own).flatMap(d => d.to.length ? d.to.map(t => ({ id: t[1], n: (byId.get(t[1]) || {}).n, w: `${KD[d.k]}${d.d ? ', ' + fd(d.d) : ''}` })) : [{ n: d.b, w: KD[d.k] }]);
    B0 = B.length >= P.length; l = uq(S1); L1 = 'Supplied by'; r = uq([...B, ...P]); R1 = 'Used by';
    const v = uq((dealOf.get(id) || []).map(d => ({ id: d.i, n: byId.get(d.i).n }))); if (v.length) b = `<div class="bk"><h2 class="ct2">Backed by</h2><p>${v.slice(0, 5).map(x => `<a href="${href(x.id)}">${esc(x.n)}</a>`).join(', ')}</p></div>`;
  }
  if (!l.length && !r.length) return '';
  const none = t => `<li><span class="no"><small>${t}</small></span></li>`, rb = c._k === 'co' && (robOf.get(id) || [])[0];
  return `<div class="ch dk" data-ch><svg aria-hidden="true"></svg>${b}<div class="co"><div><h2 class="ct2">${L1}</h2><ul class="lf">${l.length ? li(l, 5) : none('Not found yet')}</ul>${l.length > 5 ? `<a class="mr" href="${href(id)}" data-go="${c._k === 'corp' ? 'works' : 'made'}">All ${l.length}</a>` : ''}</div><div class="me${rb ? ' pi' : ''}">${rb ? `<a href="${href(rb.id)}">${img(rb.pic, 176)}<b>${esc(c.n)}</b><small>${esc(rb.n.replace(c.n + ' ', ''))}</small></a>` : `<b>${esc(c.n)}</b><small>${esc(c._k === 'corp' ? IND[c.ind] || 'Corporation' : c.p || LY[c.l])}</small>`}</div><div><h2 class="ct2">${R1}</h2><ul class="rg">${r.length ? li(r, 5) : none('Not found yet')}</ul>${r.length > 5 ? `<a class="mr" href="${href(id)}" data-go="${B0 ? 'proof' : 'usedby'}">All ${r.length}</a>` : ''}</div></div></div>`;
}
const chRO = new ResizeObserver(a => a.forEach(e => wires(e.target)));
function wires(box) {
  const s = $('svg', box), me = $('.me', box); if (!s || !me || getComputedStyle(s).display === 'none') return; const o = box.getBoundingClientRect(), m = me.getBoundingClientRect(); s.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`); let p = '';
  const cy = m.top + m.height / 2 - o.top; for (const [q, L0] of [['.lf li', 1], ['.rg li', 0], ]) $$(q, box).forEach(e => { const r = e.getBoundingClientRect(), y = r.top + r.height / 2 - o.top, x1 = L0 ? r.right - o.left : r.left - o.left, x2 = L0 ? m.left - o.left : m.right - o.left, k = (x2 - x1) / 2; p += `<path d="M${x1} ${y}C${x1 + k} ${y} ${x2 - k} ${cy} ${x2} ${cy}" fill="none" stroke="#00BD97" stroke-width="2" opacity=".75"/>`; });
  const b = $('.bk', box); if (b) { const r = b.getBoundingClientRect(); p += `<path d="M${m.left + m.width / 2 - o.left} ${r.bottom - o.top + 2}V${m.top - o.top}" stroke="#FFC700" stroke-width="2"/>`; } s.innerHTML = p;
}
const wireAll = () => { chRO.disconnect(); $$('[data-ch]').forEach(e => { chRO.observe(e); wires(e); }); };

/* ---------- pages of one company, corporation, investor, robot ---------- */
const low = a => a.map(u => UN[u]).map(t => /^(R&D|IT)/.test(t) ? t : t[0].toLowerCase() + t.slice(1)).join(', '), low1 = t => t[0].toLowerCase() + t.slice(1);
const depRow = (d, corp) => `<div class="r g3"><div><b>${corp ? ln(d.c) : who(d)}</b><small>${[rob3(d), esc(d.pl || '')].filter(Boolean).join(', ')}</small></div><div><p>${esc(d.w)}</p>${d.n || d.note ? `<small>${esc([d.n, d.note].filter(Boolean).join('. '))}</small>` : ''}</div><div>${stt(kd(d))}<small>${fd(d.d)}${d.d ? '. ' : ''}${src(d.u)}</small></div></div>`;
const liRole = (t, n) => ext('https://www.linkedin.com/search/results/people/?keywords=' + encodeURIComponent(t + ' ' + n), 'Search this role on LinkedIn');
const act = (id, site) => `<div class="ac">${kind(id) === 'co' ? `<button class="b s" data-cmpb="${id}" aria-pressed="${compare.includes(id)}">Compare</button>` : ''}${site ? ext(site, 'Website', 'b s x', ` data-ev="company_site_click" data-c="${id}"`) : ''}</div>`;
const robCards = (a, hd = []) => `<div class="rb">${a.map(r => `<a href="${href(r.id)}">${img(r.pic, 84)}<span><b>${esc(r.n)}</b><small>${r.k3 ? 'See inside in 3D' : esc(['In 3D', STAT[r.st]].filter(Boolean).join('. '))}</small></span></a>`).join('')}${hd.map(h => `<a href="#hands-${esc(h.id)}">${img(h.pic, 84)}<span><b>${esc(h.n)}</b><small>Hand in 3D</small></span></a>`).join('')}</div>`;
const jump = a => `<nav class="jp" aria-label="On this page">${a.filter(Boolean).map(([h, t]) => `<a href="#" data-go="${h}">${t}</a>`).join('')}</nav>`;
/* buyers of the whole product group; the ones from this company's own industries come first */
const SX = { auto: /car|auto|vehicle/i, electronics: /electronic|chip|board/i, manufacturing: /factor|plant|manufactur|machine/i, logistics: /warehouse|logistic|parcel|carrier|wholesal|online shop/i, retail: /retail|shop|store/i, food: /food|restaurant|kitchen|meal/i, health: /hospital|care|clinic/i, labs: /pharma|lab|biotech/i, construction: /construct|build|contractor/i, energy: /energy|oil|util|mine|mining|power/i, agri: /farm|grower|crop/i, defense: /defen|military|army/i, mobility: /ride|taxi|truck|fleet/i, buildings: /hotel|office|facilit|clean/i, home: /home|household/i, datacenter: /data center/i };
function sellTo(c) { const a = (D.sell[c.l] || []).filter(x => x.titles.length), w = t => new RegExp((SX[t] || /$^/).source, 'i'), ok = a.filter(x => (c.ind || []).some(i => w(i).test(x.who))); return (c.l >= 9 && ok.length ? ok : a).slice(0, 3); }
/* used only when no public page names a role at this corporation */
const UT = { production: ['Plant Manager', 'Head of Production Engineering'], logistics: ['VP of Distribution', 'Warehouse Operations Manager'], quality: ['Head of Quality', 'Quality Engineering Manager'], maintenance: ['Head of Maintenance', 'Asset Integrity Manager'], facilities: ['Head of Facilities', 'Facility Manager'], stores: ['Head of Store Operations', 'Store Operations Manager'], care: ['Chief Nursing Officer', 'Head of Hospital Operations'], lab: ['Head of Lab Automation', 'Director of Research Operations'], fieldops: ['VP of Field Operations', 'Site Manager'], projects: ['VP of Construction Technology', 'Project Executive'], delivery: ['Head of Last Mile', 'VP of Delivery Operations'], safety: ['Head of Security', 'Program Manager'], product: ['Head of Product', 'VP of Engineering'], it: ['Head of AI', 'VP of Data and Platforms'], innovation: ['Head of Innovation', 'Venture Client Manager'] };
/* departments of a corporation: the one with the newest working robot first */
const unitsOf = c => [...new Set(real(depTo.get(c.id) || []).map(d => d.un))].filter(u => UT[u]);
const startRole = c => (c.roles || []).length ? { t: c.roles[0].t, un: c.roles[0].un, ok: 1 } : unitsOf(c).length ? { t: UT[unitsOf(c)[0]][0], un: unitsOf(c)[0] } : null;
function typical(c) {
  const u = unitsOf(c).slice(0, 2); if (!u.length) return '<p class="sm">No public page names the role yet.</p>';
  return `<ul>${u.map(k => `<li><b>${UT[k].map(esc).join(' or ')}</b><p class="sm">${esc(UN[k])}</p><p class="sm">${liRole(UT[k][0], c.n)}</p></li>`).join('')}</ul><p class="sm">Typical titles for these departments. We have not confirmed them at ${esc(c.n)}.</p>`;
}
const P = {
  company(c) {
    const dp = depsOf(c.id), sp = supOf.get(c.id) || [], sb = supBy.get(c.id) || [], rb = robOf.get(c.id) || [], pt = partOf.get(c.id) || [], hr = hireOf.get(c.id) || [], nw = feed.filter(n => n.co.includes(c.id) && (n.dk || !['deployment', 'pilot', 'contract', 'hire'].includes(n.k))).slice(0, 6), mb = maB.get(c.id) || [], mt = maT.get(c.id) || [];
    const pw = new Set(words((c.p || '') + ' ' + (c.d || '')).map(a => a[0])), te = new Set(c.te || []);
    const sim = D.cos.filter(x => x !== c && x.full && LS(x).some(l => LS(c).includes(l))).map(x => [x, (x.te || []).filter(t => te.has(t)).length * 3 + (x.ta || []).filter(t => (c.ta || []).includes(t)).length * 3 + words((x.p || '') + ' ' + (x.d || '')).filter(a => pw.has(a[0])).length * 2 + (x.l === c.l ? 2 : 0) + (x.un[0] === c.un[0] ? 1 : 0) + Math.min(2, custN(x.id))]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
    const nc = custN(c.id), ro = sellTo(c), dl = dealOf.get(c.id) || [], bigD = dp.find(d => d.n && /\$|€|£/.test(d.n));
    /* the links into the classic module: its hands in 3D, the buying guides its parts stand in (and its own guide: TDK), and rd.co: further investors the old Directory column named.
       They are not the members of the last round (for a public company they are early backers or large shareholders), so the line says "named as investors" */
    const hd = handOf.get(c.id) || [], gd = [...new Set([cxBy.has('market-' + c.id) ? c.id : '', ...pt.map(p => p.s && has(GS, p.s) ? GS[p.s] : '')].filter(Boolean))], had = new Set(dl.map(d => d.i)), co = ((c.rd || {}).co || []).filter(n => !had.has(idOf('inv', n)));
    return `<div class="et"><div><h1>${esc(c.n)}</h1><p class="ld">${esc(c.d || c.p)}</p></div>${act(c.id, c.site)}</div>
    <dl class="fx"><div><dt>${c.st === 'owned' ? 'Owner' : 'Last round'}</dt><dd class="big">${c.rd && c.st !== 'owned' ? rAmt(c) : esc(own(c).replace('Owned by ', ''))}</dd>${c.nf ? '<dd class="sm">We found no public page that names a round and an investor. <a class="t" href="#suggest--' + c.id + '">Know one?</a></dd>' : ''}<dd class="sm">${c.rd ? `${esc(rName(c))}${c.rd.d ? ', ' + fd(c.rd.d) : ''}. ${src(c.rd.u)}` : ''}</dd></div><div><dt>Pilots and customers</dt><dd class="big">${nc || 'None found yet'}</dd><dd class="sm">${custT(c.id, 3)}</dd></div><div><dt>Department that would use it</dt><dd class="big">${esc(UN[c.un[0]])}</dd><dd class="sm">${c.un.length > 1 ? 'Also ' + esc(low(c.un.slice(1))) : ''}</dd></div><div><dt>Head office</dt><dd class="big">${esc(c.hq || 'Not found yet')}</dd><dd class="sm">${c.off && c.off.length ? 'Also in ' + esc(c.off.join(', ')) + '. ' : ''}${c.hu ? src(c.hu) : ''}</dd>${c.mp ? `<dd class="sm"><a class="t" href="#map-${esc(c.mp)}">On the map</a></dd>` : ''}</div></dl>${jump([['proof', 'Customers'], sp.length && ['made', 'Parts'], (sb.length || (c.ub || []).length) && ['usedby', 'Used in'], pt.length && ['buy', 'Prices'], ['fits', 'Department'], (c.rd || dl.length) && ['money', 'Investors'], ['jobs', 'Jobs']])}
    ${chain(c.id)}
    <div class="gd"><div>
    <section class="sec" id="proof"><h2>Customers, pilots and partners</h2>${dp.length ? legend(dp) + dp.map(d => depRow(d)).join('') : `<p class="ld">We found no named customer or pilot yet. Know one? <a class="t" href="#suggest--${c.id}">Suggest an edit</a>.</p>`}${c.fig ? `<p class="sm fgn">Across all customers: <b>${esc(c.fig.n)}</b>. ${esc(c.fig.w)} ${fd(c.fig.d)}. ${src(c.fig.u)}</p>` : ''}</section>
    ${rb.length || hd.length ? `<section class="sec" id="in3d"><h2>${rb.length ? hd.length ? 'Robots and hands in 3D' : 'Robots in 3D' : 'Hands in 3D'}</h2>${robCards(rb, hd)}</section>` : ''}
    ${sp.length ? `<section class="sec" id="made"><h2>What it is made of</h2><p class="ld">Suppliers that one of the two sides, a filing or the press has named.</p>${sp.map(s => `<div class="r g3"><div><b>${s.b ? ln(s.b, s.bn) : esc(s.bn)}</b><small>${esc(s.c)}</small></div><div><p>${esc(s.p)}${s.r ? ` <span class="sm">for ${esc(s.r)}</span>` : ''}</p>${s.w ? `<small>${esc(s.w)}</small>` : ''}</div><div><b class="sm">${s.s === 'reported' ? 'Press report' : 'Confirmed'}</b><small>${s.d ? fd(s.d) + '. ' : ''}${src(s.u)}</small></div></div>`).join('')}</section>` : ''}
    ${sb.length || (c.ub || []).length ? `<section class="sec" id="usedby"><h2>Who uses it</h2>${sb.map(s => `<div class="r g3"><div><b>${ln(s.m)}</b><small>${esc(s.r || '')}</small></div><div><p>${esc(s.p)}</p>${s.w ? `<small>${esc(s.w)}</small>` : ''}</div><div><b class="sm">${s.s === 'reported' ? 'Press report' : 'Confirmed'}</b><small>${src(s.u)}</small></div></div>`).join('')}${(c.ub || []).map(u => `<div class="r g3"><div><b>${esc(u.n)}</b></div><div></div><div><b class="sm">${u.s === 'reported' ? 'Press report' : 'Confirmed'}</b><small>${src(u.u)}</small></div></div>`).join('')}</section>` : ''}
    ${pt.length ? `<section class="sec" id="buy"><h2>What you can buy</h2>${pt.map(p => `<div class="r g3"><div><b>${esc(p.n)}</b><small>${esc(p.c)}</small></div><div><p>${esc(p.w)}</p>${p.note ? `<small>${esc(p.note)}</small>` : ''}</div><div><b class="big">${p.usd == null ? 'Quote only' : p.usd ? price(p.usd) : 'Free'}</b>${(p.al || []).map(a => `<small>Another seller: ${ext(a.u, price(a.usd))}</small>`).join('')}<small>${p.buy ? ext(p.buy, 'Order page') : src(p.src)}</small></div></div>`).join('')}</section>` : ''}
    ${hr.length || nw.length || mb.length || mt.length ? `<section class="sec"><h2>What changed</h2>${[...hr.map(h => ({ d: h.d, k: 'hire', h: `<p><b>${esc(h.p)}</b>, ${esc(h.t)}</p>${h.f ? `<small>Before: ${esc(h.f)}</small>` : ''}`, u: h.u })), ...nw.map(n => ({ d: n.d, k: n.k, h: `<p>${newsT(n)}</p>${n.w ? `<small>${esc(n.w)}</small>` : ''}`, u: n.u }))].sort((a, b) => b.d.localeCompare(a.d)).map(x => `<div class="r c-news"><div class="sm">${fd(x.d)}</div><div><b>${NK[x.k]}</b></div><div>${x.h}</div><div class="sm">${src(x.u)}</div></div>`).join('')}</section>` : ''}
    <section class="sec" id="jobs"><h2>Open jobs${c.j ? `, ${c.j}` : ''}</h2>${c.j ? `<div data-jobs="${c.id}"><p class="ld">Loading…</p></div>` : `<p class="ld">${c.cp ? `We do not have its job list. ${ext(c.cp, 'Open its careers page', 't x', ` data-ev="careers_page_click" data-c="${c.id}"`)}` : 'We found no public careers page.'}</p>`}</section>
    ${ro.length ? `<section class="sec"><h2>Typical buyers: ${esc(low1(LY[c.l]))}</h2><p class="ld">Examples for the whole product type, not customers of ${esc(c.n)}.</p>${ro.map(s => `<div class="r g3"><div><b>${esc(s.who)}</b>${s.names.length ? `<small>Such as ${esc(s.names.slice(0, 3).join(', '))}</small>` : ''}</div><div><p>${esc(s.titles.slice(0, 2).join(' or '))}</p>${s.pays ? `<small>${esc(s.pays)}</small>` : ''}</div><div class="sm">${src(s.u)}</div></div>`).join('')}</section>` : ''}
    ${sim.length ? `<section class="sec"><h2>Similar companies</h2><div class="si">${sim.map(x => `<a href="${href(x.id)}">${img(pic(x), 56)}<span><b>${esc(x.n)}</b><small>${esc(x.p)}</small></span></a>`).join('')}</div><button class="b s cw" data-cmpn="${[c.id, ...sim.slice(0, 2).map(x => x.id)].join(' ')}">Compare with ${sim.slice(0, 2).map(x => esc(x.n)).join(' and ')}</button></section>` : ''}
    </div><aside>
    <div class="bx up" id="fits"><h2>Where it fits in a corporation</h2><p><b>${esc(UN[c.un[0]])}</b>${c.un.length > 1 ? `, also ${esc(low(c.un.slice(1)))}` : ''}</p>${c.uw ? `<p class="sm">${esc(c.uw)}</p>` : ''}<p class="sm">Departments and tasks are our own reading.</p><div class="tg">${[...(c.ta || []).map(t => [`companies--ta-${t}`, TA[t]]), ...(c.ind || []).map(i => [`companies--ind-${i}`, IND[i]])].filter(x => x[1]).map(([h, t]) => `<a href="#${h}">${esc(t)}</a>`).join('')}</div></div>
    <div class="bx up" id="lay"><h2>Where it sits in the industry</h2><p class="sm">The layer page shows who buys there, what to ask and what a start costs.</p><div class="tg">${LS(c).map(l => `<a href="#layers-${l}">Layer ${l}: ${esc(LY[l])}</a>`).join('')}</div></div>
    ${gd.length ? `<div class="bx up" id="guides"><h2>Buying ${gd.length > 1 ? 'guides' : 'guide'}</h2><p class="sm">How to choose such a part, with the makers side by side.</p><div class="tg">${gd.map(k => cxA('market-' + k)).join('')}</div></div>` : ''}
    ${c.uq || c.fx ? `<div class="bx up"><h2>What sets it apart</h2><p>${esc(c.uq || c.fx)} ${c.uq ? src(c.uu) : ''}</p></div>` : ''}
    ${c.rd || dl.length ? `<div class="bx up" id="money"><h2>Investors</h2><ul>${dl.length ? [...new Map(dl.map(d => [d.i, d])).values()].slice(0, 8).map(d => `<li>${ln(d.i)}<small class="sm" style="display:block">${esc(d.rn || '')}${d.usd ? ', ' + usd(d.usd) : ''}${d.d ? ', ' + fd(d.d) : ''}. ${src(d.u)}</small></li>`).join('') : c.rd && c.rd.by ? `<li>${esc(c.rd.by)}</li>` : co.length ? '' : '<li>No investor named</li>'}</ul>${co.length ? `<p class="sm cv">${dl.length || c.rd && c.rd.by ? 'Also named as investors' : 'Named as investors'}: ${co.map(n => { const i = idOf('inv', n); return i ? ln(i, n) : esc(n); }).join(', ')}.</p>` : ''}${c.note ? `<p class="sm">${esc(c.note)} ${src(c.nu)}</p>` : ''}</div>` : ''}
    ${(ms => ms.length ? `<div class="bx up"><h2>AI models</h2><ul>${ms.map(m => `<li><a class="t" href="#models${m.id ? '-' + esc(m.id) : ''}">${esc(m.n)}</a><small class="sm" style="display:block">${m.m === c.id ? `${OA[m.open] || esc(m.open)}. ${esc(m.uniq)}` : `By ${esc(m.maker)}, ${RS[(m.runs.find(r => r.id === c.id) || {}).s] || 'uses it'}`}</small></li>`).join('')}</ul></div>` : '')(D.models.filter(m => m.m === c.id || m.runs.some(r => r.id === c.id)))}
    <div class="bx"><h2>Something wrong or missing?</h2><p class="sm">Tell us and add a public page that shows it.</p><a class="b s" href="#suggest--${c.id}">Suggest an edit</a></div></aside></div>`;
  },
  corporate(c) {
    const all = depTo.get(c.id) || [], dp = all.filter(d => !['partner', 'intent'].includes(d.k)), jw = all.filter(d => ['partner', 'intent'].includes(d.k)), buys = maB.get(c.id) || [];
    return `<div class="et"><div><h1>${esc(c.n)}</h1>${c.brief ? `<p class="ld">${esc(c.brief)}</p>` : ''}</div>${act(c.id)}</div>
    <dl class="fx"><div><dt>Robot companies it works with</dt><dd class="big">${co2(c).length || 'None found yet'}</dd></div><div><dt>Suppliers deployed or under contract</dt><dd class="big">${new Set(dp.filter(d => ['deployment', 'contract'].includes(d.k)).map(d => d.c)).size}</dd></div><div><dt>Suppliers in a pilot</dt><dd class="big">${new Set(dp.filter(d => d.k === 'pilot').map(d => d.c)).size}</dd></div><div><dt>Industry</dt><dd class="big">${esc(IND[c.ind] || 'Not set')}</dd><dd class="sm">${esc(c.hq || '')}</dd></div></dl>${jump([['ask', 'Whom to ask for'], ['works', 'Robot companies'], (c.int || []).length && ['looks', 'What it looks for'], buys.length && ['bought', 'Companies it bought']])}
    ${chain(c.id)}
    <div class="gd"><div><section class="sec" id="works"><h2>Robot companies it works with</h2>${dp.length ? legend(dp) + dp.map(d => depRow(d, 1)).join('') : '<p class="ld">No pilot or deployment is public yet.</p>'}</section>
    ${jw.length ? `<section class="sec"><h2>Joint work and plans</h2>${legend(jw)}${jw.map(d => depRow(d, 1)).join('')}</section>` : ''}
    ${(c.int || []).length ? `<section class="sec" id="looks"><h2>What it says it is looking for</h2>${c.int.map(i => `<div class="r g3"><div><b>${esc(UN[i.un] || '')}</b></div><div><p>${esc(i.t)}</p></div><div class="sm">${fd(i.d)}${i.d ? '<br>' : ''}${src(i.u)}</div></div>`).join('')}</section>` : ''}
    ${buys.length ? `<section class="sec" id="bought"><h2>Companies it bought</h2>${buys.map(m => `<div class="r g3"><div><b>${m.t ? ln(m.t, m.tn) : esc(m.tn)}</b><small>${esc(m.a)}</small></div><div><p>${esc(m.w)}</p></div><div><b>${m.usd || m.px ? esc(maP(m)) : ''}</b><small>${m.s === 'announced' ? 'Announced, not closed. ' : m.s === 'reported' ? 'Press report. ' : ''}${fd(m.d)}. ${src(m.u)}</small></div></div>`).join('')}</section>` : ''}</div><aside>
    <div class="bx up" id="ask"><h2>Whom to ask for</h2>${(c.roles || []).length ? `<ul>${c.roles.map(r => `<li><b>${esc(r.t)}</b><p class="sm">${esc(UN[r.un] || '')}. ${src(r.u, 'Where we found this role')}</p><p class="sm">${liRole(r.t, c.n)}</p></li>`).join('')}</ul>` : typical(c)}</div>
    ${c.pr ? `<div class="bx up"><h2>${esc(c.pr.n)}</h2><p class="sm">${esc(c.pr.w)}</p>${ext(c.pr.u, /news|article|press|mmh\.com|constructiondive|precisionfarming/.test(c.pr.u) ? 'Read about it' : 'Open the program page', 'b s x', ` data-ev="corporate_programme_click" data-c="${c.id}"`)}</div>` : ''}
    ${c.vc ? `<div class="bx up"><h2>${esc(c.vc.n)}</h2><p class="sm">${esc(c.vc.w || 'Corporate venture arm')}</p>${ext(c.vc.u, 'Open the fund’s page', 'b s x')}</div>` : ''}
    <div class="bx"><h2>Something wrong or missing?</h2><p class="sm">Tell us and add a public page that shows it.</p><a class="b s" href="#suggest--${c.id}">Suggest an edit</a></div></aside></div>`;
  },
  investor(v) {
    const d = dealBy.get(v.id) || [], ls = [...new Set([...(v.ls || []), ...d.map(x => x.l)])].filter(Boolean), co = d.filter(x => x.c).map(x => x.c), peers = {}; for (const id of new Set(co)) for (const x of dealOf.get(id) || []) if (x.i !== v.id) (peers[x.i] ||= new Set()).add(id);
    const pr = Object.entries(peers).sort((a, b) => b[1].size - a[1].size).slice(0, 5), mb = D.ma.filter(m => co.includes(m.t));
    return `<div class="et"><div><h1>${esc(v.n)}</h1>${v.angle ? `<p class="ld">${esc(v.angle)}</p>` : ''}</div>${act(v.id)}</div>
    <dl class="fx"><div><dt>Robotics deals we know</dt><dd class="big">${d.length}</dd></div><div><dt>Newest</dt><dd class="big">${d[0] && d[0].d ? fd(d[0].d) : 'Not dated'}</dd><dd class="sm">${d[0] ? esc(d[0].cn) : ''}</dd></div><div><dt>Stage</dt><dd class="big">${esc((v.stage || []).map(s => STG[s]).join(', ') || 'Not stated')}</dd><dd class="sm">${esc(v.check || '')}</dd></div><div><dt>Based in</dt><dd class="big">${esc(v.hq || 'Not found yet')}</dd><dd class="sm">${esc(IT[v.type] || '')}</dd></div></dl>
    <div class="gd"><div><section class="sec"><h2>Robotics companies it backed</h2>${d.map(x => `<div class="r g3"><div><b>${x.c ? ln(x.c) : esc(x.cn)}</b><small>${esc(LY[x.l] || '')}</small></div><div><p>${esc(x.rn || 'Round')}${x.usd ? ', ' + usd(x.usd) : ''}</p><small>${x.led ? 'Led the round' : 'Took part'}${x.c && custN(x.c) ? `. Customers: ${custT(x.c)}` : ''}</small></div><div class="sm">${fd(x.d)}<br>${src(x.u)}</div></div>`).join('')}</section></div><aside>
    <div class="bx up"><h2>How to reach them</h2>${v.apply ? `<p class="sm">This opens the fund’s own site.</p>${ext(v.apply, lk(v.apply), 'b s x', ` data-ev="investor_apply_click" data-c="${v.id}"`)}` : '<p class="sm">No contact page found. A founder they already backed can introduce you.</p>'}</div>
    <div class="bx"><h2>What it funds</h2><div class="tg">${ls.map(l => `<a href="#investors--l-${l}">${esc(LY[l])}</a>`).join('')}</div></div>
    ${pr.length ? `<div class="bx"><h2>Backed the same companies</h2><ul>${pr.map(([i, s]) => `<li>${ln(i)}<small class="sm" style="display:block">${names([...s].map(x => ({ id: x, n: byId.get(x).n })))}</small></li>`).join('')}</ul></div>` : ''}
    ${mb.length ? `<div class="bx"><h2>Exits</h2><ul>${mb.map(m => `<li>${ln(m.t)}<small class="sm" style="display:block">${m.s === 'announced' ? 'To be bought by' : 'Bought by'} ${esc(m.bn)}, ${fd(m.d)}${m.s === 'announced' ? ', not closed' : ''}</small></li>`).join('')}</ul></div>` : ''}</aside></div>`;
  },
};

/* how a company uses an AI model, and how open the model is: for the company page. The page of the models is a classic view (#models) */
const RS = { own: 'its own robots', partner: 'partner', test: 'tests it', uses: 'uses it' }, OA = { closed: 'Closed', open: 'Open', weights: 'Open weights', partial: 'Partly open' };
/* ---------- compare ---------- */
/* the task chosen in the company list stays the subject of the comparison */
let lastTask = '';
function comparePage(ids) {
  const a = ids.map(i => byId.get(i)).filter(c => c && c._k === 'co').slice(0, 4); compare = a.map(c => c.id);
  const kt = lastTask && a.length && a.every(c => (c.ta || []).includes(lastTask)) ? lastTask : ''; const rb = c => robOf.get(c.id) || [], sp = (c, k, u) => { const a = rb(c).filter(r => (r.sp || {})[k]); return a.length ? a.map(r => `${a.length > 1 ? esc(r.n) + ': ' : ''}${r.sp[k]} ${u}`).join('<br>') : 'Not published'; };
  const pr = c => { const a = [...rb(c).filter(r => r.usd != null).map(r => `${esc(r.n)}: ${price(r.usd)}`), ...(partOf.get(c.id) || []).filter(p => p.usd).slice(0, 2).map(p => `${esc(p.n)}: ${price(p.usd)}`)], d = depsOf(c.id).find(d => /\$|€|£/.test((d.n || '') + (d.note || ''))); return a.length ? [...new Set(a)].slice(0, 3).join('<br>') : d ? `${esc([d.n, d.note].filter(x => /\$|€|£/.test(x || '')).join('. '))} (${who(d)}). ${src(d.u)}` : 'Not published'; };
  const sc = c => { const d = real(depsOf(c.id)).find(d => d.n && (!kt || (d.ta || []).includes(kt))); return d ? `${esc(d.n)} (${who(d)}). ${src(d.u)}` : 'Not published'; };
  const R = [['What it does', c => esc(c.d)], ['Department', c => esc(c.un.map(u => UN[u]).join(', '))], ['Tasks', c => esc((c.ta || []).map(t => TA[t]).join(', ')) || 'Not set'], ['Customers', c => custN(c.id) ? `<b>${custN(c.id)}</b><br>${custT(c.id, 6)}` : 'None found yet'], [kt ? `Newest record: ${TA[kt].toLowerCase()}` : 'Newest pilot or deployment', c => { const all = real(depsOf(c.id)), d = kt && all.find(x => (x.ta || []).includes(kt)) || (kt ? null : all[0]); return d ? `${stt(kd(d))}<br>${who(d)}, ${fd(d.d)}. ${src(d.u)}` : 'None found yet'; }], ['Scale at a customer', sc], ['Known price', pr], ['Lifts', c => sp(c, 'load', 'kg')], ['Speed', c => sp(c, 'v', 'm/s')], ['What sets it apart', c => esc(c.uq || 'Nothing concrete published')], ['Suppliers', c => (supOf.get(c.id) || []).length ? names((supOf.get(c.id) || []).map(s => ({ id: s.b, n: s.bn })), 6) : 'None found yet'], ['Last round', c => c.st === 'owned' ? `<b>${esc(own(c))}</b>${c.rd && c.rd.u ? '<br>' + src(c.rd.u) : ''}` : c.rd ? `<b>${c.rd.usd ? usd(c.rd.usd) : esc(ST[c.st])}</b><br>${esc([c.rd.n, c.rd.d && fd(c.rd.d)].filter(Boolean).join(', '))}. ${src(c.rd.u)}` : esc(own(c))], ['Investors', c => (dealOf.get(c.id) || []).length ? names(dealOf.get(c.id).map(d => ({ id: d.i, n: byId.get(d.i).n })), 5) : esc((c.rd || {}).by || (c.st === 'owned' ? own(c) : 'None named'))], ['Head office', c => esc([c.hq, ...(c.off || [])].filter(Boolean).join(', also ')) || 'Not published'], ['Open jobs', c => c.j ? `<a class="t" href="#jobs--q-${slug(c.n)}">${c.j}</a>` : c.cp ? ext(c.cp, 'Careers page') : 'None found']].filter(([t, f]) => !['Lifts', 'Speed', 'Known price', 'Scale at a customer'].includes(t) || a.some(c => f(c) !== 'Not published'));
  $('main').innerHTML = `<div class="in"><div class="ph"><h1>Compare companies</h1><p class="ld">${a.length > 1 ? 'Up to four side by side. The address of this page keeps your choice, so you can send it to a colleague.' : 'Add two to four companies: tick Compare in the list or on a company page.'}</p>${a.length > 2 ? '<p class="sm swp">Swipe the table to see all companies.</p>' : ''}</div>${a.length ? `<div class="tw" tabindex="0" role="region" aria-label="Comparison"><table class="cp${a.length < 3 ? ' two2' : ''}"><thead><tr><th><span class="sr">Company</span></th>${a.map(c => `<th scope="col">${img(pic(c), 72)}${ln(c.id)}<button class="cl" data-cmpr="${c.id}" aria-label="Remove ${esc(c.n)}">Remove</button></th>`).join('')}</tr></thead><tbody>${R.map(([t, f]) => `<tr><th scope="row">${t}</th>${a.map(c => `<td>${f(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}<div class="more"><a class="b" href="#companies">Add companies</a>${a.length ? '<button class="b s" data-copy="link">Copy link</button>' : ''}</div></div>`;
}
function cmpBar() { let b = $('#cb'); if (compare.length && /^(companies|company-)/.test(location.hash.slice(1))) { if (!b) { b = document.createElement('div'); b.id = 'cb'; b.className = 'fo dk'; $('#ra').append(b); } b.innerHTML = `<div class="in"><p>${compare.map(i => esc(byId.get(i).n)).join(', ')}</p><button class="ic" data-cmpx aria-label="Clear the comparison"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m3 3 12 12M15 3 3 15"/></svg></button><a class="b y" href="#compare--${compare.join('--')}">${compare.length > 1 ? `Compare ${compare.length}` : 'Open comparison'}</a></div>`; } else if (b) b.remove(); }
function toggle(id) { compare = compare.includes(id) ? compare.filter(x => x !== id) : [...compare, id].slice(-4); cmpBar(); $$('[data-cmp]').forEach(e => { e.checked = compare.includes(e.dataset.cmp); }); $$('[data-cmpb]').forEach(e => e.setAttribute('aria-pressed', compare.includes(e.dataset.cmpb))); }

/* ---------- forms ---------- */
/* the address of the Atlas desk (desk/README.md). Empty = preview, nothing is sent */
const DESK = 'https://script.google.com/macros/s/AKfycbwPrFhGbb0l9gzHdwYqbuAGYdDOdKfe4Ur_Dw22B4AKChIGIckBG5Uwfqv1Q40fLGg0Tg/exec';
/* Until the desk is connected, the live site passes a sent form on to the team inbox: the release build (release.cjs) writes the
   address of that inbox here. Empty = preview, nothing is sent. A reader is then told what is true: the request is with us */
const INBOX = 'https://formspree.io/f/mrewovpk';
const SUBJ = d => 'Atlas, ' + (d.type === 'atlas_follow' ? `newsletter, ${d.freq === 'month' ? 'monthly' : 'weekly'}` : d.type === 'atlas_event_submit' ? `event: ${d.ename}` : `edit: ${d.about || d.what}`);
const inbox = d => { const fd = new FormData(); for (const [k, v] of Object.entries(d)) fd.append(k, [v].flat().join('; ')); fd.append('email', d.mail || ''); fd.append('_subject', (d.filled_by_a_program ? '[check] ' : '') + SUBJ(d).slice(0, 150)); fd.append('sent_from', location.href.slice(0, 300));
  return fetch(INBOX, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }).then(r => { if (!r.ok) throw new Error(''); }); };
/* only a refusal of the desk carries the mark `desk`; any other failure has the browser's own words (Safari: "Load failed"), which no reader should see */
const post = d => fetch(DESK, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(r => r.json()).then(r => { if (!r.ok) throw Object.assign(new Error(r.error || ''), { desk: 1 }); return r; });
/* approved events, approved news and the marks of the desk join the data of the atlas; without an answer the atlas shows what it has.
   The answer is the number of news items that joined */
async function deskFeed() {
  if (!DESK) return 0; let f = null; try {
    f = await (await fetch(DESK + '?feed=1')).json(); const hid = new Set(f.hidden), hl = new Set(f.highlight), en = x => typeof x === 'string' ? x : '';
    D.evs = D.evs.filter(e => !hid.has('ev:' + e.id)); for (const e of D.evs) if (hl.has('ev:' + e.id)) e.hl = 1; for (const n of D.news) if (hl.has('nw:' + n.u)) n.hl = 1;
    for (const e of f.events || []) if (e.id && e.n && /^https?:/.test(e.url) && (e.e || e.s) >= new Date().toLocaleDateString('en-CA') && !D.evs.some(x => x.url === e.url)) D.evs.push({ id: en(e.id), n: en(e.n), url: e.url, src: e.url, s: en(e.s), e: en(e.e), mode: en(e.mode), type: en(e.type).toLowerCase(), top: (e.top || []).filter(t => TP[t]), f: (e.f || []).filter(t => FOR[t]), min: e.min, max: e.max, free: e.min === 0, city: en(e.place), cc: '', rg: e.mode === 'online' ? 'Online' : /\b(USA?|United States)\b/.test(e.place) ? 'US' : null, w: en(e.w), ap: e.ap ? e.url : null, hl: e.hl ? 1 : 0 });
    D.evs.sort((a, b) => (a.s || '9').localeCompare(b.s || '9'));
  } catch (e) { console.warn('desk', e); }
  try { return deskNews(f && f.news); } catch (e) { console.warn('desk news', e); return 0; }
}
/* News the owner approved in the desk (docs/mailing/design-2.md, part A) joins the one feed of the atlas: the News list, "Latest news" on
   the start page and the pages of its companies. The answer of the desk is text from outside. Every field is checked before it is kept,
   and the page writes it through esc() like all its other text, so markup in a headline is shown as the letters it is.
   Left out whole: an item whose date, kind, headline or text is not what the batch format allows, whose source is not an https address,
   or whose source or id the atlas has already (in its news, rounds, deployments, hires or acquisitions), so nothing is shown twice.
   A company id that is not a company of the atlas is dropped and the item stays, without that link.
   "Top story" stays on the three newest items that carry it, so a new week's headlines take the place of the ones before */
const DKK = ['round', 'deployment', 'pilot', 'product', 'acquisition', 'hire', 'rule'];
function deskNews(a) {
  if (!Array.isArray(a)) return 0;
  const tx = (x, max) => typeof x === 'string' && x.length <= max ? x.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim() : null, key = u => u.replace(/#.*$/, '').replace(/\/+$/, '').toLowerCase();
  const day = d => { try { return typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d; } catch (e) { return false; } }, web = u => { try { return /^https:\/\/[^\s"'<>\\]+$/.test(u) && new URL(u).protocol === 'https:'; } catch (e) { return false; } };
  const us = new Set([D.news, D.rounds, D.deps, D.hires, D.ma].flat().map(x => x.u && key(x.u)).filter(Boolean)), ids = new Set(D.news.map(n => n.id).filter(Boolean)), soon = new Date(Date.now() + 864e5).toISOString().slice(0, 10); let n = 0;
  for (const x of a.slice(0, 60)) {
    if (!x || typeof x !== 'object') continue;
    const t = tx(x.t, 200), w = tx(x.w ?? '', 600), y = tx(x.y ?? '', 500), u = tx(x.u, 600), id = tx(x.id ?? '', 200);
    if (!t || w == null || y == null || id == null || !u || !web(u) || !DKK.includes(x.k) || !day(x.d) || x.d > soon || !ago(x.d, 12)) continue;
    const k = key(u); if (us.has(k) || id && ids.has(id)) continue; us.add(k); if (id) ids.add(id);
    feed.push({ id, d: x.d, k: x.k, t, w, y, u, co: Array.isArray(x.co) ? [...new Set(x.co.filter(c => typeof c === 'string' && kind(c) === 'co'))].slice(0, 8) : [], usd: typeof x.usd === 'number' && isFinite(x.usd) && x.usd > 0 ? x.usd : null, top: x.top === true, dk: 1 }); n++;
  }
  if (n) { feed.sort((p, q) => q.d.localeCompare(p.d)); let tp = 0; for (const x of feed) if (x.top && ++tp > 3) x.top = false; }
  return n;
}
/* The three pages a link in an email opens. #confirm-<token> subscribes an address, or switches the rhythm of one that is subscribed.
   #stop-<token> holds back a planned issue: it is the link of the preview email the owner gets. #hold-<token> puts the news items of
   one alert email on hold, so they do not go live by themselves after 24 hours: it is the "Hold them all" link of that email
   (docs/mailing/design-2.md). Opening any of them sends nothing, because a mail scanner opens links and may run their scripts, and
   it must not subscribe anybody, stop an issue or hold news. Only the press of the button posts. The token stays after the #, which
   a browser sends to no server, and TOK keeps it out of the view names that go to the statistics and to the desk; the page address that
   the analytics tag of the live build reports is cleaned of it in release.cjs. None of the pages
   is in the menu, the search or any link of the atlas. */
const TOK = h => h.replace(/^(confirm|stop|hold)-.*$/, '$1');
/* the day of sending is a setting of the desk, and this page cannot read it: whoever changes the day there changes it here */
const NLDAY = 'Thursday';
const LINKP = {
  /* opening the link is the answer: the address is confirmed at once, without a button. The button stands only after a try that failed */
  confirm: { t: 'Confirming your email', p: 'One moment.', b: 'Try again', no: 'Nobody was subscribed.', bad: 'That did not work', now: 1,
    ok: r => [r.changed ? `You switched to the ${r.freq === 'month' ? 'monthly' : 'weekly'} email` : 'You are subscribed', [r.next ? `Your next issue: ${esc(r.next)}.` : 'The next issue lands in your inbox.']] },
  stop: { t: 'Stop this issue?', p: 'Press the button and the issue from the preview email does not go out to the readers.', b: 'Stop this issue', no: 'No issue was stopped.', bad: 'Nothing was stopped',
    ok: r => ['This issue will not go out', [[r.subject && `“${esc(r.subject)}”`, r.day && `planned for ${esc(r.day)}`].filter(Boolean).join(', ') + (r.subject || r.day ? ', was stopped.' : 'It was stopped.'), 'The next issue is built and sent as usual. To send this one after all, press “Put it back” in the desk before its sending hours end, then “Send now” if less than an hour of them is left.']] },
  /* count: how many items are on hold now; day: when they would have gone live, in the words of the desk. A count of 0 means that
     none of them was still waiting */
  hold: { t: 'Hold these news items?', p: 'Press the button and the news items from the alert email do not go live by themselves. You can release them in the desk.', b: 'Hold them all', no: 'No news item was put on hold.', bad: 'Nothing was put on hold',
    ok: r => { const n = Number.isInteger(r.count) && r.count >= 0 ? r.count : null, d = typeof r.day === 'string' && r.day.trim() ? esc(r.day.trim()) : '';
      return n === 0 ? ['No news item is on hold', ['None of the news items from the alert email was still waiting. You can see them in the desk.']] : [n === 1 ? 'The news item is on hold' : 'The news items are on hold', [`${n ? pl(n, 'news item is', 'news items are') : 'They are'} on hold.${d ? ` ${n === 1 ? 'It' : 'They'} would have gone live on ${d}.` : ''}`, `${n === 1 ? 'It stays' : 'They stay'} on hold until you approve, decline or release ${n === 1 ? 'it' : 'them'} in the desk.`]]; } } };
function linkPage(k, t) {
  const c = LINKP[k], m = (h, ps, b, say, form) => { $('main').innerHTML = `<section class="nl dk nlo"><div class="in"><h1 tabindex="-1">${h}</h1>${ps.map(p => `<p class="su">${p}</p>`).join('')}<p class="lk">${b ? `<button class="b y" id="lk">${b}</button>` : form ? '<a class="b y" href="#follow">Subscribe again</a>' : k === 'confirm' ? '<a class="b o" href="#news">Read the latest news</a>' : '<a class="b o" href="#start">Open the atlas</a>'}</p></div></section>`; if (b) $('#lk').onclick = go; if (say) $('main h1').focus({ preventScroll: true }); };
  /* one question to a reader who has just confirmed, answered with one press. The desk says with `ask` that it can take the answer */
  const who = () => { $('main .lk').insertAdjacentHTML('beforebegin', `<div class="nlq" id="wq"><h2>What describes you best?</h2><div class="op">${WHO.map(w => `<button class="b s o" data-who="${esc(w)}">${esc(w)}</button>`).join('')}</div><p class="er" id="we" role="alert"></p></div>`);
    $$('[data-who]').forEach(b => { b.onclick = () => { $$('[data-who]').forEach(x => { x.disabled = true; }); post({ type: 'role', token: t, role: b.dataset.who }).then(() => { track('newsletter_role', { role: b.dataset.who }); $('#wq').innerHTML = '<h2 tabindex="-1">Thank you</h2>'; $('#wq h2').focus({ preventScroll: true }); }, () => { $$('[data-who]').forEach(x => { x.disabled = false; }); $('#we').textContent = 'That did not go through. Your subscription is fine.'; }); }; }); };
  const wait = () => { $('main').innerHTML = `<section class="nl dk nlo"><div class="in"><h1 tabindex="-1" role="status">${c.t}</h1><p class="su">${c.p}</p></div></section>`; };
  const go = () => {
    if (!DESK) return m(INBOX ? 'This link does not work yet' : 'This is a preview, so nothing was sent', [c.no], '', 1); const b = $('#lk'); if (b) { b.disabled = true; b.textContent = 'One moment'; }
    /* A refusal of the desk is shown in its own words, without the words of the headline it may start with. The button comes back
       only when another press can help: no answer came, or the desk said to try or to press again, or that something went wrong on
       its side. A link that is dead for good gets no button; when the desk says to fill in the form again, the page leads to the form */
    const at = location.hash; post({ type: k, token: t }).then(r => { if (location.hash !== at) return; m(...c.ok(r), '', 1); if (k === 'confirm') track(r.changed ? 'newsletter_switched' : 'newsletter_confirmed', { freq: r.freq === 'month' ? 'monthly' : 'weekly' }); if (k === 'confirm' && r.ask === true) who(); }, x => { if (location.hash !== at) return; const w = x.desk && x.message ? x.message.replace(/^That did not work\.\s*/, '').replace(/[^.!?]$/, '$&.') : ''; m(c.bad, [w ? esc(w) : 'It did not go through. Try again in a few minutes, or write to ops@raisable.vc.'], !w || /try again|press the link again|went wrong/i.test(w) ? 'Try again' : '', 1, /form again/i.test(w)); });
  };
  !DESK && INBOX ? m('This link does not work yet', [c.no]) : /^[\w-]{1,200}$/.test(t) ? c.now ? (DESK && wait(), go()) : m(c.t, [c.p], c.b) : m('This link is not complete', ['Open the link in the email again.']);
}
const CONS = w => `<div class="w"><label class="cs"><input type="checkbox" id="fc" name="consent" required aria-describedby="e-fc"><span>${w} ${ext('https://raisable.vc/privacy.html', 'Privacy policy')}</span></label><span class="er" id="e-fc"></span></div>`;
const NEWSB = (w = 'Also tell me about Raisable programs and events.') => `<div class="w"><label class="cs"><input type="checkbox" id="fn" name="programs"><span>${w}</span></label></div>`;
const opt = ' <span class="op1">(optional)</span>';
const inp = (id, l, a = '', w = '') => `<div class="${w}"><label class="f" for="${id}">${l}<input id="${id}" name="${id}" aria-describedby="e-${id}" ${a}></label><span class="er" id="e-${id}"></span></div>`;
const sel = (id, l, o, on, w = '') => `<div class="${w}"><label class="f" for="${id}">${l}<select id="${id}" name="${id}" required aria-describedby="e-${id}"><option value="">Choose</option>${o.map(x => `<option${x === on ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label><span class="er" id="e-${id}"></span></div>`;
const chips = (n, l, o, on = [], type = 'checkbox', need = 1) => `<fieldset class="w"${need ? ` data-need="${n}"` : ''} aria-describedby="e-${n}"><legend>${l}</legend><div class="op">${o.map(([v, t]) => `<label><input type="${type}" name="${n}" id="${n}-${v}" value="${v}"${on.includes(v) ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div><span class="er" id="e-${n}"></span></fieldset>`;
const hide = o => Object.entries(o).map(([k, v]) => `<input type="hidden" name="${k}" value="${esc(v)}">`).join('');
const WHO = ['Corporation', 'Startup', 'Investor', 'Researcher', 'Journalist', 'Job seeker', 'Other'];
const ME = { corporate: 'Corporation', founder: 'Startup', investor: 'Investor', researcher: 'Researcher' };
const role = () => (A.t && ME[A.r]) || '';
let F = null;
/* the page of the newsletter: one promise, one field, and beside it how an issue looks, drawn from the newest news of the atlas.
   Who the reader is gets asked after the address is confirmed (linkPage), not here */
const NLK = [['round', 'acquisition'], ['deployment', 'pilot', 'contract'], ['product', 'rule']], NLT = { round: 'Money', acquisition: 'Money', deployment: 'Robots at work', pilot: 'Robots at work', contract: 'Robots at work', product: 'New robots', rule: 'Rules', hire: 'People' };
/* one of each part, the editors' choice first; the titles are those of the atlas */
const sample = () => NLK.map(k => { const a = feed.filter(n => k.includes(n.k) && n.t.length < 75); return a.find(n => n.top) || a[0]; }).filter(Boolean);
const NLP = () => `<div class="nlp" role="img" aria-label="Example of an issue: ${esc(sample().map(n => n.t).join('. '))}"><div class="nlc" aria-hidden="true"><div class="nlb"><b>Robotics this week</b><span>5 min read</span></div>${sample().map((n, i) => `<div class="nli"><small>${i ? NLT[n.k] : 'Top story'}</small><p>${esc(n.t)}</p>${i ? '' : '<i></i><i></i><i class="h"></i>'}</div>`).join('')}</div></div>`;
const MAILBOX = { 'gmail.com': ['Gmail', 'https://mail.google.com/mail/u/0/#inbox'], 'googlemail.com': ['Gmail', 'https://mail.google.com/mail/u/0/#inbox'], 'outlook.com': ['Outlook', 'https://outlook.live.com/mail/'], 'hotmail.com': ['Outlook', 'https://outlook.live.com/mail/'], 'yahoo.com': ['Yahoo Mail', 'https://mail.yahoo.com/'] };
/* what stands in place of the form when it was taken; the page and the window share it */
const NLB = 'Get the next issue';
const followOk = d => { const b = MAILBOX[(d.mail.split('@')[1] || '').toLowerCase()];
    return DESK ? `<h2 tabindex="-1">Check your inbox</h2><p>Tap the link we sent to <b>${esc(d.mail)}</b> and you are in.</p>${b ? `<a class="b y" href="${b[1]}" target="_blank" rel="noopener">Open ${b[0]}</a>` : ''}<p class="nfs">Nothing there? Look in spam or promotions.</p>`
      : INBOX ? `<h2 tabindex="-1">You are on the list</h2><p>Before the first issue we send <b>${esc(d.mail)}</b> a link to confirm.</p>` : `<h2 tabindex="-1">This is a preview, so nothing was sent</h2><p>Nobody was subscribed. Your choice was the ${d.freq === 'month' ? 'monthly' : 'weekly'} email.</p>`; };
function follow() {
  F ||= {};
  $('main').innerHTML = `<section class="nl dk"><div class="in nlg"><div><p class="ey">Raisable Robotics Atlas · Newsletter</p><h1>The week in robotics, <em>in 5 minutes</em></h1><p class="su">Who raised, who put robots to work, and why it matters to you. Free, in your inbox on ${NLDAY}s.</p>
  <form class="nf" id="fm" novalidate><div class="nfr"><div><label class="sr" for="mail">Your email</label><input id="mail" name="mail" type="email" inputmode="email" autocomplete="email" placeholder="Your email" required aria-describedby="e-mail nfs"></div><button class="b y">${NLB}</button></div><span class="er" id="e-mail"></span>
  <fieldset class="nfq" aria-label="How often"><label><input type="radio" name="freq" value="week" checked><span>Every week</span></label><label><input type="radio" name="freq" value="month"><span>Once a month</span></label></fieldset>
  ${hide({ page: F.h || '', role: role(), consent: 'on' })}<p class="nfs" id="nfs">Unsubscribe anytime. By subscribing you agree to our <a href="https://raisable.vc/privacy.html" target="_blank" rel="noopener">privacy policy</a>.</p></form></div>${NLP()}</div></section>
  <section class="bd"><div class="in"><h2 class="h2">What you will read about</h2><div class="nlw">${[['tcobot', 'Robots at work', 'New pilots and deployments: which robot, at which company, and how it is going.'], ['ccompute', 'Money and deals', 'The rounds, the investors behind them, and who bought whom.'], ['tquadruped', 'New robots and rules', 'Launches worth knowing and the regulation that decides what you can use.'], ['lfleet', 'Events ahead', 'Where the industry meets next, with dates and ticket prices.']].map(([p, h, t]) => `<div>${img(p, 84)}<h3>${h}</h3><p>${t}</p></div>`).join('')}</div></div></section>`;
  wireForm('fm', 'atlas_follow', followOk);
}
function submitEvent() {
  $('main').innerHTML = `<div class="in"><div class="ph"><h1>Submit an event</h1><p class="ld">Free for organizers. We check the date and the price on the event’s own page before it goes on the list.</p></div><div class="fw"><form class="fm" id="fm" novalidate>
  ${inp('ename', 'Name of the event', 'required', 'w')}${inp('eurl', 'Page of the event', 'type="url" inputmode="url" placeholder="https://" required', 'w')}${inp('es', 'First day', `type="date" min="${D.date}" required`)}${inp('ee', 'Last day' + opt, `type="date" min="${D.date}"`)}
  ${chips('mode', 'Format', [['in-person', 'In person'], ['online', 'Online'], ['hybrid', 'In person and online']], ['in-person'], 'radio')}${inp('ecity', 'City and country', 'placeholder="Austin, USA" required')}${sel('etype', 'Type', ['Trade show', 'Summit', 'Science conference', 'Investor event', 'Startup event', 'Hackathon', 'Meetup series'])}
  ${chips('topic', 'Topics', Object.entries(TP))}${chips('for', 'Who is it for?', Object.entries(FOR))}
  ${inp('emin', 'Lowest ticket price, USD', 'type="number" min="0" inputmode="decimal" placeholder="0 if entry is free" required')}${inp('emax', 'Highest ticket price, USD' + opt, 'type="number" min="0" inputmode="decimal"')}
  ${chips('apply', 'Can startups apply to pitch or show?', [['yes', 'Yes'], ['no', 'No']], [], 'radio', 0)}${inp('name', 'Your name', 'autocomplete="name" required')}${inp('mail', 'Your email', 'type="email" inputmode="email" autocomplete="email" placeholder="name@company.com" required')}
  ${CONS('Raisable may email me about this event.')}${NEWSB('Also send me the weekly robotics email. I confirm it with a link in an email.')}<div class="w"><button class="b y">Send for review</button></div></form></div></div>`;
  wireForm('fm', 'atlas_event_submit', d => `${DESK || INBOX ? `<h2 class="h2" tabindex="-1">“${esc(d.ename)}” is ready for review</h2><p class="ld">We compare the date and the price with the event’s own page before it appears in the list.</p>` : `<h2 class="h2" tabindex="-1">This is a preview, so nothing was sent</h2><p class="ld">“${esc(d.ename)}” was not passed on for review and will not appear in the list.</p>`}<a class="b s" href="#events">Back to events</a>`);
  const c = $('#ecity'); $$('[name=mode]').forEach(m => m.addEventListener('change', () => { const on = $('[name=mode]:checked').value === 'online'; c.required = !on; c.closest('div').hidden = on; }));
}
const WHAT = ['A company', 'A pilot or deployment', 'A supplier', 'A round or an investor', 'A key hire', 'A price', 'A job link', 'Something else', 'A message to the team'];
const MSG = WHAT.at(-1);   /* the desk knows these words too: a message needs no public page */
/* what a button of the classic module asks to add → the choice in "What is it about?" */
const ADD = { company: 'A company', contract: 'A pilot or deployment', supplier: 'A supplier', news: 'Something else' };
/* id: the record the edit is for. Without one, SG holds the classic view the reader came from (HOST.suggest, or a link of the shell
   pressed on a classic view). The field of the public page keeps the name "page" for the desk; its id is "link", because div#page
   belongs to the classic module. The hidden field #at carries the address the reader was on. */
function suggest(id) {
  const e = byId.get(id), x = !e && SG || null;
  $('main').innerHTML = `<div class="in"><div class="ph"><h1>${e ? `Suggest an edit for ${esc(e.n)}` : 'Tell us what is missing'}</h1><p class="ld">Every record needs a public page that shows it. For a young company we also need a public page that names its round and an investor.</p></div><div class="fw"><form class="fm" id="fm" novalidate>${x && x.where ? `<p class="w">You are looking at: ${esc(x.where)}.</p>` : ''}${sel('what', 'What is it about?', WHAT, x ? ADD[x.kind] : '')}${inp('link', 'Public page that shows it', 'type="url" inputmode="url" placeholder="https://" required').replace('name="link"', 'name="page"')}<div class="w"><label class="f" for="msg">What should change?<textarea id="msg" name="msg" required aria-describedby="e-msg"></textarea></label><span class="er" id="e-msg"></span></div>${inp('mail', 'Your email', 'type="email" inputmode="email" autocomplete="email" placeholder="name@company.com" required')}${sel('role', 'I am', WHO, role())}${hide({ about: e ? e.n : x ? x.where.slice(0, 120) : '' })}<input type="hidden" id="at" name="at" value="${esc(e ? href(id).slice(1) : x ? x.at : '')}">${CONS('Raisable may email me about this request.')}<div class="w"><button class="b y">Send the edit</button></div></form></div></div>`;
  const w = $('#what'), l = $('#link'), note = () => { const on = w.value === MSG; l.required = !on; l.closest('div').hidden = on; if (on) l.value = ''; $('label[for=msg]').firstChild.textContent = on ? 'Your message' : 'What should change?'; $('#fm button.b.y').textContent = on ? 'Send the message' : 'Send the edit'; };
  w.addEventListener('change', note); note();
  wireForm('fm', 'atlas_suggest_submit', d => (DESK || INBOX) && d.what === MSG ? '<h2 class="h2" tabindex="-1">Your message is with the team</h2><p class="ld">If it needs an answer, we write to the address you gave.</p>' : DESK || INBOX ? '<h2 class="h2" tabindex="-1">Your edit is ready for review</h2><p class="ld">We open the page you added. If it confirms the change, the atlas is updated.</p>' : '<h2 class="h2" tabindex="-1">This is a preview, so nothing was sent</h2><p class="ld">Your edit was not passed on, and no record was changed.</p>');
}
function wireForm(id, ev, ok) {
  const f = document.getElementById(id), all = () => { const o = {}; for (const [k, v] of new FormData(f)) if (k !== 'rb_site') o[k] = k in o ? [o[k], v].flat() : v; return o; };
  /* the field nobody sees: a program that fills every field gives itself away, and its form is not passed on */
  if (!DESK && INBOX) f.insertAdjacentHTML('beforeend', '<input name="rb_site" tabindex="-1" autocomplete="off" aria-hidden="true" data-1p-ignore data-lpignore="true" data-bwignore data-form-type="other" style="display:none">');
  /* what is wrong with one field, in words that say how to fix it */
  const bad = x => {
    const v = x.type === 'checkbox' ? x.checked : x.value.trim(), g = i => { const e = document.getElementById(i); return e ? e.value : ''; };
    if (x.required && !v) return x.id === 'fc' ? 'Tick this box so we can email you' : x.tagName === 'SELECT' ? 'Choose one' : x.type === 'email' ? 'Write your email address' : 'Fill this in';
    if (!v) return '';
    if (x.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Write an address like name@company.com';
    if (x.type === 'url' && !/^https?:\/\/[^\s.]+\.\S+$/.test(v)) return 'Write the full address, starting with https://';
    if (x.id === 'es' && v < D.date) return 'This day has already passed'; if (x.id === 'ee' && g('es') && v < g('es')) return 'The last day is before the first day';
    if (x.type === 'number' && +v < 0) return 'The price cannot be below zero'; if (x.id === 'emax' && g('emin') !== '' && +v < +g('emin')) return 'This is lower than the lowest price';
    return '';
  };
  const show = x => { const t = document.getElementById('e-' + x.id), m = x.closest('[hidden]') ? '' : bad(x); if (t) t.textContent = m; x.setAttribute('aria-invalid', !!m); return m; };
  const group = s => { const n = s.dataset.need, m = $(`[name="${n}"]:checked`, s) ? '' : 'Choose at least one'; document.getElementById('e-' + n).textContent = m; return m; };
  const flds = () => $$('input,select,textarea', f).filter(x => x.type !== 'hidden' && x.name !== 'rb_site' && (!/checkbox|radio/.test(x.type) || x.id === 'fc'));
  f.addEventListener('input', e => { const x = e.target; if (x.getAttribute('aria-invalid') === 'true') show(x); const s = x.closest('[data-need]'); if (s && $('.er', s).textContent) group(s); });
  f.addEventListener('focusout', e => { const x = e.target; if (x.id && x.value && flds().includes(x)) show(x); });
  f.addEventListener('submit', e => {
    e.preventDefault(); const wrong = [...flds().filter(show), ...$$('[data-need]', f).filter(group).map(s => $('input', s))].sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
    if (wrong.length) { wrong[0].focus(); return; }
    const d = all();
    /* counted only after the desk has taken it. The newsletter has a name of its own, so that a reader is not mixed with an event or an edit */
    const done = () => { track(ev === 'atlas_follow' ? 'newsletter_signup' : ev, { type: ev, ...(id === 'fp' ? { label: 'window' } : {}), ...(d.freq ? { freq: d.freq === 'month' ? 'monthly' : 'weekly' } : {}), ...(d.programs ? { newsletter: 'yes' } : {}) }); const b = document.createElement('div'); b.className = 'ok'; b.innerHTML = ok(d); f.replaceWith(b); $('h2', b).focus(); b.scrollIntoView({ block: 'center' }); };
    if (!DESK && !INBOX) return done(); const trap = !DESK && f.elements.rb_site && f.elements.rb_site.value ? 1 : 0; const btn = $('button.b:not(.s)', f), er = $('#fe') || btn.parentNode.appendChild(Object.assign(document.createElement('p'), { id: 'fe', className: 'er', role: 'alert' })); const was = btn.textContent; btn.disabled = true; btn.textContent = 'One moment'; er.textContent = '';
    (DESK ? post : inbox)({ ...d, type: ev, ...(trap ? { filled_by_a_program: 'perhaps: the field people do not see was filled' } : {}) }).then(done, x => { btn.textContent = was; track('form_error', { type: ev, reason: x.desk ? 'refused' : 'network' }); er.textContent = x.desk && x.message ? x.message : 'It did not go through. Your text is still here, so try again, or write to ops@raisable.vc.'; btn.disabled = false; });
  });
}
const startFollow = () => {
  F = { h: TOK(location.hash.slice(1)) };
  track('atlas_follow_open', { page: F.h }); if (location.hash === '#follow') follow(); else location.hash = '#follow';
};

/* ---------- the window of the newsletter ----------
   It asks once, and only somebody who reads: 40 seconds with the page in view, two and a half screens scrolled in all, more than
   half a screen on this view, and then a pause in the scrolling. Never over a form, the 3D lab, an open menu, search or dialog,
   and not for a visit that came from an email of ours. Closed once: silent for 30 days. Closed twice: for half a year. Subscribed:
   for good. On a wide screen it is a dialog over the page; on a phone a sheet at the bottom that leaves the page free to scroll
   (Google lowers pages whose window covers the text on a phone). The numbers are ours to change: see newsletter_window_* in the
   statistics. */
const NP = (() => {
  const K = 'rb_nl', DAY = 864e5, SEC = 40; let mem = {}, sec = 0, all = 0, view = 0, y = 0, pause = 0, shownNow = 0, d = null;
  const get = () => { try { return JSON.parse(localStorage.getItem(K)) || mem; } catch (e) { return mem; } }, put = o => { mem = o; try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  const may = () => { const o = get(); return !shownNow && !o.on && !(o.n && Date.now() - o.t < (o.n > 1 ? 180 : 30) * DAY) && !/[?&]utm_medium=email\b/.test(location.search); };
  const free = () => !/^#?(follow|submit-event|suggest|compare|confirm-|stop-|hold-)/.test(location.hash) && !document.querySelector('dialog[open]') && $('.hd').dataset.m !== '1' && !document.activeElement.matches('input,textarea,select') && !(shown === 'classic' && $('#lab').offsetParent);
  const shut = no => { if (!d) return; const x = d; d = null; if (no) { const o = get(); if (!o.on) { put({ n: (o.n || 0) + 1, t: Date.now() }); track('newsletter_window_closed', { label: no }); } } if (x.open) x.close(); x.remove(); };
  const open = () => {
    shownNow = 1; const a = sample()[0], n = a && new Date(a.d) > Date.now() - 21 * DAY ? a : null, wide = innerWidth > 700; d = document.createElement('dialog'); d.className = 'np nl dk'; d.setAttribute('aria-labelledby', 'np-h');
    d.innerHTML = `<button class="npx" type="button" aria-label="Close" data-no="cross"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m3 3 12 12M15 3 3 15"/></svg></button><h2 id="np-h" tabindex="-1">The week in robotics, <em>in 5 minutes</em></h2><p class="npl">Who raised, who put robots to work, and why it matters to you.</p>${n ? `<p class="npt"><small>Top story, ${fd(n.d)}</small>${esc(n.t)}</p>` : ''}
    <form class="nf" id="fp" novalidate><div class="nfr"><div><label class="sr" for="npm">Your email</label><input id="npm" name="mail" type="email" inputmode="email" autocomplete="email" placeholder="Your email" required aria-describedby="e-npm np-s"></div><button class="b y">${NLB}</button></div><span class="er" id="e-npm"></span>${hide({ freq: 'week', page: TOK(location.hash.slice(1)), role: role(), consent: 'on' })}<p class="nfs" id="np-s">Free, every ${NLDAY}. Unsubscribe anytime. By subscribing you agree to our <a href="https://raisable.vc/privacy.html" target="_blank" rel="noopener">privacy policy</a>.</p></form><button class="npn" type="button" data-no="no thanks">No thanks</button>`;
    $('.ra').append(d); wireForm('fp', 'atlas_follow', x => { d.classList.add('got'); $('.npn', d).textContent = 'Back to the atlas'; return followOk(x); });
    d.addEventListener('click', e => { const b = e.target.closest('[data-no]'); if (b) shut(b.dataset.no); else if (e.target === d && wide) { const q = d.getBoundingClientRect(); if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) shut('outside'); } });
    d.addEventListener('cancel', e => { e.preventDefault(); shut('escape'); }); d.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut('escape'); } });
    if (wide) { d.showModal(); $('h2', d).focus({ preventScroll: true }); } else { const f = document.activeElement; d.show(); if (f && f !== document.body) f.focus({ preventScroll: true }); else document.activeElement.blur(); }
    track('newsletter_window_shown', { page: TOK(location.hash.slice(1)) });
  };
  const ask = () => { if (sec >= SEC && all > innerHeight * 2.5 && view > innerHeight * .6 && may() && free()) open(); };
  setInterval(() => { if (document.visibilityState === 'visible' && sec < SEC) sec++; }, 1000);
  addEventListener('scroll', () => { const a = Math.max(0, scrollY - y); y = scrollY; if (a < innerHeight * 2) { all += a; view += a; } clearTimeout(pause); pause = setTimeout(ask, 700); }, { passive: true });
  /* another view: the window goes without counting as a no */
  return { joined: () => put({ on: 1 }), moved: () => { view = 0; y = scrollY; clearTimeout(pause); shut(); } };
})();

/* ---------- start page ---------- */
const AR = { logistics: ['warehouses', 'logistics'], auto: ['car plants', 'auto'], electronics: ['electronics plants', 'electronics'], manufacturing: ['other factories', 'manufacturing'], food: ['food and restaurants', 'food'], health: ['healthcare', 'health'], labs: ['pharma and labs', 'labs'], construction: ['construction', 'construction'], energy: ['energy and mining', 'energy'], agri: ['agriculture', 'agri'], retail: ['retail', 'retail'], buildings: ['buildings and hotels', 'buildings'], defense: ['defense', 'defense'] };
const SAY = {
  corporate: ['a corporation', { proof: ['robots already at work', i => `deployments--ind-${i}--k-deployment--k-contract`], find: ['companies with a named pilot or customer', i => `companies--ind-${i}--pf-1`], all: ['every robot company', i => `companies--ind-${i}`] }],
  founder: ['a startup', { buyers: ['corporations that test or use robots', i => `corporates--ind-${i}`], pilots: ['pilots with robots', i => `deployments--ind-${i}--k-pilot`], funds: ['investors in robot companies', i => `investors--l-${{ logistics: 11, manufacturing: 10, auto: 10, health: 9, retail: 9, home: 9 }[i] || 12}`], money: ['companies by newest round', i => `rounds--ind-${i}`] }, [['What a start costs, layer by layer', 'startup']]],
  investor: ['a fund', { raised: ['companies by newest round', i => `companies--ind-${i}--s-round`], traction: ['companies with a named pilot or customer', i => `companies--ind-${i}--pf-1`], moves: ['updates of the last 3 months', i => `news--t-3--ind-${i}`] }],
  researcher: ['a research team', { use: ['pilots, deployments and partnerships', i => `deployments--ind-${i}`], cos: ['every company', i => `companies--ind-${i}--s-name`] }, [['AI models compared', 'models'], ['Glossary', 'terms']]],
};
let A = { r: 'corporate', q: 'proof', a: 'logistics' };
/* an address is typed by anybody: "constructor" or "__proto__" in it must not be found in a table as if it were a key */
const has = (t, k) => Object.prototype.hasOwnProperty.call(t, k);
const parse = h => { const [v, ...r] = h.split('--'); const o = {}; for (const x of r) { const i = x.indexOf('-'); o[i < 0 ? x : x.slice(0, i)] = i < 0 ? 1 : x.slice(i + 1); } return [v, o, r]; };
function setS(v, o, r = []) {
  const c = L[v]; S = { v, f: {}, q: typeof o.q === 'string' ? o.q.replace(/-/g, ' ') : '', s: typeof o.s === 'string' && has(c.s, o.s) ? o.s : '', n: 30, o: 0 }; if (v === 'stack' && 'by' in o) S.s = 'by';
  const all = Object.create(null); for (const x of r) { const i = x.indexOf('-'); if (i > 0) (all[x.slice(0, i)] ||= []).push(x.slice(i + 1)); }
  for (const [k, , op, g, mu] of c.f) if (all[k]) { const os = op ? Object.keys(op) : [...new Set(c.rows().flatMap(x => g(x)))], a = all[k].map(z => os.find(x => slug(x) === slug(z))).filter(Boolean); if (a.length) S.f[k] = mu ? [...new Set(a)] : a.slice(0, 1); }
}
/* a long choice (class lg) may wrap on a phone, so the sentence never makes the page scroll sideways */
const slc = (id, on, o, t) => `<label class="sl${t.length > 22 ? ' lg' : ''}"><span>${esc(t)}</span><svg width="16" height="10" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m2 2 6 6 6-6"/></svg><select id="${id}" aria-label="${{ sr: 'You are with', sq: 'You want to see', sa: 'Industry' }[id]}">${o.map(([v, x]) => `<option value="${v}"${v === on ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
function ask() {
  const R = SAY[A.r]; if (!R[1][A.q]) A.q = Object.keys(R[1])[0]; const h = R[1][A.q][1](AR[A.a][1]), [v, o, rr] = parse(h); setS(v, o, rr); const c = L[v], all = found(c), top = all.slice(0, 5);
  $('#as').innerHTML = `I am with ${slc('sr', A.r, Object.entries(SAY).map(([k, x]) => [k, x[0]]), R[0])}. Show me ${slc('sq', A.q, Object.entries(R[1]).map(([k, x]) => [k, x[0]]), R[1][A.q][0])} in ${slc('sa', A.a, Object.entries(AR).map(([k, x]) => [k, x[0]]), AR[A.a][0])}.`;
  $('#an').innerHTML = `<div class="hh"><span role="status">${pl(all.length, c.one, c.many)}</span></div>${top.length ? top.map(x => `<div class="r ${c.cls}">${c.r(x)}</div>`).join('') : '<p class="em">Nothing published here yet. Choose another industry.</p>'}${(a => a ? `<div class="ab">${a}</div>` : '')(`${all.length > 5 ? `<a class="b" href="#${h}">See all ${n0(all.length)}</a>` : ''}${(R[2] || []).map(([t, l]) => `<a class="b s" href="#${l}">${t}</a>`).join('')}`)}`;
  $$('#an .ck').forEach(e => e.remove());
  for (const [i, k] of [['sr', 'r'], ['sq', 'q'], ['sa', 'a']]) $('#' + i).onchange = e => { A[k] = e.target.value; A.t = 1; ask(); $('#' + i).focus(); track('atlas_question', { ...A }); };
}
/* The places entrance of the start page (spec A2): the seven places where robots work, and the hands and parts up close, as picture cards.
   No 3D is drawn here. When the reader reaches for a card (pointer, keyboard or finger) the classic files and the 3D engine start to load,
   and after a quiet moment on the start page the browser is told to fetch the classic files ahead of the first click */
const PLACE = /^(factory|warehouse|home|lab|plant|street|air)$/;
const entrance = () => {
  const cp = (D.cx || []).filter(x => x.t === 'comp').length || 13, card = (h, p, n, w) => `<a href="#${h}"><img src="img/a/n-${p}.webp" alt="" width="200" height="150"><b>${esc(n)}</b><small>${w}</small></a>`;
  return `<div class="en" data-entrance="env"><p>Pick a place. See its robots in 3D, their parts and suppliers.</p><nav class="un" aria-label="Places where robots work">${(D.places || []).map(p => card('robots-' + p.k, PLACE.test(p.k) ? p.k : 'all', p.n, p.c ? pl(p.c, 'robot') : 'Robots in 3D')).join('')}${card('hands', 'hands', 'Hands and parts, up close', `${pl((D.hands || []).length, 'hand')}, ${pl(cp, 'part')}`)}</nav></div>`;
};
let warmed = 0, ahead = 0;
const warm = () => { if (!warmed++) { H.load(); H.engine(); } };
const prefetch = () => {
  if (ahead++) return; const nc = navigator.connection; if (nc && (nc.saveData || /2g|3g/.test(nc.effectiveType || ''))) return; const go = () => { if (api || warmed || !$('main [data-entrance]')) { ahead = 0; return; } for (const k of ['css', 'data', 'ui', 'engine']) document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: H.FILES[k] })); };
  setTimeout(() => window.requestIdleCallback ? requestIdleCallback(go, { timeout: 4000 }) : go(), 1500);
};
/* the five groups of the 13 layers, as the diagram at #layers draws them (classic/src/53-data-layers.js); their pictures are img/a/g0..g4.webp */
/* "What is in the atlas": one card per menu item, in the order of the menu (the table GROUPS of host.js). For each item: the line that says
   what is there, its picture in img/a where one exists, the number counted from the data when the page is drawn (n, one, many), and the
   pages of the item that are not in its row of tabs. The pages of a card are the tabs of its group; a tab named like the item is the card itself */
const SEC = {
  robots: ['Robots in 3D by the place where they work, with their parts and suppliers.', 'g2', () => [RB.length, 'robot in 3D', 'robots in 3D'], [['hands', H.LABEL.hands], ['inside', H.LABEL.inside]]],
  layers: ['How the industry fits together, from the training cloud to the integrator.', 'n-all', () => [D.layers.length, 'layer', 'layers']],
  companies: ['Robot makers, their suppliers and the software around them.', 'n-companies', () => [L.companies.rows().length, 'company', 'companies']],
  corporates: ['Who already tests or runs robots, and which role to ask for.', 'n-contracts', () => [cnt.corporates(), 'corporation', 'corporations']],
  parts: ['What robot makers buy, what it costs and who supplies it.', 'n-parts', () => [D.parts.length, 'part', 'parts']],
  investors: ['Who funds robotics, with the latest rounds and acquisitions.', 'n-investors', () => [L.investors.rows().length, 'investor', 'investors']],
  events: ['Trade shows, summits, science conferences and investor days.', '', () => [D.evs.length, 'event', 'events'], [['submit-event', 'Submit an event']]],
  jobs: ['Open roles from the companies’ own job boards.', '', () => [D.cos.reduce((s, c) => s + (c.j || 0), 0), 'open job', 'open jobs']],
  news: ['Rounds, pilots, contracts, acquisitions and key hires of the last 12 months.', '', () => [feed.length, 'news item', 'news items']],
  terms: ['The words of the industry, each explained in a sentence or two.', '', () => [D.terms.length, 'term', 'terms']],
};
const secCards = () => Object.entries(H.GROUPS).map(([k, g]) => {
  const [w, p, num, more = []] = has(SEC, k) ? SEC[k] : [g.d || '', '', null], [n, one, many] = num ? num() : [], to = [...g.tabs.filter(t => t[1] !== g.n), ...more];
  return `<div class="wc${p ? ' wp' : ''}">${p ? `<img src="img/a/${p}.webp" alt="" width="72" height="54" loading="lazy">` : ''}<h3><a href="#${k}">${esc(g.n)}</a></h3>${num ? `<p class="wn"><b>${n0(n)}</b> ${n === 1 ? one : many}</p>` : ''}<p class="wx">${esc(w)}</p>${to.length ? `<p class="wk">${to.map(([h, t]) => `<a href="#${h}">${esc(t)}</a>`).join('')}</p>` : ''}</div>`;
}).join('');
/* "Where the Bay Area builds robots": the picture img/a/map.webp is a still of the map view. The number and the cities are counted from
   core.cos[].mp and .bay, which build.cjs takes from the table of the map itself, so they are the numbers the map prints. A city opens
   the map on that city (#map-<city>, the address classic/src/map/2-map.js reads); without such data there is no number and no chip */
const mapBlock = () => {
  const on = D.cos.filter(c => c.mp && c.bay), m = new Map(); for (const c of on) m.set(c.bay, (m.get(c.bay) || 0) + 1);
  const top = [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6);
  return `<section class="md"><div class="in mb"><figure class="mf"><a href="#map"><img src="img/a/map.webp" alt="Map of the San Francisco Bay Area with a dot for each robotics company" width="1200" height="839" loading="lazy"></a><figcaption>Map data © ${ext('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors')}</figcaption></figure><div><h2 class="h2">Where the Bay Area builds robots</h2><p class="ld">${on.length ? `${pl(on.length, 'company', 'companies')} of the atlas with an office between San Francisco and San Jose.` : 'The companies of the atlas with an office between San Francisco and San Jose.'}</p><p class="ld">A dot stands only on an address the company has published. Pick one to see what it makes, its last round and who works next door.</p><a class="b" href="#map">Open the map</a>${top.length ? `<nav class="tg" aria-label="Largest cities on the map">${top.map(([n, k]) => `<a href="#map-${slug(n)}">${esc(n)}<small>${n0(k)}</small></a>`).join('')}</nav>` : ''}</div></div></section>`;
};
const LG5 = [['Training', [1, 5, 6, 7]], ['Hardware', [2, 3, 4]], ['Robots', [9]], ['On the job', [10, 11, 12]], ['Launch and care', [13, 8]]];
/* "How companies connect" on the start page: every company with suppliers, users and backers on record, the best known links first */
const chainSides = id => { const c = byId.get(id); if (!c || c._k !== 'co') return [0, 0, 0]; const u = new Set([...depsOf(id).filter(d => d.k !== 'ended' && !d.own).flatMap(d => d.to.length ? d.to.map(t => t[1]) : [d.b]), ...(supBy.get(id) || []).map(x => x.m), ...(c.ub || []).map(x => x.n)]); return [new Set((supOf.get(id) || []).map(x => x.b || x.bn)).size, u.size, new Set((dealOf.get(id) || []).map(d => d.i)).size]; };
const chainHas = id => { const [a, b] = chainSides(id); return a + b > 0; };
const cxW = t => Math.min(t[0], 5) + Math.min(t[1], 5) + Math.min(t[2], 3);
let LK2 = null; const linked = () => LK2 || (LK2 = D.cos.map(c => [c, chainSides(c.id)]).filter(([, [a, b, v]]) => a >= 2 && b >= 2 && v).sort((x, y) => cxW(y[1]) - cxW(x[1]) || x[0].n.localeCompare(y[0].n)).map(x => x[0]));
/* show one company in that block: the chain, the pressed name in the strip brought into sight, the count and the link to its page */
function cxShow(id) {
  const c = byId.get(id), box = $('#chain'); if (!c || !box) return; box.innerHTML = chain(id); wireAll();
  const a = linked(), i = a.indexOf(c), st = $('#cxs'); $$('[data-ex]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ex === id));
  const on = st && $('[aria-pressed=true]', st); if (on) st.scrollTo({ left: on.offsetLeft - st.offsetLeft - (st.clientWidth - on.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('#cxn').textContent = i < 0 ? 'Your pick' : `${i + 1} of ${a.length}`; const o = $('#cxo'); o.href = href(id); o.textContent = 'Open the page of ' + c.n;
}
const cxStep = d => { const a = linked(), on = $('#cxs [aria-pressed=true]'), i = on ? a.findIndex(c => c.id === on.dataset.ex) : d > 0 ? -1 : 0; if (a.length) cxShow(a[(i + d + a.length) % a.length].id); };
function start(p) {
  if (p && has(SAY, p)) A.r = p; const nx = D.evs.filter(e => e.s).sort((a, b) => (b.hl || 0) - (a.hl || 0) || a.s.localeCompare(b.s)).slice(0, 5), nj = D.cos.reduce((s, c) => s + (c.j || 0), 0);
  /* the three headlines of the editors come first, each with the line that says why it matters; then the newest of everything else */
  const tops = feed.filter(n => n.top).slice(0, 3), chg = [...tops, ...feed.filter(n => !n.top).slice(0, 5 - tops.length)], cx = linked(), k3 = RB.filter(r => r.k3), ly = n => (D.layers.find(l => l.l === n) || {}).n || LY[n];
  const nd = D.deps.filter(d => !d.own && ['pilot', 'deployment', 'contract'].includes(d.k)).length; const cq = (t, h) => { const [v, o, r] = parse(h); if (has(L, v) && !L[v].load) { const k = S; setS(v, o, r); const n = found(L[v]).length; S = k; return `<a href="#${h}">${t}<small>${n0(n)}</small></a>`; } return `<a href="#${h}">${t}</a>`; };
  $('main').innerHTML = `<section class="he dk"><div class="in hg"><div class="ht"><p class="ey">Robotics Industry Atlas</p><h1>Who builds robots, who uses them and <em>who funds them</em></h1></div><p class="su">${n0(L.companies.rows().length)} companies, ${n0(nd)} pilots, deployments and contracts, ${n0(D.parts.length)} parts, ${n0(RB.length)} robots in 3D. Free to use, and records link to their source.</p><div class="se" id="hs">${sbox('hq')}</div>${entrance()}<div class="try"><span>For example</span>${[['truck unloading', 'companies--ta-truck-unloading'], ['who uses NVIDIA', 'stack--q-nvidia--s-by'], ['robot hands under $10,000', 'parts--c-hands-and-grippers--mx-10000'], ['free events', 'events--p-free']].map(([t, h]) => `<a href="#${h}">${t}</a>`).join('')}</div><p class="hb"><button class="b y" data-follow="">Get the week in robotics</button></p></div></section>
  <section class="bd"><div class="in"><h2 class="h2">What is in the atlas</h2><div class="wa">${secCards()}</div></div></section>
  ${mapBlock()}
  <section class="qb"><div class="in"><h2 class="sr rq">Ask by role</h2><p class="as" id="as"></p><div class="an" id="an"></div></div></section>
  <section class="bd"><div class="in"><h2 class="h2">How companies connect</h2><p class="ld" style="color:var(--mu)">Pick a company to see who supplies it, who uses it and who backed it. ${pl(cx.length, 'company', 'companies')} have all three on record, and every company page draws the same picture.</p><div class="kx"><button class="kxa" data-cx-go="-1" aria-label="Previous company"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m11 3-6 6 6 6"/></svg></button><div class="kxs" id="cxs" role="group" aria-label="Companies">${cx.map((c, n) => `<button class="b s" data-ex="${c.id}" aria-pressed="${!n}">${esc(c.n)}</button>`).join('')}</div><button class="kxa" data-cx-go="1" aria-label="Next company"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 3 6 6-6 6"/></svg></button><span class="kxn" id="cxn" aria-live="polite">1 of ${cx.length}</span></div><div id="chain">${cx.length ? chain(cx[0].id) : ''}</div><div class="more" style="border:0"><a class="b s" id="cxo" href="${cx.length ? href(cx[0].id) : '#companies'}">Open the page of ${cx.length ? esc(cx[0].n) : 'a company'}</a><label class="kxf"><span>Or type any company</span><input id="cxq" list="cxl" placeholder="Company name" autocomplete="off"><datalist id="cxl">${D.cos.filter(c => chainHas(c.id)).map(c => `<option value="${esc(c.n)}">`).join('')}</datalist></label></div></div></section>
  <section class="bd"><div class="in two eq"><div><h2 class="h2">Latest news</h2>${chg.map(n => `<div class="r" style="grid-template-columns:104px minmax(0,1fr)"><div class="sm">${fd(n.d)}<br>${NK[n.k]}</div><div><p class="nm">${newsT(n)}</p><small class="c2">${esc(n.w)}</small><small>${src(n.u)}</small></div></div>`).join('')}<div class="more"><a class="b s" href="#news">All news</a><button class="b s" data-follow="">Get the week in robotics</button></div></div><div><h2 class="h2">Next events</h2>${nx.map(e => `<div class="r" style="grid-template-columns:104px minmax(0,1fr)"><div class="sm"><b>${edate(e)}</b></div><div>${ext(e.url, esc(e.n), 'nm t x')}<small class="c2">${esc([e.city, e.cc].filter(Boolean).join(', '))}. ${eprice(e)}</small></div></div>`).join('')}<div class="more"><a class="b s" href="#events">All events</a><a class="b s" href="#submit-event">Submit an event</a></div></div></div></section>
  <section class="md"><div class="in"><h2 class="h2">Take a robot apart</h2><p class="ld" style="color:var(--mu)">${n0(k3.length)} of the ${n0(RB.length)} robots in full detail. Click a part to see who supplies it and what a similar one costs.</p>${robCards(k3).replace('"rb"', '"rb k"')}<div class="more" style="border:0"><a class="b s" href="#robots">All places</a></div></div></section>
  <section class="bd fit"><div class="in"><h2 class="h2">How the industry fits together</h2><p class="ld">${pl(D.layers.length, 'layer')} in five groups, from the cloud where models are trained to the company that installs the robot.</p><div class="gp">${LG5.map(([n, ls], i) => `<a href="#layers"><img src="img/a/g${i}.webp" alt="" width="640" height="372" loading="lazy"><span><b>${n}</b><small>${esc(ls.map(ly).join(', '))}</small></span></a>`).join('')}</div><div class="more" style="border:0"><a class="b s" href="#layers">Open the layers</a><a class="b s" href="#terms">Glossary, ${pl(D.terms.length, 'term')}</a></div></div></section>
  <section class="md"><div class="in"><h2 class="h2">Go straight to it</h2><div class="qs"><div><h3>Corporations</h3>${cq('Robots for the warehouse', 'companies--un-logistics')}${cq('Robots for production', 'companies--un-production')}${cq('Three customers or more', 'companies--pf-3')}${cq('Bay Area map', 'map')}</div><div><h3>Founders</h3>${cq('Corporations with a startup program', 'corporates--w-pr')}${cq('Funds active in the last year', 'investors--a-1')}${cq('Who buys robotics companies', 'acquisitions')}${cq('Startup budget calculator', 'startup')}</div><div><h3>Investors</h3>${cq('Rounds, newest first', 'rounds')}${cq('Last raised over 18 months ago', 'companies--rd-18')}${cq('Key hires', 'news--k-hire')}${cq('How the industry fits together', 'layers')}</div><div><h3>Researchers and job seekers</h3>${cq('Who uses which parts', 'stack')}${cq('Science conferences', 'events--y-science')}${cq('AI models compared', 'models')}<a href="#jobs">Open jobs<small>${n0(nj)}</small></a></div></div></div></section>`;
  ask(); wireSearch($('#hs'));
  const en = $('main [data-entrance]'); for (const t of ['pointerenter', 'focusin', 'touchstart']) en.addEventListener(t, e => { if (e.target.closest && e.target.closest('a')) warm(); }, { capture: true, passive: true });
  prefetch();
}

/* ---------- how we check it: the eight notes of the classic atlas, with the counts of today's data ---------- */
function why() {
  const nd = D.deps.filter(d => !d.own && ['pilot', 'deployment', 'contract'].includes(d.k)).length;
  const N = [
    ['Where the data comes from', `Company pages, press releases, filings, stores and press reports. The data was collected up to ${fd(D.date)}. Each record links to its source. “Press report” means the maker has not confirmed it.`],
    ['What can be wrong', 'Suppliers, prices and rounds change, and some amounts are converted from other currencies. Budget figures are our estimates. Check the source before you act on a number.'],
    ['Which startups get in', 'We list a startup once it has raised a round and at least one investor is named on a public page. Makers of the robots and parts shown here are listed for their products. A company without such a page is marked “Funding not confirmed”.'],
    ['Who makes it', 'Raisable. We run robotics events in Silicon Valley for founders, corporate teams and investors. A person checks every change before it goes into the atlas.'],
    ['Not advice', 'This is a free educational resource. It is not investment, legal or purchasing advice, and a listing is not a recommendation.'],
    ['No affiliation', 'The companies listed here did not pay for a place and did not approve this page. Names and trademarks belong to their owners.'],
    ['About the 3D models', 'We drew simplified models for learning. They show where parts sit, not exact dimensions or the makers’ CAD.'],
    ['Is your company here?', 'Open <a class="t" href="#suggest">Suggest an edit</a> and say what to correct, or write to <a class="t" href="mailto:ops@raisable.vc">ops@raisable.vc</a>.'],
  ];
  $('main').innerHTML = `<div class="in"><div class="ph"><h1>How we check it</h1><p class="ld">${n0(RB.length)} robots in 3D, ${n0(L.companies.rows().length)} companies, ${n0(nd)} pilots, deployments and contracts. Free to use.</p></div><div class="wl">${N.map(([w, a]) => `<div class="r g2"><div><b class="nm">${w}</b></div><div><p>${a}</p></div></div>`).join('')}</div></div>`;
}
/* ---------- search ---------- */
const MAG = '<svg width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 5.5 5.5"/></svg>';
const sbox = id => `${MAG}<input id="${id}" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="${id}-l" aria-label="Search the atlas" placeholder="${innerWidth < 560 ? 'Company, robot or part' : 'Company, corporation, robot, part or investor'}"><div class="sg" id="${id}-l" role="listbox" hidden></div>`;
let IX = null;
/* the lists of the shell. The pages of the classic module (Environments, Layers, Glossary, Startup budget and the others) come from atlasHost.rows */
const PG = [['Acquisitions', 'Who buys robotics companies', 'acquisitions', 'm&a merger exit buyout bought sold acquirer'], ['Funding rounds', 'Newest rounds first', 'rounds', 'raised series seed funding investment'], ['Investors', 'Who funds robotics', 'investors', 'vc fund venture capital backer'], ['Corporations that use robots', 'Whom to approach and how', 'corporates', 'corporates enterprise buyer customer'], ['Pilots and deployments', 'Which robot works where', 'deployments', 'poc proof of concept trial customer case study partnership'], ['Parts and prices', 'What robot makers buy', 'parts', 'component cost price buy order'], ['Who uses which parts', 'Suppliers of each robot maker', 'stack', 'supply chain bom bill of materials component supplier'], ['Events', 'By topic, audience and price', 'events', 'conference summit expo trade show fair meetup'], ['Free events', 'Free entry', 'events--p-free', 'conference summit expo'], ['Submit an event', 'Free for organizers', 'submit-event', 'add event'], ['Jobs', 'Open roles with a link to apply', 'jobs', 'career hiring vacancy work role'], ['News', 'What changed in the last 12 months', 'news', 'news changes latest'], ['Key hires', 'Who joined whom', 'news--k-hire', 'people hire ceo cto joined'], ['Newsletter', 'The week in robotics by email', 'follow', 'newsletter subscribe digest'], ['How we check it', 'Sources, dates and what can be wrong', 'why', 'about sources method data check']];
function ix() {
  if (IX) return IX; const o = []; const add = (g, n, w, h, x = '', p = 0) => o.push({ g, n, w, h, s: slug(n), t: ' ' + slug(n).replace(/-/g, ' '), x: ' ' + slug(x).replace(/-/g, ' '), p });
  for (const [n, w, h, x] of PG) add('Lists', n, w, '#' + h, x, 9);
  { const m = {}; for (const p of D.parts) m[p.c] = (m[p.c] || 0) + 1; for (const k in m) add('Lists', k, `${pl(m[k], 'item')} with prices or suppliers`, '#parts--c-' + slug(k), 'parts price supplier', 14); }
  for (const c of D.cos) add('Companies', c.n, c.d || c.p || LY[c.l], href(c.id), [c.p, c.d, (c.ta || []).map(t => TA[t])].flat().join(' '), custN(c.id) + (c.full ? 3 : 0));
  for (const c of D.corps) add('Corporations', c.n, co2(c).length ? `Works with ${pl(co2(c).length, 'robot company', 'robot companies')}` : IND[c.ind] || '', href(c.id), IND[c.ind] || '', co2(c).length + (c.full ? 4 : 0));
  for (const v of D.invs) if (dealBy.has(v.id)) add('Investors', v.n, `${pl(dealBy.get(v.id).length, 'robotics deal')}`, href(v.id), v.angle || '', dealBy.get(v.id).length);
  /* the classic views, all from core.json (host.js): places and factory types, robots, hands and parts in 3D, layers and their budgets,
     AI models and benchmarks, buying guides, glossary. A robot that works in two places is found once */
  for (const r of H.rows({ ...D, robots: RB })) add(...r);
  for (const [k, t] of Object.entries(TA)) { const n = D.cos.filter(c => (c.ta || []).includes(k)).length; if (n) add('Tasks', t, pl(n, 'company', 'companies'), '#companies--ta-' + k, '', 8); }
  for (const [k, t] of Object.entries(IND)) add('Industries', t, `${pl(D.cos.filter(c => c.ind.includes(k)).length, 'company', 'companies')}`, '#companies--ind-' + k, '', 4);
  for (const [k, t] of Object.entries(LY)) add('Product types', t, pl(D.cos.filter(c => LS(c).includes(+k)).length, 'company', 'companies'), '#companies--l-' + k, '', 4);
  for (const p of D.parts) add('Parts', p.n, p.eur ? '€' + p.eur.toFixed(2) : p.usd ? price(p.usd) : p.usd === 0 || isFree(p) ? 'Free' : 'No public price', '#parts--q-' + slug(p.n), p.mn + ' ' + p.w + ' ' + p.c, 1);
  for (const e of D.evs) add('Events', e.n, [edate(e), e.city].filter(Boolean).join(', '), '#events--q-' + slug(e.n), e.top.map(t => TP[t]).join(' ') + ' ' + e.city, 2);
  return IX = o;
}
/* a sentence turned into a filtered list: "series B warehouse robots", "robot hands under $10,000", "who uses NVIDIA" */
const RX = {
  ind: { auto: /\b(car (plants?|makers?)|carmakers?|automotive)\b/, electronics: /\b(electronics|semiconductors?|chip plants?)\b/, food: /\b(food|restaurants?|kitchens?)\b/, health: /\b(hospitals?|healthcare|clinics?|medical)\b/, labs: /\b(labs?|laborator\w+|pharma)\b/, construction: /\b(construction|building sites?)\b/, energy: /\b(energy|mining|oil|gas|solar|utilit\w+)\b/, agri: /\b(farms?|farming|agricultur\w+|orchards?|crops?)\b/, retail: /\b(retail\w*|supermarkets?|grocer\w*)\b/, defense: /\b(defen[sc]e|military)\b/, buildings: /\b(hotels?|office buildings?)\b/, home: /\b(homes?|households?)\b/, manufacturing: /\b(factor(y|ies)|manufacturing)\b/ },
  un: { logistics: /\b(warehouses?|warehousing|logistics|fulfil\w*)\b/ },
  l: { 9: /\bhumanoids?\b/, 4: /\b(hands?|grippers?|actuators?|motors?)\b/, 3: /\b(sensors?|lidars?|cameras?)\b/, 7: /\b(ai models?|foundation models?|vla)\b/, 6: /\bsimulat\w+/, 5: /\b(training data|data collection|teleoperat\w+)\b/, 10: /\b(cobots?|robot arms?|work ?cells?)\b/, 12: /\b(drones?|field robots?)\b/, 8: /\b(fleet|robot software)\b/, 13: /\b(integrators?|rental|raas)\b/, 1: /\b(gpus?|cloud)\b/ },
  rg: { Bay: /\b(bay area|silicon valley|san francisco)\b/, US: /\b(usa|united states|america|american)\b/, Europe: /\beurop\w+/, Asia: /\basian?\b/ },
  c: { 'hands-and-grippers': /\b(hands?|grippers?)\b/, 'motors-and-joints': /\b(motors?|actuators?|joints?)\b/, sensors: /\b(sensors?|lidars?|cameras?)\b/, computers: /\b(computers?|jetson|chips?)\b/, batteries: /\bbatter\w+/, arms: /\barms?\b/, 'mobile-bases-and-humanoids': /\b(humanoids?|mobile bases?)\b/ },
  f: { founder: /\b(founders?|startups?)\b/, investor: /\b(investors?|funds?|vcs?)\b/, corporate: /\bcorporat\w+/, researcher: /\bresearch\w*/, engineer: /\bengineers?\b/ },
  t: { humanoids: /\bhumanoids?\b/, drones: /\bdrones?\b/, warehouse: /\b(warehouse|logistics)\b/, medical: /\b(medical|surg\w+|health\w*)\b/, agri: /\b(farm\w*|agricultur\w*)\b/, construction: /\bconstruction\b/, 'physical-ai': /\bphysical ai\b/, defense: /\bdefen[sc]e\b/ },
};
/* places and layers in a sentence: "robots in a warehouse", "budget for sensors" */
const PLX = { factory: /\b(factory|factories|assembly lines?|(car|auto) plants?)\b/, warehouse: /\b(warehouses?|fulfil\w* cent\w+|distribution cent\w+)\b/, home: /\b(homes?|houses?|households?)\b/, lab: /\b(labs?|laborator\w+)\b/, plant: /\b(industrial( sites?)?|plants?|mines?|refiner\w+|construction sites?)\b/, street: /\b(streets?|sidewalks?|roads?|city|cities)\b/, air: /\b(air|sky|skies)\b/ };
const LX = { ...RX.l, 2: /\b(chips?|comput\w+|processors?)\b/, 11: /\b(warehouse\w*|logistics|amrs?|mobile robots?)\b/, 13: /\b(integrat\w+|rental|raas)\b/ };
function smart(q) {
  const s = q.toLowerCase().replace(/m\s*&\s*a\b/g, 'acquisitions').replace(/(\d),(\d{3})/g, '$1$2').replace(/\s+/g, ' ').trim(), out = [], g = (k, one) => { const a = Object.keys(RX[k]).filter(v => RX[k][v].test(s)); return (one ? a.slice(0, 1) : a).map(v => `${k}-${slug(v)}`); };
  const put = h => { const [v, o, r] = parse(h), K = S; if (!has(L, v) || L[v].load) return; setS(v, o, r); const c = L[v], n = found(c).length, t = label(); S = K; if (n && !out.some(x => x.h === '#' + h)) out.push({ g: 'Best match', n: `${c.h.replace(/^Pilots, deployments and partnerships$/, 'Pilots and deployments')}${t ? ': ' + t : ''}`, w: pl(n, c.one, c.many), h: '#' + h }); };
  /* two sentences lead into the classic views: "robots in a warehouse" opens that place in 3D, "budget for sensors" the budget of that layer.
     Such a row stands first only when the sentence is the whole search. Inside a longer question ("which investors fund robots in
     warehouses") the older, more exact answer keeps the first place and the row follows it. "3D robots" opens Environments */
  const late = [], lead = (t, re) => t.split(' ').every(w => !w || re.test(w)), whole = (re, t) => new RegExp('^(?:' + re.source + ')$').test(t);
  { const m = /^(.*?)\brobots? (?:(?:that |which )?(?:are |do )?(?:work|works|working|operate|operating|used|at work) )?(in|at|on|inside|around|for) (?:an? |the |our |my )?(.+?)\??$/.exec(s), x = m && m[3].replace(/ in 3-?d$/, ''), k = m && Object.keys(PLX).find(k => PLX[k].test(x)), p = k && (D.places || []).find(p => p.k === k);
    if (p) (m[2] !== 'for' && lead(m[1], /^(show|find|list|see|give|me|all|the|of|which|what|where|are|do|there|3-?d)$/) && (whole(PLX[k], x) || slug(x) === slug(p.n)) ? out : late).push({ g: 'Best match', n: `Robots in 3D: ${p.n}`, w: (p.c ? pl(p.c, 'robot') + ', ' : '') + 'their parts and suppliers', h: '#robots-' + k });
    const b = /^(.*?)\b(?:budgets?|runway)\b.*?\b(?:for|of|to|in)\b\s+(.+)$/.exec(s) || /^(.*?)\b(?:costs?|how much)\b.*\bto (?:start|launch|found)\b\s*(.*)$/.exec(s);
    if (b) { const n = Object.keys(LX).find(k => LX[k].test(b[2])) || (D.layers.find(l => inText(' ' + slug(b[2]).replace(/-/g, ' '), words(l.n))) || {}).l, l = D.layers.find(l => l.l === +n);
      (lead(b[1], /^(show|find|see|give|me|the|an?|my|our|what|whats|what's|is|how|much|big|does|it|typical|startup|start-?up|first|year|yearly|monthly|12|month|12-month)$/) ? out : late).push(l ? { g: 'Best match', n: `Startup budget: ${l.n}`, w: 'What a 12-month start in this layer costs', h: `#startup-${l.l}-money` } : { g: 'Best match', n: 'Startup budget', w: 'What a start in each layer costs', h: '#startup' }); }
    if (/^(?:3-?d robots?|robots? in 3-?d|3-?d (?:scenes?|places?|environments?))$/.test(s)) { const e = ix().find(e => e.g === 'Lists' && e.h === '#robots'); if (e) out.push({ g: 'Best match', n: e.n, w: e.w, h: e.h }); } }
  const st = [...s.matchAll(/series ([a-e])\b/g)].map(m => 'st-' + ({ d: 'late', e: 'late' }[m[1]] || m[1])).concat(/pre-?seed/.test(s) ? ['st-preseed'] : /\bseed\b/.test(s) ? ['st-seed'] : []), max = /(?:under|below|less than|up to)\s*\$?\s*(\d+)\s*(k?)/.exec(s);
  const ta = ix().filter(e => e.g === 'Tasks' && words(e.n).every(a => inText(' ' + slug(s).replace(/-/g, ' '), [[a[0]]]) || a[0] === 'truck' && /\b(trailer|container|lorr)/.test(s))).map(e => e.h.replace('#companies--', '')).slice(0, 1);
  const ll = g('l', 1).length ? g('l', 1) : /\b(warehouse\w*|logistics)\b/.test(s) ? ['l-11'] : []; let m;
  if ((m = /^(?:who|which \w+(?: \w+)?)\s+(?:uses?|buys? from|works? with|runs?|has|supplies|supply)\s+(.+?)\??$/.exec(s)) || (m = /^(?:users|customers|suppliers) of (.+)$/.exec(s))) {
    const x = m[1].replace(/\b(computers?|chips?|robots?|lidars?|cameras?|sensors?|hands?|motors?)\b/g, '').trim() || m[1], w = words(x);
    const hit = ix().filter(e => ['Companies', 'Corporations', 'Robots', 'AI models'].includes(e.g) && inText(e.t, w)).sort((a, b) => b.p - a.p)[0];
    if (D.sup.some(y => inText(' ' + slug(y.bn).replace(/-/g, ' '), w))) put('stack--q-' + slug(x) + '--s-by'); if (D.sup.some(y => inText(' ' + slug(byId.get(y.m).n).replace(/-/g, ' '), w))) put('stack--q-' + slug(x)); put('deployments--q-' + slug(x)); if (hit) out.push({ g: 'Best match', n: hit.n, w: hit.w, h: hit.h });
  }
  if (/\b(jobs?|careers?|hiring|vacanc\w+)\b/.test(s)) { const x = s.replace(/\b(open|jobs?|careers?|hiring|vacanc\w+|robot\w*|in|at|for)\b/g, ' ').replace(/\s+/g, ' ').trim(); out.push({ g: 'Best match', n: `Jobs in robotics${x ? `: “${x}”` : ''}`, w: 'Open roles with a link to apply', h: '#jobs' + (x ? '--q-' + slug(x) : '') }); }
  else if (/\b(events?|conferences?|summits?|trade shows?|expos?|meetups?)\b/.test(s)) { const pitch = /\b(pitch\w*|apply|applications?|competitions?)\b/.test(s), a = [...(pitch ? ['ap-1'] : []), ...(/\b(scien\w+|academic|research)\b/.test(s) ? ['y-science'] : []), ...(/\bfree\b/.test(s) ? ['p-free'] : max ? ['p-free', 'p-low', ...(+max[1] >= 1000 ? ['p-mid'] : [])] : []), ...(pitch || /\bresearch|scien/.test(s) ? [] : g('f', 1)), ...g('t', 1), ...g('rg', 1)]; if (a.length) { const n = out.length; put(['events', ...a].join('--')); if (out.length === n) put(['events', ...a.filter(x => !/^p-/.test(x))].join('--')); } }
  else if (/\b(who (buys|bought)|acqui\w+|exits?)\b/.test(s)) put(['acquisitions', ...ll].join('--'));
  else if (/\b(investors?|funds?|vcs?|who (funds?|invests?|backs?))\b/.test(s)) put(['investors', ...ll, ...st.map(x => x.replace(/^st-late/, 's-growth').replace(/^st-preseed/, 's-pre-seed').replace(/^st-/, 's-')), ...g('rg', 1)].join('--'));
  else {
    const c = g('c', 1); if (c.length && (max || /\b(price|cost|cheap\w*|buy|order)\b/.test(s))) { const n = max ? +max[1] * (max[2] ? 1000 : 1) : 0; put(['parts', ...c, ...(n >= 100 ? ['mx-' + [100, 500, 1000, 5000, 10000, 50000].filter(k => k <= n).pop()] : [])].join('--')); }
    if (/\b(corporations?|corporates?)\b/.test(s)) put(['corporates', ...g('ind', 1), ...g('un', 1), ...g('l', 1)].join('--'));
    const l = g('l', 1), base = [...g('un', 1), ...(g('un').length ? [] : g('ind', 1)), ...ta, ...(ta.length ? [] : l), ...st, ...g('rg', 1), ...(/\b(customers?|proven|deployed)\b/.test(s) ? ['pf-1'] : [])]; if (base.length > 1 || ta.length || st.length || base.length && /\brobots?\b/.test(s)) { if (/\b(rounds?|raised)\b/.test(s)) put(['rounds', ...base.filter(x => !/^(un|ta|pf)-/.test(x))].join('--')); put(['companies', ...base].join('--')); if (ta.length && base.length > 1) put('companies--' + ta[0]); }
  }
  for (const x of late) if (!out.some(y => y.h === x.h)) out.push(x);
  return out.slice(0, 3);
}
/* groups whose rows are filters or explanations: a sentence answer stays before them also when the name fits in whole */
const NOTFIRST = new Set(['Tasks', 'Product types', 'Industries', 'Parts', 'Events', 'Glossary']);
const GO = ['Lists', 'Environments', 'Companies', 'Corporations', 'Investors', 'Robots', 'In 3D', 'Layers', 'AI models', 'Guides', 'Tasks', 'Product types', 'Industries', 'Parts', 'Events', 'Glossary'];
function look(q) { const s = slug(q), w = words(q); if (!s) return []; const r = []; for (const e of ix()) { const N = '-' + e.s; if (!inText(e.t + e.x, w) && !(s.length > 2 && N.includes('-' + s)) && !(s.length > 3 && !s.includes('-') && e.s.includes(s))) continue; r.push([e, (e.s === s ? 100 : e.s.startsWith(s) ? 60 : N.includes('-' + s) ? 40 : inText(e.t, w) ? 30 : 0) + Math.min(14, e.p)]); } r.sort((a, b) => b[1] - a[1]); return r.map(x => x[0]); }
/* closest names when nothing fits, for typing mistakes */
function near(q) {
  const g = t => { const x = ' ' + t + ' ', o = new Set(); for (let i = 0; i < x.length - 1; i++) o.add(x.slice(i, i + 2)); return o; }, like = (a, b) => { let n = 0; a.forEach(x => b.has(x) && n++); return 2 * n / (a.size + b.size); };
  const s = slug(q), a = g(s); return s.length < 3 ? [] : ix().filter(e => ['Companies', 'Corporations', 'Investors', 'Robots', 'Tasks', 'Environments', 'In 3D', 'AI models'].includes(e.g)).map(e => [e, Math.max(like(a, g(e.s)), ...e.s.split('-').filter(w => w.length > 2).map(w => like(a, g(w)) - .02))]).filter(x => x[1] > .6).sort((x, y) => y[1] - x[1] || y[0].p - x[0].p).slice(0, 4).map(x => x[0]);
}
/* how many records of each list contain the words */
function inLists(q) { const K = S; const o = ['companies', 'corporates', 'deployments', 'parts', 'stack', 'events', 'news'].map(v => { S = { v, f: {}, q, s: '' }; return [v, found(L[v]).length]; }).filter(x => x[1]); S = K; return o; }
const LN = { companies: 'Companies', corporates: 'Corporations', deployments: 'Pilots', parts: 'Parts', stack: 'Suppliers', events: 'Events', news: 'News' };
function wireSearch(box) {
  const i = $('input', box), l = $('.sg', box); let on = -1;
  const draw = () => {
    const v = i.value.trim(), sm = v ? smart(v) : [], all = v ? look(v) : []; if (!v) { l.hidden = true; i.setAttribute('aria-expanded', false); return; }
    /* the full name of a list or a record, typed in whole ("Investors by layer", "Founders Fund"), is that page: it goes before a sentence answer */
    { const e = all[0]; if (sm.length && e && e.s === slug(v) && e.s.includes('-') && !NOTFIRST.has(e.g) && !sm.some(x => x.h === e.h)) sm.unshift({ g: 'Best match', n: e.n, w: e.w, h: e.h }); }
    const r = sm.length && /^(who|which|what|where)\b/i.test(v) ? [] : all.filter(e => !sm.some(x => x.h === e.h));
    /* the glossary stands last, unless the word typed is one of its terms and nothing else is called that */
    const sv = slug(v), low = k => k === 'Glossary' && !(r[0] && r[0].g === k && (r[0].s === sv || r[0].s.startsWith(sv + '-')));
    const g = GO.map(k => [k, r.filter(e => e.g === k)]).filter(x => x[1].length).map(([k, a]) => [k, a.slice(0, k === 'Companies' ? 5 : 3), a.length]).sort((a, b) => low(a[0]) - low(b[0]) || r.indexOf(a[1][0]) - r.indexOf(b[1][0])); let n = 0;
    const it = e => `<a role="option" id="${i.id}-o${n++}" href="${e.h}"><b>${esc(e.n)}</b><small>${esc(e.w)}</small></a>`, nr = g.length || sm.length ? [] : near(v);
    l.innerHTML = (sm.length ? `<p>Best match</p>${sm.map(it).join('')}` : '') + g.slice(0, 6).map(([k, a]) => `<p>${k}</p>${a.map(it).join('')}`).join('') + (g.length || sm.length ? (a => a.length && !/^(who|which|what|where)\b/i.test(v) ? `<p>All records with “${esc(v)}”</p><div class="sa">${a.map(([k, c]) => `<a role="option" id="${i.id}-o${n++}" href="#${k}--q-${slug(v)}"><b>${LN[k]}</b> ${n0(c)}</a>`).join('')}</div>` : '')(inLists(v)) : `<p>Nothing found for “${esc(v)}”.${nr.length ? ' Did you mean:' : ''}</p>${nr.map(it).join('')}<p>Or open a list</p>${[['Environments', 'Robots in 3D by place of work', '#robots'], ['Companies', 'By department, task or stage', '#companies'], ['Parts and prices', 'What robot makers buy', '#parts'], ['Events', 'By topic, audience and price', '#events']].map(([n1, w, h]) => it({ n: n1, w, h })).join('')}<a role="option" id="${i.id}-o${n++}" href="#suggest"><b>Tell us what is missing</b></a>`);
    l.hidden = false; i.setAttribute('aria-expanded', true); on = -1; i.removeAttribute('aria-activedescendant');
  };
  i.addEventListener('input', draw); i.addEventListener('focus', () => i.value && draw());
  i.addEventListener('keydown', e => { const a = $$('a', l); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (l.hidden) return; e.preventDefault(); on = (on + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, k) => x.classList.toggle('on', k === on)); a[on].scrollIntoView({ block: 'nearest' }); i.setAttribute('aria-activedescendant', a[on].id); } else if (e.key === 'Enter') { e.preventDefault(); const t = a[on < 0 ? 0 : on]; if (t && !l.hidden) { track('atlas_search', { results: a.length - 1 }); t.click(); } } else if (e.key === 'Escape') { const d = i.closest('dialog'); if (!l.hidden) { e.stopPropagation(); e.preventDefault(); l.hidden = true; i.setAttribute('aria-expanded', false); } else if (d) { e.preventDefault(); d.close(); } } });
  box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) setTimeout(() => { if (!box.contains(document.activeElement)) { l.hidden = true; i.setAttribute('aria-expanded', false); } }, 120); });
}

async function loadJobs() { if (!J) { try { J = await (await fetch('data/jobs.json')).json(); } catch (e) { J = []; } J = J.filter(j => byId.has(j.c)); } return J; }

/* ---------- the classic module inside the shell ---------- */
const NAME = 'Robotics Industry Atlas', ra = $('#ra'), atlas = $('#atlas'), st = $('#st'), bcN = $('#bc');
/* api: what the mounted classic module answers with, { open(c, { from }), hide(), where() }. shown: who draws the view now.
   last: the address of the view before this one (null until the first view). at: the address the classic view stands for.
   seq counts the routes, so an answer that arrives late knows it is late. */
let api = null, shown = 'shell', last = null, at = '', seq = 0, exact = null, skip = null, stRow = '', seen = '', item = null, ctab = null, place = null, SG = null, bcRow = '', bcL = null;
/* a broken percent sign must not stop the page: such an address opens the not-found view */
const dec = s => { try { return decodeURIComponent(s); } catch (e) { return '404'; } };
/* the address the page stands on, without "#", old addresses already translated */
const now = () => H.alias(dec(location.hash.slice(1)) || 'start', D);
/* write an address without a new step in the history and without a new route. Where replaceState is refused,
   the address is set the plain way and the route it would start is skipped */
const quiet = h => { if (dec(location.hash.slice(1)) === h) return; try { history.replaceState(null, '', '#' + h); } catch (e) { skip = h; location.hash = h; } };
const closeMenuAndSearch = () => { const d = $('#sd'); if (d.open) d.close(); $('.hd').dataset.m = 0; $('.bg').setAttribute('aria-expanded', false); };
const menu = k => $$('.nv a,.mm a').forEach(a => a.getAttribute('href') === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
const T0 = document.title; /* the start page keeps the title the page came with */
const named = (v, t) => { ra.dataset.v = document.body.dataset.v = v; document.title = t ? t + ' | ' + NAME : T0; };
/* --hd: the height of the sticky header. --off: everything above div#atlas when the page is at its top (the banner, the header,
   the breadcrumb #bc, the row #st, on raisable.vc also the header of the site). Both stand on #ra, for the styles of the shell and of the classic module.
   The header is measured on .hd>.in: the phone menu is inside .hd and would feed its own height back */
let mh = '', mo = '';
const measure = () => { const a0 = $('.hd>.in').offsetHeight, a = a0 + (bcN && !bcN.hidden ? bcN.offsetHeight : 0) + 'px',   /* --hd: what stays at the top of the window, the header and under it the breadcrumb row; --hd0: the header alone */
  e = atlas.hidden ? $('main') : atlas, b = Math.round(e.getBoundingClientRect().top + scrollY - $('#mm').offsetHeight) + 'px'; if (a !== mh) { ra.style.setProperty('--hd', mh = a); ra.style.setProperty('--hd0', a0 + 'px'); } if (b !== mo) ra.style.setProperty('--off', mo = b); const k = $('.sk'), to = atlas.hidden ? '#main' : '#atlas'; if (k && k.getAttribute('href') !== to) k.setAttribute('href', to); };   /* the skip link names the part that is shown */
{ const o = new ResizeObserver(measure); for (const e of [$('.pv'), $('.hd>.in'), bcN, st, $('#ra>.nsc')]) if (e) o.observe(e); measure(); }
/* The breadcrumb, nav#bc: one thin row under the header on every view but the start page. First a back link to the level above (one step
   up in the tree, as in a shop, not a step back in the history), then the trail from "Atlas" down to the view shown.
   lv: the levels below "Atlas", top down, each [text, address of the shell or null]. The last one is the view shown and is never a link;
   a level without an address is plain text, and the back link then leads to the nearest level above that has one. crumb(null) hides the row */
const ARR = '<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6H2M6.5 1.5 2 6l4.5 4.5"/></svg>';
function crumb(lv) {
  let h = ''; if (lv && lv.length) {
    const a = [['Atlas', 'start'], ...lv], up = a.slice(0, -1).reverse().find(x => x[1] && !x[2]);   /* x[2]: that level shows the screen the reader is on, so a step back goes past it */
    h = `<a class="bk" href="#${esc(up[1])}" aria-label="Back to ${esc(up[0])}">${ARR}<span>${esc(up[0])}</span></a><ol>${a.map(([t, to, same], i) => `<li>${i === a.length - 1 ? `<span aria-current="page">${esc(t)}</span>` : to ? `<a href="#${esc(to)}"${same ? ' data-same' : ''}>${esc(t)}</a>` : `<span>${esc(t)}</span>`}</li>`).join('')}</ol>`;
  }
  if (h !== bcRow) bcN.innerHTML = bcRow = h; if (bcN.hidden !== !h) { bcN.hidden = !h; measure(); }
}
/* the levels of a view of the shell: its menu item (the first page of the item), the tab when the view is another page of that item
   (Funding rounds, Who uses which parts), then the record or the tool (last). Filters are not levels */
const trailOf = (v, last) => { const g = H.group(v), a = []; if (g) { a.push([g.n, g.k]); const t = g.on && g.on !== g.k && g.tabs.find(x => x[0] === g.on); if (t) a.push([t[1], t[0]]); } if (last) a.push([last, null]); return a; };
/* the levels of a classic view, for the address h of the shell. The classic answers api.trail() with [{ t: text, c: address in its own
   grammar }] for the levels below the menu item, top down, the last one being the view shown now. While it has no trail() (or pre: the
   view is not drawn yet) the levels are the name of the view and the pieces of the label HOST.view() received for this address, without
   links. A first level called like the menu item is dropped: there the menu item itself is the page */
function crumbC(h, pre) {
  const g = H.group(parse(h)[0]); if (!g) return crumb([[NAME, null]]); let lv = null, top = 0;
  if (!pre && api && typeof api.trail === 'function') try { const a = api.trail(); if (Array.isArray(a)) lv = a.filter(x => x && x.t).map(x => [String(x.t), x.c ? H.fromClassic(x.c) : null, x.s ? 1 : 0]); top = a.top ? 1 : 0; } catch (e) { console.warn(e); }
  if (!lv) lv = [[g.t, String(h).split('-')[0]], ...(bcL && bcL[0] === h && h.includes('-') ? bcL[1] : []).filter(Boolean).map(t => [t, null])];   /* no trail from the atlas: the page of the view (its address is the first word) and the words of the label, which have no address. An address of one word is the first page of the view: the label may still name what was chosen there last */
  if (lv[0] && lv[0][0] === g.n) lv.shift();
  crumb([[g.n, g.k, top], ...lv]);
}
/* what stands around a classic view: the mark in the menu, the row of pages of its menu item in nav#st, the name for the styles, the title */
function chrome(v, h, label) {
  const g = H.group(v) || { t: '' }, row = tabs(v, 'div'); menu(g.k);
  if (row !== stRow) st.innerHTML = stRow = row; st.hidden = !row; tabIn();
  named(v.split('-')[0], [g.t, label].filter(Boolean).join(', ')); measure();
}
const loadingView = v => { atlas.hidden = true; $('main').hidden = false; chRO.disconnect(); $('main').innerHTML = `<div class="in ph"><h1>${esc((H.group(v) || {}).t || NAME)}</h1><p class="ld">Loading…</p></div>`; cmpBar(); measure(); };
function failView(v, h) {
  atlas.hidden = true; $('main').hidden = false;
  $('main').innerHTML = `<div class="in ph"><h1>${esc((H.group(v) || {}).t || NAME)}</h1><p class="ld">This part did not load. <a class="t" href="#${esc(h)}" data-retry>Try again</a>, or write to <a class="t" href="mailto:ops@raisable.vc">ops@raisable.vc</a>.</p></div>`;
  measure(); if (last !== null) $('main').focus({ preventScroll: true }); last = h;
}
function leaveClassic() {
  if (shown === 'classic') try { api.hide(); } catch (e) { console.error(e); }
  atlas.hidden = true; $('main').hidden = false; st.hidden = true; if (stRow) st.innerHTML = stRow = ''; shown = 'shell'; seen = ''; item = null; ctab = null; bcL = null;
}
/* An address of Startup budget without a number of months means 12 months. The classic keeps the months and the place it showed
   last when its address names none, so the shell names them: for an address that is typed, set from a script, opened from the menu
   or reached with Back. Only a link of the classic itself is passed on as written, because there "the same months as now" is what
   the reader expects: HOST.go, and a plain <a href="#startup-5"> pressed inside div.atlas (see link() at the clicks). */
const full = c => /^startup(-|\/|$)/.test(c) && !/\/(6|12|18)m(\/|$)/.test(c) ? c.replace(/^[^/]*/, '$&/12m') : c;
async function showClassic(h, v, n, ex) {
  const from = shown === 'classic' ? 'classic' : last === null ? 'load' : 'shell';
  chrome(v, h); crumbC(h, 1);
  if (!api) {
    loadingView(v); if (from === 'shell') scrollTo(0, HOST.top());
    /* a cold load of a 3D address asks for three.js and the engine at once, beside the classic files (spec C2); the classic asks again by itself if this did not arrive */
    if (H.is3D(v)) H.engine();
    /* a module that answers without open() did not start: the reader gets the same words as for a file that did not come */
    try { const a = await H.load(HOST); if (!a || typeof a.open !== 'function') throw new Error('The classic module gave no open()'); api = a; } catch (e) { console.warn(e); if (n === seq) failView(v, h); return; }
    if (n !== seq) return; if (now() !== h) return route();
  }
  $('main').hidden = true; $('main').innerHTML = ''; chRO.disconnect(); cmpBar(); atlas.hidden = false; shown = 'classic'; if (from !== 'classic') ctab = null; at = h; measure();
  /* an open() that throws must not leave an empty page: the reader gets the failure view, and "Try again" opens the address again */
  try { api.open(ex && ex[0] === h ? ex[1] : full(H.toClassic(h)), { from }); } catch (e) { console.error(e); leaveClassic(); chrome(v, h); crumbC(h, 1); if (from === 'shell') scrollTo(0, HOST.top()); failView(v, h); return; }
  if (shown !== 'classic') return;   /* the classic did not know the name in the address: HOST.lost has drawn the not-found view */
  crumbC(at);
  if (from === 'shell') { scrollTo(0, HOST.top()); atlas.focus({ preventScroll: true }); }
  last = at;
}
/* names the classic tables use → ids of the pages in the shell: core.cos, core.invs, core.corps and the old names in core.alias */
let NT = null;
const key = s => slug(s == null ? '' : s), short = n => n.replace(/ (Group|Electronics)$/, '').split(' (')[0];
function names3() {
  if (NT) return NT; const co = new Map(), inv = new Map(), corp = new Map(), al = D.alias || {}, add = (m, n, id, over) => { const k = key(n); if (k && (over || !m.has(k))) m.set(k, id); };
  for (const [m, a, old] of [[co, D.cos, al.co], [inv, D.invs, al.inv], [corp, D.corps, al.corp]]) { for (const x of a) add(m, x.n, x.id); for (const x of a) add(m, short(x.n), x.id); for (const [n, id] of Object.entries(old || {})) if (byId.has(id)) add(m, n, id, 1); }
  return NT = { co, inv, corp };
}
const idOf = (k, n) => names3()[k].get(key(n)) || null;
/* the object the classic module is mounted with (spec C3). Addresses with the letter c are in the grammar of the classic
   (startup-5-money/18m, companies-battery); H.toClassic and H.fromClassic of host.js translate. */
const HOST = {
  root: atlas,
  pics: 'img/',                                            /* 'a/<k>.webp' large pictures, 't/<id>.webp' small ones */
  barH: () => $('.hd>.in').offsetHeight + (bcN && !bcN.hidden ? bcN.offsetHeight : 0),                    /* height of the sticky header of the shell */
  top: () => 0,   /* a new view opens at the top of the page, with the bar of raisable.vc on screen */
  shown: () => shown === 'classic',
  co: n => idOf('co', n), inv: n => idOf('inv', n), corp: n => idOf('corp', n),
  /* "Funding not confirmed" and the owner of a company, read from core at the moment of drawing; null for a name without a page */
  mark: n => { const c = byId.get(idOf('co', n)); return c ? { nf: !!c.nf, ow: c.ow || '' } : null; },
  href: c => '#' + H.fromClassic(c),
  /* a link of the classic: a new step in the history. The same address again asks for a fresh draw */
  go(c) { if (shown !== 'classic') return; const h = H.fromClassic(c); exact = [h, c]; if (now() === h) route(); else location.hash = h; },
  /* the classic changed what it shows: the address follows, without a step in the history. Nothing happens while it is hidden,
     or when the page already stands on another address (a click in the menu whose route has not started yet) */
  put(c) { if (shown !== 'classic' || now() !== at) return; const h = H.fromClassic(c); if (h === at || !H.isClassic(parse(h)[0])) return; quiet(h); at = last = h; if (api && typeof api.trail === 'function') crumbC(h); },
  /* after every draw of the classic: title, menu, row of pages, breadcrumb, analytics once per address, focus when the tab changed */
  view(tab, c, label) {
    if (shown !== 'classic') return; const h = now(); if (h !== at) return;
    const v = parse(h)[0], w = (Array.isArray(label) ? label.filter(Boolean).join(', ') : String(label == null ? '' : label)).split(', '), rest = w.slice(1).join(', '), text = [(H.group(v) || {}).t || w[0], rest].filter(Boolean).join(', ');
    chrome(v, h, rest); bcL = [h, w.slice(1)]; crumbC(h); place = { where: text, at: h };
    if (seen !== h) { seen = h; track('atlas_view', { view: h, tab, label: text }); }
    if (text !== item && !(item && item.indexOf(text + ', ') === 0) && h.includes('-')) track('atlas_item_view', { view: h, tab, item: text.slice(0, 100) }); item = text;
    if (ctab !== null && ctab !== tab) atlas.focus({ preventScroll: true }); ctab = tab;
  },
  /* "Suggest an edit" and the "Add ..." buttons of the classic open the one form of the shell, which says what the reader was looking at */
  /* The sentence and the hidden address describe the same view: the words are the ones the classic passes, with the name of the view of
     that address in front (as in the title); without words, the label of the last view() when it was for this address */
  suggest(kind, where, c) {
    const to = c ? H.fromClassic(c) : now(), w = String(where == null ? '' : where).split(', '), t = (H.group(parse(to)[0]) || {}).t || '';
    SG = { kind: kind || '', where: w.length > 1 || !(place && place.at === to) ? [t || w[0], ...w.slice(1)].filter(Boolean).join(', ') : place.where, at: to }; if (dec(location.hash.slice(1)) === 'suggest') route(); else location.hash = '#suggest';
  },
  /* the classic has no view for the name in its address (#robots-zzz, #layers-99): it changed nothing and asks for the not-found view.
     It is called from inside api.open, so showClassic stops after it */
  lost() { if (shown !== 'classic') return; leaveClassic(); scrollTo(0, HOST.top()); lostView(); },
  /* the numbers of the atlas, for the line above the scenes: the same ones the start page prints */
  counts: () => ({ robots: RB.length, companies: L.companies.rows().length }),
  track: (n, p) => track(n, p),
  engine: () => H.engine(),
  url: h => 'https://raisable.vc/robotics/atlas/#' + String(h == null ? '' : h).replace(/^#/, '')   /* h: an address of the shell */
};

/* ---------- address to view ---------- */
function notFound() {
  $('main').innerHTML = `<section class="he dk"><div class="in" style="display:block;padding-bottom:clamp(30px,3.7vw,56px)"><h1>This page is not in the atlas</h1><p class="su">The address may be old or mistyped. Search for a company, a robot or a part, or open one of the sections below.</p><div class="se" id="hs">${sbox('hq')}</div></div></section>
  <section class="md"><div class="in"><h2 class="h2">Sections of the atlas</h2><div class="qs">${Object.entries(H.GROUPS).map(([k, g]) => `<div><a href="#${k}" style="flex-direction:column;align-items:flex-start;justify-content:center;gap:2px">${esc(g.n)}${g.d ? `<small>${esc(g.d)}</small>` : ''}</a></div>`).join('')}</div><div class="more" style="border:0"><a class="b s" href="#start">Open the start page</a></div></div></section>`;
  wireSearch($('#hs'));
}
/* the not-found view with everything around it: no mark in the menu, its own title, the focus on the view */
/* what the suggest form knew, kept in its own history entry: Back and then Forward open the form as it was */
const sgWas = () => { try { const s = (history.state || {}).sg; return s && typeof s.where === 'string' && typeof s.at === 'string' ? { kind: has(ADD, s.kind) ? s.kind : '', where: s.where.slice(0, 300), at: s.at.slice(0, 300) } : null; } catch (e) { return null; } };
const sgKeep = () => { try { if (SG) history.replaceState({ ...history.state, sg: SG }, ''); } catch (e) {} };
function lostView() { const h = dec(location.hash.slice(1)); notFound(); menu(); named('notfound', 'Not found'); crumb([['Not found', null]]); measure(); wireAll(); cmpBar(); if (last !== null) $('main').focus({ preventScroll: true }); last = h; track('atlas_view', { view: h }); }
const KIND = { company: 'co', corporate: 'corp', investor: 'inv' };
function route() {
  if (skip !== null) { const s = skip; skip = null; if (dec(location.hash.slice(1)) === s) return; }
  NP.moved(); const n = ++seq, ex = exact && (!exact[2] || performance.now() - exact[2] < 3000) ? exact : null; exact = null;
  let h = dec(location.hash.slice(1)) || 'start'; const a = H.alias(h, D); if (a !== h) { quiet(a); h = a; }
  const [v, o, r] = parse(h), wasClassic = shown === 'classic'; closeMenuAndSearch();
  /* the suggest form remembers the classic view the reader came from */
  if (v !== 'suggest') SG = null; else { if (!SG) SG = sgWas() || (wasClassic && place ? { kind: '', where: place.where, at: place.at } : null); sgKeep(); }
  if (H.isClassic(v)) return showClassic(h, v, n, ex);
  leaveClassic(); scrollTo(0, HOST.top());
  const m = /^(company|corporate|investor)-(.+)$/.exec(v), e = m && byId.get(m[2]); let t = '', dv = m ? m[1] : v, on = v;
  if (has(L, v)) { setS(v, o, r); t = L[v].h; list(); }
  else if (e && e._k === KIND[m[1]]) { t = e.n; $('main').innerHTML = `<div class="in">${P[m[1]](e)}</div>`; const jb = $('[data-jobs]'); if (jb) loadJobs().then(a => { const x = a.filter(j => j.c === e.id); jb.innerHTML = x.slice(0, 6).map(j => `<div class="r g3"><div><b>${esc(j.t)}</b></div><div class="sm">${esc([j.l, j.f, j.d && 'posted ' + fd(j.d)].filter(Boolean).join(', '))}</div><div>${ext(jobU(j.u), 'Apply', 'b s x', ` data-ev="job_apply_click" data-n="${esc(j.t)}" data-c="${j.c}"`)}</div></div>`).join('') + (x.length > 6 ? `<div class="more"><a class="b s" href="#jobs--q-${slug(e.n)}">All ${x.length} jobs</a></div>` : ''); }); }
  else if (v === 'compare') { t = 'Compare'; comparePage(r); } else if (v === 'follow') { t = 'Newsletter'; follow(); } else if (v === 'submit-event') { t = 'Submit an event'; submitEvent(); } else if (v === 'suggest') { t = 'Suggest an edit'; suggest(r[0]); } else if (/^(confirm|stop|hold)-/.test(v)) { dv = TOK(v); t = { confirm: 'Your subscription', stop: 'Stop this issue', hold: 'Hold these news items' }[dv]; linkPage(dv, h.slice(dv.length + 1)); } else if (v === 'why') { t = 'How we check it'; why(); }
  else if (v === 'start' || /^start-/.test(v) && has(SAY, v.slice(6))) { on = ''; start(v.slice(6)); }
  else return lostView();
  menu((H.group(on) || {}).k); named(dv, t); crumb(!on ? null : has(L, v) ? trailOf(v) : m || v === 'compare' ? trailOf(v, t) : [[t, null]]); measure();
  wireAll(); cmpBar(); if (last !== null) $('main').focus({ preventScroll: true }); last = h; track('atlas_view', { view: TOK(h) });
}

/* ---------- clicks ---------- */
/* what happens inside div.atlas belongs to the classic module: the shell does not answer it */
const inAtlas = e => !!(e.target.closest && e.target.closest('.atlas'));
/* The one thing the shell does with a click inside div.atlas is to remember it: a plain link to another view of the classic, which the
   browser is about to follow, is a link of the classic like HOST.go, so the route that follows hands the address on as written
   (Startup budget keeps the months and the place the reader chose). Nothing is noted for a link the classic answered itself, a link
   to the address the page already stands on, or a click that opens another tab. */
const link = e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || shown !== 'classic' || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target && a.target !== '_self') return;
  const h = H.alias(dec(a.getAttribute('href').slice(1)) || 'start', D); if (h !== now() && H.isClassic(parse(h)[0])) exact = [h, H.toClassic(h), performance.now()];
};
document.addEventListener('click', e => {
  if (inAtlas(e)) return link(e);
  const q = s => e.target.closest(s); let b;
  if ((b = q('[data-go]')) && document.getElementById(b.dataset.go)) { e.preventDefault(); document.getElementById(b.dataset.go).scrollIntoView(); return; }
  /* the skip link moves the focus to what is shown, main or the classic module; its address is never opened as a view */
  if (q('[data-skip]')) { e.preventDefault(); const t = atlas.hidden ? $('main') : atlas; t.focus({ preventScroll: true }); scrollTo(0, Math.max(0, Math.round(t.getBoundingClientRect().top + scrollY) - HOST.barH())); return; }
  if (q('[data-retry]')) { e.preventDefault(); route(); return; }   /* the address is the same, so no hashchange would come */
  if (b = q('[data-ev]')) track(b.dataset.ev, { name: b.dataset.n, company: b.dataset.c && (byId.get(b.dataset.c) || {}).n });
  if (!q('.ms')) $$('#fl details[open]').forEach(x => x.open = false);
  if (b = q('[data-un]')) { setF('un', b.dataset.un ? [b.dataset.un] : []); S.n = 30; fill(); setHash(); const n = $(`[data-un="${b.dataset.un}"]`); if (n) n.focus({ preventScroll: true }); }
  else if (b = q('[data-off]')) { const k = b.dataset.off; if (k === 'q') { S.q = ''; $('#lq').value = ''; } else setF(k, (S.f[k] || []).filter(v => v !== b.dataset.v)); S.n = 30; fill(); setHash(); ($('.cx') || $('#lq')).focus({ preventScroll: true }); }
    else if (q('[data-clear]')) { S.f = {}; S.q = ''; S.n = 30; $('#lq').value = ''; fill(); setHash(); $('#lq').focus(); }
  else if (q('[data-more]')) { const n = S.n; S.n += 30; fill(); const r = $$('#rows .r')[n]; const a = r && $('a,input', r); if (a) a.focus({ preventScroll: true }); }
  else if (b = q('[data-follow]')) startFollow();
  /* "Add your company", "Add a contract", "Send us your news": the link opens #suggest; the form learns the kind and the list the reader was on */
  else if ((b = q('[data-add]')) && has(L, S.v) && !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) SG = { kind: b.dataset.add, where: [L[S.v].h, label()].filter(Boolean).join(', '), at: hashOf() };
  else if (b = q('[data-cmpb]')) toggle(b.dataset.cmpb); else if (q('[data-cmpx]')) { compare = []; toggle(''); compare = []; cmpBar(); }
  else if (b = q('[data-cmpr]')) { compare = compare.filter(x => x !== b.dataset.cmpr); location.hash = '#compare' + compare.map(x => '--' + x).join(''); }
  else if (b = q('[data-cmpn]')) location.hash = '#compare--' + b.dataset.cmpn.split(' ').join('--');
  else if (b = q('[data-ex]')) cxShow(b.dataset.ex);
  else if (b = q('[data-cx-go]')) cxStep(+b.dataset.cxGo);
  else if (b = q('[data-copy]')) { const t = b.dataset.copy === 'link' ? location.href : csv(), w = b.textContent; const done = m => { b.textContent = m; setTimeout(() => { b.textContent = w; }, 2200); }; track('atlas_copy', { what: b.dataset.copy, view: S.v }); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => done(b.dataset.copy === 'link' ? 'Link copied' : 'Copied, paste into a sheet'), () => done('Copying is blocked here')); }
  else if (q('.bg')) { const h = $('.hd'), y = h.dataset.m !== '1'; h.dataset.m = y ? 1 : 0; $('.bg').setAttribute('aria-expanded', y); }
  else if (q('#sb-o')) { const d = $('#sd'); d.showModal(); $('#dq').value = ''; $('#dq-l').hidden = true; $('#dq').focus(); } else if (q('#sd-x') || e.target.id === 'sd') $('#sd').close();
});
document.addEventListener('change', e => { if (inAtlas(e)) return; const b = e.target.closest('[data-cmp]'); if (b) toggle(b.dataset.cmp); });
/* a name typed or picked in the field of the block of connected companies on the start page */
document.addEventListener('input', e => { if (e.target.id !== 'cxq') return; const v = e.target.value.trim().toLowerCase(), c = v && D.cos.find(c => c.n.toLowerCase() === v); if (c && chainHas(c.id)) cxShow(c.id); });
/* Two keys work on every view, also while the classic module is shown, so they come before the rule above: "/" opens the search,
   and Escape closes the open menu or the search before anything else hears it (the classic clears the chosen 3D part on Escape) */
document.addEventListener('keydown', e => {
  const x = document.activeElement || document.body;
  if (e.key === '/' && !$('.np') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(x.tagName) && !x.isContentEditable) { e.preventDefault(); const h = $('#hq'); h && scrollY < 300 ? h.focus() : $('#sb-o').click(); return; }
  if (e.key === 'Escape' && $('.hd').dataset.m === '1') { $('.hd').dataset.m = 0; $('.bg').setAttribute('aria-expanded', false); $('.bg').focus(); e.stopImmediatePropagation(); return; }
  if (e.key === 'Escape' && e.target.closest && e.target.closest('#sd')) e.stopImmediatePropagation();
  /* no other key is answered by the shell, so there is nothing to keep away from div.atlas here */
});

/* the numbers in the phone menu are those of the data */
const hints = () => { const N = { robots: RB.length, layers: (D.layers || []).length, terms: (D.terms || []).length }; for (const a of $$('.mm a')) { const k = a.getAttribute('href').slice(1), s = $('small', a); if (s && N[k]) s.textContent = s.textContent.replace(/^\d+/, N[k]); } };
/* choices and typed text survive when a newer version of this page loads */
function boot(d) {
  if (d && d.h === location.hash) { F = d.F; compare = (d.c || []).filter(i => byId.has(i)); }
  route();
  if (d && d.h === location.hash) for (const [id, v] of Object.entries(d.v || {})) { const e = document.getElementById(id); if (e) typeof v === 'boolean' ? (e.checked = v) : (e.value = v); }
  window.claude?.hot?.snapshot?.(() => ({ h: location.hash, F, c: compare, v: Object.fromEntries($$('#fm input[id],#fm select[id],#fm textarea[id]').map(e => [e.id, /checkbox|radio/.test(e.type) ? e.checked : e.value])) }));
}
fetch('data/core.json').then(r => r.json()).then(d => { D = d; index(); $('#ds').innerHTML = sbox('dq'); wireSearch($('#ds')); $('#dt').textContent = fd(D.date); $('#yr').textContent = new Date().getFullYear(); hints(); addEventListener('hashchange', route); /* the old page opened a form for ?add=company and ?ask=corporate */ if (!location.hash && /[?&](add|ask)=/.test(location.search)) history.replaceState(null, '', location.pathname + '#suggest'); const hot = window.claude?.hot; hot?.ready ? hot.ready(boot) : boot(hot?.data); window.atlasReady = 1; /* when the desk has answered, the page that shows its events or its news is drawn again: the News list in place (the filters, the words and the place on the page stay), the others only while the reader is still at the top */ if (DESK) deskFeed().then(nw => { IX = null; const h = location.hash; if (nw && /^#news(--|$)/.test(h) && S.v === 'news' && $('#rows')) fill(); else if ((/^#?(events|start|$)/.test(h) || nw && /^#company-/.test(h)) && document.documentElement.scrollTop < 60 && !document.activeElement.matches('input')) { const l = last; last = null; route(); last = l; } window.deskReady = 1; }); }).catch(e => { $('main').innerHTML = '<div class="in ph"><h1>The data did not load</h1><p class="ld">Reload the page. If it does not help, write to ops@raisable.vc.</p></div>'; console.error(e); });
}

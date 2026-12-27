/* The Bay Area map in the Companies section. BAY = base map, SPOT = where each company sits. Drawn on canvas, no outside map service.
   A dot stands only on an address the company has published. Companies that name just a city are in a list beside the map, not on it. */
window.atlasMap = (() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), MILE = 1609.344 / 4, COL2 = 1180, COL1 = 800;
const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), ex = u => `target="_blank" rel="noopener" href="${esc(u)}"`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
const [LO, LA, KM] = BAY.k, RAD = Math.PI / 180, merc = l => 6378137 * Math.log(Math.tan(Math.PI / 4 + l * RAD / 2)) * KM, XY = (la, lo) => [6378137 * (lo - LO) * RAD * KM, merc(LA) - merc(la)];
/* centres of the cities, for the names on the map */
const TOWN = { 'San Francisco': [37.7760, -122.4110], 'South San Francisco': [37.6560, -122.4070], Brisbane: [37.6830, -122.3990], Burlingame: [37.5790, -122.3480], 'San Mateo': [37.5630, -122.3230], 'Foster City': [37.5585, -122.2711], Belmont: [37.5202, -122.2758], 'San Carlos': [37.5072, -122.2605], 'Redwood City': [37.4852, -122.2264], 'Menlo Park': [37.4530, -122.1817], 'Palo Alto': [37.4419, -122.1430], 'Los Altos': [37.3852, -122.1141], 'Mountain View': [37.3936, -122.0790], Sunnyvale: [37.3750, -122.0300], Cupertino: [37.3230, -122.0322], 'Santa Clara': [37.3650, -121.9650], Campbell: [37.2872, -121.9500], 'San Jose': [37.3360, -121.8900], Milpitas: [37.4283, -121.9066], Fremont: [37.5150, -121.9700], Newark: [37.5297, -122.0402], 'Union City': [37.5934, -122.0438], Hayward: [37.6500, -122.0900], 'San Leandro': [37.7249, -122.1561], Oakland: [37.8044, -122.2712], Alameda: [37.7799, -122.2822], Emeryville: [37.8380, -122.2920], Berkeley: [37.8650, -122.2730], Concord: [37.9780, -122.0311], Richmond: [37.9358, -122.3478], Pleasanton: [37.6624, -121.8747], Livermore: [37.6819, -121.7680], 'Walnut Creek': [37.9000, -122.0600], Martinez: [38.0194, -122.1341], 'San Rafael': [37.9735, -122.5311], 'El Sobrante': [37.977, -122.295], 'Morgan Hill': [37.1305, -121.6544] };
const FAR = ['Morgan Hill', 'El Sobrante', 'Concord', 'Martinez', 'Livermore', 'Pleasanton', 'Richmond', 'San Rafael', 'Walnut Creek'];
const HOODS = [['SoMa', 37.7785, -122.4045], ['Mission', 37.7590, -122.4190], ['Dogpatch', 37.7605, -122.3885], ['Potrero Hill', 37.7575, -122.3995], ['Mission Bay', 37.7705, -122.3915], ['Financial District', 37.7946, -122.4005], ['Bayview', 37.7330, -122.3905], ['Castro', 37.7609, -122.4350], ['Hayes Valley', 37.7765, -122.4245], ['North Beach', 37.8010, -122.4100], ['SFO', 37.6190, -122.3790], ['SJC airport', 37.3630, -121.9290], ['OAK airport', 37.7130, -122.2120], ['Stanford', 37.4275, -122.1697], ['Moffett Field', 37.4150, -122.0480]].map(([n, la, lo]) => [n, ...XY(la, lo)]);
/* what a company makes: five colours */
const KIND = { h: [['Гуманоїди й руки', 'Humanoids and arms'], '#E8590C', [9, 10, 13]], v: [['Машини й дрони', 'Vehicles and drones'], '#3B5BDB', [11, 12]], m: [['AI і софт', 'AI and software'], '#009E80', [6, 7, 8]], d: [['Дані для навчання', 'Training data'], '#B5179E', [5]], c: [['Чипи, сенсори, деталі', 'Chips, sensors, parts'], '#7A5C00', [1, 2, 3, 4]] };

/* the base map: lines are packed the way Google packs a polyline */
const lines = s => s ? s.split(' ').map(l => { let i = 0, x = 0, y = 0; const p = []; while (i < l.length) { const v = [0, 0]; for (let k = 0; k < 2; k++) { let r = 0, b, h = 0; do { b = l.charCodeAt(i++) - 63; r |= (b & 31) << h; h += 5; } while (b >= 32); v[k] = r & 1 ? ~(r >> 1) : r >> 1; } p.push([x += v[0], y += v[1]]); } return p; }) : [];
let P = null;
const paths = () => { if (P) return; P = {}; for (const q of ['sea', 'isle', 'lake', 'park', 'mw', 'pr', 'sc', 'st', 'rl', 'rw']) { P[q] = new Path2D(); for (const l of lines(BAY[q])) l.forEach((p, i) => i ? P[q].lineTo(p[0], p[1]) : P[q].moveTo(p[0], p[1])); } };
const wetter = document.createElement('canvas').getContext('2d'), water = (x, y) => x < 0 || wetter.isPointInPath(P.sea, x, y) && !wetter.isPointInPath(P.isle, x, y);

/* where the ocean meets the lower edge of the base map, so the water can go on below it */
let CO = 0; const coast = () => { if (!CO) for (CO = 20; CO < BAY.w && water(CO, BAY.h - 60); CO += 20); return CO; };

/* o: lang, site (true on raisable.vc), pic(id) -> address of a small picture, dir(name) opens the directory, track(event, data) */
function make(o) {
const L = (uk, en) => o.lang === 'uk' ? uk : en, T = x => Array.isArray(x) ? x[o.lang === 'uk' ? 0 : 1] : x ?? '', LOC = o.lang === 'uk' ? 'uk-UA' : 'en-US';
const num = (n, d = 1) => n.toLocaleString(LOC, { maximumFractionDigits: d }), many = (n, a, b, c) => { const x = n % 100, y = n % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
const coN = n => L(`${n} ${many(n, 'компанія', 'компанії', 'компаній')}`, `${n} ${n === 1 ? 'company' : 'companies'}`);
const money = u => u == null ? '' : u >= 1000 ? `$${num(u / 1000)}${L(' млрд', 'B')}` : `$${num(u, u < 10 ? 1 : 0)}${L(' млн', 'M')}`;
const month = (d, f) => d.toLocaleDateString(LOC, { timeZone: 'UTC', month: 'long', year: 'numeric', ...f }).replace(/\s*р\.$/, ''), when = d => !d ? '' : d.length < 7 ? d : month(new Date(d.slice(0, 7) + '-15T12:00:00Z'));
const NOW = new Date(NEWS_DATE + 'T12:00:00Z'), FD0 = new Date(NOW); FD0.setUTCMonth(FD0.getUTCMonth() - 5); const FRESH = FD0.toISOString().slice(0, 7), FRESHN = month(FD0);

/* ---------- companies: the directory, the makers of robots and hands, the makers of parts ---------- */
const PIC = { Zipline: 'rzipline', 'Serve Robotics': 'rserve', Figure: 'rfigure', '1X': 'rneo', Dexterity: '', 'Chestnut Robotics': 'haero' }, shape = {}, SL = { factory: 10, lab: 10, warehouse: 11, home: 9, plant: 12, street: 12, air: 12 }, NICK = { 'Figure AI': 'Figure', '1X Technologies': '1X', 'Sunday Robotics': 'Sunday' }, C = [];
for (const r of Object.values(SECTORS).flat()) shape[NICK[r.maker] || r.maker] ??= 't' + r.shape;
const kindOf = l => Object.keys(KIND).find(k => KIND[k][2].includes(l)), had = new Set();
const enter = (n, layer, hq, w, e, site, more) => { const s = SPOT[n]; if (!s || had.has(n)) return; had.add(n); const d = CODATA[n] || {}, r = d.round, f = n in PIC ? PIC[n] : shape[n] || shape[n + ' Robotics'], q = T(r && r.n), full = String(d.hq || hq || ''), two = / and /.test(full), all = full.split(/ \/ | and /), head = all[0].split(',')[0], away = head !== s.c;
  const [x, y] = XY(...(s.at || TOWN[s.c])), named = x => !x.o && !/not named|не назва/.test(T(x.b));
  C.push({ n: n.replace(/ \(.*\)$/, ''), key: n, id: slug(n.replace(/ \(.*\)$/, '')), g: kindOf(layer), x, y, st: !!s.at, city: s.c, src: s.src, hs: s.hs, two, hq: away ? all[0] : '', head, also: all.filter(a => a.split(',')[0] !== s.c && a !== all[0]), w: T(w), e: T(e).replace(/\.?$/, '.'), site, pic: f ? o.pic(f) : '', more,
    r0: r ? { n: q, u: r.usd, d: r.date, press: /not announced by the company/.test([r.n].flat().join()), l: r.owner ? '' : T(r.lead), s: r.src } : null, own: r && r.owner ? T(r.owner) : '', dep: (d.dep || []).filter(x => named(x) && (x.k === 'deployment' || x.k === 'contract')).slice(0, 4), try: (d.dep || []).filter(x => !x.o && ['pilot', 'intent', 'partner'].includes(x.k)).slice(0, 3) }); };
for (const c of COMPANIES) enter(c[0], c[2], c[1], c[3], c[4], c[7]);
for (const p in SECTORS) for (const x of SECTORS[p]) enter(NICK[x.maker] || x.maker, SL[p], x.hq, x.n, x.does, x.src, `robots-${p}-${x.id}`);
for (const h of HANDS) enter(h.maker, 4, h.hq, h.name, h.edge, h.src, `hands-${h.id}`);
for (const k in MARKET) for (const r of MARKET[k].rows) enter(r.n, 4, r.hq, MARKET[k].n, r.what, r.buy || r.src, `companies-${k}`);
C.forEach((c, i) => { c.i = i; c.ox = Math.cos(i * 2.4) * .5; c.oy = Math.sin(i * 2.4) * .5; c.r = 5; if (c.pic && c.st) { c.im = new Image(); c.im.onload = () => { ver++; paint(); }; c.im.src = c.pic; } });
const DOT = C.filter(c => c.st), DRY = C.filter(c => !c.st), G = Object.fromEntries(Object.entries(KIND).map(([k, v]) => [k, { n: T(v[0]), c: v[1] }]));
const A = [...new Set(C.map(c => c.city))].map(n => ({ n, l: C.filter(c => c.city === n), xy: XY(...TOWN[n]) })).sort((a, b) => b.l.length - a.l.length || a.n.localeCompare(b.n));

/* ---------- the frame ---------- */
const narrow0 = innerWidth < COL2;   /* where the list sits under the map, the cities start closed */
const root = document.createElement('div'); root.className = 'bm'; root.lang = o.lang;
const ico = d => `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
root.innerHTML = `<section class="bm-dry" aria-label="${L('Відоме лише місто', 'Only the city is known')}"><div class="bm-head"><h1>${L('Хто робить роботів у Bay Area', 'Where the Bay Area builds robots')}</h1><p>${L(`${coN(C.length)} атласу. Точка на мапі стоїть лише за адресою, яку компанія опублікувала сама.`, `${C.length} companies from the atlas. A dot stands only on an address the company has published.`)}</p></div>
  <div class="bm-wait"><h2>${L('Відоме лише місто', 'Only the city is known')} <span>${DRY.length}</span></h2><p>${L('Ці компанії не публікують вулицю, тому на мапі їх немає.', 'These companies publish no street address, so they are not on the map.')} ${o.site ? `<button type="button" data-a="suggest" data-v="error" class="bm-t">${L('Надіслати адресу', 'Send an address')}</button>` : ''}</p>
  ${A.map(a => [a, a.l.filter(c => !c.st).sort((x, y) => x.n.localeCompare(y.n))]).filter(q => q[1].length).map(([a, l]) => `<details${narrow0 ? '' : ' open'}><summary>${esc(a.n)} <span>${l.length}</span></summary><ul>${l.map(c => `<li><button type="button" data-co="${c.i}"><i style="--c:${G[c.g].c}"></i>${esc(c.n)}${c.hq ? ` <small>${L('головний офіс', 'head office')}: ${esc(c.head)}</small>` : ''}</button></li>`).join('')}</ul></details>`).join('')}</div></section>
  <div class="bm-map"><canvas tabindex="0" role="application" aria-label="${L('Мапа робототехнічних компаній у Bay Area. Ті самі компанії є списком поруч.', 'Map of robotics companies in the San Francisco Bay Area. The same companies are listed beside the map.')}"></canvas>
    <div class="bm-tools"><div><button type="button" data-z="1.6" aria-label="${L('Ближче', 'Zoom in')}">${ico('<path d="M10 4v12M4 10h12"/>')}</button><button type="button" data-z=".625" aria-label="${L('Далі', 'Zoom out')}">${ico('<path d="M4 10h12"/>')}</button><button type="button" data-home aria-label="${L('Уся затока', 'Show the whole Bay')}" title="${L('Уся затока', 'Show the whole Bay')}">${ico('<path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4"/>')}</button></div>
      <div><button type="button" data-pic="" aria-label="${L('Зробити картинку', 'Make a picture of this view')}" title="${L('Зробити картинку', 'Make a picture of this view')}">${ico('<rect x="2.5" y="4" width="15" height="12" rx="2"/><circle cx="7" cy="8" r="1.4"/><path d="M3 14l4.5-4 3 2.6L13 10l4 3.6"/>')}</button></div></div>
    <div class="bm-key" role="group" aria-label="${L('Що робить компанія', 'What the company makes')}">${Object.entries(G).map(([k, q]) => `<button type="button" data-g="${k}"><i style="--c:${q.c}"></i>${esc(q.n)} <small></small></button>`).join('')}</div>
    <p class="bm-osm">${L('Дані мапи', 'Map data')} © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></p></div>
  <aside class="bm-side"><div class="bm-card" aria-live="polite"></div><div class="bm-all">
    <input class="bm-q" type="search" placeholder="${L('Знайти компанію або місто', 'Find a company or a city')}" aria-label="${L('Знайти компанію або місто', 'Find a company or a city')}" autocomplete="off" spellcheck="false">
    <div class="bm-lens" role="group" aria-label="${L('Кого показати', 'Who to show')}"></div><p class="bm-note"></p><button class="bm-busy" type="button" data-busy></button>
    <h3 class="bm-n"></h3><ul class="bm-l"></ul><h3>${L('За містами', 'By city')}</h3><ul class="bm-areas"></ul></div>
    <div class="bm-foot"><p><i class="full"></i> ${L('Тут головний офіс.', 'The head office is here.')} <i></i> ${L('Тут офіс, а головний в іншому місті.', 'An office is here, the head office is in another city.')}</p><p>${L('Адреси перевірено', 'Addresses checked on')} ${new Date('2026-12-27T12:00:00Z').toLocaleDateString(LOC === 'uk-UA' ? 'uk-UA' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\.$/, '')}.</p></div></aside>
  <dialog class="bm-dlg" aria-label="${L('Картинка для посту', 'A picture to post')}"><h2>${L('Картинка для посту', 'A picture to post')}</h2><img alt=""><p></p><div><a class="btn">${L('Завантажити', 'Download')}</a><button class="btn alt" type="button" data-copy>${L('Копіювати посилання', 'Copy the link')}</button><button class="btn alt" type="button" data-shut>${L('Закрити', 'Close')}</button></div></dialog>`;
const $ = s => root.querySelector(s), $$ = s => root.querySelectorAll(s);

/* ---------- state ---------- */
const LENS = { all: [L('Усі', 'Everyone'), () => true, ''], new: [L('Нові раунди', 'New round'), c => c.r0 && !c.own && !c.r0.press && c.r0.d && c.r0.d >= FRESH, L(`Підняли гроші з ${FRESHN}`, `Raised since ${FRESHN}`)], work: [L('Вже в клієнтів', 'At customers'), c => c.dep.length > 0, L('Є названий клієнт і публічне джерело', 'A named customer and a public source')], away: [L('Головний офіс не тут', 'Based elsewhere'), c => !!c.hq, L('Головний офіс в іншому місті, а тут є офіс', 'The head office is in another city, and there is an office here')] };
const S = { lens: 'all', off: new Set(), q: '', sel: null, hov: null, mile: null, city: '' };
const on = c => LENS[S.lens][1](c) && !S.off.has(c.g) && (!S.q || S.sel || (c.n + ' ' + c.w + ' ' + c.city + ' ' + c.hq).toLowerCase().includes(S.q));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), near = c => DOT.filter(q => q !== c && c.st && dist(q, c) <= MILE).sort((a, b) => dist(a, c) - dist(b, c));
const busy = DOT.map(c => [near(c).length + 1, c]).sort((a, b) => b[0] - a[0])[0] || [0];
const css = q => getComputedStyle(root).getPropertyValue(q).trim(), COL = o.site ? { night: '#0A2621', paper: '#F3F5F0', mut: '#4E6058', park: '#DCE8DD', st: '#E2E8E1', sc: '#DDE4DC', pr: '#D2DBD2', mw: '#B4C3B8', rw: '#8FA69A', rl: '#7F958B', acc: '#00BD97', on: '#0A2621', pale: '#A9D6C8', hood: '#71857A' } : { night: '#221E33', paper: '#F4F2F8', mut: '#5A5666', park: '#E1E8DC', st: '#E5E2EC', sc: '#DFDBE8', pr: '#D3CEDF', mw: '#B7B0C8', rw: '#9A92AE', rl: '#8A829E', acc: '#5B6BFF', on: '#FFFFFF', pale: '#CFC9E6', hood: '#7A7389' };
const box = $('.bm-map'), cv = $('canvas'), g = cv.getContext('2d'), buf = document.createElement('canvas'), bg = buf.getContext('2d'), dlg = $('dialog');
let W = 0, H = 0, D = 1, V = { x: 0, y: 0, k: .04 }, bv = null, raf = 0, settle = 0, fly = 0, ver = 0, laid = '', relist = false, body = 'sans-serif', disp = 'sans-serif', full = false;
paths();

/* ---------- views ---------- */
function fit(b, w = W, h = H, pad = 60) { const k = Math.min((w - pad * 2) / (b[2] - b[0]), (h - pad * 2) / (b[3] - b[1])); return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, k: clamp(k, .02, 1.6) }; }
const bounds = l => { const b = [1e9, 1e9, -1e9, -1e9]; for (const c of l) { b[0] = Math.min(b[0], c.x); b[1] = Math.min(b[1], c.y); b[2] = Math.max(b[2], c.x); b[3] = Math.max(b[3], c.y); } const m = 420; return [b[0] - m, b[1] - m, b[2] + m, b[3] + m]; };
const HB = bounds(C.filter(c => !FAR.includes(c.city))), home = (w = W, h = H, low = $('.bm-key').offsetHeight + 56) => { const a = w < 700 ? 22 : 54, k = Math.min((w - a - (w < 700 ? 30 : 100)) / (HB[2] - HB[0] - 840), (h - low - (w < 700 ? 26 : 44)) / (HB[3] - HB[1] - 840)); return { k, x: (HB[0] + HB[2]) / 2 + (w < 700 ? 0 : 20 / k), y: (HB[1] + HB[3]) / 2 + (low - (w < 700 ? 26 : 44)) / 2 / k }; };
const mink = () => home().k * .8;
function go(to, ms = 750) { cancelAnimationFrame(fly); const a = { ...V }, t0 = performance.now(); if (calm || !W || !paints) { V = to; paint(); return done(); }
  const step = t => { const u = clamp((t - t0) / ms, 0, 1), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, k = Math.exp(Math.log(a.k) + (Math.log(to.k) - Math.log(a.k)) * e), f = Math.abs(to.k - a.k) < 1e-4 ? e : (1 / a.k - 1 / k) / (1 / a.k - 1 / to.k); V = { k, x: a.x + (to.x - a.x) * f, y: a.y + (to.y - a.y) * f }; paint(); if (u < 1) fly = requestAnimationFrame(step); else done(); }; fly = requestAnimationFrame(step); }
function done() { clearTimeout(settle); settle = setTimeout(() => { bv = null; relist = true; paint(); }, 90); }

/* ---------- dots: each one is pushed off its neighbours. The sum is done once for a zoom level and a filter, then the dots stand still ---------- */
const robotSize = k => clamp(36 + k * 60, 38, 66);
const crowd = (c, k) => { const m = 44 / k; let n = 0; for (const q of DOT) if (q.on && Math.abs(q.x - c.x) < m && Math.abs(q.y - c.y) < m) n++; return n; };
function sizes(k) { const r = k < .06 ? 4.6 : k < .16 ? 5.6 : k < .5 ? 7 : 8, s = robotSize(k); for (const c of C) c.on = on(c); for (const c of DOT) { c.bot = !!(c.im && c.on && c.im.complete && c.im.naturalWidth && !(k < .06 && c.city === 'Morgan Hill') && (c === S.sel || crowd(c, k) < 13)); c.r = !c.on ? 2.2 : c.bot ? s * .32 : r; } return s; }
function relax(k, n) {
  for (let it = 0; it < n; it++) { let mv = 0; const pull = it < n * .7 ? .94 : 1;
    for (const c of DOT) { c.ox *= pull; c.oy *= pull; c.px = c.x * k + c.ox; c.py = c.y * k + c.oy; }
    for (let i = 0; i < DOT.length; i++) for (let j = i + 1; j < DOT.length; j++) { const a = DOT[i], b = DOT[j], m = a.r + b.r + (a.on && b.on ? 3.2 : 0), dx = b.px - a.px, dy = b.py - a.py; if (dx > m || dx < -m || dy > m || dy < -m) continue; const d = Math.hypot(dx, dy) || .01; if (d >= m) continue; const f = (m - d) / d * .5, ux = dx * f, uy = dy * f, wa = b.r / (a.r + b.r) * 2, wb = 2 - wa; a.px -= ux * wa; a.py -= uy * wa; b.px += ux * wb; b.py += uy * wb; mv = Math.max(mv, m - d); }
    for (const c of DOT) { c.ox = c.px - c.x * k; c.oy = c.py - c.y * k; } if (pull === 1 && mv < .1) break; } }
/* the same zoom and the same filter always give the same picture */
function layout(k, n) { const key = k.toFixed(6) + '/' + ver; if (key === laid) return; laid = key; sizes(k); if (n > 100) DOT.forEach((c, i) => { c.ox = Math.cos(i * 2.4) * .5; c.oy = Math.sin(i * 2.4) * .5; }); relax(k, n); }

/* ---------- drawing ---------- */
const F = (n, w = 500) => `${w} ${n}px ${body}`, FD = n => `600 ${n}px ${disp}`;
function text(g, s, x, y, { font, fill = '#17201D', halo = COL.paper, w = 4, align = 'left' }) { g.font = font; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (halo) { g.lineWidth = w; g.strokeStyle = halo; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); }
function base(g, v, w, h) {
  const k = v.k, t = q => { g.lineWidth = q / k; };
  g.save(); g.fillStyle = COL.paper; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2); g.scale(k, k); g.translate(-v.x, -v.y); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = COL.park; g.fill(P.park);
  if (k > .1) { g.strokeStyle = COL.st; t(clamp(k * 3.2, .5, 7)); g.globalAlpha = clamp((k - .1) / .08, 0, 1); g.stroke(P.st); g.globalAlpha = 1; }
  if (k > .05) { g.strokeStyle = COL.sc; t(clamp(k * 5, .5, 9)); g.stroke(P.sc); }
  g.strokeStyle = COL.pr; t(clamp(k * 7, .7, 12)); g.stroke(P.pr);
  g.fillStyle = COL.night; g.fill(P.sea); g.fill(P.lake); g.fillRect(-30000, -30000, 30001, BAY.h + 60000); g.fillRect(-30000, BAY.h - 40, 30000 + coast(), 30000);
  g.fillStyle = COL.paper; g.fill(P.isle);
  g.strokeStyle = COL.mw; t(clamp(k * 10, 1.3, 16)); g.stroke(P.mw);
  g.strokeStyle = COL.rw; t(clamp(k * 90, 2, 20)); g.lineCap = 'butt'; g.stroke(P.rw);
  { const e = g.createLinearGradient(BAY.w - 2600, 0, BAY.w - 150, 0); e.addColorStop(0, COL.paper + '00'); e.addColorStop(1, COL.paper); g.fillStyle = e; g.fillRect(BAY.w - 2600, -30000, 60000, BAY.h + 60000); }
  if (k > .09) { g.strokeStyle = COL.rl; t(clamp(k * 3, 1, 3)); g.setLineDash([6 / k, 4 / k]); g.stroke(P.rl); g.setLineDash([]); }
  g.restore();
}
/* a filled dot: the head office. A ring: an office of a company based elsewhere */
function dot(g, c, x, y, r) { g.beginPath(); g.arc(x, y, r + 1.8, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); if (!c.hq) { g.arc(x, y, r, 0, 7); g.fillStyle = G[c.g].c; g.fill(); } else { const t = Math.max(2, r * .4); g.arc(x, y, r - t / 2, 0, 7); g.lineWidth = t; g.strokeStyle = G[c.g].c; g.stroke(); } }
function scene(g, v, w, h, q = {}) {
  const k = v.k, px = x => (x - v.x) * k + w / 2, py = y => (y - v.y) * k + h / 2, s = robotSize(k), seen = DOT.filter(c => { c.sx = px(c.x) + c.ox; c.sy = py(c.y) + c.oy; c.b = null; return c.sx > -60 && c.sy > -60 && c.sx < w + 60 && c.sy < h + 60; });
  const sel = q.sel === undefined ? S.sel : q.sel, taken = [], hit = b => b[0] < 4 || b[1] < 4 || b[2] > w - 4 || b[3] > h - 4 || taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]), take = b => taken.push(b);
  if (q.keep) for (const b of q.keep) take(b);
  if (k > .16) for (const st of BAY.stn) { st.s = null; const x = px(st[1]), y = py(st[2]); if (x < 0 || y < 0 || x > w || y > h) continue; g.fillStyle = COL.paper; g.strokeStyle = COL.rl; g.lineWidth = 1.5; g.beginPath(); g.rect(x - 3, y - 3, 6, 6); g.fill(); g.stroke(); st.s = [x, y]; }
  /* the mile around the chosen company */
  const m = sel || S.mile; if (m && m.st && k > .05 && !q.plain) { const x = px(m.x), y = py(m.y), r = MILE * k; g.beginPath(); g.arc(x, y, r, 0, 7); g.globalAlpha = .13; g.fillStyle = COL.acc; g.fill(); g.globalAlpha = 1; g.strokeStyle = COL.acc; g.lineWidth = 2; g.stroke(); g.lineWidth = 1.5; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, l = i % 6 ? 5 : 10; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * (r - l), y + Math.sin(a) * (r - l)); g.stroke(); } if (r > 90) { const lb = [x - 34, y - r - 11, x + 34, y - r + 11]; if (!hit(lb)) { take(lb); g.fillStyle = COL.night; g.beginPath(); g.roundRect(x - 33, y - r - 11, 66, 22, 11); g.fill(); text(g, L('1 миля', '1 mile'), x, y - r + .5, { font: F(13, 600), fill: '#fff', halo: null, align: 'center' }); } } }
  for (const c of seen) if (!c.on) { g.fillStyle = COL.mw; g.beginPath(); g.arc(c.sx, c.sy, 2.2, 0, 7); g.fill(); }
  const live = seen.filter(c => c.on).sort((a, b) => (a === sel) - (b === sel) || a.sy - b.sy);
  for (const c of live) if (k > .16 && Math.hypot(c.ox, c.oy) > c.r + 4) { const x = c.sx - c.ox, y = c.sy - c.oy; g.strokeStyle = g.fillStyle = COL.mut; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(c.sx, c.sy); g.stroke(); g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  for (const c of live) {
    if (c.bot) { const z = s * (c === sel || c === S.hov ? 1.18 : 1), by = c.sy + s * .3; g.fillStyle = 'rgba(10,20,33,.16)'; g.beginPath(); g.ellipse(c.sx, by, z * .36, z * .12, 0, 0, 7); g.fill(); g.strokeStyle = G[c.g].c; g.lineWidth = c === sel ? 3.5 : 2.2; if (c.hq) g.setLineDash([5, 3]); g.beginPath(); g.ellipse(c.sx, by, z * .42, z * .15, 0, 0, 7); g.stroke(); g.setLineDash([]); const ih = z * c.im.naturalHeight / c.im.naturalWidth; g.drawImage(c.im, c.sx - z / 2, by + z * .1 - ih, z, ih); }
    else { const r = c.r * (c === S.hov ? 1.25 : 1); dot(g, c, c.sx, c.sy, r); if (c === sel) { g.beginPath(); g.arc(c.sx, c.sy, r + 5.5, 0, 7); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 4; g.strokeStyle = COL.acc; g.stroke(); } }
    const e = c.bot ? s * .36 : c.r + 1; c.b = c.bot ? [c.sx - e, c.sy - s * .5, c.sx + e, c.sy + s * .42] : [c.sx - e, c.sy - e, c.sx + e, c.sy + e]; take(c.b);
  }
  /* a company that names only its city is shown as the whole city, not as a street */
  if (sel && !sel.st) { const x = px(sel.x), y = py(sel.y), r = clamp(k * 900, 26, 190); g.beginPath(); g.arc(x, y, r, 0, 7); g.globalAlpha = .14; g.fillStyle = G[sel.g].c; g.fill(); g.globalAlpha = 1; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeStyle = G[sel.g].c; g.stroke(); g.setLineDash([]); sel.b = [x - 5, y - r - 8, x + 5, y - r]; }
  if (sel && sel.b && (k > .05 || q.names || !sel.st)) { const t = sel.hq ? `${sel.n}, ${L('головний офіс', 'head office')}: ${sel.head}` : sel.n; g.font = F(14, 700); const tw = g.measureText(t).width, x = clamp((sel.b[0] + sel.b[2]) / 2, tw / 2 + 16, Math.max(tw / 2 + 16, w - tw / 2 - 16)), y = Math.max(sel.b[1] - (sel.bot ? 12 : 22), 16); take([x - tw / 2 - 12, y - 14, x + tw / 2 + 12, y + 14]); g.fillStyle = COL.acc; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - tw / 2 - 11, y - 13, tw + 22, 26, 13); g.fill(); g.stroke(); text(g, t, x, y + .5, { font: F(14, 700), fill: COL.on, halo: null, align: 'center' }); }
  const put = (t, c, size, opt) => { g.font = opt.font; const tw = g.measureText(t).width, th = size * .62, [x0, y0, x1, y1] = c, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, p = 7;
    const spots = [[x1 + p, cy], [x0 - p - tw, cy], [cx - tw / 2, y0 - th - 3], [cx - tw / 2, y1 + th + 3], [x1 + 3, y0 - 4], [x1 + 3, y1 + 6], [x0 - tw - 3, y0 - 4], [x0 - tw - 3, y1 + 6]], free = spots.map(([x, y]) => { const b = [x - 2, y - th, x + tw + 2, y + th]; if (hit(b)) return null; let n = 0; for (const f of [0, .33, .66, 1]) n += water((x + tw * f - w / 2) / k + v.x, (y - h / 2) / k + v.y); return { x, y, b, n }; }).filter(Boolean), best = free.find(z => z.n % 4 === 0) || free[0]; if (!best) return null; const wet = best.n === 4; take(best.b); text(g, t, best.x, best.y + .5, { font: opt.font, fill: wet ? '#fff' : '#17201D', halo: wet ? COL.night : COL.paper, w: opt.w || 4 }); return best.b; };
  /* the name of a city stands next to one of its own dots, as near the middle of them as it fits */
  const town = (t, l, size, opt) => { g.font = opt.font; const tw = g.measureText(t).width, th = size * .62, mx = l.reduce((s, c) => s + c.sx, 0) / l.length, my = l.reduce((s, c) => s + c.sy, 0) / l.length; let best = null;
    const wetAt = (x, y) => water((x - w / 2) / k + v.x, (y - h / 2) / k + v.y);
    for (const c of l) { const [x0, y0, x1, y1] = c.b, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; for (const [x, y] of [[x1 + 7, cy], [x0 - 7 - tw, cy], [cx - tw / 2, y0 - th - 3], [cx - tw / 2, y1 + th + 3], [x0, y0 - th - 3], [x1 - tw, y0 - th - 3], [x0, y1 + th + 3], [x1 - tw, y1 + th + 3], [x1 + 4, y0 - 5], [x1 + 4, y1 + 5], [x0 - tw - 4, y0 - 5], [x0 - tw - 4, y1 + 5]]) {
      const b = [x - 2, y - th, x + tw + 2, y + th], near = Math.hypot(Math.max(b[0] - mx, 0, mx - b[2]), Math.max(b[1] - my, 0, my - b[3])); if (best && near >= best.s || hit(b)) continue; let n = 0; for (const f of [0, .33, .66, 1]) n += wetAt(x + tw * f, y); const s = near + (n % 4 ? 12 : 0); if (!best || s < best.s) best = { x, y, b, s, wet: n === 4 }; } }
    if (!best) return null; take(best.b); text(g, t, best.x, best.y + .5, { font: opt.font, fill: best.wet ? '#fff' : '#17201D', halo: best.wet ? COL.night : COL.paper, w: 5 }); return best.b; };
  /* cities with the number of companies in them, with and without an address */
  if (k < .2) for (const a of A) { a.b = null; const n = a.l.filter(c => c.on).length, l = live.filter(c => c.city === a.n); if (!n) continue; const z = Math.round(clamp(13 + Math.sqrt(n) * 1.6, 14, w < 700 ? 18 : 24)); let b; if (l.length) b = [Math.min(...l.map(c => c.b[0])), Math.min(...l.map(c => c.b[1])), Math.max(...l.map(c => c.b[2])), Math.max(...l.map(c => c.b[3]))]; else { const x = px(a.xy[0]), y = py(a.xy[1]); if (x < 6 || y < 6 || x > w - 6 || y > h - 6) continue; b = [x - 4, y - 4, x + 4, y + 4]; if (hit(b)) continue; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fillStyle = COL.paper; g.fill(); g.lineWidth = 1.6; g.strokeStyle = COL.mut; g.stroke(); take(b); } if (n > (w < 370 ? 9 : w < 700 ? 2 : 1) || !l.length) a.b = (l.length ? town(`${a.n} ${n}`, l, z, { font: FD(z) }) : put(`${a.n} ${n}`, b, z, { font: FD(z), w: 5 })) || b; }
  /* company names: the chosen one first, then robots, then bigger rounds */
  if (k > .055 || q.names) { const rank = c => (c === S.hov ? 1e8 : 0) + (sel && sel.st && dist(c, sel) <= MILE ? 1e6 : 0) + (c.bot ? 1e5 : 0) + Math.sqrt(c.r0 && c.r0.u || 0); for (const c of live.slice().sort((a, b) => rank(b) - rank(a))) if (c !== sel) put(c.n, c.b, 13, { font: F(13, 600), w: 3.6 }); }
  else if (S.hov && S.hov.b && S.hov !== sel) put(S.hov.n, S.hov.b, 14, { font: F(14, 700) });
  if (k > .12) for (const p of HOODS) { const x = px(p[1]), y = py(p[2]); if (x > 40 && y > 20 && x < w - 40 && y < h - 20) { g.font = F(13); const tw = g.measureText(p[0]).width, b = [x - tw / 2 - 2, y - 9, x + tw / 2 + 2, y + 9]; if (!hit(b)) { take(b); text(g, p[0], x, y, { font: F(13), fill: COL.hood, w: 3, align: 'center' }); } } }
  if (k > .3) for (const st of BAY.stn) if (st.s) { g.font = F(13, 400); const tw = g.measureText(st[0]).width, b = [st.s[0] + 7, st.s[1] - 8, st.s[0] + tw + 11, st.s[1] + 8]; if (!hit(b)) { take(b); text(g, st[0], st.s[0] + 9, st.s[1] + .5, { font: F(13, 400), fill: COL.mut, w: 3 }); } }
}
function paint() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!W || !root.isConnected) return;
  const mw = W * 1.4, mh = H * 1.4, q = bv && V.k / bv.k, stale = !bv || q > 1.5 || q < .72 || Math.abs((V.x - bv.x) * V.k) + W / 2 > mw / 2 * q || Math.abs((V.y - bv.y) * V.k) + H / 2 > mh / 2 * q;
  if (stale) { bv = { ...V }; bg.setTransform(D, 0, 0, D, 0, 0); base(bg, bv, mw, mh); }
  const r = V.k / bv.k, dw = mw * r, dh = mh * r; g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(buf, W / 2 - dw / 2 + (bv.x - V.x) * V.k, H / 2 - dh / 2 + (bv.y - V.y) * V.k, dw, dh);
  layout(V.k, 160); scene(g, V, W, H, { keep: [[W - 64, 0, W, 212], [0, H - $('.bm-key').offsetHeight - 38, W, H]] }); paints++; if (relist) { relist = false; listView(); } }); }
let paints = 0;
function size() { const b = box.getBoundingClientRect(); if (!b.width || !b.height || Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1) return; const first = !W, was = W && home().k; body = css('--body') || body; disp = css('--disp') || disp; W = b.width; H = b.height; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; buf.width = Math.round(W * 1.4 * D); buf.height = Math.round(H * 1.4 * D); bv = null; if (first || Math.abs(V.k - was) < 1e-6) V = home(); paint(); done(); }

/* ---------- pointer ---------- */
const pts = new Map(); let last = null, moved = 0;
const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
const pick = ([x, y], pad = touch ? 14 : 6) => { let best = null, bd = 1e9; for (const c of DOT) if (c.on && c.b) { const dx = Math.max(c.b[0] - x, 0, x - c.b[2]), dy = Math.max(c.b[1] - y, 0, y - c.b[3]), d = Math.hypot(dx, dy); if (d <= pad) { const q = d * 100 + Math.hypot(c.sx - x, c.sy - y); if (q < bd) { bd = q; best = c; } } } return best; };
const cityAt = ([x, y]) => { if (V.k > .2) return null; for (const a of A) if (a.b && x > a.b[0] - 8 && x < a.b[2] + 8 && y > a.b[1] - 8 && y < a.b[3] + 8) return a.n; let best = null, bd = 60; for (const c of DOT) if (c.on) { const d = Math.hypot(c.sx - x, c.sy - y); if (d < bd) { bd = d; best = c.city; } } return best; };
function zoom(f, x = W / 2, y = H / 2) { const k = clamp(V.k * f, mink(), 2.4), wx = (x - W / 2) / V.k + V.x, wy = (y - H / 2) / V.k + V.y; V = { k, x: wx - (x - W / 2) / k, y: wy - (y - H / 2) / k }; keep(); paint(); done(); }
function keep() { V.x = clamp(V.x, HB[0] - 3000, HB[2] + 3000); V.y = clamp(V.y, HB[1] - 3000, HB[3] + 3000); }
cv.addEventListener('pointerdown', e => { cancelAnimationFrame(fly); cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, at(e)); moved = 0; last = null; });
cv.addEventListener('pointermove', e => { const p = at(e);
  if (!pts.has(e.pointerId)) { if (touch) return; const c = pick(p); if (c !== S.hov) { S.hov = c; cv.style.cursor = c ? 'pointer' : 'grab'; paint(); } return; }
  const q = pts.get(e.pointerId); pts.set(e.pointerId, p); moved += Math.hypot(p[0] - q[0], p[1] - q[1]);
  if (pts.size === 1) { if (moved > 4) { V.x -= (p[0] - q[0]) / V.k; V.y -= (p[1] - q[1]) / V.k; keep(); cv.style.cursor = 'grabbing'; paint(); done(); } }
  else { const [a, b] = [...pts.values()], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(a[0] - b[0], a[1] - b[1]); moved = 99; if (last) { V.x -= (m[0] - last.m[0]) / V.k; V.y -= (m[1] - last.m[1]) / V.k; zoom(d / last.d, m[0], m[1]); } last = { m, d }; } });
const up = e => { if (!pts.delete(e.pointerId)) return; last = null; if (!pts.size) { cv.style.cursor = 'grab'; if (e.type === 'pointerup' && moved < 6) { const c = pick(at(e)); if (c) choose(c, false); else if (S.sel) choose(null); else { const a = cityAt(at(e)); if (a) toCity(a); } } } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', () => { if (S.hov && !pts.size) { S.hov = null; paint(); } });
cv.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(fly); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 20 : 1), -120, 120) * (e.ctrlKey ? .012 : .0032)), ...at(e)); }, { passive: false });
cv.addEventListener('dblclick', e => zoom(1.8, ...at(e)));
cv.addEventListener('keydown', e => { const s = 90 / V.k, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m) { V.x += m[0]; V.y += m[1]; keep(); paint(); done(); } else if (e.key === '+' || e.key === '=') zoom(1.4); else if (e.key === '-') zoom(1 / 1.4); else if (e.key === 'Escape') choose(null); else return; e.preventDefault(); });

/* ---------- the panel ---------- */
const mark = c => c.pic ? `<img src="${c.pic}" alt="" width="30" height="30">` : `<i style="--c:${G[c.g].c}"${c.hq ? ' class="ring"' : ''}></i>`;
const row = (c, note) => `<li><button type="button" data-co="${c.i}">${mark(c)}<span><b>${esc(c.n)}</b> ${esc(note || c.w)}</span></button></li>`;
const link = h => { try { history.replaceState(null, '', '#map' + (h ? '-' + h : '')); } catch (e) { } };
const wide = () => innerWidth >= COL1;
function toCity(n) { S.sel = S.mile = null; S.city = n; link(slug(n)); const l = C.filter(c => c.city === n && c.st), v = l.length ? fit(bounds(l), W, H, Math.min(70, W * .1)) : { x: XY(...TOWN[n])[0], y: XY(...TOWN[n])[1], k: .14 }; ver++; panel(); go({ ...v, k: Math.min(v.k, .75) }); }
function choose(c, move = true) { S.sel = c; S.mile = null; if (c && !on(c)) { S.lens = 'all'; S.off.clear(); S.q = ''; $('.bm-q').value = ''; } if (c) S.city = ''; link(c ? c.id : ''); ver++; panel(); if (c && (move || V.k < .1)) go({ x: c.x, y: c.y, k: c.st ? Math.max(V.k, Math.min(W, H) / (MILE * 2.35)) : .11 }); else paint(); if (c && !wide()) { const p = $('.bm-card').getBoundingClientRect(); if (p.top > innerHeight - 170 || p.top < 0) scrollBy({ top: p.top - innerHeight * .52, behavior: calm ? 'auto' : 'smooth' }); } if (c) o.track('bay_map_company', { company: c.n }); }
function card(c) { const n = near(c), r = c.r0, li = d => `<a ${ex(d.u)}>${esc(T(d.b))}</a>`, K = { pilot: L('пілот', 'pilot'), intent: L('намір купити', 'intent to buy'), partner: L('співпраця', 'joint project') };
  return `<button type="button" class="bm-x" data-close>${L('Усі компанії', 'All companies')}</button>
    <div class="bm-h">${c.pic ? `<img src="${c.pic}" alt="" width="84" height="84">` : ''}<div><h2 tabindex="-1">${esc(c.n)}</h2><p><i style="--c:${G[c.g].c}"></i>${esc(G[c.g].n)}</p></div></div>
    <p class="bm-w">${esc(c.w)}. ${esc(c.e)}</p>
    <dl><div><dt>${c.two ? L('Офіс у Bay Area', 'Bay Area office') : L('Головний офіс', 'Head office')}</dt><dd>${c.hq ? `<b>${esc(c.hq)}</b>${c.hs ? `. <a ${ex(c.hs)}>${L('Джерело', 'Source')}</a>` : ''}` : `<b>${esc(c.city)}</b>${c.st ? `. <a ${ex(c.src)}>${L('Адреса', 'Published address')}</a>` : `. <a ${ex(c.src)}>${L('Джерело', 'Source')}</a>. ${L('Вулицю не публікує', 'No street address published')}`}`}</dd></div>
    ${c.hq ? `<div><dt>${L('Офіс у Bay Area', 'Bay Area office')}</dt><dd>${esc(c.city)}. ${c.st ? `<a ${ex(c.src)}>${L('Адреса', 'Published address')}</a>` : c.src ? `<a ${ex(c.src)}>${L('Джерело', 'Source')}</a>. ${L('Вулицю не публікує', 'No street address published')}` : L('Вулицю не публікує', 'No street address published')}</dd></div>` : ''}${c.also.length ? `<div><dt>${L('Ще є в', 'Also in')}</dt><dd>${c.also.map(esc).join('; ')}${c.two ? `. ${L('Де головний офіс, джерела кажуть по-різному', 'Sources disagree on which one is the head office')}` : ''}</dd></div>` : ''}
    ${r ? `<div><dt>${L('Останній раунд', 'Latest round')}</dt><dd>${[r.n, money(r.u), when(r.d)].filter(Boolean).map(esc).join(', ')}${r.l ? `. ${/,| and | і | та /.test(r.l) ? L('Інвестори', 'Investors') : L('Інвестор', 'Investor')}: ${esc(r.l)}` : ''}. <a ${ex(r.s)}>${L('Джерело', 'Source')}</a></dd></div>` : ''}${c.own ? `<div><dt>${L('Власник', 'Owner')}</dt><dd>${esc(c.own)}</dd></div>` : ''}${c.dep.length ? `<div><dt>${L('Клієнти', 'Customers')}</dt><dd>${c.dep.map(li).join('; ')}</dd></div>` : ''}${c.try.length ? `<div><dt>${L('Пілоти й партнери', 'Pilots and partners')}</dt><dd>${c.try.map(d => `${li(d)}, ${K[d.k]}`).join('; ')}</dd></div>` : ''}</dl>
    <p class="bm-a"><a class="btn" ${ex(c.site)}>${L('Сайт', 'Website')}</a>${c.more ? `<a class="btn alt" href="#${c.more}">${/^comp/.test(c.more) ? L('Хто ще таке робить', 'Who else makes it') : L('Показати в 3D', 'See it in 3D')}</a>` : `<button type="button" class="btn alt" data-a="co" data-v="${esc(c.key)}">${L('У довіднику', 'In the directory')}</button>`}<button type="button" class="btn alt" data-pic="${c.i}">${L('Картинка', 'Make a picture')}</button></p>
    ${n.length ? `<h3>${L(`${n.length} за милю звідси`, `${n.length} within a mile`)}</h3><ul class="bm-l">${n.slice(0, 40).map(q => row(q)).join('')}</ul>` : ''}`; }
function panel() {
  $$('[data-lens]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lens === S.lens)); $$('[data-g]').forEach(b => { b.setAttribute('aria-pressed', !S.off.has(b.dataset.g)); b.querySelector('small').textContent = C.filter(c => c.g === b.dataset.g && LENS[S.lens][1](c)).length; });
  $('.bm-note').textContent = LENS[S.lens][2]; $('.bm-card').innerHTML = S.sel ? card(S.sel) : ''; $('.bm-all').hidden = !!S.sel; if (S.sel && wide()) $('.bm-side').scrollTop = 0;
  const l = C.filter(on); $('.bm-areas').innerHTML = A.map(a => [a.n, l.filter(c => c.city === a.n).length]).filter(a => a[1]).sort((a, b) => b[1] - a[1]).map(([n, k], i, q) => `<li><button type="button" data-city="${esc(n)}"${n === S.city ? ' aria-current="true"' : ''}><span>${esc(n)}</span><i style="width:${k / q[0][1] * 100}%"></i><b>${k}</b></button></li>`).join('');
  /* the list without addresses keeps its order: what the filter leaves out turns pale */
  $$('.bm-dry li button').forEach(b => { const c = C[b.dataset.co]; b.classList.toggle('off', !on(c)); if (c === S.sel) { b.setAttribute('aria-current', 'true'); b.closest('details').open = true; const d = $('.bm-dry'), q = b.getBoundingClientRect(), r = d.getBoundingClientRect(); if (d.scrollHeight > d.clientHeight + 4 && (q.top < r.top || q.bottom > r.bottom)) d.scrollTop += q.top - r.top - r.height / 2; } else b.removeAttribute('aria-current'); });
  listView();
}
function listView() { if (S.sel) return; const all = S.q || S.city || S.lens !== 'all', l = C.filter(c => on(c) && (!S.city || c.city === S.city) && (all || c.st && c.sx > 0 && c.sy > 0 && c.sx < W && c.sy < H)).sort((a, b) => S.lens === 'new' ? (b.r0.d || '').localeCompare(a.r0.d || '') || (b.r0.u || 0) - (a.r0.u || 0) : a.n.localeCompare(b.n)), cap = !wide() && !full && !S.q ? 10 : 999;
  $('.bm-n').textContent = S.city ? `${S.city}, ${coN(l.length)}` : !l.length ? S.q ? L('Такої компанії на мапі немає', 'No company with this name on the map') : L('У цій частині мапи компаній немає', 'No companies in this part of the map') : S.q ? L(`Знайдено: ${coN(l.length)}`, `${coN(l.length)} found`) : S.lens !== 'all' ? coN(l.length) : L(`${coN(l.length)} на екрані`, `${coN(l.length)} in view`);
  $('.bm-all .bm-l').innerHTML = l.slice(0, cap).map(c => row(c, S.lens === 'new' ? [money(c.r0.u), when(c.r0.d)].filter(Boolean).join(', ') : S.lens === 'work' ? c.dep.map(d => T(d.b)).join('; ') : S.lens === 'away' ? c.hq : '')).join('') + (l.length > cap ? `<li><button type="button" class="bm-t" data-more>${L(`Показати всі ${l.length}`, `Show all ${l.length}`)}</button></li>` : ''); }

/* ---------- a picture to post: the same map, sized for a feed. Companies without an address are named under it ---------- */
const wrap = (g, a, w, gap) => { const out = [[]]; let x = 0; for (const t of a) { const q = g.measureText(t).width; if (x && x + q > w) { out.push([]); x = 0; } out[out.length - 1].push([t, x]); x += q + gap; } return out; };
function poster(c) {
  const w = 1080, h = 1350, m = 56, z = 2, p = document.createElement('canvas'); p.width = w * z; p.height = h * z; const g = p.getContext('2d'); g.scale(z, z);
  const home0 = !c && V.k < home().k * 1.15, towns = c ? [] : S.city ? [S.city] : home0 ? A.map(a => a.n) : [...new Set(DOT.filter(q => q.on && q.sx > 0 && q.sy > 0 && q.sx < W && q.sy < H).map(q => q.city))];
  for (const q of C) q.on = on(q); const dry = DRY.filter(q => q.on && towns.includes(q.city)).map(q => q.n).sort((a, b) => a.localeCompare(b)); let fs0 = 21, rows = [[]]; for (; fs0 > 15; fs0--) { g.font = F(fs0, 500); rows = wrap(g, dry, w - m * 2, 22); if (rows.length <= 7) break; }
  const dh = dry.length ? 58 + rows.length * (fs0 + 9) : 0, top = c ? 236 : 206, bot = 122 + dh, mh = h - top - bot, f = c ? 1.8 : 1.6, pw = w / f, ph = mh / f, old = DOT.map(c => [c.ox, c.oy]);
  const v = c ? { x: c.x, y: c.y, k: c.st ? Math.min(pw, ph) / (MILE * 2.2) : .11 } : home0 ? home(pw, ph, 26) : { ...V, k: V.k * Math.max(Math.min(pw / W, ph / H), Math.min(1.35, pw / W)) };
  g.save(); g.beginPath(); g.rect(0, top, w, mh); g.clip(); g.translate(0, top); g.scale(f, f); base(g, v, pw, ph); laid = ''; layout(v.k, 300); scene(g, v, pw, ph, { sel: c || null, names: true, plain: !c }); g.restore(); DOT.forEach((c, i) => { [c.ox, c.oy] = old[i]; }); laid = ''; 
  const seen = DOT.filter(c => c.on && c.sx > 0 && c.sy > 0 && c.sx < pw && c.sy < ph), out = home0 ? DOT.filter(c => c.on && !seen.includes(c)) : [], total = seen.length + dry.length + out.length, place = towns.length === 1 ? towns[0] : L('Bay Area', 'the Bay Area');
  /* a town past the edge of the picture still counts, so it gets a line at that edge */
  [...new Set(out.map(c => c.city))].forEach((t, i) => { g.font = F(20, 700); const q = `${t} ${out.filter(c => c.city === t).length} ↓`, tw = g.measureText(q).width, c = out.find(c => c.city === t); text(g, q, clamp(c.sx * f - tw / 2, m, w - m - tw), h - bot - 13 - i * 28, { font: F(20, 700) }); });
  g.fillStyle = COL.night; g.fillRect(0, 0, w, top);
  const line = (t, x, y, n, min, opt) => { const lim = w - m * 2 - (c && c.im ? 190 : 0); g.font = opt.f(n); while (g.measureText(t).width > lim && n > min) g.font = opt.f(--n); text(g, t, x, y, { font: opt.f(n), fill: opt.c, halo: null }); };
  if (c) { const nn = near(c).length; line(c.n, m, 92, 58, 30, { f: FD, c: '#fff' }); line(L(`Одна з ${C.length} компаній на мапі робототехніки Bay Area`, `One of ${C.length} companies on the Bay Area robotics map`), m, 152, 27, 18, { f: F, c: '#fff' }); line(c.hq ? L(`Офіс: ${c.city}. Головний офіс: ${c.hq}`, `Office in ${c.city}. Head office in ${c.hq}`) : `${c.w}, ${c.city}${nn ? L(`. Ще ${nn} за милю`, `. ${nn} more within a mile`) : ''}`, m, 192, 23, 16, { f: n => F(n, 400), c: COL.pale }); if (c.im) g.drawImage(c.im, w - m - 170, 34, 170, 170 * c.im.naturalHeight / c.im.naturalWidth); }
  else { line(L(`Мапа робототехніки: ${place}`, `Robotics map of ${place}`), m, 88, 60, 36, { f: FD, c: '#fff' }); line({ new: L(`${total} підняли гроші з ${FRESHN}`, `${total} companies raised since ${FRESHN}`), work: L(`${total} мають публічного клієнта`, `${total} companies have a public customer`), away: L(`${total} мають тут офіс, а головний деінде`, `${total} companies with an office here and the head office elsewhere`) }[S.lens] || `${coN(total)}. ${month(NOW)}`, m, 148, 27, 18, { f: n => F(n, 400), c: COL.pale }); }
  let y = h - bot; g.fillStyle = COL.paper; g.fillRect(0, y, w, bot); if (dry.length) { text(g, L('Публікують лише місто:', 'They publish only the city:'), m, y + 34, { font: F(20, 700), halo: null }); y += 34 + fs0 + 13; g.font = F(fs0, 500); for (const r of rows) { for (const [t, x] of r) text(g, t, m + x, y, { font: F(fs0, 500), fill: COL.mut, halo: null }); y += fs0 + 9; } }
  let x = m, fs = 21; y = h - 78; const kw = n => { g.font = F(n, 500); return Object.values(G).reduce((t, q) => t + g.measureText(q.n).width + 47, -26); }; while (kw(fs) > w - m * 2 && fs > 14) fs -= .5; for (const q of Object.values(G)) { g.font = F(fs, 500); const tw = g.measureText(q.n).width; g.fillStyle = q.c; g.beginPath(); g.arc(x + 7, y, 7, 0, 7); g.fill(); text(g, q.n, x + 21, y + 1, { font: F(fs, 500), halo: null }); x += tw + 47; }
  text(g, 'raisable.vc/robotics/atlas', m, h - 32, { font: F(23, 600), halo: null }); text(g, 'Map data © OpenStreetMap contributors', w - m, h - 32, { font: F(17, 400), fill: COL.mut, halo: null, align: 'right' });
  return { p, name: c ? c.n : L(`Мапа робототехніки: ${place}`, `Robotics map of ${place}`), file: `raisable-robotics-map-${c ? c.id : slug(towns.length === 1 ? towns[0] : 'bay area')}.png` };
}
function share(c) { const framed = self !== top, img = $('.bm-dlg img'), say = $('.bm-dlg p'), a = $('.bm-dlg a'), cp = $('[data-copy]'); img.removeAttribute('src'); img.alt = ''; a.hidden = true; say.textContent = L('Малюю картинку', 'Drawing the picture'); dlg.showModal(); setTimeout(() => { const q = poster(c); paint(); q.p.toBlob(b => { img.src = a.href = URL.createObjectURL(b); img.alt = q.name; a.download = q.file; a.hidden = framed; say.textContent = (framed ? (touch ? L('Затисни картинку, щоб зберегти. ', 'Press and hold the picture to save it. ') : L('Натисни правою кнопкою, щоб зберегти. ', 'Right-click the picture to save it. ')) : '') + L('1080 × 1350, розмір посту в стрічці.', '1080 × 1350, the size of a feed post.'); cp.dataset.u = 'https://raisable.vc/robotics/atlas/#map' + (c ? '-' + c.id : S.city ? '-' + slug(S.city) : ''); cp.textContent = L('Копіювати посилання', 'Copy the link'); }, 'image/png'); }, 30); o.track('bay_map_picture', { what: c ? c.n : 'view' }); }

/* ---------- controls ---------- */
$('.bm-lens').innerHTML = Object.entries(LENS).filter(([k, l]) => k === 'all' || C.some(l[1])).map(([k, l]) => `<button type="button" data-lens="${k}">${l[0]}</button>`).join('');
$('.bm-busy').hidden = busy[0] < 4; if (busy[0]) $('.bm-busy').innerHTML = `<b>${L(`${coN(busy[0])} в радіусі милі`, `${busy[0]} companies in one mile`)}</b><span>${L('Найщільніше місце, навколо', 'The densest spot, around')} ${esc(busy[1].n)}</span>`;
root.addEventListener('click', e => { if (e.target === dlg) return dlg.close(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.co) choose(C[d.co]); else if ('close' in d) { choose(null); go(V.k > .5 ? home() : V); } else if (d.city) toCity(d.city === S.city ? d.city : d.city); else if (d.lens) { S.lens = d.lens; S.sel = S.mile = null; S.city = ''; ver++; panel(); paint(); o.track('bay_map_lens', { lens: d.lens }); }
  else if (d.g) { const all = Object.keys(G); if (!S.off.size) all.forEach(k => k !== d.g && S.off.add(k)); else if (S.off.has(d.g)) S.off.delete(d.g); else S.off.add(d.g); if (S.off.size === all.length) S.off.clear(); S.sel = null; ver++; panel(); paint(); }
  else if ('pic' in d) share(d.pic === '' ? null : C[d.pic]); else if ('more' in d) { full = true; listView(); } else if (d.z) zoom(+d.z);
  else if ('home' in d) { S.sel = S.mile = null; S.city = ''; link(''); ver++; panel(); go(home()); }
  else if ('busy' in d) { S.sel = null; S.city = ''; S.mile = busy[1]; ver++; panel(); go({ x: busy[1].x, y: busy[1].y, k: Math.min(W, H) / (MILE * 2.35) }); }
  else if ('copy' in d) navigator.clipboard.writeText(d.u).then(() => { b.textContent = L('Скопійовано', 'Copied'); }, () => { b.textContent = d.u; }); else if ('shut' in d) dlg.close(); });
$('.bm-q').addEventListener('input', e => { S.q = e.target.value.trim().toLowerCase(); S.sel = null; S.city = ''; ver++; panel(); paint(); const l = DOT.filter(on); if (S.q && l.length === 1) go({ x: l[0].x, y: l[0].y, k: Math.max(V.k, .2) }); else if (S.q && l.length) go(fit(bounds(l))); else if (!S.q) go(home()); });
/* the address of a company or a city, the part after #map- */
function open(h) { const c = C.find(c => c.id === h), a = A.find(a => slug(a.n) === h); if (c) { if (c !== S.sel) choose(c); } else if (a) toCity(a.n); else if (S.sel || S.city) { S.sel = S.mile = null; S.city = ''; ver++; panel(); go(home()); } }
new ResizeObserver(size).observe(box); panel(); if (document.fonts) document.fonts.ready.then(() => paint());
return { root, o, open, size, S, C, DOT, DRY, A, near, choose, toCity, poster, go, home, get V() { return V; }, get paints() { return paints; } };
}
let one = null;
return { mount(slot, o, h) { if (!one || one.o.lang !== o.lang) one = make(o); slot.replaceChildren(one.root); one.size(); one.open(h || ''); return one; }, open(h) { if (one) one.open(h || ''); }, get now() { return one; } };
})();

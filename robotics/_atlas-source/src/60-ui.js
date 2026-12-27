/* ---------- Interface: state, routing, language, all screens ---------- */
const $ = id => document.getElementById(id);
/* the build for raisable.vc turns this on: English only, feedback form, no language switch */
const SITE = false;
const S = { lang: 'uk', tab: 'robots', robot: 'figure', part: null, comp: 'actuator', sub: null, ex: 0, model: null, who: null, bench: 'horizon', br: 'program', layer: 7, tour: -1, q: '', cl: 0, cp: '', mp: 'battery', il: 7, bc: '', ck: '', clay: 0, cn: 40, cm: 40, cs: 'new', nk: '', tq: '', view: 's', sec: 'factory', ft: Object.keys(FACTORIES)[0], xr: null, hand: 'shadow', grasp: 'open', hp: null, hv: 'all', sl: 0, sv: 'map', cat: '', bcat: '', hz: 12, place: 'us', own: {}, openK: ['C'], inv: '', hide: false, open: [], quiz: null, term: null };
const TABS = [['robots', 'Роботи', 'Robots'], ['hands', 'Кисті', 'Hands'], ['parts', 'Деталі', 'Parts'], ['layers', 'Шари', 'Layers'], ['models', 'AI-моделі', 'AI models'], ['companies', 'Довідник', 'Directory'], ['map', 'Мапа', 'Map'], ['suppliers', 'Постачальники', 'Suppliers'], ['contracts', 'Контракти', 'Contracts'], ['investors', 'Інвестори', 'Investors'], ['startup', 'Бюджет стартапу', 'Startup budget'], ['lean', 'Дешевий старт', 'Lean start'], ['terms', 'Словник', 'Glossary'], ['news', 'Новини', 'News']];
/* the top menu: six blocks that are always in view. A block with several sections shows them in the row below */
const NAV = [[['Залізо', 'Hardware'], ['robots', 'hands', 'parts']], ['layers'], ['models'], [['Компанії', 'Companies'], ['companies', 'map', 'suppliers', 'contracts', 'investors']], [['Бюджет стартапу', 'Startup budget'], ['startup', 'lean']], ['terms'], ['news']];
const ORDER = ['figure', 'optimus', 'atlas', 'digit', 'stretch', 'locus', 'neo', 'g1', 'ur', 'anymal', 'serve', 'zipline'];
/* one calm backdrop for every place: the robot is the only thing in colour. [backdrop, light behind the robot] */
const TONE = SITE ? [['#dcebe4', '#f3f9f6']] : [['#e3dfee', '#f5f3fa'], ['#1f1c29', '#363046']];
const VIEW = { ur: { az: -1.15 }, zipline: { zoom: .72 } };
const R = Object.fromEntries(ROBOTS.map(r => [r.id, r])), C = Object.fromEntries(COMPS.map(c => [c.id, c])), M = Object.fromEntries(MODELS.map(m => [m.id, m]));
const SX = Object.fromEntries(Object.entries(SECTORS).map(([p, a]) => [p, Object.fromEntries(a.map(x => [x.id, x]))])), xrob = () => SX[S.sec][S.xr];
/* a factory comes in several types, each with a scene and a row of robots of its own; every other place has one */
const hall = () => S.sec === 'factory' ? S.ft : S.sec, sceneOf = id => FACTORIES[id] || SECTOR_INFO[id], secOf = id => FACTORIES[id] ? 'factory' : id;
const rowOf = id => FACTORIES[id] ? FACTORIES[id].r.filter(i => SX.factory[i]).map(i => SX.factory[i]) : SECTORS[id], mainsOf = id => ORDER.filter(i => FACTORIES[id] ? FACTORIES[id].r.includes(i) : R[i].place === id);
const hallHash = () => `robots-${S.sec}${S.sec === 'factory' ? '-' + S.ft : ''}`, hallName = () => X(S.sec === 'factory' ? FACTORIES[S.ft].n : PLACES[S.sec]);
/* a robot that works in two types of factories carries the type in its address, so a link and the back button lead to the same row */
const botHash = id => `robots-${S.sec}-${id}` + (S.sec === 'factory' && Object.values(FACTORIES).filter(f => f.r.includes(id)).length > 1 ? '-' + S.ft : '');
const toHall = id => { if (!FACTORIES[S.ft].r.includes(id)) S.ft = Object.keys(FACTORIES).find(f => FACTORIES[f].r.includes(id)) || S.ft; };
/* pictures of the layers: files on the site, inside the page in the private version */
const layPic = k => SITE ? `../assets/img/atlas/${k}.webp` : LAYER_PICS[k];
const CO = new Set(COMPANIES.map(c => c[0]));

/* language: every text is [ukrainian, english] or one shared string */
const nb = s => typeof s === 'string' ? s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=(?:млн|млрд|тис\.|кг|мм|см|год|USD)(?![а-яіїє]))/g, '$1\u00a0') : s;   /* keep 50 000 on one line */
const T = x => nb(Array.isArray(x) ? x[S.lang === 'uk' ? 0 : 1] : x ?? '');
const L = (uk, en) => S.lang === 'uk' ? uk : en;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const X = x => esc(T(x));
const num = (n, d = 1) => Number(n).toLocaleString(S.lang === 'uk' ? 'uk-UA' : 'en-US', { maximumFractionDigits: d });
const MON = [['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']];
const date = d => { if (!d) return ''; const [y, m] = d.split('-'); return m ? MON[S.lang === 'uk' ? 0 : 1][m - 1] + ' ' + y : y; };
const plural = (n, a, b, c) => { const x = n % 100, y = n % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
/* u2: a second page, when one page does not show the whole row */
const srcs = x => src(x.u) + (x.u2 ? ', ' + src(x.u2, L('джерело&nbsp;2', 'source&nbsp;2')) : '');
const src = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t || L('Джерело', 'Source')}</a>` : '';
const dark = () => { if (SITE) return false; const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };

/* supplier of a part in words */
const kind = p => p.s === 'own' ? 'own' : p.s ? 'ext' : '';
const supplier = p => p.s === 'own' ? L('робить сам', 'in-house') : p.s || L('назви не знайдено', 'no public name');
const said = p => esc(supplier(p)) + (p.s && p.c === 'r' ? `<small>${L('пише преса', 'press report')}</small>` : p.c === 'o' ? `<small>${L('відомо про іншу версію', 'another version')}</small>` : '');
const sure = p => !p.s ? L('Ми не знайшли публічної назви постачальника цієї деталі.', 'We found no public name for the supplier of this part.') : p.c === 'c' ? L('Підтвердив виробник або постачальник.', 'Confirmed by the maker or the supplier.') : p.c === 'o' ? L('Виробник або постачальник назвав його для іншої версії цього робота.', 'The maker or the supplier named it for another version of this robot.') : L('Пише преса або розбір. Виробник не підтверджував.', 'Reported by press or a teardown. Not confirmed by the maker.');
const ownBadge = m => m.own === 'none' ? `<span class="badge">${L('Без своєї моделі', 'No model of its own')}</span>` : m.own === 'mixed' ? `<span class="badge own">${L('Своя', 'Own')}</span> <span class="badge ext">${L('+ партнерська', '+ partner’s')}</span>` : `<span class="badge own">${m.ids.length ? L('Своя модель', 'Own model') : L('Свій софт', 'Own software')}</span>`;
/* a table with named columns: [uk, en, width %]. On a phone every cell carries its column name */
const tbl = (cols, rows, cls = '') => `<table class="gt ${cls}">${thead(cols)}<tbody>${rows.map(r => `<tr>${r.map((c, i) => td(cols[i], c)).join('')}</tr>`).join('')}</tbody></table>`;
const thead = cols => `<thead><tr>${cols.map(c => `<th scope="col"${c[2] ? ` style="width:${c[2]}%"` : ''}>${X(c)}</th>`).join('')}</tr></thead>`;
const td = (col, c, more = '') => `<td data-l="${X(col)}"${more}>${c || ''}</td>`;
const rowHead = (a, b) => `<div class="rh"><span>${a}</span><span>${b}</span></div>`;
const coChip = n => n === 'TDK' ? `<button data-a="cp" data-v="tdk">TDK</button>` : CO.has(n) ? `<button data-a="co" data-v="${esc(n)}">${esc(n)}</button>` : `<span>${esc(n)}</span>`;

/* ---------- 3D ---------- */
/* from this width on the page is a desktop page: the scene, the card and the shelf lie on one screen */
const desk = () => innerWidth >= 700;
/* does the card stand beside the 3D stage? Below 960 px there is no room for it and for the labels, so it goes under the stage */
const beside = () => innerWidth >= ($('lab').classList.contains('scene') ? 700 : 960);
const WIDE = 560;   /* narrower stages show only the selected label */
let stage = null, bots = {}, layoutDue = false, tags = [], shown = '';
try { stage = new Stage($('gl'), $('stage'), onPick); } catch (e) { console.warn('3D is unavailable', e); }
const is3D = () => S.tab === 'robots' || S.tab === 'parts' || S.tab === 'hands';
const FIG3 = { r: id => ROBOT_3D[id](), t: id => T3[id](), s: id => SCENE_3D(sceneOf(id).s.map(i => [i, SX[secOf(id)][i].shape])), c: id => PART_3D[id](), h: id => HAND_3D(H[id].fig) };
const build = (k, id) => {
  const n = k + id, b = bots[n] || FIG3[k](id); delete bots[n]; bots[n] = b;   /* the last one used stands last */
  if (PHONE && stage) for (const o of Object.keys(bots).slice(0, -8)) if (bots[o] !== stage.bot) { bots[o].g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); delete bots[o]; }   /* a phone keeps the last eight models */
  return b;
};
/* what stands on the stage: r a robot in detail, t a robot shown by its type, s a whole sector, c a component */
const cur = () => S.tab === 'parts' ? ['c', S.comp] : S.tab === 'hands' ? ['h', S.hand] : S.view === 's' ? ['s', hall()] : S.view === 't' ? ['t', xrob().shape] : ['r', S.robot];
const typeKeys = sh => { const b = build('t', sh); return Object.keys(PARTS).filter(k => b.anchor[k]); };
const keysNow = () => { const [k, id] = cur(); return k === 'c' ? Object.keys(C[id].sub) : k === 'h' ? handKeys(id) : k === 's' ? sceneOf(id).s : k === 't' ? typeKeys(id) : Object.keys(R[id].parts); };
const selNow = () => S.tab === 'robots' ? S.part : S.tab === 'hands' ? S.hp : S.sub;
const tone = () => TONE[+dark()][0];

function show(force) {
  const [kd, id] = cur(), k = kd + id + dark();
  TONE[+dark()].forEach((c, i) => document.querySelector('main,.atlas').style.setProperty(i ? '--tone2' : '--tone', c));
  if (!stage || (k === shown && !force)) return;
  shown = k; ACCENT.set(SITE ? '#00a383' : dark() ? '#6f82ff' : '#1f35ff');
  const bot = build(kd, id), v = kd === 'h' ? { az: -.62, el: .14 } : kd === 'c' ? C[id] : kd === 'r' ? VIEW[id] || {} : kd === 's' ? { az: .3, zoom: { warehouse: .98, home: .88, lab: .92, plant: .86, street: 1, air: .85 }[id] || .87, el: .34, far: { warehouse: .08, lab: .2, home: .12, air: .26, plant: .18, street: .18 }[id] || .08 } : { zoom: .95 };
  const set = kd === 's' ? makeSet(id, tone(), dark() ? .5 : .42) : null; if (set) { set.scale.setScalar(1.45); set.position.z = -1.1; }
  if (kd === 'h') bot.pose(S.grasp, true);
  stage.resize(); insets();
  stage.show(bot, keysNow().filter(x => bot.anchor[x]), { set, zoom: v.zoom || (kd === 'r' ? .88 : 1), az: v.az, el: v.el, far: v.far, anim: true, ex: S.ex, spread: kd === 'c', still: kd === 'h', wide: kd === 's', sun: kd === 'h' && [-1.5, 5.4, 2.7] });
  if (kd !== 's') insets(true);                         /* now the shape of the new object is known */
  const first = !show.done; show.done = true;
  if (first) stage.step(0);                             /* the first robot is there at once, before any animation frame */
  else if (!reduced && !S.ex) stage.ex = .55;           /* parts fly together when a robot appears */
  if (selNow()) stage.select(selNow());
  layoutDue = true; drawTags();
}
/* what the card, the tray and the headline leave free on the stage, in px from its edges */
let free = { l: 12, r: 12, b: 16, w: 0, t: 86, rb: 0 };
const COL = 112;     /* a column of short labels on a phone */
/* on a phone the labels stay as long as they leave the hand at least half of the size it could have without them */
const narrow = () => { if (S.tab !== 'hands' || !stage || free.w >= WIDE || free.w < 326) return false; const a = stage.aspect(), h = stage.h - free.t - 40; return Math.min(h, (free.w - 2 * COL) / a) > (S.ex || S.grasp !== 'open' ? .6 : .5) * Math.min(h, free.w / a); };
const slim = () => free.w < WIDE && !narrow();
/* the rows above and below set the height of the scene, so they are measured before anything is placed in it */
const sizes = () => { const lab = $('lab').style; lab.setProperty('--th', $('tray').offsetHeight + 'px'); lab.setProperty('--sh', $('shelf').offsetHeight + $('kinds').offsetHeight + (SITE ? $('whatis').offsetHeight : 0) + 'px'); };
function insets(reset) {
  $('lab').classList.toggle('asking', !!S.quiz);
  if (!stage) return;
  sizes();
  const q = $('stage').getBoundingClientRect(), wide = beside(), h = $('head'), hb = h.offsetTop + h.offsetHeight;
  const over = wide && innerWidth < 1180, scn = $('lab').classList.contains('scene');
  if (wide) { const t = $('tray').getBoundingClientRect(), p = $('panel').getBoundingClientRect(), l = t.left - q.left; free = { l, r: scn ? l : q.right - p.left + 20, b: q.bottom - t.top, t: over && !scn ? 16 : 74, rb: over && !scn ? 54 : 0 }; } else { const e = h.offsetLeft; free = desk() ? { l: e, r: e, b: 12, t: 24, rb: 54 } : { l: e, r: e, b: 12, t: 86, rb: S.tab === 'hands' ? 54 : 0 }; }
  if (!wide && !scn && q.width - free.l - free.r >= WIDE) free.rb = 52;   /* the buttons lie in the lower right corner, under the labels */
  free.w = q.width - free.l - free.r; $('stage').classList.toggle('narrow', narrow());
  if (slim() !== insets.slim) { insets.slim = slim(); $('stage').classList.toggle('narrow', narrow()); if (tags.length) markTags(); layoutDue = true; }   /* the window became narrow or wide: labels appear or go */
  free.rt = 0; insets.tw = 0; stage.hold = S.tab !== 'robots' || !slim();   /* only on a phone, where a robot has no labels, the camera comes closer to the chosen part */
  if (S.quiz) {   /* the robot stands beside the question, or under it where there is no room */
    const c = document.querySelector('.quiz'), cr = c ? c.offsetLeft + c.offsetWidth : 0; S.quiz.h = Math.max(S.quiz.h || 164, c ? c.offsetHeight : 0);
    if (q.width - free.r - cr >= 230) stage.setView(cr + 10, 22, free.r, free.b + 14 + free.rb);
    else stage.setView(wide ? free.l : 6, S.quiz.h + 24, wide ? free.r : 6, wide ? free.b + 10 : 16);
  }
  else if (!slim() && scn) stage.setView(free.l + 150 + (over ? 0 : 60), h.offsetTop + h.firstElementChild.offsetHeight + 8, free.r + 150, free.b + 14);
  else if (!slim()) {   /* the object never meets the headline, the slider or the labels: it stands beside them or under them, whichever makes it bigger */
    const hand = S.tab === 'hands', col = narrow() ? COL : 150, rg = document.createRange(), tk = h.querySelector('.take'); rg.selectNodeContents(h.firstElementChild);
    const tw = insets.tw = Math.max(rg.getBoundingClientRect().width, tk ? tk.offsetWidth : 0), b = free.b + (wide ? 18 : 16), k = stage.aspect();
    const size = ([l, t, r]) => Math.min(q.height - t - b, (q.width - l - r) / k), low = !wide || over, tl = free.r + $('tools').offsetWidth + 14, rc = narrow() ? free.r + col : Math.max(free.r + 184, low ? tl : 0), A = [free.l + Math.max(col, tw + 28), over ? 20 : 22, Math.max(rc, tl)], B = [free.l + col, hb + (hand ? 10 : 0), rc], beat = wide && size(A) > size(B);
    const [l, t, r] = beat ? A : B; stage.setView(l, t, r, b, reset === true); if (!beat && (hand || !wide)) free.rt = hb + (hand ? 12 : 4);
  }
  else {   /* a phone: above the button in the corner or to the left of it, whichever makes the object bigger */
    const t = hb + 12, b = free.b + 20 + (stage.hold && selNow() ? 40 : 0), z = $('tools'), k = stage.aspect(), size = (r, b) => Math.min(q.height - t - b, (q.width - free.l - r) / k), side = free.r + z.offsetWidth + 8, up = b + z.offsetHeight + 2;
    if (!z.offsetWidth || S.tab === 'hands') stage.setView(free.l, t, free.r, b, reset === true); else if (size(side, b) > size(free.r, up)) stage.setView(free.l, t, side, b, reset === true); else stage.setView(free.l, t, free.r, up, reset === true);
  }
}
if (stage) {
  stage.onHover = k => { for (const t of tags) t.el.classList.toggle('hov', t.k === k); };
  stage.onFrame = () => {
    closer(); if (isNear) { const c = stage.cam.position, m = Math.hypot(c.x - camWas[0], c.y - camWas[1], c.z - camWas[2], stage.ex - camWas[3]) > 2e-3 * stage.dist; camWas.set([c.x, c.y, c.z, stage.ex]); if (!m && !still) layoutDue = true; still = !m; }   /* the labels take new places once the picture stands still */
    if (layoutDue && Math.abs(stage.ex - stage.exT) < .02 && !stage.fly) { layoutDue = false; placeTags(); }
    drawLines();
    const e = stage.ex.toFixed(3); if (e !== stage.exCss) { stage.exCss = e; $('head').style.setProperty('--ex', e); if (intro && $('ex')) slide(stage.ex); }   /* the headline comes apart together with the robot */
  };
  /* two fingers bring the object closer, not the page, also when one of them lands on a label */
  { const el = $('stage'), gap = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); let from = 0, len = 0;
    const end = () => { if (from) { from = 0; stage.ctl.enabled = true; stage.hand(false); layoutDue = true; stage.dirty = 6; } };
    el.addEventListener('touchstart', e => { if (e.touches.length !== 2 || ![...e.touches].some(t => t.target !== $('gl'))) return end(); e.preventDefault(); from = gap(e); len = stage.cam.position.distanceTo(stage.ctl.target); stage.ctl.enabled = false; stage.hand(true); }, { passive: false });
    el.addEventListener('touchmove', e => { if (from && e.touches.length === 2) stage.reach(len * from / Math.max(20, gap(e))); }, { passive: true });
    for (const n of ['touchend', 'touchcancel']) el.addEventListener(n, end, { passive: true }); }
  /* a turn or a wheel that begins on a name goes to the object under it; a press that stays in place picks the part */
  { const box = $('tags'); let from = null;
    document.addEventListener('touchstart', e => { if (e.touches.length > 1) from = null; }, { capture: true, passive: true });   /* two fingers are a pinch, not a turn */
    box.addEventListener('pointerdown', e => { from = e.isPrimary ? new PointerEvent('pointerdown', e) : null; });
    box.addEventListener('pointermove', e => { if (from && e.buttons && e.pointerId === from.pointerId && stage.ctl.enabled && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > 6) { const p = from; from = null; $('gl').dispatchEvent(p); } });
    for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { from = null; });
    box.addEventListener('wheel', e => { if (!isNear) return; e.preventDefault(); $('gl').dispatchEvent(new WheelEvent('wheel', e)); }, { passive: false }); }
  /* the slider does not change its place under the finger */
  document.addEventListener('pointerdown', e => { if (e.target.id === 'ex') sliding = true; }, true);
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { if (sliding) { sliding = false; stage.dirty = Math.max(stage.dirty, 6); } }, true);
  $('gl').style.touchAction = 'pan-y';   /* a vertical swipe scrolls the page, a sideways one turns the robot */
  stage.ctl.addEventListener('end', () => { layoutDue = true; stage.dirty = Math.max(stage.dirty, 6); });
  { const o = new ResizeObserver(() => { insets(); layoutDue = true; stage.dirty = 6; }); for (const i of ['stage', 'tray', 'head', 'shelf', 'kinds', 'panel']) o.observe($(i)); }
  new IntersectionObserver(e => { stage.inView = e[0].isIntersecting; stage.on = is3D() && stage.inView; if (stage.on) { stage.woke = performance.now() - 900; stage.dirty = 6; } }).observe($('stage'));   /* back in view: the show goes on, after the page has stopped scrolling */
}
const slide = v => { const e = $('ex'); if (e) { e.value = v * 100; e.style.setProperty('--v', v * 100 + '%'); } };
/* once, on arrival: the robots open and close by themselves, so it is clear what the slider does */
let intro = 0;
function playIntro() {
  if (!stage || reduced || S.tab !== 'robots' || S.view === 't' || S.part) return;
  const set = v => { S.ex = v; stage.slow = 3; stage.explode(v); }, t = [setTimeout(() => { intro = 1; set(1); }, 900), setTimeout(() => set(0), 3300), setTimeout(() => stop(), 5200)];
  const EV = ['pointerdown', 'keydown', 'hashchange'], stop = () => { t.forEach(clearTimeout); intro = 0; stage.slow = 0; slide(S.ex); for (const e of EV) removeEventListener(e, stop, true); };
  for (const e of EV) addEventListener(e, stop, true);
}
function onPick(k) {
  if (S.quiz) return quizPick(k);
  if (S.tab === 'robots' && S.view === 's') { if (k) go(botHash(k)); return; }
  if (k === selNow()) k = null;
  pick(k);
}
function pick(k) {
  if (S.tab === 'robots') S.part = k; else if (S.tab === 'hands') S.hp = k; else S.sub = k;
  if (stage) { stage.select(k); if (slim() && stage.hold) insets(); closer(); }
  layoutDue = true; setHash(); drawPanel(); markTags(); if (stage && slim() && !isNear) placeTags(); save();
  $('panel').scrollTop = 0;
}

/* labels with leader lines */
let headBox = null;   /* right edge and bottom of the headline block */
/* a left line that would cut through the headline block first runs level below it, then turns up */
const bend = (b, m, x, y) => { if (!headBox) return b; const [r, h] = headBox; return b < r && r < x - 8 && m > h && m + (y - m) * (r - b) / (x - b) < h ? r : b; };
function drawTags() {
  closer();
  const quiz = !!S.quiz, bot = stage && stage.bot;
  const list = bot && !quiz ? keysNow().filter(k => bot.anchor[k] && k !== 'beam') : [];   /* lidar beams spin, a label would chase them */
  $('tags').innerHTML = list.map(k => {
    const kd = cur()[0], x = kd === 's' && SX[S.sec][k], q = kd === 'r' && R[S.robot].parts[k];
    if (x) return `<button class="tag" data-a="xr" data-v="${S.sec}-${k}"><b>${X(x.n)}</b><span>${X(SHAPES[x.shape])}</span></button>`;
    return `<button class="tag ${q ? kind(q) : ''}" data-a="part" data-v="${k}"><b>${X(kd === 'c' ? C[S.comp].sub[k] : kd === 'h' ? HPART[k].n : PARTS[k].n)}</b>${q ? `<span>${esc(supplier(q))}</span>` : ''}</button>`;
  }).join('');
  $('lines').innerHTML = list.map(() => '<g><path class="halo"/><path/><circle r="3.5"/></g>').join('');
  const g = $('lines').children;
  tags = [...$('tags').children].map((el, i) => ({ el, k: list[i], g: g[i], x: 0, y: 0, side: 0 }));
  markTags(); placeTags();
}
function markTags() {
  const sel = selNow(), small = stage && slim() && !isNear;
  for (const t of tags) {
    const on = t.k === sel;
    t.el.classList.toggle('sel', on); t.el.classList.toggle('dim', !!sel && !on); t.el.hidden = small && !on; if (small && !on) t.set = 0;
    t.g.setAttribute('class', on ? 'sel' : sel ? 'dim' : ''); t.g.style.display = small && !on ? 'none' : '';
  }
}
function placeTags() {
  if (!stage || !stage.bot || !tags.length) return;
  if (isNear) return placeNear();
  const W = stage.w, H = stage.h, bot = stage.bot, top = free.rt || free.t, low = H - free.b - (S.tab === 'hands' && !beside() ? 2 : 14);
  /* a label whose part is covered by the object in the hand would point at the object, so it goes away */
  stage.aimMarks(); for (const t of tags) { t.off = !!bot.at && bot.at[t.k] === null && t.k !== selNow(); t.el.style.visibility = t.off ? 'hidden' : ''; }
  const on = tags.filter(t => !t.off);
  const spot = t => { const p = stage.point(t.k); t.p = p ? stage.project(p) : [W / 2, H / 2]; };
  for (const t of on) { spot(t); t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; }
  if (slim()) { const t = on.find(t => t.k === selNow()); if (t) { t.side = 2; move(t, free.l, H - free.b - 10 - t.h); } return drawLines(); }
  const mid = on.reduce((a, t) => a + t.p[0], 0) / on.length, half = Math.ceil(on.length / 2), byX = [...on].sort((a, b) => a.p[0] - b.p[0]);
  const hd = $('head'), hb = hd.offsetTop + hd.offsetHeight; let lf, rt; headBox = insets.tw ? [hd.offsetLeft + insets.tw + 6, hb] : null;
  if (bot.sides && !stage.touched) { const flip = +(bot.name === 'hook'); lf = on.filter(t => bot.sides[t.k] === flip); rt = on.filter(t => bot.sides[t.k] !== flip); }
  else {
    const nl = clampN(byX.filter(t => t.p[0] < mid).length, on.length - half - 1, half + 1); lf = byX.slice(0, nl); rt = byX.slice(nl);
    /* a part next to the headline gets its label on the right, so its line does not cross the text */
    const up = lf.filter(t => t.p[1] < hb), all = [...rt, ...up]; if (up.length && all.reduce((a, t) => a + t.h + 8, 0) < H - free.b - free.rb - top - 14) { lf = lf.filter(t => !up.includes(t)); rt = all; }
  }
  /* the best place is covered or the label changed sides: take the open place nearest to the label */
  const near = (t, side) => { const o = bot.open && bot.open[t.k]; if (!o || !o.length) return; const v = new THREE.Vector3(), x = o.map(q => stage.project(q.getWorldPosition(v))[0] * (side ? 1 : -1)); bot.at[t.k] = o[x.indexOf(Math.max(...x))]; spot(t); };
  if (bot.open) for (const [l, side] of [[lf, 0], [rt, 1]]) for (const t of l) if (bot.open[t.k] && bot.at[t.k] !== bot.mark[t.k][0]) near(t, side);
  /* a line that would run over the headline or the slider goes to the other side */
  const x1 = hd.offsetLeft + insets.tw + 10, over = t => { const a = free.l + t.w + 10; return insets.tw && t.p[0] > x1 && x1 > a && hb + 24 + (t.p[1] - hb - 24) * (x1 - a) / (t.p[0] - a) < hb - 4; }, mv = lf.filter(over);
  mv.forEach(t => near(t, 1)); rt.push(...mv); lf = lf.filter(t => !mv.includes(t));
  /* no room on one side: the nearest labels go to the other */
  let gap = 8; const need = l => l.reduce((a, t) => a + t.h + gap, -gap), room = low - free.rb - top + 4, left = low - hb - 8;
  if (need([...lf, ...rt]) + gap > room + left) gap = 3;   /* a low window: the labels stand closer */
  rt.sort((a, b) => a.p[0] - b.p[0]); while (rt.length && need(rt) > room) lf.push(rt.shift());
  lf.sort((a, b) => b.p[0] - a.p[0]); while (lf.length > 1 && need(lf) > left && need(rt) + lf[0].h + gap <= room) rt.push(lf.shift());
  column(lf, 0, hb + 12, low); column(rt, 1, top, low - free.rb);
  drawLines();
  function column(list, side, top, bot) {
    list.sort((a, b) => a.p[1] - b.p[1]);
    bot = Math.max(bot, top + need(list));
    const spread = () => {
      let y = top; for (const t of list) { t.y = Math.max(y, t.p[1] - t.h / 2); y = t.y + t.h + gap; }
      y = bot; for (const t of [...list].reverse()) { t.y = Math.min(t.y, y - t.h); y = t.y - gap; }
      y = top; for (const t of list) { t.y = Math.max(t.y, y); y = t.y + t.h + gap; }
    };
    spread();
    /* two neighbours whose lines cross change places */
    const X0 = side ? W - free.r - 180 : free.l + 130, at = (t, x) => { const m = t.y + t.h / 2; return m + (t.p[1] - m) * (x - X0) / (t.p[0] - X0 || 1); };
    for (let n = 0, again = 1; n < 6 && again; n++) { again = 0; for (let i = 1; i < list.length; i++) { const a = list[i - 1], b = list[i], x = side ? Math.max(a.p[0], b.p[0]) : Math.min(a.p[0], b.p[0]); if (at(a, x) > at(b, x) + 1) { list[i - 1] = b; list[i] = a; spread(); again = 1; } } }
    const x = narrow() ? W - free.r + 6 - Math.max(...list.map(t => t.w), 0) : W - free.r - 170;   /* on a phone the column is as wide as its longest label */
    for (const t of list) { t.side = side; move(t, side ? x : free.l - 8, t.y); }
  }
}
/* Someone brought the object closer: the columns at the sides would lie on top of it, so every label moves next to its part and stays with it.
   A part out of sight has neither a label nor a line. */
let isNear = false, still = true, sliding = false, parted = 0, solid = []; const camWas = new Float64Array(4);
function closer() {
  const c = $('stage').classList, close = !!stage && !S.quiz && (stage.near() || sliding && c.contains('close')), on = close || !!stage && !S.quiz && !intro && slim() && S.ex > .6;   /* on a phone a robot taken apart has room for names too */
  c.toggle('slimv', free.w < WIDE); if (close !== c.contains('close')) { const k = document.querySelector('#head .take'); if (k && close) $('head').style.setProperty('--up', k.offsetTop - 2 + 'px'); c.toggle('close', close); layoutDue = true; }
  if (on === isNear) return;
  isNear = on; c.toggle('near', on);
  for (const t of tags) { t.off = true; t.set = 0; t.el.style.visibility = t.g.style.visibility = 'hidden'; }
  markTags(); layoutDue = true; stage.dirty = Math.max(stage.dirty, 6);
}
function placeNear() {
  const W = stage.w, H = stage.h, q = $('stage').getBoundingClientRect(), tight = free.w < WIDE, sel = selNow(), x0 = tight ? 8 : free.l, x1 = W - (tight ? 8 : free.r), y0 = 8, y1 = H - (tight ? 8 : free.b + 6);
  const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left - q.left, y: r.top - q.top, w: r.width, h: r.height } : null; }, taken = [box($('tools')), box(tight ? document.querySelector('#head .take') : $('head'))].filter(Boolean); solid = [...taken];
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, inside = p => p[0] > x0 + 4 && p[0] < x1 - 4 && p[1] > y0 + 4 && p[1] < y1 - 4 && !taken.some(b => hit(b, { x: p[0] - 4, y: p[1] - 4, w: 8, h: 8 }, 0));
  const hit = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
  stage.aimMarks(); stage.bot.g.updateMatrixWorld(true); const seen = stage.bot.meshes.filter(inSight), list = [];
  /* a big part whose own point is out of the picture is marked where it shows, nearest to the middle */
  let gr = null; const grid = () => {
    if (gr) return gr; gr = {}; const best = {};
    for (let y = y0 + 12; y < y1; y += 24) for (let x = x0 + 12; x < x1; x += 24) {
      if (!inside([x, y])) continue; stage.ray.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, stage.cam);
      const h = stage.ray.intersectObjects(seen, false).find(h => h.object.material.opacity > .3); if (!h) continue;
      const k = h.object.userData.part, d = Math.hypot(x - cx, y - cy); if (d >= best[k]) continue;
      best[k] = d; const m = h.object, q = m.worldToLocal(h.point.clone()), still = stage.pts[k] && stage.pts[k][2], w = h.point.clone(), e0 = stage.ex;
      gr[k] = { at: still ? () => w.clone().addScaledVector(still[1], stage.ex - e0) : () => q.clone().applyMatrix4(m.matrixWorld), p: [x, y], c: 1 };   /* on a part that spins the point stands still */
    }
    return gr;
  };
  for (const t of tags) {
    const all = stage.spots(t.k).map((at, i) => { const v = at(); return v && { at, v, i, p: stage.project(v) }; }).filter(s => s && inside(s.p)), far = s => Math.hypot(s.p[0] - cx, s.p[1] - cy);
    all.sort((a, b) => (a.i ? 1 : 0) - (b.i ? 1 : 0) || far(a) - far(b));
    for (const s of all.slice(0, 9)) if ((s.c = stage.clear(t.k, s.v, seen)) > 0) break;
    const s = all.find(s => s.c > 0) || stage.pts && grid()[t.k] || all.find(s => s.c === 0) || null;
    t.off = !s; if (s) { t.hub = stage.hub(t.k); t.at = s.at; t.p = s.p; t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; list.push(t); }
  }
  list.sort((a, b) => (b.k === sel) - (a.k === sel) || Math.hypot(a.p[0] - cx, a.p[1] - cy) - Math.hypot(b.p[0] - cx, b.p[1] - cy));
  const dots = list.map(t => ({ x: t.p[0] - 4, y: t.p[1] - 4, w: 8, h: 8 }));
  for (const t of list) {
    const [x, y] = t.hub ? stage.project(t.hub()) : t.p, w = t.w, h = t.h, tries = []; let got = null;
    for (const g of t.hub ? [72, 96, 48, 28] : [12, 28, 48, 72]) tries.push([g, -h / 2], [-g - w, -h / 2], [g, -g - h / 2], [-g - w, -g - h / 2], [g, g - h / 2], [-g - w, g - h / 2], [-w / 2, -g - h], [-w / 2, g]);
    if (t.dx != null) tries.unshift([t.dx, t.dy]);      /* the old place is kept while it is free */
    for (const [dx, dy] of tries) { const b = { x: x + dx, y: y + dy, w, h }; if (b.x < x0 || b.y < y0 || b.x + w > x1 || b.y + h > y1 || taken.some(o => hit(b, o, 5)) || dots.some(o => hit(b, o, 2))) continue; got = b; t.dx = dx; t.dy = dy; break; }
    if (!got && t.k === sel) { got = { x: x0, y: y1 - h, w, h }; t.dx = got.x - x; t.dy = got.y - y; }
    if (got) taken.push(got); else { t.off = true; t.dx = null; }
  }
  for (const t of tags) { if (t.off) t.dx = null; t.el.style.visibility = t.off ? 'hidden' : ''; }
  drawLines();
}
const clampN = (v, a, b) => Math.max(Math.min(v, b), Math.min(a, b));
/* a new label appears in its place, only later moves are animated */
function move(t, x, y) {
  t.x = x; t.y = y; const e = t.el.style; if (!t.set) e.transition = 'none';
  e.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  if (!t.set) { t.set = 1; void t.el.offsetWidth; e.transition = ''; }
}
/* labels move to their places once the fingers have stopped */
let settleT = 0;
function settle() { clearTimeout(settleT); if (!reduced) for (const t of tags) { t.el.style.opacity = t.g.style.opacity = 0; } settleT = setTimeout(() => { layoutDue = true; stage.dirty = 6; for (const t of tags) { t.el.style.opacity = t.g.style.opacity = ''; } }, reduced ? 0 : 1000); }
function drawLines() {
  if (!stage || !stage.bot) return;
  if (isNear) {
    const up = [];
    for (const t of tags) {
      const v = t.off ? null : t.at(), [x, y] = v ? stage.project(v) : [-1, -1], on = x > 0 && y > 0 && x < stage.w && y < stage.h;   /* a part that left the picture takes its name along */
      t.el.style.visibility = t.g.style.visibility = on ? '' : 'hidden'; if (!on) continue;
      const [hx, hy] = t.hub ? stage.project(t.hub()) : [x, y], a = clampN(hx + t.dx, 4, stage.w - t.w - 4), b = clampN(hy + t.dy, 4, stage.h - t.h - 4); t.el.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`;
      const d = `M${a + t.w / 2} ${b + t.h / 2}L${x} ${y}`; t.g.children[0].setAttribute('d', d); t.g.children[1].setAttribute('d', d); t.g.lastChild.setAttribute('cx', x); t.g.lastChild.setAttribute('cy', y); up.push([a, b, t.w, t.h]);
    }
    /* a part that moves can carry its name onto another one or under the slider: then every name looks for a new place, at most four times a second */
    const now = performance.now(), on = (p, q) => p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3], fix = solid.map(b => [b.x, b.y, b.w, b.h]);
    if (now - parted > 250 && up.some((p, i) => fix.some(q => on(p, q)) || up.some((q, j) => j > i && on(p, q)))) { parted = now; layoutDue = true; }
    return;
  }
  for (const t of tags) {
    if (t.g.style.display === 'none') continue;
    if (!t.set) { t.el.style.visibility = t.g.style.visibility = 'hidden'; continue; }   /* the window has just become wide and this label has no place yet */
    const p = t.off ? null : stage.point(t.k); t.g.style.visibility = p ? '' : 'hidden'; if (!p) continue;
    const [x, y] = stage.project(p); let d;
    if (t.side === 2) d = `M${t.x + 24} ${t.y}L${x} ${y}`;
    else { const a = t.side ? t.x + 2 : t.x + t.w - 2, e = narrow() ? 6 : 18, b = a + (t.side ? -e : e), m = t.y + t.h / 2; d = `M${a} ${m}H${t.side ? b : bend(b, m, x, y)}L${x} ${y}`; }
    t.g.children[1].setAttribute('d', d); t.g.lastChild.setAttribute('cx', x); t.g.lastChild.setAttribute('cy', y);
  }
}

/* small pictures for the picker are made in advance by src/pics/thumbs.js, so a phone does not have to draw every robot of the row */
const picOf = id => SITE ? `../assets/img/atlas/t/${id}.webp` : THUMBS[id];
/* the same row with another robot chosen: only the mark moves, the pictures stay and the row does not jump */
const fillRow = (e, h) => {
  const bare = h.replace(/aria-pressed="\w+"/g, ''); if (e.bare !== bare) { e.bare = bare; e.innerHTML = h; return; }
  const on = [...h.matchAll(/aria-pressed="(\w+)"/g)]; e.querySelectorAll('[aria-pressed]').forEach((b, i) => b.setAttribute('aria-pressed', on[i][1]));
};

/* ---------- 3D screen around the canvas ---------- */
/* the headline is the control: its last word falls apart with the robot */
const AP = [[0, .02, -4], [1, -.07, 5], [2, .05, -6], [3, -.05, 4], [4, .07, 7], [5, -.03, -5], [6, .05, 6]];
const apart = w => `<span class="ap">${[...w].map((c, i) => `<i style="--i:${AP[i][0]};--y:${AP[i][1]};--r:${AP[i][2]}">${c}</i>`).join('')}</span>`;
const SAY = { warehouse: ['склад', 'a warehouse'], home: ['дім', 'a home'], lab: ['лабораторію', 'a lab'], plant: ['промоб’єкт', 'a job site'], street: ['вулицю', 'a street'], air: ['небо', 'the sky'] };
const INSIDE = { warehouse: ['Роботи на складі', 'Robots in a warehouse'], home: ['Роботи вдома', 'Robots at home'], lab: ['Роботи в лабораторії', 'Robots in a lab'], plant: ['Роботи на промоб’єкті', 'Robots on a job site'], street: ['Роботи на вулиці', 'Robots on the street'], air: ['Роботи в повітрі', 'Robots in the air'] };
const whole = n => esc(n).replace(/[^\s\u00a0]*-[^\s\u00a0]*/g, '<span style="white-space:nowrap">$&</span>');   /* a model number does not break at its hyphen */
function headline(n) {
  if (!stage || n.length > 17) return `<h1>${esc(n)}</h1>`;
  return `<h1 aria-label="${esc(L(`Розбери ${n} на деталі`, `Take ${n} apart`))}"><span aria-hidden="true">${L(`Розбери ${whole(n)} на ${apart('деталі.')}`, `Take ${whole(n)} ${apart('apart.')}`)}</span></h1>`;
}
function drawStage() {
  const rob = S.tab === 'robots', r = R[S.robot], c = C[S.comp], kd = cur()[0], x = kd === 't' && xrob();
  const nm = kd === 's' ? T(stage ? sceneOf(hall()).say || SAY[S.sec] : sceneOf(hall()).n || PLACES[S.sec]) : kd === 'r' ? r.name.replace(' + 2F-85', '') : x ? T(x.n) : kd === 'h' ? T(H[S.hand].name) : T(c.n), asked = rob && nm.length <= 17;
  const take = stage ? `<label class="take"><span${asked ? ' class="asked"' : ''}>${L('Розібрати', 'Take it apart')}</span><input type="range" id="ex" min="0" max="100" value="${S.ex * 100}" style="--v:${S.ex * 100}%" aria-label="${L('Розібрати', 'Take it apart')}"></label>` : '';
  const under = kd === 's' ? '' : kd === 'r' ? L('Подивись, хто робить кожну.', 'See who makes every part.') : x ? `${L('Типова форма', 'Typical shape')}: ${X(SHAPES[x.shape])}` : '';
  $('head').innerHTML = (rob ? headline(nm.replace(/ (\S{1,3})$/, '\u00a0$1')) : `<h1>${esc(nm)}</h1>`) + take + (under ? `<p${kd === 'r' ? ` class="hint${S.part ? ' wideonly' : ''}"` : ''}>${under}</p>` : '');
  $('head').hidden = !!S.quiz;
  $('gl').setAttribute('aria-label', rob ? L('3D-модель, перетягни, щоб повернути, натисни на деталь', '3D model, drag to rotate, click a part') : L('3D-деталь, перетягни, щоб повернути', '3D component, drag to rotate'));
  $('tools').innerHTML = stage ? `${kd === 'r' && !S.quiz ? `<button data-a="quiz">${L('Перевір себе', 'Test yourself')}</button>` : ''}<button class="fit" data-a="fit">${L('Віддалити', 'Zoom out')}</button><div class="z"><button data-a="zoom" data-v="1.25" aria-label="${L('Віддалити', 'Zoom out')}">−</button><button data-a="zoom" data-v=".8" aria-label="${L('Наблизити', 'Zoom in')}">+</button></div>` : '';
  if (!stage && !$('stage').querySelector('.nogl')) $('stage').insertAdjacentHTML('beforeend', '<div class="nogl"></div>');
  if (!stage) $('stage').querySelector('.nogl').textContent = L('3D тут не запустилося: потрібні інтернет і WebGL. Деталі й постачальники все одно є в списку.', '3D did not start here: it needs internet and WebGL. Parts and suppliers are still in the list.');
  drawQuiz();
  const bt = (k, id, name, on, a, v) => `<button data-a="${a || (k === 'r' ? 'robot' : 'comp')}" data-v="${v || id}" aria-pressed="${on}"><i><img alt="" src="${picOf(k + id)}" width="58" height="58" decoding="async"></i><span title="${name}">${String(name).replace(/\u00a0/g, ' ').replace(/([a-z]{3})([A-Z][a-z]{6})/g, '$1<wbr>$2')}</span></button>`;
  const rb = id => bt('r', id, esc(R[id].name.replace(' + 2F-85', '')), id === S.robot && kd === 'r');
  $('secs').hidden = !(kd === 'h' && stage); $('secs').innerHTML = kd === 'h' && stage ? graspBar() : '';
  const pk = $('picker'); pk.className = 'picker';
  if (kd === 'h') { fillRow(pk, handPicker(bt)); return rails(); }
  if (rob) {
    const h = hall(), a = rowOf(h), m = mainsOf(h), f = FACTORIES[h];
    fillRow(pk, `<section>${kd === 's' ? `<h2>${X(f ? f.in : INSIDE[h])} <small>${a.length + m.length}</small></h2>` : ''}<div>${a.map(q => bt('t', q.shape, X(q.n), q.id === S.xr && kd === 't', 'xr', S.sec + '-' + q.id)).join('')}${m.map(rb).join('')}</div></section>`);
  } else {
    fillRow(pk, [4, 3, 2].map(l => { const a = COMPS.filter(c => c.layer === l); return `<section style="flex-grow:${a.length}"><h2>${X(LAYERS[l].n)}</h2><div>${a.map(c => bt('c', c.id, X(c.n), c.id === S.comp)).join('')}</div></section>`; }).join(''));
  }
  rails();
}
const legend = () => `<div class="key"><span><i class="dot own"></i>${L('робить сам', 'in-house')}</span><span><i class="dot ext"></i>${L('купує', 'bought in')}</span><span><i class="dot"></i>${L('назви не знайдено', 'no public name')}</span></div>`;
const modelCard = r => { const m = r.model; return `<section class="stack"><h2>${L('Чим думає', 'What it thinks with')}</h2><p class="big">${X(m.name)}</p><p>${ownBadge(m)}</p><p>${X(m.how)}</p><p><b>${L('На чому вчиться.', 'What it learns from.')}</b> ${X(m.data)}</p>${m.ids.length ? `<div class="btns">${m.ids.map(i => `<a class="btn" href="#models-${i}">${L('Модель', 'Model')} ${esc(T(M[i].n) === 'Large Behavior Model' ? 'LBM' : T(M[i].n))}</a>`).join('')}</div>` : ''}</section>`; };
/* where a robot works: the same rows as on the Contracts page, so a customer can never have two statuses. ROBOTS keeps only the maker's own sites, which are not a deal */
const worksOf = r => [...((CODATA[r.maker] || {}).dep || []).filter(x => x.r === r.id), ...r.works];
const specs = p => [['h', ['Зріст', 'Height'], ['см', 'cm']], ['w', ['Вага', 'Weight'], ['кг', 'kg']], ['load', ['Піднімає', 'Lifts'], ['кг', 'kg']], ['dof', ['Ступені свободи', 'Degrees of freedom'], '', 1], ['v', ['Швидкість', 'Speed'], ['м/с', 'm/s']], ['t', ['Без зарядки', 'Per charge'], ['год', 'h']], ['km', ['Дальність', 'Range'], ['км', 'km']], ['usd', ['Ціна від', 'Price from'], '$']].filter(s => p[s[0]] != null).map(([k, n, u]) => `<div><dt>${X(n)}</dt><dd>${u === '$' ? '$' + num(p[k], 0) : num(p[k]) + ' ' + X(u)}</dd></div>`).join('');

function drawPanel() {
  const el = $('panel');
  if (S.tab === 'robots') el.innerHTML = S.quiz ? quizPanel() : S.view === 's' ? '' : S.view === 't' ? (S.part ? typePart() : typePanel()) : S.part ? partPanel() : robotPanel();
  else el.innerHTML = S.tab === 'hands' ? handPanel() : compPanel();
}
/* the third block of the screen: layers stand apart from the environment, and every plate opens the full screen */
const layerRow = () => `<div class="lays-h"><div><h2>${L('Шари', 'Layers')}</h2><p>${L('Що стоїть за кожним роботом: від навчання до нагляду.', 'What stands behind every robot, from training to care.')}</p></div><a class="btn alt" href="#layers">${L(`Усі ${Object.keys(LAYERS).length} шарів`, `See all ${Object.keys(LAYERS).length} layers`)}</a></div><nav class="stk" aria-label="${L('Шари', 'Layers')}">${GROUPS.map((g, i) => `<a href="#layers-${g.l[0]}"><img src="${layPic('g' + i)}" width="640" height="372" alt=""><span>${X(g.n)}</span></a>`).join('')}</nav>`;
function typePanel() {
  const x = xrob(), a = rowOf(hall()), i = a.indexOf(x), nx = a[(i + 1) % a.length];
  return `<button class="back" data-a="sector" data-v="${hallHash().slice(7)}">← ${hallName()}</button>
  <section class="stack">${who1(X(x.n), `${esc(x.maker)}, ${esc(x.hq.split(' / ')[0])}`)}<p>${X(x.does)}</p><p>${X(x.edge)}</p></section>
  <section class="stack"><h2>${L('Чим думає', 'What it thinks with')}</h2><p><span class="badge ${x.brain === 'learned' ? 'own' : ''}">${X(BRAIN[x.brain].slice(0, 2))}</span></p><p>${X(x.bn)}</p></section>
  <section class="stack"><h2>${L('Чи справді працює', 'Is it really at work')}</h2><p><span class="badge ${x.st === 'pilot' ? '' : 'own'}">${X(STATUS[x.st])}</span></p><p>${X(x.proof)}</p></section>
  <section class="stack"><h2>${L('Ціна', 'Price')}</h2><p class="big">${x.usd ? '$' + num(x.usd, 0) : L('За запитом', 'On request')}</p>${x.pn ? `<p>${X(x.pn)}</p>` : ''}<p class="sm">${src(x.src)}${x.src2 ? ', ' + src(x.src2, L('ще одне', 'another')) : ''}</p></section>
  <section><h2>${L('З чого складаються такі роботи', 'What such robots are made of')}</h2><ul class="rows">${typeKeys(x.shape).map(k => `<li><button data-a="part" data-v="${k}"><i class="dot"></i><b>${X(PARTS[k].n)}</b><em>${X(LAYERS[PARTS[k].layer].n)}</em></button></li>`).join('')}</ul></section>
  <div class="btns" style="margin:0"><button class="btn" data-a="xr" data-v="${S.sec}-${nx.id}">${L('Далі', 'Next')}: ${X(nx.n)}</button></div>
  <p class="mut sm">${L('3D показує типову форму такого робота, не саме цю модель. Хто постачає деталі для неї, тут не зібрано.', 'The 3D figure shows the typical shape of such a robot, not this exact model. Its part suppliers are not collected here.')}</p>`;
}
function typePart() {
  const x = xrob(), k = S.part, P = PARTS[k], c = P.comp && C[P.comp], have = ROBOTS.filter(o => o.parts[k] && o.parts[k].s);
  return `<button class="back" data-a="part" data-v="">← ${X(x.n)}</button>
  <section class="stack"><h2>${X(P.n)}</h2><p>${X(P.d)}</p><div class="btns">${c ? `<a class="btn" href="#parts-${c.id}">${L('Подивитись зсередини', 'Look inside')}</a>` : ''}<a class="btn alt" href="#layers-${P.layer}">${L('Шар', 'Layer')}: ${X(LAYERS[P.layer].n)}</a></div></section>
  ${marketCard(k, L('Хто таке робить', 'Who makes these'))}
  ${have.length ? `<section><h2>${L('Хто постачає розібраним роботам', 'Who supplies the robots taken apart here')}</h2>${rowHead(L('Робот', 'Robot'), L('Хто постачає', 'Who supplies it'))}<ul class="rows">${have.map(o => `<li><a class="r" href="#robots-${o.id}-${k}"><i class="dot ${kind(o.parts[k])}"></i><b>${esc(o.name)}</b><em>${said(o.parts[k])}</em></a></li>`).join('')}</ul></section>` : ''}`;
}
const who1 = (n, p) => `<div class="who1"><h2>${n}</h2><p>${p}</p></div>`;
function robotPanel() {
  const r = R[S.robot], sp = specs(r.sp);
  return `<section class="stack">${who1(esc(r.name), `${X(r.maker)}, ${X(PLACES[r.place]).toLowerCase()}`)}<p>${X(r.edge || r.status)}</p>${sp ? `<dl class="facts">${sp}</dl>` : ''}</section>
  <section><h2>${L('З чого складається', 'What it is made of')}</h2>${legend()}${rowHead(L('Деталь', 'Part'), L('Хто постачає', 'Who supplies it'))}<ul class="rows">${Object.entries(r.parts).map(([k, p]) => `<li><button data-a="part" data-v="${k}"><i class="dot ${kind(p)}"></i><b>${X(PARTS[k].n)}</b><em>${said(p)}</em></button></li>`).join('')}</ul></section>
  ${modelCard(r)}
  <section><h2>${L('Де працює', 'Where it works')}</h2>${r.edge ? `<p style="margin-bottom:12px">${X(r.status)}</p>` : ''}<ul class="jobs">${worksOf(r).map(w => `<li><div class="top"><b>${X(w.b)}</b>${kd(w.k)}</div><p>${X(w.w)}${w.n ? ` <b>${X(w.n)}</b>` : ''}</p><p class="mut sm">${when(w)}. ${srcs(w)}</p></li>`).join('')}</ul></section>
  ${r.team && r.team.length ? `<section><h2>${L('Команда', 'Team')}</h2><ul class="stack">${r.team.map(t => `<li><b>${X(t[0])}</b><br><span class="mut">${X(t[1])}</span></li>`).join('')}</ul></section>` : ''}
  <div class="btns" style="margin:0"><button class="btn alt" data-a="sector" data-v="${hallHash().slice(7)}">${hallName()}: ${(n => L(`ще ${n} ${plural(n, 'робот', 'роботи', 'роботів')}`, `${n} more robots`))(rowOf(hall()).length + mainsOf(hall()).length - 1)}</button></div>
  <p class="mut sm">${L('3D-модель спрощена: форму відтворено за публічними фото, це не креслення виробника. Факти перевірено 23 грудня 2026, клієнтів і комп’ютер 27 грудня.', 'The 3D model is simplified: shaped after public photos, not the maker’s drawings. Facts checked 23 December 2026, customers and computer 27 December.')} ${src(r.src, L('Сторінка робота', 'Robot page'))}</p>`;
}
function partPanel() {
  const r = R[S.robot], k = S.part, p = r.parts[k], P = PARTS[k], c = P.comp && C[P.comp];
  const names = p.s && p.s !== 'own' ? p.s.split(', ') : [];
  const same = ROBOTS.filter(o => o !== r && o.parts[k] && o.parts[k].s);
  return `<button class="back" data-a="part" data-v="">← ${esc(r.name)}: ${L('усі деталі', 'all parts')}</button>
  <section class="stack"><h2>${X(P.n)}</h2><p class="mut">${p.s === 'own' ? L('Робить сам виробник', 'Made in-house by') : L('Постачальник', 'Supplier')}</p>
  <p class="big">${p.s === 'own' ? X(r.maker) : p.s ? esc(p.s) : L('Назви не знайдено', 'No public name')}</p><p class="mut sm">${sure(p)}</p><p>${X(p.w)}</p>${p.u ? `<p>${srcs(p)}</p>` : ''}
  ${names.some(n => CO.has(n)) ? `<div class="btns">${names.filter(n => CO.has(n)).map(n => `<button class="btn alt" data-a="co" data-v="${esc(n)}">${L('Про', 'About')} ${esc(n)}</button>`).join('')}</div>` : ''}</section>
  ${k === 'compute' ? modelCard(r) : ''}
  <section class="stack"><h2>${L('Навіщо ця деталь', 'What this part is for')}</h2><p>${X(P.d)}</p><div class="btns">${c ? `<a class="btn" href="#parts-${c.id}">${L('Подивитись зсередини', 'Look inside')}</a>` : ''}<a class="btn alt" href="#layers-${P.layer}">${L('Шар', 'Layer')}: ${X(LAYERS[P.layer].n)}</a></div></section>
  ${same.length ? `<section><h2>${L('У кого в інших роботах', 'Who supplies other robots')}</h2>${rowHead(L('Робот', 'Robot'), L('Хто постачає', 'Who supplies it'))}<ul class="rows">${same.map(o => `<li><a class="r" href="#robots-${o.id}-${k}"><i class="dot ${kind(o.parts[k])}"></i><b>${esc(o.name)}</b><em>${said(o.parts[k])}</em></a></li>`).join('')}</ul></section>` : ''}
  ${marketCard(k, L('Хто ще таке робить', 'Who else makes these'))}`;
}
function compPanel() {
  const c = C[S.comp], ks = Object.keys(PARTS).filter(k => PARTS[k].comp === c.id || (c.id === 'harmonic' && k === 'rotary') || (c.id === 'vacuum' && k === 'gripper'));
  const used = c.id === 'vacuum' ? [[R.stretch, 'gripper']] : c.id === 'harmonic' ? [[R.ur, 'rotary']] : ROBOTS.flatMap(r => ks.filter(k => r.parts[k] && !(c.id === 'gripper' && r.id === 'stretch')).map(k => [r, k]));
  return `<section class="stack">${who1(X(c.n), `${L('Шар', 'Layer')}: ${X(LAYERS[c.layer].n).toLowerCase()}`)}<p>${X(c.d)}</p></section>
  <section><h2>${L('Як працює', 'How it works')}</h2><ol class="steps">${c.how.map(h => `<li>${X(h)}</li>`).join('')}</ol></section>
  <section><h2>${L('Що всередині', 'What is inside')}</h2><ul class="rows">${Object.entries(c.sub).map(([k, n]) => `<li><button data-a="part" data-v="${k}" aria-pressed="${k === S.sub}"><i class="dot ${k === S.sub ? 'ext' : ''}"></i><b>${X(n)}</b></button></li>`).join('')}</ul></section>
  <section class="stack"><h2>${L('Чому це важливо', 'Why it matters')}</h2><p>${X(c.why)}</p></section>
  ${marketCard(c.id === 'harmonic' ? 'rotary' : c.id === 'vacuum' ? 'gripper' : c.id === 'screw' ? 'linear' : c.id === 'encoder' ? 'angle' : Object.keys(PARTS).find(k => PARTS[k].comp === c.id), L('Хто робить', 'Who makes it'), c.makers)}
  ${used.length ? `<section><h2>${L('Де стоїть', 'Where it is used')}</h2>${rowHead(L('Робот', 'Robot'), L('Хто постачає', 'Who supplies it'))}<ul class="rows">${used.map(([r, k]) => `<li><a class="r" href="#robots-${r.id}-${k}"><i class="dot ${kind(r.parts[k])}"></i><b>${esc(r.name)}</b><em>${said(r.parts[k])}</em></a></li>`).join('')}</ul></section>` : ''}
  <p class="mut sm">${L('Узагальнена модель: показує принцип, а не виріб конкретної марки.', 'A generic model: it shows the principle, not one brand’s product.')}</p>`;
}

/* ---------- quiz ---------- */
function quizNext() {
  const all = Object.keys(R[S.robot].parts).filter(k => stage.bot.anchor[k] && k !== 'shell');
  const q = S.quiz, left = all.filter(k => !q.done.includes(k));
  if (!left.length) { q.end = true; q.k = null; } else { q.k = left[Math.random() * left.length | 0]; q.say = ''; q.ok = false; q.miss = false; }
  stage.select(null); drawQuiz(); drawPanel();
}
function quizPick(k) {
  const q = S.quiz; if (!k || q.end || q.ok) return;
  if (k === q.k) { q.ok = true; q.done.push(k); if (!q.miss) q.right++; stage.select(k); } else { q.miss = true; q.say = k; }
  drawQuiz(); drawPanel();
}
function drawQuiz() {
  const q = S.quiz; if (!q || !q.k && !q.end) { $('quiz').innerHTML = ''; return; }
  const n = q.done.length;
  $('quiz').innerHTML = `<div class="quiz" aria-live="polite">${q.end ? `<h3>${L(`Готово: ${q.right} з ${n} з першої спроби`, `Done: ${q.right} of ${n} on the first try`)}</h3>` : `<h3>${L('Натисни на деталь, яка ', 'Click the part that ')}${X(PARTS[q.k].q)}</h3><p>${q.ok ? `${L('Так, це', 'Yes, this is')} <b>${X(PARTS[q.k].n).toLowerCase()}</b>.` : q.say ? `${L('Ні, це', 'No, that is')} <b>${PARTS[q.say] ? X(PARTS[q.say].n).toLowerCase() : ''}</b>. ${L('Спробуй ще.', 'Try again.')}` : `<span class="mut">${L('Робота розібрано, щоб було видно нутрощі. Його можна крутити.', 'The robot is taken apart so the insides show. You can rotate it.')}</span>`}</p>`}
  <div class="row">${q.end ? '' : q.ok ? `<button class="btn" data-a="qnext">${L('Далі', 'Next')}</button>` : `<button class="btn alt" data-a="qskip">${L('Показати', 'Show me')}</button>`}<button class="btn alt" data-a="qend">${L('Закінчити', 'Finish')}</button></div></div>`;
  if (!q.h || $('quiz').firstElementChild.offsetHeight > q.h) { insets(); stage.dirty = 30; }   /* only when the card grows, so the reader's zoom stays */
}
function quizPanel() {
  const q = S.quiz, r = R[S.robot];
  if (q.ok && q.k) { const p = r.parts[q.k]; return `<section class="stack"><h2>${X(PARTS[q.k].n)}</h2><p>${X(PARTS[q.k].d)}</p><p class="big">${p.s === 'own' ? X(r.maker) : p.s ? esc(p.s) : L('Назви не знайдено', 'No public name')}</p><p class="mut sm">${sure(p)}</p><p>${X(p.w)}</p></section>`; }
  return `<section class="stack"><h2>${L('Перевір себе', 'Test yourself')}</h2><p>${L('Підписи сховано. Коли знайдеш деталь, тут з’явиться її постачальник.', 'Labels are hidden. When you find a part, its supplier appears here.')}</p></section>`;
}

/* ---------- pages ---------- */
const band = (h, lead, more = '') => `<div class="band"><div class="in"><h1>${h}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${more}</div></div>`;
const PAGES = { startup, lean, investors, models, suppliers, layers, companies, contracts, terms, map: () => `<div id="bay" class="bm-load"><p>${L('Відкриваю мапу', 'Opening the map')}</p></div>` };
/* the map is heavy, so the site loads it only when somebody opens it */
let bayAsked = false;
function bay() {
  const e = $('bay'); if (!e) return;
  if (window.atlasMap) { e.className = ''; bayFit(); atlasMap.mount(e, { lang: S.lang, site: SITE, pic: picOf, track: (n, d) => { if (window.gtag) window.gtag('event', n, { track: 'robotics', ...d }); } }, bayAt()); return; }
  if (!bayAsked) { bayAsked = true; const s = document.createElement('script'); s.src = $('atlas').dataset.map; s.onload = bay; s.onerror = () => { bayAsked = false; s.remove(); const p = $('bay') && $('bay').querySelector('p'); if (p) p.textContent = L('Мапа не завантажилась. Онови сторінку.', 'The map did not load. Reload the page.'); }; document.head.append(s); }
}
const bayAt = () => { const h = addr(); return h.startsWith('map-') ? h.slice(4) : ''; };
/* the map takes what is left of the screen under the menu */
const bayFit = () => { const e = $('bay'); if (e) e.style.setProperty('--bmh', Math.max(500, Math.min(900, innerHeight - Math.round(e.getBoundingClientRect().top + scrollY))) + 'px'); };
addEventListener('resize', () => { if (S.tab === 'map') bayFit(); });

const MO = ['helix', 'optimus', 'redwood', 'unifolm', 'lbm', 'sage', 'rfm', 'dyna', 'gen', 'gemini', 'skild', 'groot', 'pi', 'openvla'];
const OPEN = { closed: ['Закрита', 'Closed'], partial: ['Відкрита частково', 'Partly open'], open: ['Відкриті ваги', 'Open weights'] };
function models() {
  const own = RUNS.filter(r => r.l.some(l => l[1] === 'own')), other = RUNS.filter(r => !own.includes(r));
  const li = r => `<li><button data-a="who" data-v="${esc(r.who)}">${esc(r.who)}${r.r ? `<small>${esc(R[r.r].name.replace(' + 2F-85', ''))}</small>` : ''}</button></li>`;
  const b = BENCH.find(b => b.id === S.bench);
  return band(L('Хто чию модель запускає', 'Who runs whose model'), L('Натисни на компанію або модель. Дев’ять компаній мають свою, решта сім на цій схемі працюють із чужою.', 'Click a company or a model. Nine companies have their own, the other seven shown here run someone else’s.'),
    `<div class="two" style="margin-top:8px"><div><div class="net who" id="net"><svg aria-hidden="true"></svg><ul><li><h3>${L('Мають свою', 'Have their own')}</h3></li>${own.map(li).join('')}<li><h3>${L('Беруть чужу', 'Use someone else’s')}</h3></li>${other.map(li).join('')}</ul><ul><li><h3>${L('Моделі', 'Models')}</h3></li>${MO.map(i => `<li><button data-a="model" data-v="${i}">${esc(T(M[i].n) === 'Large Behavior Model' ? 'LBM' : T(M[i].n))}<small>${esc(M[i].maker.replace('Toyota Research Institute', 'TRI'))}</small></button></li>`).join('')}</ul></div>
    <div class="mkey"><span><i></i>${L('своя', 'own')}</span><span><i class="d"></i>${L('партнерство або API', 'partnership or API')}</span><span><i class="t"></i>${L('тест', 'test')}</span></div></div><div id="mdetail">${modelDetail()}</div></div>`)
  + `<div class="in"><h2>${L('Порівняння моделей', 'Models compared')}</h2><p class="lead">${L('π1 поки порівнювала лише сама Physical Intelligence, це перша вкладка. В інших п’яти таблицях станом на 27 грудня 2026 є тільки старші версії π, GR00T і OpenVLA. Решта публікує власні цифри або жодних, тому єдиний рейтинг був би нечесним.', 'So far only Physical Intelligence itself has compared π1, and that is the first tab. On 27 December 2026 the other five tables had only older versions of π, GR00T and OpenVLA. The rest publish their own numbers or none, so one ranking would be unfair.')}</p>
    <div class="seg" role="group">${BENCH.map(x => `<button data-a="bench" data-v="${x.id}" aria-pressed="${x === b}">${X(x.n)}</button>`).join('')}</div>
    <div class="two"><div>${bars(b)}</div><div class="stack"><h3>${X(b.h || b.n)}</h3><p>${X(b.d)}</p><p><b>${L('Обережно.', 'Careful.')}</b> ${X(b.lim)}</p><p class="mut sm">${b.real ? L('Справжні роботи', 'Real robots') : L('Симуляція', 'Simulation')}. ${L('Дані:', 'Data:')} ${date(b.date)}. ${src(b.src)}</p><p class="key"><span><i class="dot ext"></i>${L('модель зі схеми вище', 'a model from the diagram above')}</span></p></div></div></div>` + demoView() + minds();
}
/* what to check before believing a robot video */
const demoView = () => `<div class="in" id="video"><h2>${L('Як читати відео з роботом', 'How to read a robot video')}</h2><p class="lead">${L('П’ять питань, перш ніж повірити. У дослідженні на 9 341 людині з шести країн глядачі погано відрізняли самостійного робота від того, ким керує людина.', 'Five questions before you believe it. In a study of 9,341 people in six countries, viewers struggled to tell a robot working on its own from one driven by a person.')} ${src(DEMO.src)}</p><dl class="gd vid">${DEMO.q.map(([n, d]) => `<div><dt>${X(n)}</dt><dd>${X(d)}</dd></div>`).join('')}</dl></div>`;
/* who decides the moves: robots of every sector by the kind of control */
function minds() {
  const all = Object.values(SECTORS).flat(), n = k => all.filter(x => x.brain === k).length, rows = Object.keys(PLACES).map(p => [p, SECTORS[p].filter(x => x.brain === S.br)]).filter(r => r[1].length);
  return `<div class="in minds"><h2>${L(`Хто вирішує, як рухатись: ${all.length} роботи в 7 секторах`, `Who decides the moves: ${all.length} robots in 7 sectors`)}</h2><p class="lead">${L('Навчена модель стоїть не в кожному роботі. Обери, хто вирішує, і побачиш, де такі роботи працюють.', 'Not every robot runs a trained model. Pick who decides to see where such robots work.')}</p>
    <div class="seg" role="group">${Object.keys(BRAIN).map(k => `<button data-a="br" data-v="${k}" aria-pressed="${k === S.br}">${X(BRAIN[k].slice(0, 2))} <small>${n(k)}</small></button>`).join('')}</div><p class="mind">${X(BRAIN[S.br].slice(2))}</p>
    ${tbl([['Сектор', 'Sector', 14], ['Чому там так', 'Why it is so there', 40], ['Роботи', 'Robots', 46]], rows.map(([p, a]) => [`<b>${X(PLACES[p])}</b>`, X(SECTOR_INFO[p].d), `<div class="chips">${a.map(x => `<a href="#robots-${p}-${x.id}">${X(x.n)}</a>`).join('')}</div>`]))}</div>`;
}
function bars(b) {
  const lo = b.min || 0, pc = v => ((v - lo) / (b.max - lo) * 100).toFixed(1) + '%', val = v => b.fmt === 'time' ? [v >= 60 && `${Math.floor(v / 60)} ${L('хв', 'min')}`, (v % 60 || !v) && `${v % 60} ${L('с', 's')}`].filter(Boolean).join(' ') : num(v) + (b.unit === '%' ? '%' : '');
  const row = ([n, v, ref, v2]) => {
    const name = ref ? `<a href="#models-${ref}">${esc(n)}</a>` : esc(n);
    const mark = b.pair ? `<s style="left:${pc(v2)};width:${((v - v2) / b.max * 100).toFixed(1)}%"></s><q style="left:${pc(v2)}"></q><q class="h" style="left:${pc(v)}"></q>` : b.min ? `<s style="left:0;width:100%;height:1px"></s><q style="left:${pc(v)}"></q>` : `<u style="width:${pc(v)}"></u>`;
    return `<li class="${ref ? 'ours' : ''}" title="${esc(n)}: ${val(v)}${b.pair ? ' → ' + val(v2) : ''}"><span>${name}</span><i>${mark}</i><span class="val">${b.pair ? `${val(v)} → <b>${val(v2)}</b>` : val(v)}</span></li>`;
  };
  return (b.pair ? `<p class="key"><span><i class="dot" style="background:none"></i>${L('знайома сцена', 'familiar scene')}</span><span><i class="dot" style="background:var(--mut)"></i>${L('змінена сцена', 'changed scene')}</span></p>` : '')
    + `<ul class="bars"><li class="bh"><span>${L('Модель', 'Model')}</span><span>${X(b.ax)}<sup>1</sup></span><span class="val">${X(b.vn)}</span></li>${b.s.map(row).join('')}<li class="bx" aria-hidden="true"><span></span><i>${[lo, (lo + b.max) / 2, b.max].map(v => `<em>${val(v)}</em>`).join('')}</i><span></span></li></ul><p class="foot"><sup>1</sup> <b>${L('Що це за шкала.', 'What this scale is.')}</b> ${X(b.foot)}</p>`;
}
function modelDetail() {
  if (S.who) {
    const r = RUNS.find(r => r.who === S.who), W = { own: ['Своя', 'Own'], partner: ['Партнерство або API', 'Partnership or API'], test: ['Тестує', 'Testing'] };
    return `<div class="stack"><h2>${esc(r.who)}</h2><ul class="rows">${r.l.map(([m, k]) => `<li><button data-a="model" data-v="${m}"><i class="dot ${k === 'own' ? 'own' : 'ext'}"></i><b>${X(M[m].n)}</b><em>${X(W[k])}</em></button></li>`).join('')}</ul><div class="btns">${r.r ? `<a class="btn" href="#robots-${r.r}">${L('Робот', 'Robot')} ${esc(R[r.r].name)}</a>` : ''}${CO.has(r.who) ? `<button class="btn alt" data-a="co" data-v="${esc(r.who)}">${L('Про компанію', 'About the company')}</button>` : ''}</div></div>`;
  }
  if (!S.model) return `<div class="stack"><h2>${L('Що видно одразу', 'What stands out')}</h2><p style="font-size:19px;line-height:1.4">${L('Майже кожен, хто робить гуманоїда, пише для нього власну модель. Виробники звичайних рук і заводи беруть готову.', 'Almost everyone building a humanoid writes its own model. Makers of ordinary arms and factories take a ready one.')}</p>
    ${Object.keys(OPEN).reverse().map(o => `<div><h3 style="margin:20px 0 8px">${X(OPEN[o])}</h3><div class="chips">${MODELS.filter(m => m.open === o).map(m => `<button data-a="model" data-v="${m.id}">${X(m.n)}</button>`).join('')}</div></div>`).join('')}</div>`;
  const m = M[S.model], alt = s => s.includes('|') ? s.split('|')[S.lang === 'uk' ? 0 : 1] : s;
  return `<div class="stack"><h2>${X(m.n)}</h2><p>${esc(m.maker)}${m.ver ? `. ${esc(m.ver)}, ${date(m.date)}` : ''}</p><p><span class="badge ${m.open === 'closed' ? 'own' : 'ext'}">${X(OPEN[m.open])}</span></p>
  <p style="font-size:19px;line-height:1.4">${X(m.uniq)}</p>
  <dl class="def"><dt>${L('Тип', 'Kind')}</dt><dd>${X(m.kind)}. <a href="#terms-types">${L('Порівняти типи', 'Compare kinds')}</a></dd><dt>${L('Як думає', 'How it works')}</dt><dd>${X(m.how)}</dd><dt>${L('На чому навчена', 'What it was trained on')}</dt><dd>${X(m.data)}</dd><dt>${L('Слабке місце', 'Weak spot')}</dt><dd>${X(m.lim)}</dd>${m.size ? `<dt>${L('Розмір, параметрів', 'Size, parameters')}</dt><dd>${X(m.size)}</dd>` : ''}${m.team.length ? `<dt>${L('Люди', 'People')}</dt><dd>${esc(m.team.join(', '))}</dd>` : ''}</dl>
  ${m.claims.length ? `<div class="claims" style="margin-top:20px">${m.claims.map(([v, t]) => `<p><b>${esc(alt(v))}</b>${X(t)}</p>`).join('')}</div><p class="sm mut">${L('Це власні цифри розробника, незалежно не перевірені.', 'These are the developer’s own numbers, not independently checked.')}</p>` : ''}
  <p class="sm">${OUTSIDE[m.id] ? X(OUTSIDE[m.id]) : L('Незалежних результатів немає.', 'No independent results.')} ${src(m.src)}</p></div>`;
}
function wireNet() {
  const net = $('net'); if (!net) return;
  const svg = net.querySelector('svg'), o = net.getBoundingClientRect(), box = {}; let h = '';
  net.querySelectorAll('button').forEach(b => { const r = b.getBoundingClientRect(); box[b.dataset.v] = { l: r.left - o.left, r: r.right - o.left, y: r.top - o.top + r.height / 2, b }; });
  if (S.tab === 'models') {
    const m = S.model, near = new Set(), any = S.who || m;
    for (const r of RUNS) for (const [id, k] of r.l) { const a = box[r.who], b = box[id], on = S.who ? S.who === r.who : m === id; if (on) near.add(S.who ? id : r.who); const x = (b.l - a.r) / 2; h += `<path class="${on ? 'on' : any ? 'off' : ''}" stroke-dasharray="${k === 'own' ? '' : k === 'test' ? '1 6' : '7 5'}" ${k === 'test' ? 'stroke-linecap="round"' : ''} d="M${a.r} ${a.y}C${a.r + x} ${a.y} ${b.l - x} ${b.y} ${b.l} ${b.y}"/>`; }
    for (const v in box) { const on = v === any; box[v].b.className = on ? 'on' : near.has(v) ? 'near' : any ? 'off' : ''; box[v].b.setAttribute('aria-pressed', on); }
  } else {
    const cur = S.layer, near = new Set(), floorY = Math.max(...Object.values(box).map(q => q.y)) + 34, gapX = box[2].l - box[1].r; let lane = 0;
    for (const [a, b, , back] of FLOWS) {
      const A = box[a], B = box[b], on = a === cur || b === cur; if (on) near.add(a === cur ? b : a);
      const col = v => GROUPS.findIndex(g => g.l.includes(v)), ca = col(a), cb = col(b); let d;
      if (ca === cb) { const x = 14 + Math.abs(A.y - B.y) * .12; d = `M${A.l} ${A.y}C${A.l - x} ${A.y} ${B.l - x} ${B.y} ${B.l} ${B.y}`; }
      else {
        const f = cb > ca ? 1 : -1, x1 = f > 0 ? A.r : A.l, x2 = f > 0 ? B.l : B.r, g = f * Math.max(20, gapX / 2);
        if (Math.abs(ca - cb) === 1) d = `M${x1} ${A.y}C${x1 + g} ${A.y} ${x2 - g} ${B.y} ${x2} ${B.y}`;
        else { const y = floorY + 12 + lane++ * 11; d = `M${x1} ${A.y}C${x1 + g} ${A.y} ${x1 + g * .4} ${y} ${x1 + g * 2} ${y}H${x2 - g * 2}C${x2 - g * .4} ${y} ${x2 - g} ${B.y} ${x2} ${B.y}`; }  /* long links run below the boxes */
      }
      h += `<path class="${on ? 'on' : 'off'}" ${back ? 'stroke-dasharray="7 5"' : ''} d="${d}"/>`;
    }
    for (const v in box) { const on = +v === cur; box[v].b.className = on ? 'on' : near.has(+v) ? 'near' : ''; box[v].b.setAttribute('aria-pressed', on); }
  }
  svg.innerHTML = h;
}

function layers() {
  const l = LAYERS[S.layer], inn = FLOWS.filter(f => f[1] === S.layer), out = FLOWS.filter(f => f[0] === S.layer), t = TOUR[S.tour];
  const flow = (list, i) => list.map(f => `<li><button data-a="layer" data-v="${f[i]}">${X(LAYERS[f[i]].n)}</button><br>${X(f[2])}</li>`).join('') || `<li class="mut">${L('Початок ланцюга', 'Start of the chain')}</li>`;
  const part = l.part && PARTS[l.part].comp;
  return band(L('Як шари тримаються разом', 'How the layers hold together'), L('Деталі, моделі й готові роботи йдуть від навчання до запуску. Назад повертаються записи й збої, і саме на них робот вчиться. Обери шар, щоб побачити, що він отримує й віддає.', 'Parts, models and finished robots move from training to launch. Recordings and failures come back, and those are what the robot learns from. Pick a layer to see what it receives and gives.'),
    (t ? `<div class="tour" aria-live="polite"><ol>${TOUR.map((_, i) => `<li class="${i <= S.tour ? 'on' : ''}"></li>`).join('')}</ol><div><h3>${X(t[1])}</h3><p style="margin-top:6px">${X(t[2])}</p></div><div class="btns" style="margin:0"><button class="btn alt" data-a="tour" data-v="${S.tour - 1}">${S.tour ? L('Назад', 'Back') : L('Закрити', 'Close')}</button><button class="btn" data-a="tour" data-v="${S.tour + 1 < TOUR.length ? S.tour + 1 : -1}">${S.tour + 1 < TOUR.length ? L('Далі', 'Next') : L('Закінчити', 'Finish')}</button></div></div>`
      : `<div class="btns" style="margin-top:20px"><button class="btn" data-a="tour" data-v="0">${L('Простеж один збій через усі шари', 'Follow one failure through every layer')}</button></div>`)
    + `<div class="net lay" id="net"><svg aria-hidden="true"></svg>${GROUPS.map(g => `<section><h3>${X(g.n)}</h3>${g.l.map(i => `<button data-a="layer" data-v="${i}"><img src="${layPic('l' + i)}" width="200" height="160" alt=""><b>${X(LAYERS[i].n)}</b></button>`).join('')}</section>`).join('')}</div><div class="mkey wide"><span><i></i>${L('передає далі', 'passes on')}</span><span><i class="d"></i>${L('повертає записи й збої', 'brings back recordings and failures')}</span></div>`)
  + `<div class="in" id="mdetail"><div class="two"><div class="stack"><h2>${X(l.n)}</h2><p style="font-size:19px;line-height:1.4">${X(l.d)}</p>
    <dl class="def"><dt>${L('Хто купує', 'Who buys')}</dt><dd>${X(l.buyer).replace(/^./, c => c.toUpperCase())}</dd><dt>${L('Що знати', 'Worth knowing')}</dt><dd>${X(TAKES[S.layer].d)} ${TAKES[S.layer].src.map(s => src(s[0])).join(', ')}</dd><dt>${L('Що питати', 'What to ask')}</dt><dd class="askq">${X(TAKES[S.layer].ask)}</dd></dl>
    <div><h3 style="margin:22px 0 10px">${L('Слова цього шару', 'Words of this layer')}</h3><div class="chips">${l.t.map(i => `<button data-a="term" data-v="${i}">${X(TERMS[i][0])}</button>`).join('')}</div></div>
    <div class="btns" style="margin-top:22px"><button class="btn" data-a="colayer" data-v="${S.layer}">${L('Усі компанії шару', 'All companies in this layer')}</button>${part ? `<a class="btn alt" href="#parts-${part}">${L('Подивитись у 3D', 'See it in 3D')}</a>` : S.layer === 7 ? `<a class="btn alt" href="#models">${L('Порівняти моделі', 'Compare models')}</a><a class="btn alt" href="#terms-types">${L('Типи моделей', 'Kinds of models')}</a>` : ''}</div></div>
    <div class="io"><div><h3 style="margin-bottom:10px">${L('Отримує', 'Receives')}</h3><ul>${flow(inn, 0)}</ul></div><div><h3 style="margin-bottom:10px">${L('Віддає', 'Gives')}</h3><ul>${flow(out, 1)}</ul></div></div></div>${leaders(S.layer)}${S.layer === 3 ? senses() : ''}</div>`;
}
/* who leads a layer. Startups go by the size of their latest round; for public and bought companies that number says nothing, so they stand apart */
const GROWN = /public|(^|[^-])\bIPO|SPAC|acquired|bought|owned by|part of|family|fund's shares/i, GONE = /^(Reportedly )?(Bought|Acquired|Owned|Part of|Liquidating|A brand)|control since|majority stake \(/;
const topList = a => { const mx = Math.max(...a.map(x => x.usd)); return `<ol class="top" style="--r:${Math.ceil(a.length / 2)}">${a.map((x, i) => `<li><u style="width:${(x.usd / mx * 100).toFixed(1)}%"></u><i>${i + 1}</i>${CO.has(x.n) ? `<button data-a="co" data-v="${esc(x.n)}">${esc(x.n)}</button>` : `<b>${esc(x.n)}</b>`}<em>${cash(x.usd)}</em><span>${x.d}</span><small>${x.r}</small></li>`).join('')}</ol>`; };
/* world models have their own ranking: by all the money raised, since many had one huge round */
const usdT = v => v == null ? L('не названо', 'not stated') : cash(v);
const worldView = () => `<section class="wide" id="world"><h2>${L('Моделі світу: топ-10 стартапів за залученими грошима', 'World models: top 10 startups by money raised')}</h2>
  <p class="lead">${L('Модель світу передбачає, що станеться далі, тому в ній вчать і перевіряють роботів. Сума це всі гроші компанії разом, округлено, станом на грудень 2026.', 'A world model predicts what happens next, so robots are trained and tested inside it. The figure is all the money a company has raised, rounded, as of December 2026.')} <a href="#terms-types">${L('Чим вона відрізняється від VLA і WAM', 'How it differs from a VLA and a WAM')}</a></p>
  ${topList(WORLD.top.map(w => ({ n: w.n, usd: w.usd, d: `${X(w.d)} ${src(w.src)}${w.src2 ? ', ' + src(w.src2, L('ще одне', 'another')) : ''}`, r: `${X(w.last[2])}${w.last[0] && w.last[0] !== w.usd ? ' ' + cash(w.last[0]) : ''}, ${date(w.last[1])}` })))}
  <p class="sm mut">${L('World Labs залучила $1,23 млрд і була б першою, але з листопада 2026 належить AMD. Китайські стартапи тут не всі: ми перевірили лише найбільші.', 'World Labs raised $1.23B and would be first, but it has belonged to AMD since November 2026. Not every Chinese startup is here: we checked only the largest.')} ${src('https://ir.amd.com/news-events/press-releases/detail/1306/amd-completes-acquisition-of-world-labs')}</p>
  <h3>${L('Ще працюють над моделями світу', 'Also working on world models')}</h3><p class="mut">${L('Wayve, Rhoda AI і 1X роблять модель світу для власних авто й роботів, тому стоять поза топом.', 'Wayve, Rhoda AI and 1X build a world model for their own cars and robots, so they are not in the top 10.')}</p>
  ${tbl([['Компанія', 'Company', 24], ['Що робить', 'What it does'], ['Залучила разом', 'Raised in total', 18]], [...WORLD.more, ...WORLD.own].sort((a, b) => (b.usd || 0) - (a.usd || 0)).map(w => [`<b class="cob">${coChip(w.n)}</b>`, `${X(w.d)} ${src(w.src)}`, usdT(w.usd)]), 'wt')}
  <h3>${L('Великі компанії, які роблять свою', 'Large companies that build their own')}</h3>
  <dl class="gd three">${WORLD.big.map(w => `<div><dt>${esc(w[0])}</dt><dd>${esc(w[1])}. ${X(w[2])}${w[3] ? L('. Можна завантажити', '. Free to download') : ''}. ${src(w[4])}</dd></div>`).join('')}</dl>
  <h3>${L('Схоже за назвою, але інше', 'Close in name, but something else')}</h3><dl class="gd">${WORLD.near.map(m => `<div><dt>${esc(m[0])}</dt><dd>${X(m[1])} ${src(m[2])}</dd></div>`).join('')}</dl></section>`;
const WNAMES = new Set([...WORLD.top, ...WORLD.more].map(w => w.n));
function leaders(l) {
  const a = COMPANIES.filter(c => c[2] === l && !WNAMES.has(c[0])).map(c => ({ n: c[0], w: c[3], q: (CODATA[c[0]] || {}).round }));
  const st = a.filter(x => x.q && x.q.usd && !GROWN.test(x.q.n[1]) && !GONE.test(((CODATA[x.n] || {}).note || ['', ''])[1])).sort((p, q) => q.q.usd - p.q.usd).slice(0, 10), names = st.map(x => x.n), rest = [...new Set([...LAYERS[l].key, ...a.map(x => x.n)])].filter(n => !names.includes(n));
  return `<section class="wide"><h2>${L(`Топ-${st.length} стартапів за останнім раундом`, `Top ${st.length} startups by latest round`)}</h2><p class="lead">${L('Це розмір останнього раунду, а не всіх грошей компанії. Публічні й куплені компанії стоять окремо.', 'This is the size of the latest round, not all the money a company has raised. Public and acquired companies are listed separately.')}</p>
    ${topList(st.map(x => ({ n: x.n, usd: x.q.usd, d: X(x.w), r: [X(x.q.n), date(x.q.date)].filter(Boolean).join(', ') })))}
    ${rest.length ? `<h3>${L('Ще в цьому шарі', 'Also in this layer')}</h3><div class="chips">${rest.map(coChip).join('')}</div>` : ''}${l === 6 ? `<p style="margin-top:18px"><a href="#layers-7-world">${L('Моделі світу: топ-10 і всі інші', 'World models: the top 10 and everyone else')}</a></p>` : ''}${l === 4 ? `<p style="margin-top:18px"><a href="#companies-rotary">${L('Хто робить приводи, мотори й редуктори', 'Who makes actuators, motors and gears')}</a></p>` : ''}</section>${l === 7 ? worldView() : ''}`;
}

/* kinds of models: one robot as three floors, then the comparison */
const kindsView = () => `<section class="wide kinds" id="types"><h2>${L('Які бувають моделі для роботів', 'Kinds of robot models')}</h2><p class="lead">${L('В одному роботі часто працює кілька моделей одразу. Приклад: Helix у гуманоїді Figure, перша версія і Helix 02.', 'One robot often runs several models at once. Example: Helix in the Figure humanoid, the first version and Helix 02.')} ${src(FLOORS_SRC[1], 'Helix')}, ${src(FLOORS_SRC[0], 'Helix 02')}</p>
  <ol class="floors">${FLOORS.map(f => `<li><b>${X(f.n)}</b><p>${X(f.d)}</p><span><b>${X(f.k)}</b><br>${X(f.e)}</span></li>`).join('')}</ol>
  <h3>${L('Чим вони відрізняються', 'How they differ')}</h3>
  ${tbl([['Тип', 'Kind', 17], ['Отримує', 'Takes in', 16], ['Видає', 'Gives out', 16], ['У чому різниця', 'What makes it different', 31], ['Приклади', 'Examples']], KINDS.map(k => [`<b class="cob">${X(k.n)}</b>${k.full.toLowerCase() === T(k.n).toLowerCase() ? '' : `<p class="mut sm">${esc(k.full)}</p>`}<p><span class="badge ${k.role === 'act' ? 'own' : ''}">${X(ROLES[k.role])}</span></p>`, X(k.in), X(k.out), `${X(k.d)} ${src(k.src)}`, k.who.map(w => w[1] ? `<a href="#models-${w[1]}">${esc(w[0])}</a>` : esc(w[0])).join('<br>') + (k.id === 'wm' ? `<p class="sm"><a href="#layers-7-world">${L('Хто їх робить: топ-10', 'Who makes them: top 10')}</a></p>` : '')]), 'kd')}
  <h3>${L('Що найчастіше плутають', 'What people mix up')}</h3><dl class="gd">${MIXED.map(m => `<div><dt>${X(m[0])}</dt><dd>${X(m[1])} ${src(m[2])}</dd></div>`).join('')}</dl></section>`;
function terms() {
  return band(L('Словник', 'Glossary'), L('Коротко й без формул. Щоб перевірити себе, сховай пояснення й відкривай по одному.', 'Short and without formulas. To test yourself, hide the explanations and open them one at a time.'),
    `<div class="find"><input id="tq" type="search" value="${esc(S.tq)}" placeholder="${L('Знайти слово', 'Find a word')}" aria-label="${L('Знайти слово', 'Find a word')}"><button class="btn" data-a="hide">${S.hide ? L('Показати пояснення', 'Show explanations') : L('Сховати пояснення', 'Hide explanations')}</button></div><p class="jump">${L('На сторінці:', 'On this page:')} <button data-a="jump" data-v="types">${L('типи моделей', 'kinds of models')}</button> <button data-a="jump" data-v="words">${L('усі слова за шарами', 'all words by layer')}</button></p>`)
  + `<div class="in" id="tlist">${termList()}</div>`;
}
function termList() {
  const q = S.tq.trim().toLowerCase(), by = {};
  for (const [id, t] of Object.entries(TERMS)) if (!q || (t[0].join(' ') + t[1].join(' ')).toLowerCase().includes(q)) (by[t[2]] ||= []).push([id, t]);
  const ls = Object.keys(by); if (!ls.length) return `<p class="mut">${L('Такого слова тут немає.', 'This word is not here.')}</p>`;
  return `${q || S.hide ? '' : kindsView()}<div id="words" class="terms ${S.hide ? 'hide' : ''}">${ls.map(l => `<section><h2>${LAYERS[l] ? X(LAYERS[l].n) : L('Гроші й угоди', 'Money and deals')}</h2><dl>${by[l].map(([id, t]) => `<div id="t-${id}" class="${S.open.includes(id) ? 'open' : ''} ${S.term === id ? 'hit' : ''}"><dt>${S.hide ? `<button data-a="open" data-v="${id}" aria-expanded="${S.open.includes(id)}">${X(t[0])}</button>` : X(t[0])}</dt><dd>${X(t[1])}${t[3] ? ` <a href="#parts-${t[3]}">${L('Показати в 3D', 'Show in 3D')}</a>` : id === 'wm' ? ` <a href="#layers-7-world">${L('Хто їх робить', 'Who makes them')}</a>` : ''}</dd></div>`).join('')}</dl></section>`).join('')}</div>`;
}

/* ---------- drawing, routing, events ---------- */
/* redraw text but keep scroll, focus and side-scrolls */
function keep(fn) {
  const y = scrollY, pos = [...document.querySelectorAll('[data-keep]')].map(e => [e.dataset.keep, e.scrollLeft, e.scrollTop]);
  const a = document.activeElement, sel = a && a !== document.body ? a.id ? '#' + CSS.escape(a.id) : a.dataset && a.dataset.a ? `[data-a="${a.dataset.a}"][data-v="${CSS.escape(a.dataset.v || '')}"]` : a.getAttribute && a.getAttribute('href') ? `a[href="${CSS.escape(a.getAttribute('href'))}"]` : null : null, caret = a && a.type === 'search' ? a.selectionStart : null;
  fn();
  for (const [k, l, t] of pos) { const e = document.querySelector(`[data-keep="${k}"]`); if (e) { e.scrollLeft = l; e.scrollTop = t; } }
  if (scrollY !== y) scrollTo(0, y);
  if (sel && document.activeElement === document.body) { const e = document.querySelector(sel); if (e) { e.focus({ preventScroll: true }); if (caret != null) e.setSelectionRange(caret, caret); } }
}
function draw() {
  if (!SITE) {
    document.documentElement.lang = S.lang; document.title = L('Атлас робототехніки', 'Robotics atlas'); $('brand').textContent = document.title;
    for (const l of ['uk', 'en']) $(l).setAttribute('aria-pressed', S.lang === l);
  }
  const nm = id => X(TABS.find(t => t[0] === id).slice(1)), at = (id, on, v) => `href="#${id}"${on ? ` aria-current="${v}"` : ''}`, mine = NAV.find(g => g[1] && g[1].includes(S.tab));
  $('tabs').innerHTML = NAV.map(g => g.length < 2 ? `<a ${at(g[0], g[0] === S.tab, 'page')}>${nm(g[0])}</a>` : `<a ${at(g[1][0], g === mine, 'true')}>${X(g[0])}</a>`).join('');
  drawShelf(mine);
  const scn = S.tab === 'robots' && S.view === 's' && !S.quiz; if (SITE) $('whatis').hidden = !scn; drawKinds(S.tab === 'robots' && S.sec === 'factory', !scn); $('lab').className = 'lab' + (scn ? ' scene' : S.tab === 'hands' ? ' hands' : S.tab === 'parts' ? ' comps' : '') + (S.quiz ? ' asking' : ''); $('lays').hidden = !scn; $('lays').innerHTML = scn ? layerRow() + newsRow() : ''; $('lab').hidden = !is3D(); $('page').hidden = is3D() && S.tab !== 'hands';
  if (stage) stage.on = is3D() && stage.inView !== false;
  if (is3D()) { $('page').innerHTML = S.tab === 'hands' ? handsPage() : ''; drawStage(); drawPanel(); if (stage) { sizes(); stage.resize(); } show(); drawTags(); }
  else { $('page').innerHTML = PAGES[S.tab](); wireNet(); if (S.tab === 'map') bay(); }
  reveal(); save();
}
/* the shelf under the top menu: every section of a block is an object that stands on it */
const SHORT = { plant: ['Промоб’єкт', 'Industrial'], startup: ['Бюджет команди', 'Team budget'] };
function drawShelf(mine) {
  const e = $('subs'), nm = id => TABS.find(t => t[0] === id).slice(1);
  /* address, picture, name, chosen, a line below, starts a new group */
  const env = is3D(), a = env ? [...Object.keys(PLACES).map(p => ['robots-' + p, 'n-' + p, SHORT[p] || PLACES[p], S.tab === 'robots' && S.sec === p]), ...['hands', 'parts'].map(k => [k, 'n-' + k, nm(k), S.tab === k])]
    : S.tab === 'startup' && S.sl ? [['startup', 'n-all', ['Усі шари', 'All layers']], ...GROUPS.flatMap(g => g.l).map((i, k) => [`startup-${i}${S.sv === 'map' ? '' : '-' + S.sv}`, 'l' + i, LAYERS[i].n, S.sl === i, '', !k])]
    : mine ? mine[1].map(k => [k, k === 'startup' ? 'n-budget' : 'n-' + k, SHORT[k] || nm(k), S.tab === k, CNT[k]()]) : [];
  $('shelf').hidden = !a.length; $('shelf').className = 'shelf rail' + (env ? ' env' : '') + (a.length < 6 ? ' few' : a.length > 9 ? ' many' : '');
  e.setAttribute('aria-label', S.tab === 'startup' && S.sl ? L('Шари', 'Layers') : mine ? T(mine[0]) : '');
  const card = ([h, p, n, on, more, sep]) => `<a href="#${h}"${sep ? ' class="sep"' : ''}${on ? ' aria-current="page"' : ''}><i><img src="${layPic(p)}" width="200" height="150" alt=""></i><span>${X(n)}${more ? `<small>${more}</small>` : ''}</span></a>`;
  fill(e, env ? [[L('Середовища', 'Environments'), a.slice(0, -2)], [L('Зблизька', 'Up close'), a.slice(-2)]].map(([t, b]) => `<div class="eg" role="group" aria-label="${t}"><h2>${t}</h2><div>${b.map(card).join('')}</div></div>`).join('') : a.map(card).join(''));
  rails();
}
/* the types of factories stand in plain view between the environments and the scene, and stay there when a robot is open */
function drawKinds(on, lite) {
  const e = $('kinds'); e.hidden = !on; e.className = 'ftypes' + (on && lite ? ' lite' : ''); if (!on) return;
  fill(e, `<h2>${L('Тип заводу', 'Type of factory')}</h2><div>${Object.entries(FACTORIES).map(([k, f]) => `<a href="#robots-factory-${k}"${k === S.ft ? ' aria-current="true"' : ''}>${X(f.n)} <small>${rowOf(k).length + mainsOf(k).length}</small></a>`).join('')}</div>${lite ? '' : `<p>${X(FACTORIES[S.ft].d)}${FACTORIES[S.ft].src ? ' ' + src(FACTORIES[S.ft].src) : ''}</p>`}`);
}
/* rows that did not change are left alone: pictures do not blink and a row keeps its place */
const fill = (e, h) => { if (e.was !== h) { e.was = h; e.innerHTML = h; } };
const CNT = {
  companies: () => { const n = coTotal(); return `${n} ${L(plural(n, 'компанія', 'компанії', 'компаній'), 'companies')}`; }, map: () => L('Хто де в Bay Area', 'In the Bay Area'), suppliers: () => L('Хто що купує', 'Who buys what'),
  startup: () => L('13 шарів, від 6 до 18 місяців', '13 layers, 6 to 18 months'), lean: () => L(`Перший дослід від $${num(setSum(LEANSETS[0]), 0)}`, `A first test from $${num(setSum(LEANSETS[0]), 0)}`),
  contracts: () => `${ALLDEP.length} ${L(plural(ALLDEP.length, 'запис', 'записи', 'записів'), 'entries')}`, investors: () => `${INVESTORS.length} ${L(plural(INVESTORS.length, 'інвестор', 'інвестори', 'інвесторів'), 'investors')}`,
};
/* a row that does not fit gets arrows, since a mouse cannot scroll it sideways */
const RAILS = [$('subs'), $('picker')];
for (const e of RAILS) {
  for (const v of [-1, 1]) e.parentElement.insertAdjacentHTML('beforeend', `<button class="go${v > 0 ? 'r' : 'l'}" data-a="rail" data-v="${v}" tabindex="-1" aria-hidden="true">${v > 0 ? '›' : '‹'}</button>`);
  e.addEventListener('scroll', () => rails(), { passive: true }); new ResizeObserver(() => rails()).observe(e);
}
function rails() { for (const e of RAILS) { const c = e.parentElement.classList; c.toggle('ml', e.scrollLeft > 6); c.toggle('mr', e.scrollLeft + e.clientWidth < e.scrollWidth - 6); } }
/* a row of buttons that scrolls sideways shows the chosen one */
const reveal = () => { for (const b of document.querySelectorAll('.strip [aria-pressed=true],.cats.pk [aria-pressed=true],.cats.lite [aria-pressed=true],.svs [aria-pressed=true],.cat-l [aria-pressed=true],.grasps [aria-pressed=true]')) { const p = b.parentElement, a = p.getBoundingClientRect(), c = b.getBoundingClientRect(); if (c.left < a.left + 12 || c.right > a.right - 12) p.scrollLeft += c.left - a.left - 24; } };
const pageOnly = () => keep(() => { $('page').innerHTML = S.tab === 'hands' ? handsPage() : PAGES[S.tab](); wireNet(); save(); }) || reveal();
function save() {
  if (SITE) { if (window.atlasView) window.atlasView(S.tab, hash(), where()); return; }
  try { localStorage.setItem('atlas-lang', S.lang); } catch (e) { }
}
/* the place a reader is looking at, in words: goes into the feedback form */
const where = () => { const t = TABS.find(t => t[0] === S.tab), p = selNow() && is3D() && cur()[0] !== 's' ? S.tab === 'parts' ? C[S.comp].sub[S.sub] : S.tab === 'hands' ? HPART[S.hp].n : PARTS[S.part].n : null; return [S.tab === 'companies' ? L('Компанії', 'Companies') : L(t[1], t[2]), S.tab === 'robots' ? S.view === 'r' ? R[S.robot].name : S.view === 't' ? T(xrob().n) : T(PLACES[S.sec]) + (S.sec === 'factory' ? ', ' + T(FACTORIES[S.ft].n) : '') : S.tab === 'hands' ? T(H[S.hand].name) : S.tab === 'parts' ? T(C[S.comp].n) : S.tab === 'companies' && S.cp ? T((S.cp === 'tdk' ? 'TDK' : MARKET[S.cp].n)) : S.tab === 'models' && S.model ? T(M[S.model].n) : S.tab === 'layers' ? T(LAYERS[S.layer].n) : S.tab === 'startup' && S.sl ? T(LAYERS[S.sl].n) : '', p ? T(p) : ''].filter(Boolean).join(', '); };

/* what is open, then after a slash the filters that change the numbers on the page: contracts/deployment/11, startup-5/18m/out */
const filters = () => (S.tab === 'contracts' ? [S.ck, S.clay] : S.tab === 'startup' ? [S.hz + 'm', S.place === 'us' ? '' : S.place] : []).filter(Boolean).map(x => '/' + x).join('');
function hash() { return spot() + filters(); }
function spot() { return S.tab === 'robots' ? S.view === 's' ? hallHash() : S.view === 't' ? botHash(S.xr) : `robots-${S.robot}${S.part ? '-' + S.part : ''}` : S.tab === 'parts' ? `parts-${S.comp}` : S.tab === 'hands' ? `hands-${S.hand}` : S.tab === 'startup' ? 'startup' + (S.sl ? `-${S.sl}${S.sv === 'map' ? '' : '-' + S.sv}` : '') : S.tab === 'models' ? 'models' + (S.model && !S.who ? '-' + S.model : '') : S.tab === 'layers' ? `layers-${S.layer}` : S.tab === 'companies' && S.cp ? `companies-${S.cp}` : S.tab === 'map' && bayAt() ? `map-${bayAt()}` : S.tab; }
function setHash() { try { history.replaceState(null, '', '#' + hash()); } catch (e) { } }
/* the page starts at the tab bar; on the site a header stands above it */
const topY = () => SITE ? Math.round($('atlas').getBoundingClientRect().top + scrollY) : 0;
const toTop = () => scrollTo({ top: Math.min(scrollY, topY()), behavior: 'instant' });
/* On a phone, also one held sideways, the types of factories, the robot and the row to choose the next one share one screen right under the menu.
   Going from one robot to the next moves nothing as long as the robot is in view. */
const roomy = () => desk() && innerHeight >= 600, labY = () => ($('kinds').hidden ? $('lab') : $('kinds')).getBoundingClientRect().top + scrollY - barH();
const land = () => scrollTo({ top: labY(), behavior: 'instant' });
const inView = () => { const r = $('stage').getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, barH()) > Math.min(r.height, innerHeight - barH()) * .6; };
/* an address with a broken percent sign must not stop the page */
function addr() { const h = location.hash.slice(1); try { return decodeURIComponent(h); } catch (e) { return h; } }
function route(first) {
  const [at, ...flt] = (addr() || (first ? '' : 'robots-factory-' + Object.keys(FACTORIES)[0])).split('/'), [tab, a, b, f] = at.split('-'),   /* back to the address without a name: the first screen */
    was = S.tab, had = cur().join() + S.xr, sec = S.sec, whole = S.view === 's', sl = S.sl, sv = S.sv;
  if (tab === 'map' && was === tab && window.atlasMap && atlasMap.now) { atlasMap.open(bayAt()); return save(); }
  if (TABS.some(t => t[0] === tab)) {
    S.tab = tab; if (S.quiz) endQuiz();
    if (tab === 'robots') {
      if (SX[a]) { S.sec = a; S.xr = SX[a][b] ? b : null; if (a === 'factory') { if (FACTORIES[b]) S.ft = b; else if (S.xr) { if (FACTORIES[f]) S.ft = f; toHall(b); } } S.view = S.xr ? 't' : 's'; S.part = null; }
      else if (R[a]) { S.view = 'r'; S.xr = null; S.robot = a; S.part = R[a].parts[b] ? b : null; S.sec = R[a].place; if (S.sec === 'factory') toHall(a); }
      else { S.view = 's'; S.xr = S.part = null; }                      /* no name in the address: the sector seen last */
    }
    if (tab === 'parts' && C[a] && a !== S.comp) { S.comp = a; S.sub = null; }
    if (tab === 'hands' && H[a] && a !== S.hand) { S.hand = a; S.hp = null; }
    if (tab === 'startup') { const l = LAYERS[a] ? +a : 0; if (l !== S.sl) S.bcat = ''; S.sl = l; S.sv = SV.some(v => v[0] === b) ? b : 'map'; const m = flt.find(x => /^(6|12|18)m$/.test(x)); if (flt.length) { S.hz = m ? parseInt(m) : 12; S.place = flt.includes('out') ? 'out' : 'us'; } if (location.hash.slice(1) !== hash()) setHash(); }
    if (tab === 'contracts') { const k = flt.find(x => Object.hasOwn(KD, x)) || '', y = +flt.find(x => LAYERS[x]) || 0; if (k !== S.ck || y !== S.clay) S.cn = 40; S.ck = k; S.clay = y; }
    if (tab === 'models' && M[a]) { S.model = a; S.who = null; }
    if (tab === 'layers' && LAYERS[a]) S.layer = +a;
    if (tab === 'companies') { const p = MARKET[a] || a === 'tdk' ? a : ''; if (p !== S.cp && was === tab) toTop(); S.cp = p; }
    if (is3D() && (was !== tab || had !== cur().join() + S.xr)) { S.ex = 0; if (stage) stage.explode(0); if (was !== tab) shown = ''; }
  }
  const go = () => { draw(); if (is3D() && stage && stage.sel !== selNow()) { stage.select(selNow()); if (slim() && stage.hold) insets(); layoutDue = true; markTags(); } };
  if (was === S.tab && !first) keep(go); else { go(); if (!first) toTop(); $('panel').scrollTop = 0; }
  if (S.tab === 'startup' && was === S.tab) { if (sl !== S.sl) toTop(); else if (sv !== S.sv) subTop(); }
  if (is3D()) {
    $('panel').scrollTop = 0; if ((!beside() || innerWidth < 960 && !roomy()) && had !== cur().join() + S.xr) { if (first || roomy() || was !== S.tab || S.tab === 'robots' && sec !== S.sec) toTop(); else if (S.tab === 'robots' && whole !== (S.view === 's') || !inView()) land(); else scrollTo({ top: scrollY, behavior: 'instant' }); }   /* the last one stops the browser from going back to the old place in a longer card */
    if (S.tab === 'robots' && S.view === 't' && location.hash.slice(1) !== hash()) setHash();   /* a link without the type of factory gets it */
    for (const pk of [$('picker'), $('secs')]) { const b = pk.querySelector('[aria-pressed=true]'); if (!b) { pk.scrollLeft = 0; continue; } const x = b.getBoundingClientRect(), y = pk.getBoundingClientRect(); if (x.left < y.left + 44 || x.right > y.right - 44) pk.scrollLeft += x.left - y.left - y.width / 2 + x.width / 2; }
  }
  const to = tab === 'terms' && a === 'types' ? 'types' : tab === 'lean' && a ? 'lean-' + a : tab === 'layers' && b === 'world' ? 'world' : '';
  if (to) setTimeout(() => { const e = $(to); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - barH() - (to === 'types' ? 24 : 0) }); }, 60);
  for (const t of [$('tabs'), $('subs'), $('kinds').querySelector('div')]) { const b = t && t.querySelector('[aria-current]'); if (b && t.scrollWidth > t.clientWidth) t.scrollLeft = b.offsetLeft - t.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2; }
}
function endQuiz() { S.quiz = null; S.ex = 0; if (stage) { insets(); stage.explode(0); stage.select(null); } }
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

const barH = () => document.querySelector('.bar').offsetHeight;
/* a new sub-tab starts from its tab row, never from the middle */
const subTop = () => { const e = document.querySelector('#page .svs'); if (e) { const y = e.getBoundingClientRect().top + scrollY - barH(); if (scrollY > y) scrollTo(0, y); } };
/* on a phone the answer sits below the diagram, so bring it up */
const glide = e => scrollTo({ top: e.id === 'lab' ? roomy() ? topY() : labY() : e.getBoundingClientRect().top + scrollY - barH() - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
const toDetail = () => { const e = $('mdetail'); if (e && !desk()) glide(e); };

const ACT = {
  suggest: v => { if (window.atlasSuggest) window.atlasSuggest(v); },
  lang: v => { S.lang = v; keep(draw); },
  robot: v => { S.ex = 0; if (S.quiz) endQuiz(); go('robots-' + v); },
  sector: v => { if (S.quiz) endQuiz(); go('robots-' + v); },
  hand: v => { S.ex = 0; go('hands-' + v); },
  grasp: (v, by) => { S.grasp = v; if (S.ex && by !== 1) {   /* an open hand comes apart, a holding one does not */
    S.ex = 0; slide(0); if (stage) stage.explode(0); } for (const b of document.querySelectorAll('[data-a=grasp]')) b.setAttribute('aria-pressed', b.dataset.v === v); if (stage) { stage.bot.pose(v, reduced); stage.refit(); insets(); stage.dirty = 90; layoutDue = true; settle(); } $('gnote') && ($('gnote').innerHTML = graspNote()); },
  bcat: v => { S.bcat = v; pageOnly(); },
  inv: v => { S.inv = v; pageOnly(); },
  slayer: v => go(+v ? `startup-${v}` : 'startup'),
  sv: v => go(`startup-${S.sl}${v === 'map' ? '' : '-' + v}`),
  hz: v => { S.hz = +v; setHash(); regrow(pageOnly); },
  place: v => { S.place = v; setHash(); regrow(pageOnly); },
  fold: v => { S.openK = S.openK.includes(v) ? S.openK.filter(x => x !== v) : [...S.openK, v]; pageOnly(); },
  reset: v => { delete S.own[v]; pageOnly(); },
  hv: v => { S.hv = v; pageOnly(); subTop(); },
  down: () => glide($('page')),
  rates: () => glide($('rates')),
  torates: () => setTimeout(() => $('rates') && glide($('rates')), 60),
  xr: v => { if (S.quiz) endQuiz(); const [s, id] = v.split('-'); go(s === S.sec ? botHash(id) : 'robots-' + v); },
  comp: v => { S.ex = 0; go('parts-' + v); },
  part: v => {
    if (S.quiz) return;
    const small = !beside(), same = v && v === selNow();
    if (small && same) return glide($('panel'));          /* on a phone the label opens the details below */
    keep(() => pick(v && !same ? v : null)); $('panel').scrollTop = 0;
    if (small) { if (!v) glide($('panel')); else if (!inView()) glide($('lab')); }
  },
  zoom: v => stage.zoom(+v),
  fit: () => { if (selNow() && !stage.hold) keep(() => pick(null)); else { stage.frame(false); stage.dirty = 30; } },
  rail: (v, b) => { const e = b.parentElement.querySelector('nav'); e.scrollBy({ left: v * e.clientWidth * .7, behavior: reduced ? 'auto' : 'smooth' }); },
  quiz: () => { S.part = null; S.quiz = { done: [], right: 0, k: null }; S.ex = 1; insets(); stage.frame(false); stage.explode(1); drawStage(); drawTags(); quizNext(); },
  qnext: () => quizNext(),
  qskip: () => { S.quiz.miss = true; quizPick(S.quiz.k); },
  qend: () => { endQuiz(); drawStage(); drawPanel(); drawTags(); layoutDue = true; },
  model: v => { S.model = v; S.who = null; setHash(); pageOnly(); toDetail(); },
  who: v => { S.who = v; setHash(); pageOnly(); toDetail(); },
  bench: v => { S.bench = v; pageOnly(); },
  br: v => { S.br = v; pageOnly(); },
  layer: v => { S.layer = +v; S.tour = -1; setHash(); pageOnly(); toDetail(); },
  tour: v => { S.tour = +v; if (S.tour >= 0) S.layer = TOUR[S.tour][0]; setHash(); pageOnly(); },
  co: v => { S.q = v; S.cl = 0; go('companies'); },
  colayer: v => { S.q = ''; S.cl = +v; go('companies'); },
  cp: v => { S.q = ''; go(v ? 'companies-' + v : 'companies'); },
  bc: v => { S.bc = v; pageOnly(); },
  mp: v => { S.mp = v; pageOnly(); },
  il: v => { S.il = +v; pageOnly(); },
  ck: v => { S.ck = v; S.cn = 40; setHash(); pageOnly(); },
  more: () => { S.cn = 1e4; pageOnly(); },
  coall: () => { S.cm = 1e4; $('colist').innerHTML = coList(); },
  jump: v => { const e = $(v); if (e) glide(e); },
  term: v => { S.term = v; S.tq = ''; if (!S.open.includes(v)) S.open.push(v); go('terms'); setTimeout(() => { const e = $('t-' + v); if (e) e.scrollIntoView({ block: 'center' }); }, 60); },
  hide: () => { S.hide = !S.hide; S.open = []; S.term = null; pageOnly(); },
  open: v => { S.open = S.open.includes(v) ? S.open.filter(x => x !== v) : [...S.open, v]; keep(() => { $('tlist').innerHTML = termList(); }); },
};

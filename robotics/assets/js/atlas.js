/* Robotics Industry Atlas, built from its source files. Data checked on 23 December 2026 */
{
/* ---------- Interface: state, routing, language, all screens ---------- */
const $ = id => document.getElementById(id);
/* the build for raisable.vc turns this on: English only, feedback form, no language switch */
const SITE = true;
const S = { lang: 'uk', tab: 'robots', robot: 'figure', part: null, comp: 'actuator', sub: null, ex: 0, model: null, who: null, bench: 'horizon', br: 'program', layer: 7, tour: -1, q: '', cl: 0, cp: '', mp: 'battery', il: 7, bc: '', ck: '', clay: 0, cn: 40, cm: 40, cs: 'new', nk: '', tq: '', view: 's', sec: 'factory', ft: Object.keys(FACTORIES)[0], xr: null, hand: 'shadow', grasp: 'open', hp: null, hv: 'all', sl: 0, sv: 'map', cat: '', bcat: '', hz: 12, place: 'us', own: {}, openK: ['C'], inv: '', hide: false, open: [], quiz: null, term: null };
const TABS = [['robots', 0, 'Robots'], ['hands', 0, 'Hands'], ['parts', 0, 'Parts'], ['layers', 0, 'Layers'], ['models', 0, 'AI models'], ['companies', 0, 'Directory'], ['map', 0, 'Map'], ['suppliers', 0, 'Suppliers'], ['contracts', 0, 'Contracts'], ['investors', 0, 'Investors'], ['startup', 0, 'Startup budget'], ['lean', 0, 'Lean start'], ['terms', 0, 'Glossary'], ['news', 0, 'News']];
/* the top menu: six blocks that are always in view. A block with several sections shows them in the row below */
const NAV = [[[0, 'Hardware'], ['robots', 'hands', 'parts']], ['layers'], ['models'], [[0, 'Companies'], ['companies', 'map', 'suppliers', 'contracts', 'investors']], [[0, 'Startup budget'], ['startup', 'lean']], ['terms'], ['news']];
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
const nb = s => typeof s === 'string' ? s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=(USD))/g, '$1\u00a0') : s;   /* keep 50 000 on one line */
const T = x => nb(Array.isArray(x) ? x[S.lang === 'uk' ? 0 : 1] : x ?? '');
const L = (uk, en) => S.lang === 'uk' ? uk : en;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const X = x => esc(T(x));
const num = (n, d = 1) => Number(n).toLocaleString(S.lang === 'uk' ? 'uk-UA' : 'en-US', { maximumFractionDigits: d });
const MON = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']];
const date = d => { if (!d) return ''; const [y, m] = d.split('-'); return m ? MON[S.lang === 'uk' ? 0 : 1][m - 1] + ' ' + y : y; };
const plural = (n, a, b, c) => { const x = n % 100, y = n % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
/* u2: a second page, when one page does not show the whole row */
const srcs = x => src(x.u) + (x.u2 ? ', ' + src(x.u2, ('source&nbsp;2')) : '');
const src = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t || ('Source')}</a>` : '';
const dark = () => { if (SITE) return false; const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };

/* supplier of a part in words */
const kind = p => p.s === 'own' ? 'own' : p.s ? 'ext' : '';
const supplier = p => p.s === 'own' ? ('in-house') : p.s || ('no public name');
const said = p => esc(supplier(p)) + (p.s && p.c === 'r' ? `<small>${('press report')}</small>` : p.c === 'o' ? `<small>${('another version')}</small>` : '');
const sure = p => !p.s ? ('We found no public name for the supplier of this part.') : p.c === 'c' ? ('Confirmed by the maker or the supplier.') : p.c === 'o' ? ('The maker or the supplier named it for another version of this robot.') : ('Reported by press or a teardown. Not confirmed by the maker.');
const ownBadge = m => m.own === 'none' ? `<span class="badge">${('No model of its own')}</span>` : m.own === 'mixed' ? `<span class="badge own">${('Own')}</span> <span class="badge ext">${('+ partner’s')}</span>` : `<span class="badge own">${m.ids.length ? ('Own model') : ('Own software')}</span>`;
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
const SAY = { warehouse: [0, 'a warehouse'], home: [0, 'a home'], lab: [0, 'a lab'], plant: [0, 'a job site'], street: [0, 'a street'], air: [0, 'the sky'] };
const INSIDE = { warehouse: [0, 'Robots in a warehouse'], home: [0, 'Robots at home'], lab: [0, 'Robots in a lab'], plant: [0, 'Robots on a job site'], street: [0, 'Robots on the street'], air: [0, 'Robots in the air'] };
const whole = n => esc(n).replace(/[^\s\u00a0]*-[^\s\u00a0]*/g, '<span style="white-space:nowrap">$&</span>');   /* a model number does not break at its hyphen */
function headline(n) {
  if (!stage || n.length > 17) return `<h1>${esc(n)}</h1>`;
  return `<h1 aria-label="${esc((`Take ${n} apart`))}"><span aria-hidden="true">${(`Take ${whole(n)} ${apart('apart.')}`)}</span></h1>`;
}
function drawStage() {
  const rob = S.tab === 'robots', r = R[S.robot], c = C[S.comp], kd = cur()[0], x = kd === 't' && xrob();
  const nm = kd === 's' ? T(stage ? sceneOf(hall()).say || SAY[S.sec] : sceneOf(hall()).n || PLACES[S.sec]) : kd === 'r' ? r.name.replace(' + 2F-85', '') : x ? T(x.n) : kd === 'h' ? T(H[S.hand].name) : T(c.n), asked = rob && nm.length <= 17;
  const take = stage ? `<label class="take"><span${asked ? ' class="asked"' : ''}>${('Take it apart')}</span><input type="range" id="ex" min="0" max="100" value="${S.ex * 100}" style="--v:${S.ex * 100}%" aria-label="${('Take it apart')}"></label>` : '';
  const under = kd === 's' ? '' : kd === 'r' ? ('See who makes every part.') : x ? `${('Typical shape')}: ${X(SHAPES[x.shape])}` : '';
  $('head').innerHTML = (rob ? headline(nm.replace(/ (\S{1,3})$/, '\u00a0$1')) : `<h1>${esc(nm)}</h1>`) + take + (under ? `<p${kd === 'r' ? ` class="hint${S.part ? ' wideonly' : ''}"` : ''}>${under}</p>` : '');
  $('head').hidden = !!S.quiz;
  $('gl').setAttribute('aria-label', rob ? ('3D model, drag to rotate, click a part') : ('3D component, drag to rotate'));
  $('tools').innerHTML = stage ? `${kd === 'r' && !S.quiz ? `<button data-a="quiz">${('Test yourself')}</button>` : ''}<button class="fit" data-a="fit">${('Zoom out')}</button><div class="z"><button data-a="zoom" data-v="1.25" aria-label="${('Zoom out')}">−</button><button data-a="zoom" data-v=".8" aria-label="${('Zoom in')}">+</button></div>` : '';
  if (!stage && !$('stage').querySelector('.nogl')) $('stage').insertAdjacentHTML('beforeend', '<div class="nogl"></div>');
  if (!stage) $('stage').querySelector('.nogl').textContent = ('3D did not start here: it needs internet and WebGL. Parts and suppliers are still in the list.');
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
const legend = () => `<div class="key"><span><i class="dot own"></i>${('in-house')}</span><span><i class="dot ext"></i>${('bought in')}</span><span><i class="dot"></i>${('no public name')}</span></div>`;
const modelCard = r => { const m = r.model; return `<section class="stack"><h2>${('What it thinks with')}</h2><p class="big">${X(m.name)}</p><p>${ownBadge(m)}</p><p>${X(m.how)}</p><p><b>${('What it learns from.')}</b> ${X(m.data)}</p>${m.ids.length ? `<div class="btns">${m.ids.map(i => `<a class="btn" href="#models-${i}">${('Model')} ${esc(T(M[i].n) === 'Large Behavior Model' ? 'LBM' : T(M[i].n))}</a>`).join('')}</div>` : ''}</section>`; };
/* where a robot works: the same rows as on the Contracts page, so a customer can never have two statuses. ROBOTS keeps only the maker's own sites, which are not a deal */
const worksOf = r => [...((CODATA[r.maker] || {}).dep || []).filter(x => x.r === r.id), ...r.works];
const specs = p => [['h', [0, 'Height'], [0, 'cm']], ['w', [0, 'Weight'], [0, 'kg']], ['load', [0, 'Lifts'], [0, 'kg']], ['dof', [0, 'Degrees of freedom'], '', 1], ['v', [0, 'Speed'], [0, 'm/s']], ['t', [0, 'Per charge'], [0, 'h']], ['km', [0, 'Range'], [0, 'km']], ['usd', [0, 'Price from'], '$']].filter(s => p[s[0]] != null).map(([k, n, u]) => `<div><dt>${X(n)}</dt><dd>${u === '$' ? '$' + num(p[k], 0) : num(p[k]) + ' ' + X(u)}</dd></div>`).join('');

function drawPanel() {
  const el = $('panel');
  if (S.tab === 'robots') el.innerHTML = S.quiz ? quizPanel() : S.view === 's' ? '' : S.view === 't' ? (S.part ? typePart() : typePanel()) : S.part ? partPanel() : robotPanel();
  else el.innerHTML = S.tab === 'hands' ? handPanel() : compPanel();
}
/* the third block of the screen: layers stand apart from the environment, and every plate opens the full screen */
const layerRow = () => `<div class="lays-h"><div><h2>${('Layers')}</h2><p>${('What stands behind every robot, from training to care.')}</p></div><a class="btn alt" href="#layers">${(`See all ${Object.keys(LAYERS).length} layers`)}</a></div><nav class="stk" aria-label="${('Layers')}">${GROUPS.map((g, i) => `<a href="#layers-${g.l[0]}"><img src="${layPic('g' + i)}" width="640" height="372" alt=""><span>${X(g.n)}</span></a>`).join('')}</nav>`;
function typePanel() {
  const x = xrob(), a = rowOf(hall()), i = a.indexOf(x), nx = a[(i + 1) % a.length];
  return `<button class="back" data-a="sector" data-v="${hallHash().slice(7)}">← ${hallName()}</button>
  <section class="stack">${who1(X(x.n), `${esc(x.maker)}, ${esc(x.hq.split(' / ')[0])}`)}<p>${X(x.does)}</p><p>${X(x.edge)}</p></section>
  <section class="stack"><h2>${('What it thinks with')}</h2><p><span class="badge ${x.brain === 'learned' ? 'own' : ''}">${X(BRAIN[x.brain].slice(0, 2))}</span></p><p>${X(x.bn)}</p></section>
  <section class="stack"><h2>${('Is it really at work')}</h2><p><span class="badge ${x.st === 'pilot' ? '' : 'own'}">${X(STATUS[x.st])}</span></p><p>${X(x.proof)}</p></section>
  <section class="stack"><h2>${('Price')}</h2><p class="big">${x.usd ? '$' + num(x.usd, 0) : ('On request')}</p>${x.pn ? `<p>${X(x.pn)}</p>` : ''}<p class="sm">${src(x.src)}${x.src2 ? ', ' + src(x.src2, ('another')) : ''}</p></section>
  <section><h2>${('What such robots are made of')}</h2><ul class="rows">${typeKeys(x.shape).map(k => `<li><button data-a="part" data-v="${k}"><i class="dot"></i><b>${X(PARTS[k].n)}</b><em>${X(LAYERS[PARTS[k].layer].n)}</em></button></li>`).join('')}</ul></section>
  <div class="btns" style="margin:0"><button class="btn" data-a="xr" data-v="${S.sec}-${nx.id}">${('Next')}: ${X(nx.n)}</button></div>
  <p class="mut sm">${('The 3D figure shows the typical shape of such a robot, not this exact model. Its part suppliers are not collected here.')}</p>`;
}
function typePart() {
  const x = xrob(), k = S.part, P = PARTS[k], c = P.comp && C[P.comp], have = ROBOTS.filter(o => o.parts[k] && o.parts[k].s);
  return `<button class="back" data-a="part" data-v="">← ${X(x.n)}</button>
  <section class="stack"><h2>${X(P.n)}</h2><p>${X(P.d)}</p><div class="btns">${c ? `<a class="btn" href="#parts-${c.id}">${('Look inside')}</a>` : ''}<a class="btn alt" href="#layers-${P.layer}">${('Layer')}: ${X(LAYERS[P.layer].n)}</a></div></section>
  ${marketCard(k, ('Who makes these'))}
  ${have.length ? `<section><h2>${('Who supplies the robots taken apart here')}</h2>${rowHead(('Robot'), ('Who supplies it'))}<ul class="rows">${have.map(o => `<li><a class="r" href="#robots-${o.id}-${k}"><i class="dot ${kind(o.parts[k])}"></i><b>${esc(o.name)}</b><em>${said(o.parts[k])}</em></a></li>`).join('')}</ul></section>` : ''}`;
}
const who1 = (n, p) => `<div class="who1"><h2>${n}</h2><p>${p}</p></div>`;
function robotPanel() {
  const r = R[S.robot], sp = specs(r.sp);
  return `<section class="stack">${who1(esc(r.name), `${X(r.maker)}, ${X(PLACES[r.place]).toLowerCase()}`)}<p>${X(r.edge || r.status)}</p>${sp ? `<dl class="facts">${sp}</dl>` : ''}</section>
  <section><h2>${('What it is made of')}</h2>${legend()}${rowHead(('Part'), ('Who supplies it'))}<ul class="rows">${Object.entries(r.parts).map(([k, p]) => `<li><button data-a="part" data-v="${k}"><i class="dot ${kind(p)}"></i><b>${X(PARTS[k].n)}</b><em>${said(p)}</em></button></li>`).join('')}</ul></section>
  ${modelCard(r)}
  <section><h2>${('Where it works')}</h2>${r.edge ? `<p style="margin-bottom:12px">${X(r.status)}</p>` : ''}<ul class="jobs">${worksOf(r).map(w => `<li><div class="top"><b>${X(w.b)}</b>${kd(w.k)}</div><p>${X(w.w)}${w.n ? ` <b>${X(w.n)}</b>` : ''}</p><p class="mut sm">${when(w)}. ${srcs(w)}</p></li>`).join('')}</ul></section>
  ${r.team && r.team.length ? `<section><h2>${('Team')}</h2><ul class="stack">${r.team.map(t => `<li><b>${X(t[0])}</b><br><span class="mut">${X(t[1])}</span></li>`).join('')}</ul></section>` : ''}
  <div class="btns" style="margin:0"><button class="btn alt" data-a="sector" data-v="${hallHash().slice(7)}">${hallName()}: ${(n => (`${n} more robots`))(rowOf(hall()).length + mainsOf(hall()).length - 1)}</button></div>
  <p class="mut sm">${('The 3D model is simplified: shaped after public photos, not the maker’s drawings. Facts checked 23 December 2026, customers and computer 27 December.')} ${src(r.src, ('Robot page'))}</p>`;
}
function partPanel() {
  const r = R[S.robot], k = S.part, p = r.parts[k], P = PARTS[k], c = P.comp && C[P.comp];
  const names = p.s && p.s !== 'own' ? p.s.split(', ') : [];
  const same = ROBOTS.filter(o => o !== r && o.parts[k] && o.parts[k].s);
  return `<button class="back" data-a="part" data-v="">← ${esc(r.name)}: ${('all parts')}</button>
  <section class="stack"><h2>${X(P.n)}</h2><p class="mut">${p.s === 'own' ? ('Made in-house by') : ('Supplier')}</p>
  <p class="big">${p.s === 'own' ? X(r.maker) : p.s ? esc(p.s) : ('No public name')}</p><p class="mut sm">${sure(p)}</p><p>${X(p.w)}</p>${p.u ? `<p>${srcs(p)}</p>` : ''}
  ${names.some(n => CO.has(n)) ? `<div class="btns">${names.filter(n => CO.has(n)).map(n => `<button class="btn alt" data-a="co" data-v="${esc(n)}">${('About')} ${esc(n)}</button>`).join('')}</div>` : ''}</section>
  ${k === 'compute' ? modelCard(r) : ''}
  <section class="stack"><h2>${('What this part is for')}</h2><p>${X(P.d)}</p><div class="btns">${c ? `<a class="btn" href="#parts-${c.id}">${('Look inside')}</a>` : ''}<a class="btn alt" href="#layers-${P.layer}">${('Layer')}: ${X(LAYERS[P.layer].n)}</a></div></section>
  ${same.length ? `<section><h2>${('Who supplies other robots')}</h2>${rowHead(('Robot'), ('Who supplies it'))}<ul class="rows">${same.map(o => `<li><a class="r" href="#robots-${o.id}-${k}"><i class="dot ${kind(o.parts[k])}"></i><b>${esc(o.name)}</b><em>${said(o.parts[k])}</em></a></li>`).join('')}</ul></section>` : ''}
  ${marketCard(k, ('Who else makes these'))}`;
}
function compPanel() {
  const c = C[S.comp], ks = Object.keys(PARTS).filter(k => PARTS[k].comp === c.id || (c.id === 'harmonic' && k === 'rotary') || (c.id === 'vacuum' && k === 'gripper'));
  const used = c.id === 'vacuum' ? [[R.stretch, 'gripper']] : c.id === 'harmonic' ? [[R.ur, 'rotary']] : ROBOTS.flatMap(r => ks.filter(k => r.parts[k] && !(c.id === 'gripper' && r.id === 'stretch')).map(k => [r, k]));
  return `<section class="stack">${who1(X(c.n), `${('Layer')}: ${X(LAYERS[c.layer].n).toLowerCase()}`)}<p>${X(c.d)}</p></section>
  <section><h2>${('How it works')}</h2><ol class="steps">${c.how.map(h => `<li>${X(h)}</li>`).join('')}</ol></section>
  <section><h2>${('What is inside')}</h2><ul class="rows">${Object.entries(c.sub).map(([k, n]) => `<li><button data-a="part" data-v="${k}" aria-pressed="${k === S.sub}"><i class="dot ${k === S.sub ? 'ext' : ''}"></i><b>${X(n)}</b></button></li>`).join('')}</ul></section>
  <section class="stack"><h2>${('Why it matters')}</h2><p>${X(c.why)}</p></section>
  ${marketCard(c.id === 'harmonic' ? 'rotary' : c.id === 'vacuum' ? 'gripper' : c.id === 'screw' ? 'linear' : c.id === 'encoder' ? 'angle' : Object.keys(PARTS).find(k => PARTS[k].comp === c.id), ('Who makes it'), c.makers)}
  ${used.length ? `<section><h2>${('Where it is used')}</h2>${rowHead(('Robot'), ('Who supplies it'))}<ul class="rows">${used.map(([r, k]) => `<li><a class="r" href="#robots-${r.id}-${k}"><i class="dot ${kind(r.parts[k])}"></i><b>${esc(r.name)}</b><em>${said(r.parts[k])}</em></a></li>`).join('')}</ul></section>` : ''}
  <p class="mut sm">${('A generic model: it shows the principle, not one brand’s product.')}</p>`;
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
  $('quiz').innerHTML = `<div class="quiz" aria-live="polite">${q.end ? `<h3>${(`Done: ${q.right} of ${n} on the first try`)}</h3>` : `<h3>${('Click the part that ')}${X(PARTS[q.k].q)}</h3><p>${q.ok ? `${('Yes, this is')} <b>${X(PARTS[q.k].n).toLowerCase()}</b>.` : q.say ? `${('No, that is')} <b>${PARTS[q.say] ? X(PARTS[q.say].n).toLowerCase() : ''}</b>. ${('Try again.')}` : `<span class="mut">${('The robot is taken apart so the insides show. You can rotate it.')}</span>`}</p>`}
  <div class="row">${q.end ? '' : q.ok ? `<button class="btn" data-a="qnext">${('Next')}</button>` : `<button class="btn alt" data-a="qskip">${('Show me')}</button>`}<button class="btn alt" data-a="qend">${('Finish')}</button></div></div>`;
  if (!q.h || $('quiz').firstElementChild.offsetHeight > q.h) { insets(); stage.dirty = 30; }   /* only when the card grows, so the reader's zoom stays */
}
function quizPanel() {
  const q = S.quiz, r = R[S.robot];
  if (q.ok && q.k) { const p = r.parts[q.k]; return `<section class="stack"><h2>${X(PARTS[q.k].n)}</h2><p>${X(PARTS[q.k].d)}</p><p class="big">${p.s === 'own' ? X(r.maker) : p.s ? esc(p.s) : ('No public name')}</p><p class="mut sm">${sure(p)}</p><p>${X(p.w)}</p></section>`; }
  return `<section class="stack"><h2>${('Test yourself')}</h2><p>${('Labels are hidden. When you find a part, its supplier appears here.')}</p></section>`;
}

/* ---------- pages ---------- */
const band = (h, lead, more = '') => `<div class="band"><div class="in"><h1>${h}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${more}</div></div>`;
const PAGES = { startup, lean, investors, models, suppliers, layers, companies, contracts, terms, map: () => `<div id="bay" class="bm-load"><p>${('Opening the map')}</p></div>` };
/* the map is heavy, so the site loads it only when somebody opens it */
let bayAsked = false;
function bay() {
  const e = $('bay'); if (!e) return;
  if (window.atlasMap) { e.className = ''; bayFit(); atlasMap.mount(e, { lang: S.lang, site: SITE, pic: picOf, track: (n, d) => { if (window.gtag) window.gtag('event', n, { track: 'robotics', ...d }); } }, bayAt()); return; }
  if (!bayAsked) { bayAsked = true; const s = document.createElement('script'); s.src = $('atlas').dataset.map; s.onload = bay; s.onerror = () => { bayAsked = false; s.remove(); const p = $('bay') && $('bay').querySelector('p'); if (p) p.textContent = ('The map did not load. Reload the page.'); }; document.head.append(s); }
}
const bayAt = () => { const h = addr(); return h.startsWith('map-') ? h.slice(4) : ''; };
/* the map takes what is left of the screen under the menu */
const bayFit = () => { const e = $('bay'); if (e) e.style.setProperty('--bmh', Math.max(500, Math.min(900, innerHeight - Math.round(e.getBoundingClientRect().top + scrollY))) + 'px'); };
addEventListener('resize', () => { if (S.tab === 'map') bayFit(); });

const MO = ['helix', 'optimus', 'redwood', 'unifolm', 'lbm', 'sage', 'rfm', 'dyna', 'gen', 'gemini', 'skild', 'groot', 'pi', 'openvla'];
const OPEN = { closed: [0, 'Closed'], partial: [0, 'Partly open'], open: [0, 'Open weights'] };
function models() {
  const own = RUNS.filter(r => r.l.some(l => l[1] === 'own')), other = RUNS.filter(r => !own.includes(r));
  const li = r => `<li><button data-a="who" data-v="${esc(r.who)}">${esc(r.who)}${r.r ? `<small>${esc(R[r.r].name.replace(' + 2F-85', ''))}</small>` : ''}</button></li>`;
  const b = BENCH.find(b => b.id === S.bench);
  return band(('Who runs whose model'), ('Click a company or a model. Nine companies have their own, the other seven shown here run someone else’s.'),
    `<div class="two" style="margin-top:8px"><div><div class="net who" id="net"><svg aria-hidden="true"></svg><ul><li><h3>${('Have their own')}</h3></li>${own.map(li).join('')}<li><h3>${('Use someone else’s')}</h3></li>${other.map(li).join('')}</ul><ul><li><h3>${('Models')}</h3></li>${MO.map(i => `<li><button data-a="model" data-v="${i}">${esc(T(M[i].n) === 'Large Behavior Model' ? 'LBM' : T(M[i].n))}<small>${esc(M[i].maker.replace('Toyota Research Institute', 'TRI'))}</small></button></li>`).join('')}</ul></div>
    <div class="mkey"><span><i></i>${('own')}</span><span><i class="d"></i>${('partnership or API')}</span><span><i class="t"></i>${('test')}</span></div></div><div id="mdetail">${modelDetail()}</div></div>`)
  + `<div class="in"><h2>${('Models compared')}</h2><p class="lead">${('So far only Physical Intelligence itself has compared π1, and that is the first tab. On 27 December 2026 the other five tables had only older versions of π, GR00T and OpenVLA. The rest publish their own numbers or none, so one ranking would be unfair.')}</p>
    <div class="seg" role="group">${BENCH.map(x => `<button data-a="bench" data-v="${x.id}" aria-pressed="${x === b}">${X(x.n)}</button>`).join('')}</div>
    <div class="two"><div>${bars(b)}</div><div class="stack"><h3>${X(b.h || b.n)}</h3><p>${X(b.d)}</p><p><b>${('Careful.')}</b> ${X(b.lim)}</p><p class="mut sm">${b.real ? ('Real robots') : ('Simulation')}. ${('Data:')} ${date(b.date)}. ${src(b.src)}</p><p class="key"><span><i class="dot ext"></i>${('a model from the diagram above')}</span></p></div></div></div>` + demoView() + minds();
}
/* what to check before believing a robot video */
const demoView = () => `<div class="in" id="video"><h2>${('How to read a robot video')}</h2><p class="lead">${('Five questions before you believe it. In a study of 9,341 people in six countries, viewers struggled to tell a robot working on its own from one driven by a person.')} ${src(DEMO.src)}</p><dl class="gd vid">${DEMO.q.map(([n, d]) => `<div><dt>${X(n)}</dt><dd>${X(d)}</dd></div>`).join('')}</dl></div>`;
/* who decides the moves: robots of every sector by the kind of control */
function minds() {
  const all = Object.values(SECTORS).flat(), n = k => all.filter(x => x.brain === k).length, rows = Object.keys(PLACES).map(p => [p, SECTORS[p].filter(x => x.brain === S.br)]).filter(r => r[1].length);
  return `<div class="in minds"><h2>${(`Who decides the moves: ${all.length} robots in 7 sectors`)}</h2><p class="lead">${('Not every robot runs a trained model. Pick who decides to see where such robots work.')}</p>
    <div class="seg" role="group">${Object.keys(BRAIN).map(k => `<button data-a="br" data-v="${k}" aria-pressed="${k === S.br}">${X(BRAIN[k].slice(0, 2))} <small>${n(k)}</small></button>`).join('')}</div><p class="mind">${X(BRAIN[S.br].slice(2))}</p>
    ${tbl([[0, 'Sector', 14], [0, 'Why it is so there', 40], [0, 'Robots', 46]], rows.map(([p, a]) => [`<b>${X(PLACES[p])}</b>`, X(SECTOR_INFO[p].d), `<div class="chips">${a.map(x => `<a href="#robots-${p}-${x.id}">${X(x.n)}</a>`).join('')}</div>`]))}</div>`;
}
function bars(b) {
  const lo = b.min || 0, pc = v => ((v - lo) / (b.max - lo) * 100).toFixed(1) + '%', val = v => b.fmt === 'time' ? [v >= 60 && `${Math.floor(v / 60)} ${('min')}`, (v % 60 || !v) && `${v % 60} ${('s')}`].filter(Boolean).join(' ') : num(v) + (b.unit === '%' ? '%' : '');
  const row = ([n, v, ref, v2]) => {
    const name = ref ? `<a href="#models-${ref}">${esc(n)}</a>` : esc(n);
    const mark = b.pair ? `<s style="left:${pc(v2)};width:${((v - v2) / b.max * 100).toFixed(1)}%"></s><q style="left:${pc(v2)}"></q><q class="h" style="left:${pc(v)}"></q>` : b.min ? `<s style="left:0;width:100%;height:1px"></s><q style="left:${pc(v)}"></q>` : `<u style="width:${pc(v)}"></u>`;
    return `<li class="${ref ? 'ours' : ''}" title="${esc(n)}: ${val(v)}${b.pair ? ' → ' + val(v2) : ''}"><span>${name}</span><i>${mark}</i><span class="val">${b.pair ? `${val(v)} → <b>${val(v2)}</b>` : val(v)}</span></li>`;
  };
  return (b.pair ? `<p class="key"><span><i class="dot" style="background:none"></i>${('familiar scene')}</span><span><i class="dot" style="background:var(--mut)"></i>${('changed scene')}</span></p>` : '')
    + `<ul class="bars"><li class="bh"><span>${('Model')}</span><span>${X(b.ax)}<sup>1</sup></span><span class="val">${X(b.vn)}</span></li>${b.s.map(row).join('')}<li class="bx" aria-hidden="true"><span></span><i>${[lo, (lo + b.max) / 2, b.max].map(v => `<em>${val(v)}</em>`).join('')}</i><span></span></li></ul><p class="foot"><sup>1</sup> <b>${('What this scale is.')}</b> ${X(b.foot)}</p>`;
}
function modelDetail() {
  if (S.who) {
    const r = RUNS.find(r => r.who === S.who), W = { own: [0, 'Own'], partner: [0, 'Partnership or API'], test: [0, 'Testing'] };
    return `<div class="stack"><h2>${esc(r.who)}</h2><ul class="rows">${r.l.map(([m, k]) => `<li><button data-a="model" data-v="${m}"><i class="dot ${k === 'own' ? 'own' : 'ext'}"></i><b>${X(M[m].n)}</b><em>${X(W[k])}</em></button></li>`).join('')}</ul><div class="btns">${r.r ? `<a class="btn" href="#robots-${r.r}">${('Robot')} ${esc(R[r.r].name)}</a>` : ''}${CO.has(r.who) ? `<button class="btn alt" data-a="co" data-v="${esc(r.who)}">${('About the company')}</button>` : ''}</div></div>`;
  }
  if (!S.model) return `<div class="stack"><h2>${('What stands out')}</h2><p style="font-size:19px;line-height:1.4">${('Almost everyone building a humanoid writes its own model. Makers of ordinary arms and factories take a ready one.')}</p>
    ${Object.keys(OPEN).reverse().map(o => `<div><h3 style="margin:20px 0 8px">${X(OPEN[o])}</h3><div class="chips">${MODELS.filter(m => m.open === o).map(m => `<button data-a="model" data-v="${m.id}">${X(m.n)}</button>`).join('')}</div></div>`).join('')}</div>`;
  const m = M[S.model], alt = s => s.includes('|') ? s.split('|')[S.lang === 'uk' ? 0 : 1] : s;
  return `<div class="stack"><h2>${X(m.n)}</h2><p>${esc(m.maker)}${m.ver ? `. ${esc(m.ver)}, ${date(m.date)}` : ''}</p><p><span class="badge ${m.open === 'closed' ? 'own' : 'ext'}">${X(OPEN[m.open])}</span></p>
  <p style="font-size:19px;line-height:1.4">${X(m.uniq)}</p>
  <dl class="def"><dt>${('Kind')}</dt><dd>${X(m.kind)}. <a href="#terms-types">${('Compare kinds')}</a></dd><dt>${('How it works')}</dt><dd>${X(m.how)}</dd><dt>${('What it was trained on')}</dt><dd>${X(m.data)}</dd><dt>${('Weak spot')}</dt><dd>${X(m.lim)}</dd>${m.size ? `<dt>${('Size, parameters')}</dt><dd>${X(m.size)}</dd>` : ''}${m.team.length ? `<dt>${('People')}</dt><dd>${esc(m.team.join(', '))}</dd>` : ''}</dl>
  ${m.claims.length ? `<div class="claims" style="margin-top:20px">${m.claims.map(([v, t]) => `<p><b>${esc(alt(v))}</b>${X(t)}</p>`).join('')}</div><p class="sm mut">${('These are the developer’s own numbers, not independently checked.')}</p>` : ''}
  <p class="sm">${OUTSIDE[m.id] ? X(OUTSIDE[m.id]) : ('No independent results.')} ${src(m.src)}</p></div>`;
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
  const flow = (list, i) => list.map(f => `<li><button data-a="layer" data-v="${f[i]}">${X(LAYERS[f[i]].n)}</button><br>${X(f[2])}</li>`).join('') || `<li class="mut">${('Start of the chain')}</li>`;
  const part = l.part && PARTS[l.part].comp;
  return band(('How the layers hold together'), ('Parts, models and finished robots move from training to launch. Recordings and failures come back, and those are what the robot learns from. Pick a layer to see what it receives and gives.'),
    (t ? `<div class="tour" aria-live="polite"><ol>${TOUR.map((_, i) => `<li class="${i <= S.tour ? 'on' : ''}"></li>`).join('')}</ol><div><h3>${X(t[1])}</h3><p style="margin-top:6px">${X(t[2])}</p></div><div class="btns" style="margin:0"><button class="btn alt" data-a="tour" data-v="${S.tour - 1}">${S.tour ? ('Back') : ('Close')}</button><button class="btn" data-a="tour" data-v="${S.tour + 1 < TOUR.length ? S.tour + 1 : -1}">${S.tour + 1 < TOUR.length ? ('Next') : ('Finish')}</button></div></div>`
      : `<div class="btns" style="margin-top:20px"><button class="btn" data-a="tour" data-v="0">${('Follow one failure through every layer')}</button></div>`)
    + `<div class="net lay" id="net"><svg aria-hidden="true"></svg>${GROUPS.map(g => `<section><h3>${X(g.n)}</h3>${g.l.map(i => `<button data-a="layer" data-v="${i}"><img src="${layPic('l' + i)}" width="200" height="160" alt=""><b>${X(LAYERS[i].n)}</b></button>`).join('')}</section>`).join('')}</div><div class="mkey wide"><span><i></i>${('passes on')}</span><span><i class="d"></i>${('brings back recordings and failures')}</span></div>`)
  + `<div class="in" id="mdetail"><div class="two"><div class="stack"><h2>${X(l.n)}</h2><p style="font-size:19px;line-height:1.4">${X(l.d)}</p>
    <dl class="def"><dt>${('Who buys')}</dt><dd>${X(l.buyer).replace(/^./, c => c.toUpperCase())}</dd><dt>${('Worth knowing')}</dt><dd>${X(TAKES[S.layer].d)} ${TAKES[S.layer].src.map(s => src(s[0])).join(', ')}</dd><dt>${('What to ask')}</dt><dd class="askq">${X(TAKES[S.layer].ask)}</dd></dl>
    <div><h3 style="margin:22px 0 10px">${('Words of this layer')}</h3><div class="chips">${l.t.map(i => `<button data-a="term" data-v="${i}">${X(TERMS[i][0])}</button>`).join('')}</div></div>
    <div class="btns" style="margin-top:22px"><button class="btn" data-a="colayer" data-v="${S.layer}">${('All companies in this layer')}</button>${part ? `<a class="btn alt" href="#parts-${part}">${('See it in 3D')}</a>` : S.layer === 7 ? `<a class="btn alt" href="#models">${('Compare models')}</a><a class="btn alt" href="#terms-types">${('Kinds of models')}</a>` : ''}</div></div>
    <div class="io"><div><h3 style="margin-bottom:10px">${('Receives')}</h3><ul>${flow(inn, 0)}</ul></div><div><h3 style="margin-bottom:10px">${('Gives')}</h3><ul>${flow(out, 1)}</ul></div></div></div>${leaders(S.layer)}${S.layer === 3 ? senses() : ''}</div>`;
}
/* who leads a layer. Startups go by the size of their latest round; for public and bought companies that number says nothing, so they stand apart */
const GROWN = /public|(^|[^-])\bIPO|SPAC|acquired|bought|owned by|part of|family|fund's shares/i, GONE = /^(Reportedly )?(Bought|Acquired|Owned|Part of|Liquidating|A brand)|control since|majority stake \(/;
const topList = a => { const mx = Math.max(...a.map(x => x.usd)); return `<ol class="top" style="--r:${Math.ceil(a.length / 2)}">${a.map((x, i) => `<li><u style="width:${(x.usd / mx * 100).toFixed(1)}%"></u><i>${i + 1}</i>${CO.has(x.n) ? `<button data-a="co" data-v="${esc(x.n)}">${esc(x.n)}</button>` : `<b>${esc(x.n)}</b>`}<em>${cash(x.usd)}</em><span>${x.d}</span><small>${x.r}</small></li>`).join('')}</ol>`; };
/* world models have their own ranking: by all the money raised, since many had one huge round */
const usdT = v => v == null ? ('not stated') : cash(v);
const worldView = () => `<section class="wide" id="world"><h2>${('World models: top 10 startups by money raised')}</h2>
  <p class="lead">${('A world model predicts what happens next, so robots are trained and tested inside it. The figure is all the money a company has raised, rounded, as of December 2026.')} <a href="#terms-types">${('How it differs from a VLA and a WAM')}</a></p>
  ${topList(WORLD.top.map(w => ({ n: w.n, usd: w.usd, d: `${X(w.d)} ${src(w.src)}${w.src2 ? ', ' + src(w.src2, ('another')) : ''}`, r: `${X(w.last[2])}${w.last[0] && w.last[0] !== w.usd ? ' ' + cash(w.last[0]) : ''}, ${date(w.last[1])}` })))}
  <p class="sm mut">${('World Labs raised $1.23B and would be first, but it has belonged to AMD since November 2026. Not every Chinese startup is here: we checked only the largest.')} ${src('https://ir.amd.com/news-events/press-releases/detail/1306/amd-completes-acquisition-of-world-labs')}</p>
  <h3>${('Also working on world models')}</h3><p class="mut">${('Wayve, Rhoda AI and 1X build a world model for their own cars and robots, so they are not in the top 10.')}</p>
  ${tbl([[0, 'Company', 24], [0, 'What it does'], [0, 'Raised in total', 18]], [...WORLD.more, ...WORLD.own].sort((a, b) => (b.usd || 0) - (a.usd || 0)).map(w => [`<b class="cob">${coChip(w.n)}</b>`, `${X(w.d)} ${src(w.src)}`, usdT(w.usd)]), 'wt')}
  <h3>${('Large companies that build their own')}</h3>
  <dl class="gd three">${WORLD.big.map(w => `<div><dt>${esc(w[0])}</dt><dd>${esc(w[1])}. ${X(w[2])}${w[3] ? ('. Free to download') : ''}. ${src(w[4])}</dd></div>`).join('')}</dl>
  <h3>${('Close in name, but something else')}</h3><dl class="gd">${WORLD.near.map(m => `<div><dt>${esc(m[0])}</dt><dd>${X(m[1])} ${src(m[2])}</dd></div>`).join('')}</dl></section>`;
const WNAMES = new Set([...WORLD.top, ...WORLD.more].map(w => w.n));
function leaders(l) {
  const a = COMPANIES.filter(c => c[2] === l && !WNAMES.has(c[0])).map(c => ({ n: c[0], w: c[3], q: (CODATA[c[0]] || {}).round }));
  const st = a.filter(x => x.q && x.q.usd && !GROWN.test(x.q.n[1]) && !GONE.test(((CODATA[x.n] || {}).note || ['', ''])[1])).sort((p, q) => q.q.usd - p.q.usd).slice(0, 10), names = st.map(x => x.n), rest = [...new Set([...LAYERS[l].key, ...a.map(x => x.n)])].filter(n => !names.includes(n));
  return `<section class="wide"><h2>${(`Top ${st.length} startups by latest round`)}</h2><p class="lead">${('This is the size of the latest round, not all the money a company has raised. Public and acquired companies are listed separately.')}</p>
    ${topList(st.map(x => ({ n: x.n, usd: x.q.usd, d: X(x.w), r: [X(x.q.n), date(x.q.date)].filter(Boolean).join(', ') })))}
    ${rest.length ? `<h3>${('Also in this layer')}</h3><div class="chips">${rest.map(coChip).join('')}</div>` : ''}${l === 6 ? `<p style="margin-top:18px"><a href="#layers-7-world">${('World models: the top 10 and everyone else')}</a></p>` : ''}${l === 4 ? `<p style="margin-top:18px"><a href="#companies-rotary">${('Who makes actuators, motors and gears')}</a></p>` : ''}</section>${l === 7 ? worldView() : ''}`;
}

/* kinds of models: one robot as three floors, then the comparison */
const kindsView = () => `<section class="wide kinds" id="types"><h2>${('Kinds of robot models')}</h2><p class="lead">${('One robot often runs several models at once. Example: Helix in the Figure humanoid, the first version and Helix 02.')} ${src(FLOORS_SRC[1], 'Helix')}, ${src(FLOORS_SRC[0], 'Helix 02')}</p>
  <ol class="floors">${FLOORS.map(f => `<li><b>${X(f.n)}</b><p>${X(f.d)}</p><span><b>${X(f.k)}</b><br>${X(f.e)}</span></li>`).join('')}</ol>
  <h3>${('How they differ')}</h3>
  ${tbl([[0, 'Kind', 17], [0, 'Takes in', 16], [0, 'Gives out', 16], [0, 'What makes it different', 31], [0, 'Examples']], KINDS.map(k => [`<b class="cob">${X(k.n)}</b>${k.full.toLowerCase() === T(k.n).toLowerCase() ? '' : `<p class="mut sm">${esc(k.full)}</p>`}<p><span class="badge ${k.role === 'act' ? 'own' : ''}">${X(ROLES[k.role])}</span></p>`, X(k.in), X(k.out), `${X(k.d)} ${src(k.src)}`, k.who.map(w => w[1] ? `<a href="#models-${w[1]}">${esc(w[0])}</a>` : esc(w[0])).join('<br>') + (k.id === 'wm' ? `<p class="sm"><a href="#layers-7-world">${('Who makes them: top 10')}</a></p>` : '')]), 'kd')}
  <h3>${('What people mix up')}</h3><dl class="gd">${MIXED.map(m => `<div><dt>${X(m[0])}</dt><dd>${X(m[1])} ${src(m[2])}</dd></div>`).join('')}</dl></section>`;
function terms() {
  return band(('Glossary'), ('Short and without formulas. To test yourself, hide the explanations and open them one at a time.'),
    `<div class="find"><input id="tq" type="search" value="${esc(S.tq)}" placeholder="${('Find a word')}" aria-label="${('Find a word')}"><button class="btn" data-a="hide">${S.hide ? ('Show explanations') : ('Hide explanations')}</button></div><p class="jump">${('On this page:')} <button data-a="jump" data-v="types">${('kinds of models')}</button> <button data-a="jump" data-v="words">${('all words by layer')}</button></p>`)
  + `<div class="in" id="tlist">${termList()}</div>`;
}
function termList() {
  const q = S.tq.trim().toLowerCase(), by = {};
  for (const [id, t] of Object.entries(TERMS)) if (!q || (t[0].join(' ') + t[1].join(' ')).toLowerCase().includes(q)) (by[t[2]] ||= []).push([id, t]);
  const ls = Object.keys(by); if (!ls.length) return `<p class="mut">${('This word is not here.')}</p>`;
  return `${q || S.hide ? '' : kindsView()}<div id="words" class="terms ${S.hide ? 'hide' : ''}">${ls.map(l => `<section><h2>${LAYERS[l] ? X(LAYERS[l].n) : ('Money and deals')}</h2><dl>${by[l].map(([id, t]) => `<div id="t-${id}" class="${S.open.includes(id) ? 'open' : ''} ${S.term === id ? 'hit' : ''}"><dt>${S.hide ? `<button data-a="open" data-v="${id}" aria-expanded="${S.open.includes(id)}">${X(t[0])}</button>` : X(t[0])}</dt><dd>${X(t[1])}${t[3] ? ` <a href="#parts-${t[3]}">${('Show in 3D')}</a>` : id === 'wm' ? ` <a href="#layers-7-world">${('Who makes them')}</a>` : ''}</dd></div>`).join('')}</dl></section>`).join('')}</div>`;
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
    document.documentElement.lang = S.lang; document.title = ('Robotics atlas'); $('brand').textContent = document.title;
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
const SHORT = { plant: [0, 'Industrial'], startup: [0, 'Team budget'] };
function drawShelf(mine) {
  const e = $('subs'), nm = id => TABS.find(t => t[0] === id).slice(1);
  /* address, picture, name, chosen, a line below, starts a new group */
  const env = is3D(), a = env ? [...Object.keys(PLACES).map(p => ['robots-' + p, 'n-' + p, SHORT[p] || PLACES[p], S.tab === 'robots' && S.sec === p]), ...['hands', 'parts'].map(k => [k, 'n-' + k, nm(k), S.tab === k])]
    : S.tab === 'startup' && S.sl ? [['startup', 'n-all', [0, 'All layers']], ...GROUPS.flatMap(g => g.l).map((i, k) => [`startup-${i}${S.sv === 'map' ? '' : '-' + S.sv}`, 'l' + i, LAYERS[i].n, S.sl === i, '', !k])]
    : mine ? mine[1].map(k => [k, k === 'startup' ? 'n-budget' : 'n-' + k, SHORT[k] || nm(k), S.tab === k, CNT[k]()]) : [];
  $('shelf').hidden = !a.length; $('shelf').className = 'shelf rail' + (env ? ' env' : '') + (a.length < 6 ? ' few' : a.length > 9 ? ' many' : '');
  e.setAttribute('aria-label', S.tab === 'startup' && S.sl ? ('Layers') : mine ? T(mine[0]) : '');
  const card = ([h, p, n, on, more, sep]) => `<a href="#${h}"${sep ? ' class="sep"' : ''}${on ? ' aria-current="page"' : ''}><i><img src="${layPic(p)}" width="200" height="150" alt=""></i><span>${X(n)}${more ? `<small>${more}</small>` : ''}</span></a>`;
  fill(e, env ? [[('Environments'), a.slice(0, -2)], [('Up close'), a.slice(-2)]].map(([t, b]) => `<div class="eg" role="group" aria-label="${t}"><h2>${t}</h2><div>${b.map(card).join('')}</div></div>`).join('') : a.map(card).join(''));
  rails();
}
/* the types of factories stand in plain view between the environments and the scene, and stay there when a robot is open */
function drawKinds(on, lite) {
  const e = $('kinds'); e.hidden = !on; e.className = 'ftypes' + (on && lite ? ' lite' : ''); if (!on) return;
  fill(e, `<h2>${('Type of factory')}</h2><div>${Object.entries(FACTORIES).map(([k, f]) => `<a href="#robots-factory-${k}"${k === S.ft ? ' aria-current="true"' : ''}>${X(f.n)} <small>${rowOf(k).length + mainsOf(k).length}</small></a>`).join('')}</div>${lite ? '' : `<p>${X(FACTORIES[S.ft].d)}${FACTORIES[S.ft].src ? ' ' + src(FACTORIES[S.ft].src) : ''}</p>`}`);
}
/* rows that did not change are left alone: pictures do not blink and a row keeps its place */
const fill = (e, h) => { if (e.was !== h) { e.was = h; e.innerHTML = h; } };
const CNT = {
  companies: () => { const n = coTotal(); return `${n} ${('companies')}`; }, map: () => ('In the Bay Area'), suppliers: () => ('Who buys what'),
  startup: () => ('13 layers, 6 to 18 months'), lean: () => (`A first test from $${num(setSum(LEANSETS[0]), 0)}`),
  contracts: () => `${ALLDEP.length} ${('entries')}`, investors: () => `${INVESTORS.length} ${('investors')}`,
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
const where = () => { const t = TABS.find(t => t[0] === S.tab), p = selNow() && is3D() && cur()[0] !== 's' ? S.tab === 'parts' ? C[S.comp].sub[S.sub] : S.tab === 'hands' ? HPART[S.hp].n : PARTS[S.part].n : null; return [S.tab === 'companies' ? ('Companies') : (t[2]), S.tab === 'robots' ? S.view === 'r' ? R[S.robot].name : S.view === 't' ? T(xrob().n) : T(PLACES[S.sec]) + (S.sec === 'factory' ? ', ' + T(FACTORIES[S.ft].n) : '') : S.tab === 'hands' ? T(H[S.hand].name) : S.tab === 'parts' ? T(C[S.comp].n) : S.tab === 'companies' && S.cp ? T((S.cp === 'tdk' ? 'TDK' : MARKET[S.cp].n)) : S.tab === 'models' && S.model ? T(M[S.model].n) : S.tab === 'layers' ? T(LAYERS[S.layer].n) : S.tab === 'startup' && S.sl ? T(LAYERS[S.sl].n) : '', p ? T(p) : ''].filter(Boolean).join(', '); };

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
/* ---------- Dexterous hands: stage panel, picker and the page below ---------- */
const H = Object.fromEntries(HANDS.map(h => [h.id, h]));
const HKIND = { sold: [0, 'You can buy'], open: [0, 'Open designs'], inhouse: [0, 'Made for their own robots'] };
const HPART = {
  touch: { n: [0, 'Touch pads'], d: [0, 'They tell where the finger met the object, how hard it presses and whether the object slips. Without them the robot holds blindly and usually squeezes too hard.'] },
  links: { n: [0, 'Finger links'], d: [0, 'The rigid pieces of a finger. The thinner they are, the easier it is to reach into tight places, and the less room is left for motors and wires.'] },
  joints: { n: [0, 'Joints'], d: [0, 'Each joint that is driven on its own is one active degree of freedom. The rest follow their neighbour.'] },
  trans: { n: [0, 'Transmission'], d: ['', ''] },
  motors: { n: [0, 'Motors'], d: ['', ''] },
  palm: { n: [0, 'Palm'], d: [0, 'The board, wires and finger mounts meet here. The palm’s shape decides whether the thumb reaches the little finger.'] },
  wrist: { n: [0, 'Wrist'], d: [0, 'Joins the hand to the robot arm. Before buying, check the flange, power and protocol: integration gets stuck on these most often.'] },
};
const GRASP = {
  open: [[0, 'Open'], [0, 'The hand at rest. Look where the motors sit and how many fingers can move.']],
  power: [[0, 'Power'], [0, 'The whole palm wraps the object: a bottle, a tool handle. Needs force, precision hardly matters.']],
  pinch: [[0, 'Pinch'], [0, 'Two fingertips: a coin, a small screw, the edge of a bag. Touch decides here, since a one-millimetre error drops the object.']],
  tripod: [[0, 'Tripod'], [0, 'How a pen or a screwdriver is held. The object can be tilted by the fingers alone, without moving the wrist.']],
  key: [[0, 'Key'], [0, 'The thumb presses the item against the side of the index finger. To turn a key you must hold it firmly and keep it from rotating.']],
  hook: [[0, 'Hook'], [0, 'Fingers carry the weight and the thumb rests: a bag, a bucket. It matters whether the hand holds without current, or the motors overheat.']],
};
const handKeys = id => { const b = build('h', id); return Object.keys(HPART).filter(k => b.anchor[k]); };
const graspBar = () => `<div class="grasps" data-keep="gr" role="group" aria-label="${('Grasp')}">${Object.entries(GRASP).map(([k, g]) => `<button data-a="grasp" data-v="${k}" aria-pressed="${S.grasp === k}">${X(g[0])}</button>`).join('')}</div>`;
const graspNote = () => `<h2>${X(GRASP[S.grasp][0])}</h2><p>${X(GRASP[S.grasp][1])}</p>`;
const usdOr = h => h.price ? '$' + num(h.price, 0) : h.kind === 'sold' ? ('On request') : h.kind === 'open' ? ('Build it yourself') : ('Not for sale');
function handPicker(bt) {
  return Object.entries(HKIND).map(([k, n]) => { const a = HANDS.filter(h => h.kind === k); return a.length ? `<section style="flex-grow:${a.length}"><h2>${X(n)}</h2><div>${a.map(h => bt('h', h.id, esc(HANDS.filter(o => o.maker === h.maker).length > 1 ? h.name.replace(' Dexterous', '').replace('Shadow DEX', 'DEX') : h.maker), h.id === S.hand, 'hand')).join('')}</div></section>` : ''; }).join('');
}
const dval = h => DRIVES.find(d => d.k === h.drive);
function handPanel() {
  const h = H[S.hand], d = dval(h);
  if (S.hp) {
    const k = S.hp, t = k === 'trans' ? d && d.how : k === 'motors' ? !h.motors ? [0, 'The company does not say where the motors sit, a typical layout is shown.'] : (h.motors === 'forearm' ? [0, 'They sit in the forearm. Fingers stay light and thin, but the hand is longer and harder to mount on an ordinary arm.'] : [0, 'They sit in the hand itself. It bolts onto any arm easily, but the motors take space, get hot and add weight.']) : HPART[k].d;
    return `<button class="back" data-a="part" data-v="">← ${X(h.name)}</button><section class="stack"><h2>${X(k === 'trans' && d ? d.n : HPART[k].n)}</h2><p>${X(t)}</p>${k === 'trans' && d ? `<p><b>${('Upside.')}</b> ${X(d.plus)}</p><p><b>${('Downside.')}</b> ${X(d.minus)}</p>` : ''}${k === 'touch' && h.touchNote ? `<p>${X(h.touchNote)}</p>` : ''}</section>
    <section><h2>${('Compare with')}</h2><ul class="rows">${HANDS.filter(o => o !== h && (k === 'trans' ? o.drive === h.drive : k === 'touch' ? o.fig.touch : k === 'motors' ? o.motors === h.motors : false)).slice(0, 6).map(o => `<li><a class="r" href="#hands-${o.id}"><i class="dot ext"></i><b>${X(o.name)}</b><em>${esc(o.maker)}</em></a></li>`).join('') || `<li class="mut" style="padding:10px 4px">${('Pick another hand below.')}</li>`}</ul></section>`;
  }
  const f = [[('Driven joints'), h.active], [('Total joints'), h.dof], [('Fingers'), h.fingers], [('Fingertip force'), h.tipN && num(h.tipN) + ' N'], [('Holds'), h.loadKg && num(h.loadKg) + (' kg')], [('Weighs'), h.massG && num(h.massG / 1000, 2) + (' kg')]].filter(x => x[1]);
  return `<section class="stack">${who1(X(h.name), `${esc(h.maker)}, ${esc(h.hq.split(' / ')[0])}`)}<p class="big">${usdOr(h)}</p>${h.priceNote ? `<p class="mut">${X(h.priceNote)}</p>` : ''}<p>${X(h.edge)}</p></section>
  <section class="stack" id="gnote" aria-live="polite">${graspNote()}</section>
  <section><h2>${('In numbers')}</h2><dl class="facts">${f.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
  <section><dl class="def">${d ? `<dt>${('How it moves the fingers')}</dt><dd>${X(d.n)}. ${X(d.short || d.how)}</dd>` : ''}${h.touchNote ? `<dt>${('What it feels')}</dt><dd>${X(h.touchNote)}</dd>` : ''}${h.life ? `<dt>${('Lifetime')}</dt><dd>${X(h.life)}</dd>` : ''}${h.used ? `<dt>${('Who uses it')}</dt><dd>${X(h.used)}</dd>` : ''}</dl><p class="sm" style="margin-top:12px;display:flex;gap:18px">${h.kind === 'inhouse' ? '' : src(h.buy, ('Where to buy'))}${src(h.src)}</p></section>
  <div class="btns" style="margin:0"><button class="btn" data-a="down">${('Compare all hands')}</button><a class="btn alt" href="#startup-4">${('Startup budget for this layer')}</a></div>
  <p class="mut sm">${('The figure is built from the maker’s numbers: finger count, transmission, motor position and sensors. The looks are generic, and whatever the maker does not publish is shown in a typical form.')}</p>`;
}
/* ---------- The page under the hand: compare, build, skills, teaching, open problems ---------- */
const HV = [['all', 0, 'Compare'], ['how', 0, 'How they are built'], ['can', 0, 'What they can do'], ['teach', 0, 'How they are taught'], ['gap', 0, 'What is unsolved']];
const CW = () => Math.max(300, Math.min(780, document.documentElement.clientWidth - (desk() ? 48 : 32)));   /* charts are drawn at real size, so labels never shrink */
function handsPage() {
  const V = { all: hAll, how: hHow, can: hCan, teach: hTeach, gap: hGap }[S.hv];
  return `<div class="band"><div class="in" style="padding-bottom:0"><h2 class="h1">${('Dexterity: where robots still trail people')}</h2><p class="lead">${('Robots already pick up boxes every day. Tying shoelaces or turning a screwdriver in the fingers has only worked in labs so far. Three things make the difference: how the hand is built, what it feels and what it was trained on.')}</p>
  <div class="svs" data-keep="hvs" role="group">${HV.map(v => `<button data-a="hv" data-v="${v[0]}" aria-pressed="${S.hv === v[0]}">${(v[2])}</button>`).join('')}</div></div></div><div class="in">${V()}</div>`;
}
const whos = a => a ? `<div class="chips tight">${a.map(coChip).join('')}</div>` : '';

/* price against joints that move on their own; the vertical scale grows by multiples, since the cheapest and dearest differ hundreds of times */
function hChart() {
  const W = CW(), Hh = W < 560 ? 420 : 400, l = 58, r = 14, t = 14, b = 46, a = HANDS.filter(h => h.price && h.active), y0 = Math.log(75), y1 = Math.log(72000);
  const x = v => l + (W - l - r) * (v - 3) / (24 - 3), y = v => t + (Hh - t - b) * (1 - (Math.log(v) - y0) / (y1 - y0));
  let g = [100, 300, 1000, 3000, 10000, 30000].map(v => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">$${v < 1000 ? v : num(v / 1000, 0) + ('k')}</text>`).join('') + [4, 8, 12, 16, 20].map(v => `<text x="${x(v)}" y="${Hh - 24}" text-anchor="middle">${v}</text>`).join('') + `<text x="${(l + W - r) / 2}" y="${Hh - 4}" text-anchor="middle">${('Movements it can make separately')}</text>`;
  const put = [], small = W < 560;
  const pts = [...a].sort((p, q) => q.price - p.price).map(h => {
    const cx = x(h.active), cy = y(h.price), n = small ? h.name.replace(/ (Hand|Dexterous Hand).*$/, '').replace(/Linker O6|Linker/, 'Linker') : h.name, w = n.length * 7.4;
    const spots = [[cx + 11, cy + 5, 'start'], [cx - 11, cy + 5, 'end'], [cx, cy - 12, 'middle'], [cx, cy + 22, 'middle'], [cx + 9, cy + 19, 'start'], [cx + 9, cy - 9, 'start'], [cx - 9, cy + 19, 'end'], [cx - 9, cy - 9, 'end']].map(([px, py, an]) => ({ px, py, an, l: an === 'start' ? px : an === 'end' ? px - w : px - w / 2 }));
    const hit = s => (s.l < l || s.l + w > W ? 9 : 0) + put.filter(o => s.l < o.l + o.w && s.l + w > o.l && Math.abs(s.py - o.py) < 15).length + a.filter(o => o !== h && x(o.active) > s.l - 8 && x(o.active) < s.l + w + 8 && Math.abs(y(o.price) - s.py + 5) < 12).length;
    const s = spots.reduce((p, q) => hit(q) < hit(p) ? q : p); put.push({ l: s.l, w, py: s.py });
    return `<a href="#hands-${h.id}" class="pt ${h.id === S.hand ? 'on' : ''}" data-tip="${esc(`${h.name}, ${h.maker}|$${num(h.price, 0)}|${('Separate movements')}: ${h.active}`)}"><circle class="hit" cx="${cx}" cy="${cy}" r="16"/><circle cx="${cx}" cy="${cy}" r="${h.fig.touch ? 6.5 : 5.5}" class="${h.fig.touch ? '' : 'no'}"/><text x="${s.px}" y="${s.py}" text-anchor="${s.an}">${esc(n)}</text></a>`;
  }).join('');
  return `<div class="mchart"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${('Price and number of movements')}">${g}${pts}</svg><div class="tip" hidden></div></div>`;
}
function hAll() {
  const a = HANDS.filter(h => h.price), cheap = a.reduce((p, q) => q.price < p.price ? q : p), full = a.filter(h => h.active >= 20).sort((p, q) => p.price - q.price)[0], mxp = Math.max(...a.map(h => h.price));
  const row = h => `<tr class="${h.id === S.hand ? 'on' : ''}"><th><a href="#hands-${h.id}">${esc(h.name)}</a><span>${esc(h.maker)}</span></th><td>${h.price ? `<i class="meter" style="--w:${(h.price / mxp * 100).toFixed(1)}%"></i>` : ''}<b>${usdOr(h)}</b></td><td>${h.active ?? '?'}${h.dof && h.dof !== h.active ? ` <span class="mut">${('of')} ${h.dof}</span>` : ''}</td><td>${h.fingers ?? '?'}</td><td>${h.massG ? num(h.massG / 1000, 2) + (' kg') : ''}</td><td>${h.fig.touch ? ('yes') : ('no')}</td><td>${dval(h) ? X(dval(h).n) : '?'}</td></tr>`;
  return `<h2>${(`A hand with ${full.active} movements now costs $${num(full.price, 0)}`)}</h2><p class="lead">${(`That is the ${full.name}. The cheapest here, the ${cheap.name}, is a $${num(cheap.price, 0)} kit you assemble yourself. You pay less for the number of movements than for sensors, lifetime and support.`)}</p>
  <p class="key" style="margin:16px 0 4px"><span><i class="dot ext"></i>${('has touch sensors')}</span><span><i class="dot"></i>${('no touch sensors')}</span></p>${hChart()}<p class="mut sm">${('Each price line is about three times the one below it.')}</p>
  <h2 style="margin-top:36px">${(`All ${HANDS.length} hands`)}</h2><div class="scroll" data-keep="ht" tabindex="0"><table class="ov"><thead><tr><th>${('Hand')}</th><th>${('Price for one')}</th><th>${('Separate movements')}</th><th>${('Fingers')}</th><th>${('Weight')}</th><th>${('Touch')}</th><th>${('Drive')}</th></tr></thead><tbody>${[...HANDS].sort((p, q) => (p.price || (p.kind === 'inhouse' ? 1e8 : 1e7)) - (q.price || (q.kind === 'inhouse' ? 1e8 : 1e7))).map(row).join('')}</tbody></table></div>
  <p class="mut sm" style="margin-top:12px">${('Prices differ up to threefold between sellers. A question mark means the maker does not publish the number. “Touch” refers to the version priced here.')}</p>`;
}
const pair = (p, m) => `<p><b>${('Good.')}</b> ${X(p)}</p><p><b>${('Bad.')}</b> ${X(m)}</p>`;
function hHow() {
  return `<h2>${('Four ways to move the fingers')}</h2><p class="lead">${('The drive decides weight, toughness and whether the hand can roll an object in its fingers. Click an example to see it in 3D.')}</p>
  <div class="grid4">${DRIVES.map(d => { const ex = HANDS.filter(h => h.drive === d.k); return `<article class="stack"><h3>${X(d.n)}</h3><p>${X(d.how)}</p>${pair(d.plus, d.minus)}<div class="chips tight">${ex.slice(0, 4).map(h => `<a href="#hands-${h.id}">${esc(h.name.replace(/ (Dexterous )?Hand.*$/i, ''))}</a>`).join('')}</div></article>`; }).join('')}</div>
  <h2 style="margin-top:44px">${('Five ways to feel touch')}</h2>${tbl([[0, 'Method', 18], [0, 'Sensor price', 12], [0, 'How it works', 24], [0, 'Strong and weak sides', 28], [0, 'Who makes it']], TOUCH.map(x => [`<h3>${X(x.n)}</h3>`, `<p class="big">${x.price ? '$' + num(x.price, 2) : ('No price')}</p><p class="sm">${src(x.src)}</p>`, X(x.how), pair(x.good, x.bad), whos(x.who)]))}`;
}
const HST = { 3: [0, 'Daily work'], 2: [0, 'Pilot'], 1: [0, 'Lab only'] };
function hCan() {
  return `<h2>${('Six tasks from easy to hardest')}</h2><ol class="ladder">${LEVELS.map((x, i) => `<li style="--i:${i}"><div><h3>${X(x.n)}</h3><span class="badge ${x.st === 3 ? 'own' : x.st === 2 ? 'ext' : ''}">${X(HST[x.st])}</span></div><p>${X(x.why)}</p><p>${X(x.state)} ${src(x.src)}</p></li>`).join('')}</ol>
  <h2 style="margin-top:44px">${('How dexterity is measured')}</h2><p class="lead">${('There is no single ranking. When a company says “99% success”, ask in which test, on which objects and who counted.')}</p>${tbl([[0, 'Test', 24], [0, 'What it measures', 36], [0, 'Example result']], MEASURE.map(x => [`<h3>${X(x.n)}</h3>`, X(x.what), `${X(x.example)} ${src(x.src)}`]))}`;
}
function hTeach() {
  return `<h2>${('Seven ways to show a hand what to do')}</h2><p class="lead">${('Companies are moving away from the expensive way, a person driving the robot, toward cheaper ones: gloves, video and simulation.')}</p>${tbl([[0, 'Method', 20], [0, 'How it is done', 30], [0, 'What it costs', 28], [0, 'Who does it']], TEACH.map(x => [`<h3>${X(x.n)}</h3>`, X(x.how), `${X(x.cost)} ${src(x.src)}`, whos(x.who)]))}
  <h2 style="margin-top:44px">${('Models that drive the fingers')}</h2>${tbl([[0, 'Model', 24], [0, 'Whose', 20], [0, 'What it can do']], HMODELS.map(x => [`<h3>${X(x.n)}</h3>`, X(x.maker), `${X(x.what)} ${src(x.src)}`]))}`;
}
function hGap() {
  return `<h2>${('Six problems nobody has closed yet')}</h2><p class="lead">${('Each of them could be a startup. What it costs to begin, where to get parts and who to sell to is worked out separately.')}</p><div class="btns"><a class="btn" href="#startup-4">${('A startup in actuators and hands')}</a><a class="btn alt" href="#startup-3">${('A startup in sensors')}</a></div>
  ${tbl([[0, 'Problem', 26], [0, 'Why it is still unsolved', 42], [0, 'Who works on it']], PROBLEMS.map(x => [`<h3>${X(x.n)}</h3>`, `${X(x.why)} ${src(x.src)}`, whos(x.who)]))}`;
}
/* ---------- Startup: what it takes to build a company in each layer ---------- */
const SV = [['map', 0, 'Map'], ['money', 0, 'Budget'], ['buy', 0, 'Where to buy'], ['sell', 0, 'Who to sell to'], ['fund', 0, 'Investors'], ['rivals', 0, 'Who is there']];
const CATS = { ...Object.fromEntries(CATALOG.map(i => [i.id, i])), ...REF }, LN = i => X(LAYERS[i].n), usd = v => '$' + num(v, 0);
const big = v => v >= 9.95e5 ? '$' + num(v / 1e6, v >= 9.95e6 ? 1 : 2) + ('M') : v >= 1e4 ? '$' + num(v / 1e3, 0) + ('k') : usd(v);
const li = q => `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(q)}`;

/* ---------- money ---------- */
/* a row: k P pay | O running | C equipment | D deposit, n name, a first month, b last month (0 = to the end), q quantity, r price, c catalogue id */
/* who can work outside the US: code anywhere, hands only next to the lab, the rest stays with customers and investors */
const roleOf = (l, en) => /Founders|CEO|co-founders|Enterprise sales|Field engineer/.test(en) || (l === 13 && /Integration/.test(en)) ? 'stay' : /Electronics/.test(en) ? 'board' : /Mechanical|Mechatronics|echnician|Operators|lead|artist/.test(en) ? 'hands' : 'code';
const isLab = en => /Workshop rent|Space, sq ft|Property costs|Utilities and|deposit|Coworking/i.test(en), heads = o => o.q >= 100 ? o.q / 160 : o.q;
function rows(l, place = S.place) {
  const ed = S.own[l] || {}, out = place === 'out', lab = out && !OUT.keep.includes(l), fix = o => Object.assign(o, ed[o.i]);
  const a = BUDGET[l].rows.map((r, i) => { const en = r[1][1], o = fix({ k: r[0], n: r[1], a: r[2], b: r[3], q: r[4], r: r[5], c: r[6], i }); if (o.k === 'P') o.role = roleOf(l, en); else if (isLab(en)) o.lab = en; return o; });
  if (!out) return a;
  const stay = a.filter(o => o.role === 'stay' && !/Field/.test(o.n[1])).reduce((s, o) => s + heads(o), 0), sq = a.find(o => /sq ft/.test(o.lab)), add = [];
  for (const o of a) {
    if (o.role && o.role !== 'stay') { o.out = 1; o.r = +(o.r * OUT.pay[o.role]).toFixed(o.q >= 100 ? 2 : 0); o.c = { code: 'oCode', board: 'oBoard', hands: 'oHands' }[o.role]; }
    else if (/Coworking/.test(o.lab)) { const n = Math.max(0, o.q - stay); o.q = o.q - n; add.push(fix({ k: 'O', n: [0, 'Coworking desks abroad'], a: 1, b: 0, q: n, r: OUT.desk, c: 'oDesk', i: 'desk', lab: 'x', out: 1 })); }
    else if (o.lab && lab) { o.out = 1; if (/sq ft/.test(o.lab)) { o.r = OUT.lab; o.c = 'oLab'; } else o.r = /deposit/i.test(o.lab) ? Math.ceil(sq.q * OUT.lab * 3 / 100) * 100 : Math.round(o.r * OUT.util); }
  }
  const P = a.filter(o => o.out && o.k === 'P'), qm = Array.from({ length: 18 }, (_, i) => P.reduce((s, o) => s + (i + 1 >= o.a && (!o.b || i < o.b) ? heads(o) : 0), 0)), sh = OUT.ship[l], bs = OUT.base[l];
  if (lab && sq) add.push(fix({ k: 'O', n: [0, 'Coworking desks in the US'], a: 1, b: 0, q: stay, r: OUT.deskUS, i: 'desk', lab: 'x' }));
  if (bs) add.push(fix({ k: 'O', n: [0, 'Pilot assembly space in the US, sq ft'], a: bs[0], b: 0, q: bs[1], r: OUT.labUS, c: 'rent', i: 'base', lab: 'x' }));
  add.push({ k: 'O', n: [0, 'Hiring service abroad, people'], a: Math.max(1, qm.findIndex(Boolean) + 1), b: 0, q: Math.max(...qm.slice(0, S.hz)), qm, r: OUT.hire, c: 'oHire', i: 'hire', x: 1 });
  add.push(fix({ k: 'O', n: [0, 'Trips between the teams'], a: 1, b: 0, q: 1, r: lab && sq ? 2500 : 1500, i: 'trip', x: 1 }));
  if (sh) add.push(fix({ k: 'O', n: [0, 'Freight for prototypes to the US'], a: sh[0], b: sh[0], q: 1, r: sh[1], i: 'ship', x: 1 }));
  add.push(fix({ k: 'O', n: [0, 'Lawyers: contracts and IP abroad'], a: 1, b: 1, q: 1, r: OUT.law, i: 'law', x: 1 }));
  return [...a, ...add];
}
function money(l, place = S.place) {
  const hz = S.hz, m = Array.from({ length: hz }, () => ({ P: 0, O: 0, C: 0, D: 0 })), rs = rows(l, place);
  for (const r of rs) { const e = Math.min(hz, r.b || hz); r.sum = 0; for (let i = r.a - 1; i < e; i++) { const v = (r.qm ? r.qm[i] : r.q) * r.r * (r.k === 'P' ? 1.22 : 1); m[i][r.k] += v; r.sum += v; } }
  const t = k => m.reduce((a, x) => a + x[k], 0), P = t('P'), O = t('O'), C = t('C'), D = t('D'), res = (P + O + C) * .15; let cum = 0;
  for (const x of m) { x.t = x.P + x.O + x.C + x.D; x.cum = cum += x.t; }
  return { m, rs, P, O, C, D, res, all: cum, need: cum + res, burn: (P + O) / hz };
}
/* the same budget twice, line by line: everything in the US and with R&D outside */
const pct = v => `${v < 0 ? '−' : '+'}${Math.abs(Math.round(v * 100))}%`, less = l => { const u = money(l, 'us').need, o = money(l, 'out').need; return { u, o, d: u - o, p: (o - u) / u }; };
const names = a => { const m = new Map(); for (const o of a) { const k = X(o.n).replace(/, (hours)$/, ''); m.set(k, (m.get(k) || 0) + heads(o)); } return [...m].map(([n, q]) => n + (Math.round(q) > 1 ? ` (${Math.round(q)})` : '')).join(', '); };
function cmpView(l) {
  const u = money(l, 'us'), o = money(l, 'out'), add = (d, f) => d.rs.filter(f).reduce((s, r) => s + r.sum, 0), act = r => r.k === 'P' && r.a <= S.hz, mv = o.rs.filter(r => r.out && act(r)), st = o.rs.filter(r => !r.out && act(r)), keep = OUT.keep.includes(l), sq = o.rs.find(r => /sq ft/.test(r.lab)), ds = o.rs.find(r => r.i === 'desk'), w = less(l);
  const mvU = add(u, r => r.role && r.role !== 'stay'), mvO = add(o, r => r.out && r.k === 'P'), stU = add(u, r => r.role === 'stay'), lbU = add(u, r => r.lab), lbO = add(o, r => r.lab), xO = add(o, r => r.x);
  const row = (n, why, a, b, c = '') => `<tr${c ? ` class="${c}"` : ''}><th>${n}${why ? `<small>${why}</small>` : ''}</th><td>${a ? big(a) : '0'}</td><td>${big(b)}</td></tr>`;
  const labWhy = keep ? ('Stays in the US: the robots work at customers here.') : sq ? (`${num(sq.q, 0)} sq ft abroad and ${ds.q} coworking desks in the US.`) + (OUT.base[l] ? (' From month 7 there is also space in the US to assemble the pilot vehicles.') : '') : (`${ds.q} coworking desks abroad, the rest in the US.`);
  const lost = [
    [('SBIR and STTR grants'), ('All the research they pay for has to be done in the US.'), 'https://seedfund.nsf.gov/solicitation-eligibility/', 'NSF'],
    [('Taxes'), ('R&D done in the US can be deducted at once, R&D done abroad over 15 years.'), 'https://taxnews.ey.com/news/2025-1914-irs-issues-guidance-on-obbba-elections-and-method-changes-for-research-or-experimental-expenditures', 'EY'],
    ...(OUT.mobile.includes(l) ? [[('Selling mobile robots'), ('Since 28 July 2026 a new model over 2 kg made abroad gets no FCC approval, so it cannot be sold. It has to be built in the US, with more than 65% of the parts cost from the US. Exceptions are granted case by case.'), 'https://www.mofo.com/resources/insights/260903-foreign-produced-technology-in-the-crosshairs', 'Morrison Foerster']] : [])];
  return `<section class="cmp"><h2>${w.d > 0 ? (`R&D outside the US costs ${big(w.d)} less`) : ('R&D outside the US is not cheaper here')}</h2>
    <table class="cm"><thead><tr><th>${(`Over ${S.hz} months`)}</th><th>${('All in the US')}</th><th>${('R&D outside the US')}</th></tr></thead><tbody>
    ${row(('Work abroad'), names(mv), mvU, mvO)}
    ${row(sq ? ('Lab and office') : ('Office'), labWhy, lbU, lbO)}
    ${row(('Stay in the US'), names(st), stU, stU)}
    ${row(('Extra costs'), (`Hiring service, trips${OUT.ship[l] ? ', freight for prototypes' : ''}, lawyers.`), 0, xO)}
    ${row(('The rest and the reserve'), ('Equipment, cloud, tools, a 15% reserve.'), u.need - mvU - lbU - stU, o.need - mvO - lbO - stU - xO)}
    ${row(('Total'), '', u.need, o.need, 'sum')}</tbody></table>
    <h3>${('What you give up')}</h3><ul class="lose">${lost.map(x => `<li><b>${x[0]}</b><p>${x[1]} ${src(x[2], x[3])}</p></li>`).join('')}</ul></section>`;
}
/* the rule behind the numbers, once for all layers */
function outRule() {
  return `<section class="rule"><h2>${('Who can work outside the US')}</h2><div class="three who3">
    <article><h3>${('People who write code')}</h3><p>${('Robotics software, robot learning, simulation and cloud engineers. They need a laptop and servers, so the place does not matter.')}</p></article>
    <article><h3>${('People who work with hardware, together with the lab')}</h3><p>${('Mechanical and electronics engineers, technicians and operators have to be next to the robot. So the whole workshop moves with the equipment.')}</p></article>
    <article><h3>${('Those who stay in the US')}</h3><p>${('Founders, sales and the engineer at the customer: investors, buyers and sites are here. In inspection and integration the workshop stays too.')}</p></article></div></section>`;
}
/* where every pay number comes from, and why the same person costs less elsewhere */
const RSRC = { code: ['rs', 'oCode'], board: ['ee', 'oBoard'], hands: ['usHands', 'oHands'] }, ONCOST = 1.22;
const RSHOW = ['Robotics software engineer', 'Robot learning engineer', 'Electronics engineer', 'Mechanical engineer', 'Technician, hours', 'Operators who show the robot tasks'];
function rateRows(l) {
  const m = new Map();
  for (const i of l ? [l] : Object.keys(BUDGET)) for (const r of BUDGET[i].rows) if (r[0] === 'P') {
    const en = r[1][1], role = roleOf(+i, en), k = role === 'stay' ? 'stay' : en, o = m.get(k) || m.set(k, { role, names: new Map(), lo: r[5], hi: r[5], hour: r[4] >= 100, c: r[6] }).get(k);
    o.names.set(en, r[1]); o.lo = Math.min(o.lo, r[5]); o.hi = Math.max(o.hi, r[5]);
  }
  const a = [...m].filter(([k]) => l || k === 'stay' || RSHOW.includes(k)), at = k => k === 'stay' ? 99 : (RSHOW.indexOf(k) + 1 || 50);
  return a.sort((x, y) => at(x[0]) - at(y[0])).map(x => x[1]);
}
function ratesView(l = 0) {
  const c = CATS, span = (o, f) => { const p = v => o.hour ? '$' + (v * f).toFixed(2).replace('.', ('.')) : usd(Math.round(v * f / 10) * 10); return o.lo === o.hi ? p(o.lo) : `${p(o.lo)}–${p(o.hi).slice(1)}`; };
  const row = (n, why, us, out, sh) => `<tr><th>${n}${why ? `<small>${why}</small>` : ''}</th><td>${us}</td><td>${out}<small>${sh}</small></td></tr>`;
  const rs = rateRows(l), lab = BUDGET[l || 9].rows.some(r => /sq ft/.test(r[1][1])) && !OUT.keep.includes(l), out = rs.filter(o => o.role !== 'stay');
  const per = o => o.hour ? ('per hour') : ('per month'), nm = o => [...o.names.values()].map(n => X(n).replace(/, (hours)$/, '')).join(', ');
  const cut = v => `−${Math.round((1 - v) * 100)}%`, same = ('no change');
  const body = rs.map(o => o.role === 'stay'
    ? row(l ? nm(o) : ('Founders, sales, engineer at the customer'), ('Per month. They stay in the US.'), span(o, 1), span(o, 1), same)
    : row(nm(o), `${per(o).replace(/^./, q => q.toUpperCase())}. ${o.c ? src(c[o.c].src, c[o.c].maker) : ('US rate: estimate')}, ${src(c[RSRC[o.role][1]].src, c[RSRC[o.role][1]].maker)}`, span(o, 1), span(o, OUT.pay[o.role]), cut(OUT.pay[o.role]))).join('')
    + (lab ? row(('Workshop, sq ft'), `${('Per month')}. ${src(c.rent.src, c.rent.maker)}, ${src(c.oLab.src, c.oLab.maker)}`, '$' + num(2.71, 2), '$' + num(OUT.lab, 2), cut(OUT.lab / 2.71)) : '');
  /* one person, all in */
  const us = 12333, pl = Math.round(us * OUT.pay.code), U = Math.round(us * ONCOST), W = Math.round(pl * ONCOST + OUT.hire), tot = l ? [less(l).p] : Object.keys(LAYERS).map(i => less(+i).p), lo = Math.round(Math.max(...tot) * -100), hi = Math.round(Math.min(...tot) * -100), top = OUT.range.at(-1)[1];
  return `<section class="rates" id="rates"><h2>${('How we count R&D rates')}</h2>
    <p class="lead">${('Outside the US we use prices from Poland, which sits in the middle between India and the UK. The same person costs 43–62% less there, because market pay is lower.')}</p>
    <table class="cm rt"><thead><tr><th>${('Who or what')}</th><th>${('In the US')}</th><th>${('Outside the US')}</th></tr></thead><tbody>${body}</tbody></table>
    <div class="three who3"><article><h3>${('Why the rate is lower')}</h3><p>${(`A senior robotics programmer earns $84,900 a year in Warsaw, and for the US we use $148,000. An embedded developer: $47,700 against $125,000. For mechanical engineers, technicians and operators we took the cost of an hour of work in industry: €18.20 against $48.92 (${src(c.usHands.src, c.usHands.maker)}). Taxes are not the reason: we add 22% in both cases.`)}</p></article>
    <article><h3>${('Example: a robotics programmer')}</h3><p>${(`In the US ${usd(us)} of pay plus 22% for taxes and benefits, ${usd(U)} a month in total. In Poland ${usd(pl)}, the same 22% and ${usd(OUT.hire)} for a hiring service, ${usd(W)} in total. The difference is ${usd(U - W)} a month, or ${Math.round((1 - W / U) * 100)}%.`)}</p></article>
    <article><h3>${('Why the whole budget drops less')}</h3><p>${(`Founders, sales, equipment and cloud cost the same everywhere. A hiring service, trips, lawyers and freight for prototypes come on top. So over ${S.hz} months ${l ? `the budget of this layer is ${hi}% lower` : `the budget is ${lo}–${hi}% lower, depending on the layer`}.`)}</p></article></div>
    ${l ? `<p class="mut sm" style="margin-top:18px">${('Rates for all layers and a comparison of countries')}: <a href="#startup" data-a="torates">${('startup budget')}</a></p>` : `<div class="pays"><div><h3>${('An embedded developer in other countries, US = 100%')}</h3><ul>${OUT.range.map(([n, v]) => `<li${v === 38 ? ' class="on"' : ''}><span>${X(n)}</span><i style="--w:${v / top * 100}%"></i><b>${v}%</b></li>`).join('')}</ul></div>
    <p>${('India would be cheaper still, the UK or Germany more expensive. Treat it as a guide for planning, and check pay in your city before you hire.')} ${src('https://survey.stackoverflow.co/2025/work', 'Stack Overflow')}</p></div>`}</section>`;
}
/* a line under the switch that leads to the rates */
const ratesLink = () => `<button class="lnk rl" data-a="rates">${('How we count the rates')}</button>`;
const KIND = { P: [0, 'Team'], O: [0, 'Running costs'], C: [0, 'Equipment'], D: [0, 'Deposit'] };
const colW = () => desk() ? Math.min(610, (document.documentElement.clientWidth - 92) * .53) : CW();
function moneyChart(d) {
  const W = colW(), HH = 250, l = 54, b = 26, t = 12, n = d.m.length, top = Math.max(...d.m.map(x => x.t)), step = [2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6].find(s => top / s <= 4.2) || 5e6, mx = Math.ceil(top / step) * step, y = v => t + (HH - t - b) * (1 - v / mx), bw = (W - l) / n;
  let g = ''; for (let v = 0; v <= mx; v += step) g += `<line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v ? num(v / 1e3, 0) + ('k') : 0}</text>`;
  const cols = d.m.map((x, i) => { let base = 0; const w = Math.min(34, bw - 8), X0 = l + i * bw + (bw - w) / 2; const seg = ['P', 'O', 'C', 'D'].filter(k => x[k] > 0).map(k => { const y1 = y(base), y0 = y(base += x[k]); return `<rect class="k${k}" x="${X0}" y="${y0}" width="${w}" height="${Math.max(1, y1 - y0 - 2)}"/>`; }).join('');
    return `<g class="col" tabindex="0" data-tip="${esc(`${('Month')} ${i + 1}|${['P', 'O', 'C', 'D'].filter(k => x[k] > 0).map(k => `${T(KIND[k])}: ${usd(x[k])}`).join('|')}|${('Total so far')}: ${usd(x.cum)}`)}"><rect class="hit" x="${l + i * bw}" y="${t}" width="${bw}" height="${HH - t - b}"/>${seg}<text x="${X0 + w / 2}" y="${HH - 8}" text-anchor="middle">${i + 1}</text></g>`; }).join('');
  return `<div class="mchart"><div class="mkey" style="margin:0 0 10px">${['P', 'O', 'C', 'D'].filter(k => d[k] > 0).map(k => `<span><b class="sw k${k}"></b>${X(KIND[k])}</span>`).join('')}</div><svg width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}" role="img" aria-label="${('Spending by month')}">${g}${cols}</svg><div class="tip" hidden></div></div>`;
}
function moneyView(l) {
  const b = BUDGET[l], d = money(l), ed = S.own[l] && Object.keys(S.own[l]).length;
  const tb = k => { const a = d.rs.filter(r => r.k === k); if (!a.length) return ''; const open = S.openK.includes(k);
    return `<section class="acc"><button data-a="fold" data-v="${k}" aria-expanded="${open}"><b>${X(KIND[k])}</b><span data-t="${k}">${big(d[k])}</span></button>${open ? `<ul class="bud">${a.map(r => { const c = r.c && CATS[r.c], once = r.b === r.a; return `<li><div><b>${X(r.n)}${r.out ? ` <em class="badge">${('outside the US')}</em>` : ''}</b><span class="mut sm">${once ? (`month ${r.a}`) : (`months ${r.a}–${Math.min(S.hz, r.b || S.hz)}`)}${c ? `. ${src(c.src || c.buy, esc(c.maker))}` : `. ${('Estimate')}`}</span></div><label><input type="number" min="0" step="any" inputmode="decimal" id="q${r.i}" data-r="${r.i}" data-f="q" value="${r.q}" ${r.qm ? 'disabled' : ''} aria-label="${('Quantity')}: ${X(r.n)}"></label><i>×</i><label><input type="number" min="0" step="any" inputmode="decimal" id="r${r.i}" data-r="${r.i}" data-f="r" value="${r.r}" ${r.out && r.k === 'P' ? 'disabled' : ''} aria-label="${('Price')}: ${X(r.n)}"></label><output data-s="${r.i}">${usd(r.sum)}</output></li>`; }).join('')}</ul>` : ''}</section>`; };
  return `<div class="two money"><div><p class="lead" style="margin-top:0">${X(b.s)}</p>
    <div class="ctl">${segHz()}${segPlace()}${ratesLink()}</div>
    <div id="mchart">${moneyChart(d)}</div>
    <ol class="mile">${b.mile.map(q => `<li><b>${X(q[0])}</b><span>${X(q[1])}</span></li>`).join('')}</ol></div>
    <aside><div id="kpi">${kpi(d)}</div></aside></div>
    ${S.place === 'out' ? cmpView(l) : ''}
    <div style="margin-top:34px"><h2>${('What the sum is made of')}</h2><p class="mut" style="margin:8px 0 14px">${('Open a group and change a quantity or a price, and everything is recalculated.')} <button class="lnk" id="undo" data-a="reset" data-v="${l}" ${ed ? '' : 'hidden'}>${('Restore the original numbers')}</button></p>${['P', 'C', 'O', 'D'].map(tb).join('')}
    <p class="mut sm" style="margin-top:14px">${('Pay is the average US base salary. In the Bay Area plan for 25% more, and strong people also expect shares. Pay includes 22% for taxes and benefits. The 15% reserve is counted on all spending except the deposit. Rows naming a seller use a catalogue price. Rows marked “Estimate” are an assumption to be checked with a quote.')}</p></div>
    ${ratesView(l)}`;
}
const kpi = d => { const w = S.sl && S.place === 'out' ? less(S.sl) : null; return `<p class="mut">${(`To run for ${S.hz} months you need`)}</p><p class="sum">${big(d.need)}</p>${w ? `<p class="vs">${(`All in the US would cost ${big(w.u)}`)} <b>${pct(w.p)}</b></p>` : ''}
  <dl class="kpi">${[['P', d.P], ['O', d.O], ['C', d.C], ['D', d.D]].filter(x => x[1]).map(([k, v]) => `<div><dt><b class="sw k${k}"></b>${X(KIND[k])}</dt><dd>${big(v)}</dd></div>`).join('')}<div><dt>${('15% reserve')}</dt><dd>${big(d.res)}</dd></div></dl>
  <p>${(`OPEX averages ${big(d.burn)} a month, CAPEX is ${big(d.C)} over the whole period.`)}</p>`; };

/* ---------- screens ---------- */
const segHz = () => `<div class="seg" role="group" aria-label="${('How many months')}">${[6, 12, 18].map(m => `<button data-a="hz" data-v="${m}" aria-pressed="${S.hz === m}">${m} ${('mo')}</button>`).join('')}</div>`;
const segPlace = () => `<div class="seg" role="group" aria-label="${('Where the team works')}"><button data-a="place" data-v="us" aria-pressed="${S.place === 'us'}">${('All in the US')}</button><button data-a="place" data-v="out" aria-pressed="${S.place === 'out'}">${('R&D outside the US')}</button></div>`;
const fundersOf = l => INVESTORS.filter(v => v.layers.includes(l)), rivalsOf = l => COMPANIES.filter(c => c[2] === l), goodsOf = l => CATALOG.filter(i => BUDGET[l].cats.includes(i.cat)), needOf = l => money(l).need;
/* one line under every tab, so the numbers are seen before the tab is opened */
const FACT = {
  map: () => ('whole picture'), money: l => (`${big(needOf(l))}, ${S.hz} mo`),
  buy: l => { const n = goodsOf(l).length; return `${n} ${('products')}`; }, sell: l => { const n = SALES[l].sell.length; return `${n} ${('buyer types')}`; },
  fund: l => { const n = fundersOf(l).length; return `${n} ${(n === 1 ? 'investor' : 'investors')}`; }, rivals: l => { const n = rivalsOf(l).length; return `${n} ${('companies')}`; },
};
function startup() {
  const l = S.sl;
  if (!l) return stands() + `<div class="in">${overview()}</div>`;
  const V = { map: mapView, money: moneyView, buy: buyView, sell: sellView, fund: fundView, rivals: rivalsView }[S.sv];
  return `<div class="band"><div class="in" style="padding-bottom:0"><div class="sth"><img src="${layPic('l' + l)}" width="240" height="180" alt=""><div><h1>${('Start a company in')} ${('“')}${LN(l)}${('”')}</h1><p class="lead">${X(LAYERS[l].d)}</p></div></div>
    <div class="svs six" data-keep="svs" role="group">${SV.map(v => `<button data-a="sv" data-v="${v[0]}" aria-pressed="${S.sv === v[0]}"><b>${(v[2])}</b><small data-fact="${v[0]}">${FACT[v[0]](l)}</small></button>`).join('')}</div></div></div><div class="in" id="mdetail">${V(l)}</div>`;
}
/* the way in: 13 layers stand on columns, and a column is as tall as the money it takes. The scale is one for 6, 12 and 18 months */
const TALL = 4.7e6;
function stands() {
  const a = Object.keys(LAYERS).map(i => [+i, needOf(+i)]).sort((p, q) => p[1] - q[1]);
  return `<div class="band stands"><div class="in"><div class="sth0"><div><h1>${('What it costs to start a company')}</h1><p class="lead">${(`Pick a layer to see the budget, where to buy, who to sell to, who invests and who is already there. The column shows how much money a team needs for ${S.hz} months with no revenue. This is an estimate.`)}</p></div><div class="ctl">${segHz()}${segPlace()}${ratesLink()}</div></div>
    <div class="peds">${a.map(([i, v]) => `<a class="ped" href="#startup-${i}" data-i="${i}" style="--h:${(v / TALL).toFixed(4)}"><img src="${layPic('l' + i)}" width="240" height="180" alt=""><i></i><b>${big(v)}</b><span>${LN(i)}</span></a>`).join('')}</div></div></div>`;
}
/* the columns grow and change places instead of jumping */
function regrow(fn) {
  const read = () => new Map([...document.querySelectorAll('.ped')].map(e => { const b = e.getBoundingClientRect(), c = e.querySelector('i').getBoundingClientRect(); return [e.dataset.i, [b.left, b.bottom, c.width, c.height]]; })), was = read();
  fn(); if (reduced || !was.size) return;
  const now = read(), o = { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' };
  for (const e of document.querySelectorAll('.ped')) { const p = was.get(e.dataset.i), q = now.get(e.dataset.i); if (!p || !q) continue; e.animate([{ transform: `translate(${p[0] - q[0]}px,${p[1] - q[1]}px)` }, { transform: 'none' }], o); e.querySelector('i').animate([{ width: p[2] + 'px', height: p[3] + 'px' }, { width: q[2] + 'px', height: q[3] + 'px' }], o); }
}
function overview() {
  const o = S.place === 'out';
  const a = Object.keys(LAYERS).map(i => ({ i: +i, d: money(+i), f: fundersOf(+i).length })).sort((x, y) => x.d.need - y.d.need);
  return `${leanDoor()}${o ? outRule() : ''}<h2>${('The same in numbers')}</h2>
  <div class="scroll" data-keep="ov" tabindex="0"><table class="ov nums"><thead><tr><th>${('Layer')}</th><th>${('Total with reserve')}</th>${o ? `<th>${('Against the US')}</th>` : ''}<th>${('Equipment')}</th><th>${('Per month')}</th><th>${('To the first sale')}</th><th>${('Investors')}</th></tr></thead><tbody>${a.map(({ i, d, f }) => `<tr><th><a href="#startup-${i}">${LN(i)}</a></th><td><b>${big(d.need)}</b></td>${o ? `<td>${pct(less(i).p)}</td>` : ''}<td>${big(d.C)}</td><td>${big(d.burn)}</td><td>${cyc(i)}</td><td><a href="#startup-${i}-fund">${f}</a></td></tr>`).join('')}</tbody></table></div>
  ${ratesView()}
  <a class="wide1" href="#investors"><img src="${layPic('n-investors')}" width="200" height="150" alt=""><span><b>${('Who funds startups like these')}</b>${(`${INVESTORS.length} investors and the layers they back`)}</span></a>`;
}
function rivalsView(l) {
  const a = rivalsOf(l);
  return `<h2>${(`${a.length} companies in this layer`)}</h2><p class="lead">${('Some are competitors, some are partners or a first customer. Look at what exactly they sell and search for the space between them.')}</p>${tbl(COCOLS, a.map(coRow), 'co')}`;
}
/* ---------- Startup: map, buyers, catalogue, investors ---------- */
/* roles nobody published are a judgement and carry the sign ≈ */
const RL = x => { const t = T(x), m = t.match(new RegExp('^' + ('Estimate') + ':\\s*')); return m ? `<span class="est">≈</span> ${esc(t.slice(m[0].length).replace(/^./, c => c.toUpperCase()))}` : esc(t); };
const estNote = () => `<p class="mut sm" style="margin-top:14px"><span class="est">≈</span> ${('our judgement: job ads and news do not say it directly. Ideas and job titles to search for are judgement too.')}</p>`;
const arr = x => x ? Array.isArray(x) ? x : [x] : [];
const short = n => n.includes('(a16z)') ? 'a16z' : n.replace(/ \(.*/, '');
/* the last line of a card: where to read on */
const onward = (v, t) => `<button class="mo" data-a="sv" data-v="${v}">${t}</button>`;
const cyc = l => X(BUDGET[l].cyc).replace(/(\d)–(\d+)[ \u00a0]([^ \u00a0,]+)/g, '<span class="nw">$1–$2 $3</span>');
const split = d => { const a = [['P', d.P, '#7fd9c2'], ['O', d.O, '#f0b429'], ['C', d.C, '#5fa8dc'], ['', d.D + d.res, '#6d837d']].filter(x => x[1]); return `<div class="split" aria-hidden="true">${a.map(x => `<i style="--v:${Math.round(x[1] / 1e3)};--c:${x[2]}"></i>`).join('')}</div><dl class="parts">${a.map(x => `<div style="--c:${x[2]}"><dt>${x[0] ? X(KIND[x[0]]) : ('Deposit and reserve')}</dt><dd>${big(x[1])}</dd></div>`).join('')}</dl>`; };
function mapView(l) {
  const s = SALES[l], d = money(l), cs = BUDGET[l].cats, up = cs.map(c => CATALOG.find(i => i.cat === c && i.ask) || CATALOG.find(i => i.cat === c)).slice(0, 5), inn = [...new Set(FLOWS.filter(f => f[1] === l && !f[3]).map(f => f[0]))], f = fundersOf(l);
  return `<div class="flow">
    <section class="fl you"><h2>${('You')}</h2><p class="sum">${big(d.need)}</p><p>${(`to run for ${S.hz} months. First sale: ${cyc(l)}`)}</p>${split(d)}<div class="ab"><div><h3>${('What the market lacks')}</h3><p>${RL(s.gap)} ${src(s.gapSrc)}</p></div><div><h3>${('An idea to start with')}</h3><p>${RL(s.idea)}</p></div></div>${onward('money', ('Budget month by month'))}</section>
    <section class="fl from"><h2>${('Who you buy from')}</h2><ul>${up.map(c => `<li><b>${X(CATN[c.cat])}</b><span>${esc(brands(c.cat))}</span><em>${c.ask ? X(c.ask) : ('Bought online, no call needed')}</em></li>`).join('')}</ul>${onward('buy', ('Catalogue with prices'))}</section>
    <section class="fl to"><h2>${('Who you sell to')}</h2><ul>${s.sell.map(q => `<li><b>${X(q.who)}</b><span>${esc(q.names.slice(0, 4).join(', '))}</span><em>${RL(q.role)}</em></li>`).join('')}</ul>${onward('sell', ('Roles and deal terms'))}</section></div>
  <div class="flow f2"><section class="fl"><h2>${('Who funds this')}</h2><p>${esc(f.slice(0, 7).map(v => short(v.n)).join(', '))}${f.length > 7 ? (` and ${f.length - 7} more`) : ''}.</p>${onward('fund', ('Deals and contacts'))}</section>
    <section class="fl"><h2>${('What sinks companies here')}</h2><p>${RL(s.risk)} ${src(s.riskSrc)}</p></section>
    ${inn.length ? `<section class="fl"><h2>${('What you depend on')}</h2><ul class="dep">${inn.map(i => `<li><a href="#startup-${i}"><img src="${layPic('l' + i)}" width="240" height="180" alt="">${LN(i)}</a></li>`).join('')}</ul></section>` : ''}</div>${estNote()}`;
}
function sellView(l) {
  const s = SALES[l], ev = EVENTS.filter(e => e.layers.includes(l));
  return `<div class="two"><section class="stack"><h2>${('How long a sale takes')}</h2><p>${RL(s.cycle)} ${src(arr(s.cycleSrc)[0])}</p></section><section class="stack"><h2>${('What to show the customer')}</h2><p>${RL(s.proof)}</p></section></div>
  <div class="segs">${s.sell.map(q => `<article><h2>${X(q.who)}</h2><div class="chips">${q.names.map(coChip).join('')}</div>
    <div class="three"><div><h3>${('Decides')}</h3><p>${RL(q.role)} ${src(arr(q.roleSrc)[0])}</p></div><div><h3>${('Uses it')}</h3><p>${RL(q.user)}</p></div><div><h3>${('Can stop it')}</h3><p>${RL(q.block)}</p></div></div>
    <p><b>${('How they pay.')}</b> ${RL(q.pays)} ${src(q.src)}</p>
    <div class="who-l"><span class="mut">${('Search on LinkedIn')}</span>${q.titles.map(t => `<a href="${esc(li(t + ' ' + (q.names[0] || '')))}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</div></article>`).join('')}</div>${estNote()}
  <div class="two" style="margin-top:40px"><section><h2>${('Who can introduce you')}</h2><ul class="plain">${s.partners.map(p => `<li><b>${X(p.who)}</b><p>${esc(p.names.join(', '))}</p><p class="mut">${RL(p.role)}</p></li>`).join('')}</ul></section>
  <section><h2>${('Deals and pilots that already happened')}</h2>${tbl([[0, 'Who bought, and from whom', 38], [0, 'What exactly']], s.deal.map(q => [`<b>${esc(q.buyer)}</b><p class="mut sm">${('from')} ${esc(q.seller)}</p>`, `<p>${X(q.what)}</p><p class="mut sm">${date(q.date)}. ${src(q.src)}</p>`]))}<div class="btns"><a class="btn alt" href="#contracts">${('All contracts')}</a></div></section></div>
  ${ev.length ? `<h2 style="margin-top:40px">${('Where to meet these people')}</h2><ul class="plain cols">${ev.map(e => `<li><b>${X(e.n)}</b><p>${X(e.where)}, ${X(e.when)}</p><p class="mut">${RL(e.who)} ${src(e.src)}</p></li>`).join('')}</ul>` : ''}`;
}

/* ---------- where to buy ---------- */
const CATN = { gpu: [0, 'GPUs and storage'], compute: [0, 'Robot computers'], sensor: [0, 'Sensors'], actuator: [0, 'Motors and actuators'], hand: [0, 'Hands and grippers'], arm: [0, 'Arms'], platform: [0, 'Ready robots'], data: [0, 'Data collection'], sim: [0, 'Simulation'], soft: [0, 'Software'], safety: [0, 'Safety'], shop: [0, 'Workshop'], fleet: [0, 'Connectivity and charging'] };
const TIER = { start: [0, 'to start'], serious: [0, 'for serious work'], industrial: [0, 'for a factory'] };
const brands = c => [...new Set(CATALOG.filter(i => i.cat === c).map(i => i.maker))].slice(0, 5).join(', ');
const price = i => i.price === 0 ? ('Free') : i.price ? '$' + num(i.price, i.price < 100 ? 2 : 0) : ('On request');
function buyView(l) {
  const mine = BUDGET[l].cats, c = S.bcat || mine[0], n = k => CATALOG.filter(i => i.cat === k).length, chip = k => `<button data-a="bcat" data-v="${k}" aria-pressed="${k === c}">${X(CATN[k])} <small>${n(k)}</small></button>`;
  const ord = Object.keys(TIER), a = CATALOG.filter(i => i.cat === c).sort((p, q) => ord.indexOf(p.tier) - ord.indexOf(q.tier) || (p.price ?? 1e9) - (q.price ?? 1e9));
  return `<div class="cat"><nav class="cat-l" data-keep="bc" aria-label="${('Catalogue')}"><h3>${('For this layer')}</h3>${mine.map(chip).join('')}<h3>${('The rest of the catalogue')}</h3>${Object.keys(CATN).filter(k => !mine.includes(k)).map(chip).join('')}</nav><div><h2>${X(CATN[c])}</h2>
  ${tbl([[0, 'Product', 24], [0, 'Price', 14], [0, 'What it is for', 34], [0, 'Where to buy and who to talk to']], a.map(i => [`<h3>${X(i.n)}</h3><p class="mut">${esc(i.maker)}, ${X(TIER[i.tier])}</p>`, `<p class="big">${price(i)}</p>${i.price ? `<p class="mut sm">${X(i.unit)}</p>` : ''}`, `<p>${X(i.what)}</p>${i.note ? `<p class="mut sm">${X(i.note)}</p>` : ''}`, `<p>${i.ask ? X(i.ask) : ('No call needed, you buy it online')}</p>${i.lead ? `<p class="mut sm">${('Wait')}: ${X(i.lead)}</p>` : ''}<p class="lk">${src(i.buy, ('Buy'))}${i.src !== i.buy ? src(i.src, ('Price source')) : ''}</p>`]))}
  <p class="mut sm" style="margin-top:14px">${('Prices checked 23 December 2026, without tax and shipping. About half come from resellers, so the maker may quote a different one. The “who to talk to” role is mostly a judgement.')}</p></div></div>
  ${[3, 4, 5, 6, 7, 10].includes(+l) ? leanDoor() : ''}
  <h2 style="margin-top:56px">${('What you can get free or at a discount')}</h2>${tbl([[0, 'Program', 26], [0, 'What it gives', 40], [0, 'Who it is for']], PROGRAMS.map(p => [`<h3>${X(p.n)}</h3>`, X(p.gives), `${X(p.who)} ${src(p.src, ('Terms'))}`]))}
  <h2 style="margin-top:44px">${('Who to hire for a single job')}</h2>${tbl([[0, 'Job and who does it', 34], [0, 'Price', 18], [0, 'What you pay for']], SERVICES.map(p => [`<h3>${X(p.n)}</h3><p class="mut">${esc(p.who.join(', '))}</p>`, `<p class="big">${p.price ? ('from ') + '$' + num(p.price, 2) : ('On request')}</p>`, `${X(p.priceNote)} ${src(p.src)}`]))}
  <h2 style="margin-top:44px">${('What people are paid')}</h2>${tbl([[0, 'Role', 26], [0, 'Pay', 26], [0, 'Details']], PAY.map(p => [`<h3>${X(p.role)}</h3>`, `<p class="big">$${num(p.usd, 2)} <span class="mut sm">${p.per === 'hour' ? ('per hour') : ('per year, US')}</span></p>`, `${p.usdPL ? `<b>${('Poland')} $${num(p.usdPL, 0)}.</b> ` : ''}${X(p.note)} ${src(p.src)}`]))}`;
}

/* ---------- investors ---------- */
const FT = { vc: [0, 'Fund'], cvc: [0, 'Corporate fund'], accel: [0, 'Accelerator'], grant: [0, 'Grant'], angel: [0, 'Angel'] };
const FTS = { vc: [0, 'Funds'], cvc: [0, 'Corporates'], accel: [0, 'Accelerators'], grant: [0, 'Grants'] };
const RND = r => S.lang === 'en' ? r : r.replace('Not stated', 0).replace(/Series /g, 0).replace('Project award', 0);
const mln = v => v ? v < 1 ? '$' + num(v * 1000, 0) + ('k') : v >= 1000 ? '$' + num(v / 1000, 2) + ('B') : '$' + num(v, 1) + ('M') : ('Sum not disclosed');
const STAGE = s => s === 'growth' ? ('growth stage') : s.length === 1 ? ('Series ') + s : s;
function fundView(l) {
  const on = d => d.layer === l, rs = ROUNDS.filter(on), mx = Math.max(...rs.map(r => r.usd || 0)), sc = v => v.deals.filter(on).length * 2 + v.deals.filter(d => on(d) && d.lead).length;
  const f = INVESTORS.filter(v => v.layers.includes(l)).sort((a, b) => sc(b) - sc(a));
  return `<div class="two"><section><h2>${('Who got funded here')}</h2><div class="rh" style="margin-top:14px"><span>${('Company')}</span><span>${('Round size')}</span></div><ul class="rnd" style="margin-top:0">${rs.map(r => `<li><div><b>${esc(r.co)}</b><span>${mln(r.usd)}</span></div><i class="meter" style="--w:${((r.usd || 0) / mx * 100).toFixed(1)}%"></i><p>${X(r.what)}</p><p class="mut sm">${esc(RND(r.round)).replace(/^./, c => c.toUpperCase())}, ${date(r.date)}. ${('Led by')}: ${esc(r.lead)}. ${src(r.src)}</p></li>`).join('')}</ul></section>
  <section class="stack"><h2>${('How to use this')}</h2><p style="font-size:18px">${(`Your estimate for ${S.hz} months is ${big(money(l).need)}. Compare it with the rounds shown and ask for enough to reach the next proof for a customer.`)}</p><p>${('Write to the partner who already led a deal in this layer, not to the general inbox. An introduction from a founder that partner backed works best.')}</p><p class="mut">${('This is a selection of public deals, not every investor in the market.')}</p><div class="btns"><a class="btn alt" href="#investors">${('Who invests in which layers')}</a></div></section></div>
  <h2 style="margin-top:44px">${('Investors in this layer')} <span class="cnt">${f.length}</span></h2>${tbl([[0, 'Investor', 20], [0, 'Deals in this layer', 28], [0, 'What they look for and the check', 32], [0, 'How to reach them']], f.map(v => { const ds = v.deals.filter(on), ot = v.deals.filter(d => !on(d)); return [`<h3>${esc(v.n)}</h3><p class="mut">${X(FT[v.type])}, ${esc(v.hq)}</p>${v.stage.length ? `<p class="mut sm">${esc(v.stage.map(STAGE).join(', '))}</p>` : ''}`, `${ds.map(d => `<p><b>${esc(d.co)}</b><br>${mln(d.usd)}, ${esc(RND(d.round))}, ${date(d.date)}${d.lead ? (', led') : ''}. ${src(d.src)}</p>`).join('') || `<p class="mut">${('Says it looks here or invested earlier. No dated deal found.')}</p>`}`, `<p>${X(v.angle)}</p>${v.check ? `<p><b>${('Check.')}</b> ${X(v.check)}</p>` : ''}${ot.length ? `<p class="mut sm">${('In other layers')}: ${esc([...new Set(ot.map(d => d.co))].join(', '))}</p>` : ''}`, `<p class="lk">${src(v.apply, ('Apply or write'))}<a href="${esc(li('partner robotics ' + short(v.n)))}" target="_blank" rel="noopener">${('Partners on LinkedIn')}</a></p>`]; }))}`;
}
/* on a phone: choose a layer, see who invests there and what they backed */
function investorSwitch(a, ls) {
  const on = a.map(v => [v, v.deals.filter(q => q.layer === S.il)]).filter(q => q[0].layers.includes(S.il)).sort((p, q) => q[1].length - p[1].length);
  return `<div class="narrow"><div class="strip" data-keep="ils" role="group" aria-label="${('Layer')}">${ls.map(l => `<button data-a="il" data-v="${l}" aria-pressed="${S.il === l}">${LN(l)}</button>`).join('')}</div>
    <ul class="rows two-c sw-l" style="margin-top:14px">${on.map(([v, d]) => `<li><a class="r" style="grid-template-columns:minmax(0,1fr) auto" href="#startup-${S.il}-fund"><b>${esc(short(v.n))}</b><em>${d.some(q => q.lead) ? ('led a round') : d.length ? ('took part') : ('looks here')}</em>${d.length ? `<span>${esc(d.map(q => q.co).join(', '))}</span>` : ''}</a></li>`).join('') || `<li class="mut" style="padding:12px 0">${('No such investors found in this layer.')}</li>`}</ul></div>`;
}
function investors() {
  const ls = Object.keys(LAYERS).map(Number), a = INVESTORS.filter(v => !S.inv || v.type === S.inv).sort((p, q) => q.layers.length - p.layers.length), tot = l => INVESTORS.filter(v => v.layers.includes(l)).length, best = [...ls].sort((p, q) => tot(q) - tot(p)), nm = i => `«${T(LAYERS[best[i]].n)}»`, ne = i => `“${T(LAYERS[best[i]].n)}”`;
  return band(('Who invests in which layers'), (`Most investors on this list are in ${ne(0)} and ${ne(1)}, the fewest in ${ne(12)} and ${ne(11)}. Click a dot to see the deals.`)) + `<div class="in"><div class="seg" role="group" style="margin:0 0 14px">${['', ...Object.keys(FTS)].map(k => `<button data-a="inv" data-v="${k}" aria-pressed="${S.inv === k}">${k ? X(FTS[k]) : ('All')}</button>`).join('')}</div>
  ${investorSwitch(a, ls)}<p class="key wideonly"><span><i class="dot own"></i>${('led a round')}</span><span><i class="dot ext"></i>${('took part')}</span><span><i class="dot"></i>${('looks here, no dated deal')}</span></p>
  <div class="scroll wideonly" data-keep="fm" tabindex="0"><table class="fm"><thead><tr><td></td>${ls.map(l => `<th><a href="#startup-${l}-fund">${LN(l)}</a></th>`).join('')}</tr></thead><tbody>${a.map(v => `<tr><th>${esc(short(v.n))}</th>${ls.map(l => { const d = v.deals.filter(q => q.layer === l); return `<td>${v.layers.includes(l) ? `<a href="#startup-${l}-fund" title="${esc(`${v.n}: ${d.map(q => q.co).join(', ') || T(LAYERS[l].n)}`)}" aria-label="${esc(v.n)}, ${LN(l)}"><i class="dot ${d.some(q => q.lead) ? 'own' : d.length ? 'ext' : ''}"></i></a>` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}
/* ---------- Suppliers, companies, contracts ---------- */
/* a robot part -> the list of companies that make it */
const MKEY = { payload: 'eyes', gripper: 'hands', linear: 'rotary' }, mkey = k => MARKET[k] ? k : MARKET[MKEY[k]] ? MKEY[k] : null;
const suggest = (t, uk, en) => SITE ? `<button class="btn alt" data-a="suggest" data-v="${t}">${(en)}</button>` : '';
function marketCard(k, title, makers) {
  const m = mkey(k), c = PARTS[k] && C[PARTS[k].comp], names = makers || (c ? c.makers : m ? MARKET[m].rows.slice(0, 6).map(r => r.n) : []);
  if (!m && !names.length) return '';
  return `<section><h2>${title}</h2><div class="chips">${names.map(coChip).join('')}</div>${m ? `<div class="btns"><a class="btn" href="#companies-${m}">${X(MARKET[m].n)}: ${('where to buy')} (${MARKET[m].rows.length})</a>${k === 'rotary' ? `<a class="btn alt" href="#companies-angle">${X(MARKET.angle.n)} (${MARKET.angle.rows.length})</a>` : ''}</div>` : ''}</section>`;
}
/* which senses a robot has: the sensor, where it sits, who makes it */
function senses() {
  return `<h2 style="margin-top:52px">${('Which sensors a robot needs')}</h2>${tbl([[0, 'What it does', 22], [0, 'Sensor', 24], [0, 'Where it sits', 22], [0, 'Who makes it']], SENSES.map(q => [`<b class="cob">${X(q.n)}</b>`, q.pc ? `<a href="#parts-${q.pc}">${X(q.d)}</a>` : X(q.d), X(q.at), `<div class="chips">${q.who.map(coChip).join('')}${q.mk ? `<a class="more" href="#companies-${q.mk}">${('All')} ${MARKET[q.mk].rows.length}</a>` : ''}</div>`]))}`;
}
/* TDK: every sensor it sells for robots, where it already works and what has ended */
function tdkPage() {
  const money = i => i.price ? '$' + num(i.price, i.price < 100 ? 2 : 0) : ('On request');
  return band(('TDK sensors for robots'), ('This Japanese company covers five of a robot’s eight senses: balance, joint angle, sound, heat and height. Chips with a public price cost $2 to $23.'),
    `${partChips()}<div class="btns"><a class="btn" href="#parts-encoder">${('Angle sensor in 3D')}</a><a class="btn alt" href="#parts-imu">${('Motion sensor in 3D')}</a><a class="btn alt" href="${TDK.contact}" target="_blank" rel="noopener">${('Write to TDK sales')}</a></div>`)
  + `<div class="in"><h2>${('What they make and where it goes')}</h2>${tbl([[0, 'Sensor', 18], [0, 'What it does', 31], [0, 'Where in the robot', 21], [0, 'Price', 17], [0, 'Links']], TDK.items.map(i => [`<b class="cob">${esc(i.n)}</b><p class="mut sm">${X(i.k)}, ${esc(i.brand)}</p>`, X(i.what), X(i.at), `<p class="big">${money(i)}</p>${i.pn ? `<p class="mut sm">${X(i.pn)}</p>` : ''}`, `<p class="lk">${i.buy ? src(i.buy, ('Buy')) : ''}${i.src !== i.buy ? src(i.src, ('Details')) : ''}</p>`]), 'tk')}
  <h2 style="margin-top:44px">${('Where they already work')} <span class="cnt">${TDK.used.length}</span></h2>${tbl([[0, 'Robot or board', 26], [0, 'What exactly', 50], [0, 'How we know']], TDK.used.map(u => [`<b class="cob">${X(u[0])}</b>`, X(u[1]), `<p class="mut sm">${YES(u[2])}${u[3] ? ', ' + date(u[3]) : ''}. ${src(u[4])}</p>`]))}
  <div class="two" style="margin-top:44px"><section class="stack"><h2>${('What not to design in')}</h2>${TDK.ended.map(e => `<div><b>${X(e[0])}</b><p>${X(e[1])} ${src(e[2])}</p></div>`).join('')}</section>
  <section class="stack"><h2>${('What happened in 2026')}</h2>${TDK.news.map(n => `<div><p class="mut sm">${date(n[0])}</p><p>${X(n[1])} ${src(n[2])}</p></div>`).join('')}</section></div>
  <h2 style="margin-top:44px">${('TDK also invests')}</h2><p class="lead">${('TDK Ventures backed Agility Robotics, ANYbotics, Starship and EdgeCortix. An investment does not mean TDK sensors are inside those robots.')}</p><div class="btns"><a class="btn" href="#startup">${('Who else invests in robots')}</a>${suggest('company', 0, 'Add a maker')}</div>
  <p class="mut sm" style="margin-top:18px">${('Prices checked 23 December 2026 at LCSC, without tax and shipping. We did not find a TDK touch sensor with its own part number.')}</p></div>`;
}

/* ---------- suppliers: twelve robots, then what startups buy ---------- */
const COLS = [['eyes', ['eyes', 'payload']], ['lidar', ['lidar']], ['compute', ['compute']], ['rotary', ['rotary', 'drive'], [0, 'Joints, drive']], ['hands', ['hands', 'gripper'], [0, 'Hands, gripper']], ['touch', ['touch']], ['imu', ['imu']], ['battery', ['battery']], ['shell', ['shell']], ['radio', ['radio']]];
const mname = r => esc(r.name.replace(' + 2F-85', ''));
/* on a phone: choose a part, see it in every robot */
function partSwitch() {
  const c = COLS.find(c => c[0] === S.mp), rs = ORDER.map(id => R[id]).map(r => [r, c[1].find(k => r.parts[k])]);
  return `<div class="narrow"><div class="strip" data-keep="mps" role="group" aria-label="${('Part')}">${COLS.map(q => `<button data-a="mp" data-v="${q[0]}" aria-pressed="${S.mp === q[0]}">${X(q[2] || PARTS[q[0]].n)}</button>`).join('')}</div>
    <ul class="rows sw-l">${rs.filter(q => q[1]).map(([r, k]) => `<li><a class="r" href="#robots-${r.id}-${k}"><i class="dot ${kind(r.parts[k])}"></i><b>${mname(r)}</b><em>${said(r.parts[k])}</em></a></li>`).join('')}</ul>
    ${rs.some(q => !q[1]) ? `<p class="mut sm" style="margin-top:10px">${('Robots without this part')}: ${rs.filter(q => !q[1]).map(q => mname(q[0])).join(', ')}.</p>` : ''}
    <div class="btns"><a class="btn" href="#companies-${mkey(c[0]) || ''}">${('Who else makes these')}</a></div></div>`;
}
function suppliers() {
  const all = ROBOTS.flatMap(r => Object.values(r.parts)), un = all.filter(p => !p.s).length, nv = ROBOTS.map(r => r.parts.compute).filter(p => p && /NVIDIA/.test(p.s)), nr = nv.filter(p => p.c !== 'c').length, nc = nv.length - nr;
  const cell = (r, [key, ks]) => {
    const k = ks.find(k => r.parts[k]); if (!k) return '<td class="na"></td>';
    const p = r.parts[k], m = mkey(k);
    if (!p.s) return `<td><a class="mute" href="#${m ? 'companies-' + m : `robots-${r.id}-${k}`}" title="${X(PARTS[k].n)}: ${('who makes these')}">${('not found')}</a></td>`;
    return `<td><a class="${kind(p)} ${p.c === 'c' ? '' : 'rep'}" href="#robots-${r.id}-${k}" title="${X(PARTS[k].n)}">${p.s === 'own' ? ('in-house') : esc(p.s)}</a></td>`;
  };
  const mod = r => { const m = r.model; return `<td><a class="${m.own === 'none' ? '' : 'own'}" href="#${m.ids.length ? 'models-' + m.ids[0] : 'robots-' + r.id}">${m.own === 'none' ? ('none') : m.own === 'mixed' ? ('own + Google') : m.ids.length ? ('own') : ('own software')}</a></td>`; };
  return band((`Who supplies the parts of 12 robots`),
    (`An NVIDIA computer is confirmed in ${nc} of the 12 robots. For ${nr} more it is reported by press or known from another version. For ${un} of ${all.length} parts we found no public supplier name. Click a part to see who makes it and where to buy one.`),
    `${partSwitch()}<div class="scroll wideonly" data-keep="mx" tabindex="0"><table class="mx"><thead><tr><th>${('Robot')}</th><th>${('AI model')}</th>${COLS.map(c => `<th><a href="#companies-${c[0]}">${X(c[2] || PARTS[c[0]].n)}</a></th>`).join('')}</tr></thead><tbody>${ORDER.map(id => `<tr><th><a href="#robots-${id}">${mname(R[id])}</a></th>${mod(R[id])}${COLS.map(c => cell(R[id], c)).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="mkey wideonly"><span><i class="dot own"></i>${('in-house')}</span><span><i class="dot ext"></i>${('named supplier')}</span><span><u class="dotu">${('underlined')}</u> ${('reported by press, or known from another version')}</span><span>${('blank: the robot has no such part')}</span></div>`)
  + `<div class="in">${buys()}</div>`;
}
const BCAT = { compute: [0, 'Computers and chips'], cloud: [0, 'Cloud'], sim: [0, 'Simulation'], model: [0, 'Ready models'], data: [0, 'Data'], body: [0, 'Robots and arms'], motor: [0, 'Motors'], hand: [0, 'Grippers'], camera: [0, 'Cameras'], lidar: [0, 'Lidar'], battery: [0, 'Batteries'], factory: [0, 'Manufacturing'], network: [0, 'Connectivity'], other: [0, 'Other'] };
const YES = s => s === 'confirmed' || s === 'c' ? ('confirmed') : ('press report');
function buys() {
  const n = {}; for (const b of BUYS) for (const f of new Set(b.items.map(i => i.g || i.f))) n[f] = (n[f] || 0) + 1;
  const top = Object.entries(n).sort((a, b) => b[1] - a[1]), cats = Object.keys(BCAT).filter(k => BUYS.some(b => b.items.some(i => i.c === k)));
  const list = BUYS.map(b => ({ ...b, items: b.items.filter(i => !S.bc || i.c === S.bc) })).filter(b => b.items.length);
  const cols = [[0, 'Startup', 22], [0, 'What it buys', 26], [0, 'From whom', 20], [0, 'How we know']];
  return `<h2>${('What leading startups buy, and from whom')}</h2><p class="lead">${(`${BUYS.length} startups. ${top[0][0]} is paid most often, by ${top[0][1]} of them, followed by ${top.slice(1, 4).filter(x => x[1] > 1).map(x => `${x[0]} (${x[1]})`).join(', ')}.`)}</p>
  <div class="cats lite" role="group" aria-label="${('What they buy')}">${['', ...cats].map(k => `<button data-a="bc" data-v="${k}" aria-pressed="${S.bc === k}">${k ? X(BCAT[k]) : ('Everything')}</button>`).join('')}</div>
  <table class="gt buys">${thead(cols)}<tbody>${list.map(b => b.items.map((i, j) => `<tr class="${j ? '' : 'first'}">${j ? '' : td(cols[0], `${CO.has(b.n) ? `<button class="cob" data-a="co" data-v="${esc(b.n)}">${esc(b.n)}</button>` : `<b class="cob">${esc(b.n)}</b>`}<p class="mut sm">${X(b.what)}</p>`, ` rowspan="${b.items.length}"`)}${td(cols[1], `<p>${X(i.i)}</p>`)}${td(cols[2], `<b>${esc(i.f)}</b>`)}${td(cols[3], `<p>${i.t ? X(i.t) : ''}</p><p class="mut sm">${YES(i.s)}${i.d ? ', ' + date(i.d) : ''}. ${src(i.u)}</p>`)}</tr>`).join('')).join('')}</tbody></table>
  <div class="btns">${suggest('company', 0, 'Add a startup or supplier')}</div>`;
}

/* ---------- companies ---------- */
const SLAYER = { factory: 10, lab: 10, warehouse: 11, home: 9, plant: 12, street: 12, air: 12 };
const NICK = { 'Mobile Industrial Robots (Teradyne)': 'MiR', 'Figure AI': 'Figure', '1X Technologies': '1X', 'Sunday Robotics': 'Sunday' };
/* makers from the sector scenes and the hand list, one entry per company */
const MAKERS = (() => {
  const m = {}, add = (k, hq, layer, h, n, what, url, st) => { k = NICK[k] || k; const o = m[k] ||= { n: k, hq, layer, items: [], what, url, st }; o.items.push([h, n]); };
  for (const p in SECTORS) for (const x of SECTORS[p]) add(x.maker, x.hq, SLAYER[p], `robots-${p}-${x.id}`, x.n, x.does, x.src, STATUS[x.st]);
  for (const h of HANDS) add(h.maker, h.hq, 4, `hands-${h.id}`, h.name, h.edge, h.src);
  return m;
})();
const in3D = k => MAKERS[k] ? MAKERS[k].items.filter((x, i, a) => a.findIndex(y => T(y[1]) === T(x[1])) === i).map(([h, n]) => `<a class="sm" href="#${h}">${X(n)}</a>`).join(', ') : '';
const MORE = Object.values(MAKERS).filter(m => !CO.has(m.n));
const INMARKET = (() => { const o = {}; for (const k in MARKET) for (const r of MARKET[k].rows) (o[r.n] ||= []).push(k); return o; })();
const COCOLS = [[0, 'Company', 19], [0, 'What it makes', 25], [0, 'Customers and deployments', 29], [0, 'Latest round', 17], [0, 'Links']];
const KD = { contract: [0, 'Contract'], deployment: [0, 'Deployed'], pilot: [0, 'Pilot'], intent: [0, 'Intent'], partner: [0, 'Joint project'], ended: [0, 'Ended'] };
const kd = k => `<span class="badge ${k === 'deployment' ? 'own' : k === 'contract' ? 'ext' : ''}">${X(KD[k])}</span>`;
/* the date is the month of the page that shows the status. A robot at work before 2025 may be gone by now, so the row says that nothing newer was found */
const aged = x => x.k === 'deployment' && (x.d || '') < '2025', when = x => (date(x.d) || ('no date on the page')) + (aged(x) ? `, <span class="nw">${('nothing newer found')}</span>` : '');
const cash = v => v >= 1000 ? '$' + num(v / 1000, 2) + ('B') : '$' + num(v, 1) + ('M');
const many = x => /, /.test(T(x)), backed = r => r.owner ? `${('Owner')}: ${X(r.owner)}` : r.lead ? `${many(r.lead) ? ('Investors') : ('Investor')}: ${X(r.lead)}` : r.inv ? `${('Backers include')}: ${X(r.inv)}` : '';
const listed = r => r && /IPO/.test(T(r.n)) && +(r.date || '').slice(0, 4) < 2016;
const roundC = r => { if (!r) return `<p class="mut sm nd">${('No public data found')}</p>`; if (listed(r)) return `<p><b>${('Public company')}</b></p><p class="mut sm">${('listed since')} ${r.date.slice(0, 4)}. ${src(r.src)}</p>`; const w = [r.usd ? X(r.n) : '', date(r.date)].filter(Boolean).join(', '), b = backed(r).replace(/Y Combinator/g, 'Y&nbsp;Combinator'); return `<p><b>${r.usd ? cash(r.usd) : X(r.n)}</b></p>${w || !b ? `<p class="mut sm">${w ? w + '. ' : ''}${src(r.src)}</p>` : ''}${b ? `<p class="sm">${b}. ${r.isrc ? src(r.isrc) : w ? '' : src(r.src)}</p>` : ''}`; };
const inM = n => INMARKET[n] ? `<p class="sm">${INMARKET[n].map(k => `<a href="#companies-${k}">${X(MARKET[k].n)}</a>`).join(', ')}</p>` : '';
/* the first city is the head office; a company with offices in two cities shows both */
const mapId = n => n.replace(/ \(.*\)$/, '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cities = (s, n) => { const [a, ...b] = String(s || '').split(' / '); return a ? `<p class="mut sm">${b.length ? `<b>${esc(a)}</b>, ${('head office')}<br>${b.map(esc).join('<br>')}` : esc(a)}</p>${SPOT[n] ? `<p class="sm"><a href="#map-${mapId(n)}">${('On the map')}</a></p>` : ''}` : ''; };
const coRow = c => {
  const v = CODATA[c[0]] || {}, d = v.dep || [];
  return [`<b class="cob">${esc(c[0])}</b>${cities(v.hq || c[1], c[0])}${v.note ? `<p class="sm">${X(v.note)} ${src(v.noteSrc)}</p>` : ''}`,
    `<p><b class="w5">${X(c[3])}.</b> ${X(c[4])}</p><p class="sm"><a href="#layers-${c[2]}">${X(LAYERS[c[2]].n)}</a></p>${MAKERS[c[0]] ? `<p class="mut sm">${('In 3D')}: ${in3D(c[0])}</p>` : ''}${inM(c[0])}${c[0] === 'TDK' ? `<p class="sm"><a href="#companies-tdk">${('All TDK sensors with prices')}</a></p>` : ''}`,
    d.length ? d.slice(0, 2).map(x => `<p class="dp"><b>${X(x.b)}</b>${x.n ? `, ${X(x.n)}` : ''}<span class="mut sm">${X(KD[x.k])}, ${when(x)}. ${srcs(x)}</span></p>`).join('') : `<p class="mut sm nd">${('No named customers found')}</p>`,
    roundC(v.round), `<p class="lk">${src(c[7], c[7] === c[8] ? ('Source') : ('Website'))}</p>`];
};
const MKCOLS = [[0, 'Company', 22], [0, 'Robot or hand in 3D', 24], [0, 'What it does', 32], [0, 'Status', 12], [0, 'Links']];
const mkRow = m => [`<b class="cob">${esc(m.n)}</b>${cities(m.hq, m.n)}`, `<p>${in3D(m.n)}</p><p class="sm"><a href="#layers-${m.layer}">${X(LAYERS[m.layer].n)}</a></p>`, X(m.what), m.st ? X(m.st) : '', `<p class="lk">${src(m.url, ('Source'))}</p>`];
const PMCOLS = [[0, 'Who makes it', 18], [0, 'What exactly', 24], [0, 'Whose robots use it', 24], [0, 'Example and price', 18], [0, 'Where to buy and who to ask']];
const pmRow = r => [`<b class="cob">${esc(r.n)}</b>${cities(r.hq, r.n)}${r.pg ? `<p class="sm"><a href="#${r.pg}">${('All sensors from')} ${esc(r.n)}</a></p>` : ''}`, X(r.what),
  r.robots && r.robots.length ? r.robots.slice(0, 4).map(q => `<p class="dp"><b>${esc(q[0])}</b>${q[1] ? `<span class="sm">${X(q[1])}</span>` : ''}<span class="mut sm">${YES(q[3])}${q[4] ? ', ' + date(q[4]) : ''}. ${src(q[2])}</span></p>`).join('') : r.use ? `<p>${X(r.use)}</p>` : `<p class="mut sm">${('Not named publicly')}</p>`,
  r.ex ? `<p>${X(r.ex)}</p><p class="big">${r.price ? '$' + num(r.price, r.price < 100 ? 2 : 0) : r.eur ? '€' + num(r.eur, r.eur < 100 ? 2 : 0) : r.np ? ('See the site') : ('On request')}</p>${r.pn ? `<p class="mut sm">${X(r.pn)}</p>` : ''}` : '',
  `<p>${r.ask ? X(r.ask) : ''}</p>${r.small ? `<p class="sm">${('Sells small quantities')}</p>` : ''}<p class="lk">${r.buy ? src(r.buy, ('Buy or write')) : ''}${r.src && r.src !== r.buy ? src(r.src) : ''}</p>`];
const partChips = () => `<div class="cats pk" role="group" aria-label="${('Part')}"><button data-a="cp" data-v="" aria-pressed="${!S.cp}">${('All companies')}</button>${Object.keys(MARKET).map(k => `<button data-a="cp" data-v="${k}" aria-pressed="${S.cp === k}">${X(MARKET[k].n)} <small>${MARKET[k].rows.length}</small></button>`).join('')}</div>`;
const coTotal = () => new Set([...CO, ...MORE.map(m => m.n), ...Object.keys(INMARKET)]).size;
function companies() {
  if (S.cp === 'tdk') return tdkPage();
  if (S.cp) return partMarket(S.cp);
  const n = coTotal();
  return band((`${n} companies`), ('Pick a part to see who makes it and where to buy it. Or search by name, product or city.'),
    `${partChips()}<div class="find"><input id="q" type="search" value="${esc(S.q)}" placeholder="${('Name, product, city, customer')}" aria-label="${('Search companies')}"><select id="cl" aria-label="${('Layer')}"><option value="0">${('All layers')}</option>${Object.entries(LAYERS).map(([i, l]) => `<option value="${i}" ${+i === S.cl ? 'selected' : ''}>${X(l.n)}</option>`).join('')}</select><select id="cs" aria-label="${('Order')}">${[['new', 0, 'Newest rounds'], ['big', 0, 'Largest rounds'], ['az', 0, 'A to Z']].map(([v, a, b]) => `<option value="${v}" ${v === S.cs ? 'selected' : ''}>${(b)}</option>`).join('')}</select>${suggest('company', 0, 'Add your company')}</div>`)
  + `<div class="in" id="colist">${coList()}</div>`;
}
function partMarket(k) {
  const m = MARKET[k], gs = m.groups || [['', null]], P = PARTS[k], c = C[P ? P.comp : m.comp], rb = ROBOTS.filter(r => [k, ...Object.keys(MKEY).filter(x => MKEY[x] === k)].some(x => r.parts[x]));
  return band(X(m.h), X(m.d), partChips() + `<div class="btns">${c ? `<a class="btn" href="#parts-${c.id}">${('Look inside')}</a>` : ''}${suggest('company', 0, 'Add a maker')}</div>`)
  + `<div class="in">${m.guide ? `<h2>${('What to know before you buy')}</h2><dl class="gd">${m.guide.map(g => `<div><dt>${X(g[0])}</dt><dd>${X(g[1])} ${src(g[2])}</dd></div>`).join('')}</dl>` : ''}
  ${gs.map(([g, t, d]) => { const a = m.rows.filter(r => !g || r.g === g); return a.length ? `${t ? `<h2 style="margin-top:44px">${X(t)} <span class="cnt">${a.length}</span></h2>${d ? `<p class="lead">${X(d)}</p>` : ''}` : ''}${tbl(PMCOLS, a.map(pmRow), 'pm')}` : ''; }).join('')}
  ${m.known ? `<h2 style="margin-top:44px">${('Whose battery is in which robot')} <span class="cnt">${m.known.length}</span></h2>${tbl([[0, 'Robot', 22], [0, 'Who supplies it', 26], [0, 'What is known']], m.known.map(r => [`<b class="cob">${esc(r[0])}</b><p class="mut sm">${esc(r[1])}</p>`, r[2] ? `<b>${esc(r[2])}</b><p class="mut sm">${YES(r[3])}</p>` : `<span class="mut">${('not named')}</span>`, `${X(r[4])} ${src(r[5])}`]))}` : rb.length ? `<h2 style="margin-top:44px">${('What is known about the 12 robots')}</h2>${tbl([[0, 'Robot', 22], [0, 'Who supplies it', 26], [0, 'What is known']], rb.map(r => { const x = [k, ...Object.keys(MKEY)].find(q => r.parts[q] && mkey(q) === k), p = r.parts[x]; return [`<a class="cob" href="#robots-${r.id}-${x}">${mname(r)}</a>`, `<span class="nw"><i class="dot ${kind(p)}"></i> ${esc(supplier(p))}</span>${p.c === 'o' ? `<p class="mut sm">${('another version')}</p>` : p.s && p.c === 'r' ? `<p class="mut sm">${('press report')}</p>` : ''}`, `${X(p.w)} ${srcs(p)}`]; }))}` : ''}
  <p class="mut sm" style="margin-top:18px">${('Prices checked 23 December 2026, without tax and shipping. No named customer does not mean there is none.')}</p></div>`;
}
function coList() {
  const q = S.q.trim().toLowerCase(), hit = COMPANIES.filter(c => (!S.cl || c[2] === S.cl) && (!q || (c.slice(0, 5).flat(2).join(' ') + JSON.stringify(CODATA[c[0]] || '') + (MAKERS[c[0]] ? MAKERS[c[0]].items.flat(2).join(' ') : '')).toLowerCase().includes(q)));
  const more = MORE.filter(m => (!S.cl || m.layer === S.cl) && (!q || [m.n, m.hq, m.items, m.what].flat(3).join(' ').toLowerCase().includes(q)));
  const parts = S.cl ? [] : Object.entries(MARKET).flatMap(([k, m]) => m.rows.filter(r => !CO.has(r.n) && !MAKERS[r.n] && (!q || [r.n, r.hq, r.what, r.ex, m.n, (r.robots || []).map(x => x[0])].flat(3).join(' ').toLowerCase().includes(q))).map(r => [k, r]));
  const seen = {}; for (const [k, r] of parts) (seen[r.n] ||= { r, ks: [] }).ks.push(k);
  const pa = Object.values(seen), top = (a, b) => (b.toLowerCase() === q) - (a.toLowerCase() === q);
  const rd = c => { const r = (CODATA[c[0]] || {}).round; return r && !listed(r) ? r : {}; };
  if (S.cs === 'az') hit.sort((a, b) => a[0].localeCompare(b[0])); else if (S.cs === 'big') hit.sort((a, b) => (rd(b).usd || 0) - (rd(a).usd || 0)); else hit.sort((a, b) => (rd(b).date || '').localeCompare(rd(a).date || ''));
  if (q) { hit.sort((a, b) => top(a[0], b[0])); more.sort((a, b) => top(a.n, b.n)); pa.sort((a, b) => top(a.r.n, b.r.n)); }
  const n = hit.length + more.length + pa.length, cut = S.cm < n && hit.length > S.cm;
  const A = hit.length ? tbl(COCOLS, (cut ? hit.slice(0, S.cm) : hit).map(coRow), 'co') + (cut ? `<div class="btns"><button class="btn" data-a="coall">${(`Show all ${n}`)}</button></div>` : '') : '';
  const B = !cut && more.length ? `<h2 class="cosub">${('Makers of robots and hands')} <span class="cnt">${more.length}</span></h2>${tbl(MKCOLS, more.map(mkRow), 'co')}` : '';
  const P = !cut && pa.length ? `<h2 class="cosub">${('Makers of parts')} <span class="cnt">${pa.length}</span></h2>${tbl([[0, 'Company', 22], [0, 'Parts', 20], [0, 'What exactly', 42], [0, 'Links']], pa.map(({ r, ks }) => [`<b class="cob">${esc(r.n)}</b>${cities(r.hq, r.n)}`, [...new Set(ks)].map(k => `<a href="#companies-${k}">${X(MARKET[k].n)}</a>`).join(', '), X(r.what), `<p class="lk">${src(r.buy, ('Buy or write'))}</p>`]), 'co')}` : '';
  const exact = q && (more.some(m => m.n.toLowerCase() === q) ? B + A + P : pa.some(p => p.r.n.toLowerCase() === q) ? P + A + B : '');
  return `<p class="mut" aria-live="polite">${n ? cut ? (`Showing ${S.cm} of ${n}`) : (`${n} ${n === 1 ? 'company' : 'companies'}`) : ('Nothing found. Try a shorter word or choose “All layers”.')}</p>${exact || A + B + P}`;
}

/* ---------- contracts and deployments ---------- */
const ALLDEP = Object.entries(CODATA).flatMap(([s, v]) => (v.dep || []).filter(x => !x.o).map(x => ({ s, l: (COMPANIES.find(c => c[0] === s) || [])[2], ...x }))).sort((a, b) => (b.d || '').localeCompare(a.d || ''));
function contracts() {
  const cnt = k => ALLDEP.filter(x => (!k || x.k === k) && (!S.clay || x.l === S.clay)).length, a = ALLDEP.filter(x => (!S.ck || x.k === S.ck) && (!S.clay || x.l === S.clay)), sh = a.slice(0, S.cn);
  const cols = [[0, 'Company', 17], [0, 'Customer or partner', 17], [0, 'What exactly', 29], [0, 'Scale', 14], [0, 'Status', 12], [0, 'When']];
  return band(('Contracts and deployments'), (`${ALLDEP.length} entries with sources: which robotics company sold what, to whom and at what scale.`),
    `<ul class="tops">${TOPDEALS.map(t => `<li><b>${X(t[0])}</b><p>${X(t[1])} ${src(t[2])}</p></li>`).join('')}</ul>`)
  + `<div class="in"><div class="ctl2 one"><div class="cats" role="group" aria-label="${('Status')}">${['', ...Object.keys(KD)].map(k => `<button data-a="ck" data-v="${k}" aria-pressed="${S.ck === k}">${k ? X(KD[k]) : ('All')} <small>${cnt(k)}</small></button>`).join('')}</div>
    <select id="clay" aria-label="${('Layer')}"><option value="0">${('All layers')}</option>${Object.entries(LAYERS).map(([i, l]) => `<option value="${i}" ${+i === S.clay ? 'selected' : ''}>${X(l.n)}</option>`).join('')}</select>${suggest('contract', 0, 'Add a contract')}</div>
  <p class="foot">${('<b>Contract</b>: a signed deal or an announced order. <b>Deployed</b>: the system already does daily work for the customer. <b>Pilot</b>: a limited trial. <b>Intent</b>: the customer wants to buy (a memorandum, a letter of intent, a preorder), but there is no firm order. <b>Joint project</b>: shared development, not a sale. <b>Ended</b>: the job is done, or the customer moved to another system or closed that business. Scale comes from the source, a dash means it was not named. The date is the month of the source. Cloud contracts that have nothing to do with robots are left out.')}</p>
  ${sh.length ? tbl(cols, sh.map(x => [`<button class="cob" data-a="co" data-v="${esc(x.s)}">${esc(x.s)}</button><p class="mut sm">${x.l ? X(LAYERS[x.l].n) : ''}</p>`, `<b>${X(x.b)}</b>`, X(x.w), x.n ? `<b>${X(x.n)}</b>` : '<span class="nd">–</span>', kd(x.k), `<p>${date(x.d) || ('No date')}</p>${aged(x) ? `<p class="mut sm">${('nothing newer found')}</p>` : ''}<p class="sm">${srcs(x)}</p>`]), 'ct') : `<p class="mut">${('Nothing collected here yet.')}</p>`}
  ${a.length > sh.length ? `<div class="btns"><button class="btn" data-a="more">${(`Show all ${a.length}`)}</button></div>` : ''}</div>`;
}
/* ---------- Lean start: a first test bench for a few hundred dollars ---------- */
const LE = Object.fromEntries(LEAN.map(x => [x.id, x]));
const lcost = x => x.free ? ('Free') : x.price ? '$' + num(x.price, x.price < 100 && x.price % 1 ? 2 : 0) + (x.per ? ' ' + X(x.per) : '') : x.eur ? '€' + num(x.eur, x.eur < 100 && x.eur % 1 ? 2 : 0) : ('Depends on parts');
const llinks = x => `<p class="lk">${src(x.url, x.repo ? ('Code and designs') : ('Page'))}${x.buy && x.buy !== x.url ? src(x.buy, ('Buy')) : ''}${x.src && x.src !== x.url && x.src !== x.buy ? src(x.src, x.free ? ('Source') : ('Price source')) : ''}</p>`;
/* may a company earn money with it */
const LUSE = { yes: [0, 'Allowed in a product'], no: [0, 'Research only'], ask: [0, 'Check the terms'] };
const luse = x => x.use ? `<p><span class="badge ${x.use === 'yes' ? 'ext' : ''}">${X(LUSE[x.use])}</span></p>` : '';
const LCOL = {
  hw: [[0, 'What it is', 24], [0, 'Price', 18], [0, 'What you can test', 34], [0, 'Designs and shop']],
  sw: [[0, 'Name', 22], [0, 'What it is for', 34], [0, 'Terms', 20], [0, 'Links']],
};
const lrow = {
  hw: x => [`<h3>${X(x.n)}</h3><p class="mut">${X(x.maker)}</p>`, `<p class="big">${lcost(x)}</p>${x.covers ? `<p class="mut sm">${X(x.covers)}</p>` : ''}`, `<p>${X(x.what)}</p>${x.fact ? `<p class="mut sm">${X(x.fact)}</p>` : ''}`, llinks(x)],
  sw: x => [`<h3>${X(x.n)}</h3><p class="mut">${X(x.maker)}</p>`, `<p>${X(x.what)}</p>${x.fact ? `<p class="mut sm">${X(x.fact)}</p>` : ''}`, `${luse(x)}${x.lic ? `<p class="mut sm">${X(x.lic)}</p>` : ''}${!x.free && x.price ? `<p><b>${lcost(x)}</b></p>` : ''}`, llinks(x)],
};
const setSum = s => s.items.reduce((a, [id, q]) => a + (LE[id].price || 0) * (q || 1), s.extra ? s.extra[1] : 0);
function lean() {
  const kit = ([id, q]) => { const x = LE[id]; return `<li><a href="${esc(x.buy || x.url)}" target="_blank" rel="noopener">${X(x.n)}${q > 1 ? ' × ' + q : ''}</a><span>${x.free ? ('free') : '$' + num(x.price * (q || 1), 0)}</span></li>`; };
  return band(('Start for a few hundred dollars'), ('You can run a first test at home. Designs, models and data are open, so you only pay for parts. Here are three sets to begin with.'),
    `<div class="kits">${LEANSETS.map(s => `<section><h2>${X(s.n)}</h2><p class="sum">$${num(setSum(s), 0)}</p><p>${X(s.why)}</p><ul>${s.items.map(kit).join('')}${s.extra ? `<li><a href="${esc(s.extra[2])}" target="_blank" rel="noopener">${X(s.extra[0])}</a><span>$${num(s.extra[1], 0)}</span></li>` : ''}</ul><h3>${('First test')}</h3><p>${X(s.first)}</p></section>`).join('')}</div><p class="mut sm kn">${X(LEANNOTE)}</p>`)
  + `<div class="in lean"><nav class="lj" aria-label="${('On this page')}">${LEANG.map(g => `<a href="#lean-${g.k}">${X(g.s)}</a>`).join('')}</nav>${LEANG.map(g => { const a = LEAN.filter(x => g.g.includes(x.g)); return `<section id="lean-${g.k}"><h2>${X(g.n)} <span class="cnt">${a.length}</span></h2><p class="lead">${X(g.d)}</p>${tbl(LCOL[g.t], a.map(lrow[g.t]), 'ln')}</section>`; }).join('')}
    <p class="mut sm" style="margin-top:24px">${('Prices checked 23 December 2026, without tax and shipping. Licences are summarised here, so read the full text before you sell a product.')}</p>
    <a class="wide1" href="#startup"><img src="${layPic('n-budget')}" width="200" height="150" alt=""><span><b>${('Once the test works: the team budget')}</b>${('How much money each layer takes for 6, 12 and 18 months')}</span></a></div>`;
}
/* the same door from other pages */
const leanDoor = () => `<a class="wide1 dl" href="#lean"><img src="${layPic('n-lean')}" width="200" height="150" alt=""><span><b>${('Lean start')}</b>${(`Open designs, models and data. The first set costs $${num(setSum(LEANSETS[0]), 0)}`)}</span></a>`;
/* ---------- News: what changed, why it matters, where it is written ---------- */
const NK = { money: [0, 'Money'], deal: [0, 'Deals'], model: [0, 'Models'], rule: [0, 'Rules'] };
const MONTHS = [[0, 'January'], [0, 'February'], [0, 'March'], [0, 'April'], [0, 'May'], [0, 'June'], [0, 'July'], [0, 'August'], [0, 'September'], [0, 'October'], [0, 'November'], [0, 'December']];
const day = s => `${+s.slice(8)} ${X(MONTHS[+s.slice(5, 7) - 1])}`;
const monday = s => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
const newsItem = n => `<article><p class="when"><time datetime="${n.d}">${day(n.d)}</time><span class="badge">${X(NK[n.k])}</span></p>
  <div><h3>${X(n.t)}</h3><p>${X(n.w)}</p><p class="why"><b>${('Why it matters')}</b>${X(n.y)}</p></div>
  <p class="nsrc"><a href="#layers-${n.l}">${X(LAYERS[n.l].n)}</a>${n.co.filter(c => CO.has(c)).map(c => `<button class="lnk" data-a="co" data-v="${esc(c)}">${esc(c)}</button>`).join('')}${src(n.src)}</p></article>`;
function news() {
  const a = NEWS.filter(n => !S.nk || n.k === S.nk), weeks = [...new Set(a.map(n => monday(n.d)))], cnt = k => NEWS.filter(n => !k || n.k === k).length;
  return band(('What is new in robotics'), (`In short: what happened and what it changes for those who build, buy or invest. Every item has a source. Updated ${day(NEWS_DATE)} ${NEWS_DATE.slice(0, 4)}.`),
    `<div class="ctl2 nf"><div class="cats" role="group" aria-label="${('Topic')}">${['', ...Object.keys(NK)].map(k => `<button data-a="nk" data-v="${k}" aria-pressed="${S.nk === k}">${k ? X(NK[k]) : ('All')} <small>${cnt(k)}</small></button>`).join('')}</div>${suggest('contract', 0, 'Send us your news')}</div>`)
  + `<div class="in news">${weeks.map(w => `<section><h2>${('Week of')} ${day(w)}</h2>${a.filter(n => monday(n.d) === w).map(newsItem).join('')}</section>`).join('')}</div>`;
}
PAGES.news = news;
ACT.nk = v => { S.nk = v; pageOnly(); };
/* three headlines on the first screen */
const newsRow = () => `<div class="lays-h nh"><div><h2>${('News')}</h2></div><a class="btn alt" href="#news">${('All news')}</a></div><div class="n3">${NEWS.filter(n => n.top).slice(0, 3).map(n => `<a href="${esc(n.src)}" target="_blank" rel="noopener"><small>${day(n.d)}, ${X(NK[n.k])}</small><b>${X(n.t)}</b></a>`).join('')}</div>`;
/* ---------- Events and start: always the last file ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a](b.dataset.v, b); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'ex') { S.ex = t.value / 100; t.style.setProperty('--v', t.value + '%'); if (S.tab === 'hands' && S.grasp !== 'open' && S.ex) ACT.grasp('open', 1); if (stage) { stage.explode(S.ex); if (S.tab === 'hands') insets(); layoutDue = true; } }
  if (t.id === 'q') { S.q = t.value; S.cm = 40; $('colist').innerHTML = coList(); }
  if (t.id === 'cs') { S.cs = t.value; S.cm = 40; $('colist').innerHTML = coList(); }
  if (t.id === 'cl') { S.cl = +t.value; S.cm = 40; $('colist').innerHTML = coList(); }
  if (t.id === 'clay') { S.clay = +t.value; S.cn = 40; setHash(); pageOnly(); }
  if (t.dataset.f) {                                     /* a budget cell: recount without redrawing the field being typed in */
    const e = (S.own[S.sl] ||= {})[t.dataset.r] ||= {}; e[t.dataset.f] = Math.max(0, +t.value || 0);
    const d = money(S.sl); $('mchart').innerHTML = moneyChart(d); $('kpi').innerHTML = kpi(d); $('undo').hidden = false;
    for (const r of d.rs) { const o = document.querySelector(`[data-s="${r.i}"]`); if (o) o.textContent = usd(r.sum); }
    document.querySelector('[data-fact=money]').textContent = FACT.money(S.sl); document.querySelectorAll('[data-t]').forEach(o => { o.textContent = big(d[o.dataset.t]); });
    const cv = document.querySelector('.cmp'); if (cv) cv.outerHTML = cmpView(S.sl);
  }
  if (t.id === 'tq') { S.tq = t.value; $('tlist').innerHTML = termList(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && is3D() && !S.quiz && selNow() && !document.querySelector('dialog[open]')) pick(null); });
addEventListener('hashchange', () => route());
/* chart hints follow the pointer, a tap or the keyboard */
const tip = e => {
  const m = e.target.closest && e.target.closest('[data-tip]'), box = m && m.closest('.mchart').querySelector('.tip');
  for (const t of document.querySelectorAll('.tip')) if (t !== box) t.hidden = true;
  if (!m) return;
  const [h, ...r] = m.dataset.tip.split('|'), c = m.closest('.mchart').getBoundingClientRect(), q = m.getBoundingClientRect();
  box.innerHTML = `<b>${esc(h)}</b>${r.map(x => `<span>${esc(x)}</span>`).join('')}`; box.hidden = false;
  box.style.left = Math.max(0, Math.min(c.width - box.offsetWidth, q.left - c.left + q.width / 2 - box.offsetWidth / 2)) + 'px'; box.style.top = Math.max(0, q.top - c.top - box.offsetHeight - 6) + 'px';
};
for (const ev of ['pointerover', 'focusin']) document.addEventListener(ev, tip);
let cw = CW(); addEventListener('resize', () => { if (CW() === cw) return; cw = CW(); if (document.querySelector('.mchart')) pageOnly(); });
new ResizeObserver(() => wireNet()).observe($('page'));
const theme = () => { shown = ''; keep(draw); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
if (!SITE) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
if (document.fonts) document.fonts.ready.then(() => { wireNet(); layoutDue = true; if (stage) stage.dirty = 6; });

function start(d) {
  let lang = null; try { lang = localStorage.getItem('atlas-lang'); } catch (e) { }
  if (lang === 'en' || lang === 'uk') S.lang = lang;
  if (SITE) S.lang = 'en';
  if (d && d.lang) Object.assign(S, d, { quiz: null });
  route(true);
  if (!location.hash.slice(1).includes('-')) playIntro();
  window.claude?.hot?.snapshot?.(() => ({ ...S, quiz: null }));
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}

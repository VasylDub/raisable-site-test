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

// Checks the atlas data before every update. Run from the folder that holds src/:
//   node src/site/check.js            data and page, a second or two
//   node src/site/check.js --links    also opens the sources of the news and of the rounds from the last 60 days
const fs = require('fs'), rd = f => fs.readFileSync(f, 'utf8'), CY = /[\u0400-\u04ff]/;
const OUT = fs.existsSync('raisable-site/robotics') ? 'raisable-site/robotics/' : '../';
const bad = [], note = [], err = m => bad.push(m), warn = m => note.push(m);
const D = {}; new Function('g', fs.readdirSync('src').filter(f => /^5.*\.js$/.test(f)).sort().map(f => rd('src/' + f)).join('\n') + ';Object.assign(g,{COMPANIES,CODATA,LAYERS,NEWS,NEWS_DATE,MARKET,SECTORS,ROBOTS,HANDS,COMPS,SPOT})')(D);
const names = new Set(D.COMPANIES.map(c => c[0])), days = (a, b) => (new Date(a) - new Date(b)) / 864e5;
/* every short text is a pair: Ukrainian first, English second */
const pair = (p, where) => { if (!Array.isArray(p) || p.length !== 2 || !p[0] || !p[1]) return err(`${where}: needs [ukrainian, english]`); if (CY.test(p[1])) err(`${where}: Cyrillic in the English text`); if (/—/.test(p.join(''))) err(`${where}: em dash`); };

/* news */
const seen = new Set();
D.NEWS.forEach((n, i) => {
  const w = `news ${n.d} "${(n.t || [])[1]}"`;
  if (!/^\d{4}-\d\d-\d\d$/.test(n.d) || isNaN(new Date(n.d))) err(`${w}: bad date`);
  if (n.d > D.NEWS_DATE) err(`${w}: later than NEWS_DATE`);
  if (i && n.d > D.NEWS[i - 1].d) err(`${w}: newest go first`);
  if (days(D.NEWS_DATE, n.d) > 62) err(`${w}: older than two months, take it out`);
  if (!['money', 'deal', 'model', 'rule'].includes(n.k)) err(`${w}: unknown topic ${n.k}`);
  if (!D.LAYERS[n.l]) err(`${w}: unknown layer ${n.l}`);
  for (const k of ['t', 'w', 'y']) pair(n[k], `${w} ${k}`);
  if (n.t && n.t[1].length > 90) err(`${w}: headline over 90 characters`);
  if (!/^https:\/\//.test(n.src || '')) err(`${w}: no source`);
  if (seen.has(n.src + n.t[1])) err(`${w}: twice`); seen.add(n.src + n.t[1]);
  for (const c of n.co) if (!names.has(c)) warn(`${w}: ${c} is not in the directory, so there is no link`);
});
if (D.NEWS.filter(n => n.top).length !== 3) err('three news items must have top: 1');

/* directory */
const twice = D.COMPANIES.map(c => c[0].toLowerCase()).filter((n, i, a) => a.indexOf(n) !== i);
if (twice.length) err('listed twice: ' + twice.join(', '));
for (const c of D.COMPANIES) {
  if (!D.LAYERS[c[2]]) err(`${c[0]}: unknown layer`);
  pair(c[3], `${c[0]} product`);
  const q = (D.CODATA[c[0]] || {}).round;
  if (q && q.usd && !q.src) err(`${c[0]}: a round with no source`);
  if (q && q.date && q.date.slice(0, 7) > D.NEWS_DATE.slice(0, 7)) err(`${c[0]}: the round is in the future`);
  if (q && q.usd && !q.lead && !q.inv && !q.owner && !/IPO|public|bought/i.test(q.n[1])) warn(`${c[0]}: no investor named`);
}

/* head offices: every company and every maker was looked up, and the map agrees with the directory. The record is src/map/offices.json: name, head office, page that proves it, day */
const OFF = JSON.parse(rd('src/map/offices.json')), TOWNS = Object.keys(new Function('return ' + rd('src/map/2-map.js').match(/const TOWN = (\{[\s\S]*?\});/)[1])());
const HQOF = Object.fromEntries(D.COMPANIES.map(c => [c[0], (D.CODATA[c[0]] || {}).hq || c[1] || '']));
for (const r of Object.values(D.SECTORS).flat()) if (r.maker || r.n) HQOF[r.maker || r.n] ??= r.hq || '';
for (const m of Object.values(D.MARKET)) for (const r of m.rows) HQOF[r.n] ??= r.hq || '';
for (const h of D.HANDS) HQOF[h.maker] ??= h.hq || '';
const NICK1 = { 'Figure AI': 'Figure', '1X Technologies': '1X', 'Sunday Robotics': 'Sunday' };   /* the same company under a longer name */
for (const c of Object.keys(HQOF).filter(n => !(n in NICK1)).map(n => [n])) {
  const o = OFF[c[0]], hq = HQOF[c[0]], bay = hq.split(/ \/ | and /).filter(s => / CA$/.test(s)).map(s => s.replace(/, CA$/, '')).filter(s => TOWNS.includes(s));
  if (!o) { err(`${c[0]}: nobody checked the head office, add it to src/map/offices.json`); continue; }
  if (o.hq !== hq) err(`${c[0]}: the atlas says "${hq}", the checked record says "${o.hq}"`);
  if (!o.src && !o.open) err(`${c[0]}: no source for the head office`);
  if (bay.length && !D.SPOT[c[0]] && !Object.keys(D.SPOT).some(n => c[0].startsWith(n + ' '))) err(`${c[0]}: has an office in ${bay[0]} but is not on the map`);
}
for (const n in D.SPOT) {
  const s = D.SPOT[n];
  if (!(n in HQOF)) err(`map: ${n} is not in the atlas`);
  if (!TOWNS.includes(s.c)) err(`map: ${n}: unknown city ${s.c}`);
  if (!(HQOF[n] || '').split(/ \/ | and /).some(x => x === s.c + ', CA')) err(`map: ${n} stands in ${s.c}, the directory says "${HQOF[n]}"`);
  if (!/^https:\/\//.test(s.src || '')) err(`map: ${n}: no source for the office`);
}

/* small pictures of the picker */
const pics = new Set(fs.readdirSync('src/pics/t')), live = OUT + 'assets/img/atlas/t', site = fs.existsSync(OUT + 'atlas/index.html') ? new Set(fs.existsSync(live) ? fs.readdirSync(live) : []) : pics;
for (const id of new Set([...D.ROBOTS.map(r => 'r' + r.id), ...Object.values(D.SECTORS).flat().map(x => 't' + x.shape), ...D.COMPS.map(c => 'c' + c.id), ...D.HANDS.map(h => 'h' + h.id)])) if (!pics.has(id + '.webp')) err(`no small picture ${id}.webp: run src/pics/thumbs.js, then build-site.sh`); else if (!site.has(id + '.webp')) err(`${id}.webp is not on the site yet: run build-site.sh`);

/* the page that was built, and the numbers written by hand on the Robotics page */
const page = OUT + 'atlas/index.html';
if (fs.existsSync(page)) {
  const m = rd(page).match(/(\d+) robots in 3D, (\d+) companies, (\d+) deployments/);
  if (!m) err('no counts on the atlas page');
  else { const h = rd(OUT + 'index.html').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); for (const [v, t] of [[m[1], 'robots'], [m[2], 'companies'], [m[3], 'deployments']]) if (!new RegExp(`${v}[^\\d]{0,24}${t}`, 'i').test(h)) err(`robotics/index.html: write ${v} ${t}`); }
  for (const f of ['atlas-data.js', 'atlas.js']) if (CY.test(rd(OUT + 'assets/js/' + f))) err(`${f}: Cyrillic on the English site`);
  if (!rd(page).includes(D.NEWS[0].t[1].replace(/&/g, '&amp;'))) err('the site is older than the news: run build-site.sh');
}

async function links() {
  const u = new Set(D.NEWS.map(n => n.src));
  for (const n in D.CODATA) { const q = D.CODATA[n].round; if (q && q.src && q.date && days(D.NEWS_DATE, q.date + (q.date.length < 10 ? '-28' : '')) < 60) u.add(q.src); }
  const list = [...u]; let i = 0;
  await Promise.all(Array.from({ length: 10 }, async () => {
    while (i < list.length) {
      const x = list[i++];
      try { const r = await fetch(x, { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'Mozilla/5.0' } }); if ([404, 410].includes(r.status)) err(`${r.status} ${x}`); else if (!r.ok) warn(`${r.status} ${x} (open it by hand)`); }
      catch (e) { warn(`no answer: ${x}`); }
    }
  }));
  console.log(list.length, 'sources opened');
}
(async () => {
  if (process.argv.includes('--links')) await links();
  if (note.length) console.log('Look at these:\n  ' + note.join('\n  '));
  console.log(bad.length ? 'FIX:\n  ' + bad.join('\n  ') : `OK: ${D.NEWS.length} news, ${D.COMPANIES.length} companies in the directory`);
  process.exit(bad.length ? 1 : 0);
})();

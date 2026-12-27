// src/ -> raisable-site/robotics/atlas (English only, Raisable design)
const fs = require('fs'), strip = require('./strip.js'), rd = f => fs.readFileSync(f, 'utf8'), OUT = fs.existsSync('raisable-site/robotics') ? 'raisable-site/robotics/' : '../', CY = /[\u0400-\u04ff]/;
const all = fs.readdirSync('src').filter(f => f.endsWith('.js') && !['52-layer-pics.js', '52-thumbs.js'].includes(f)).sort(), odd = [];
const pack = re => all.filter(f => re.test(f)).map(f => { let s = rd('src/' + f); if (f === '60-ui.js') s = s.replace('const SITE = false;', 'const SITE = true;'); const [b, o] = strip(s, f); odd.push(...o); return b.trim(); }).join('\n') + '\n';
const J = { '3d': pack(/^[1-4]/), data: pack(/^5/), ui: pack(/^6/) };
const note = '/* Robotics Industry Atlas, built from its source files. Data checked on 23 December 2026 */\n';
fs.mkdirSync(OUT + 'atlas', { recursive: true });
fs.writeFileSync(OUT + 'assets/js/atlas-3d.js', note + J['3d']);
fs.writeFileSync(OUT + 'assets/js/atlas-data.js', note + J.data);
fs.writeFileSync(OUT + 'assets/js/atlas.js', note + '{\n' + J.ui + '}\n');
{ const [m, o] = strip(rd('src/map/2-map.js'), '2-map.js'); odd.push(...o); fs.writeFileSync(OUT + 'assets/js/atlas-map.js', '/* The Bay Area map of the Robotics Industry Atlas. Loaded only when the map is opened */\n' + rd('src/map/1-base.js') + m.trim() + '\n'); }
fs.copyFileSync('src/site/atlas-forms.js', OUT + 'assets/js/atlas-forms.js');
fs.mkdirSync(OUT + 'assets/img/atlas', { recursive: true }); for (const f of fs.readdirSync('src/pics').filter(f => f.endsWith('.webp'))) fs.copyFileSync('src/pics/' + f, OUT + 'assets/img/atlas/' + f);
fs.rmSync(OUT + 'assets/img/atlas/t', { recursive: true, force: true }); fs.cpSync('src/pics/t', OUT + 'assets/img/atlas/t', { recursive: true, filter: f => !/\.DS_Store$/.test(f) });   /* small pictures of the robots, parts and hands */
/* styles: atlas rules live inside .atlas, so they cannot touch the rest of the site */
let css = rd('src/style.css').split('\n').filter(l => !/^(:root|html|body)/.test(l)).join('\n');
const bad = css.match(/light-dark\([^)]*\)/g); if (bad) console.log('light-dark left', bad.length);
fs.writeFileSync(OUT + 'assets/css/atlas.css', rd('src/site/site.css').trim() + '\n\n.atlas {\n' + rd('src/site/theme.css').trim() + '\n' + css.trim() + '\n' + rd('src/map/map.css').trim() + '\n' + rd('src/site/tail.css').trim() + '\n}\n');
/* the page */
const g = {}; new Function('g', J.data + ';Object.assign(g,{ROBOTS,SECTORS,HANDS,COMPANIES,LAYERS,MARKET,CODATA,BUYS,NEWS,NEWS_DATE,FACTORIES})')(g);
const en = x => Array.isArray(x) ? x[1] : x, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const NICK = { 'Mobile Industrial Robots (Teradyne)': 'MiR', 'Figure AI': 'Figure', '1X Technologies': '1X', 'Sunday Robotics': 'Sunday' };
const names = new Map(); const add = (n, k) => { n = NICK[n] || n; if (!names.has(n)) names.set(n, k); };
for (const c of g.COMPANIES) add(c[0], en(g.LAYERS[c[2]].n)); for (const p in g.SECTORS) for (const x of g.SECTORS[p]) add(x.maker, 'Makers of robots'); for (const h of g.HANDS) add(h.maker, 'Makers of robot hands');
for (const k in g.MARKET) for (const r of g.MARKET[k].rows) add(r.n, 'Makers of parts');
const by = {}; for (const [n, k] of names) (by[k] ||= []).push(n);
const list = Object.entries(by).map(([k, a]) => `<h3>${esc(k)}</h3><p>${a.map(esc).join(', ')}</p>`).join('\n          ');
const deals = Object.values(g.CODATA).flatMap(v => v.dep || []).filter(d => !d.o && ['deployment', 'contract', 'pilot'].includes(d.k)).length, robots = new Set([...g.ROBOTS.map(r => en(r.maker) + en(r.name)), ...Object.values(g.SECTORS).flat().map(x => x.maker + en(x.n))]).size;
const idx = rd(OUT + 'index.html'), ga = idx.slice(idx.indexOf('  <!-- Google Analytics (GA4)'), idx.indexOf('  <script type="application/ld+json">')).replace("content_group: 'robotics'", "content_group: 'robotics_atlas'").trimEnd();
if (!ga.includes('robotics_atlas')) throw new Error('GA snippet not found');
const long = s => new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const V = { ROBOTS: robots, HANDS: g.HANDS.length, COMPANIES: names.size, DEALS: deals, DATE: '23 and 24 December 2026', ISO: g.NEWS_DATE, NEWS: long(g.NEWS_DATE), NEWSLIST: g.NEWS.map(n => `<li>${long(n.d)}. <a href="${esc(n.src)}" rel="noopener">${esc(en(n.t))}</a>. ${esc(en(n.w))}</li>`).join('\n          '), LIST: list, LAYERS: Object.values(g.LAYERS).map(l => `<option>${esc(en(l.n))}</option>`).join(''),
  KINDS: `<h2>Type of factory</h2><div>${Object.entries(g.FACTORIES).map(([k, f], i) => `<a href="#robots-factory-${k}"${i ? '' : ' aria-current="true"'}>${esc(en(f.n))} <small>${f.r.length}</small></a>`).join('')}</div><p>${esc(en(Object.values(g.FACTORIES)[0].d))}</p>`,
  THREE: 'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js', SRI1: 'sha384-vV17nr/rMaJqmeZkFUzXLpHdQ+ME5QHKdydaqqN+3Ga39RJlNrTatJxHwGV4ml2C', ORBIT: 'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js', SRI2: 'sha384-I0DMsfimAPIqWT8lF+oA997gRgdUi3jhidoTq3fN0zmn35smXZukD01FLnsPRU9i' };
const page = rd('src/site/page.html').replace('<!--GA-->', () => ga).replace(/%([A-Z]{2,}\d?)%/g, (m, k) => { if (!(k in V)) throw new Error('no value for ' + m); return V[k]; });
/* each file carries a short print of its content, so a reader never gets an old copy after an update */
const stamped = page.replace(/\.\.\/(assets\/(?:css|js)\/atlas[\w-]*\.(?:css|js))\?v=\w+/g, (m, f) => `../${f}?v=${require('crypto').createHash('md5').update(fs.readFileSync(OUT + f)).digest('hex').slice(0, 8)}`);
const before = fs.existsSync(OUT + 'atlas/index.html') ? rd(OUT + 'atlas/index.html') : '';
fs.writeFileSync(OUT + 'atlas/index.html', stamped);
/* the list of pages for search engines: the day of the atlas moves only when the atlas has changed */
const SM = OUT + '../sitemap.xml'; if (before !== stamped && fs.existsSync(SM)) fs.writeFileSync(SM, rd(SM).replace(/(robotics\/atlas\/<\/loc><lastmod>)[\d-]+/, '$1' + new Date().toLocaleDateString('sv')));
for (const f of ['atlas/index.html', 'assets/js/atlas-3d.js', 'assets/js/atlas-data.js', 'assets/js/atlas.js', 'assets/js/atlas-map.js', 'assets/js/atlas-forms.js', 'assets/css/atlas.css']) { const s = rd(OUT + f); console.log(f, Math.round(s.length / 1024) + ' KB', CY.test(s) ? 'CYRILLIC: ' + s.match(/.{20}[\u0400-\u04ff]+.{20}/)?.[0] : ''); }
if (odd.length) console.log('check these:', odd.slice(0, 10));
console.log(V.ROBOTS, 'robots', V.COMPANIES, 'companies', V.DEALS, 'deals');

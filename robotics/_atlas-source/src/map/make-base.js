// Turns raw OpenStreetMap answers into a small base map of the Bay Area: node src/site/map/base.js <folder with json> <out.js>
// Units: 1 = 4 m, Mercator, origin at the north-west corner. Lines are packed as polyline strings.
const fs = require('fs'), [, , IN, OUT] = process.argv, rd = f => JSON.parse(fs.readFileSync(IN + '/' + f + '.json', 'utf8')).elements;
const S = 37.05, W = -123.08, N = 38.08, E = -121.52, R = 6378137, rad = Math.PI / 180, k = Math.cos((S + N) / 2 * rad) / 4;
const mx = lon => R * lon * rad * k, my = lat => R * Math.log(Math.tan(Math.PI / 4 + lat * rad / 2)) * k, X0 = mx(W), Y0 = my(N);
const P = p => [mx(p.lon) - X0, Y0 - my(p.lat)], BW = mx(E) - X0, BH = Y0 - my(S);
const geom = e => (e.geometry || []).filter(Boolean).map(P);
const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return a / 2; };
/* Douglas-Peucker without recursion */
function simp(p, t) {
  if (p.length < 3) return p; const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]]; t *= t;
  while (st.length) { const [a, b] = st.pop(); let m = 0, mi = 0; const [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, l = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) { const u = l ? Math.max(0, Math.min(1, ((p[i][0] - ax) * dx + (p[i][1] - ay) * dy) / l)) : 0, x = p[i][0] - ax - u * dx, y = p[i][1] - ay - u * dy, d = x * x + y * y; if (d > m) { m = d; mi = i; } }
    if (m > t) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return p.filter((_, i) => keep[i]);
}
/* join pieces that share an end; only where exactly two pieces meet, so junctions stay */
function join(ls) {
  const key = p => Math.round(p[0] * 8) + ',' + Math.round(p[1] * 8), at = new Map(), dead = new Set(), out = [];
  ls.forEach((l, i) => { for (const p of [l[0], l[l.length - 1]]) { const q = key(p); at.has(q) ? at.get(q).push(i) : at.set(q, [i]); } });
  const next = (q, i) => { const a = at.get(q); if (!a || a.length !== 2) return -1; const j = a[0] === i ? a[1] : a[0]; return j === i || dead.has(j) ? -1 : j; };
  ls.forEach((l, i) => { if (dead.has(i)) return; dead.add(i); let c = l.slice();
    for (const end of [1, 0]) for (let at1 = i; ;) { const q = key(end ? c[c.length - 1] : c[0]), j = next(q, at1); if (j < 0) break; dead.add(j); let m = ls[j]; if (end) { if (key(m[0]) !== q) m = m.slice().reverse(); c = c.concat(m.slice(1)); } else { if (key(m[m.length - 1]) !== q) m = m.slice().reverse(); c = m.concat(c.slice(1)); } at1 = j; }
    out.push(c); });
  return out;
}
/* pieces of a line inside the frame */
const inside = p => p[0] >= 0 && p[1] >= 0 && p[0] <= BW && p[1] <= BH;
function cut(a, b) { let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]]; for (const [p, q] of [[-d[0], a[0]], [d[0], BW - a[0]], [-d[1], a[1]], [d[1], BH - a[1]]]) { if (!p) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } } return [t0, t1].map(t => [a[0] + t * d[0], a[1] + t * d[1]]); }
function clip(l) { const out = []; let c = null; for (let i = 1; i < l.length; i++) { const s = cut(l[i - 1], l[i]); if (!s) { c = null; continue; } if (!c || !inside(l[i - 1])) out.push(c = [s[0]]); c.push(s[1]); if (!inside(l[i])) c = null; } return out.filter(l => l.length > 1); }
/* polygon against the frame */
function clipRing(r) { for (const [f, x] of [[p => p[0] >= 0, 0], [p => p[0] <= BW, 1], [p => p[1] >= 0, 2], [p => p[1] <= BH, 3]]) { const o = []; for (let i = 0; i < r.length; i++) { const a = r[(i + r.length - 1) % r.length], b = r[i], A = f(a), B = f(b); if (A !== B) { const v = x < 2 ? 0 : 1, lim = [0, BW, 0, BH][x], t = (lim - a[v]) / (b[v] - a[v]); o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } if (B) o.push(b); } r = o; if (!r.length) return r; } return r; }
/* coast: water lies to the right of every line, so closed water shapes are built by walking the frame clockwise */
function sea() {
  const ls = join(rd('coast').filter(e => e.geometry).map(geom)), rings = [], open = [];
  for (const l of ls) { const closed = Math.hypot(l[0][0] - l[l.length - 1][0], l[0][1] - l[l.length - 1][1]) < 1; if (closed && l.every(inside)) rings.push(l); else open.push(...clip(closed ? l : l)); }
  const per = p => p[1] <= .5 ? p[0] : p[0] >= BW - .5 ? BW + p[1] : p[1] >= BH - .5 ? BW + BH + (BW - p[0]) : 2 * BW + BH + (BH - p[1]), T = 2 * (BW + BH), corners = [[BW, [BW, 0]], [BW + BH, [BW, BH]], [2 * BW + BH, [0, BH]], [T, [0, 0]]];
  const edge = p => p[0] < .6 || p[1] < .6 || p[0] > BW - .6 || p[1] > BH - .6, lost = open.filter(l => !edge(l[0]) || !edge(l[l.length - 1])); if (lost.length) console.log('coast pieces that do not reach the frame', lost.length, lost.map(l => l.length));
  const good = open.filter(l => !lost.includes(l)), used = new Set(), out = [];
  for (const s of good) { if (used.has(s)) continue; let ring = [], c = s; while (c && !used.has(c)) { used.add(c); ring = ring.concat(c); const b = per(c[c.length - 1]); let best = null, bd = 1e12; for (const g of good) { const d = (per(g[0]) - b + T) % T; if (d < bd) { bd = d; best = g; } } for (const [q, p] of corners.concat(corners.map(([q, p]) => [q + T, p]))) if (q > b && q < b + bd) ring.push(p); c = best; } out.push(ring); }
  return { water: out, islands: rings };
}
const pack = l => { let s = '', x = 0, y = 0; for (const p of l) { const a = Math.round(p[0]), b = Math.round(p[1]); for (let v of [a - x, b - y]) { v = v < 0 ? ~(v << 1) : v << 1; while (v >= 32) { s += String.fromCharCode((32 | v & 31) + 63); v >>= 5; } s += String.fromCharCode(v + 63); } x = a; y = b; } return s; };
const uniq = l => l.filter((p, i) => !i || Math.round(p[0]) !== Math.round(l[i - 1][0]) || Math.round(p[1]) !== Math.round(l[i - 1][1]));
const lines = (ls, t, min) => join(ls.filter(l => l.length > 1)).flatMap(clip).map(l => uniq(simp(l, t))).filter(l => { let d = 0; for (let i = 1; i < l.length; i++) d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return l.length > 1 && d >= min; });
const polys = (rs, t, min) => rs.map(r => clipRing(r)).filter(r => r.length > 2 && Math.abs(area(r)) > min).map(r => uniq(simp(r.concat([r[0]]), t))).filter(r => r.length > 3);
const rel = e => join((e.members || []).filter(m => m.role !== 'inner' && m.geometry).map(m => m.geometry.filter(Boolean).map(P)).filter(l => l.length > 1)).filter(l => Math.hypot(l[0][0] - l[l.length - 1][0], l[0][1] - l[l.length - 1][1]) < 3);
const km2 = 1e6 / 16, c = sea(), roads = rd('roads'), hw = (a, ...t) => a.filter(e => t.includes(e.tags.highway) && e.geometry).map(geom);
const sfbox = p => p.lat > 37.705 && p.lat < 37.812 && p.lon > -122.52 && p.lon < -122.355;
const lakes = rd('water').flatMap(e => e.type === 'way' ? [geom(e)] : rel(e)), park = rd('parks').filter(e => e.geometry), rail = rd('rail').filter(e => e.geometry && !['yard', 'siding', 'spur'].includes(e.tags.service));
const O = {
  w: Math.round(BW), h: Math.round(BH), k: [W, N, +k.toFixed(9)],
  sea: polys(c.water, 1.6, km2 * .02), isle: polys(c.islands, 1.6, km2 * .012), lake: polys(lakes, 2.4, km2 * .2),
  park: [...polys(park.filter(e => !sfbox(e.geometry.find(Boolean))).map(geom), 5, km2 * .6), ...polys(park.filter(e => sfbox(e.geometry.find(Boolean))).map(geom), 1.8, km2 * .02)],
  mw: lines(hw(roads, 'motorway'), 2, 60), pr: lines(hw(roads, 'trunk', 'primary'), 2.6, 90), sc: lines(hw(rd('sec'), 'secondary'), 3.2, 160),
  st: lines(hw(rd('sf'), 'secondary', 'tertiary', 'residential', 'unclassified').filter(l => l.some(p => p[0] > mx(-122.447) - X0)), 1.6, 30),
  rl: lines(rail.filter(e => /caltrain|peninsula|bart|bay area rapid|coast sub/i.test(JSON.stringify(e.tags))).map(geom), 2.5, 200), rw: lines(rd('air').filter(e => e.geometry).map(geom), 1, 60)
};
const st = rd('stations').filter(e => e.tags.name && /caltrain|bart|bay area rapid/i.test((e.tags.network || '') + (e.tags.operator || '')) && !/people mover|airtrain/i.test(JSON.stringify(e.tags))), seen = {};
O.stn = st.map(e => [e.tags.name.replace(/ (Station|Caltrain|BART).*$/, ''), ...P(e).map(Math.round), /caltrain|peninsula/i.test((e.tags.network || '') + (e.tags.operator || '')) ? 1 : 0]).filter(s => !seen[s[0] + s[3]] && (seen[s[0] + s[3]] = 1) && s[1] > 0 && s[2] > 0 && s[1] < BW && s[2] < BH);
const cnt = {}, dump = { ...O }; for (const q of ['sea', 'isle', 'lake', 'park', 'mw', 'pr', 'sc', 'st', 'rl', 'rw']) { const s = O[q].map(pack).join(' '); cnt[q] = [O[q].length, O[q].reduce((a, l) => a + l.length, 0), Math.round(s.length / 1024) + ' KB']; dump[q] = s; }
fs.writeFileSync(OUT, '/* Base map of the San Francisco Bay Area. Map data © OpenStreetMap contributors, ODbL. Built by src/site/map/base.js */\nconst BAY = ' + JSON.stringify(dump) + ';\n');
console.log(cnt, O.w, O.h, O.stn.length, 'stations', Math.round(fs.statSync(OUT).size / 1024) + ' KB', require('zlib').gzipSync(fs.readFileSync(OUT)).length >> 10, 'KB gz');

/* Robotics Industry Atlas: the seam between the shell (app.js) and the classic module (classic/atlas*.js).
   One place for: who owns an address, where old addresses go, the two address grammars, the menu groups,
   the lazy loading of the classic files and of the 3D engine, and the search rows of the classic views.
   Loaded before app.js. The whole file is one function: the only names it leaves behind are
   window.atlasHost and the counter window.atlasBusy. In Node it is a module (for tests). */
(function () {
  'use strict';
  const W = typeof window === 'object' ? window : globalThis, DOC = typeof document === 'object' ? document : null;

  /* ---------- 1. Who owns an address ---------- */
  /* v is the first piece of an address, before any "--". The classic module draws these, the shell draws the rest. */
  const CLASSIC = /^(robots|hands|inside|layers|models|map|suppliers|funders|market|startup|lean|terms)(-|$)/;
  const isClassic = v => CLASSIC.test(String(v || ''));
  /* views with a 3D stage: only these need three.js and the engine */
  const is3D = v => /^(robots|hands|inside)(-|$)/.test(String(v || ''));

  /* ---------- 2. Names the classic knows, kept here only as a fallback for core.json (places, ftypes, cx) ---------- */
  const PL = { factory: 'Factory', warehouse: 'Warehouse', home: 'Home', lab: 'Lab', plant: 'Industrial site', street: 'Street', air: 'Air' },
    FT = { auto: 'Automotive', chips: 'Boards and chips', servers: 'Data centers', metal: 'Metal and machinery', food: 'Food' },
    CO = { actuator: 'Rotary actuator', harmonic: 'Strain wave gear', screw: 'Linear actuator', hand: 'Dexterous hand', gripper: 'Two-finger gripper', vacuum: 'Vacuum gripper', camera: 'Depth camera', lidar: 'Lidar', imu: 'Inertial sensor (IMU)', encoder: 'Angle sensor (encoder)', tactile: 'Touch sensor', compute: 'Onboard computer', battery: 'Battery' },
    MK = { battery: 'Batteries', compute: 'Computers', eyes: 'Cameras', lidar: 'Lidars', imu: 'Balance sensors', angle: 'Angle sensors', rotary: 'Motors and gears', drive: 'Wheels and drives', hands: 'Hands and grippers', touch: 'Touch and force', shell: 'Body and frame', radio: 'Connectivity', tdk: 'TDK sensors for robots' },
    BE = { horizon: 'π1 and task length', robolab: 'RoboLab-120', table30: 'RoboChallenge Table30', zero: 'RoboChallenge ZERO', arena: 'RoboArena', libero: 'LIBERO and LIBERO-Plus' },
    NAME = { place: PL, type: FT, comp: CO, guide: MK, bench: BE };
  const KIND = [['type', /^robots-factory-([a-z0-9]+)$/], ['place', /^robots-([a-z0-9]+)$/], ['comp', /^inside-([a-z0-9]+)$/], ['guide', /^market-([a-z0-9]+)$/], ['bench', /^models(?:--b-([a-z0-9]+))?$/]];
  const kindOf = k => /^place/i.test(k) ? 'place' : /^(f?types?|factor|halls?)/i.test(k) ? 'type' : /^(comp|inside|parts?$)/i.test(k) ? 'comp' : /^(guide|market)/i.test(k) ? 'guide' : /^bench/i.test(k) ? 'bench' : '';
  const hashOf = (kind, k) => kind === 'place' ? 'robots-' + k : kind === 'type' ? 'robots-factory-' + k : kind === 'comp' ? 'inside-' + k : kind === 'guide' ? 'market-' + k : 'models';
  const str = x => typeof x === 'string', bare = h => String(h == null ? '' : h).replace(/^#/, ''), obj = x => x && typeof x === 'object' && !Array.isArray(x);
  /* a list written as [{k, n, c}], [[k, n, c]], ['k'] or {k: {n, c}} or {k: 'name'}: always [{k, n, c, ...}] */
  const items = x => Array.isArray(x) ? x.map(i => Array.isArray(i) ? { k: i[0], n: i.find((s, j) => j && str(s)), c: i.find(s => typeof s === 'number') } : str(i) ? { k: i } : i).filter(i => obj(i) && (i.k != null || i.id != null))
    : obj(x) ? Object.entries(x).map(([k, v]) => obj(v) ? Object.assign({ k }, v) : { k, n: str(v) ? v : undefined, c: typeof v === 'number' ? v : undefined }) : [];
  /* core.cx, the search rows of places, factory types, components, buying guides and benchmarks. build.cjs writes
     [{t: kind, g: group, n: name, d: hint, h: address, w: words}]. Other shapes a build may write are read too:
     rows [group, name, hint, address, words], rows [name, hint, address, words], objects {n, w: hint, h, x: words}, lists by kind.
     Every item becomes {k: key, n: name, w: hint, x: words, c: count, h: address} */
  const seen = new WeakMap();
  function extra(D) {
    if (!obj(D)) return { place: [], type: [], comp: [], guide: [], bench: [] };
    if (seen.has(D)) return seen.get(D);
    const o = { place: [], type: [], comp: [], guide: [], bench: [] }, pk = new Set([...Object.keys(PL), ...items(D.places).map(p => String(p.k))]);
    const put = (h, n, w, x, c, k) => { h = bare(h); for (const [kind, re] of KIND) { const m = re.exec(h); if (!m) continue; if (kind === 'place' && !pk.has(m[1])) return; o[kind].push({ k: m[1] || (k != null ? String(k) : ''), n: str(n) ? n : '', w: str(w) ? w : '', x: str(x) ? x : '', c: typeof c === 'number' ? c : undefined, h }); return; } };
    const row = (r, kind) => {
      if (Array.isArray(r)) {
        const i = r.findIndex(s => str(s) && KIND.some(k => k[1].test(bare(s))));
        if (i >= 0) return put(r[i], r[i > 1 ? i - 2 : i ? 0 : 1], i > 1 ? r[i - 1] : i ? '' : r[2], r[i ? i + 1 : 3]);
        const named = !kind && str(r[0]) && kindOf(r[0]), kd = kind || named, a = named ? r.slice(1) : r;       /* [key, name, hint, count] in a list of one kind, or [kind, key, name, hint, count] */
        if (kd && a[0] != null) { const s = a.filter(str); put(hashOf(kd, a[0]), s[1], s[2], '', a.find(v => typeof v === 'number')); }
      } else if (obj(r)) {
        const k = r.k != null ? r.k : r.id, kd = kind || kindOf(String(r.g || r.kind || r.t || '')), h = r.h || r.hash || r.href || (kd && k != null ? hashOf(kd, k) : '');
        const d = r.d != null ? r.d : r.hint;                                /* core.cx writes {d: hint, w: words}; the shell's own rows are {w: hint, x: words} */
        if (h) put(h, r.n || r.name, d != null ? d : r.w, r.x || r.words || (d != null ? r.w : ''), r.c, k);
      } else if (str(r) && kind) put(hashOf(kind, r));
    };
    if (Array.isArray(D.cx)) D.cx.forEach(r => row(r));
    else if (obj(D.cx)) for (const [key, v] of Object.entries(D.cx)) { const kind = kindOf(key); if (Array.isArray(v)) v.forEach(r => row(r, kind)); else if (obj(v)) for (const [k, x] of Object.entries(v)) row(obj(x) ? Object.assign({ k }, x) : Array.isArray(x) ? [k, ...x] : { k, n: x }, kind); }
    seen.set(D, o); return o;
  }
  /* the list of one kind: the dedicated core field (places, ftypes) with the hint and words of core.cx, else core.cx, else the fallback names above */
  const pick = (D, kind, first) => {
    const a = items(first), cx = extra(D)[kind], by = new Map(cx.map(i => [i.k, i]));
    return (a.length ? a : cx.length ? cx : Object.keys(NAME[kind]).map(k => ({ k }))).map(i => { const k = String(i.k != null ? i.k : i.id), e = a.length && by.get(k) || {}; return { k, n: i.n || i.name || e.n || NAME[kind][k] || k, c: typeof i.c === 'number' ? i.c : e.c, w: (a.length ? '' : i.w) || e.w || '', x: (a.length ? '' : i.x) || e.x || '', h: i.h || e.h }; });
  };
  /* keys of the buying guides, for the redirects */
  const guides = D => { const s = new Set(Object.keys(MK)); for (const g of extra(D).guide) if (g.k) s.add(g.k); return s; };
  /* the classic address of a robot record: core.robots[].h, or worked out the same way while the field is missing */
  const robotHash = r => bare(r.h) || (r.k3 ? 'robots-' + r.k3 : 'robots-' + (r.pl || 'factory') + '-' + String(r.id).replace(/^r-/, ''));

  /* ---------- 3. The two grammars. The translation lives only in toClassic and fromClassic ---------- */
  /* shell address → classic address: inside → parts, funders → investors, market-<k> → companies-<k>, every "--" → "/" */
  const toClassic = h => {
    const r = String(h == null ? '' : h).split('--'), v = r[0];
    r[0] = /^inside(-|$)/.test(v) ? 'parts' + v.slice(6) : /^funders(-|$)/.test(v) ? 'investors' + v.slice(7) : /^market(-|$)/.test(v) ? 'companies' + v.slice(6) : v;
    return r.join('/');
  };
  const layerOk = n => +n >= 1 && +n <= 13;
  /* the filters of Startup budget in one order; 12 months is the default and is not written */
  const budget = (v, f) => { const hz = f.find(x => /^(6|12|18)m$/.test(x)); return [v, hz !== '12m' && hz, f.includes('out') && 'out'].filter(Boolean).join('--'); };
  /* classic address → shell address: the reverse. It drops "/12m" and sends the classic tabs that are retired
     (contracts, the fund and rivals views of Startup budget) to the shell page that took their place */
  const fromClassic = c => {
    const f = String(c == null ? '' : c).split('/'), at = f.shift(), tab = at.split('-')[0], rest = at.slice(tab.length);
    if (tab === 'parts') return ['inside' + rest, ...f].join('--');
    if (tab === 'investors') return ['funders' + rest, ...f].join('--');
    if (tab === 'companies') return [rest.length > 1 ? 'market' + rest : 'companies', ...f].join('--');
    if (tab === 'contracts' && !rest) { const k = f.find(x => /^(contract|deployment|pilot|intent|partner|ended)$/.test(x)), l = f.find(layerOk); return ['deployments', k && 'k-' + k, l && 'l-' + +l].filter(Boolean).join('--'); }
    if (tab === 'startup') { const m = /^startup-(\d+)-(fund|rivals)$/.exec(at); return m ? (m[2] === 'fund' ? 'investors' : 'companies') + (layerOk(m[1]) ? '--l-' + +m[1] : '') : budget(at, f); }
    return [at, ...f].join('--');
  };

  /* ---------- 4. Old addresses (spec B1 and B2). Runs first on every route; the shell writes a changed address with replaceState ---------- */
  function alias(h, D) {
    h = String(h == null ? '' : h); if (!h) return h;
    if (h.includes('/')) { const t = h.split(/[-/]/)[0]; h = t === 'contracts' || t === 'startup' ? fromClassic(h) : h.replace(/\/+/g, '--'); }   /* the classic wrote its filters after a slash */
    const r = h.split('--'), v = r.shift(), t = v.split('-')[0], a = v.slice(t.length + 1), rest = r.length ? '--' + r.join('--') : '';
    if (v === 'about') return 'why';
    if (v === 'contracts') return 'deployments' + rest;
    if (t === 'parts' && a) return 'inside-' + a + rest;                                   /* a part in 3D; #parts alone is the price list */
    if (t === 'companies' && a) return (guides(D).has(a) ? 'market-' + a : 'companies') + rest;   /* a buying guide; #companies alone is the directory */
    if (t === 'market') return a && guides(D).has(a) ? h : 'market-battery';
    if (t === 'startup') { const m = /^startup-(\d+)-(fund|rivals)$/.exec(v); return m ? (m[2] === 'fund' ? 'investors' : 'companies') + (layerOk(m[1]) ? '--l-' + +m[1] : '') : budget(v, r); }
    if (v === 'learn') {
      const o = {}; for (const x of r) { const i = x.indexOf('-'); if (i > 0) o[x.slice(0, i)] = x.slice(i + 1); }
      return o.t === 'layers' ? 'layers' : o.t === 'hands' ? 'hands' : o.t === 'money' ? 'lean-programs' : o.t === 'words' ? 'terms' + (o.q ? '--q-' + o.q : '') : 'robots';
    }
    if (t === 'robot' && a) { const x = ((D && D.robots) || []).find(x => x.id === a); return x ? robotHash(x) : h; }
    return h;
  }

  /* ---------- 5. The menu: ten items, their second level, and which item a view belongs to ---------- */
  /* tabs: [address, label]. An item with no tabs has no row under the header. d is the hint in the phone menu */
  const GROUPS = {
    robots: { n: 'Environments', d: '127 robots in 3D by place of work', tabs: [] },
    layers: { n: 'Layers', d: '13 layers, AI models, startup budget', tabs: [['layers', 'Layers'], ['models', 'AI models'], ['startup', 'Startup budget'], ['lean', 'Lean start']] },
    companies: { n: 'Companies', d: 'directory and Bay Area map', tabs: [['companies', 'Directory'], ['map', 'Bay Area map']] },
    corporates: { n: 'Corporations', d: 'who uses robots', tabs: [['corporates', 'Corporations'], ['deployments', 'Pilots, deployments and partnerships']] },
    parts: { n: 'Parts', d: 'prices, suppliers, buying guides', tabs: [['parts', 'Parts and prices'], ['stack', 'Who uses which parts'], ['suppliers', 'Robot by robot'], ['market-battery', 'Buying guides']] },
    investors: { n: 'Investors', d: 'rounds and acquisitions', tabs: [['investors', 'Investors'], ['rounds', 'Funding rounds'], ['acquisitions', 'Acquisitions'], ['funders', 'By layer']] },
    events: { n: 'Events', d: 'conferences, demo days, meetups', tabs: [] },
    jobs: { n: 'Jobs', d: 'open roles at robotics companies', tabs: [] },
    news: { n: 'News', d: 'rounds, pilots, launches, key hires', tabs: [] },
    terms: { n: 'Glossary', d: '93 terms', tabs: [['terms', 'Words'], ['terms-types', 'Kinds of robot models']] }
  };
  /* view name (the word before the first "-", or the whole first piece) → menu item */
  const NAVON = {
    robots: 'robots', hands: 'robots', inside: 'robots',
    layers: 'layers', models: 'layers', startup: 'layers', lean: 'layers',
    companies: 'companies', company: 'companies', compare: 'companies', map: 'companies',
    corporates: 'corporates', corporate: 'corporates', deployments: 'corporates',
    parts: 'parts', stack: 'parts', suppliers: 'parts', market: 'parts',
    investors: 'investors', investor: 'investors', rounds: 'investors', acquisitions: 'investors', funders: 'investors',
    events: 'events', 'submit-event': 'events', jobs: 'jobs', news: 'news', terms: 'terms'
  };
  /* what a classic view is called: the heading while it loads, the first part of the title, the name in search */
  const LABEL = { robots: 'Environments', hands: 'Hands up close', inside: 'Parts in 3D', layers: 'Layers', models: 'AI models', startup: 'Startup budget', lean: 'Lean start', 'lean-programs': 'Startup programs', map: 'Bay Area map', suppliers: 'Robot by robot', market: 'Buying guides', funders: 'Investors by layer', terms: 'Glossary', 'terms-types': 'Kinds of robot models' };
  /* group('startup-5-money') → { k: 'layers', n: 'Layers', d, tabs, on: 'startup', t: 'Startup budget' }; null for a view outside the menu.
     k is the menu item (href "#" + k), on is the tab of the row that is current (or null),
     t is the name of a classic view (for a shell view it is the name of the menu item; the shell has its own headings) */
  function group(v) {
    v = String(v == null ? '' : v).split('--')[0]; const w = v.split('-')[0], k = NAVON[v] || NAVON[w]; if (!k) return null;
    const g = GROUPS[k], tab = g.tabs.find(x => x[0] === v) || g.tabs.find(x => x[0].split('-')[0] === w);
    return { k, n: g.n, d: g.d, tabs: g.tabs, on: tab ? tab[0] : null, t: LABEL[v] || LABEL[w] || g.n };
  }

  /* ---------- 6. Lazy loading. A failed load can be tried again; a file that arrived is never loaded twice ---------- */
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js', SRI1 = 'sha384-vV17nr/rMaJqmeZkFUzXLpHdQ+ME5QHKdydaqqN+3Ga39RJlNrTatJxHwGV4ml2C',
    ORBIT_URL = 'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js', SRI2 = 'sha384-I0DMsfimAPIqWT8lF+oA997gRgdUi3jhidoTq3fN0zmn35smXZukD01FLnsPRU9i',
    FILES = { css: 'classic/atlas.css', data: 'classic/atlas-data.js', ui: 'classic/atlas.js', engine: 'classic/atlas-3d.js', map: 'classic/atlas-map.js', three: THREE_URL, orbit: ORBIT_URL };
  if (DOC) W.atlasBusy = W.atlasBusy || 0;
  /* window.atlasBusy counts loads that have not ended. It falls one tick after the promise settles,
     so a load started by the code that waited for this one is already counted. Tests wait for atlasReady === 1 && !atlasBusy */
  const busy = p => { W.atlasBusy = (W.atlasBusy || 0) + 1; const end = () => setTimeout(() => { W.atlasBusy--; }, 0); p.then(end, end); return p; };
  /* a rejection is always passed on to the caller, but never shows up as an unhandled one when the caller only warms the cache */
  const calm = p => { p.catch(() => { }); return p; };
  const got = {};
  const tag = (u, make) => got[u] || (got[u] = new Promise((ok, no) => {
    if (!DOC) return no(new Error('No document to load ' + u));
    const e = make(); e.onload = () => ok(u); e.onerror = () => { e.remove(); no(new Error('Did not load: ' + u)); }; DOC.head.append(e);
  }).catch(e => { delete got[u]; throw e; }));
  const js = (u, sri) => tag(u, () => { const s = DOC.createElement('script'); s.src = u; if (sri) { s.integrity = sri; s.crossOrigin = 'anonymous'; } return s; });
  const css = u => tag(u, () => { const l = DOC.createElement('link'); l.rel = 'stylesheet'; l.href = u; return l; });
  let files = null, cl = null, eng = null;
  /* the three classic files: styles and data together, then the interface. No three.js here */
  const fetchClassic = () => files || (files = busy(Promise.all([css(FILES.css), js(FILES.data)]).then(() => js(FILES.ui))).catch(e => { files = null; throw e; }));
  /* load(HOST) → Promise of the classic api { open, hide, where }. Without HOST it only fetches the files (for a warm start) */
  const load = HOST => calm(!HOST ? fetchClassic() : cl || (cl = busy(fetchClassic().then(() => {
    const m = W.atlasClassic; if (!m || typeof m.mount !== 'function') { delete got[FILES.ui]; files = null; throw new Error('The classic module did not start'); }
    return m.mount(HOST);
  })).catch(e => { cl = null; throw e; })));
  /* three.js 0.147.0, OrbitControls (both with their integrity hashes), then the engine. Only 3D views ask for it */
  const engine = () => calm(eng || (eng = busy((W.THREE ? Promise.resolve() : js(THREE_URL, SRI1)).then(() => W.THREE && W.THREE.OrbitControls ? 0 : js(ORBIT_URL, SRI2)).then(() => js(FILES.engine)).then(() => { }))
    .catch(e => { eng = null; throw e; })));

  /* ---------- 7. Search rows of the classic views, all from core.json: [group, name, hint, '#address', words, weight] ---------- */
  const len = a => Array.isArray(a) ? a.length : 0, robotsN = D => new Set((D.robots || []).map(r => r.m + ' ' + r.n)).size;   /* a robot that works in two places is two records and one robot */
  const LISTS = [
    ['robots', D => `${robotsN(D) || 127} robots in 3D by place of work`, 'robots 3d places factory warehouse home lab street air scene anatomy inside take apart'],
    ['layers', D => `${len(D.layers) || 13} layers and how they connect`, 'stack value chain industry diagram how it fits together'],
    ['terms', D => `${len(D.terms) || 93} terms explained`, 'terms words dictionary definitions meaning'],
    ['startup', () => 'What a start in each layer costs', 'calculator cost money runway salaries team'],
    ['lean', () => 'Three kits for a start on a small budget', 'cheap low cost kit open source'],
    ['lean-programs', () => 'Credits, courses, lab space or money', 'accelerator grant credits'],
    ['models', () => 'Who runs whose model, and benchmarks', 'foundation model vla benchmark compare'],
    ['map', () => 'Robotics companies on a map', 'san francisco silicon valley offices where'],
    ['suppliers', D => `Suppliers of ${(D.robots || []).filter(r => r.k3).length || 12} robots, part by part`, 'supplier matrix parts bill of materials'],
    ['funders', () => 'Which investors back which layer', 'investor matrix vc fund'],
    ['hands', D => `${len(D.hands) || 26} robot hands in 3D, with prices`, 'dexterous fingers joints grasp side by side'],
    ['inside', () => 'Parts of a robot in 3D, taken apart', 'components actuator sensor motor inside'],
    ['terms-types', () => 'VLA, VLM, world model and others', 'vla vlm world model policy types']
  ];
  function rows(D) {
    D = obj(D) ? D : {}; const o = [], add = (g, n, w, h, x, p) => { if (n) o.push([g, String(n), w ? String(w) : '', '#' + bare(h), x ? String(x) : '', p || 0]); };
    const co = new Map((D.cos || []).map(c => [c.id, c.n])), R = D.robots || [], L = D.layers || [];
    for (const [h, w, x] of LISTS) add('Lists', LABEL[h], w(D), h, x, 9);
    for (const p of pick(D, 'place', D.places)) { const c = typeof p.c === 'number' ? p.c : R.filter(r => r.pl === p.k).length; add('Environments', p.n, c ? `${c} robots in 3D` : p.w || 'Robots at work in 3D', 'robots-' + p.k, 'robots place environment scene ' + (p.x || ''), 8); }
    for (const f of pick(D, 'type', D.ftypes)) add('Environments', f.n, f.w || 'Type of factory' + (typeof f.c === 'number' && f.c ? `, ${f.c} robots in 3D` : ''), 'robots-factory-' + f.k, 'factory plant type scene ' + (f.x || ''), 7);
    { const twice = {}; for (const r of R) twice[r.n] = (twice[r.n] || 0) + 1;
      for (const r of R) { const m = co.get(r.m) || ''; add('Robots', r.n, [m, twice[r.n] > 1 && (PL[r.pl] || '').toLowerCase()].filter(Boolean).join(', '), robotHash(r), m + ' ' + (r.d || ''), r.k3 ? 6 : 1); } }
    for (const h of D.hands || []) { const id = h.id || (/^h[a-z0-9]+$/.test(h.pic || '') ? h.pic.slice(1) : ''); add('In 3D', h.n, 'Robot hand in 3D' + (h.mn ? ', by ' + h.mn : ''), id ? 'hands-' + id : 'hands', (h.mn || '') + ' hand fingers dexterous', 3); }
    for (const c of pick(D, 'comp')) add('In 3D', c.n, c.w || 'Robot part in 3D, taken apart', 'inside-' + c.k, 'part component inside 3d ' + (c.x || ''), 5);
    for (const l of L) add('Layers', l.n, `Layer ${l.l} of ${L.length}: how it works and who is in it`, 'layers-' + l.l, (l.d || '') + ' ' + (l.key || []).join(' '), 6);
    for (const l of L) add('Layers', l.n + ': startup budget', 'What a 12-month start in this layer costs', `startup-${l.l}-money`, 'cost calculator money runway team', 2);
    for (const m of D.models || []) add('AI models', m.n, m.maker ? 'AI model by ' + m.maker : 'AI model', m.id ? 'models-' + m.id : 'models', (m.uniq || '') + ' ai model ' + (m.maker || ''), 4);
    for (const b of pick(D, 'bench')) add('AI models', b.n, b.w || 'Benchmark for robot AI models', b.h || 'models', 'benchmark compare score test ' + (b.x || ''), 2);
    for (const g of pick(D, 'guide')) add('Guides', g.n, g.w || 'Buying guide: makers, prices and what to check', 'market-' + g.k, 'buying guide buy price maker ' + (g.x || ''), 3);
    for (const t of D.terms || []) add('Glossary', t.n, t.d, 'terms--w-' + t.k, '', -20);
    return o;
  }

  const api = { CLASSIC, isClassic, is3D, alias, toClassic, fromClassic, GROUPS, NAVON, LABEL, group, load, engine, rows, busy, FILES };
  if (typeof window === 'object') window.atlasHost = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})();

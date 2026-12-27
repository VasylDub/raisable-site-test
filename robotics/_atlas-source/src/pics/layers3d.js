/* Pictures of the 13 layers and of the five plates they stand on. Runs inside the built page, see render.js */
const lit = (c, k = .9) => mat(c, { glow: k, rough: .5 });
const L3 = {
  /* GPU cloud: a row of racks */
  1() {
    const b = new Bot();
    [-.62, 0, .62].forEach((x, r) => {
      b.add(null, gBox(.54, 1.5, .62, .02), mat('#414b54', { rough: .45, metal: .3 }), 'a', { p: [x, .75, 0] });
      for (let i = 0; i < 9; i++) { b.add(null, gBox(.46, .11, .03, .008), mat('#262c32', { rough: .4, metal: .3 }), 'a', { p: [x, .2 + i * .145, .31] }); for (let k = 0; k < 3; k++) b.add(null, gBox(.035, .03, .02, .004), lit((i * 3 + k + r) % 4 ? '#19c79f' : '#f0b429', 1), 'a', { p: [x - .16 + k * .06, .2 + i * .145, .328] }); b.add(null, gBox(.16, .03, .02, .004), MT.dark(), 'a', { p: [x + .12, .2 + i * .145, .326] }); }
    });
    return b;
  },
  2: () => PART_3D.compute(), 3: () => PART_3D.lidar(), 4: () => PART_3D.hand(), 5: () => T3.aloha(),
  /* simulation: the same arm as a ghost on a grid */
  6() {
    const b = T3.bigarm(); for (const m of b.meshes) { const p = m.userData.part; if (p === 'compute' || p === 'prop') m.visible = false; m.material = new THREE.MeshStandardMaterial({ color: '#2fc9a6', emissive: '#0c9c7d', emissiveIntensity: .35, transparent: true, opacity: .3, roughness: .4, side: THREE.DoubleSide, depthWrite: false }); m.castShadow = false; const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 32), new THREE.LineBasicMaterial({ color: '#07735c' })); if (m.visible) m.add(e); }
    for (let i = -4; i <= 4; i++) { const g = lit('#17a98a', .4); b.add(null, gBox(.012, .012, 1.92, .003), g, 'g', { p: [i * .24, .01, .1], shadow: false }); b.add(null, gBox(1.92, .012, .012, .003), g, 'g', { p: [0, .01, .1 + i * .24], shadow: false }); }
    return b;
  },
  /* a neural network */
  7() {
    const b = new Bot(), col = [3, 4, 4, 2], P = col.map((n, i) => [...Array(n)].map((_, k) => [(i - 1.5) * .56, .85 + (k - (n - 1) / 2) * .4, 0]));
    P.forEach((c, i) => { if (i) for (const p of P[i - 1]) for (const q of c) b.add(null, gRod(p, q, .009), mat('#7f8c88', { rough: .6 }), 'a'); });
    P.forEach((c, i) => c.forEach((p, k) => b.add(null, gSph(.115), i === 3 ? mat('#f0b429', { rough: .3, clear: 1 }) : (i + k) % 3 ? mat('#12b594', { rough: .3, clear: 1 }) : mat('#1d3f38', { rough: .3, clear: 1 }), 'a', { p })));
    return b;
  },
  /* fleet tools: a screen that watches the robots */
  8() {
    const b = new Bot(); b.add(null, gBox(1.7, 1.06, .07, .05), mat('#14201d', { rough: .3 }), 'a', { p: [0, .98, 0] }); b.add(null, gBox(.1, .5, .06, .01), MT.steel(), 'a', { p: [0, .3, -.03] }); b.add(null, gBox(.7, .04, .42, .015), MT.steel(), 'a', { p: [0, .02, 0] });
    [.2, .34, .28, .5, .44, .62].forEach((h, i) => b.add(null, gBox(.09, h, .02, .006), lit(i === 3 ? '#f0b429' : '#19c79f', .8), 'a', { p: [-.66 + i * .14, .62 + h / 2, .045] }));
    for (let i = 0; i < 4; i++) { b.add(null, gBox(.44, .05, .02, .006), lit('#6f8a83', .4), 'a', { p: [.5, 1.28 - i * .19, .045] }); b.add(null, gPuck(.035, .02, 'z', .004), lit(i === 1 ? '#e8593a' : '#19c79f', .9), 'a', { p: [.2, 1.28 - i * .19, .045] }); }
    return b;
  },
  9: () => ROBOT_3D.figure(), digit: () => ROBOT_3D.digit(), dog: () => T3.quadruped(), 10: () => T3.pickcell(), 11: () => T3.forklift(), 12: () => T3.digger(),
  /* integration: a new arm behind a fence with a signal light */
  13() {
    const b = new Bot(), y = TC.yellow(), post = (x, z) => { b.add(null, gBox(.05, 1.05, .05, .008), y, 'a', { p: [x, .525, z] }); };
    const bar = (a, c) => { for (const h of [.12, 1]) b.add(null, gRod([a[0], h, a[1]], [c[0], h, c[1]], .014), y, 'a'); const n = 9; for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t; b.add(null, gRod([x, .12, z], [x, 1, z], .006), MT.steel(), 'a'); } };
    for (const p of [[-.8, -.5], [0, -.5], [.8, -.5], [-.8, .4]]) post(...p); bar([-.8, -.5], [0, -.5]); bar([0, -.5], [.8, -.5]); bar([-.8, -.5], [-.8, .4]);
    const t = armOn(b, null, { k: .82, thin: .85, c: mat('#e8702c', { rough: .4 }), p: [-.12, 0, .05], q: [.1, 1.3, 1.2] }); fingers2(b, t);
    b.add(null, gBox(.4, .74, .3, .02), mat('#d6dadf', { rough: .5 }), 'a', { p: [.66, .37, .12] }); b.add(null, gBox(.22, .13, .01, .004), lit('#19c79f', .7), 'a', { p: [.66, .56, .275] });
    b.add(null, gCyl(.012, .012, .3), MT.steel(), 'a', { p: [.76, .88, .05] }); ['#1fae6a', '#f0b429', '#e0402f'].forEach((c, i) => b.add(null, gCyl(.045, .045, .085), lit(c, .8), 'a', { p: [.76, 1.06 + i * .09, .05] }));
    return b;
  },
  /* the shelf under the top menu: one object for every section */
  factory: () => T3.bigarm(), warehouse: () => T3.kiva(), home: () => T3.vacuum(), lab: () => T3.researcharm(), plant: () => T3.quadruped(), street: () => T3.taxi(), air: () => T3.agdrone(),
  /* all layers: plates one above another */
  all() { const b = new Bot(); ['#f0b429', '#e9eef0', '#12b594', '#e9eef0', '#1d3f38'].forEach((c, i) => { const g = gBox(1.7, 1.1, .09, .16); g.rotateX(-PI / 2); b.add(null, g, mat(c, { rough: .4 }), 'a', { p: [0, .06 + i * .3, 0] }); }); return b; },
  hands: () => PART_3D.hand(), parts: () => PART_3D.actuator(),
  /* directory: a small industrial park */
  companies() {
    const b = new Bot(), w = mat('#e9eef0', { rough: .5 }), g = mat('#12b594', { rough: .4 }), d = mat('#1d3f38', { rough: .35 }), y = mat('#f0b429', { rough: .4 });
    b.add(null, gBox(.95, .62, .8, .02), w, 'a', { p: [-.55, .31, .05] });
    for (let i = 0; i < 3; i++) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(.3, 0); s.lineTo(0, .24); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: .8, bevelEnabled: false }); b.add(null, e, g, 'a', { p: [-1.0 + i * .305, .62, -.35] }); }
    b.add(null, gBox(.3, .34, .02, .006), d, 'a', { p: [-.55, .17, .46] });
    b.add(null, gBox(.62, 1.5, .62, .02), d, 'a', { p: [.42, .75, -.1] }); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) { const k = lit((r * 2 + c) % 5 ? '#bfe9dd' : '#f0b429', .7); b.add(null, gBox(.12, .13, .02, .004), k, 'a', { p: [.24 + c * .18, .2 + r * .22, .215] }); b.add(null, gBox(.02, .13, .12, .004), k, 'a', { p: [.735, .2 + r * .22, -.28 + c * .18] }); }
    b.add(null, gBox(.46, .8, .5, .02), y, 'a', { p: [1.02, .4, .16] }); for (let r = 0; r < 3; r++) b.add(null, gBox(.34, .08, .02, .004), w, 'a', { p: [1.02, .2 + r * .2, .415] });
    return b;
  },
  /* the Bay Area map: a folded sheet with a bay and three pins */
  map() {
    const b = new Bot(), land = mat('#eef3f0', { rough: .55 }), sea = mat('#1d3f38', { rough: .4 }), road = mat('#a9bdb4', { rough: .6 }), W = .5, D = 1.25, t = .3;
    for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1, x = (i - 1.5) * W * Math.cos(t), y = .16, r = [0, 0, s * t]; b.add(null, gBox(W + .012, .035, D, .006), land, 'a', { p: [x, y, 0], r });
      const up = (dx, dz, w, d, m, h = .02) => b.add(null, gBox(w, .012, d, .004), m, 'a', { p: [x + dx * Math.cos(s * t) - h * Math.sin(s * t), y + dx * Math.sin(s * t) + h * Math.cos(s * t), dz], r });
      if (i === 0) up(-.09, 0, W * .62, D * .96, sea); if (i === 1) { up(.1, -.22, W * .55, D * .5, sea); up(-.13, 0, .035, D * .96, road, .022); } if (i === 2) { up(-.06, .02, W * .74, D * .42, sea); up(.02, .43, W * .9, .035, road, .022); } if (i === 3) { up(.06, 0, .035, D * .96, road, .022); up(.05, .1, W * .8, .035, road, .022); } }
    for (const [x, z, h, c] of [[-.24, .3, .62, '#f0b429'], [.3, .42, .5, '#12b594'], [.72, -.1, .74, '#E8590C']]) { b.add(null, gCyl(.022, .012, h), MT.steel(), 'a', { p: [x, .12 + h / 2, z] }); b.add(null, gSph(.15), mat(c, { rough: .3, clear: 1 }), 'a', { p: [x, .14 + h, z] }); }
    return b;
  },
  /* suppliers: an open crate with a motor, a sensor and a battery */
  suppliers() {
    const b = new Bot(), c = mat('#d9a866', { rough: .7 }), W = 1.5, D = 1, H = .52;
    b.add(null, gBox(W, .05, D, .01), c, 'a', { p: [0, .03, 0] });
    for (let i = 0; i < 3; i++) { const h = .1 + i * .18; for (const z of [-1, 1]) b.add(null, gBox(W, .14, .045, .008), c, 'a', { p: [0, h, z * D / 2] }); for (const x of [-1, 1]) b.add(null, gBox(.045, .14, D, .008), c, 'a', { p: [x * W / 2, h, 0] }); }
    b.add(null, gCyl(.27, .27, .3), mat('#5b6b78', { rough: .3, metal: .7 }), 'a', { p: [-.4, .62, .1] }); b.add(null, gCyl(.2, .2, .32), mat('#c9782f', { rough: .3, metal: .7 }), 'a', { p: [-.4, .63, .1] }); b.add(null, gCyl(.07, .07, .52), MT.steel(), 'a', { p: [-.4, .66, .1] });
    b.add(null, gBox(.44, .62, .5, .03), mat('#12b594', { rough: .35 }), 'a', { p: [.16, .56, -.1] }); b.add(null, gBox(.14, .05, .1, .01), mat('#f0b429', { rough: .3 }), 'a', { p: [.06, .89, -.1] }); b.add(null, gBox(.14, .05, .1, .01), mat('#1d3f38', { rough: .3 }), 'a', { p: [.27, .89, -.1] });
    b.add(null, gCyl(.15, .17, .3), MT.dark(), 'a', { p: [.56, .6, .15] }); b.add(null, gCyl(.13, .13, .06), mat('#7fd9c2', { rough: .15, clear: 1 }), 'a', { p: [.56, .78, .15] });
    return b;
  },
  /* contracts: signed pages, a seal and a pen */
  contracts() {
    const b = new Bot(), w = mat('#f7f9f8', { rough: .6 }), l = mat('#8fa39c', { rough: .7 });
    const sh = (x, z, r, y) => { const g = gBox(1.05, .035, 1.4, .008); g.rotateY(r); b.add(null, g, w, 'a', { p: [x, y, z] }); };
    sh(.1, -.06, -.16, .02); sh(-.04, .02, .05, .06);
    for (let i = 0; i < 6; i++) b.add(null, gBox(i === 5 ? .4 : .76 - (i % 3) * .08, .012, .045, .003), l, 'a', { p: [-.06 - (i === 5 ? .18 : (i % 3) * .04), .085, -.48 + i * .15] });
    b.add(null, gCyl(.17, .17, .05), mat('#12b594', { rough: .3 }), 'a', { p: [.28, .1, .5] }); b.add(null, gCyl(.11, .11, .07), mat('#f0b429', { rough: .3 }), 'a', { p: [.28, .11, .5] });
    b.add(null, gRod([-.36, .1, .52], [-.02, .86, .1], .012, .045), MT.steel(), 'a'); b.add(null, gRod([-.3, .23, .447], [.12, 1.17, -.08], .05), mat('#1d3f38', { rough: .3, clear: 1 }), 'a');
    return b;
  },
  /* investors: three stacks of coins */
  investors() {
    const b = new Bot(), y = mat('#f0b429', { rough: .3, metal: .25 }), e = mat('#d9951c', { rough: .35, metal: .25 }), g = mat('#12b594', { rough: .3 });
    [[-.62, .1, 4], [0, -.12, 7], [.62, .12, 10]].forEach(([x, z, n], q) => { for (let i = 0; i < n; i++) { const o = Math.sin(i * 2.3 + q) * .018; b.add(null, gPuck(.27, .1, 'y', .016), q === 2 && i === n - 1 ? g : i % 2 ? e : y, 'a', { p: [x + o, .05 + i * .104, z + o] }); } });
    return b;
  },
  /* team budget: columns of money with people on the way up */
  budget() {
    const b = new Bot(), w = mat('#e9eef0', { rough: .45 }), g = mat('#12b594', { rough: .35 }), y = mat('#f0b429', { rough: .3, metal: .2 });
    [[-.62, .5, w], [0, .85, w], [.62, 1.3, g]].forEach(([x, h, m]) => { b.add(null, gCyl(.25, .25, h), m, 'a', { p: [x, h / 2, 0] }); b.add(null, gPuck(.19, .07, 'y', .014), y, 'a', { p: [x, h + .04, 0] }); });
    return b;
  },
  /* lean start: a desktop 3D printer that prints a small part, and a spool */
  lean() {
    const b = new Bot(), w = mat('#e9eef0', { rough: .45 }), d = mat('#1d3f38', { rough: .35 }), g = mat('#12b594', { rough: .35 }), y = mat('#f0b429', { rough: .35 });
    b.add(null, gBox(1.2, .16, 1, .04), w, 'a', { p: [0, .08, 0] }); b.add(null, gBox(.86, .05, .8, .015), d, 'a', { p: [0, .23, .06] });
    for (const x of [-.54, .54]) b.add(null, gBox(.1, 1.24, .12, .02), w, 'a', { p: [x, .74, -.28] });
    b.add(null, gBox(1.2, .12, .14, .03), w, 'a', { p: [0, 1.36, -.28] }); b.add(null, gBox(1.02, .07, .07, .015), MT.steel(), 'a', { p: [0, .92, -.2] });
    b.add(null, gBox(.24, .3, .2, .03), d, 'a', { p: [.06, .92, -.08] }); b.add(null, gCyl(.045, .015, .1), y, 'a', { p: [.06, .72, -.04] });
    b.add(null, gBox(.42, .1, .3, .03), g, 'a', { p: [.02, .3, .08] }); [-.13, -.01, .11].forEach((x, i) => { b.add(null, gBox(.085, .2 + (i % 2) * .05, .1, .025), g, 'a', { p: [x + .02, .43 + (i % 2) * .025, .04] }); }); b.add(null, gBox(.16, .08, .09, .025), g, 'a', { p: [.27, .34, .16] });
    b.add(null, gPuck(.27, .14, 'x', .02), y, 'a', { p: [.86, .72, -.2] }); b.add(null, gPuck(.3, .025, 'x', .006), w, 'a', { p: [.78, .72, -.2] }); b.add(null, gPuck(.3, .025, 'x', .006), w, 'a', { p: [.94, .72, -.2] }); b.add(null, gRod([.54, .72, -.2], [1.0, .72, -.2], .04), MT.steel(), 'a');
    return b;
  },
};
/* turn of the figure on the plate, and the height or width it is brought to */
const POSE = { budget: { h: 1.15, r: .1 }, lean: { h: 1.25, r: .15 }, 1: { h: 1.1 }, 2: { w: 1.15, r: .1 }, 3: { h: .95 }, 4: { h: 1.25, r: .2 }, 5: { w: 1.1, r: 0 }, 6: { h: 1.2, r: -.2 }, 7: { h: 1.15, r: .1 }, 8: { h: 1.1, r: .15 }, 9: { h: 1.32, r: .35 }, digit: { h: 1.32, r: .6 }, dog: { w: 1.15, r: .9 }, 10: { h: 1.15 }, 11: { w: 1.25, r: .7 }, 12: { w: 1.35, r: .8 }, 13: { w: 1.45 }, factory: { h: 1.3, r: .1 }, warehouse: { h: 1.2, r: .6 }, home: { w: 1.2, r: .4 }, lab: { h: 1.2 }, plant: { w: 1.2, r: .9 }, street: { w: 1.3, r: 1.15 }, all: { h: 1.2 }, air: { w: 1.3, r: .4 }, hands: { h: 1.3, r: .2 }, parts: { h: 1.1, r: -.3 }, companies: { w: 1.4 }, map: { w: 1.45, r: .1 }, suppliers: { w: 1.3 }, contracts: { w: 1.2, r: .1 }, investors: { w: 1.3 } };
function body(id) {
  const q = POSE[id], f = L3[id](), g = new THREE.Group(), t = new THREE.Group(); f.explode(0); for (const k of f.ticks) k(.6, true);
  for (const m of f.meshes) { m.material.opacity = id === 6 ? m.material.opacity : m.userData.op ?? 1; m.material.transparent = m.material.opacity < .985; if (m.userData.part === 'beam') m.visible = false; }
  t.add(f.g); g.add(t); t.rotation.y = q.r || 0; g.updateMatrixWorld(true);
  const box = new THREE.Box3(), one = new THREE.Box3(); t.traverseVisible(o => { if (o.isMesh) box.union(one.setFromObject(o)); });
  const s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), k = q.h ? q.h / s.y : q.w / Math.max(s.x, s.z);
  t.position.set(-c.x * k, -box.min.y * k, -c.z * k); t.scale.setScalar(k); return g;
}
function scene(r) {
  const s = new THREE.Scene(); s.environment = makeEnv(r); const l = new THREE.DirectionalLight('#fff6ea', 1.5); l.position.set(-2.6, 6, 3.4); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: .5, far: 16 }); l.shadow.radius = 6; l.shadow.normalBias = .02; s.add(l); return s;
}
/* w, h of the picture in px, ids of the layers, plate or no plate */
function layerPic(ids, w, h, plate) {
  const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w * 2, h * 2, false);
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .86; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = scene(r), W = 4.7, D = 2.1, az = .5, el = .46, all = new THREE.Group(); s.add(all);
  if (plate) { const m = new THREE.Mesh(gBox(W, D, .15, .22).rotateX(-PI / 2), mat('#eef3f0', { rough: .55 })); m.position.y = -.075; m.receiveShadow = true; all.add(m); }
  const step = W / ids.length; ids.forEach((id, i) => { const g = body(id); g.position.x = (i - (ids.length - 1) / 2) * step * .96; if (id !== 6) g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); all.add(g); });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60); cam.position.set(Math.sin(az) * Math.cos(el) * 20, Math.sin(el) * 20, Math.cos(az) * Math.cos(el) * 20); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
  let x0 = -2.62, x1 = 2.62, y0 = -1.06, y1;
  if (plate) { y1 = y0 + (x1 - x0) * h / w; }
  else { all.updateMatrixWorld(true); const v = new THREE.Vector3(); let a = 9, b = -9, d = 9, e = -9; all.traverseVisible(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse); a = Math.min(a, v.x); b = Math.max(b, v.x); d = Math.min(d, v.y); e = Math.max(e, v.y); } }); const k = Math.max((b - a) / w, (e - d) / h) * 1.05, X = (a + b) / 2, Y = (d + e) / 2; x0 = X - k * w / 2; x1 = X + k * w / 2; y0 = Y - k * h / 2; y1 = Y + k * h / 2; }
  Object.assign(cam, { left: x0, right: x1, bottom: y0, top: y1 }); cam.updateProjectionMatrix(); r.render(s, cam);
  const o = document.createElement('canvas'); o.width = w; o.height = h; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, w, h); r.dispose(); r.forceContextLoss(); return o.toDataURL('image/webp', .86);
}

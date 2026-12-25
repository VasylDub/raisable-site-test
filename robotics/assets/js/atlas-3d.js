/* Robotics Industry Atlas, built from its source files. Data checked on 23 December 2026 */
/* ---------- 3D kit: geometry helpers, materials, Bot container ---------- */
THREE.ColorManagement.legacyMode = false;
const PI = Math.PI;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/* rounded box, centred */
function gBox(w, h, d, r = .012) {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  const b = r * .6;
  const g = new THREE.ExtrudeGeometry(roundRect(w - 2 * b, h - 2 * b, r), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return g;
}
/* cylinder along axis x | y | z */
function gCyl(r1, r2, h, ax = 'y', seg = 36, open = false) {
  const g = new THREE.CylinderGeometry(r1, r2, h, seg, 1, open);
  if (ax === 'x') g.rotateZ(PI / 2);
  if (ax === 'z') g.rotateX(PI / 2);
  return g;
}
/* joint puck: cylinder with chamfered edges, along axis */
function gPuck(r, h, ax = 'x', c = .008) {
  const g = new THREE.LatheGeometry([[0, -h / 2], [r - c, -h / 2], [r, -h / 2 + c], [r, h / 2 - c], [r - c, h / 2], [0, h / 2]].map(p => new THREE.Vector2(...p)), 40);
  if (ax === 'x') g.rotateZ(PI / 2);
  if (ax === 'z') g.rotateX(PI / 2);
  return g;
}
const gSph = (r, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 36, 24); g.scale(sx, sy, sz); return g; };
/* many pieces that never move against each other become one: one call to draw them instead of many. list = [[geometry, matrix], ...] */
function gFuse(list) {
  let n = 0, k = 0; for (const [g] of list) { n += g.attributes.position.count; k += (g.index || g.attributes.position).count; }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = new Uint32Array(k), nm = new THREE.Matrix3(); let v = 0, i = 0;
  for (const [g, m] of list) {
    const p = g.attributes.position.clone().applyMatrix4(m), q = g.attributes.normal.clone().applyNormalMatrix(nm.getNormalMatrix(m)), x = g.index, c = (x || p).count;
    P.set(p.array, v * 3); N.set(q.array, v * 3); for (let j = 0; j < c; j++) I[i++] = v + (x ? x.getX(j) : j); v += p.count;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
const gCap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
const gTor = (R, r, ax = 'z') => { const g = new THREE.TorusGeometry(R, r, 12, 56); if (ax === 'x') g.rotateY(PI / 2); if (ax === 'y') g.rotateX(PI / 2); return g; };
const gLathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg);
const gTube = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 10);
/* straight rod between two points */
function gRod(a, b, r1, r2 = r1) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const g = new THREE.CylinderGeometry(r2, r1, L, 20);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  const m = A.add(B).multiplyScalar(.5);
  g.translate(m.x, m.y, m.z);
  return g;
}
/* loft through superellipse sections: [y, width, depth, zOffset, exponent, xOffset] */
function gLoft(secs, o = {}) {
  const { seg = 40, sub = 6, a0 = 0, a1 = PI * 2, caps = true } = o;
  const S = secs.map(s => [s[0], s[1], s[2], s[3] || 0, s[4] || 2.3, s[5] || 0]);
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const rows = [];
  for (let i = 0; i < S.length - 1; i++) {
    const p = S[Math.max(0, i - 1)], q = S[i], r = S[i + 1], s = S[Math.min(S.length - 1, i + 2)];
    for (let k = 0; k < sub; k++) rows.push(q.map((_, j) => j === 0 ? q[0] + (r[0] - q[0]) * k / sub : cr(p[j], q[j], r[j], s[j], k / sub)));
  }
  rows.push(S[S.length - 1]);
  const full = Math.abs(a1 - a0 - PI * 2) < 1e-6, n = full ? seg : seg + 1, pos = [], idx = [];
  const pt = (w, a) => {
    const c = Math.cos(a), s = Math.sin(a), e = 2 / w[4];
    return [Math.sign(c) * Math.pow(Math.abs(c), e) * w[1] / 2 + w[5], w[0], Math.sign(s) * Math.pow(Math.abs(s), e) * w[2] / 2 + w[3]];
  };
  for (const w of rows) for (let j = 0; j < n; j++) pos.push(...pt(w, a0 + (a1 - a0) * j / seg));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n;
    idx.push(a, c, b, b, c, d);
  }
  if (caps && full) for (const [w, flip] of [[rows[0], 0], [rows[rows.length - 1], 1]]) {
    const o0 = pos.length / 3;
    pos.push(w[5], w[0], w[3]);
    for (let j = 0; j < seg; j++) pos.push(...pt(w, a0 + (a1 - a0) * j / seg));
    for (let j = 0; j < seg; j++) { const a = o0 + 1 + j, b = o0 + 1 + (j + 1) % seg; flip ? idx.push(o0, b, a) : idx.push(o0, a, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/* gear ring / disc extruded along z */
function gGear(r, teeth, th, depth, hole, inner = false) {
  const N = teeth * 4, path = [];
  for (let i = 0; i < N; i++) { const a = i / N * PI * 2, k = i % 4; const rr = r + (k === 1 || k === 2 ? th : 0) * (inner ? -1 : 1); path.push(new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)); }
  const s = inner ? new THREE.Shape() : new THREE.Shape(path);
  if (inner) { s.absarc(0, 0, hole, 0, PI * 2); s.holes.push(new THREE.Path(path)); }
  else { if (hole) { const h = new THREE.Path(); h.absarc(0, 0, hole, 0, PI * 2, true); s.holes.push(h); } }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 60 });
  g.translate(0, 0, -depth / 2);
  return g;
}
/* flat ring extruded along z */
function gRing(R, r, depth) {
  const s = new THREE.Shape(); s.absarc(0, 0, R, 0, PI * 2);
  const h = new THREE.Path(); h.absarc(0, 0, r, 0, PI * 2, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 48 });
  g.translate(0, 0, -depth / 2);
  return g;
}

function mat(color, o = {}) {
  const { rough = .45, metal = 0, clear = 0, glow = 0, side = THREE.DoubleSide, op = 1 } = o;
  const M = clear ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new M({ color, roughness: rough, metalness: metal, side });
  if (clear) { m.clearcoat = clear; m.clearcoatRoughness = .06; }
  if (glow) { m.emissive = new THREE.Color(color); m.emissiveIntensity = glow; }
  m.userData.op = op;
  return m;
}
const MT = {
  metal: () => mat('#b4bac1', { rough: .28, metal: .9 }),
  steel: () => mat('#8d949c', { rough: .35, metal: .85 }),
  joint: () => mat('#24272c', { rough: .38, metal: .45 }),
  dark: () => mat('#1b1d21', { rough: .55 }),
  rubber: () => mat('#202225', { rough: .9 }),
  gloss: () => mat('#060709', { rough: .08, clear: 1 }),
  lens: () => mat('#0b1a33', { rough: .05, clear: 1 }),
  copper: () => mat('#c0703a', { rough: .35, metal: .8 }),
  pcb: () => mat('#1d6b4a', { rough: .6 }),
  chip: () => mat('#16181c', { rough: .4 }),
  gold: () => mat('#d8a93a', { rough: .3, metal: .8 }),
  bat: () => mat('#4b5563', { rough: .5 }),
  batHot: () => mat('#e8762c', { rough: .5 }),
  white: () => mat('#eceef0', { rough: .42 }),
};

/* A Bot is a group of meshes; each mesh knows its part key, its home position and where it flies when taken apart */
class Bot {
  constructor() { this.g = new THREE.Group(); this.meshes = []; this.ticks = []; this.anchor = {}; }
  grp(par, p = [0, 0, 0], r = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); (par || this.g).add(g); return g; }
  add(par, geo, material, part, o = {}) {
    const m = new THREE.Mesh(geo, material.clone());
    m.userData = { part, home: new THREE.Vector3(...(o.p || [0, 0, 0])), ex: new THREE.Vector3(...(o.ex || [0, 0, 0])), cover: !!o.cover, op: material.userData.op, em: m.material.emissive ? m.material.emissive.clone() : null, ei: m.material.emissiveIntensity };
    m.position.copy(m.userData.home);
    if (o.r) m.rotation.set(...o.r);
    m.castShadow = o.shadow !== false; m.receiveShadow = true;
    if (o.a || (part && !this.anchor[part])) this.anchor[part] = m;
    (par || this.g).add(m); this.meshes.push(m);
    return m;
  }
  /* put the lowest point on the floor */
  ground(y = 0) { this.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(this.g); this.g.position.y += y - b.min.y; return this; }
  explode(t) { for (const m of this.meshes) m.position.copy(m.userData.home).addScaledVector(m.userData.ex, t); }
}
/* ---------- Robots. Simplified shapes drawn from public photos, in metres ---------- */

function limbShell(len, a, b, sq = 2.4, dr = 1.05) {
  return gLoft([[0, a * 1.5, a * 1.5 * dr, 0, sq], [-len * .05, a * 1.95, a * 1.95 * dr, 0, sq], [-len * .3, a * 2.08, a * 2.12 * dr, 0, sq], [-len * .72, (a + b * 1.4), (a + b * 1.4) * dr, 0, sq], [-len * .95, b * 1.95, b * 1.95 * dr, 0, sq], [-len, b * 1.5, b * 1.5 * dr, 0, sq]], { sub: 5 });
}

function hand(b, el, y, s, k, o = {}) {
  const tk = o.touch || 'touch';
  /* k: material; o.n fingers */
  const n = o.n || 4, h = b.grp(el, [0, y, 0], o.r || [0, 0, 0]), ex = [0, -.1, 0], sc = o.k || 1;
  b.add(h, gBox(.034 * sc, .088 * sc, .08 * sc, .014), k, 'hands', { p: [0, -.048 * sc, 0], ex });
  for (let i = 0; i < n; i++) {
    const z = n === 1 ? 0 : (-.03 + .06 * i / (n - 1)) * sc, L = (i === 0 || i === n - 1 ? .034 : .04) * sc;
    const f = b.grp(h, [0, -.092 * sc, z], [0, 0, -s * .16]);
    b.add(f, gCap(.0085 * sc, L), k, 'hands', { p: [0, -L / 2, 0], ex });
    const g = b.grp(f, [0, -L - .004, 0], [0, 0, -s * .3]);
    b.add(g, gCap(.0078 * sc, L * .55), k, 'hands', { p: [0, -L * .35, 0], ex });
    b.add(g, gSph(.0088 * sc, 1, 1.15, 1), o.tip || MT.rubber(), tk, { p: [0, -L * .78, 0], ex: [0, -.16, 0] });
  }
  const t = b.grp(h, [-s * .012, -.03 * sc, .042 * sc], [-.75, 0, -s * .35]);
  b.add(t, gCap(.0095 * sc, .036 * sc), k, 'hands', { p: [0, -.02 * sc, 0], ex });
  b.add(t, gSph(.0098 * sc, 1, 1.15, 1), o.tip || MT.rubber(), tk, { p: [0, -.048 * sc, 0], ex: [0, -.16, 0] });
  return h;
}

/* Parametric humanoid, 1.7 m by default */
function humanoid(c) {
  const b = new Bot();
  const shell = c.shell, sh2 = c.shell2 || c.shell, joint = c.joint || MT.joint(), skin = c.skin || joint, acc = c.acc || joint;
  const pose = Object.assign({ hip: -.1, knee: .22, ank: -.12, sh: [.06, .1], el: -.32 }, c.pose || {});
  const shX = c.shX || .205, hipX = c.hipX || .1, w = c.w || 1;

  /* trunk: spine, battery, computer, imu */
  b.add(null, gCyl(.03, .036, .5), MT.steel(), 'frame', { p: [0, 1.2, -.01] });
  b.add(null, gBox(.33 * w, .035, .05, .012), MT.steel(), 'frame', { p: [0, 1.405, -.01] });
  b.add(null, gBox(.2 * w, .23, .062, .014), MT.bat(), 'battery', { p: [0, 1.23, -.052], ex: [0, 0, -.1], a: 1 });
  for (const y of [1.16, 1.23, 1.3]) b.add(null, gBox(.202 * w, .012, .064, .004), MT.batHot(), 'battery', { p: [0, y, -.052], ex: [0, 0, -.1] });
  b.add(null, gBox(.17 * w, .15, .014, .005), MT.pcb(), 'compute', { p: [0, 1.29, .045], ex: [0, .02, .17], a: 1 });
  b.add(null, gBox(.07, .07, .012, .004), MT.chip(), 'compute', { p: [0, 1.29, .058], ex: [0, .02, .17] });
  for (let i = 0; i < 6; i++) b.add(null, gBox(.012, .035, .01, .002), MT.metal(), 'compute', { p: [-.066 + (i > 2 ? .108 : 0) + (i % 3) * .012, 1.29, .057], ex: [0, .02, .17] });
  b.add(null, gBox(.045, .045, .03, .006), mat('#e0562f', { rough: .4 }), 'imu', { p: [0, .955, .045], ex: [0, .02, .2], a: 1 });
  /* trunk shells */
  const T = c.torso;
  b.add(null, gLoft(T, { a0: 0, a1: PI, sub: 7 }), shell, 'shell', { ex: [0, 0, .42], cover: 1, a: 1 });
  b.add(null, gLoft(T, { a0: PI, a1: PI * 2, sub: 7 }), c.back || shell, 'shell', { ex: [0, 0, -.36], cover: 1 });
  b.add(null, gLoft(c.waist || [[.97, .17, .14, 0, 2.6], [1.04, .16, .13, 0, 2.4], [1.13, .19, .14, 0, 2.4]]), skin, 'frame', { cover: 1, ex: [0, 0, -.5] });
  b.add(null, gPuck(.06, .1, 'y'), joint, 'rotary', { p: [0, 1.02, 0] });
  b.add(null, gLoft(c.pelvis || [[.83, .1, .11, 0, 2.6], [.87, .2, .15, 0, 2.6], [.93, .26, .16, 0, 2.8], [.99, .2, .14, 0, 2.6]]), c.pelvisMat || acc, 'shell', { cover: 1, ex: [0, 0, -.42] });

  /* head */
  b.add(null, gCyl(.034, .04, .08), joint, 'rotary', { p: [0, 1.485, -.005] });
  c.head(b, b.grp(null, [0, 1.6, 0]));

  for (const s of [-1, 1]) {
    /* arm */
    const g = b.grp(null, [s * shX, 1.395, 0], [pose.sh[0], 0, s * pose.sh[1]]);
    b.add(g, gPuck(.056, .075), joint, 'rotary', { p: [-s * .012, 0, 0], a: s > 0 });
    b.add(g, gPuck(.045, .085, 'z'), joint, 'rotary', { p: [s * .03, -.02, 0] });
    b.add(g, gCyl(.017, .017, .25), MT.steel(), 'frame', { p: [s * .03, -.15, 0] });
    if (c.cap !== 0) b.add(g, gSph(c.cap || .066, .92, 1, 1), c.capMat || shell, 'shell', { p: [s * .024, 0, 0], ex: [s * .2, .04, 0], cover: 1 });
    b.add(g, limbShell(.225, c.ua || .044, c.ub || .038, c.sq), c.armMat || shell, 'shell', { p: [s * .03, -.045, 0], ex: [s * .2, 0, 0], cover: 1 });
    const el = b.grp(g, [s * .03, -.285, 0], [pose.el, 0, 0]);
    b.add(el, gPuck(.041, .078), joint, 'rotary');
    b.add(el, gCyl(.014, .014, .22), MT.steel(), 'frame', { p: [0, -.12, 0] });
    if (c.linear) {
      for (const z of [-.018, .018]) b.add(el, gCyl(.0095, .0095, .13), MT.metal(), 'linear', { p: [0, -.1, z] });
    }
    b.add(el, limbShell(.2, c.fa || .04, c.fb || .03, c.sq), c.foreMat || sh2, 'shell', { p: [0, -.03, 0], ex: [s * .2, 0, 0], cover: 1 });
    b.add(el, gPuck(.028, .035, 'y', .005), joint, 'rotary', { p: [0, -.24, 0] });
    if (c.hand) c.hand(b, el, -.255, s); else hand(b, el, -.255, s, c.handMat || MT.dark(), { tip: c.tip, touch: c.touch });

    /* leg */
    const L = b.grp(null, [s * hipX, .9, 0], [pose.hip, 0, s * (pose.ab || .02)]);
    b.add(L, gPuck(.062, .085, 'x'), joint, 'rotary', { p: [s * .01, 0, 0] });
    b.add(L, gPuck(.05, .1, 'z'), joint, 'rotary', { p: [s * .005, .015, 0] });
    b.add(L, gCyl(.02, .02, .38), MT.steel(), 'frame', { p: [0, -.21, 0] });
    if (c.linear) {
      b.add(L, gCyl(.023, .023, .19), MT.metal(), 'linear', { p: [0, -.14, .035], a: s > 0 });
      b.add(L, gCyl(.0095, .0095, .16), MT.gold(), 'linear', { p: [0, -.3, .035] });
    }
    b.add(L, limbShell(.345, c.ta || .068, c.tb || .05, c.sq, 1.12), c.thighMat || shell, 'shell', { p: [0, -.045, 0], ex: [s * .24, 0, 0], cover: 1 });
    const K = b.grp(L, [0, -.42, 0], [pose.knee, 0, 0]);
    b.add(K, gPuck(.05, .095), joint, 'rotary');
    b.add(K, gCyl(.016, .016, .36), MT.steel(), 'frame', { p: [0, -.2, 0] });
    if (c.linear) for (const x of [-.02, .02]) {
      b.add(K, gCyl(.015, .015, .16), MT.metal(), 'linear', { p: [x, -.13, -.028] });
      b.add(K, gCyl(.007, .007, .14), MT.gold(), 'linear', { p: [x, -.27, -.028] });
    }
    b.add(K, limbShell(.33, c.ca || .052, c.cb || .034, c.sq, 1.12), c.shinMat || sh2, 'shell', { p: [0, -.04, 0], ex: [s * .24, 0, 0], cover: 1 });
    const A = b.grp(K, [0, -.395, 0], [pose.ank, 0, 0]);
    b.add(A, gPuck(.03, .07), joint, 'rotary');
    if (c.foot) c.foot(b, A, s); else {
      const f = b.grp(A, [0, -.045, .04], [PI / 2, 0, 0]);
      b.add(f, gLoft([[-.115, .06, .034, 0, 2.6], [-.08, .085, .062, 0, 2.6], [0, .09, .058, .004, 2.6], [.09, .098, .036, .013, 2.6], [.135, .07, .02, .018, 2.6]]), c.footMat || MT.dark(), 'shell', { ex: [0, 0, .06] });
      b.add(f, gBox(.092, .24, .012, .005), MT.rubber(), 'shell', { p: [0, .01, .032], ex: [0, 0, .12] });
    }
  }
  return b.ground();
}

const eyeDot = (b, h, x, y, z, r, o = {}) => {
  b.add(h, gPuck(r, .014, 'z', .003), MT.joint(), 'eyes', { p: [x, y, z], ex: o.ex, a: o.a });
  b.add(h, gSph(r * .72, 1, 1, .45), MT.lens(), 'eyes', { p: [x, y, z + .007], ex: o.ex });
};

const ROBOT_3D = {
  figure() {
    const cloth = mat('#b9bcc0', { rough: .96 }), blk = mat('#1c1e22', { rough: .6 });
    return humanoid({
      shell: cloth, shell2: blk, skin: blk, acc: blk, pelvisMat: blk, capMat: cloth, thighMat: cloth, shinMat: cloth, foreMat: blk, footMat: blk, handMat: mat('#2a2d32', { rough: .6 }), tip: mat('#6b7178', { rough: .9 }), linear: 0, cap: .064,
      torso: [[1.07, .2, .15, 0, 2.4], [1.12, .235, .175, .004, 2.5], [1.22, .3, .2, .01, 2.6], [1.32, .355, .215, .01, 2.7], [1.4, .36, .19, 0, 2.6], [1.445, .25, .13, -.004, 2.3], [1.475, .11, .09, -.005, 2]],
      head(b, h) {
        const sec = [[-.12, .07, .09, -.01, 2.1], [-.1, .115, .14, .004, 2.2], [-.04, .15, .185, .008, 2.3], [.04, .158, .195, .004, 2.3], [.1, .125, .155, -.004, 2.2], [.13, .06, .08, -.008, 2]];
        b.add(h, gLoft(sec, { a0: .12, a1: PI - .12 }), MT.gloss(), 'shell', { ex: [0, .02, .3], cover: 1 });
        b.add(h, gLoft(sec, { a0: PI - .12, a1: 2 * PI + .12 }), blk, 'shell', { ex: [0, .02, -.24], cover: 1 });
        eyeDot(b, h, -.034, .02, .062, .019, { a: 1 }); eyeDot(b, h, .034, .02, .062, .019);
        b.add(h, gBox(.09, .06, .03, .008), MT.pcb(), 'eyes', { p: [0, .02, .03] });
      },
      foot(b, A) {
        const f = b.grp(A, [0, -.045, .04], [PI / 2, 0, 0]);
        b.add(f, gLoft([[-.115, .06, .034, 0, 2.6], [-.08, .085, .062, 0, 2.6], [0, .09, .058, .004, 2.6], [.09, .098, .036, .013, 2.6], [.135, .07, .02, .018, 2.6]]), blk, 'shell', { ex: [0, 0, .06] });
        b.add(f, gTor(.034, .006, 'z'), MT.copper(), 'radio', { p: [0, .0, .03], ex: [0, 0, .13], a: 1 });
        b.add(f, gBox(.092, .24, .01, .004), MT.rubber(), 'shell', { p: [0, .01, .036], ex: [0, 0, .17] });
      }
    });
  },
  optimus() {
    const body = mat('#cbbf9f', { rough: .32, metal: .45 }), wht = mat('#d9d6cc', { rough: .34, metal: .25 }), blk = mat('#141519', { rough: .4 });
    return humanoid({
      shell: body, shell2: blk, back: blk, skin: blk, acc: blk, pelvisMat: blk, armMat: blk, foreMat: blk, thighMat: wht, shinMat: wht, capMat: body, footMat: wht, handMat: mat('#2b2d31', { rough: .45 }), linear: 1, sq: 2.7, cap: .062,
      torso: [[1.08, .19, .15, 0, 2.8], [1.12, .24, .18, .004, 3], [1.22, .3, .21, .012, 3.2], [1.33, .345, .215, .012, 3.3], [1.4, .345, .18, 0, 3], [1.44, .27, .13, 0, 2.6], [1.47, .12, .09, 0, 2]],
      head(b, h) {
        const sec = [[-.13, .06, .07, .006, 2.1], [-.1, .11, .135, .01, 2.3], [-.03, .148, .185, .008, 2.4], [.05, .155, .195, 0, 2.3], [.11, .11, .14, -.008, 2.1], [.13, .05, .07, -.01, 2]];
        b.add(h, gLoft(sec, { a0: .05, a1: PI - .05 }), MT.gloss(), 'shell', { ex: [0, .02, .3], cover: 1 });
        b.add(h, gLoft(sec, { a0: PI - .05, a1: 2 * PI + .05 }), blk, 'shell', { ex: [0, .02, -.24], cover: 1 });
        b.add(h, gBox(.1, .05, .03, .008), MT.pcb(), 'eyes', { p: [0, .03, .03] });
        eyeDot(b, h, -.036, .03, .058, .017, { a: 1 }); eyeDot(b, h, .036, .03, .058, .017); eyeDot(b, h, 0, .055, .056, .012);
      }
    });
  },
  atlas() {
    const blue = mat('#6f9fd0', { rough: .42 }), wht = mat('#e6e9ec', { rough: .4 }), blk = mat('#1a1c20', { rough: .5 });
    return humanoid({
      shell: blue, shell2: blue, back: wht, skin: blk, acc: blk, pelvisMat: blk, armMat: blue, foreMat: wht, thighMat: blue, shinMat: wht, capMat: blk, footMat: blk, handMat: blk, w: 1.15, shX: .245, hipX: .115, ua: .054, ub: .046, fa: .05, fb: .038, ta: .082, tb: .06, ca: .06, cb: .042, cap: .076, sq: 3,
      pose: { sh: [.12, .2], el: -.6 },
      torso: [[1.06, .2, .17, 0, 2.8], [1.11, .27, .21, 0, 3], [1.22, .35, .25, .008, 3.2], [1.34, .42, .255, .01, 3.2], [1.41, .4, .21, 0, 3], [1.45, .28, .15, 0, 2.6], [1.475, .13, .1, 0, 2]],
      head(b, h) {
        b.add(h, gPuck(.118, .085, 'z', .02), wht, 'shell', { p: [0, .02, -.01], ex: [0, .02, -.24], cover: 1 });
        b.add(h, gPuck(.098, .03, 'z', .01), MT.gloss(), 'shell', { p: [0, .02, .032], ex: [0, .02, .3], cover: 1 });
        b.add(h, gTor(.103, .008), mat('#ffffff', { glow: .9 }), 'shell', { p: [0, .02, .038], ex: [0, .02, .3] });
        eyeDot(b, h, -.04, .03, .036, .018, { a: 1, ex: [0, 0, .06] }); eyeDot(b, h, .04, .03, .036, .018, { ex: [0, 0, .06] }); eyeDot(b, h, 0, -.02, .036, .014, { ex: [0, 0, .06] });
      },
      hand(b, el, y, s) { hand(b, el, y, s, blk, { n: 2, k: 1.3 }); }
    });
  },
  digit() {
    const teal = mat('#23938f', { rough: .45 }), blk = mat('#1e2125', { rough: .5 }), wht = mat('#dfe3e5', { rough: .4 });
    const b = humanoid({
      shell: teal, shell2: wht, back: blk, skin: blk, acc: blk, pelvisMat: teal, armMat: wht, foreMat: wht, capMat: blk, thighMat: blk, shinMat: wht, footMat: blk, shX: .22, hipX: .12, sq: 2.8, cap: .06, ta: .062, tb: .046, ca: .04, cb: .026,
      pose: { hip: .52, knee: -1.02, ank: .5, sh: [-.35, .05], el: -1.02 },
      torso: [[1.04, .2, .15, 0, 2.8], [1.09, .25, .2, 0, 3.2], [1.22, .3, .235, 0, 3.4], [1.36, .33, .23, 0, 3.4], [1.43, .3, .19, 0, 3], [1.47, .18, .13, 0, 2.6]],
      head(b, h) {
        b.add(h, gLoft([[-.06, .13, .1, 0, 3], [-.035, .2, .15, 0, 3.2], [.03, .22, .165, 0, 3.4], [.07, .2, .15, 0, 3.2], [.09, .13, .1, 0, 3]]), wht, 'shell', { ex: [0, .04, -.24], cover: 1 });
        b.add(h, gBox(.19, .075, .03, .02), MT.gloss(), 'shell', { p: [0, .02, .078], ex: [0, .02, .24], cover: 1 });
        for (const x of [-.05, .05]) b.add(h, gSph(.016, 1, 1.3, .3), mat('#e9fdff', { glow: .9 }), 'shell', { p: [x, .02, .094], ex: [0, .02, .24] });
      },
      hand(b, el, y, s) {
        const h = b.grp(el, [0, y, 0], [1.4, 0, 0]);
        b.add(h, gBox(.03, .06, .15, .012), blk, 'hands', { p: [-s * .004, -.02, .0], ex: [s * .12, 0, 0], a: 1 });
        for (const z of [-.055, .055]) b.add(h, gBox(.02, .1, .03, .008), blk, 'hands', { p: [-s * .014, -.09, z], ex: [s * .12, 0, 0] });
        b.add(h, gBox(.008, .08, .12, .003), MT.rubber(), 'hands', { p: [-s * .026, -.06, 0], ex: [s * .12, 0, 0] });
      },
      foot(b, A) {
        const f = b.grp(A, [0, -.04, .02]);
        b.add(f, gBox(.075, .03, .21, .012), blk, 'shell', { ex: [0, -.04, 0] });
        b.add(f, gBox(.078, .01, .215, .004), MT.rubber(), 'shell', { p: [0, -.02, 0], ex: [0, -.1, 0] });
      }
    });
    /* depth cameras on the chest and belly */
    for (const [y, z] of [[1.4, .118], [1.12, .112]]) {
      b.add(null, gBox(.11, .028, .026, .01), MT.metal(), 'eyes', { p: [0, y, z], ex: [0, 0, .55], a: 1 });
      for (const x of [-.036, .036]) b.add(null, gPuck(.009, .006, 'z', .002), MT.lens(), 'eyes', { p: [x, y, z + .015], ex: [0, 0, .55] });
    }
    /* the tote it carries */
    const tote = mat('#7c8794', { rough: .7 });
    b.tote = b.grp(null, [0, 1.13, .47]);
    for (const [p, s] of [[[0, -.09, 0], [.36, .012, .3]], [[0, 0, .15], [.38, .2, .012]], [[0, 0, -.15], [.38, .2, .012]], [[.19, 0, 0], [.012, .2, .3]], [[-.19, 0, 0], [.012, .2, .3]]]) b.add(b.tote, gBox(...s, .005), tote, 'prop', { p });
    return b;
  },
  neo() {
    const knit = mat('#d6cebf', { rough: 1 }), knit2 = mat('#c5bba9', { rough: 1 });
    return humanoid({
      shell: knit, shell2: knit, back: knit, skin: knit2, acc: knit2, pelvisMat: knit2, handMat: mat('#d9d2c4', { rough: .8 }), tip: mat('#efe9dd', { rough: .9 }), footMat: mat('#efeae0', { rough: .7 }), capMat: knit, cap: .07, sq: 2.1, ua: .05, ub: .042, fa: .042, fb: .032, ta: .078, tb: .058, ca: .058, cb: .042,
      joint: mat('#7d786f', { rough: .6, metal: .3 }),
      torso: [[1.02, .23, .17, 0, 2.2], [1.1, .25, .185, .002, 2.2], [1.22, .3, .2, .006, 2.3], [1.33, .35, .21, .006, 2.4], [1.4, .35, .185, 0, 2.3], [1.45, .24, .13, 0, 2.1], [1.49, .115, .1, 0, 2], [1.53, .1, .095, 0, 2]],
      waist: [[.95, .24, .17, 0, 2.2], [1.0, .23, .165, 0, 2.2], [1.05, .225, .16, 0, 2.2]],
      pelvis: [[.82, .12, .13, 0, 2.3], [.87, .25, .17, 0, 2.4], [.94, .275, .18, 0, 2.4], [.98, .24, .17, 0, 2.3]],
      head(b, h) {
        const sec = [[-.13, .085, .1, -.005, 2], [-.09, .135, .16, .002, 2.1], [-.01, .165, .2, .004, 2.1], [.07, .155, .185, -.002, 2.1], [.115, .1, .12, -.006, 2], [.13, .04, .05, -.006, 2]];
        b.add(h, gLoft(sec, { a0: 0, a1: PI }), knit, 'shell', { ex: [0, .02, .3], cover: 1 });
        b.add(h, gLoft(sec, { a0: PI, a1: 2 * PI }), knit, 'shell', { ex: [0, .02, -.24], cover: 1 });
        for (const x of [-1, 1]) b.add(h, gTor(.045, .0035, 'x'), mat('#fff6df', { glow: .9 }), 'shell', { p: [x * .082, 0, .0], r: [0, 0, 0], ex: [x * .12, 0, 0] });
        eyeDot(b, h, -.036, .012, .092, .014, { a: 1, ex: [0, 0, .03] }); eyeDot(b, h, .036, .012, .092, .014, { ex: [0, 0, .03] });
      }
    });
  },
  g1() {
    const sil = mat('#c3c8d0', { rough: .3, metal: .5 }), blk = mat('#1b1d22', { rough: .4, metal: .2 });
    const b = humanoid({
      shell: sil, shell2: sil, back: blk, skin: blk, acc: sil, pelvisMat: blk, capMat: blk, thighMat: sil, shinMat: sil, footMat: blk, handMat: blk, cap: .06, sq: 3, ua: .045, ub: .04, fa: .038, fb: .03, ta: .066, tb: .052, ca: .048, cb: .032, hipX: .11,
      torso: [[1.06, .17, .13, 0, 2.8], [1.12, .24, .17, 0, 3], [1.24, .3, .19, .006, 3], [1.35, .345, .2, .008, 3], [1.41, .31, .16, 0, 2.8], [1.45, .18, .12, 0, 2.4]],
      head(b, h) {
        const sec = [[-.12, .07, .08, 0, 2.2], [-.09, .12, .14, .004, 2.4], [0, .15, .18, .004, 2.5], [.07, .145, .175, -.002, 2.4], [.11, .1, .12, -.006, 2.2]];
        b.add(h, gLoft(sec, { a0: .1, a1: PI - .1 }), MT.gloss(), 'shell', { ex: [0, 0, .3], cover: 1 });
        b.add(h, gLoft(sec, { a0: PI - .1, a1: 2 * PI + .1 }), sil, 'shell', { ex: [0, 0, -.24], cover: 1 });
        const arc = new THREE.TorusGeometry(.055, .005, 8, 40, PI); arc.rotateX(-.12);
        b.add(h, arc, mat('#3aa0ff', { glow: 1.2 }), 'shell', { p: [0, .0, .094], ex: [0, 0, .3] });
        b.add(h, gPuck(.036, .05, 'y', .01), MT.dark(), 'lidar', { p: [0, .13, .01], ex: [0, .14, 0], a: 1 });
        b.add(h, gSph(.034, 1, .8, 1), MT.lens(), 'lidar', { p: [0, .155, .01], ex: [0, .14, 0] });
        b.add(h, gBox(.09, .025, .025, .009), MT.metal(), 'eyes', { p: [0, .045, .06], ex: [0, 0, .06], a: 1 });
        for (const x of [-.03, .0, .03]) b.add(h, gPuck(.008, .006, 'z', .002), MT.lens(), 'eyes', { p: [x, .045, .075], ex: [0, 0, .06] });
      },
      hand(b, el, y, s) { hand(b, el, y, s, blk, { n: 2, k: 1.15 }); }
    });
    b.g.scale.setScalar(.78); b.g.position.y = 0; return b.ground();
  },

  anymal() {
    const b = new Bot(), red = mat('#d2342a', { rough: .4 }), slate = mat('#39424d', { rough: .5 }), blk = MT.dark();
    /* body */
    b.add(null, gBox(.24, .15, .62, .02), MT.steel(), 'frame', { p: [0, .62, 0] });
    b.add(null, gBox(.17, .1, .34, .014), MT.bat(), 'battery', { p: [0, .6, -.02], ex: [0, -.24, 0], a: 1 });
    for (const z of [-.12, -.02, .08]) b.add(null, gBox(.174, .104, .014, .003), MT.batHot(), 'battery', { p: [0, .6, z], ex: [0, -.24, 0] });
    b.add(null, gBox(.18, .014, .2, .005), MT.pcb(), 'compute', { p: [0, .7, .04], ex: [0, .12, 0], a: 1 });
    b.add(null, gBox(.06, .014, .06, .004), MT.chip(), 'compute', { p: [0, .712, .07], ex: [0, .12, 0] });
    b.add(null, gBox(.06, .014, .06, .004), MT.chip(), 'compute', { p: [0, .712, -.01], ex: [0, .12, 0] });
    b.add(null, gBox(.05, .035, .05, .008), mat('#e8b23a', { rough: .4 }), 'imu', { p: [0, .69, -.14], ex: [0, .14, -.02], a: 1 });
    for (const s of [-1, 1]) {
      b.add(null, gLoft([[-.32, .1, .13, 0, 3], [-.27, .12, .17, 0, 3.2], [0, .125, .19, 0, 3.4], [.27, .12, .17, 0, 3.2], [.32, .1, .13, 0, 3]].map(q => [q[0], q[1], q[2], q[3], q[4]])).rotateX(PI / 2), red, 'shell', { p: [s * .1, .63, 0], ex: [s * .3, .08, 0], cover: 1, a: s > 0 });
      b.add(null, gTube([[s * .13, .72, -.24], [s * .135, .76, -.2], [s * .135, .76, .2], [s * .13, .72, .24]], .009), slate, 'shell', { ex: [s * .3, .12, 0] });
    }
    b.add(null, gBox(.2, .02, .46, .008), slate, 'shell', { p: [0, .725, 0], ex: [0, .36, 0], cover: 1 });
    /* front and back sensor faces */
    for (const s of [-1, 1]) {
      b.add(null, gBox(.23, .16, .06, .02), slate, 'shell', { p: [0, .62, s * .34], ex: [0, 0, s * .16] });
      b.add(null, gBox(.11, .03, .02, .008), MT.metal(), 'eyes', { p: [0, .655, s * .375], ex: [0, 0, s * .26], a: s > 0 });
      for (const x of [-.036, .036]) b.add(null, gPuck(.01, .008, 'z', .002), MT.lens(), 'eyes', { p: [x, .655, s * .387], ex: [0, 0, s * .26] });
      b.add(null, gPuck(.024, .02, 'z', .004), MT.lens(), 'eyes', { p: [0, .6, s * .375], ex: [0, 0, s * .26] });
    }
    /* lidar tower */
    b.add(null, gBox(.12, .05, .12, .012), slate, 'shell', { p: [0, .76, -.24], ex: [0, .28, -.1] });
    b.add(null, gPuck(.05, .03, 'y', .006), blk, 'lidar', { p: [0, .8, -.24], ex: [0, .36, -.1] });
    const L = b.add(null, gCyl(.048, .048, .045), MT.lens(), 'lidar', { p: [0, .836, -.24], ex: [0, .36, -.1], a: 1 });
    b.add(null, gPuck(.05, .02, 'y', .006), blk, 'lidar', { p: [0, .868, -.24], ex: [0, .36, -.1] });
    /* inspection head */
    b.add(null, gPuck(.045, .06, 'y'), slate, 'payload', { p: [0, .765, .17], ex: [0, .32, .05] });
    b.add(null, gBox(.17, .14, .13, .024), slate, 'payload', { p: [0, .865, .17], ex: [0, .4, .05], a: 1 });
    b.add(null, gPuck(.036, .02, 'z', .005), MT.lens(), 'payload', { p: [-.034, .88, .24], ex: [0, .4, .05] });
    b.add(null, gPuck(.022, .02, 'z', .004), mat('#a33b2a', { rough: .1, clear: 1 }), 'payload', { p: [.042, .895, .24], ex: [0, .4, .05] });
    b.add(null, gPuck(.018, .02, 'z', .004), mat('#fff3cf', { glow: .7 }), 'payload', { p: [.042, .84, .24], ex: [0, .4, .05] });
    /* legs */
    for (const s of [-1, 1]) for (const f of [-1, 1]) {
      const h = b.grp(null, [s * .13, .6, f * .3]);
      b.add(h, gPuck(.056, .1, 'z', .012), slate, 'rotary', { p: [0, 0, f * .045], ex: [s * .05, 0, f * .06], a: s > 0 && f > 0 });
      const t = b.grp(h, [s * .09, 0, f * .06], [f * -.55 * -1, 0, 0]);
      b.add(t, gPuck(.062, .08, 'x', .012), slate, 'rotary', { ex: [s * .1, 0, 0] });
      b.add(t, gLoft([[0, .05, .09, 0, 3], [-.04, .06, .11, 0, 3], [-.16, .05, .08, 0, 3], [-.27, .05, .09, 0, 3], [-.3, .04, .07, 0, 3]]), slate, 'shell', { p: [s * .055, 0, 0], ex: [s * .2, 0, 0], cover: 1 });
      b.add(t, gBox(.02, .28, .035, .006), MT.steel(), 'frame', { p: [s * .055, -.14, 0] });
      const k = b.grp(t, [s * .055, -.29, 0], [f * 1.12 * -1, 0, 0]);
      b.add(k, gPuck(.05, .075, 'x', .01), slate, 'rotary', { ex: [s * .1, 0, 0] });
      b.add(k, gCyl(.02, .013, .3), MT.metal(), 'frame', { p: [0, -.16, 0] });
      b.add(k, gSph(.027), MT.rubber(), 'shell', { p: [0, -.325, 0], ex: [0, -.05, 0] });
    }
    return b.ground();
  },

  stretch() {
    const b = new Bot(), wht = mat('#e4e7e9', { rough: .4 }), blk = mat('#1c1e22', { rough: .5 }), arm = mat('#cfd4d8', { rough: .35, metal: .2 });
    const grn = mat('#35e07a', { glow: 1 });
    /* base */
    b.add(null, gBox(.95, .1, 1.15, .03), MT.steel(), 'frame', { p: [0, .2, 0] });
    b.add(null, gBox(.62, .2, .8, .02), MT.bat(), 'battery', { p: [0, .36, 0], ex: [0, 0, -1.05], a: 1 });
    for (const z of [-.25, 0, .25]) b.add(null, gBox(.63, .21, .02, .004), MT.batHot(), 'battery', { p: [0, .36, z], ex: [0, 0, -1.05] });
    for (const s of [-1, 1]) {
      b.add(null, gBox(.14, .36, 1.2, .04), wht, 'shell', { p: [s * .45, .38, 0], ex: [s * .5, 0, 0], cover: 1, a: s > 0 });
      b.add(null, gBox(.02, .14, .7, .008), blk, 'shell', { p: [s * .523, .4, 0], ex: [s * .5, 0, 0] });
      b.add(null, gBox(.012, .03, .3, .004), grn, 'shell', { p: [s * .532, .4, .2], ex: [s * .5, 0, 0] });
      for (const z of [-.42, .42]) {
        b.add(null, gPuck(.12, .09, 'x', .02), MT.rubber(), 'drive', { p: [s * .36, .12, z], ex: [s * .12, -.0, 0], a: s > 0 && z > 0 });
        b.add(null, gPuck(.06, .1, 'x', .01), MT.metal(), 'drive', { p: [s * .36, .12, z], ex: [s * .12, 0, 0] });
      }
    }
    b.add(null, gBox(.78, .36, .1, .03), blk, 'shell', { p: [0, .38, .56], ex: [0, 0, .35], cover: 1 });
    b.add(null, gBox(.78, .36, .1, .03), blk, 'shell', { p: [0, .38, -.56], ex: [0, 0, -.3], cover: 1 });
    b.add(null, gBox(.8, .05, 1.05, .02), blk, 'shell', { p: [0, .58, 0], ex: [0, .1, 0] });
    for (const s of [-1, 1]) { b.add(null, gBox(.12, .05, .05, .012), MT.dark(), 'lidar', { p: [s * .36, .14, .62], ex: [0, 0, .36], a: s > 0 }); b.add(null, gCyl(.022, .022, .03), MT.lens(), 'lidar', { p: [s * .36, .18, .62], ex: [0, 0, .36] }); }
    /* turntable, perception mast */
    b.add(null, gPuck(.3, .1, 'y', .02), blk, 'rotary', { p: [0, .65, 0], ex: [0, .1, 0] });
    b.add(null, gBox(.17, 1.05, .19, .03), blk, 'mast', { p: [-.24, 1.2, -.1], ex: [-.2, .1, 0], a: 0 });
    b.add(null, gBox(.012, .6, .03, .004), grn, 'mast', { p: [-.327, 1.25, -.02], ex: [-.2, .1, 0] });
    b.add(null, gBox(.2, .2, .22, .03), wht, 'mast', { p: [-.24, 1.8, -.1], ex: [-.2, .1, 0] });
    for (const [x, y] of [[-.29, 1.84], [-.19, 1.84], [-.24, 1.76]]) { b.add(null, gPuck(.028, .03, 'z', .005), MT.joint(), 'eyes', { p: [x, y, .015], ex: [-.2, .1, .16], a: 1 }); b.add(null, gSph(.02, 1, 1, .5), MT.lens(), 'eyes', { p: [x, y, .03], ex: [-.2, .1, .16] }); }
    b.add(null, gBox(.12, .2, .012, .004), MT.pcb(), 'compute', { p: [-.24, 1.02, .0], ex: [-.2, .1, .26], a: 1 });
    b.add(null, gBox(.05, .05, .014, .004), MT.chip(), 'compute', { p: [-.24, 1.05, .006], ex: [-.2, .1, .26] });
    /* arm */
    const s0 = b.grp(null, [.08, .78, 0]);
    b.add(s0, gBox(.24, .24, .26, .05), arm, 'frame', { p: [0, 0, 0] });
    const s1 = b.grp(s0, [.0, .1, 0], [-.18, 0, 0]);
    b.add(s1, gPuck(.13, .34, 'x', .02), blk, 'rotary', { ex: [.18, 0, 0], a: 1 });
    b.add(s1, gLoft([[0, .15, .2, 0, 3], [.1, .17, .22, 0, 3.2], [.5, .14, .17, 0, 3], [.86, .14, .18, 0, 3.2], [.95, .12, .15, 0, 3]]), arm, 'shell', { ex: [0, 0, -.16] });
    const s2 = b.grp(s1, [0, .93, 0], [1.72, 0, 0]);
    b.add(s2, gPuck(.105, .3, 'x', .02), blk, 'rotary', { ex: [.18, 0, 0] });
    b.add(s2, gLoft([[0, .13, .17, 0, 3], [.1, .14, .17, 0, 3.2], [.42, .11, .13, 0, 3], [.66, .1, .12, 0, 3.2], [.72, .09, .1, 0, 3]]), arm, 'shell', { ex: [0, .1, -.1] });
    const s3 = b.grp(s2, [0, .74, 0], [1.6, 0, 0]);
    b.add(s3, gPuck(.075, .2, 'x', .014), blk, 'rotary', { ex: [.14, 0, 0] });
    b.add(s3, gCyl(.05, .05, .14), arm, 'rotary', { p: [0, .1, 0] });
    b.add(s3, gPuck(.056, .024, 'y', .004), MT.gold(), 'gripper', { p: [0, .185, 0], ex: [0, .1, 0] });
    b.add(s3, gBox(.36, .05, .28, .02), blk, 'gripper', { p: [0, .225, 0], ex: [0, .2, 0], a: 1 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) b.add(s3, gCyl(.022, .03, .04, 'y', 16), mat('#30343a', { rough: .8 }), 'gripper', { p: [-.14 + i * .07, .268, -.1 + j * .067], ex: [0, .26, 0] });
    b.add(s3, gBox(.44, .32, .36, .008), mat('#c79a62', { rough: .9 }), 'prop', { p: [0, .45, 0] });
    b.add(s3, gBox(.445, .05, .362, .004), mat('#e2c08e', { rough: .7 }), 'prop', { p: [0, .45, 0] });
    b.g.scale.setScalar(.9);
    return b.ground();
  },

  ur() {
    const b = new Bot(), tube = mat('#c9ced3', { rough: .3, metal: .55 }), cap = mat('#7fa6c9', { rough: .45 }), blk = MT.dark();
    const table = mat('#d5d9dd', { rough: .5, metal: .3 });
    b.add(null, gBox(.46, .06, .46, .012), table, 'frame', { p: [0, .72, 0] });
    for (const x of [-.19, .19]) for (const z of [-.19, .19]) b.add(null, gBox(.05, .7, .05, .006), MT.steel(), 'frame', { p: [x, .35, z] });
    /* control box and pendant */
    b.add(null, gBox(.36, .4, .22, .014), tube, 'compute', { p: [-.02, .27, -.02], ex: [0, 0, .34], a: 1 });
    b.add(null, gBox(.24, .05, .01, .004), blk, 'compute', { p: [-.02, .38, .095], ex: [0, 0, .34] });
    b.add(null, gBox(.26, .19, .03, .012), blk, 'shell', { p: [.42, .8, .16], r: [-.5, 0, 0], ex: [.14, 0, .05] });
    b.add(null, gBox(.22, .14, .004, .001), mat('#9fd0ff', { glow: .55, rough: .2 }), 'shell', { p: [.42, .809, .176], r: [-.5, 0, 0], ex: [.14, 0, .05] });
    b.add(null, gPuck(.018, .02, 'z', .004), mat('#e03426', { rough: .4 }), null, { p: [.527, .845, .16], r: [-.5, 0, 0], ex: [.2, .05, .07], a: 1 });
    b.add(null, gRod([.42, 0, .1], [.42, .72, .1], .016), MT.steel(), 'frame');
    b.add(null, gBox(.24, .02, .24, .008), MT.steel(), 'frame', { p: [.42, .01, .1] });
    /* arm */
    const J = (g, r, l, ax, p, ex, a) => { b.add(g, gPuck(r, l, ax, .012), tube, 'rotary', { p, ex, a }); };
    const capd = (g, r, ax, p, ex, r0) => b.add(g, gPuck(r, .022, ax, .008), cap, 'rotary', { p, ex });
    b.add(null, gPuck(.085, .02, 'y', .004), tube, 'frame', { p: [0, .76, 0] });
    const a0 = b.grp(null, [0, .77, 0], [0, .5, 0]);
    J(a0, .062, .12, 'y', [0, .06, 0], [0, 0, 0]);
    J(a0, .062, .14, 'x', [.035, .15, 0], [.1, 0, 0], 1); capd(a0, .063, 'x', [-.045, .15, 0], [-.12, 0, 0]);
    const a1 = b.grp(a0, [.13, .15, 0], [-.35, 0, 0]);
    J(a1, .06, .12, 'x', [0, 0, 0], [.16, 0, 0]); capd(a1, .061, 'x', [.07, 0, 0], [.26, 0, 0]);
    b.add(a1, gCyl(.042, .042, .4), tube, 'shell', { p: [0, .21, 0], a: 1 });
    const a2 = b.grp(a1, [0, .425, 0], [1.75, 0, 0]);
    J(a2, .052, .12, 'x', [0, 0, 0], [.16, 0, 0]); capd(a2, .053, 'x', [.07, 0, 0], [.24, 0, 0]);
    J(a2, .048, .09, 'x', [-.1, 0, 0], [-.04, 0, 0]);
    b.add(a2, gCyl(.034, .034, .36), tube, 'shell', { p: [-.1, .2, 0] });
    const a3 = b.grp(a2, [-.1, .392, 0], [1.74, 0, 0]);
    J(a3, .04, .1, 'x', [0, 0, 0], [-.1, 0, 0]); capd(a3, .041, 'x', [-.06, 0, 0], [-.18, 0, 0]);
    J(a3, .04, .1, 'y', [.075, .0, 0], [.02, 0, 0]); 
    J(a3, .04, .09, 'z', [.075, .085, 0], [.02, .04, 0]); capd(a3, .041, 'z', [.075, .085, -.055], [.02, .04, -.08]);
    const t = b.grp(a3, [.075, .14, .0]);
    b.add(t, gPuck(.036, .034, 'y', .004), MT.gold(), 'touch', { p: [0, .01, 0], ex: [0, .1, 0], a: 1 });
    /* wrist camera */
    b.add(t, gBox(.05, .012, .1, .003), blk, 'eyes', { p: [0, .034, .05], ex: [0, .14, .1] });
    b.add(t, gBox(.124, .029, .026, .01), MT.metal(), 'eyes', { p: [0, .05, .1], ex: [0, .14, .16], a: 1 });
    for (const x of [-.045, -.012, .045]) b.add(t, gPuck(.0085, .006, 'y', .002), MT.lens(), 'eyes', { p: [x, .067, .1], ex: [0, .14, .16] });
    b.add(t, gBox(.016, .012, .012, .002), mat('#e0562f', { rough: .4 }), 'imu', { p: [.02, .05, .1], ex: [.0, .14, .3], a: 1 });
    /* 2F gripper */
    const G = b.grp(t, [0, .05, 0]);
    b.add(G, gLoft([[0, .07, .07, 0, 2.6], [.03, .085, .075, 0, 3], [.075, .1, .06, 0, 3.2], [.09, .09, .05, 0, 3]]), blk, 'gripper', { ex: [0, .26, 0], a: 1 });
    for (const s of [-1, 1]) {
      b.add(G, gRod([s * .034, .085, 0], [s * .072, .13, 0], .009), MT.metal(), 'gripper', { ex: [s * .04, .3, 0] });
      b.add(G, gRod([s * .022, .092, 0], [s * .056, .145, 0], .006), MT.steel(), 'gripper', { ex: [s * .04, .3, 0] });
      b.add(G, gBox(.016, .06, .026, .004), blk, 'gripper', { p: [s * .062, .16, 0], ex: [s * .04, .32, 0] });
      b.add(G, gBox(.007, .045, .024, .002), MT.rubber(), 'gripper', { p: [s * .05, .168, 0], ex: [s * .02, .34, 0] });
    }
    b.add(G, gBox(.09, .05, .05, .006), mat('#e8e1d2', { rough: .8 }), 'prop', { p: [0, .175, 0] });
    return b.ground();
  },

  locus() {
    const b = new Bot(), wht = mat('#eef0f1', { rough: .35 }), blk = mat('#24272c', { rough: .5 }), bin = mat('#2b62c4', { rough: .6 });
    b.add(null, gPuck(.27, .05, 'y', .012), MT.steel(), 'frame', { p: [0, .1, 0] });
    b.add(null, gLoft([[.06, .52, .56, 0, 2.2], [.1, .58, .62, 0, 2.3], [.2, .56, .6, 0, 2.3], [.25, .46, .5, 0, 2.3]], { a0: 0, a1: PI }), blk, 'shell', { ex: [0, 0, .32], cover: 1, a: 1 });
    b.add(null, gLoft([[.06, .52, .56, 0, 2.2], [.1, .58, .62, 0, 2.3], [.2, .56, .6, 0, 2.3], [.25, .46, .5, 0, 2.3]], { a0: PI, a1: 2 * PI }), blk, 'shell', { ex: [0, 0, -.32], cover: 1 });
    b.add(null, gBox(.26, .09, .2, .01), MT.bat(), 'battery', { p: [0, .17, -.09], ex: [0, 0, -.12], a: 1 });
    b.add(null, gBox(.262, .092, .02, .003), MT.batHot(), 'battery', { p: [0, .17, -.09], ex: [0, 0, -.12] });
    b.add(null, gBox(.16, .012, .12, .004), MT.pcb(), 'compute', { p: [0, .2, .1], ex: [0, .1, .06], a: 1 });
    b.add(null, gBox(.05, .014, .05, .004), MT.chip(), 'compute', { p: [0, .21, .1], ex: [0, .1, .06] });
    for (const s of [-1, 1]) { b.add(null, gPuck(.075, .045, 'x', .01), MT.rubber(), 'drive', { p: [s * .2, .075, 0], ex: [s * .3, 0, 0], a: s > 0 }); b.add(null, gPuck(.035, .07, 'x', .006), MT.metal(), 'drive', { p: [s * .17, .075, 0], ex: [s * .3, 0, 0] }); }
    for (const z of [-.2, .2]) b.add(null, gPuck(.03, .025, 'x', .006), MT.rubber(), 'drive', { p: [0, .03, z] });
    b.add(null, gBox(.12, .035, .03, .012), MT.gloss(), 'eyes', { p: [0, .17, .305], ex: [0, 0, .42] });
    /* column */
    b.add(null, gLoft([[.24, .32, .28, .1, 3], [.3, .3, .2, .12, 3], [.7, .24, .12, .13, 3.2], [1.15, .18, .09, .12, 3.2], [1.22, .15, .07, .12, 3]]), wht, 'shell', { ex: [0, .1, .3] });
    b.add(null, gBox(.14, .025, .02, .006), MT.gloss(), 'eyes', { p: [0, 1.06, .172], ex: [0, .1, .42], a: 1 });
    for (const x of [-.045, .045]) b.add(null, gPuck(.009, .006, 'z', .002), MT.lens(), 'eyes', { p: [x, 1.06, .184], ex: [0, .1, .42] });
    b.add(null, gTor(.29, .008, 'y'), mat('#46b4ff', { glow: 1 }), 'shell', { p: [0, .255, 0], r: [0, 0, 0], ex: [0, .04, 0] });
    /* tablet */
    b.add(null, gRod([0, 1.2, .12], [0, 1.36, .06], .012), blk, 'frame');
    b.add(null, gBox(.22, .16, .018, .01), blk, 'screen', { p: [0, 1.43, .03], r: [-.45, PI, 0], ex: [0, .18, 0], a: 1 });
    b.add(null, gBox(.19, .13, .004, .001), mat('#8fd3ff', { glow: .7 }), 'screen', { p: [0, 1.434, .02], r: [-.45, PI, 0], ex: [0, .18, 0] });
    /* totes */
    for (const [y, m] of [[.34, bin], [.62, mat('#f0b429', { rough: .6 })]]) for (const [p, s] of [[[0, -.09, 0], [.34, .012, .32]], [[0, 0, .16], [.34, .2, .012]], [[0, 0, -.16], [.34, .2, .012]], [[.17, 0, 0], [.012, .2, .32]], [[-.17, 0, 0], [.012, .2, .32]]]) b.add(null, gBox(...s, .005), m, 'cargo', { p: [p[0], y + p[1], p[2] - .13], ex: [0, .12, -.5], a: 1 });
    b.add(null, gBox(.36, .014, .36, .006), blk, 'cargo', { p: [0, .51, -.13], ex: [0, .08, -.3] });
    return b.ground();
  },

  serve() {
    const b = new Bot(), wht = mat('#eceeee', { rough: .35 }), grn = mat('#0f8f6b', { rough: .4 }), blk = mat('#17191d', { rough: .45 });
    const rot = g => g.rotateX(PI / 2);
    b.add(null, gBox(.4, .06, .7, .02), MT.steel(), 'frame', { p: [0, .32, 0] });
    b.add(null, gBox(.3, .1, .4, .014), MT.bat(), 'battery', { p: [0, .4, -.05], ex: [0, -.02, -.75], a: 1 });
    for (const z of [-.17, -.05, .07]) b.add(null, gBox(.304, .104, .014, .003), MT.batHot(), 'battery', { p: [0, .4, z], ex: [0, -.02, -.75] });
    b.add(null, gBox(.012, .16, .2, .004), MT.pcb(), 'compute', { p: [.17, .55, .14], ex: [.0, .02, .5], a: 1 });
    b.add(null, gBox(.014, .06, .06, .004), MT.chip(), 'compute', { p: [.178, .56, .14], ex: [.0, .02, .5] });
    /* body */
    const sec = [[-.38, .4, .3, 0, 3.4], [-.34, .5, .42, 0, 3.6], [0, .53, .46, 0, 4], [.34, .5, .42, 0, 3.6], [.38, .4, .32, 0, 3.4]];
    b.add(null, gLoft([[.36, .42, .62, 0, 4], [.4, .5, .72, 0, 4.4], [.62, .54, .8, 0, 4.6], [.78, .55, .82, 0, 4.6]], { caps: true }), wht, 'shell', { ex: [0, .1, 0], cover: 1, a: 1 });
    b.add(null, gLoft([[.785, .55, .82, 0, 4.6], [.83, .53, .8, 0, 4.4], [.86, .44, .7, 0, 4]]), grn, 'cargo', { ex: [0, .42, 0], a: 1 });
    for (const s of [-1, 1]) b.add(null, gBox(.012, .1, .55, .005), grn, 'shell', { p: [s * .272, .7, -.04], ex: [s * .2, .1, 0] });
    b.add(null, gBox(.44, .34, .03, .03), MT.gloss(), 'shell', { p: [0, .6, .405], ex: [0, .1, .24] });
    for (const s of [-1, 1]) {
      b.add(null, gPuck(.056, .012, 'z', .004), mat('#ffffff', { glow: .6 }), 'shell', { p: [s * .09, .64, .422], ex: [0, .1, .24] });
      b.add(null, gPuck(.026, .014, 'z', .004), MT.gloss(), 'shell', { p: [s * .082, .646, .428], ex: [0, .1, .24] });
    }
    /* cameras around the body */
    for (const [x, y, z] of [[0, .74, .425], [-.18, .5, .425], [.18, .5, .425]]) b.add(null, gPuck(.018, .02, 'z', .004), MT.lens(), 'eyes', { p: [x, y, z], ex: [0, .1, .4], a: 1 });
    for (const s of [-1, 1]) b.add(null, gPuck(.018, .02, 'x', .004), MT.lens(), 'eyes', { p: [s * .28, .72, .3], ex: [s * .3, .1, 0] });
    /* sensor mast */
    b.add(null, gBox(.13, .16, .15, .03), blk, 'shell', { p: [0, .93, .22], ex: [0, .5, 0] });
    b.add(null, gPuck(.05, .02, 'y', .006), blk, 'lidar', { p: [0, 1.02, .22], ex: [0, .62, 0] });
    b.add(null, gCyl(.047, .047, .055), MT.lens(), 'lidar', { p: [0, 1.056, .22], ex: [0, .62, 0], a: 1 });
    b.add(null, gPuck(.05, .02, 'y', .006), blk, 'lidar', { p: [0, 1.094, .22], ex: [0, .62, 0] });
    b.add(null, gRod([.2, .85, -.3], [.2, 1.35, -.34], .005, .003), blk, 'radio', { ex: [.05, .3, -.1], a: 1 });
    b.add(null, gBox(.05, .07, .004, .001), mat('#ff7a2e', { rough: .6 }), 'radio', { p: [.2, 1.33, -.34], ex: [.05, .3, -.1] });
    /* wheels */
    for (const s of [-1, 1]) for (const z of [-.33, .3]) {
      b.add(null, gBox(.04, .2, .06, .012), blk, 'drive', { p: [s * .26, .26, z], ex: [s * .16, 0, 0] });
      b.add(null, gPuck(.15, .09, 'x', .03), MT.rubber(), 'drive', { p: [s * .32, .15, z], ex: [s * .24, 0, 0], a: s > 0 && z > 0 });
      b.add(null, gPuck(.075, .1, 'x', .01), MT.steel(), 'drive', { p: [s * .32, .15, z], ex: [s * .24, 0, 0] });
      b.add(null, gPuck(.05, .03, 'x', .006), MT.copper(), 'drive', { p: [s * .27, .15, z], ex: [s * .16, 0, 0] });
    }
    return b.ground();
  },

  zipline() {
    const b = new Bot(), wht = mat('#f3f4f5', { rough: .35 }), red = mat('#d8402f', { rough: .4 }), blk = mat('#1b1d21', { rough: .45 });
    const A = b.grp(null, [0, 1.55, 0]);
    const long = secs => gLoft(secs).rotateX(PI / 2);
    b.add(A, long([[-.8, .05, .05, -.03, 2], [-.6, .1, .1, -.02, 2.2], [-.2, .2, .22, 0, 2.6], [.25, .22, .24, 0, 2.6], [.5, .16, .16, .02, 2.4], [.62, .05, .05, .03, 2]]), wht, 'shell', { ex: [0, .22, 0], cover: 1, a: 1 });
    /* wing */
    const wing = (sp, ch, th) => { const s = new THREE.Shape(); s.moveTo(ch * .5, 0); s.quadraticCurveTo(ch * .35, th, 0, th * .8); s.quadraticCurveTo(-ch * .3, th * .4, -ch * .5, 0); s.quadraticCurveTo(-ch * .1, -th * .15, ch * .5, 0); const g = new THREE.ExtrudeGeometry(s, { depth: sp, bevelEnabled: false, curveSegments: 12 }); g.rotateY(-PI / 2); return g; };
    for (const s of [-1, 1]) {
      const w = wing(1.15, .3, .035); if (s > 0) w.translate(1.15, 0, 0);
      b.add(A, w, red, 'shell', { p: [0, .11, .05], ex: [s * .25, .12, 0] });
      /* booms with rotors */
      const B = b.grp(A, [s * .5, .08, 0]);
      b.add(B, gRod([0, 0, -.5], [0, 0, .5], .018), blk, 'drive', { ex: [s * .25, .12, 0] });
      for (const z of [-.48, .48]) {
        b.add(B, gPuck(.034, .06, 'y', .008), blk, 'drive', { p: [0, .035, z], ex: [s * .25, .2, 0], a: s > 0 && z > 0 });
        const P = b.grp(B, [0, .08, z]);
        for (const k of [0, 1]) b.add(P, gBox(.46, .006, .036, .002), red, 'drive', { p: [0, 0, 0], r: [k ? .18 : -.18, k * PI, 0], ex: [s * .25, .24, 0] });
        b.add(P, gPuck(.018, .016, 'y', .004), blk, 'drive', { ex: [s * .25, .24, 0] });
        b.ticks.push((t, on) => { if (on) P.rotation.y = t * 9 * s; });
      }
      b.add(A, wing(.34, .16, .02).rotateZ(s * .7), red, 'shell', { p: [s > 0 ? .28 : -.02, s > 0 ? .22 : 0, -.72], ex: [0, .1, -.3] });
    }
    const R = b.grp(A, [0, -.02, -.85]);
    for (const k of [0, 1]) b.add(R, gBox(.36, .036, .006, .002), red, 'drive', { r: [k ? .2 : -.2, 0, k * PI], ex: [0, 0, -.3] });
    b.ticks.push((t, on) => { if (on) R.rotation.z = t * 8; });
    b.add(A, gBox(.12, .1, .34, .014), MT.bat(), 'battery', { p: [0, 0, .08], ex: [0, 0, 0], a: 1 });
    for (const z of [-.02, .18]) b.add(A, gBox(.124, .104, .016, .003), MT.batHot(), 'battery', { p: [0, 0, z] });
    b.add(A, gBox(.12, .012, .16, .004), MT.pcb(), 'compute', { p: [0, .01, .36], ex: [0, -.0, .22], a: 1 });
    b.add(A, gBox(.05, .014, .05, .004), MT.chip(), 'compute', { p: [0, .018, .36], ex: [0, 0, .22] });
    b.add(A, gPuck(.03, .02, 'y', .006), wht, 'imu', { p: [0, .125, -.25], ex: [0, .34, 0], a: 1 });
    for (const x of [-.06, .06]) b.add(A, gPuck(.018, .02, 'z', .004), MT.lens(), 'eyes', { p: [x, .0, .54], ex: [0, .0, .4], a: 1 });
    /* tether and droid */
    b.add(A, gRod([0, -.1, 0], [0, -.86, 0], .003), blk, 'gripper', { a: 0 });
    b.add(A, gPuck(.05, .09, 'x', .01), MT.steel(), 'gripper', { p: [0, -.09, 0], ex: [0, -.06, 0] });
    const D = b.grp(A, [0, -1.02, 0]);
    b.add(D, long([[-.22, .16, .16, 0, 2.4], [-.17, .24, .22, 0, 2.8], [.05, .27, .24, 0, 3], [.2, .24, .2, .01, 2.8], [.27, .15, .13, .02, 2.6]]), wht, 'gripper', { a: 1 });
    b.add(D, gBox(.17, .11, .05, .03), MT.gloss(), 'gripper', { p: [0, .0, .245], r: [-.2, 0, 0] });
    b.add(D, gTor(.1, .018, 'z'), wht, 'gripper', { p: [0, .03, -.25] });
    const F = b.grp(D, [0, .03, -.25]);
    for (let i = 0; i < 5; i++) b.add(F, gBox(.085, .02, .004, .001).translate(.045, 0, 0), blk, 'gripper', { r: [.5, 0, i * PI * .4] });
    b.ticks.push((t, on) => { if (on) F.rotation.z = -t * 10; });
    for (const s of [-1, 1]) b.add(D, gBox(.006, .02, .16, .003), mat('#5ff0b4', { glow: 1 }), 'gripper', { p: [s * .134, .03, .02] });
    for (const s of [-1, 1]) for (const z of [-.12, .15]) b.add(D, gCap(.012, .04), blk, 'gripper', { p: [s * .08, -.13, z] });
    b.add(D, gBox(.16, .09, .16, .008), mat('#c79a62', { rough: .9 }), 'prop', { p: [0, -.2, .0] });
    b.g.scale.setScalar(.92);
    b.g.updateMatrixWorld(true); b.air = 1; b.g.position.y = .02;
    return b;
  },
};
/* ---------- Types of robots: one generic figure per kind, for the wider lists. Not to scale, not one brand ---------- */

/* side profile [z, y] with rounded corners, extruded across x */
function gProfile(pts, w, r = .04) {
  const s = new THREE.Shape(), n = pts.length, V = p => new THREE.Vector2(...p);
  for (let i = 0; i < n; i++) {
    const a = V(pts[(i + n - 1) % n]), b = V(pts[i]), c = V(pts[(i + 1) % n]), k = Math.min(r, a.distanceTo(b) / 2.1, b.distanceTo(c) / 2.1);
    const p = b.clone().add(a.sub(b).setLength(k)), q = b.clone().add(c.sub(b).setLength(k));
    i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y); s.quadraticCurveTo(b.x, b.y, q.x, q.y);
  }
  s.closePath();
  const v = Math.min(.03, w / 6), g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * v, bevelEnabled: true, bevelSize: v * .8, bevelThickness: v, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(w - 2 * v) / 2); g.rotateY(-PI / 2); return g;
}
const TC = { blue: () => mat('#2f5f9e', { rough: .4 }), white: () => mat('#eef0f2', { rough: .36 }), red: () => mat('#c9432f', { rough: .45 }), green: () => mat('#1f8064', { rough: .45 }), yellow: () => mat('#efb52e', { rough: .5 }), box: () => mat('#c79a62', { rough: .9 }), wood: () => mat('#b98a56', { rough: .9 }), tote: () => mat('#3565bd', { rough: .6 }), glass: () => mat('#1c2a3a', { rough: .08, clear: 1 }), led: () => mat('#46b4ff', { glow: 1 }) };

/* industrial arm; returns the tool group, whose +y points out of the flange */
function armOn(b, par, o) {
  const q = o.q || [.25, 1.35, 1.1], c = o.c || TC.blue(), j = MT.joint(), g = b.grp(par, o.p || [0, 0, 0], [0, o.yaw ?? 1.15, 0]), t = o.thin || 1;
  g.scale.setScalar(o.k || 1);
  b.add(g, gLathe([[0, 0], [.2, 0], [.2, .04], [.15, .07], [.14, .2], [0, .2]]), j, 'frame');
  b.add(g, gLoft([[.18, .27, .3, 0, 3], [.24, .3, .34, .01, 3.4], [.44, .26, .32, .03, 3], [.5, .18, .24, .05, 2.6]]), c, 'rotary', { ex: [0, .02, 0], a: 1 });
  b.add(g, gPuck(.085, .12, 'z', .02), j, 'rotary', { p: [0, .3, -.2], ex: [0, 0, -.2] });
  const a1 = b.grp(g, [0, .42, .06], [q[0], 0, 0]);
  for (const s of [-1, 1]) b.add(a1, gPuck(.115 * t, .06, 'x', .014), j, 'rotary', { p: [s * .125, 0, 0], ex: [s * .2, 0, 0], a: s > 0 });
  b.add(a1, gLoft([[-.08, .1, .14, 0, 2.6], [0, .19 * t, .2 * t, 0, 2.8], [.3, .13 * t, .16 * t, 0, 3], [.58, .16 * t, .17 * t, 0, 2.8], [.67, .1, .11, 0, 2.6]]), c, 'shell', { ex: [0, .06, 0], a: 1 });
  const a2 = b.grp(a1, [0, .6, 0], [q[1], 0, 0]);
  for (const s of [-1, 1]) b.add(a2, gPuck(.09 * t, .05, 'x', .012), j, 'rotary', { p: [s * .105, 0, 0], ex: [s * .2, .06, 0] });
  b.add(a2, gBox(.17 * t, .2, .17 * t, .04), c, 'shell', { p: [0, .03, -.02], ex: [0, .1, 0] });
  b.add(a2, gPuck(.05, .1, 'y', .012), j, 'rotary', { p: [0, -.1, -.03], ex: [0, 0, 0] });
  b.add(a2, gLoft([[.12, .13 * t, .13 * t, 0, 2.6], [.3, .1 * t, .1 * t, 0, 2.5], [.5, .085, .085, 0, 2.4]]), c, 'shell', { ex: [0, .16, 0] });
  const a3 = b.grp(a2, [0, .56, 0], [q[2], 0, 0]);
  b.add(a3, gPuck(.056, .13, 'x', .012), j, 'rotary', { ex: [.0, .26, 0] });
  b.add(a3, gCyl(.042, .046, .07), c, 'shell', { p: [0, .055, 0], ex: [0, .3, 0] });
  b.add(a3, gPuck(.05, .02, 'y', .004), MT.metal(), 'touch', { p: [0, .1, 0], ex: [0, .34, 0], a: 1 });
  if (o.cable) b.add(g, gTube([[-.12, .5, -.05], [-.2, .85, -.04], [-.14, 1.15, .1], [-.09, 1.2, .3]], .014), MT.rubber(), 'frame');
  return b.grp(a3, [0, .11, 0]);
}
function cabinet(b, p, ex = [0, 0, -.3]) {
  b.add(null, gBox(.42, .8, .34, .02), mat('#d6dadf', { rough: .5 }), 'compute', { p: [p[0], .42, p[2]], ex, a: 1 });
  b.add(null, gBox(.2, .12, .01, .004), TC.led(), 'compute', { p: [p[0], .64, p[2] + .172], ex }); b.add(null, gPuck(.022, .02, 'z', .004), TC.red(), 'compute', { p: [p[0] + .13, .5, p[2] + .175], ex });
  for (let i = 0; i < 4; i++) b.add(null, gBox(.3, .012, .01, .003), MT.dark(), 'compute', { p: [p[0], .16 + i * .04, p[2] + .17], ex });
}
function camBar(b, par, p, r = [0, 0, 0], ex = [0, .1, .1]) {
  const g = b.grp(par, p, r); b.add(g, gBox(.13, .032, .03, .01), MT.metal(), 'eyes', { ex, a: 1 });
  for (const x of [-.045, 0, .045]) b.add(g, gPuck(.01, .008, 'z', .002), MT.lens(), 'eyes', { p: [x, 0, .017], ex });
}
function fingers2(b, t, prop) {
  b.add(t, gBox(.12, .07, .07, .014), MT.dark(), 'gripper', { p: [0, .04, 0], ex: [0, .2, 0], a: 1 });
  for (const s of [-1, 1]) b.add(t, gBox(.016, .11, .03, .004), MT.metal(), 'gripper', { p: [s * .042, .12, 0], ex: [s * .04, .26, 0] });
  if (prop) b.add(t, gBox(.066, .06, .06, .006), TC.box(), 'prop', { p: [0, .15, 0] });
}
function cups(b, t, w = .26, d = .18, load) {
  b.add(t, gBox(w, .035, d, .01), MT.dark(), 'gripper', { p: [0, .03, 0], ex: [0, .16, 0], a: 1 });
  for (const x of [-1, 0, 1]) for (const z of [-1, 1]) b.add(t, gCyl(.02, .013, .035, 'y', 16), mat('#e06b3c', { rough: .7 }), 'gripper', { p: [x * w * .36, .064, z * d * .33], ex: [0, .24, 0] });
  if (load) b.add(t, gBox(...load, .01), TC.box(), 'prop', { p: [0, .083 + load[1] / 2, 0] });
}
function wheels(b, r, x, zs, w = .06, ex = .22) {
  for (const s of [-1, 1]) zs.forEach((z, i) => { b.add(null, gPuck(r, w, 'x', Math.min(.02, r * .2)), MT.rubber(), 'drive', { p: [s * x, r, z], ex: [s * ex, 0, 0], a: s > 0 && !i }); b.add(null, gPuck(r * .52, w + .012, 'x', .006), MT.steel(), 'drive', { p: [s * x, r, z], ex: [s * ex, 0, 0] }); });
}
function brainBox(b, par, p, ex, k = 1) { b.add(par, gBox(.16 * k, .014, .12 * k, .004), MT.pcb(), 'compute', { p, ex, a: 1 }); b.add(par, gBox(.055 * k, .018, .055 * k, .004), MT.chip(), 'compute', { p: [p[0], p[1] + .006, p[2]], ex }); }
function cells(b, par, s, p, ex) { b.add(par, gBox(...s, .012), MT.bat(), 'battery', { p, ex, a: 1 }); for (const f of [-.3, 0, .3]) b.add(par, gBox(s[0] + .004, s[1] + .004, .014, .003), MT.batHot(), 'battery', { p: [p[0], p[1], p[2] + f * s[2]], ex }); }
function lidarOn(b, par, p, k = 1, ex = [0, .2, 0]) { b.add(par, gPuck(.05 * k, .02 * k, 'y', .006), MT.dark(), 'lidar', { p, ex }); b.add(par, gCyl(.046 * k, .046 * k, .045 * k), MT.lens(), 'lidar', { p: [p[0], p[1] + .032 * k, p[2]], ex, a: 1 }); b.add(par, gPuck(.05 * k, .02 * k, 'y', .006), MT.dark(), 'lidar', { p: [p[0], p[1] + .064 * k, p[2]], ex }); }
function table(b, w, d, h = .74, x = 0, z = 0) { b.add(null, gBox(w, .05, d, .01), mat('#d5d9dd', { rough: .5, metal: .2 }), 'frame', { p: [x, h, z] }); for (const s of [-1, 1]) for (const t of [-1, 1]) b.add(null, gBox(.045, h, .045, .006), MT.steel(), 'frame', { p: [x + s * (w / 2 - .05), h / 2, z + t * (d / 2 - .05)] }); }
function tote(b, p, m, part = 'prop', s = [.4, .2, .3], ex) { const [w, h, d] = s; for (const [q, z] of [[[0, -h / 2, 0], [w, .012, d]], [[0, 0, d / 2], [w, h, .012]], [[0, 0, -d / 2], [w, h, .012]], [[w / 2, 0, 0], [.012, h, d]], [[-w / 2, 0, 0], [.012, h, d]]]) b.add(null, gBox(...z, .005), m, part, { p: [p[0] + q[0], p[1] + q[1], p[2] + q[2]], ex, a: part !== 'prop' }); }
/* rotor that spins */
function rotor(b, par, p, r, m, s = 1, ex = [0, .14, 0], tilt) {
  b.add(par, gPuck(r * .13, r * .2, 'y', .006), MT.dark(), 'drive', { p, ex, a: s > 0 });
  const P = b.grp(par, [p[0], p[1] + r * .15, p[2]]); for (const k of [0, 1]) b.add(P, gBox(r * 1.9, .006, r * .15, .002), m, 'drive', { r: [k ? .18 : -.18, k * PI, 0], ex });
  b.ticks.push((t, on) => { if (on) P.rotation.y = t * 11 * s; });
}
function copter(o) {
  const b = new Bot(), A = b.grp(null, [0, o.y ?? 1.1, 0]), n = o.n || 4, R = o.R || .42, r = o.r || .2, col = o.c || MT.dark(), bl = o.blade || mat('#2b2e34', { rough: .5 });
  b.add(A, gLoft([[-.07 * o.k, .16 * o.k, .22 * o.k, 0, 2.6], [-.02, .24 * o.k, .36 * o.k, 0, 3], [.05 * o.k, .22 * o.k, .33 * o.k, 0, 3], [.09 * o.k, .12 * o.k, .2 * o.k, 0, 2.6]]), col, 'shell', { ex: [0, .24, 0], cover: 1, a: 1 });
  cells(b, A, [.1 * o.k, .07 * o.k, .18 * o.k], [0, .02, -.04], [0, .04, -.4]); brainBox(b, A, [0, .05 * o.k, .07], [0, .1, .26], .7 * o.k);
  for (let i = 0; i < n; i++) { const a = PI / n + i * 2 * PI / n, x = Math.sin(a) * R, z = Math.cos(a) * R, e = [Math.sin(a) * .16, 0, Math.cos(a) * .16]; b.add(A, gRod([x * .22, .02, z * .22], [x, .03, z], .016 * o.k), MT.dark(), 'drive', { ex: e }); rotor(b, A, [x, .06, z], r, bl, i % 2 ? 1 : -1, [e[0], .08, e[2]]); }
  b.add(A, gPuck(.03, .018, 'y', .006), TC.white(), 'imu', { p: [0, .105 * o.k, -.09], ex: [0, .4, 0], a: 1 });
  if (o.cam !== false) { const G = b.grp(A, [0, -.09 * o.k, .15 * o.k]); b.add(G, gSph(.045 * o.k), MT.gloss(), 'eyes', { ex: [0, -.08, .22], a: 1 }); b.add(G, gPuck(.022 * o.k, .02, 'z', .004), MT.lens(), 'eyes', { p: [0, 0, .045 * o.k], ex: [0, -.08, .22] }); }
  if (o.legs !== false) for (const s of [-1, 1]) { b.add(A, gRod([s * .1 * o.k, -.04, .1], [s * .17 * o.k, -.24 * o.k, .1], .008), MT.dark(), 'frame'); b.add(A, gRod([s * .1 * o.k, -.04, -.1], [s * .17 * o.k, -.24 * o.k, -.1], .008), MT.dark(), 'frame'); b.add(A, gRod([s * .17 * o.k, -.24 * o.k, -.17], [s * .17 * o.k, -.24 * o.k, .17], .01), MT.dark(), 'frame'); }
  return [b, A];
}
const airborne = b => { b.g.updateMatrixWorld(true); b.air = 1; return b; };
function vehicle(b, o) {
  b.add(null, gProfile(o.body, o.w, .07), o.c, 'shell', { ex: [0, .5, 0], cover: 1, a: 1 });
  if (o.glass) b.add(null, gProfile(o.glass, o.w + .012, .05), TC.glass(), 'shell', { ex: [0, .5, 0], cover: 1 });
  cells(b, null, [o.w * .72, .08, o.L * .5], [0, .2, 0], [0, -.02, 0]); brainBox(b, null, [0, .34, -o.L * .28], [0, .06, -.5], 1.5);
  wheels(b, o.r, o.w / 2 - .03, [o.L * .31, -o.L * .31], .12);
  for (const s of [-1, 1]) { b.add(null, gBox(.16, .035, .02, .008), mat('#ffffff', { glow: .8 }), 'shell', { p: [s * o.w * .32, o.ly, o.L / 2 - .02], ex: [0, .5, 0] }); b.add(null, gPuck(.022, .03, 'x', .005), MT.lens(), 'eyes', { p: [s * (o.w / 2 + .01), o.ly + .12, o.L * .3], ex: [s * .2, .1, 0], a: s > 0 }); }
}

const T3 = {
  bigarm() { const b = new Bot(), t = armOn(b, null, { k: 1.15, cable: 1, q: [.3, 1.2, 1.2] }); fingers2(b, t, 1); cabinet(b, [-.85, 0, -.45]); return b.ground(); },
  weldarm() {
    const b = new Bot(), t = armOn(b, null, { k: 1.1, c: TC.white(), cable: 1, q: [.35, 1.3, .75], p: [-.3, 0, 0] });
    b.add(t, gBox(.07, .06, .07, .01), MT.dark(), 'gripper', { p: [0, .03, 0], ex: [0, .1, 0] }); b.add(t, gTube([[0, .05, 0], [0, .16, 0], [0, .22, .02], [0, .28, .06]], .016), MT.copper(), 'gripper', { ex: [0, .16, 0], a: 1 }); b.add(t, gSph(.02), mat('#fff3c4', { glow: 2 }), 'prop', { p: [0, .29, .065] });
    table(b, .8, .6, .5, .72, .02); b.add(null, gBox(.62, .02, .4, .004), MT.steel(), 'prop', { p: [.72, .54, .02] }); b.add(null, gBox(.02, .16, .4, .004), MT.steel(), 'prop', { p: [.72, .63, .02] });
    cabinet(b, [-1, 0, -.45]); return b.ground();
  },
  palletizer() {
    const b = new Bot(), t = armOn(b, null, { k: 1.15, c: TC.white(), q: [.28, 1.42, 1.42], p: [-.45, 0, -.1], yaw: 1.3 }); cups(b, t, .3, .24, [.32, .2, .26]);
    for (const x of [-.32, 0, .32]) b.add(null, gBox(.1, .1, .8, .006), TC.wood(), 'prop', { p: [.72 + x, .06, 0] }); b.add(null, gBox(.84, .03, .84, .006), TC.wood(), 'prop', { p: [.72, .125, 0] });
    for (let i = 0; i < 7; i++) b.add(null, gBox(.38, .24, .38, .01), TC.box(), 'prop', { p: [.52 + (i % 2) * .4, .265 + (i >> 2) * .25, -.2 + (i >> 1) % 2 * .4] });
    cabinet(b, [-1.2, 0, -.4]); return b.ground();
  },
  scara() {
    const b = new Bot(), w = TC.white(), j = MT.joint(); table(b, 1.1, .8);
    b.add(null, gLoft([[.76, .24, .24, -.1, 3], [1.1, .2, .2, -.1, 3], [1.16, .22, .3, -.06, 3]]), w, 'shell', { a: 1, ex: [0, 0, -.2] });
    const a = b.grp(null, [0, 1.18, -.02], [0, .5, 0]); b.add(a, gPuck(.09, .1, 'y', .016), j, 'rotary', { ex: [0, .1, 0], a: 1 }); b.add(a, gLoft([[0, .15, .1, 0, 3], [.36, .13, .08, 0, 3]]).rotateX(PI / 2), w, 'shell', { p: [0, .07, 0], ex: [0, .2, 0] });
    const c = b.grp(a, [0, .13, .36], [0, -1.15, 0]); b.add(c, gPuck(.075, .09, 'y', .014), j, 'rotary', { ex: [0, .26, 0] }); b.add(c, gBox(.15, .16, .36, .05), w, 'shell', { p: [0, .11, .14], ex: [0, .36, 0], cover: 1 });
    b.add(c, gCyl(.016, .016, .5), MT.metal(), 'linear', { p: [0, -.02, .28], ex: [0, .14, 0], a: 1 }); b.add(c, gPuck(.03, .04, 'y', .006), MT.dark(), 'gripper', { p: [0, -.27, .28], ex: [0, -.02, 0], a: 1 });
    for (let i = 0; i < 6; i++) b.add(null, gBox(.05, .02, .05, .004), i % 2 ? MT.pcb() : MT.chip(), 'prop', { p: [.18 + (i % 3) * .1, .78, .06 + (i > 2) * .1] });
    camBar(b, null, [-.32, 1.24, .1], [.7, .6, 0]); b.add(null, gRod([-.32, .76, .06], [-.32, 1.24, .06], .012), MT.steel(), 'frame');
    b.ticks.push((t, on) => { if (on) { a.rotation.y = .5 + Math.sin(t * 1.4) * .3; c.rotation.y = -1.15 - Math.sin(t * 1.4) * .5; } });
    b.add(null, gBox(.3, .3, .3, .014), mat('#d6dadf', { rough: .5 }), 'compute', { p: [-.3, .2, 0], ex: [-.3, 0, .2], a: 1 }); return b.ground();
  },
  delta() {
    const b = new Bot(), w = TC.white(), y0 = 1.6;
    for (const x of [-.75, .75]) for (const z of [-.5, .5]) b.add(null, gBox(.06, y0 + .1, .06, .008), MT.steel(), 'frame', { p: [x, (y0 + .1) / 2, z] }); for (const z of [-.5, .5]) b.add(null, gBox(1.56, .06, .06, .008), MT.steel(), 'frame', { p: [0, y0 + .1, z] }); b.add(null, gBox(.06, .06, 1, .008), MT.steel(), 'frame', { p: [0, y0 + .1, 0] });
    b.add(null, gPuck(.24, .14, 'y', .04), w, 'shell', { p: [0, y0, 0], ex: [0, .3, 0], a: 1 }); const e = [.06, .86, .04];
    for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3 + .4, s = Math.sin(a), c = Math.cos(a), k = [s * .5, 1.36, c * .5]; b.add(null, gPuck(.06, .12, 'y', .012), MT.joint(), 'rotary', { p: [s * .2, y0 - .06, c * .2], ex: [s * .2, .1, c * .2], a: !i }); b.add(null, gRod([s * .2, y0 - .07, c * .2], k, .026, .02), TC.blue(), 'shell', { ex: [s * .2, 0, c * .2] }); for (const q of [-.05, .05]) b.add(null, gRod([k[0] + c * q, k[1], k[2] - s * q], [e[0] + s * .05 + c * q, e[1], e[2] + c * .05 - s * q], .008), MT.dark(), 'frame', { ex: [s * .1, -.05, c * .1] }); }
    b.add(null, gPuck(.07, .03, 'y', .008), MT.metal(), 'gripper', { p: e, ex: [0, -.05, 0], a: 1 }); b.add(null, gCyl(.02, .026, .06, 'y', 16), mat('#e06b3c', { rough: .7 }), 'gripper', { p: [e[0], e[1] - .045, e[2]], ex: [0, -.08, 0] });
    b.add(null, gBox(1.9, .06, .44, .02), MT.rubber(), 'prop', { p: [0, .66, 0] }); for (const x of [-.8, .8]) b.add(null, gBox(.06, .64, .4, .01), MT.steel(), 'frame', { p: [x, .32, 0] });
    for (let i = 0; i < 7; i++) b.add(null, gPuck(.045, .03, 'y', .01), mat(i % 3 ? '#a4562c' : '#6b3a22', { rough: .7 }), 'prop', { p: [-.72 + i * .24, .71, (i % 3 - 1) * .11] });
    camBar(b, null, [-.52, y0 - .02, 0], [1.4, 0, 0]); return b.ground();
  },
  gantry() {
    const b = new Bot(), s = MT.steel(); for (const x of [-.9, .9]) for (const z of [-.45, .45]) b.add(null, gBox(.08, 1.5, .08, .01), s, 'frame', { p: [x, .75, z] });
    for (const z of [-.45, .45]) b.add(null, gBox(1.95, .1, .1, .012), TC.blue(), 'shell', { p: [0, 1.52, z], ex: [0, .1, 0], a: z > 0 }); b.add(null, gBox(.12, .12, 1.05, .014), TC.white(), 'linear', { p: [.15, 1.64, 0], ex: [0, .24, 0], a: 1 });
    b.add(null, gBox(.2, .24, .18, .03), MT.joint(), 'rotary', { p: [.15, 1.62, .1], ex: [0, .3, .3], a: 1 }); b.add(null, gBox(.07, .8, .07, .01), MT.metal(), 'linear', { p: [.15, 1.28, .2], ex: [0, .1, .16] });
    const t = b.grp(null, [.15, .88, .2], [PI, 0, 0]); fingers2(b, t); b.add(null, gPuck(.09, .2, 'y', .02), MT.steel(), 'prop', { p: [.15, .67, .2] });
    b.add(null, gBox(.8, .5, .5, .03), mat('#d6dadf', { rough: .5 }), 'prop', { p: [.15, .3, .16] }); cabinet(b, [-.55, 0, -.1]); return b.ground();
  },
  amr() {
    const b = new Bot(); b.add(null, gLoft([[.06, .58, .86, 0, 5], [.1, .62, .9, 0, 5], [.27, .62, .9, 0, 5], [.31, .56, .84, 0, 5]]), TC.white(), 'shell', { ex: [0, .34, 0], cover: 1, a: 1 }); b.add(null, gBox(.635, .02, .915, .02), TC.led(), 'shell', { p: [0, .2, 0], ex: [0, .34, 0], cover: 1 });
    cells(b, null, [.34, .1, .3], [0, .16, -.16], [0, .02, -.5]); brainBox(b, null, [0, .2, .2], [0, .06, .5], 1.2); wheels(b, .09, .2, [0], .05, .34); for (const x of [-.22, .22]) for (const z of [-.34, .34]) b.add(null, gPuck(.04, .03, 'x', .008), MT.rubber(), 'drive', { p: [x, .04, z] });
    for (const [x, z] of [[.27, .41], [-.27, -.41]]) lidarOn(b, null, [x, .1, z], .7, [x, 0, z * .7]); camBar(b, null, [0, .23, .46], [0, 0, 0], [0, 0, .3]);
    b.add(null, gBox(.56, .03, .8, .01), MT.steel(), 'cargo', { p: [0, .335, 0], ex: [0, .5, 0], a: 1 }); b.add(null, gBox(.46, .3, .5, .014), TC.box(), 'cargo', { p: [0, .5, -.06], ex: [0, .6, 0] }); return b.ground();
  },
  kiva() {
    const b = new Bot(); b.add(null, gLoft([[.05, .56, .7, 0, 4], [.09, .62, .76, 0, 4], [.24, .6, .74, 0, 4], [.27, .52, .66, 0, 4]]), mat('#e06b3c', { rough: .45 }), 'shell', { ex: [0, 0, .7], cover: 1, a: 1 });
    cells(b, null, [.32, .09, .28], [0, .14, -.14], [0, 0, .5]); brainBox(b, null, [0, .19, .18], [0, .02, 1], 1.1); wheels(b, .08, .2, [0], .05, .4); camBar(b, null, [0, .18, .38], [0, 0, 0], [0, 0, .9]);
    b.add(null, gPuck(.17, .04, 'y', .01), MT.steel(), 'linear', { p: [0, .29, 0], ex: [0, .02, .7], a: 1 });
    for (const x of [-.42, .42]) for (const z of [-.42, .42]) b.add(null, gBox(.04, 1.6, .04, .006), MT.steel(), 'cargo', { p: [x, .82, z], ex: [0, .2, 0], a: 1 });
    for (const y of [.34, .76, 1.18, 1.6]) b.add(null, gBox(.88, .02, .88, .006), mat('#d5d9dd', { rough: .6 }), 'cargo', { p: [0, y, 0], ex: [0, .2, 0] });
    [[-.2, .47, .24], [.2, .45, .3], [-.18, .88, .24], [.22, .92, .3], [.02, 1.3, .22], [-.26, 1.3, .2], [.28, 1.3, .24]].forEach(([x, y, w], i) => b.add(null, gBox(w, .24 - i % 2 * .04, .6, .012), i % 3 ? TC.box() : TC.tote(), 'cargo', { p: [x, y, 0], ex: [0, .2, 0] })); return b.ground();
  },
  gridbot() {
    const b = new Bot(), s = MT.metal(), X = [-.75, -.25, .25, .75], Z = [-.35, .35]; for (const x of X) for (const z of Z) b.add(null, gBox(.035, .8, .035, .004), s, 'frame', { p: [x, .4, z] }); for (const z of Z) b.add(null, gBox(1.54, .05, .05, .006), s, 'frame', { p: [0, .82, z] }); for (const x of X) b.add(null, gBox(.05, .05, .74, .006), s, 'frame', { p: [x, .82, 0] });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j < 2) b.add(null, gBox(.42, .22, .6, .014), i % 2 ? TC.tote() : mat('#8d949c', { rough: .7 }), 'cargo', { p: [-.5 + i * .5, .13 + j * .25, 0], ex: [0, 0, .5 + j * .2], a: 1 });
    const g = b.grp(null, [0, .85, 0]); b.add(g, gBox(.5, .34, .72, .05), mat('#c9432f', { rough: .4 }), 'shell', { p: [0, .3, 0], ex: [0, .5, 0], cover: 1, a: 1 }); b.add(g, gBox(.46, .05, .1, .02), TC.led(), 'shell', { p: [0, .42, .33], ex: [0, .5, 0], cover: 1 });
    for (const q of [-1, 1]) for (const z of [-.24, .24]) { b.add(g, gPuck(.07, .035, 'x', .01), MT.rubber(), 'drive', { p: [q * .25, .07, z], ex: [q * .3, .1, 0], a: q > 0 && z > 0 }); }
    cells(b, g, [.2, .1, .22], [0, .3, -.2], [0, .2, -.5]); brainBox(b, g, [0, .36, .16], [0, .3, .36]); b.add(g, gBox(.36, .03, .5, .01), MT.dark(), 'gripper', { p: [0, .1, 0], ex: [0, .1, 0], a: 1 }); for (const q of [-1, 1]) for (const z of [-.2, .2]) b.add(g, gBox(.03, .3, .004, .001), MT.rubber(), 'gripper', { p: [q * .15, -.04, z], ex: [0, .1, 0] }); return b.ground();
  },
  forklift() {
    const b = new Bot(); b.add(null, gProfile([[-.85, .1], [-.85, .75], [-.7, .92], [-.25, .92], [-.12, .6], [-.02, .5], [-.02, .1]], .72), TC.yellow(), 'shell', { ex: [0, .3, -.4], cover: 1, a: 1 }); cells(b, null, [.5, .26, .3], [0, .34, -.4], [0, .1, -.9]); brainBox(b, null, [0, .62, -.45], [0, .5, -.4], 1.4);
    for (const x of [-.24, .24]) { b.add(null, gBox(.06, 1.7, .08, .01), MT.dark(), 'linear', { p: [x, .9, .06], a: x > 0 }); b.add(null, gBox(.09, .03, .95, .008), MT.steel(), 'gripper', { p: [x * .8, .34, .62], ex: [0, 0, .3], a: x > 0 }); b.add(null, gBox(.09, .4, .03, .008), MT.steel(), 'gripper', { p: [x * .8, .52, .14], ex: [0, 0, .3] }); }
    b.add(null, gBox(.56, .06, .06, .01), MT.dark(), 'linear', { p: [0, 1.72, .06] }); b.add(null, gBox(.5, .05, .06, .01), MT.dark(), 'linear', { p: [0, .72, .1] }); for (let i = 0; i < 2; i++) b.add(null, gCyl(.022, .022, 1.2, 'y', 16), MT.metal(), 'linear', { p: [i ? .1 : -.1, .8, .04] });
    wheels(b, .13, .31, [-.6], .1, .2); for (const x of [-.32, .32]) { b.add(null, gBox(.08, .1, .9, .02), TC.yellow(), 'shell', { p: [x * 1.02, .09, .45], ex: [x * .4, 0, .1] }); b.add(null, gPuck(.06, .07, 'x', .012), MT.rubber(), 'drive', { p: [x * 1.02, .06, .82], ex: [x * .5, 0, .1] }); }
    b.add(null, gRod([0, .9, -.5], [0, 1.5, -.5], .02), MT.steel(), 'frame'); lidarOn(b, null, [0, 1.52, -.5], 1.2); camBar(b, null, [0, 1.3, .12]);
    b.add(null, gBox(.8, .12, .8, .006), TC.wood(), 'prop', { p: [0, .42, .66] }); for (const x of [-.2, .2]) for (const z of [-.2, .2]) for (const y of [.62, .92]) if (y < .7 || x < 0) b.add(null, gBox(.38, .28, .38, .012), TC.box(), 'prop', { p: [x, y, .66 + z] }); return b.ground();
  },
  pickcell() {
    const b = new Bot(); for (const x of [-.95, .95]) for (const z of [-.5, .5]) b.add(null, gBox(.05, 1.95, .05, .006), MT.steel(), 'frame', { p: [x, .975, z] }); for (const z of [-.5, .5]) b.add(null, gBox(1.95, .05, .05, .006), MT.steel(), 'frame', { p: [0, 1.93, z] });
    b.add(null, gBox(.3, .5, .3, .02), MT.dark(), 'frame', { p: [0, .25, -.2] }); const t = armOn(b, null, { k: .82, c: TC.white(), p: [0, .5, -.2], q: [.15, 1.55, 1.4], yaw: .95 }); b.add(t, gCyl(.022, .022, .14), MT.metal(), 'gripper', { p: [0, .08, 0], ex: [0, .14, 0] }); b.add(t, gCyl(.034, .02, .05, 'y', 18), mat('#e06b3c', { rough: .7 }), 'gripper', { p: [0, .17, 0], ex: [0, .2, 0], a: 1 });
    tote(b, [.58, .62, .22], TC.tote(), 'prop', [.5, .24, .38]); tote(b, [-.58, .62, .22], mat('#8d949c', { rough: .7 }), 'prop', [.5, .24, .38]); for (const x of [-.58, .58]) b.add(null, gBox(.6, .5, .44, .02), MT.steel(), 'frame', { p: [x, .25, .22] });
    [['#e0562f', .46, .1], ['#efb52e', .62, .28], ['#1f8064', .7, .14], ['#ffffff', .5, .3]].forEach(([c, x, z], i) => b.add(null, i % 2 ? gCyl(.04, .04, .14, 'y', 20) : gBox(.12, .08, .1, .012), mat(c, { rough: .6 }), 'prop', { p: [x, .57, z], r: [i * .4, i, .3] })); camBar(b, null, [.5, 1.86, .1], [1.5, 0, 0], [0, .16, 0]); cabinet(b, [-.55, 0, -.22], [-.4, 0, -.3]); return b.ground();
  },
  towerscan() {
    const b = new Bot(); b.add(null, gLoft([[.06, .6, .7, 0, 3], [.1, .66, .76, 0, 3.2], [.34, .62, .72, 0, 3.2], [.4, .4, .46, 0, 3]]), TC.white(), 'shell', { ex: [0, 0, .5], cover: 1, a: 1 }); cells(b, null, [.34, .14, .3], [0, .2, -.1], [0, 0, -.6]); brainBox(b, null, [0, .3, .14], [0, .06, .8], 1.2); wheels(b, .1, .24, [0], .05, .3); lidarOn(b, null, [0, .4, .24], 1, [0, .1, .3]);
    b.add(null, gLoft([[.4, .26, .2, -.04, 3], [2.2, .16, .12, -.04, 3]]), MT.dark(), 'frame'); for (let i = 0; i < 6; i++) { const y = .66 + i * .28; for (const s of [-1, 1]) { b.add(null, gBox(.05, .09, .1, .012), MT.metal(), 'eyes', { p: [s * .14, y, -.03], ex: [s * .2, 0, 0], a: s > 0 && i === 3 }); b.add(null, gPuck(.022, .014, 'x', .004), MT.lens(), 'eyes', { p: [s * .17, y, -.03], ex: [s * .2, 0, 0] }); } } b.add(null, gRod([0, 2.2, -.04], [0, 2.4, -.04], .006), MT.dark(), 'radio', { ex: [0, .16, 0], a: 1 }); return b.ground();
  },
  handler() {
    const b = new Bot(), w = TC.white(); b.add(null, gBox(1.5, .22, .9, .03), w, 'shell', { p: [0, .86, 0], a: 1, ex: [0, -.06, 0] }); b.add(null, gBox(1.4, .74, .8, .02), mat('#c9ced3', { rough: .5 }), 'frame', { p: [0, .37, 0] }); b.add(null, gBox(1.5, .9, .06, .02), w, 'shell', { p: [0, 1.4, -.42], ex: [0, 0, -.2] });
    for (const x of [-.72, .72]) b.add(null, gBox(.06, .9, .3, .02), w, 'shell', { p: [x, 1.4, -.3], ex: [0, 0, -.2] });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -.48 + i * .32, z = -.02 + j * .27; b.add(null, gBox(.26, .05, .19, .01), i % 2 ? mat('#9fc7ea', { rough: .3 }) : mat('#dfe4e8', { rough: .4 }), 'prop', { p: [x, 1, z] }); for (let k = 0; k < 6; k++) b.add(null, gPuck(.016, .01, 'y', .003), (i + j) % 2 ? mat('#d2476a', { rough: .3 }) : mat('#5b7fd0', { rough: .3 }), 'prop', { p: [x - .08 + (k % 3) * .08, 1.028, z - .04 + (k > 2) * .08], shadow: false }); }
    const R = b.grp(null, [.1, 0, 0]); b.add(R, gBox(.12, .12, .75, .014), MT.steel(), 'linear', { p: [0, 1.72, -.02], ex: [0, .2, 0], a: 1 }); b.add(R, gBox(.2, .36, .16, .03), MT.joint(), 'rotary', { p: [0, 1.52, .18], ex: [0, .16, .3], a: 1, cover: 0 });
    for (let i = 0; i < 8; i++) b.add(R, gCyl(.006, .002, .2, 'y', 10), mat('#8fb9e6', { rough: .2 }), 'gripper', { p: [-.063 + i * .018, 1.25, .18], ex: [0, .02, .3], a: i === 4 }); camBar(b, R, [0, 1.64, .28], [.8, 0, 0], [0, .1, .4]);
    b.add(null, gBox(.3, .2, .02, .014), MT.dark(), 'screen', { p: [.62, 1.98, -.38], ex: [0, .1, 0], a: 1 }); b.add(null, gBox(.26, .16, .004, .002), mat('#8fd3ff', { glow: .6 }), 'screen', { p: [.62, 1.98, -.368], ex: [0, .1, 0] }); b.ticks.push((t, on) => { if (on) R.position.x = Math.sin(t * .7) * .45; }); return b.ground();
  },
  researcharm() { const b = new Bot(); table(b, 1.3, .8); const t = armOn(b, null, { k: .85, thin: .78, c: TC.white(), p: [-.3, .765, -.05], q: [.05, 1.7, 1.35], yaw: 1.05 }); fingers2(b, t, 1); camBar(b, t, [0, .02, .08], [-.6, 0, 0], [0, .1, .2]); b.add(null, gBox(.5, .16, .36, .014), MT.dark(), 'compute', { p: [-.2, .12, 0], ex: [0, 0, .4], a: 1 }); for (let i = 0; i < 4; i++) b.add(null, gBox(.07, .07, .07, .006), mat(['#c9432f', '#efb52e', '#1f8064', '#2f5f9e'][i], { rough: .6 }), 'prop', { p: [.24 + (i % 2) * .16, .8, .02 + (i > 1) * .18], r: [0, i, 0] }); return b.ground(); },
  aloha() {
    const b = new Bot(); table(b, 1.5, .8); for (const s of [-1, 1]) { const t = armOn(b, null, { k: .52, thin: .8, c: MT.dark(), p: [s * .58, .765, -.05], q: [.5, 1.5, .5], yaw: -s * 1.25 }); fingers2(b, t); camBar(b, t, [0, -.02, .1], [-.7, 0, 0], [0, .1, .2]); }
    b.add(null, gRod([0, .76, -.34], [0, 1.72, -.34], .016), MT.steel(), 'frame'); b.add(null, gRod([0, 1.72, -.34], [0, 1.72, -.05], .012), MT.steel(), 'frame'); camBar(b, null, [0, 1.7, -.03], [1.2, 0, 0], [0, .16, .1]);
    b.add(null, gBox(.3, .012, .24, .004), mat('#c9432f', { rough: .9 }), 'prop', { p: [0, .772, .08], r: [0, .2, 0] }); b.add(null, gBox(.14, .02, .24, .006), mat('#e8e1d2', { rough: .9 }), 'prop', { p: [.04, .785, .08], r: [0, .2, 0] });
    b.add(null, gBox(.24, .44, .44, .02), MT.dark(), 'compute', { p: [.5, .24, .0], ex: [.1, 0, .4], a: 1 }); b.add(null, gBox(.004, .34, .3, .001), TC.led(), 'compute', { p: [.622, .24, 0], ex: [.1, 0, .4] }); return b.ground();
  },
  mobman() {
    const b = new Bot(); b.add(null, gLoft([[.05, .5, .6, 0, 3.4], [.09, .56, .66, 0, 3.6], [.26, .54, .64, 0, 3.6], [.3, .44, .54, 0, 3.4]]), TC.white(), 'shell', { ex: [0, 0, .5], cover: 1, a: 1 }); cells(b, null, [.3, .1, .26], [0, .16, -.1], [0, 0, -.6]); brainBox(b, null, [0, .22, .12], [0, .04, .8], 1.1); wheels(b, .085, .2, [0], .05, .3); lidarOn(b, null, [0, .3, .2], .8, [0, .08, .3]);
    b.add(null, gBox(.16, 1.05, .14, .03), MT.dark(), 'linear', { p: [0, .82, -.12], a: 1 }); b.add(null, gLoft([[0, .22, .2, 0, 3], [.12, .24, .2, 0, 3], [.18, .16, .14, 0, 3]]), TC.white(), 'shell', { p: [0, 1.36, -.1], ex: [0, .16, 0] }); for (const x of [-.045, .045]) b.add(null, gPuck(.02, .012, 'z', .004), MT.lens(), 'eyes', { p: [x, 1.45, .004], ex: [0, .16, .12], a: 1 });
    const t = armOn(b, null, { k: .5, thin: .85, c: TC.white(), p: [.0, .92, -.04], q: [.7, 1.1, .3], yaw: .7 }); fingers2(b, t, 1); return b.ground();
  },
  mobduo() {
    const b = new Bot(); b.add(null, gLoft([[.05, .5, .6, 0, 3.4], [.09, .56, .66, 0, 3.6], [.26, .54, .64, 0, 3.6], [.3, .44, .54, 0, 3.4]]), TC.white(), 'shell', { ex: [0, 0, .5], cover: 1, a: 1 }); cells(b, null, [.3, .1, .26], [0, .16, -.1], [0, 0, -.6]); brainBox(b, null, [0, .22, .12], [0, .04, .8], 1.1); wheels(b, .085, .2, [0], .05, .3); lidarOn(b, null, [0, .3, .2], .8, [0, .08, .3]);
    b.add(null, gBox(.18, .62, .16, .03), MT.dark(), 'linear', { p: [0, .6, -.08], a: 1 });
    b.add(null, gLoft([[.84, .2, .18, 0, 3], [.9, .28, .22, 0, 3], [1.16, .36, .25, 0, 3], [1.27, .3, .22, 0, 3], [1.32, .14, .13, 0, 2.6]]), TC.white(), 'shell', { p: [0, 0, -.06], ex: [0, .1, .3], cover: 1 });
    b.add(null, gCyl(.045, .05, .09, 'y', 24), MT.joint(), 'rotary', { p: [0, 1.35, -.06], ex: [0, .12, 0] });
    b.add(null, gLoft([[1.38, .16, .16, 0, 2.8], [1.42, .21, .19, 0, 2.8], [1.52, .21, .19, 0, 2.8], [1.58, .13, .13, 0, 2.6]]), TC.white(), 'shell', { p: [0, 0, -.05], ex: [0, .24, 0] });
    for (const x of [-.05, .05]) b.add(null, gPuck(.022, .014, 'z', .004), MT.lens(), 'eyes', { p: [x, 1.485, .048], ex: [0, .24, .14], a: 1 });
    for (const s of [-1, 1]) { const g = b.grp(null, [s * .13, 1.17, -.06], [0, 0, -s * 1.95]); fingers2(b, armOn(b, g, { k: .4, thin: .85, c: TC.white(), q: [.55, 1.15, .35], yaw: 0 }), s > 0); } return b.ground();
  },
  vacuum() {
    const b = new Bot(), K = b.grp(null, [0, 0, 0]); K.scale.setScalar(2.2); const w = mat('#f4f4f5', { rough: .3 }); const P = (g, m, k, o) => b.add(K, g, m, k, o);
    P(gPuck(.17, .06, 'y', .012), w, 'shell', { p: [0, .05, 0], ex: [0, .16, 0], cover: 1, a: 1 }); P(gRing(.174, .166, .03).rotateX(PI / 2), MT.dark(), 'touch', { p: [0, .045, 0], ex: [0, .08, 0], a: 1 }); P(gPuck(.045, .022, 'y', .006), MT.dark(), 'lidar', { p: [0, .09, -.03], ex: [0, .26, 0], a: 1 });
    cells(b, K, [.1, .03, .06], [0, .045, -.09], [0, .02, -.22]); brainBox(b, K, [0, .055, .02], [0, .08, 0], .5); for (const s of [-1, 1]) P(gPuck(.034, .02, 'x', .006), MT.rubber(), 'drive', { p: [s * .11, .034, 0], ex: [s * .16, 0, 0], a: s > 0 }); P(gCyl(.018, .018, .18, 'x', 20), mat('#e06b3c', { rough: .8 }), 'gripper', { p: [0, .02, .07], ex: [0, 0, .22], a: 1 });
    const B = b.grp(K, [.12, .008, .12]); for (let i = 0; i < 3; i++) b.add(B, gBox(.07, .004, .008, .001).translate(.035, 0, 0), MT.rubber(), 'gripper', { r: [0, i * 2.09, 0], ex: [.05, 0, .12] }); b.ticks.push((t, on) => { if (on) B.rotation.y = t * 6; }); P(gBox(.05, .02, .012, .004), MT.gloss(), 'eyes', { p: [0, .05, .17], ex: [0, .06, .16], a: 1 });
    P(gBox(.26, .34, .14, .02), mat('#2b2e34', { rough: .5 }), 'prop', { p: [0, .17, -.33] }); return b.ground();
  },
  mower() {
    const b = new Bot(), g = mat('#3b3f46', { rough: .5 }); b.add(null, gProfile([[-.62, .16], [-.64, .34], [-.4, .48], [.2, .46], [.6, .3], [.64, .16]], .74, .1), g, 'shell', { ex: [0, .4, 0], cover: 1, a: 1 }); b.add(null, gProfile([[-.4, .4], [-.3, .53], [.12, .51], [.3, .38]], .4, .06), TC.green(), 'shell', { ex: [0, .5, 0], cover: 1 });
    cells(b, null, [.3, .1, .26], [0, .3, -.2], [0, .06, -.7]); brainBox(b, null, [0, .36, .12], [0, .14, .4], 1.1); wheels(b, .21, .42, [-.36], .12, .2); for (const s of [-1, 1]) b.add(null, gPuck(.1, .07, 'x', .02), MT.rubber(), 'drive', { p: [s * .28, .1, .48], ex: [s * .2, 0, .1] });
    const D = b.grp(null, [0, .1, .02]); b.add(D, gPuck(.2, .02, 'y', .006), MT.steel(), 'gripper', { ex: [0, -.02, 0], a: 1 }); for (let i = 0; i < 3; i++) b.add(D, gBox(.07, .004, .03, .001).translate(.22, 0, 0), MT.metal(), 'gripper', { r: [0, i * 2.09, 0] }); b.ticks.push((t, on) => { if (on) D.rotation.y = t * 8; }); camBar(b, null, [0, .38, .56], [0, 0, 0], [0, .1, .3]); b.add(null, gPuck(.05, .03, 'y', .01), TC.white(), 'radio', { p: [0, .54, -.36], ex: [0, .5, 0], a: 1 });
    b.add(null, gBox(2.2, .05, 1.9, .02), mat('#6fa05a', { rough: 1 }), 'prop', { p: [0, -.026, 0] }); return b.ground();
  },
  companion() {
    const b = new Bot(), w = TC.white(); for (const s of [-1, 1]) { b.add(null, gPuck(.36, .13, 'x', .05), w, 'drive', { p: [s * .22, .36, 0], ex: [s * .3, 0, 0], a: s > 0 }); b.add(null, gPuck(.2, .14, 'x', .02), mat('#efb52e', { rough: .5 }), 'drive', { p: [s * .222, .36, 0], ex: [s * .3, 0, 0] }); }
    b.add(null, gSph(.32, .62, 1, 1), MT.dark(), 'shell', { p: [0, .37, 0], ex: [0, .2, 0], cover: 1, a: 1 }); b.add(null, gBox(.2, .17, .05, .05), MT.gloss(), 'screen', { p: [0, .46, .3], r: [-.25, 0, 0], ex: [0, .1, .24], a: 1 }); for (const x of [-.05, .05]) b.add(null, gPuck(.022, .008, 'z', .003), TC.led(), 'screen', { p: [x, .48, .327], r: [-.25, 0, 0], ex: [0, .1, .24] });
    b.add(null, gPuck(.02, .012, 'z', .004), MT.lens(), 'eyes', { p: [0, .56, .27], r: [-.5, 0, 0], ex: [0, .24, .24], a: 1 }); cells(b, null, [.12, .1, .16], [0, .28, 0], [0, -.06, -.36]); brainBox(b, null, [0, .4, 0], [0, .02, .0], .7); return b.ground();
  },
  poolbot() {
    const b = new Bot(); b.add(null, gProfile([[-.5, .14], [-.46, .42], [-.2, .54], [.2, .54], [.46, .42], [.5, .14]], .62, .1), TC.blue(), 'shell', { ex: [0, .4, 0], cover: 1, a: 1 }); for (const s of [-1, 1]) { b.add(null, gProfile([[-.52, .02], [-.58, .16], [-.44, .3], [.44, .3], [.58, .16], [.52, .02]], .12, .1), MT.rubber(), 'drive', { p: [s * .37, 0, 0], ex: [s * .3, 0, 0], a: s > 0 }); for (const z of [-.42, .42]) b.add(null, gPuck(.09, .135, 'x', .02), MT.steel(), 'drive', { p: [s * .37, .16, z], ex: [s * .3, 0, 0] }); }
    for (const z of [-.46, .46]) b.add(null, gCyl(.07, .07, .56, 'x', 24), mat('#efb52e', { rough: .9 }), 'gripper', { p: [0, .08, z], ex: [0, 0, z * .6], a: z > 0 }); cells(b, null, [.3, .1, .24], [0, .24, -.12], [0, .05, -.6]); brainBox(b, null, [0, .34, .12], [0, .16, .3]); b.add(null, gPuck(.11, .05, 'y', .012), MT.dark(), 'linear', { p: [0, .56, 0], ex: [0, .5, 0], a: 1 }); return b.ground();
  },
  windowbot() {
    const b = new Bot(), W = b.grp(null, [0, .95, 0], [-.08, 0, 0]); b.add(W, gBox(1.5, 1.7, .03, .01), mat('#bfe0f2', { rough: .05, op: .38 }), 'prop', { p: [0, 0, -.06], shadow: false }); for (const [p, s] of [[[0, .87, -.06], [1.6, .07, .07]], [[0, -.87, -.06], [1.6, .07, .07]], [[.78, 0, -.06], [.07, 1.8, .07]], [[-.78, 0, -.06], [.07, 1.8, .07]]]) b.add(W, gBox(...s, .01), mat('#f3f4f5', { rough: .5 }), 'frame', { p });
    const R = b.grp(W, [.05, .1, .02], [0, 0, .3]); b.add(R, gBox(.5, .5, .1, .05), TC.white(), 'shell', { p: [0, 0, .06], ex: [0, 0, .5], cover: 1, a: 1 }); b.add(R, gBox(.52, .52, .02, .04), mat('#5f86c9', { rough: .95 }), 'gripper', { ex: [0, 0, .06], a: 1 }); b.add(R, gPuck(.12, .05, 'z', .012), MT.dark(), 'linear', { p: [0, 0, .06], ex: [0, 0, .26], a: 1 }); for (const s of [-1, 1]) b.add(R, gBox(.05, .3, .05, .02), MT.rubber(), 'drive', { p: [s * .17, 0, .03], ex: [s * .3, 0, .16], a: s > 0 }); brainBox(b, R, [0, -.17, .07], [0, -.1, .34], .6); b.add(null, gTube([[.05, 1.3, .12], [.3, 1.6, .16], [.7, 1.7, .1]], .008), MT.dark(), 'frame'); return b.ground();
  },
  crawler() {
    const b = new Bot(); b.add(null, gBox(.42, .16, .74, .04), TC.yellow(), 'shell', { p: [0, .26, 0], ex: [0, .36, 0], cover: 1, a: 1 }); for (const s of [-1, 1]) { b.add(null, gProfile([[-.44, .03], [-.52, .16], [-.38, .3], [.38, .3], [.52, .16], [.44, .03]], .14, .1), MT.rubber(), 'drive', { p: [s * .32, 0, 0], ex: [s * .28, 0, 0], a: s > 0 }); for (const z of [-.36, -.12, .12, .36]) b.add(null, gPuck(.08, .15, 'x', .012), MT.steel(), 'drive', { p: [s * .32, .15, z], ex: [s * .28, 0, 0] }); }
    cells(b, null, [.26, .08, .24], [0, .26, -.18], [0, .06, -.6]); brainBox(b, null, [0, .27, .16], [0, .16, .1]); b.add(null, gBox(.62, .07, .07, .012), MT.metal(), 'payload', { p: [0, .16, .62], ex: [0, 0, .24], a: 1 }); for (let i = 0; i < 6; i++) { b.add(null, gPuck(.036, .1, 'y', .008), MT.dark(), 'payload', { p: [-.25 + i * .1, .09, .62], ex: [0, 0, .24] }); b.add(null, gTube([[-.25 + i * .1, .18, .62], [(-.25 + i * .1) * .6, .34, .5], [0, .34, .3]], .006, 16), i % 2 ? MT.rubber() : mat('#2f5f9e', { rough: .6 }), 'payload', { ex: [0, .02, .12] }); }
    b.add(null, gRod([0, .34, -.16], [0, .66, -.16], .02), MT.steel(), 'frame'); b.add(null, gBox(.16, .1, .12, .03), MT.dark(), 'eyes', { p: [0, .7, -.14], ex: [0, .3, 0], a: 1 }); b.add(null, gPuck(.034, .02, 'z', .006), MT.lens(), 'eyes', { p: [0, .7, -.075], ex: [0, .3, 0] }); b.add(null, gBox(2, .04, 1.9, .01), mat('#7d8790', { rough: .6, metal: .5 }), 'prop', { p: [0, -.02, 0] }); return b.ground();
  },
  rov() {
    const b = new Bot(), A = b.grp(null, [0, .6, 0]); b.add(A, gBox(.86, .26, 1.1, .06), TC.yellow(), 'shell', { p: [0, .42, 0], ex: [0, .36, 0], a: 1 }); for (const x of [-.4, .4]) { for (const z of [-.5, .5]) b.add(A, gBox(.05, .7, .05, .01), MT.steel(), 'frame', { p: [x, 0, z] }); b.add(A, gBox(.05, .05, 1.1, .01), MT.steel(), 'frame', { p: [x, -.34, 0] }); } b.add(A, gBox(.84, .05, .05, .01), MT.steel(), 'frame', { p: [0, -.34, -.5] });
    for (const [x, z, r] of [[-.28, -.42, .6], [.28, -.42, -.6]]) { const T = b.grp(A, [x, .02, z], [0, r, 0]); b.add(T, gRing(.14, .115, .12), MT.dark(), 'drive', { ex: [x * .6, 0, -.3], a: x > 0 }); const P = b.grp(T, [0, 0, 0]); for (let i = 0; i < 4; i++) b.add(P, gBox(.1, .04, .008, .002).translate(.055, 0, 0), MT.copper(), 'drive', { r: [.5, 0, i * PI / 2], ex: [x * .6, 0, -.3] }); b.ticks.push((t, on) => { if (on) P.rotation.z = t * 7; }); }
    b.add(A, gCyl(.12, .12, .6, 'z', 28), MT.metal(), 'compute', { p: [-.16, -.12, .02], ex: [-.3, 0, 0], a: 1 }); b.add(A, gCyl(.09, .09, .5, 'z', 28), MT.bat(), 'battery', { p: [.16, -.14, .02], ex: [.3, 0, 0], a: 1 }); b.add(A, gSph(.1), MT.lens(), 'eyes', { p: [0, .16, .54], ex: [0, .06, .3], a: 1 }); for (const x of [-.26, .26]) b.add(A, gPuck(.05, .05, 'z', .01), mat('#fff6d8', { glow: .9 }), 'eyes', { p: [x, .16, .55], ex: [0, .06, .3] });
    const t = armOn(b, A, { k: .4, c: MT.dark(), p: [.24, -.3, .44], q: [.6, 1, .5], yaw: .2 }); fingers2(b, t); b.add(null, gTube([[0, 1.14, -.3], [.1, 1.5, -.5], [-.1, 1.8, -.9]], .016), mat('#e06b3c', { rough: .6 }), 'radio', { a: 1 }); return b.ground();
  },
  builder() {
    const b = new Bot(); for (const s of [-1, 1]) { b.add(null, gProfile([[-.5, .03], [-.58, .16], [-.44, .3], [.44, .3], [.58, .16], [.5, .03]], .18, .1), MT.rubber(), 'drive', { p: [s * .34, 0, 0], ex: [s * .3, 0, 0], a: s > 0 }); for (const z of [-.4, 0, .4]) b.add(null, gPuck(.09, .19, 'x', .012), MT.steel(), 'drive', { p: [s * .34, .16, z], ex: [s * .3, 0, 0] }); }
    b.add(null, gBox(.56, .46, .8, .05), TC.red(), 'shell', { p: [0, .52, -.08], ex: [0, 0, .7], cover: 1, a: 1 }); cells(b, null, [.34, .2, .3], [0, .42, -.2], [0, 0, -.6]); brainBox(b, null, [0, .64, .1], [0, .1, .9], 1.2); b.add(null, gBox(.2, .5, .2, .02), MT.dark(), 'linear', { p: [0, .98, -.12], a: 1 });
    const t = armOn(b, null, { k: .72, c: TC.white(), p: [0, 1.2, -.12], q: [-.5, 1.25, -.72], yaw: 1 }); b.add(t, gBox(.1, .2, .12, .02), TC.red(), 'gripper', { p: [0, .1, 0], ex: [0, .16, 0], a: 1 }); b.add(t, gCyl(.008, .012, .26, 'y', 14), MT.metal(), 'gripper', { p: [0, .32, 0], ex: [0, .2, 0] }); lidarOn(b, null, [-.2, .76, .24], .9, [-.2, .2, .2]); return b.ground();
  },
  taxi() { const b = new Bot(), w = .92; vehicle(b, { body: [[-1.14, .17], [-1.16, .46], [-1.06, .6], [-.72, .9], [.12, .93], [.58, .62], [1.06, .53], [1.16, .4], [1.14, .17]], glass: [[-.92, .62], [-.66, .86], [.09, .885], [.44, .62]], w, L: 2.3, r: .19, ly: .42, c: TC.white() }); b.add(null, gPuck(.13, .06, 'y', .02), MT.dark(), 'lidar', { p: [0, .98, -.24], ex: [0, .74, 0] }); lidarOn(b, null, [0, 1.02, -.24], 1.5, [0, .8, 0]); for (const s of [-1, 1]) lidarOn(b, null, [s * .4, .56, .92], .7, [s * .24, .4, .2]); b.add(null, gBox(.012, .14, .05, .004), MT.dark(), 'radio', { p: [.2, 1, -.62], ex: [0, .7, 0], a: 1 }); return b.ground(); },
  van() { const b = new Bot(), w = .84; vehicle(b, { body: [[-.98, .17], [-1, 1.06], [-.92, 1.16], [.66, 1.16], [.9, 1.02], [1, .56], [.98, .17]], glass: [[.7, .74], [.7, 1.04], [.86, .99], [.95, .74]], w, L: 2, r: .17, ly: .4, c: TC.white() }); b.add(null, gBox(.012, .62, 1.05, .01), TC.green(), 'cargo', { p: [w / 2 + .012, .68, -.24], ex: [.4, .3, 0], a: 1 }); for (const x of [-.3, .3]) lidarOn(b, null, [x, 1.19, .56], .9, [0, .7, .1]); lidarOn(b, null, [0, 1.19, -.6], 1.1, [0, .7, 0]); return b.ground(); },
  sweeper() {
    const b = new Bot(); b.add(null, gProfile([[-.72, .16], [-.74, .84], [-.6, .98], [.1, .98], [.5, .72], [.66, .3], [.6, .16]], .78, .09), TC.green(), 'shell', { ex: [0, .46, 0], cover: 1, a: 1 }); b.add(null, gBox(.5, .22, .02, .04), TC.glass(), 'shell', { p: [0, .72, .5], r: [-.62, 0, 0], ex: [0, .46, .1], cover: 1 }); cells(b, null, [.44, .16, .32], [0, .36, -.36], [0, .04, -.7]); brainBox(b, null, [0, .6, 0], [0, .24, 0], 1.2); wheels(b, .15, .36, [-.42, .22], .1, .24);
    for (const s of [-1, 1]) { const B = b.grp(null, [s * .34, .06, .66]); b.add(B, gPuck(.09, .05, 'y', .01), MT.dark(), 'gripper', { ex: [s * .1, 0, .26], a: s > 0 }); for (let i = 0; i < 14; i++) b.add(B, gRod([0, 0, 0], [Math.cos(i * .449) * .19, -.05, Math.sin(i * .449) * .19], .008, .005), mat('#efb52e', { rough: .9 }), 'gripper', { ex: [s * .1, 0, .26] }); b.ticks.push((t, on) => { if (on) B.rotation.y = -s * t * 5; }); } lidarOn(b, null, [0, 1, -.1], 1.2, [0, .6, 0]); camBar(b, null, [0, .9, .24], [-.3, 0, 0], [0, .5, .2]); return b.ground();
  },
  guard() {
    const b = new Bot(); b.add(null, gLoft([[.06, .5, .54, 0, 2.6], [.16, .74, .8, 0, 2.6], [.7, .66, .72, 0, 2.5], [1.2, .46, .5, 0, 2.4], [1.42, .24, .26, 0, 2.2], [1.47, .06, .06, 0, 2]]), TC.white(), 'shell', { ex: [0, .5, 0], cover: 1, a: 1 }); b.add(null, gLoft([[.98, .565, .605, 0, 2.45], [1.1, .52, .56, 0, 2.4]]), MT.gloss(), 'eyes', { ex: [0, .5, 0], a: 1 }); b.add(null, gLoft([[.3, .752, .808, 0, 2.6], [.33, .75, .806, 0, 2.6]]), TC.led(), 'shell', { ex: [0, .5, 0], cover: 1 });
    cells(b, null, [.3, .3, .24], [0, .34, -.06], [0, 0, -.7]); brainBox(b, null, [0, .72, .1], [0, 0, .5], 1.2); wheels(b, .12, .28, [0], .07, .3); lidarOn(b, null, [0, 1.47, 0], .9, [0, .6, 0]); b.add(null, gRod([.1, 1.36, -.06], [.12, 1.7, -.1], .006), MT.dark(), 'radio', { ex: [.1, .5, 0], a: 1 }); return b.ground();
  },
  quad() { const [b] = copter({ k: 1.2, R: .5, r: .23, y: 1 }); return airborne(b); },
  dockdrone() { const [b, A] = copter({ k: 1, R: .4, r: .19, y: 1.35, c: TC.white() }); b.add(null, gBox(.95, .4, .85, .04), TC.white(), 'shell', { p: [0, .22, 0], ex: [0, -.06, 0] }); b.add(null, gBox(.7, .02, .62, .01), MT.dark(), 'battery', { p: [0, .43, 0], ex: [0, .06, 0] }); b.add(null, gTor(.17, .008, 'y'), TC.led(), 'prop', { p: [0, .445, 0] }); for (const s of [-1, 1]) b.add(null, gBox(.5, .03, .86, .01), TC.white(), 'shell', { p: [s * .68, .5, 0], r: [0, 0, s * .5], ex: [s * .1, 0, 0] }); b.add(null, gRod([.4, .4, -.36], [.4, .95, -.36], .012), MT.steel(), 'radio', { a: 1 }); b.add(null, gPuck(.04, .05, 'y', .01), MT.dark(), 'radio', { p: [.4, .98, -.36] }); return b.ground(); },
  cargodrone() { const [b, A] = copter({ k: 1.3, n: 6, R: .62, r: .24, y: 1.15, c: TC.white(), legs: false }); b.add(A, gRod([0, -.09, 0], [0, -.52, 0], .004), MT.dark(), 'gripper', { ex: [0, -.05, 0] }); b.add(A, gPuck(.05, .06, 'x', .01), MT.steel(), 'gripper', { p: [0, -.12, 0], ex: [0, -.05, 0], a: 1 }); b.add(A, gBox(.3, .22, .22, .012), TC.box(), 'cargo', { p: [0, -.63, 0], ex: [0, -.1, 0], a: 1 }); b.add(A, gTor(.05, .008, 'x'), MT.dark(), 'cargo', { p: [0, -.5, 0], ex: [0, -.1, 0] }); return airborne(b); },
  agdrone() { const [b, A] = copter({ k: 1.35, n: 4, R: .78, r: .36, y: 1.05, c: MT.dark(), cam: true }); b.add(A, gLoft([[-.34, .24, .22, 0, 3], [-.28, .34, .3, 0, 3], [-.1, .32, .28, 0, 3]]), mat('#e8ecf0', { rough: .2, op: .8 }), 'cargo', { ex: [0, -.16, -.1], a: 1 }); for (const x of [-.62, -.21, .21, .62]) { b.add(A, gRod([x, .02, .0], [x, -.16, 0], .008), MT.steel(), 'gripper', { ex: [0, -.1, .1] }); b.add(A, gPuck(.03, .04, 'y', .006), TC.yellow(), 'gripper', { p: [x, -.18, 0], ex: [0, -.1, .1], a: x > .5 }); b.add(A, gCyl(.02, .13, .3, 'y', 24, true), mat('#bfe0f2', { rough: .1, op: .25 }), 'prop', { p: [x, -.35, 0], shadow: false }); } b.add(A, gRod([-.66, .02, 0], [.66, .02, 0], .012), MT.steel(), 'frame'); return airborne(b); },
  evtol() {
    const b = new Bot(), A = b.grp(null, [0, .72, 0]); const L = secs => gLoft(secs).rotateX(PI / 2); b.add(A, L([[-.55, .2, .24, 0, 2.2], [-.35, .46, .5, -.04, 2.5], [.1, .54, .6, -.06, 2.6], [.45, .4, .4, -.02, 2.4], [.62, .1, .1, .02, 2]]), TC.white(), 'shell', { ex: [0, .5, 0], cover: 1, a: 1 }); b.add(A, L([[-.02, .55, .4, -.13, 2.6], [.3, .475, .35, -.11, 2.5], [.5, .33, .24, -.04, 2.3], [.6, .13, .1, .0, 2]]), TC.glass(), 'shell', { ex: [0, .5, .1], cover: 1 });
    cells(b, A, [.36, .1, .4], [0, -.2, -.05], [0, -.02, -.8]); brainBox(b, A, [0, -.06, .3], [0, .06, .5], 1.3); b.add(A, gPuck(.05, .03, 'y', .01), TC.white(), 'imu', { p: [0, .37, -.1], ex: [0, .7, 0], a: 1 }); for (const x of [-.1, .1]) b.add(A, gPuck(.022, .02, 'z', .005), MT.lens(), 'eyes', { p: [x, -.08, .61], ex: [0, 0, .3], a: 1 });
    for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4, x = Math.sin(a), z = Math.cos(a); b.add(A, gRod([x * .2, -.27, z * .2], [x * .92, -.25, z * .92], .024, .016), MT.dark(), 'drive', { ex: [x * .2, 0, z * .2] }); rotor(b, A, [x * .92, -.21, z * .92], .27, mat('#e9ecef', { rough: .4 }), i % 2 ? 1 : -1, [x * .24, .08, z * .24]); } for (const s of [-1, 1]) { b.add(A, gRod([s * .16, -.26, 0], [s * .3, -.5, 0], .014), MT.steel(), 'frame'); b.add(A, gRod([s * .3, -.5, -.4], [s * .3, -.5, .4], .018), MT.steel(), 'frame'); } return b.ground();
  },
  wingdrone() {
    const b = new Bot(), A = b.grp(null, [0, 1.05, 0]), w = TC.white(), bl = MT.dark(); b.add(A, gLoft([[-.6, .05, .05, -.05, 2], [-.3, .13, .15, -.01, 2.4], [.2, .18, .2, 0, 2.6], [.5, .12, .13, .02, 2.4], [.62, .04, .04, .03, 2]]).rotateX(PI / 2), w, 'shell', { ex: [0, .26, 0], cover: 1, a: 1 });
    const wing = (sp, ch, th) => { const s = new THREE.Shape(); s.moveTo(ch * .5, 0); s.quadraticCurveTo(ch * .35, th, 0, th * .8); s.quadraticCurveTo(-ch * .3, th * .4, -ch * .5, 0); s.quadraticCurveTo(-ch * .1, -th * .15, ch * .5, 0); const g = new THREE.ExtrudeGeometry(s, { depth: sp, bevelEnabled: false, curveSegments: 12 }); g.rotateY(-PI / 2); g.translate(sp / 2, 0, 0); return g; };
    b.add(A, wing(2, .26, .035), mat('#efb52e', { rough: .45 }), 'shell', { p: [0, .1, .05], ex: [0, .14, 0] }); b.add(A, wing(.6, .15, .02), w, 'shell', { p: [0, .06, -.64], ex: [0, .1, -.2] }); for (const s of [-1, 1]) { b.add(A, gBox(.012, .2, .14, .004), w, 'shell', { p: [s * .29, .15, -.65], ex: [0, .1, -.2] }); b.add(A, gRod([s * .46, .08, -.46], [s * .46, .08, .5], .018), bl, 'drive', { ex: [s * .16, .1, 0] }); for (const z of [-.42, .46]) rotor(b, A, [s * .46, .11, z], .2, bl, s, [s * .16, .16, 0]); }
    const P = b.grp(A, [0, .03, -.62]); for (const k of [0, 1]) b.add(P, gBox(.36, .036, .006, .002), bl, 'drive', { r: [k ? .2 : -.2, 0, k * PI], ex: [0, 0, -.4] }); b.ticks.push((t, on) => { if (on) P.rotation.z = t * 9; }); cells(b, A, [.1, .08, .26], [0, 0, .06], [0, -.05, 0]); brainBox(b, A, [0, .02, .32], [0, 0, .4], .7); b.add(A, gPuck(.026, .018, 'y', .006), w, 'imu', { p: [0, .115, -.22], ex: [0, .4, 0], a: 1 }); b.add(A, gSph(.045), MT.gloss(), 'eyes', { p: [0, -.1, .34], ex: [0, -.14, .2], a: 1 }); b.add(A, gBox(.2, .12, .24, .012), TC.box(), 'cargo', { p: [0, -.17, .02], ex: [0, -.24, 0], a: 1 }); return airborne(b);
  },
};
T3.drone = T3.quad;
/* shapes shared with the 12 main robots */
for (const [k, r] of Object.entries({ cobot: 'ur', humanoid: 'g1', quadruped: 'anymal', rover: 'serve', unloader: 'stretch' })) T3[k] = ROBOT_3D[r];
/* ---------- Two more figures and the group scene of a sector ---------- */
T3.climber = () => {
  const b = new Bot(), s = MT.steel(); for (const x of [-.7, 0, .7]) for (const z of [-.5, 0]) b.add(null, gBox(.04, 2, .04, .006), s, 'frame', { p: [x, 1, z] }); for (const y of [.3, .75, 1.2, 1.65]) for (const z of [-.5, 0]) b.add(null, gBox(1.44, .03, .03, .004), s, 'frame', { p: [0, y, z] });
  for (let i = 0; i < 4; i++) for (const x of [-.35, .35]) if (i !== 2 || x < 0) b.add(null, gBox(.5, .26, .46, .014), (i + (x > 0)) % 2 ? TC.tote() : mat('#8d949c', { rough: .7 }), 'cargo', { p: [x, .455 + i * .45, -.25], ex: [0, 0, -.2], a: i === 1 && x > 0 });
  const g = b.grp(null, [.35, .74, .3]); b.add(g, gBox(.6, .16, .46, .04), TC.white(), 'shell', { ex: [0, 0, .5], cover: 1, a: 1 }); b.add(g, gBox(.61, .02, .47, .01), TC.led(), 'shell', { ex: [0, 0, .5], cover: 1 }); cells(b, g, [.2, .08, .16], [.12, 0, 0], [.1, 0, .3]); brainBox(b, g, [-.14, .02, .02], [-.1, 0, .34], .8);
  for (const x of [-.31, .31]) { b.add(g, gPuck(.07, .04, 'z', .01), MT.metal(), 'drive', { p: [x, 0, -.2], ex: [x * .5, 0, .1], a: x > 0 }); b.add(g, gPuck(.06, .04, 'x', .01), MT.rubber(), 'drive', { p: [x * .9, -.08, .12], ex: [x * .5, -.05, .2] }); }
  b.add(g, gBox(.46, .02, .4, .006), MT.steel(), 'gripper', { p: [0, .1, 0], ex: [0, .12, .2], a: 1 }); b.add(g, gBox(.44, .22, .38, .014), mat('#e06b3c', { rough: .6 }), 'cargo', { p: [0, .22, 0], ex: [0, .3, .2] });
  b.ticks.push((t, on) => { if (on) g.position.y = .74 + Math.sin(t * .6) * .42; }); return b.ground();
};
T3.digger = () => {
  const b = new Bot(), y = TC.yellow(), k = MT.dark(); for (const s of [-1, 1]) { b.add(null, gProfile([[-.55, .03], [-.64, .16], [-.5, .3], [.5, .3], [.64, .16], [.55, .03]], .2, .1), MT.rubber(), 'drive', { p: [s * .36, 0, 0], ex: [s * .3, 0, 0], a: s > 0 }); for (const z of [-.45, -.15, .15, .45]) b.add(null, gPuck(.08, .21, 'x', .012), MT.steel(), 'drive', { p: [s * .36, .15, z], ex: [s * .3, 0, 0] }); }
  b.add(null, gPuck(.26, .1, 'y', .02), k, 'rotary', { p: [0, .34, 0], ex: [0, .04, 0], a: 1 }); b.add(null, gProfile([[-.62, .4], [-.62, .82], [-.5, .88], [.05, .84], [.4, .54], [.4, .4]], .8, .05), y, 'shell', { ex: [0, .2, -.4], cover: 1, a: 1 });
  b.add(null, gProfile([[-.08, .42], [-.06, 1.24], [.24, 1.24], [.4, .8], [.4, .42]], .32, .05), TC.glass(), 'shell', { p: [-.24, 0, 0], ex: [-.3, .2, 0], cover: 1 }); cells(b, null, [.4, .2, .26], [.04, .6, -.38], [0, .1, -.7]); brainBox(b, null, [-.24, 1.28, .08], [0, .24, 0]); lidarOn(b, null, [-.1, 1.27, -.06], 1.1, [0, .3, 0]); b.add(null, gPuck(.03, .1, 'y', .01), TC.white(), 'radio', { p: [.24, .92, -.4], ex: [.1, .3, 0], a: 1 }); camBar(b, null, [-.24, 1.2, .3], [.2, 0, 0], [0, .2, .2]);
  const A = b.grp(null, [.16, .6, .3], [.62, 0, 0]); b.add(A, gLoft([[0, .13, .16, 0, 3], [.45, .13, .2, .02, 3], [.95, .1, .12, 0, 3]]), y, 'shell', { ex: [0, .1, 0] }); for (const x of [-.09, .09]) { b.add(A, gCyl(.028, .028, .34), k, 'linear', { p: [x, .28, .12], ex: [x, .05, .16], a: x > 0 }); b.add(A, gCyl(.016, .016, .3), MT.metal(), 'linear', { p: [x, .56, .11], ex: [x, .1, .16] }); }
  const B = b.grp(A, [0, .94, 0], [1.75, 0, 0]); b.add(B, gPuck(.05, .16, 'x', .01), k, 'rotary', {}); b.add(B, gLoft([[-.1, .08, .1, 0, 3], [.1, .1, .14, 0, 3], [.6, .07, .08, 0, 3]]), y, 'shell', { ex: [0, .14, 0] });
  const D = b.grp(B, [0, .62, 0], [.7, 0, 0]); b.add(D, gProfile([[-.06, 0], [-.16, .2], [-.04, .34], [.12, .32], [.1, .02]], .36, .03), MT.steel(), 'gripper', { ex: [0, .2, 0], a: 1 }); for (const x of [-.13, 0, .13]) b.add(D, gBox(.04, .1, .03, .006), k, 'gripper', { p: [x, .34, .1], ex: [0, .2, 0] }); return b.ground();
};
/* list = [[id, shape], ...]; every figure becomes one selectable thing */
function SCENE_3D(list) {
  const b = new Bot(), n = list.length, seat = [], figs = list.map(([id, sh]) => { const f = T3[sh](); f.g.updateMatrixWorld(true); const B = new THREE.Box3(); for (const m of f.meshes) B.expandByObject(m); return { id, f, B, c: B.getCenter(new THREE.Vector3()), w: Math.max(B.max.x - B.min.x, .62), z: B.max.z - B.min.z }; });
  /* the two tallest stand behind, the rest in front */
  const tall = [...figs].sort((p, q) => q.B.max.y - q.B.min.y - p.B.max.y + p.B.min.y).slice(0, n > 3 ? 2 : 0), rows = [figs.filter(q => tall.includes(q)), figs.filter(q => !tall.includes(q))];
  rows.forEach((row, ri) => {
    const gap = ri ? .42 : .7, W = row.reduce((a, q) => a + q.w + gap, -gap); let x = -W / 2;
    for (const q of row) {
      const h = b.grp(null, [x + q.w / 2 - q.c.x, q.f.air ? .5 - Math.min(0, q.B.min.y) : 0, (ri ? .75 : -1.05) - q.c.z]); x += q.w + gap; seat.push([h, h.position.x, h.position.z]); h.add(q.f.g); let big = 0;
      for (const m of q.f.meshes) { const u = m.userData, p0 = u.part; u.part = q.id; u.cover = false; u.ex.multiplyScalar(1.5); b.meshes.push(m); m.geometry.computeBoundingSphere(); const r = m.geometry.boundingSphere.radius; if (r > big && !['frame', 'prop', 'compute', 'cargo'].includes(p0)) { big = r; b.anchor[q.id] = m; } }
      b.ticks.push(...q.f.ticks);
    }
  });
  /* taken apart, the robots also step away from each other */
  b.explode = t => { Bot.prototype.explode.call(b, t); for (const [h, x, z] of seat) h.position.set(x * (1 + .42 * t), h.position.y, z * (1 + .5 * t)); };
  return b;
}
/* ---------- Dexterous hands: one parametric hand, shaped by the facts of each model.
   h.fingers 3..5, h.drive tendon | linkage | direct | hydraulic, h.motors hand | forearm, h.touch, h.col ---------- */
const GRASPS = {
  /* fingers [knuckle, middle, tip] from index to little; thumb: point it reaches for, or null = meet the index fingertip */
  open: { f: [[.12, .16, .1], [.08, .14, .1], [.1, .16, .1], [.14, .2, .12]], th: [-.66, .74, .2] },
  power: { f: [[.72, .92, .78], [.72, .92, .78], [.72, .92, .78], [.72, .95, .8]], th: [-.02, .66, .47], obj: 'bottle' },
  pinch: { f: [[.92, .8, .3], [.42, .5, .3], [.34, .42, .3], [.3, .4, .3]], th: 0, obj: 'coin' },
  tripod: { f: [[.9, .82, .34], [1, .86, .34], [1.25, 1.2, .7], [1.3, 1.25, .7]], th: 0, obj: 'pen' },
  key: { f: [[.95, 1.35, .9], [1.05, 1.4, .9], [1.15, 1.4, .9], [1.2, 1.4, .9]], th: [-.23, .9, .24], obj: 'key' },
  hook: { f: [[.2, 1.5, 1], [.2, 1.5, 1], [.2, 1.5, 1], [.22, 1.5, 1]], th: [-.42, .8, .26], obj: 'bag' },
};
function HAND_3D(h) {
  const fore = h.motors === 'forearm' || h.motors === 'mixed', Y0 = fore ? .5 : 0, b = new Bot(), g = b.grp(null, [0, Y0, 0]), n = h.fingers - 1, dark = h.col === 'dark', V = (...a) => new THREE.Vector3(...a);
  const sk = dark ? mat('#2f333a', { rough: .42, metal: .25 }) : h.col === 'metal' ? mat('#a9b0b8', { rough: .3, metal: .75 }) : mat('#9ba7b1', { rough: .5 }), jt = dark ? MT.metal() : MT.joint(), tip = h.touch ? mat('#3b6fd4', { rough: .75 }) : MT.rubber();
  const red = mat('#d23b2f', { rough: .5 }), oil = mat('#3f9bd6', { rough: .2 }), W = .15 + n * .085;
  /* where a label may point, best place first; the stage takes the first one that is in sight */
  b.mark = {}; const mk = (k, m, p = [0, 0, 0], first) => { const o = new THREE.Object3D(); o.position.set(...p); m.add(o); const a = b.mark[k] ||= []; first ? a.unshift(o) : a.push(o); };
  const parts = [], part = (o, d) => parts.push([o, o.position.clone(), V(...d)]);
  b.explode = t => { Bot.prototype.explode.call(b, t); for (const [o, p, d] of parts) o.position.copy(p).addScaledVector(d, t); };
  /* wrist and forearm */
  if (fore) {
    const shell = [[-.5, .3, .28, 0, 2.6], [-.42, .36, .33, 0, 2.8], [-.05, .33, .3, 0, 2.8], [.05, .22, .19, 0, 2.6]];
    b.add(g, gLoft(shell, { a0: 0, a1: PI }), sk, 'fore', { ex: [.06, -.1, .52], cover: 1 }); b.add(g, gLoft(shell, { a0: PI, a1: 2 * PI }), sk, 'fore', { ex: [-.06, -.1, -.44], cover: 1 });
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, x = Math.cos(a) * .105, z = Math.sin(a) * .095, m = b.add(g, gCyl(.032, .032, .2, 'y', 18), MT.metal(), 'motors', { p: [x, -.28, z], ex: [x * .5, -.12, z * .5], a: i === 3 }); if (i > 0 && i < 4) mk('motors', m, [x * .7, 0, z * .7], i === 3); b.add(g, gCyl(.034, .034, .04, 'y', 18), h.drive === 'hydraulic' ? oil : MT.copper(), 'motors', { p: [x, -.17, z], ex: [x * .5, -.12, z * .5] }); }
  } else mk('wrist', b.add(g, gLathe([[0, 0], [.13, 0], [.15, .03], [.15, .14], [.12, .2], [0, .2]]), MT.dark(), 'wrist', { ex: [0, -.15, 0], a: 1 }), [-.085, .09, .12]);
  { const m = b.add(g, gPuck(.09, .16, 'x', .02), jt, 'wrist', { p: [0, .14, 0], ex: [0, -.06, 0], a: fore }); if (fore) { mk('wrist', m, [-.05, -.02, .07]); mk('wrist', m, [.05, -.02, .07]); } }
  /* palm: front half off when taken apart */
  const sec = [[.18, W * .62, .16, 0, 2.8], [.27, W * .9, .19, 0, 3], [.56, W, .2, 0, 3.2], [.74, W * .97, .165, 0, 3]];
  b.add(g, gLoft(sec, { a0: 0, a1: PI }), sk, 'palm', { ex: [.06, 0, .6], cover: 1, a: 1 }); b.add(g, gLoft(sec, { a0: PI, a1: 2 * PI }), sk, 'palm', { ex: [-.06, 0, -.5], cover: 1 });
  for (const [x, y] of [[.18, .665], [-.1, .665], [.3, .34], [0, .3], [-.3, .5]]) mk('palm', b.anchor.palm, [x * W, y, .092]);
  if (h.touch) for (let i = 0; i < 6; i++) b.add(g, gBox(W * .24, .1, .012, .005), tip, 'touch', { p: [(i % 3 - 1) * W * .28, .42 + (i > 2) * .13, .1], ex: [.06, 0, .64] });
  if (!fore && h.drive !== 'direct') for (let i = 0; i < n + 1; i++) { const x = (i - n / 2) * W * .19; const m = b.add(g, gCyl(.03, .03, .24, 'y', 18), MT.metal(), 'motors', { p: [x, .45, 0], a: i === n }); mk('motors', m, [0, -.06, .1], i === n - 1); b.add(g, gCyl(.032, .032, .045, 'y', 18), MT.copper(), 'motors', { p: [x, .34, 0] }); }
  else b.add(g, gBox(W * .55, .2, .02, .006), MT.pcb(), 'palm', { p: [0, .46, 0] });
  if (fore && h.drive !== 'direct') for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * W * .22; b.add(g, gTube([[x * .5, -.16, 0], [x * .35, .06, -.01], [x * .6, .3, -.02], [x * 1.08, .72, -.03]], .008), h.drive === 'hydraulic' ? oil : red, 'trans', {}); }
  /* one chain of three links along +y, bending about x */
  const chain = (par, L, first, thumb, last) => {
    const s = [], k = thumb ? 1.08 : 1; let p = par;
    [L, L * .7, L * .55].forEach((l, i) => {
      { const m = b.add(p, gPuck((.042 - i * .004) * k, .084 * k, 'x', .008), jt, 'joints', { a: last && i === 1 }); if (i) mk('joints', m, [0, 0, 0], !thumb && i === 1); }
      if (h.drive === 'direct') for (const q of [-1, 1]) { const m = b.add(p, gPuck(.026 - i * .002, .022, 'x', .004), MT.copper(), 'motors', { p: [q * .05 * k, 0, 0], ex: [q * .05, 0, 0], a: first && i === 0 && q < 0 }); if (q < 0) mk('motors', m, [-.012, 0, 0], first && !i); }
      b.add(p, gLoft([[.02, .06, .062, 0, 2.6], [l * .3, .076, .076, 0, 2.8], [l * .8, .07, .068, 0, 2.8], [l - .01, .055, .055, 0, 2.4]].map(r => [r[0], r[1] * k, r[2] * k, 0, r[4]]), { seg: 22, sub: 3 }), sk, 'links', { ex: [0, .035, 0], a: thumb && i === 1 }); mk('links', b.meshes[b.meshes.length - 1], [0, l * .5, 0], thumb);
      /* cables, pipes and levers run along the side that faces the viewer, so they are seen on a whole hand too */
      const tr = (geo, m, x, y, z, best) => { const o = b.add(p, geo, m, 'trans', { ex: [-.075, .035, 0], a: best }); if (!i) mk('trans', o, [x, y, z], best); }, best = !i && (fore ? last : first);
      if (h.drive === 'tendon') { b.add(p, gRod([0, .03, -.046], [0, l - .02, -.044], .0065), red, 'trans', { ex: [0, .035, -.09] }); tr(gRod([-.034 * k, .03, .032], [-.032 * k, l - .015, .03], .0075), red, -.034 * k, l * .55, .032, best); }
      if (h.drive === 'hydraulic') for (const q of [-.012, .014]) tr(gRod([-.047, .02, q], [-.045, l - .01, q], .009), oil, -.047, l * .5, q, best);
      if (h.drive === 'linkage') { tr(gRod([-.052, -.01, -.014], [-.052, l - .01, -.01], .01), MT.metal(), -.052, l * .5, -.012, best); for (const y of [0, l - .02]) b.add(p, gPuck(.014, .022, 'x', .003), MT.gold(), 'trans', { p: [-.052, y - .005, -.012], ex: [-.075, .035, 0] }); }
      if (h.touch) b.add(p, gBox(.044 * k, l * .5, .012, .005), tip, 'touch', { p: [0, l * .52, .036 * k], ex: [0, .035, .11] });
      if (i === 2) { const m = b.add(p, gSph(.036 * k, 1, 1.25, 1), tip, h.touch ? 'touch' : 'links', { p: [0, l, .006], ex: [0, .1, 0], a: last && !!h.touch }); if (h.touch) mk('touch', m, [0, 0, 0], !thumb); }
      const e = b.grp(p, [0, l, 0]); s.push(p); p = e; if (i < 2) part(e, [0, .07, 0]);
    });
    s.push(p); return s;
  };
  const fs = [], Ls = [.24, .27, .25, .21];
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - .5 : 0, j = b.grp(g, [u * W * .76, .74 + (.25 - u * u) * .1, 0], [0, 0, -u * .2]); fs.push(chain(j, n === 2 ? .27 : Ls[i], !i, false, i === n - 1)); part(j, [u * .16, .1, 0]); }
  const tb = V(-W * .43, .36, .05), TL = .27, tg = b.grp(g, tb.toArray()), th = chain(tg, TL, false, true), seg = [TL, TL * .7, TL * .55];
  part(tg, [-.34, .04, .06]);
  /* thumb: bend evenly until the chain spans the distance, then aim it */
  const aim = t => {
    const d = t.clone().sub(tb), D = Math.min(d.length(), .575); let lo = 0, hi = 1.4; const end = f => { let y = 0, z = 0, a = 0; for (const s of seg) { y += s * Math.cos(a); z += s * Math.sin(a); a += f; } return V(0, y, z); };
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; end(m).length() > D ? lo = m : hi = m; } const c = end(lo).normalize(), dir = d.normalize(), side = V(.62, .1, -.78);
    const f = (y, s) => { const x = s.clone().sub(y.clone().multiplyScalar(s.dot(y))).normalize(); return new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)); };
    /* local bend plane is y-z, so x is its normal; in the world the bend should face the palm */
    const nrm = dir.clone().cross(V(.75, -.1, .3)).normalize().multiplyScalar(-1), q = new THREE.Quaternion().setFromRotationMatrix(f(dir, nrm).multiply(f(c, V(1, 0, 0)).invert()));
    th[0].quaternion.copy(q); th[1].rotation.set(lo, 0, 0); th[2].rotation.set(lo, 0, 0);
  };
  const local = e => { g.updateWorldMatrix(true, true); return g.worldToLocal(e.getWorldPosition(V())); };
  /* objects to hold */
  const O = {}, put = (k, list) => { O[k] = b.grp(g); for (const [geo, m, p, r] of list) { const o = b.add(O[k], geo, m, 'prop', { p, r }); o.userData.obj = 1; } O[k].visible = false; };
  put('bottle', [[gCyl(.135, .135, .74, 'x', 40), mat('#7fbfe6', { rough: .12, op: .72 }), [0, 0, 0]], [gCyl(.05, .13, .16, 'x', 32), mat('#7fbfe6', { rough: .12, op: .72 }), [-.45, 0, 0]], [gPuck(.056, .07, 'x', .01), mat('#c9432f', { rough: .5 }), [-.55, 0, 0]], [gCyl(.137, .137, .26, 'x', 40), mat('#f3f4f5', { rough: .7 }), [0, 0, 0]]]);
  put('coin', [[gPuck(.075, .018, 'y', .004), MT.gold(), [0, 0, 0]]]);
  put('pen', [[gCyl(.017, .017, .62, 'y', 18), mat('#1f35c9', { rough: .4 }), [0, .12, 0]], [gCyl(.017, .003, .06, 'y', 18), MT.metal(), [0, -.22, 0]]]);
  put('key', [[gBox(.018, .1, .13, .006), MT.gold(), [0, 0, 0]], [gBox(.014, .034, .22, .004), MT.gold(), [0, -.01, .17]], [gBox(.014, .03, .02, .003), MT.gold(), [0, -.035, .25]], [gBox(.014, .03, .02, .003), MT.gold(), [0, -.035, .21]]]);
  /* the bag hangs from a hand turned fingers down, so along +y here */
  put('bag', [[gCyl(.02, .02, W * 1.12, 'x', 18), MT.dark(), [0, 0, 0]], [gTube([[-W * .55, 0, 0], [-W * .57, .16, .01], [-W * .42, .36, .02]], .013), MT.dark(), [0, 0, 0]], [gTube([[W * .55, 0, 0], [W * .57, .16, .01], [W * .42, .36, .02]], .013), MT.dark(), [0, 0, 0]], [gBox(W * 1.3, .4, .2, .045), mat('#c79a62', { rough: .9 }), [0, .54, .02]]]);
  const cur = { f: [], th: V(), r: 0 }, Y1 = 1.74;
  const roll = r => { g.rotation.z = -PI * r; g.position.y = Y0 + (Y1 - Y0) * r; };   /* 1: the arm hangs down */
  const set = (f, t) => { fs.forEach((s, i) => { for (let j = 0; j < 3; j++) s[j].rotation.x = f[i][j]; }); aim(t); };
  const goal = k => {
    const G = GRASPS[k], pick = i => G.f[n === 2 ? [0, 1][i] : i], f = fs.map((_, i) => pick(i).slice()); let t;
    if (G.th) t = V(...G.th); else { set(f, V(-.4, .8, .3)); const a = local(fs[0][3]), m = k === 'tripod' && n > 1 ? a.clone().lerp(local(fs[1][3]), .5) : a; t = m.clone().add(V(-.01, -.085, -.005)); }
    return { f, t, r: +(k === 'hook') };
  };
  b.pose = (k, now) => {
    const to = goal(k); if (now || !cur.f.length) { cur.f = to.f.map(a => a.slice()); cur.th.copy(to.t); cur.r = to.r; } b.to = to; b.name = k; for (const o in O) O[o].visible = false;
    set(cur.f, cur.th); roll(cur.r); if (now) hold(); b.rest = false;
  };
  /* the hand as it will stand once the grasp is made: the camera goes there while the fingers still move */
  b.ahead = fn => { const c = { f: cur.f.map(a => a.slice()), th: cur.th.clone(), r: cur.r }, vis = Object.values(O).map(o => o.visible), to = b.to; b.pose(b.name, true); fn(); Object.assign(cur, c); b.to = to; set(cur.f, cur.th); roll(cur.r); Object.values(O).forEach((o, i) => { o.visible = vis[i]; }); };
  const hold = () => {
    const k = GRASPS[b.name].obj; if (!k || O[k].visible) return; const o = O[k], a = local(fs[0][3]), t = local(th[3]), m = a.clone().lerp(t, .5); o.rotation.set(0, 0, 0);
    if (k === 'bottle') o.position.set(0, .735, .262); if (k === 'coin') o.position.copy(m); if (k === 'pen') { o.position.copy(m); o.rotation.set(-.75, 0, -.5); } if (k === 'key') { o.position.copy(t).add(V(.03, -.03, .03)); }
    if (k === 'bag') { const q = local(fs[0][2]); o.position.set(0, q.y - .075, q.z - .062); } o.visible = true;
  };
  let last = null;
  b.ticks.push(t => { const dt = last == null ? 0 : Math.min(.05, Math.max(0, t - last)); last = t; if (!b.to) return; const e = 1 - Math.exp(-dt * 5); let gap = 0; cur.f.forEach((a, i) => a.forEach((v, j) => { const d = b.to.f[i][j] - v; gap = Math.max(gap, Math.abs(d)); a[j] = v + d * e; })); cur.th.lerp(b.to.t, e); gap = Math.max(gap, cur.th.distanceTo(b.to.t) * 3, Math.abs(b.to.r - cur.r)); cur.r += (b.to.r - cur.r) * e; if (gap > .002) { set(cur.f, cur.th); roll(cur.r); } if (gap < .06) hold(); b.rest = gap <= .002; });
  /* which column a label belongs to, so the lines do not cross the hand: 0 left, 1 right */
  b.sides = { links: 0, wrist: 0, trans: +fore, motors: +(!fore && h.drive !== 'direct'), touch: 1, joints: 1, palm: 1 };
  b.pose('open', true); return b;
}
/* ---------- Three more humanoids for the factory list. Simplified shapes drawn from public photos ---------- */
T3.walker = () => {
  const wht = mat('#e9ecef', { rough: .32 }), gr = mat('#8b939c', { rough: .4, metal: .3 }), blk = mat('#1a1c20', { rough: .4 });
  const b = humanoid({
    shell: wht, shell2: wht, back: gr, skin: blk, acc: gr, pelvisMat: gr, capMat: gr, thighMat: wht, shinMat: gr, footMat: blk, handMat: blk, cap: .07, sq: 3, ua: .05, ub: .044, fa: .044, fb: .034, ta: .076, tb: .06, ca: .056, cb: .038,
    torso: [[1.04, .2, .15, 0, 2.8], [1.1, .27, .19, 0, 3], [1.22, .33, .22, .006, 3.2], [1.35, .37, .22, .006, 3.2], [1.42, .33, .18, 0, 3], [1.47, .18, .13, 0, 2.5]],
    head(b, h) {
      const sec = [[-.12, .08, .09, 0, 2.3], [-.08, .14, .16, .004, 2.6], [0, .17, .19, .004, 2.8], [.07, .16, .18, 0, 2.6], [.11, .11, .13, 0, 2.3]];
      b.add(h, gLoft(sec, { a0: .1, a1: PI - .1 }), MT.gloss(), 'shell', { ex: [0, 0, .3], cover: 1 });
      b.add(h, gLoft(sec, { a0: PI - .1, a1: 2 * PI + .1 }), wht, 'shell', { ex: [0, 0, -.24], cover: 1 });
      for (const x of [-.045, .045]) { b.add(h, gPuck(.013, .008, 'z', .003), MT.lens(), 'eyes', { p: [x, .02, .098], ex: [0, 0, .08], a: x > 0 ? 1 : 0 }); b.add(h, gTor(.017, .0025, 'z'), mat('#57d3ff', { glow: 1 }), 'eyes', { p: [x, .02, .1], ex: [0, 0, .08] }); }
    },
  });
  /* the battery it swaps by itself, on the back */
  b.add(null, gBox(.19, .24, .07, .016), gr, 'battery', { p: [0, 1.24, -.15], ex: [0, 0, -.5] });
  return b;
};
T3.apollo = () => {
  const wht = mat('#f2f1ec', { rough: .42 }), blu = mat('#a9b7c6', { rough: .5 }), blk = mat('#22262c', { rough: .5 });
  return humanoid({
    shell: wht, shell2: wht, back: wht, skin: blk, acc: blk, pelvisMat: blk, capMat: blu, thighMat: wht, shinMat: wht, footMat: blk, handMat: blk, cap: .072, sq: 2.7, ua: .052, ub: .046, fa: .046, fb: .036, ta: .08, tb: .062, ca: .06, cb: .042, shX: .215, w: 1.05,
    torso: [[1.03, .2, .16, 0, 2.5], [1.1, .27, .2, 0, 2.7], [1.22, .35, .23, .004, 2.8], [1.34, .39, .23, .004, 2.8], [1.42, .34, .19, 0, 2.6], [1.47, .18, .13, 0, 2.3]],
    head(b, h) {
      const sec = [[-.11, .1, .11, 0, 2.6], [-.07, .16, .16, 0, 3], [0, .185, .18, 0, 3.2], [.06, .18, .17, 0, 3], [.1, .12, .12, 0, 2.6]];
      b.add(h, gLoft(sec), wht, 'shell', { ex: [0, .02, -.24], cover: 1 });
      b.add(h, gBox(.15, .095, .02, .026), MT.gloss(), 'shell', { p: [0, 0, .083], ex: [0, 0, .26], cover: 1 });
      for (const x of [-.036, .036]) b.add(h, gPuck(.017, .006, 'z', .003), mat('#f4fbff', { glow: .9 }), 'eyes', { p: [x, .006, .095], ex: [0, 0, .28], a: x > 0 ? 1 : 0 });
      b.add(h, gCyl(.012, .012, .05), blk, 'shell', { p: [.06, .12, -.02], ex: [0, .1, 0] });
    },
  });
};
T3.iron = () => {
  const sil = mat('#cfd4da', { rough: .3, metal: .35 }), sk = mat('#b4bac2', { rough: .75 }), blk = mat('#15171b', { rough: .25, metal: .2 });
  return humanoid({
    shell: sil, shell2: sil, back: sk, skin: sk, acc: sk, pelvisMat: sk, capMat: sil, thighMat: sil, shinMat: sil, footMat: blk, handMat: sk, cap: .06, sq: 2.1, ua: .046, ub: .038, fa: .038, fb: .029, ta: .078, tb: .056, ca: .056, cb: .036,
    torso: [[1.02, .2, .16, 0, 2.1], [1.1, .24, .175, .002, 2.1], [1.22, .31, .205, .008, 2.2], [1.33, .36, .215, .008, 2.3], [1.41, .34, .175, 0, 2.2], [1.46, .2, .125, 0, 2.1], [1.5, .11, .1, 0, 2]],
    head(b, h) {
      const sec = [[-.13, .08, .1, -.004, 2], [-.09, .13, .16, .002, 2.1], [0, .155, .195, .004, 2.1], [.07, .145, .18, -.002, 2.1], [.115, .09, .11, -.006, 2]];
      b.add(h, gLoft(sec, { a0: .15, a1: PI - .15 }), blk, 'shell', { ex: [0, .02, .3], cover: 1 });
      b.add(h, gLoft(sec, { a0: PI - .15, a1: 2 * PI + .15 }), sil, 'shell', { ex: [0, .02, -.24], cover: 1 });
      const arc = new THREE.TorusGeometry(.05, .0035, 8, 40, PI); arc.rotateX(-.1); b.add(h, arc, mat('#dff4ff', { glow: 1 }), 'eyes', { p: [0, .01, .099], ex: [0, 0, .3], a: 1 });
    },
  });
};
/* ---------- More figures: a cooking robot for the home, machines of car, chip, server and food plants. Typical shapes, not one brand ---------- */

/* a box that wafers travel in, with the wafers seen through its front */
function foup(b, par, p, part, ex = [0, 0, 0], k = 1) {
  const g = b.grp(par, p); g.scale.setScalar(k); const s = mat('#4d5a86', { rough: .25, op: .55 });
  b.add(g, gBox(.36, .3, .32, .04), s, part, { p: [0, .16, 0], ex, a: 1, shadow: true }); b.add(g, gBox(.16, .03, .16, .01), MT.dark(), part, { p: [0, .335, 0], ex });
  for (let i = 0; i < 6; i++) b.add(g, gPuck(.135, .006, 'y', .001), mat(i % 2 ? '#9fb3e8' : '#c7b2e6', { rough: .12, metal: .55 }), part, { p: [0, .06 + i * .038, .02], ex, shadow: false });
  return g;
}
/* a server rack: frame, drawers with lights; open = the slot a robot works at */
function rack(b, x, z, part = 'prop', open = -1, w = .5, h = 1.72, ry = 0) {
  const g = b.grp(null, [x, 0, z], [0, ry, 0]), k = mat('#23272d', { rough: .5, metal: .3 }), d = mat('#3b424b', { rough: .45, metal: .4 });
  b.add(g, gBox(w, h, .6, .014), k, part, { p: [0, h / 2, -.03] });
  for (let i = 0; i < 12; i++) {
    const y = .16 + i * (h - .26) / 11.4, out = i === open ? .2 : 0;
    b.add(g, gBox(w - .07, .098, .5, .006), i % 4 === 3 ? mat('#59626d', { rough: .4, metal: .5 }) : d, part, { p: [0, y, .05 + out] });
    for (let j = 0; j < 3; j++) b.add(g, gPuck(.007, .006, 'z', .001), mat((i + j) % 5 ? '#46d6a0' : '#f0b13c', { glow: 1 }), part, { p: [w / 2 - .08 - j * .03, y + .02, .303 + out], shadow: false });
  }
  return g;
}

T3.cooker = () => {
  const b = new Bot(), w = TC.white(), dk = mat('#2a2f33', { rough: .4 });
  b.add(null, gBox(1.02, .4, .66, .012), mat('#d5dcd8', { rough: .6 }), 'prop', { p: [0, .22, 0] }); for (const x of [-.245, .245]) { b.add(null, gBox(.47, .33, .012, .004), mat('#e6ebe8', { rough: .6 }), 'prop', { p: [x, .22, .333] }); b.add(null, gBox(.14, .012, .016, .004), MT.steel(), 'prop', { p: [x, .345, .345] }); }
  b.add(null, gBox(1.12, .045, .74, .012), TC.wood(), 'prop', { p: [0, .445, 0] });
  const K = b.grp(null, [0, .468, 0]); K.scale.setScalar(1.24); const P = (g, m, k, o) => b.add(K, g, m, k, o);
  P(gBox(.64, .1, .5, .028), w, 'shell', { p: [0, .05, 0], ex: [0, -.01, .02], a: 0 });
  P(gBox(.64, .5, .13, .028), w, 'shell', { p: [0, .34, -.185], ex: [0, .06, -.34], cover: 1 });
  P(gBox(.64, .13, .5, .034), w, 'shell', { p: [0, .625, 0], ex: [0, .34, -.1], cover: 1, a: 1 });
  /* what heats: the glass plate and the pan on it */
  P(gPuck(.165, .012, 'y', .004), MT.gloss(), 'heat', { p: [.08, .104, .05], ex: [0, .02, .02] }); P(gTor(.13, .004, 'y'), mat('#ff7a45', { glow: 1.1 }), 'heat', { p: [.08, .112, .05], ex: [0, .02, .02], shadow: false });
  P(gLathe([[0, 0], [.1, 0], [.135, .014], [.152, .085], [.158, .087], [.143, .008], [.105, -.008], [0, -.008]]), dk, 'heat', { p: [.08, .124, .05], ex: [0, .06, .1], a: 1 }); P(gRod([.08 + .13, .19, .12], [.08 + .3, .225, .24], .013, .016), dk, 'heat', { ex: [0, .06, .1] });
  P(gPuck(.13, .022, 'y', .008), mat('#d98b2f', { rough: .8 }), 'prop', { p: [.08, .152, .05], ex: [0, .06, .1], shadow: false });
  [[.03, .02, '#c8412f'], [-.06, .03, '#4d9a45'], [.05, -.06, '#4d9a45'], [-.03, -.07, '#c8412f'], [.09, .01, '#f0dfb2'], [-.09, -.02, '#f0dfb2'], [0, .09, '#c8412f'], [.07, .07, '#4d9a45'], [-.05, .08, '#f0dfb2']].forEach(([x, z, c], i) => P(gBox(.032, .02, .026, .006), mat(c, { rough: .7 }), 'prop', { p: [.08 + x, .17, .05 + z], r: [0, i, 0], ex: [0, .06, .1], shadow: false }));
  /* the stirring arm comes down from the head and goes round in the pan */
  P(gPuck(.052, .08, 'y', .012), MT.joint(), 'rotary', { p: [.08, .535, .05], ex: [0, .2, .06], a: 1 });
  const s = b.grp(K, [.08, 0, .05]); b.add(s, gCyl(.011, .011, .33), MT.metal(), 'tool', { p: [0, .345, 0], ex: [0, .12, .06] }); b.add(s, gRod([0, .19, 0], [.085, .175, 0], .01), MT.metal(), 'tool', { ex: [0, .12, .06] }); b.add(s, gBox(.1, .06, .012, .005), mat('#e06b3c', { rough: .7 }), 'tool', { p: [.068, .185, 0], r: [.3, 0, 0], ex: [0, .12, .06], a: 1 }); b.ticks.push((t, on) => { if (on) s.rotation.y = -t * 1.7; });
  /* boxes with chopped food on the left, spices on the wheel above them */
  const box = mat('#dfeaf2', { rough: .1, op: .42 }), food = ['#c8412f', '#4d9a45', '#f0dfb2', '#e79a3a'];
  food.forEach((c, i) => { const p = [-.235 + (i % 2) * .105, .165 + (i >> 1) * .125, .13]; P(gBox(.095, .1, .15, .012), box, 'feed', { p, ex: [-.2, .04 + (i >> 1) * .06, .16], a: i === 2, shadow: false }); P(gBox(.075, .05, .125, .012), mat(c, { rough: .8 }), 'feed', { p: [p[0], p[1] - .02, p[2]], ex: [-.2, .04 + (i >> 1) * .06, .16], shadow: false }); });
  const W = b.grp(K, [-.182, .47, .13]); b.add(W, gPuck(.09, .016, 'y', .004), MT.steel(), 'feed', { ex: [-.2, .18, .16] }); for (let i = 0; i < 6; i++) b.add(W, gCyl(.018, .018, .055, 'y', 18), mat(['#a4562c', '#d9a23a', '#7a8f3a', '#c8412f', '#efe6d2', '#54342a'][i], { rough: .6 }), 'feed', { p: [Math.cos(i * 1.047) * .058, .034, Math.sin(i * 1.047) * .058], ex: [-.2, .18, .16] }); b.ticks.push((t, on) => { if (on) W.rotation.y = Math.floor(t / 2.4) * 1.047 + Math.min(1, (t / 2.4 % 1) * 5) * 1.047; });
  P(gPuck(.024, .02, 'y', .005), MT.dark(), 'eyes', { p: [.2, .556, .1], ex: [.14, .2, .14] }); P(gPuck(.015, .012, 'y', .003), MT.lens(), 'eyes', { p: [.2, .543, .1], ex: [.14, .2, .14], a: 1 });
  brainBox(b, K, [-.02, .4, -.18], [.1, .06, -.2], .9);
  P(gBox(.2, .125, .014, .014), MT.gloss(), 'screen', { p: [.2, .632, .254], ex: [.12, .34, .2], a: 1 }); P(gBox(.175, .1, .004, .006), mat('#9fe3c8', { glow: .55 }), 'screen', { p: [.2, .632, .263], ex: [.12, .34, .2], shadow: false });
  return b.ground();
};

T3.spotweld = () => {
  const b = new Bot(), t = armOn(b, null, { k: 1.15, c: TC.yellow(), cable: 1, q: [.3, 1.42, 1.5], p: [-.42, 0, -.12], yaw: 1.42 }), cu = MT.copper(), st = MT.steel();
  /* the C-shaped gun with two copper tips */
  b.add(t, gBox(.12, .16, .14, .016), MT.dark(), 'gripper', { p: [0, .08, 0], ex: [0, .1, 0], a: 1 }); b.add(t, gTube([[0, .1, .06], [0, .13, .17], [0, .24, .2], [0, .35, .17], [0, .38, .08], [0, .36, .03]], .02, 30), st, 'gripper', { ex: [0, .16, .04] }); b.add(t, gCyl(.012, .017, .1), cu, 'gripper', { p: [0, .2, .02], ex: [0, .16, 0] }); b.add(t, gCyl(.017, .012, .06), cu, 'gripper', { p: [0, .32, .02], ex: [0, .16, .04] }); b.add(t, gSph(.017), mat('#fff3c4', { glow: 2.2 }), 'prop', { p: [0, .27, .02], shadow: false });
  /* the side of a car body in its jig */
  const C = b.grp(null, [.78, .62, .02], [0, -.12, 0]), tube = (pts, r = .028) => b.add(C, gTube(pts, r, 60), mat('#b9c0c7', { rough: .3, metal: .75 }), 'prop');
  tube([[-.62, -.22, 0], [-.6, .12, 0], [-.38, .22, 0], [-.1, .56, 0], [.42, .58, 0], [.66, .3, 0], [.74, .1, 0], [.72, -.2, 0]]); tube([[-.62, -.22, 0], [0, -.25, 0], [.72, -.2, 0]], .036); tube([[.1, -.24, 0], [.12, .15, 0], [.16, .57, 0]], .032); tube([[-.38, .22, 0], [.2, .19, 0], [.68, .22, 0]], .02);
  for (const x of [-.5, .56]) { b.add(null, gBox(.07, .4, .3, .01), TC.blue(), 'frame', { p: [.78 + x, .2, .02] }); b.add(null, gBox(.12, .05, .1, .01), MT.dark(), 'frame', { p: [.78 + x, .41, .02] }); }
  cabinet(b, [-1.12, 0, -.45]); return b.ground();
};

T3.paintarm = () => {
  const b = new Bot(), t = armOn(b, null, { k: 1.12, c: TC.white(), cable: 1, q: [.3, 1.42, 1.5], p: [-.5, 0, .05], yaw: 1.5 }), col = mat('#2f6fd0', { rough: .22 }), pr = mat('#cfd4d6', { rough: .7 });
  /* the sprayer: a body, a neck and a small spinning cup that breaks the paint into mist */
  b.add(t, gBox(.1, .08, .1, .02), MT.dark(), 'tool', { p: [0, .04, 0], ex: [0, .08, 0] }); b.add(t, gLathe([[0, .08], [.055, .08], [.06, .12], [.05, .22], [.03, .27], [0, .27]]), TC.white(), 'tool', { ex: [0, .12, 0], a: 1 });
  const cup = b.grp(t, [0, .27, 0]); b.add(cup, gLathe([[0, 0], [.022, 0], [.04, .045], [.036, .045], [0, .02]]), MT.metal(), 'tool', { ex: [0, .2, 0] }); b.ticks.push((k, on) => { if (on) cup.rotation.y = k * 20; });
  b.add(t, gLathe([[.034, .32], [.17, .56], [.166, .56], [.03, .32]]), mat('#5b93e6', { rough: 1, op: .22 }), 'prop', { shadow: false });
  /* a car hood on a stand under the mist, one half already painted */
  b.g.updateMatrixWorld(true); const c = t.localToWorld(new THREE.Vector3(0, .56, 0)), D = b.grp(null, [c.x + .1, c.y - .03, c.z]), arch = (x0, x1) => { const p = []; for (let i = 0; i <= 14; i++) { const x = x0 + (x1 - x0) * i / 14; p.push([x, .07 * (1 - (x / .5) ** 2)]); } for (let i = 14; i >= 0; i--) { const x = x0 + (x1 - x0) * i / 14; p.push([x, .07 * (1 - (x / .5) ** 2) - .03]); } return gProfile(p, .74, .012); };
  b.add(D, arch(-.02, .5), pr, 'prop', { r: [0, -PI / 2, 0] }); b.add(D, arch(-.5, -.02), col, 'prop', { r: [0, -PI / 2, 0] });
  for (const x of [-.3, .3]) { for (const z of [-.24, .24]) b.add(D, gCyl(.018, .018, c.y - .08), MT.steel(), 'frame', { p: [z, -(c.y - .08) / 2 - .02, x] }); b.add(D, gBox(.62, .035, .06, .008), MT.dark(), 'frame', { p: [0, -c.y + .07, x] }); }
  cabinet(b, [-1.2, 0, -.45]); return b.ground();
};

T3.pnp = () => {
  const b = new Bot(), w = TC.white(), g = mat('#c9d0d5', { rough: .5 }); b.add(null, gBox(1.5, .62, .84, .03), g, 'frame', { p: [0, .37, 0] }); b.add(null, gBox(1.56, .09, .9, .024), w, 'shell', { p: [0, .72, 0], ex: [0, -.04, 0] });
  for (const x of [-.7, .7]) b.add(null, gBox(.1, .62, .84, .02), w, 'shell', { p: [x, 1.06, 0], ex: [x * .5, 0, 0], a: x > 0 }); b.add(null, gBox(1.5, .62, .05, .012), w, 'shell', { p: [0, 1.06, -.4], ex: [0, 0, -.3] }); b.add(null, gBox(1.5, .08, .86, .02), w, 'shell', { p: [0, 1.4, 0], ex: [0, .36, 0], cover: 1 });
  b.add(null, gBox(1.28, .5, .02, .01), mat('#bfe0f2', { rough: .06, op: .26 }), 'prop', { p: [0, 1.3, .52], r: [-.95, 0, 0], shadow: false });
  /* the board on its rails, half full */
  for (const z of [-.13, .13]) b.add(null, gBox(1.5, .03, .03, .004), MT.steel(), 'linear', { p: [0, .79, z] }); const B = b.grp(null, [0, .806, 0]); b.add(B, gBox(.4, .012, .24, .003), MT.pcb(), 'cargo', { ex: [0, .03, .18], a: 1 });
  for (let i = 0; i < 14; i++) b.add(B, gBox(i % 5 ? .026 : .07, .014, i % 5 ? .018 : .07, .003), i % 3 ? MT.chip() : MT.gold(), 'cargo', { p: [-.17 + (i % 7) * .052, .013, i > 6 ? .06 : -.05], ex: [0, .03, .18], shadow: false });
  /* the beam and the head with nozzles */
  const X = b.grp(null, [0, 0, 0]); b.add(X, gBox(.12, .12, .76, .014), MT.steel(), 'linear', { p: [0, 1.22, -.01], ex: [0, .3, 0], a: 1 }); const H = b.grp(X, [0, 1.06, .04]); b.add(H, gBox(.24, .2, .15, .024), MT.joint(), 'rotary', { ex: [0, .24, .16], a: 1 }); for (let i = 0; i < 6; i++) b.add(H, gCyl(.012, .006, .11, 'y', 14), i % 2 ? mat('#e06b3c', { rough: .6 }) : MT.metal(), 'gripper', { p: [-.085 + i * .034, -.15, .03], ex: [0, .12, .2], a: i === 5 }); b.add(H, gPuck(.022, .05, 'y', .005), MT.lens(), 'eyes', { p: [.15, -.11, .03], ex: [.12, .18, .2], a: 1 });
  b.ticks.push((t, on) => { if (on) { const q = t * 1.1 % 2, k = q < 1 ? q : 2 - q, e = k * k * (3 - 2 * k); X.position.x = -.34 + e * .68; H.position.y = 1.06 - Math.max(0, .5 - Math.abs(q % 1 - .5) * 1.6) * .05; } });
  /* reels with parts along the front */
  for (let i = 0; i < 9; i++) { const x = -.56 + i * .14; b.add(null, gPuck(.115, .05, 'x', .008), i % 3 === 1 ? mat('#3b6fc4', { rough: .5 }) : i % 3 ? mat('#f2f3f4', { rough: .5 }) : MT.dark(), 'feed', { p: [x, .5, .54], ex: [0, 0, .34], a: i === 4 }); b.add(null, gPuck(.035, .056, 'x', .004), MT.steel(), 'feed', { p: [x, .5, .54], ex: [0, 0, .34] }); b.add(null, gBox(.05, .04, .2, .006), MT.steel(), 'feed', { p: [x, .74, .44], ex: [0, .02, .34] }); }
  brainBox(b, null, [.5, .82, -.24], [.36, .16, .1], 1.1); b.add(null, gBox(.26, .19, .02, .012), MT.gloss(), 'screen', { p: [.6, 1.58, .3], ex: [.1, .34, 0], a: 1 }); b.add(null, gBox(.23, .16, .004, .004), mat('#8fd3ff', { glow: .6 }), 'screen', { p: [.6, 1.58, .312], ex: [.1, .34, 0], shadow: false }); b.add(null, gRod([.6, 1.42, .28], [.6, 1.5, .28], .012), MT.steel(), 'screen', { ex: [.1, .34, 0] });
  [['#36b37e', 0], ['#f0b13c', .05], ['#d64533', .1]].forEach(([c, y]) => b.add(null, gCyl(.026, .026, .046, 'y', 20), mat(c, { glow: .25 }), 'frame', { p: [-.62, 1.48 + y, -.3], ex: [0, .36, 0] })); b.sides = { rotary: 0, gripper: 0, cargo: 0, feed: 0, screen: 1, linear: 1, shell: 1, compute: 1, eyes: 1 }; return b.ground();
};

T3.waferbot = () => {
  const b = new Bot(), w = TC.white(), m = MT.metal();
  b.add(null, gBox(.66, .1, .56, .02), MT.steel(), 'frame', { p: [0, .05, 0] }); b.add(null, gLoft([[.1, .42, .42, 0, 2.6], [.62, .42, .42, 0, 2.6], [.66, .36, .36, 0, 2.4]]), w, 'shell', { ex: [0, 0, .5], cover: 1, a: 1 }); brainBox(b, null, [0, .3, 0], [0, 0, 0], 1.1);
  const L = b.grp(null, [0, .66, 0]); b.add(L, gCyl(.12, .12, .34), m, 'linear', { p: [0, .02, 0], ex: [0, .04, 0], a: 1 });
  const A = b.grp(L, [0, .2, 0], [0, -.7, 0]); b.add(A, gPuck(.14, .09, 'y', .02), w, 'rotary', { p: [0, .02, 0], ex: [0, .1, 0], a: 1 }); b.add(A, gLoft([[0, .19, .08, 0, 2.6], [.4, .15, .07, 0, 2.6]]).rotateX(PI / 2), w, 'shell', { p: [0, .06, 0], ex: [0, .16, 0] });
  const B = b.grp(A, [0, .1, .4], [0, 2.1, 0]); b.add(B, gPuck(.085, .08, 'y', .014), MT.joint(), 'rotary', { ex: [0, .24, 0] }); b.add(B, gLoft([[0, .15, .06, 0, 2.6], [.4, .12, .05, 0, 2.6]]).rotateX(PI / 2), w, 'shell', { p: [0, .06, 0], ex: [0, .3, 0] });
  const E = b.grp(B, [0, .11, .4], [0, -1.35, 0]); b.add(E, gPuck(.065, .06, 'y', .012), MT.joint(), 'rotary', { ex: [0, .38, 0] }); b.add(E, gBox(.09, .02, .16, .006), MT.dark(), 'gripper', { p: [0, .035, .1], ex: [0, .42, 0], a: 1 }); for (const x of [-.055, .055]) b.add(E, gBox(.03, .01, .3, .004), mat('#e9ecef', { rough: .2 }), 'gripper', { p: [x, .035, .31], ex: [0, .42, 0] });
  b.add(E, gPuck(.16, .007, 'y', .001), mat('#b7a6e8', { rough: .08, metal: .6 }), 'cargo', { p: [0, .046, .33], ex: [0, .56, 0], a: 1 }); b.add(E, gPuck(.012, .02, 'y', .003), MT.lens(), 'eyes', { p: [0, .055, .06], ex: [0, .5, 0], a: 1 });
  b.ticks.push((t, on) => { if (on) { const k = (1 - Math.cos(t * .9)) / 2; A.rotation.y = -.7 - k * .75; B.rotation.y = 2.1 - k * 1.3; E.rotation.y = -1.35 + k * 1.05; L.position.y = .66 + k * .08; } });
  /* ports with boxes of wafers beside it */
  for (const [x, z] of [[-.72, .26], [-.72, -.24]]) { b.add(null, gBox(.44, .5, .44, .02), mat('#d6dadf', { rough: .5 }), 'frame', { p: [x, .25, z] }); foup(b, null, [x, .51, z], 'prop', [0, 0, 0], .98); } b.sides = { cargo: 0, gripper: 0, eyes: 0, shell: 0, rotary: 1, linear: 1, compute: 1 }; return b.ground();
};

T3.hoist = () => {
  const b = new Bot(), w = TC.white(), st = MT.steel(), y0 = 2.02;
  for (const z of [-.09, .09]) b.add(null, gBox(2.3, .07, .045, .008), st, 'frame', { p: [0, y0, z] }); for (const x of [-1.02, 1.02]) { b.add(null, gBox(.06, y0, .06, .008), st, 'frame', { p: [x, y0 / 2, -.42] }); b.add(null, gBox(.06, .06, .5, .008), st, 'frame', { p: [x, y0 + .05, -.19] }); b.add(null, gBox(.3, .03, .3, .008), st, 'frame', { p: [x, .015, -.42] }); }
  const V = b.grp(null, [.05, y0, 0]); for (const x of [-.17, .17]) for (const s of [-1, 1]) b.add(V, gPuck(.05, .03, 'z', .008), MT.rubber(), 'drive', { p: [x, .075, s * .09], ex: [x * .3, .22, 0], a: x > 0 && s > 0 });
  b.add(V, gBox(.5, .16, .36, .03), w, 'shell', { p: [0, -.14, 0], ex: [0, .1, 0], cover: 1, a: 1 }); brainBox(b, V, [-.1, -.1, 0], [-.2, .3, .1], .9); b.add(V, gPuck(.05, .3, 'z', .01), MT.joint(), 'rotary', { p: [.1, -.13, 0], ex: [.36, .02, 0], a: 1 }); for (const x of [-.2, .2]) b.add(V, gBox(.05, .5, .32, .014), w, 'shell', { p: [x * 1.18, -.42, 0], ex: [x * 1.1, -.04, 0] }); b.add(V, gBox(.05, .03, .02, .006), MT.lens(), 'eyes', { p: [0, -.14, .185], ex: [0, .1, .16], a: 1 });
  /* the grip on four belts goes down to the port */
  const H = b.grp(V, [0, -.3, 0]), rope = []; b.add(H, gBox(.26, .05, .22, .012), MT.dark(), 'gripper', { ex: [0, -.06, 0], a: 1 }); foup(b, H, [0, -.38, 0], 'cargo', [0, -.16, .1], .98); for (const x of [-.1, .1]) for (const z of [-.08, .08]) { const q = b.add(V, gBox(.022, 1, .004, .001), MT.dark(), 'linear', { p: [x, -.25, z], shadow: false }); rope.push(q); }
  const low = k => { H.position.y = -.3 - k; for (const q of rope) { q.scale.y = Math.max(.02, .1 + k); q.position.y = q.userData.home.y = -.22 - (.1 + k) / 2; } }; low(.22); b.ticks.push((t, on) => { if (on) low(.02 + (1 - Math.cos(t * .7)) / 2 * .56); });
  b.add(null, gBox(.72, .56, .6, .03), mat('#d6dadf', { rough: .5 }), 'frame', { p: [.05, .28, 0] }); b.add(null, gBox(.42, .03, .38, .008), MT.dark(), 'frame', { p: [.05, .575, 0] }); foup(b, null, [-.72, .02, .1], 'prop', [0, 0, 0], .98); b.sides = { compute: 0, eyes: 0, linear: 0, cargo: 0, drive: 1, rotary: 1, shell: 1, gripper: 1 }; return b.ground();
};

/* a robot in the aisle of a data center: a mast on wheels, one arm, a drawer it pulls out of the rack */
T3.rackbot = () => {
  const b = new Bot(), w = TC.white(); b.add(null, gLoft([[.05, .5, .6, 0, 3.4], [.09, .56, .66, 0, 3.6], [.26, .54, .64, 0, 3.6], [.3, .44, .54, 0, 3.4]]), w, 'shell', { ex: [0, 0, .5], cover: 1, a: 1 }); cells(b, null, [.3, .1, .26], [0, .16, -.1], [.5, 0, 0]); brainBox(b, null, [0, .22, .12], [.44, .1, .2], 1.1); wheels(b, .085, .2, [0], .05, .3); lidarOn(b, null, [-.16, .3, .22], .8, [0, .08, .3]);
  for (const x of [-.15, .15]) b.add(null, gBox(.05, 1.34, .07, .012), MT.steel(), 'linear', { p: [x, .97, -.12], ex: [0, .04, 0], a: x < 0 }); b.add(null, gBox(.38, .06, .1, .014), MT.dark(), 'frame', { p: [0, 1.66, -.12], ex: [0, .1, 0] });
  const C = b.grp(null, [0, .92, -.05]); b.add(C, gBox(.36, .2, .12, .024), w, 'linear', { ex: [0, 0, .12] }); b.add(C, gBox(.05, .05, .04, .01), MT.lens(), 'eyes', { p: [.12, .05, .075], ex: [.1, .06, .26], a: 1 }); const t = armOn(b, C, { k: .5, thin: .85, c: w, p: [-.06, .1, .02], q: [.35, 1.2, .1], yaw: -1.42 }); fingers2(b, t); b.ticks.push((t, on) => { if (on) C.position.y = .92 + Math.sin(t * .8) * .07; });
  rack(b, -.86, -.02, 'prop', 7, .5, 1.72, PI / 2 - .12); return b.ground();
};
/* the drilling robot of a building site: low base, mast with a drill, hose of the dust collector */
T3.driller = () => {
  const b = new Bot(), y = mat('#f2b91d', { rough: .42 }), dk = mat('#24282d', { rough: .5 }); b.add(null, gBox(1.06, .3, .78, .05), y, 'shell', { p: [-.08, .34, 0], ex: [0, .34, 0], cover: 1, a: 1 }); b.add(null, gBox(1, .1, .72, .02), dk, 'frame', { p: [-.08, .15, 0] }); cells(b, null, [.4, .14, .4], [-.32, .3, 0], [-.6, 0, 0]); brainBox(b, null, [.04, .36, .1], [.1, .02, .62], 1.2); wheels(b, .13, .36, [-.34, .3], .1, .26);
  for (const z of [-.11, .11]) b.add(null, gBox(.05, 1.06, .05, .008), MT.steel(), 'linear', { p: [.56, .66, z], ex: [.12, .1, 0], a: z > 0 }); b.add(null, gBox(.1, .06, .32, .012), dk, 'frame', { p: [.56, 1.2, 0], ex: [.12, .16, 0] });
  const D = b.grp(null, [.64, .66, 0]); b.add(D, gBox(.16, .3, .16, .03), y, 'tool', { ex: [.3, .06, 0], a: 1 }); b.add(D, gPuck(.05, .06, 'y', .01), dk, 'tool', { p: [0, -.18, 0], ex: [.3, .02, 0] }); b.add(D, gCyl(.014, .009, .32, 'y', 16), MT.metal(), 'tool', { p: [0, -.36, 0], ex: [.3, -.02, 0] }); b.add(D, gCyl(.075, .085, .07, 'y', 32), mat('#4a525b', { rough: .7 }), 'tool', { p: [0, -.46, 0], ex: [.3, -.04, 0] }); b.ticks.push((t, on) => { if (on) D.position.y = .66 - (1 - Math.cos(t * 1.1)) / 2 * .1; });
  b.add(null, gCyl(.14, .14, .36), dk, 'feed', { p: [-.42, .68, -.14], ex: [-.1, .5, 0], a: 1 }); b.add(null, gPuck(.145, .05, 'y', .014), y, 'feed', { p: [-.42, .88, -.14], ex: [-.1, .5, 0] }); b.add(null, gTube([[-.36, .82, -.14], [-.1, 1.12, -.22], [.26, 1.06, -.2], [.54, .62, -.1], [.62, .26, -.06]], .026, 50), dk, 'feed', { ex: [-.1, .5, 0] });
  lidarOn(b, null, [-.02, .5, .2], 1, [0, .5, .1]); b.add(null, gBox(.05, .05, .1, .012), MT.lens(), 'eyes', { p: [.46, .42, .22], ex: [.1, .34, .16], a: 1 }); for (let i = 0; i < 5; i++) b.add(null, gPuck(.02, .006, 'y', .002), dk, 'prop', { p: [.64 - i * .26, .004, .62], shadow: false }); return b.ground();
};
/* a closed cell with one arm inside: such cells stand in a line and build servers and other electronics */
T3.robocell = () => {
  const b = new Bot(), k = mat('#2a2f35', { rough: .45, metal: .3 }), w = TC.white(), gl = mat('#bfe0f2', { rough: .06, op: .2 }); b.add(null, gBox(1.34, .66, 1, .02), w, 'shell', { p: [0, .38, 0], ex: [0, -.02, 0], a: 0 }); b.add(null, gBox(1.34, .16, 1, .02), w, 'shell', { p: [0, 1.88, 0], ex: [0, .34, 0], cover: 1, a: 1 });
  for (const x of [-.64, .64]) for (const z of [-.47, .47]) b.add(null, gBox(.06, 1.1, .06, .008), k, 'frame', { p: [x, 1.26, z] }); b.add(null, gBox(1.22, 1.06, .015, .004), gl, 'prop', { p: [0, 1.26, -.47], shadow: false }); for (const x of [-.31, .31]) b.add(null, gBox(.6, 1.06, .015, .004), gl, 'prop', { p: [x * 1.9, 1.26, .47 + .2], r: [0, x > 0 ? -.9 : .9, 0], shadow: false }); b.add(null, gBox(1.26, .03, .02, .004), TC.led(), 'prop', { p: [0, 1.79, .5], shadow: false });
  b.add(null, gBox(1.3, .03, .24, .006), k, 'linear', { p: [0, .73, .2], ex: [0, .02, .3], a: 1 }); for (let i = 0; i < 11; i++) b.add(null, gCyl(.014, .014, .2, 'z', 14), MT.steel(), 'linear', { p: [-.58 + i * .116, .755, .2], ex: [0, .02, .3] });
  /* the server on its pallet */
  const S = b.grp(null, [.14, .775, .2]); b.add(S, gBox(.44, .02, .22, .004), mat('#8f979f', { rough: .4, metal: .6 }), 'cargo', { ex: [0, .06, .34], a: 1 }); b.add(S, gBox(.4, .012, .19, .003), MT.pcb(), 'cargo', { p: [0, .016, 0], ex: [0, .06, .34] }); for (const x of [-.1, .06]) b.add(S, gBox(.08, .035, .08, .005), MT.metal(), 'cargo', { p: [x, .04, 0], ex: [0, .06, .34] }); for (let i = 0; i < 6; i++) b.add(S, gBox(.008, .034, .15, .002), i % 2 ? MT.chip() : mat('#46b4ff', { rough: .4 }), 'cargo', { p: [.13 + i * .012, .038, 0], ex: [0, .06, .34], shadow: false });
  const t = armOn(b, null, { k: .56, thin: .9, c: TC.blue(), p: [-.28, .72, -.18], q: [.5, 1.35, 1.15], yaw: .85 }); fingers2(b, t); camBar(b, null, [.16, 1.74, .2], [1.35, 0, 0], [0, .16, .1]); brainBox(b, null, [-.3, .5, .2], [-.1, .04, .7], 1.3);
  b.add(null, gBox(.24, .17, .02, .012), MT.gloss(), 'screen', { p: [.84, 1.34, .5], ex: [.16, 0, .1], a: 1 }); b.add(null, gBox(.21, .14, .004, .004), mat('#8fd3ff', { glow: .6 }), 'screen', { p: [.84, 1.34, .512], ex: [.16, 0, .1], shadow: false }); b.add(null, gRod([.68, 1.3, .48], [.78, 1.32, .49], .014), MT.steel(), 'screen', { ex: [.16, 0, .1] }); return b.ground();
};
/* an arm in a washable sleeve fills trays that ride past on a belt */
T3.foodarm = () => {
  const b = new Bot(), st = mat('#aab3ba', { rough: .32, metal: .7 }), w = TC.white(); for (const x of [-.98, .04]) for (const z of [-.46, .02]) b.add(null, gBox(.045, z < 0 ? 1.62 : .66, .045, .006), st, 'frame', { p: [x, z < 0 ? .81 : .33, z] }); for (const [y, z] of [[.66, -.46], [.66, .02], [1.62, -.46]]) b.add(null, gBox(1.06, .045, .045, .006), st, 'frame', { p: [-.47, y, z] }); b.add(null, gBox(1.02, .02, .46, .004), st, 'frame', { p: [-.47, .67, -.22] }); for (const x of [-.98, .04]) b.add(null, gBox(.045, .045, .5, .006), st, 'frame', { p: [x, 1.62, -.22] });
  b.add(null, gBox(.4, .34, .3, .02), w, 'compute', { p: [-.6, .36, -.2], ex: [-.3, 0, -.2], a: 1 }); b.add(null, gBox(.24, .17, .02, .012), MT.gloss(), 'screen', { p: [-.86, 1.3, -.42], ex: [-.16, .06, .1], a: 1 }); b.add(null, gBox(.21, .14, .004, .004), mat('#8fd3ff', { glow: .6 }), 'screen', { p: [-.86, 1.3, -.408], ex: [-.16, .06, .1], shadow: false });
  /* the pan with food */
  const F = b.grp(null, [-.68, .79, -.18]); b.add(F, gBox(.46, .03, .34, .008), st, 'feed', { p: [0, -.08, 0], ex: [-.3, -.02, 0] }); for (const [p, q] of [[[0, 0, .17], [.46, .18, .012]], [[0, 0, -.17], [.46, .18, .012]], [[.23, 0, 0], [.012, .18, .34]], [[-.23, 0, 0], [.012, .18, .34]]]) b.add(F, gBox(...q, .005), st, 'feed', { p, ex: [-.3, -.02, 0], a: p[2] > 0 }); b.add(F, gBox(.43, .1, .31, .03), mat('#e79a3a', { rough: .85 }), 'feed', { p: [0, .02, 0], ex: [-.3, -.02, 0] });
  const t = armOn(b, null, { k: .78, thin: .9, c: w, p: [-.2, .68, -.22], q: [.12, 1.5, 1.5], yaw: 1.05 }); b.add(t, gBox(.1, .08, .1, .014), MT.dark(), 'gripper', { p: [0, .05, 0], ex: [0, .16, 0], a: 1 }); b.add(t, gLathe([[0, .24], [.09, .22], [.13, .13], [.12, .13], [.085, .2], [0, .22]]), st, 'gripper', { ex: [0, .26, 0] }); b.add(t, gSph(.1, 1, .5, 1), mat('#e79a3a', { rough: .85 }), 'prop', { p: [0, .16, 0], ex: [0, .26, 0] }); camBar(b, null, [.04, 1.58, .03], [1.1, 0, 0], [.1, .14, .24]);
  /* the belt */
  b.add(null, gBox(1.5, .07, .4, .02), mat('#33393f', { rough: .8 }), 'prop', { p: [.62, .84, .16] }); for (const x of [.02, 1.22]) for (const z of [0, .32]) b.add(null, gBox(.045, .8, .045, .006), st, 'frame', { p: [x, .4, z] }); const T = b.grp(null, [0, 0, 0]); for (let i = 0; i < 4; i++) { const x = .1 + i * .36; b.add(T, gBox(.27, .045, .3, .02), mat('#1f2429', { rough: .5 }), 'cargo', { p: [x, .9, .16], ex: [0, .16, .3], a: i === 2 }); b.add(T, gBox(.11, .03, .24, .012), mat('#f0dfb2', { rough: .8 }), 'cargo', { p: [x - .06, .925, .16], ex: [0, .16, .3], shadow: false }); if (i > 0) b.add(T, gBox(.1, .03, .24, .012), mat(i % 2 ? '#e79a3a' : '#4d9a45', { rough: .85 }), 'cargo', { p: [x + .065, .925, .16], ex: [0, .16, .3], shadow: false }); } b.ticks.push((t, on) => { if (on) T.position.x = (t * .12) % .36 - .1; }); return b.ground();
};
/* two flat robots carry a finished car by its wheels */
T3.carrier = () => {
  const b = new Bot(), k = mat('#23272d', { rough: .45, metal: .25 }), y = TC.yellow(), g = mat('#c4ccd3', { rough: .35, op: .5 }); for (const s of [-1, 1]) {
    const G = b.grp(null, [s * .74, 0, 0]); b.add(G, gBox(.62, .1, .96, .03), k, 'shell', { p: [0, .11, 0], ex: [s * .3, .24, 0], cover: 1, a: s > 0 }); b.add(G, gBox(.58, .03, .92, .01), MT.steel(), 'frame', { p: [0, .05, 0], ex: [s * .3, 0, 0] }); b.add(G, gBox(.03, .05, .9, .006), TC.led(), 'shell', { p: [s * .305, .11, 0], ex: [s * .3, .24, 0], shadow: false }); cells(b, G, [.2, .05, .26], [s * .14, .09, 0], [s * .3, .08, 0]); brainBox(b, G, [-s * .12, .09, .1], [s * .3, .1, 0], .9); lidarOn(b, G, [s * .24, .16, .4], .7, [s * .3, .3, .1]);
    for (const z of [-.36, .36]) { for (const x of [-.2, .2]) b.add(G, gPuck(.05, .05, 'x', .01), MT.rubber(), 'drive', { p: [x, .05, z], ex: [s * .3, -.02, z * .5], a: s > 0 && z > 0 && x > 0 }); for (const x of [-.17, .17]) b.add(G, gCyl(.035, .035, .26, 'z', 20), y, 'linear', { p: [x, .16, z * 1.72], ex: [s * .3, .1, z * .4], a: s > 0 && x > 0 && z > 0 }); }
  }
  const C = b.grp(null, [0, .06, 0], [0, PI / 2, 0]), up = [0, .62, 0]; b.add(C, gProfile([[-1.32, .24], [-1.35, .58], [-1, .74], [-.62, .8], [-.26, 1.1], [.58, 1.12], [.98, .84], [1.3, .74], [1.34, .3], [1.04, .22]], 1.02, .1), g, 'cargo', { ex: up, a: 1 }); b.add(C, gProfile([[-.5, .8], [-.22, 1.04], [.54, 1.05], [.84, .84]], 1.04, .05), TC.glass(), 'cargo', { ex: up }); for (const z of [-.8, .8]) for (const x of [-.47, .47]) { b.add(C, gPuck(.23, .17, 'x', .03), MT.rubber(), 'cargo', { p: [x, .3, z], ex: up }); b.add(C, gPuck(.13, .18, 'x', .012), MT.metal(), 'cargo', { p: [x, .3, z], ex: up }); } return b.ground();
};
/* a cart with wafer boxes and one arm for the aisles of a clean room */
T3.foupbot = () => {
  const b = new Bot(), w = TC.white(), k = MT.dark(); b.add(null, gBox(1.12, .3, .64, .05), w, 'shell', { p: [0, .25, 0], ex: [0, 0, .5], cover: 1, a: 1 }); wheels(b, .1, .3, [-.2, .2], .05, .3); cells(b, null, [.34, .14, .28], [-.3, .22, 0], [0, 0, -.6]); brainBox(b, null, [.24, .3, 0], [0, .06, .8], 1.1); lidarOn(b, null, [.5, .4, .27], .8, [.2, .1, .2]);
  const y = .42; for (const x of [-.52, -.02]) b.add(null, gBox(.03, .98, .56, .006), w, 'frame', { p: [x, y + .47, -.02] }); for (const h of [0, .48, .96]) b.add(null, gBox(.53, .03, .56, .006), w, 'frame', { p: [-.27, y + h, -.02] }); for (const h of [.02, .5]) foup(b, null, [-.27, y + h, 0], 'cargo', [-.1, .02, .46], 1.1);
  const t = armOn(b, null, { k: .66, thin: .9, c: w, p: [.3, .4, -.02], q: [.15, 1.55, 1.42], yaw: .95 }); b.add(t, gBox(.2, .05, .07, .012), k, 'gripper', { p: [0, .04, 0], ex: [0, .14, 0], a: 1 }); for (const x of [-.09, .09]) b.add(t, gBox(.02, .12, .05, .006), MT.steel(), 'gripper', { p: [x, .11, 0], ex: [0, .18, 0] }); camBar(b, t, [0, .02, .08], [-.5, 0, 0], [0, .1, .14]); return b.ground();
};

/* two arms over a small table fold what lies in front of them */
T3.folder = () => {
  const b = new Bot(), w = TC.white(), c = mat('#e9e4da', { rough: .7 }), dk = MT.dark(); b.add(null, gBox(.78, .05, .6, .02), w, 'frame', { p: [0, .03, -.06] }); b.add(null, gLoft([[.05, .3, .26, 0, 3], [.3, .26, .22, 0, 3], [.74, .24, .2, 0, 3]]), c, 'shell', { p: [0, 0, -.14], ex: [0, 0, -.34], a: 1 }); brainBox(b, null, [0, .4, -.12], [0, .02, .36], 1.2);
  b.add(null, gBox(1.06, .04, .56, .018), TC.wood(), 'frame', { p: [0, .76, .22] }); b.add(null, gLoft([[.8, .2, .18, 0, 3], [.92, .3, .22, 0, 3], [1.14, .36, .24, 0, 3], [1.24, .28, .2, 0, 3], [1.28, .12, .12, 0, 2.6]]), w, 'shell', { p: [0, 0, -.18], ex: [0, .14, -.2], cover: 1 }); b.add(null, gCyl(.04, .045, .1, 'y', 24), MT.joint(), 'rotary', { p: [0, 1.31, -.18], ex: [0, .2, -.1] });
  b.add(null, gLoft([[1.34, .2, .15, 0, 2.8], [1.38, .27, .18, 0, 2.8], [1.48, .27, .18, 0, 2.8], [1.52, .18, .13, 0, 2.6]]), c, 'shell', { p: [0, 0, -.17], ex: [0, .32, -.1] }); for (const x of [-.06, .06]) b.add(null, gPuck(.026, .014, 'z', .004), MT.lens(), 'eyes', { p: [x, 1.43, -.078], ex: [0, .32, .08], a: x > 0 ? 1 : 0 });
  for (const s of [-1, 1]) { const g = b.grp(null, [s * .15, 1.12, -.16], [0, 0, -s * 1.9]); fingers2(b, armOn(b, g, { k: .44, thin: .85, c: w, q: [.7, 1.25, .5], yaw: 0 })); }
  /* the shirt being folded and the pile that is ready */
  const F = b.grp(null, [-.06, .79, .24]), sh = mat('#3b6fc4', { rough: .95 }); b.add(F, gBox(.3, .014, .3, .006), sh, 'cargo', { ex: [0, .02, .26], a: 1 }); const L = b.grp(F, [-.15, .012, 0]); b.add(L, gBox(.17, .012, .22, .005).translate(-.085, 0, 0), sh, 'cargo', { ex: [0, .02, .26] }); b.ticks.push((t, on) => { if (on) L.rotation.z = -Math.max(0, Math.min(1, Math.sin(t * .9) * 1.4 + .2)) * 2.9; });
  ['#e06b3c', '#e8e1d2', '#4d9a45', '#8d94b8'].forEach((q, i) => b.add(null, gBox(.25, .036, .25, .014), mat(q, { rough: .95 }), 'prop', { p: [.36, .8 + i * .037, .26], r: [0, (i % 2) * .08, 0] })); return b.ground();
};
/* a floor lamp on wheels with an arm folded into its pole */
T3.lampbot = () => {
  const b = new Bot(), w = mat('#efe9dd', { rough: .6 }), br = mat('#b99a6b', { rough: .35, metal: .5 }); b.add(null, gLoft([[.03, .4, .4, 0, 2.2], [.08, .44, .44, 0, 2.2], [.17, .42, .42, 0, 2.2], [.2, .3, .3, 0, 2.1]]), w, 'shell', { ex: [0, 0, .46], cover: 1, a: 1 }); cells(b, null, [.18, .08, .16], [0, .11, -.06], [-.42, 0, 0]); brainBox(b, null, [0, .13, .09], [.4, .02, 0], .9); wheels(b, .05, .13, [0], .03, .3); lidarOn(b, null, [0, .2, .13], .5, [0, .06, .4]);
  b.add(null, gCyl(.026, .03, 1.36, 'y', 28), br, 'linear', { p: [0, .86, 0], a: 1 }); b.add(null, gLathe([[.1, 0], [.21, -.27], [.205, -.27], [.095, 0]]), mat('#fbf3df', { rough: .8, glow: .28 }), 'shell', { p: [0, 1.76, 0], ex: [0, .22, 0] }); b.add(null, gSph(.055), mat('#fff3c4', { glow: 1.4 }), 'prop', { p: [0, 1.6, 0], shadow: false });
  const C = b.grp(null, [0, .92, 0]); b.add(C, gCyl(.055, .055, .13, 'y', 28), w, 'linear', { ex: [0, .04, 0] }); b.add(C, gPuck(.018, .02, 'z', .004), MT.lens(), 'eyes', { p: [0, .02, .06], ex: [0, .04, .2], a: 1 }); const t = armOn(b, C, { k: .44, thin: .7, c: w, p: [.03, -.06, .06], q: [.5, 1.2, .95], yaw: .75 }); fingers2(b, t); b.add(t, gBox(.26, .2, .02, .008), mat('#3b6fc4', { rough: .95 }), 'prop', { p: [0, .26, 0] }); b.ticks.push((q, on) => { if (on) C.position.y = .92 + Math.sin(q * .7) * .09; }); return b.ground();
};

/* a stir-fry machine: a wok with a turning spatula, and a box that pumps oil, water and sauces by weight */
T3.wokbot = () => {
  const b = new Bot(), w = mat('#e4e7ea', { rough: .3 }), dk = mat('#2a2f33', { rough: .4 }), st = MT.steel(); b.add(null, gBox(1.02, .4, .66, .012), mat('#d5dcd8', { rough: .6 }), 'prop', { p: [0, .22, 0] }); for (const x of [-.245, .245]) { b.add(null, gBox(.47, .33, .012, .004), mat('#e6ebe8', { rough: .6 }), 'prop', { p: [x, .22, .333] }); b.add(null, gBox(.14, .012, .016, .004), st, 'prop', { p: [x, .345, .345] }); } b.add(null, gBox(1.12, .045, .74, .012), TC.wood(), 'prop', { p: [0, .445, 0] });
  const K = b.grp(null, [0, .468, 0]); K.scale.setScalar(1.24); const P = (g, m, k, o) => b.add(K, g, m, k, o);
  /* the base weighs and heats, the wok sits on it */
  P(gBox(.42, .12, .42, .04), w, 'shell', { p: [.14, .07, 0], ex: [0, -.01, 0] }); P(gBox(.2, .05, .012, .008), MT.gloss(), 'screen', { p: [.14, .075, .212], ex: [0, .02, .2], a: 1 }); P(gBox(.18, .036, .004, .004), mat('#9fe3c8', { glow: .55 }), 'screen', { p: [.14, .075, .219], ex: [0, .02, .2], shadow: false }); for (const x of [0, .28]) P(gPuck(.022, .02, 'y', .005), MT.metal(), 'touch', { p: [x, .006, .15], ex: [0, 0, .24], a: x > 0 }); P(gTor(.13, .006, 'y'), mat('#ff7a45', { glow: 1 }), 'heat', { p: [.14, .136, 0], ex: [0, .05, 0], shadow: false });
  P(gLathe([[0, 0], [.09, .004], [.16, .05], [.195, .13], [.205, .132], [.17, .042], [.095, -.008], [0, -.012]]), dk, 'heat', { p: [.14, .15, 0], ex: [0, .16, 0], a: 1 }); P(gRod([.335, .27, .02], [.45, .3, .05], .014, .017), dk, 'heat', { ex: [0, .16, 0] }); P(gPuck(.12, .03, 'y', .012), mat('#d98b2f', { rough: .8 }), 'prop', { p: [.14, .175, 0], ex: [0, .16, 0], shadow: false });
  [['#c8412f', .05, .04], ['#4d9a45', -.07, .03], ['#f0dfb2', .03, -.07], ['#4d9a45', .08, -.03], ['#c8412f', -.04, -.07], ['#e79a3a', -.02, .08], ['#f0dfb2', -.08, -.03]].forEach(([c, x, z], i) => P(gBox(.036, .024, .028, .007), mat(c, { rough: .75 }), 'prop', { p: [.14 + x, .2, z], r: [0, i, 0], ex: [0, .16, 0], shadow: false }));
  const D = b.grp(K, [.14, .16, 0]); b.add(D, gCyl(.02, .03, .12, 'y', 22), MT.joint(), 'rotary', { p: [0, .05, 0], ex: [0, .34, 0], a: 1 }); for (const q of [-1, 1]) b.add(D, gBox(.1, .055, .012, .005), st, 'tool', { p: [q * .075, .045, 0], r: [q * .35, 0, q * .38], ex: [q * .06, .34, 0], a: q > 0 }); b.ticks.push((t, on) => { if (on) D.rotation.y = t * 1.4; });
  /* the box with eight liquids, each has its own pump */
  P(gBox(.2, .36, .4, .03), w, 'shell', { p: [-.26, .19, 0], ex: [-.16, .02, 0], cover: 1, a: 1 }); ['#d9a23a', '#dfeaf2', '#54342a', '#7a4a2c'].forEach((c, i) => { for (const x of [-.045, .045]) { P(gBox(.07, .13, .08, .014), mat(x > 0 ? c : ['#f3f0e6', '#c98d4a', '#a4562c', '#e8d9a0'][i], { rough: .2, op: .85 }), 'feed', { p: [-.26 + x, .42, -.14 + i * .093], ex: [-.16, .26, 0], a: i === 3 && x > 0 }); P(gCyl(.013, .013, .02, 'y', 14), dk, 'feed', { p: [-.26 + x, .492, -.14 + i * .093], ex: [-.16, .26, 0] }); } });
  P(gTube([[-.2, .37, 0], [-.12, .43, 0], [-.02, .42, 0], [.03, .37, 0], [.04, .33, 0]], .012, 30), st, 'feed', { ex: [-.05, .2, 0] }); brainBox(b, K, [-.26, .16, .02], [-.16, 0, .36], .8); return b.ground();
};
/* a yard robot on tracks with a snow blower in front */
T3.yardbot = () => {
  const b = new Bot(), G = b.grp(null, [0, 0, 0], [0, -.62, 0]), P = (g, m, k, o) => b.add(G, g, m, k, o), dk = mat('#2b3036', { rough: .45, metal: .2 }), or = mat('#f0a02c', { rough: .4 }), st = MT.steel(), sn = mat('#f7fbff', { rough: .95 });
  for (const s of [-1, 1]) { P(gProfile([[-.5, .02], [-.57, .15], [-.44, .27], [.36, .27], [.5, .15], [.43, .02]], .15, .05), MT.rubber(), 'drive', { p: [s * .32, 0, 0], ex: [s * .3, 0, 0], a: s > 0 }); for (const z of [-.36, -.07, .22]) P(gPuck(.075, .17, 'x', .012), MT.metal(), 'drive', { p: [s * .32, .13, z], ex: [s * .34, 0, 0] }); for (let i = 0; i < 9; i++) P(gBox(.155, .014, .03, .004), MT.rubber(), 'drive', { p: [s * .32, .275, -.42 + i * .095], ex: [s * .3, 0, 0], shadow: false }); }
  P(gBox(.46, .16, .86, .03), dk, 'frame', { p: [0, .2, -.02] }); P(gLoft([[.28, .5, .86, 0, 5], [.42, .52, .9, 0, 5], [.54, .46, .78, 0, 4.5], [.58, .34, .6, 0, 4]]), dk, 'shell', { p: [0, 0, -.06], ex: [0, .42, 0], cover: 1, a: 1 }); P(gBox(.5, .03, .5, .01), or, 'shell', { p: [0, .47, -.08], ex: [0, .42, 0] }); cells(b, G, [.3, .12, .34], [0, .34, -.2], [0, .06, -.62]); brainBox(b, G, [0, .34, .14], [0, .2, .02], 1.2);
  for (const x of [-.12, .12]) P(gPuck(.03, .024, 'z', .005), MT.lens(), 'eyes', { p: [x, .47, .4], ex: [0, .44, .1], a: x > 0 }); P(gCyl(.012, .012, .2, 'y', 14), st, 'radio', { p: [-.16, .66, -.32], ex: [0, .56, -.06] }); P(gPuck(.055, .03, 'y', .008), TC.white(), 'radio', { p: [-.16, .77, -.32], ex: [0, .56, -.06], a: 1 });
  /* the snow blower: a housing, a screw that draws snow in and a chute that throws it out */
  const F = [0, .02, .34]; P(gBox(.82, .36, .03, .008), or, 'tool', { p: [0, .22, .5], ex: F, a: 0 }); P(gBox(.82, .03, .26, .008), or, 'tool', { p: [0, .4, .62], ex: F }); for (const s of [-1, 1]) P(gBox(.025, .38, .3, .008), or, 'tool', { p: [s * .41, .21, .63], ex: F }); P(gCyl(.02, .02, .78, 'x', 16), st, 'tool', { p: [0, .2, .65], ex: [0, .02, .6] });
  const A = b.grp(G, [0, .2, .65]), h = []; for (let i = 0; i <= 90; i++) { const u = i / 90, q = u * PI * 8 * (u < .5 ? 1 : -1); h.push([-.37 + u * .74, Math.cos(q) * .115, Math.sin(q) * .115]); } b.add(A, gTube(h, .016, 220), MT.metal(), 'tool', { ex: [0, .02, .6], a: 1 }); b.ticks.push((t, on) => { if (on) A.rotation.x = t * 3; });
  const C = b.grp(G, [.02, .42, .58]); b.add(C, gCyl(.08, .095, .3, 'y', 26), dk, 'tool', { p: [0, .13, 0], ex: [0, .24, .3] }); b.add(C, gPuck(.1, .04, 'y', .01), MT.joint(), 'rotary', { p: [0, .01, 0], ex: [0, .12, .3], a: 1 }); b.add(C, gBox(.15, .03, .2, .01), dk, 'tool', { p: [0, .32, .05], r: [.5, 0, 0], ex: [0, .3, .3] });
  [[.02, .86, .72, .03], [.05, .96, .86, .026], [-.04, 1, 1, .034], [.08, .99, 1.12, .024], [0, .92, 1.24, .03], [-.06, .82, 1.34, .022]].forEach(([x, y, z, r]) => P(gSph(r), sn, 'prop', { p: [x, y, z], shadow: false })); P(gLoft([[0, 1.1, .5, 0, 3], [.08, 1.02, .42, 0, 3], [.15, .8, .26, 0, 2.6]]), sn, 'prop', { p: [0, 0, .98] }); return b.ground();
};
/* a clean cabinet that takes chips off one wafer and sets them on another */
T3.bonder = () => {
  const b = new Bot(), w = TC.white(), g = mat('#c9d0d5', { rough: .5 }), sl = MT.steel(); b.add(null, gBox(1.36, .66, .86, .03), g, 'frame', { p: [0, .39, 0] }); b.add(null, gBox(1.42, .09, .92, .024), w, 'shell', { p: [0, .76, 0], ex: [0, -.04, 0] }); for (const x of [-.65, .65]) b.add(null, gBox(.08, .7, .86, .02), w, 'shell', { p: [x, 1.15, 0], ex: [x * .5, 0, 0], a: x > 0 }); b.add(null, gBox(1.36, .7, .05, .012), w, 'shell', { p: [0, 1.15, -.41], ex: [0, 0, -.3] }); b.add(null, gBox(1.42, .16, .92, .024), w, 'shell', { p: [0, 1.57, 0], ex: [0, .34, 0], cover: 1 }); b.add(null, gBox(1.2, .66, .014, .004), mat('#bfe0f2', { rough: .06, op: .16 }), 'prop', { p: [0, 1.14, .45], shadow: false }); b.add(null, gBox(1.2, .014, .02, .003), TC.led(), 'prop', { p: [0, 1.475, .4], shadow: false });
  /* the base wafer with chips already on it */
  const W = b.grp(null, [.24, .83, .1]); b.add(W, gPuck(.27, .04, 'y', .008), sl, 'linear', { ex: [.1, .02, .34], a: 1 }); b.add(W, gPuck(.235, .01, 'y', .002), mat('#8fa6e6', { rough: .12, metal: .6 }), 'cargo', { p: [0, .026, 0], ex: [.1, .1, .34], a: 1 }); for (let i = 0; i < 26; i++) { const x = -.18 + (i % 6) * .072, z = -.17 + Math.floor(i / 6) * .072; if (x * x + z * z < .043) b.add(W, gBox(.054, .01, .054, .002), i % 4 ? MT.chip() : MT.gold(), 'cargo', { p: [x, .036, z], ex: [.1, .1, .34], shadow: false }); }
  /* the sawn wafer on its film */
  const F = b.grp(null, [-.36, .82, .1]); b.add(F, gRing(.25, .2, .02), sl, 'feed', { r: [-PI / 2, 0, 0], ex: [-.16, .02, .34], a: 1 }); b.add(F, gPuck(.2, .008, 'y', .002), mat('#7fc3e8', { rough: .3, op: .8 }), 'feed', { p: [0, .006, 0], ex: [-.16, .02, .34] }); for (let i = 0; i < 25; i++) { const x = -.12 + (i % 5) * .06, z = -.12 + Math.floor(i / 5) * .06; if (x * x + z * z < .028 && i !== 7 && i !== 13) b.add(F, gBox(.05, .008, .05, .002), MT.chip(), 'feed', { p: [x, .014, z], ex: [-.16, .02, .34], shadow: false }); }
  b.add(null, gBox(1.2, .1, .1, .014), sl, 'linear', { p: [0, 1.36, -.06], ex: [0, .2, -.02] }); const X = b.grp(null, [0, 1.12, .06]); b.add(X, gBox(.17, .24, .14, .024), MT.joint(), 'rotary', { p: [0, .1, 0], ex: [0, .26, .12], a: 1 }); b.add(X, gCyl(.03, .024, .1, 'y', 20), MT.metal(), 'gripper', { p: [0, -.07, 0], ex: [0, .14, .14] }); b.add(X, gBox(.05, .012, .05, .002), MT.gold(), 'gripper', { p: [0, -.127, 0], ex: [0, .1, .14], a: 1 }); for (const s of [-1, 1]) b.add(X, gCyl(.022, .026, .13, 'y', 20), MT.lens(), 'eyes', { p: [s * .13, 0, .02], ex: [s * .06, .2, .18], a: s > 0 });
  b.ticks.push((t, on) => { if (on) { const q = t * .7 % 2, k = q < 1 ? q : 2 - q, e = k * k * (3 - 2 * k); X.position.x = -.34 + e * .56; X.position.y = 1.12 - Math.max(0, .5 - Math.abs(q % 1 - .5) * 1.5) * -.1 - .1; } });
  foup(b, null, [.95, .78, .08], 'prop', [0, 0, 0], .95); b.add(null, gBox(.36, .06, .4, .012), g, 'prop', { p: [.95, .75, .08] }); b.add(null, gBox(.24, .72, .34, .02), g, 'prop', { p: [.95, .38, .08] }); brainBox(b, null, [-.4, .9, -.26], [-.34, .16, 0], 1.1);
  b.add(null, gBox(.26, .19, .02, .012), MT.gloss(), 'screen', { p: [-.84, 1.3, .4], ex: [-.16, .06, .1], a: 1 }); b.add(null, gBox(.23, .16, .004, .004), mat('#8fd3ff', { glow: .6 }), 'screen', { p: [-.84, 1.3, .412], ex: [-.16, .06, .1], shadow: false }); return b.ground();
};
/* two arms at a server rack, one holds a cable plug */
T3.cabler = () => {
  const b = new Bot(), w = TC.white(), dk = MT.dark(), G = b.grp(null, [.42, 0, 0], [0, -PI / 2 + .12, 0]), P = (g, m, k, o) => b.add(G, g, m, k, o); P(gLoft([[.05, .56, .5, 0, 3.4], [.09, .62, .56, 0, 3.6], [.26, .6, .54, 0, 3.6], [.3, .46, .42, 0, 3.4]]), w, 'shell', { ex: [0, 0, -.44], cover: 1, a: 1 }); cells(b, G, [.3, .1, .22], [0, .16, .04], [0, -.02, .5]); wheels({ add: (x, ...q) => b.add(G, ...q), grp: (x, ...q) => b.grp(G, ...q) }, .085, .22, [0], .05, .3);
  P(gBox(.17, .8, .14, .03), dk, 'linear', { p: [0, .68, -.04], ex: [0, .02, -.16], a: 1 }); P(gLoft([[1.02, .22, .17, 0, 3], [1.1, .32, .21, 0, 3], [1.3, .34, .22, 0, 3], [1.38, .24, .17, 0, 3]]), w, 'shell', { p: [0, 0, -.03], ex: [0, .16, -.16] }); brainBox(b, G, [0, 1.2, -.12], [0, .1, -.5], 1); P(gCyl(.035, .04, .1, 'y', 22), MT.joint(), 'rotary', { p: [0, 1.42, -.03], ex: [0, .22, 0] }); P(gBox(.22, .1, .1, .03), dk, 'eyes', { p: [0, 1.51, 0], ex: [0, .32, .06] }); for (const x of [-.06, .06]) P(gPuck(.026, .02, 'z', .005), MT.lens(), 'eyes', { p: [x, 1.51, .052], ex: [0, .32, .14], a: x > 0 });
  for (const s of [-1, 1]) { const g = b.grp(G, [s * .16, 1.24, -.02], [0, 0, -s * 1.8]); fingers2(b, armOn(b, g, { k: .47, thin: .85, c: w, q: s > 0 ? [.62, 1.12, .3] : [.75, 1.3, .5], yaw: 0 })); }
  /* the rack: bundles of network cables hang at its front */
  const R = rack(b, -.72, 0, 'prop', -1, .56, 1.8, PI / 2 - .06), cb = [mat('#2f7fd6', { rough: .6 }), mat('#f0b13c', { rough: .6 }), mat('#36b37e', { rough: .6 })]; for (let r = 0; r < 4; r++) { const y = .72 + r * .27; b.add(R, gBox(.48, .05, .03, .006), dk, 'cargo', { p: [0, y, .31], ex: [0, 0, .14], a: r === 3 }); for (let i = 0; i < 9; i++) b.add(R, gTube([[-.2 + i * .05, y, .325], [-.2 + i * .05, y - .03, .38], [-.2 + i * .034, y - .1, .385], [-.255, y - .14 - i * .004, .35], [-.265, y - .3, .33]], .0075, 26), cb[(i + r) % 3], 'cargo', { ex: [0, 0, .14], shadow: false }); }
  return b.ground();
};
/* a line that looks at the bones with X-rays and cuts along them */
T3.meatline = () => {
  const b = new Bot(), w = TC.white(), st = mat('#aab3ba', { rough: .3, metal: .7 }), dk = MT.dark(), me = mat('#c9605a', { rough: .7 }), fa = mat('#f1ddd0', { rough: .8 }); b.add(null, gBox(2.5, .07, .42, .02), mat('#e8edf0', { rough: .7 }), 'prop', { p: [.1, .8, .14] }); for (const x of [-1, -.2, .6, 1.26]) for (const z of [0, .28]) b.add(null, gBox(.045, .78, .045, .006), st, 'frame', { p: [x, .39, z] });
  /* the X-ray cabin */
  b.add(null, gBox(.62, .5, .74, .03), w, 'shell', { p: [-.86, 1.46, .1], ex: [0, .32, 0], cover: 1, a: 1 }); for (const z of [-.24, .44]) b.add(null, gBox(.62, .5, .06, .014), w, 'shell', { p: [-.86, 1, z], ex: [0, 0, z > 0 ? .3 : -.3] }); b.add(null, gBox(.63, .05, .75, .01), mat('#f0b13c', { rough: .5 }), 'shell', { p: [-.86, 1.24, .1], ex: [0, .32, 0] }); b.add(null, gCyl(.07, .1, .12, 'y', 28), dk, 'eyes', { p: [-.86, 1.2, .14], ex: [0, .14, 0], a: 1 }); b.add(null, gBox(.34, .03, .34, .006), dk, 'eyes', { p: [-.86, .74, .14], ex: [0, -.14, 0] });
  /* two round knives over the belt */
  for (const x of [-.34, .34]) b.add(null, gBox(.05, .7, .05, .008), st, 'frame', { p: [x, 1.19, -.12] }); b.add(null, gBox(.76, .07, .07, .01), st, 'linear', { p: [0, 1.52, -.12], ex: [0, .22, -.06], a: 1 }); for (const x of [-.12, .12]) { const K = b.grp(null, [x, 1.1, .1]); b.add(null, gBox(.05, .4, .05, .008), st, 'linear', { p: [x, 1.33, -.05], ex: [0, .2, -.02] }); b.add(null, gPuck(.045, .1, 'x', .01), MT.joint(), 'rotary', { p: [x, 1.14, -.02], ex: [0, .12, -.04], a: x > 0 }); b.add(K, gPuck(.17, .008, 'x', .003), MT.metal(), 'tool', { p: [0, .02, .06], ex: [x * .6, .06, .16], a: x > 0 }); for (let i = 0; i < 12; i++) b.add(K, gBox(.007, .02, .02, .002), st, 'tool', { p: [0, .02 + Math.sin(i * PI / 6) * .165, .06 + Math.cos(i * PI / 6) * .165], r: [i * PI / 6, 0, 0], ex: [x * .6, .06, .16], shadow: false }); b.ticks.push((t, on) => { if (on) K.rotation.x = 0; }); }
  /* the arm moves the piece on */
  const t = armOn(b, null, { k: .72, thin: .95, c: w, p: [.86, .78, -.34], q: [.5, 1.35, 1.25], yaw: -.35 }); fingers2(b, t); b.add(null, gBox(.4, .06, .34, .01), st, 'frame', { p: [.86, .76, -.36] }); for (const x of [.7, 1.02]) b.add(null, gBox(.05, .74, .05, .008), st, 'frame', { p: [x, .37, -.46] }); camBar(b, null, [.44, 1.56, .02], [1.1, 0, 0], [.06, .2, .14]); brainBox(b, null, [-.86, 1.42, -.1], [-.42, .06, .1], 1.1);
  const T = b.grp(null, [0, 0, 0]); for (let i = 0; i < 4; i++) { const x = -.82 + i * .56; b.add(T, gLoft([[0, .24, .2, 0, 2.6], [.06, .3, .24, 0, 2.6], [.13, .26, .2, 0, 2.4], [.17, .12, .1, 0, 2.2]]), me, 'cargo', { p: [x, .835, .14], ex: [0, .02, .34], a: i === 1 }); b.add(T, gLoft([[0, .27, .21, 0, 2.6], [.03, .27, .21, 0, 2.6]]), fa, 'cargo', { p: [x, .9, .14], ex: [0, .02, .34], shadow: false }); } b.ticks.push((q, on) => { if (on) T.position.x = (q * .1) % .56 - .28; }); return b.ground();
};
/* an arm that finds the surface with a camera and sands it */
T3.sandarm = () => {
  const b = new Bot(), t = armOn(b, null, { k: 1, c: TC.white(), cable: 1, q: [.32, 1.3, 1.3], p: [-.44, 0, -.06], yaw: 1.42 }); b.add(t, gCyl(.045, .05, .1, 'y', 28), MT.joint(), 'touch', { p: [0, .05, 0], ex: [0, .1, 0] }); b.add(t, gBox(.1, .1, .1, .02), MT.dark(), 'tool', { p: [0, .13, 0], ex: [0, .2, 0], a: 1 }); const D = b.grp(t, [0, .2, 0]); b.add(D, gPuck(.09, .03, 'y', .008), mat('#4a525b', { rough: .7 }), 'tool', { ex: [0, .26, 0] }); b.add(D, gPuck(.088, .012, 'y', .003), mat('#c79a62', { rough: 1 }), 'tool', { p: [0, .02, 0], ex: [0, .32, 0] }); b.ticks.push((q, on) => { if (on) D.rotation.y = q * 9; });
  camBar(b, t, [0, .08, .09], [-.6, 0, 0], [0, .12, .16]); const G = b.grp(null, [.62, .5, 0], [0, .1, 0]); b.add(G, gProfile([[-.5, 0], [-.48, .1], [-.2, .2], [.22, .2], [.5, .08], [.5, -.03], [.2, .08], [-.2, .08]], .78, .04), mat('#aeb9c4', { rough: .3, metal: .65 }), 'cargo', { ex: [0, -.06, .1], a: 1 }); for (const x of [-.28, .28]) for (const z of [-.34, .34]) b.add(null, gBox(.05, .52, .05, .008), MT.steel(), 'frame', { p: [.62 + x, .26, z] }); b.add(null, gBox(.66, .04, .78, .008), MT.steel(), 'frame', { p: [.62, .5, 0] });
  cabinet(b, [-1.06, 0, -.42]); return b.ground();
};
/* a small body with a tall pole: it drives along machines and photographs the meters */
T3.mastbot = () => {
  const b = new Bot(), w = TC.white(); b.add(null, gLoft([[.05, .4, .4, 0, 2.3], [.09, .45, .45, 0, 2.3], [.34, .43, .43, 0, 2.3], [.4, .34, .34, 0, 2.2]]), w, 'shell', { ex: [0, 0, .5], cover: 1, a: 1 }); cells(b, null, [.2, .12, .18], [0, .17, -.06], [-.46, 0, 0]); brainBox(b, null, [0, .3, .06], [.42, .02, 0], 1); wheels(b, .08, .15, [0], .04, .32); lidarOn(b, null, [0, .4, .1], .9, [0, .08, .4]);
  b.add(null, gCyl(.032, .034, .66, 'y', 26), MT.steel(), 'linear', { p: [0, .72, -.06], a: 1 }); const M = b.grp(null, [0, 0, -.06]); b.add(M, gCyl(.022, .022, .8, 'y', 24), MT.metal(), 'linear', { p: [0, 1.32, 0], ex: [0, .12, 0] }); const H = b.grp(M, [0, 1.76, 0], [.16, 0, 0]); b.add(H, gPuck(.03, .1, 'x', .008), MT.joint(), 'rotary', { ex: [0, .16, 0], a: 1 }); b.add(H, gBox(.17, .11, .11, .024), w, 'eyes', { p: [0, .05, .04], ex: [0, .26, .06], a: 1 }); b.add(H, gPuck(.034, .03, 'z', .006), MT.lens(), 'eyes', { p: [0, .05, .1], ex: [0, .26, .18] }); b.ticks.push((t, on) => { if (on) { M.position.y = -.2 + Math.sin(t * .6) * .16; H.rotation.x = .16 + Math.sin(t * .9) * .14; } });
  b.add(null, gBox(.012, .13, .05, .004), MT.dark(), 'radio', { p: [.12, .47, -.1], ex: [.1, .3, -.1], a: 1 }); return b.ground();
};

/* ---------- scenery for the types of factories, drawn the same way as the places in makeSet ---------- */
const HALLS = {
  auto(put, { lo, mid, hi }) {   /* a car body on its way down the line */
    const ry = [0, PI / 2, 0]; put(gProfile([[-1.62, .42], [-1.66, .8], [-1.2, .98], [-.72, 1.04], [-.3, 1.4], [.72, 1.42], [1.2, 1.08], [1.62, .98], [1.66, .46], [1.3, .4]], .95, .12), mid, [0, .1, -1.6], ry);
    put(gProfile([[-.58, 1.06], [-.24, 1.33], [.2, 1.34], [.2, 1.04]], .97, .05), lo, [0, .1, -1.6], ry); put(gProfile([[.28, 1.04], [.28, 1.34], [.66, 1.34], [1, 1.08]], .97, .05), lo, [0, .1, -1.6], ry); for (const x of [-1.02, 1.02]) { put(gPuck(.3, .98, 'z', .03), lo, [x, .52, -1.6]); put(gPuck(.17, 1, 'z', .02), hi, [x, .52, -1.6]); }
    put(gBox(3.9, .12, 1.1, .02), hi, [0, .12, -1.6]); for (let i = 0; i < 9; i++) put(gCyl(.05, .05, 1.06, 'z', 16), lo, [-1.76 + i * .44, .2, -1.6]);
  },
  chips(put, { lo, mid, hi }) {   /* a clean room: tools in a row, a rail under the ceiling */
    for (const [x, w] of [[-1.2, .86], [-.2, .9], [.82, .86]]) { put(gBox(w, 1.36, .7, .03), x < -.5 ? mid : hi, [x, .72, -1.55]); put(gBox(w * .62, .34, .02, .02), lo, [x, 1.05, -1.19]); put(gBox(w * .5, .1, .24, .02), lo, [x, .56, -1.12]); put(gBox(w * .34, .22, .2, .03), mid, [x, .73, -1.12]); }
    for (const z of [-1.36, -1.22]) put(gBox(3.9, .05, .04, .01), lo, [0, 1.94, z]); for (const x of [-1.8, 1.8]) put(gBox(.05, 1.94, .05, .01), mid, [x, .97, -1.6]); put(gBox(.36, .12, .26, .03), mid, [.34, 1.84, -1.29]); put(gBox(.28, .22, .24, .03), hi, [.34, 1.64, -1.29]);
  },
  servers(put, { lo, mid, hi }) {   /* a row of racks, a cable tray above */
    for (let i = 0; i < 7; i++) { const x = -1.56 + i * .52; put(gBox(.49, 1.3, .6, .014), i % 2 ? mid : hi, [x, .66, -1.75]); for (let j = 0; j < 8; j++) put(gBox(.4, .095, .02, .006), j % 4 === 2 ? hi : lo, [x, .17 + j * .14, -1.44]); }
    put(gBox(3.7, .045, .26, .01), lo, [0, 1.46, -1.72]); for (let i = 0; i < 7; i++) put(gCyl(.015, .015, .14), lo, [-1.56 + i * .52, 1.38, -1.72]);
  },
  metal(put, { lo, mid, hi }) {   /* a machine tool, steel on the rack */
    put(gBox(1.7, 1.24, .8, .05), mid, [-.75, .66, -1.6]); put(gBox(.8, .56, .02, .03), lo, [-.95, .84, -1.19]); put(gBox(.3, .5, .1, .02), hi, [-.12, .9, -1.17]); put(gBox(.2, .16, .02, .01), lo, [-.12, 1, -1.11]); put(gBox(1.76, .1, .86, .03), hi, [-.75, 1.32, -1.6]);
    for (const x of [.62, 1.7]) { put(gBox(.06, 1.3, .06, .01), lo, [x, .65, -1.75]); for (const y of [.36, .74, 1.12]) put(gBox(.06, .05, .56, .01), lo, [x, y, -1.5]); } for (const y of [.36, .74, 1.12]) for (let i = 0; i < 4; i++) put(y > 1 ? gCyl(.05, .05, 1.5, 'x', 20) : gBox(1.5, .09, .1, .008), i % 2 ? hi : mid, [1.16, y + .08, -1.7 + i * .125]);
  },
  food(put, { lo, mid, hi }) {   /* trays on a belt, a tank behind */
    put(gBox(3.5, .08, .56, .03), lo, [.1, .7, -1.25]); for (let i = 0; i < 8; i++) { put(gBox(.3, .06, .4, .02), i % 2 ? hi : mid, [-1.4 + i * .42, .78, -1.25]); put(gSph(.09, 1.2, .5, 1.2), hi, [-1.4 + i * .42, .83, -1.25]); } for (const x of [-1.4, .1, 1.6]) put(gBox(.07, .68, .46, .01), mid, [x, .34, -1.25]);
    put(gCyl(.36, .36, .8, 'y', 48), mid, [-1.2, .92, -2.05]); put(gCyl(.36, .08, .24, 'y', 48), mid, [-1.2, .4, -2.05]); put(gSph(.36, 1, .4, 1), hi, [-1.2, 1.32, -2.05]); put(gBox(.86, .4, .5, .06), hi, [.95, 1.14, -1.6]);
  },
};
/* ---------- Components shown on their own. 1 unit is about 10 cm ---------- */
const PART_3D = {
  harmonic() {
    const b = new Bot(), T = 60;
    const ax = b.grp(null, [0, .62, 0], [0, .0, 0]);
    b.add(ax, gGear(.42, T, .022, .16, .56, true), MT.steel(), 'circ', { ex: [0, 0, .0], a: 1 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.add(ax, gPuck(.022, .17, 'z', .004), MT.dark(), 'circ', { p: [Math.cos(a) * .505, Math.sin(a) * .505, 0] }); }
    /* flexspline: thin cup that really changes shape as the generator turns */
    const E = b.grp(ax), F = b.grp(E);
    b.add(F, gGear(.385, T - 2, .02, .16, .37), mat('#d59b3a', { rough: .32, metal: .7 }), 'flex', { ex: [0, 0, .55], a: 1 });
    b.add(F, gLathe([[.37, 0], [.385, 0], [.385, .34], [.34, .4], [.16, .41], [.16, .385], [.33, .375], [.37, .33], [.37, 0]]).rotateX(-PI / 2), mat('#d59b3a', { rough: .32, metal: .7 }), 'flex', { p: [0, 0, -.06], ex: [0, 0, .55] });
    const W = b.grp(ax);
    const ell = gCyl(.3, .3, .1, 'z', 64); ell.scale(1.05, .95, 1);
    b.add(W, ell, mat('#4169b8', { rough: .35, metal: .4 }), 'wave', { ex: [0, 0, 1.15], a: 1 });
    b.add(W, gCyl(.09, .09, .16, 'z'), MT.metal(), 'wave', { p: [0, 0, .04], ex: [0, 0, 1.15] });
    b.add(W, gBox(.03, .05, .17, .004), MT.dark(), 'wave', { p: [0, .085, .045], ex: [0, 0, 1.15] });
    for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; b.add(W, gSph(.03), MT.metal(), 'ball', { p: [Math.cos(a) * .346, Math.sin(a) * .318, 0], ex: [0, 0, .88], a: i === 2 }); }
    b.ticks.push((t, on) => { const th = t * 1.1; W.rotation.z = th; E.rotation.z = th; E.scale.set(1.03, .97, 1); F.rotation.z = -th - th * 2 / T; });
    return b;
  },
  actuator() {
    const b = new Bot(), ax = b.grp(null, [0, .62, 0]);
    b.add(ax, gLathe([[.46, -.3], [.5, -.27], [.5, .22], [.46, .22], [.46, -.26], [.1, -.26], [.1, -.3], [.46, -.3]]).rotateX(PI / 2), mat('#dfe3e6', { rough: .35, metal: .3 }), 'housing', { ex: [0, 0, -.7], cover: 1, a: 1 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.add(ax, gBox(.05, .012, .4, .004), mat('#dfe3e6', { rough: .35, metal: .3 }), 'housing', { p: [Math.cos(a) * .505, Math.sin(a) * .505, 0], r: [0, 0, a + PI / 2], ex: [0, 0, -.7] }); }
    b.add(ax, gRing(.45, .39, .16), MT.steel(), 'stator', { p: [0, 0, -.1], ex: [0, 0, -.12], a: 1 });
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, q = b.grp(ax, [Math.cos(a) * .365, Math.sin(a) * .365, -.1], [0, 0, a]); b.add(q, gBox(.07, .075, .2, .02), MT.copper(), 'stator', { ex: [0, 0, -.12] }); }
    const R = b.grp(ax);
    b.add(R, gRing(.3, .24, .16), MT.steel(), 'rotor', { p: [0, 0, -.1], ex: [0, 0, .28], a: 1 });
    for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, q = b.grp(R, [Math.cos(a) * .308, Math.sin(a) * .308, -.1], [0, 0, a]); b.add(q, gBox(.018, .075, .16, .004), mat(i % 2 ? '#c6463a' : '#3a5fc6', { rough: .4, metal: .3 }), 'rotor', { ex: [0, 0, .28] }); }
    b.add(ax, gRing(.36, .13, .022), MT.pcb(), 'driver', { p: [0, 0, -.23], ex: [0, 0, -.32], a: 1 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.add(ax, gBox(.06, .06, .02, .004), MT.chip(), 'driver', { p: [Math.cos(a) * .26, Math.sin(a) * .26, -.21], r: [0, 0, a], ex: [0, 0, -.32] }); }
    b.add(ax, gRing(.115, .07, .03), MT.gold(), 'encoder', { p: [0, 0, -.2], ex: [0, 0, -.16], a: 1 });
    b.add(ax, gGear(.215, 40, .014, .1, .1), mat('#d59b3a', { rough: .32, metal: .7 }), 'gear', { p: [0, 0, .06], ex: [0, 0, .62], a: 1 });
    b.add(ax, gGear(.232, 42, .012, .1, .4, true), MT.steel(), 'gear', { p: [0, 0, .08], ex: [0, 0, .62] });
    const O = b.grp(ax);
    b.add(O, gPuck(.43, .07, 'z', .012), MT.metal(), 'flange', { p: [0, 0, .24], ex: [0, 0, .95], a: 1 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.add(O, gPuck(.022, .012, 'z', .003), MT.dark(), 'flange', { p: [Math.cos(a) * .33, Math.sin(a) * .33, .278], ex: [0, 0, .95] }); }
    b.ticks.push((t) => { R.rotation.z = t * 2.2; O.rotation.z = t * .12; });
    return b;
  },
  screw() {
    const b = new Bot(), ax = b.grp(null, [0, .55, 0], [0, 0, PI / 2]);
    const thread = (r, L, n, d) => { const p = [[0, -L / 2]]; for (let i = 0; i < n; i++) { const y = -L / 2 + L * i / n; p.push([r, y], [r + d, y + L / n * .5]); } p.push([r, L / 2], [0, L / 2]); return gLathe(p, 40); };
    b.add(ax, gCyl(.24, .24, .62, 'y', 48, true), mat('#dfe3e6', { rough: .35, metal: .3 }), 'motor', { p: [0, -.62, 0], ex: [.0, -.35, 0], cover: 0, a: 1 });
    b.add(ax, gPuck(.24, .06), mat('#24272c', { rough: .4, metal: .4 }), 'motor', { p: [0, -.95, 0], r: [0, 0, PI / 2], ex: [0, -.35, 0] });
    b.add(ax, gRing(.225, .15, .4).rotateX(PI / 2), MT.copper(), 'motor', { p: [0, -.62, 0], ex: [0, -.35, 0] });
    const S = b.grp(ax);
    b.add(S, thread(.075, 1.5, 62, .012), MT.metal(), 'screw', { p: [0, .05, 0], a: 1 });
    const N = b.grp(ax), Rl = [];
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, q = b.grp(N, [Math.cos(a) * .118, 0, Math.sin(a) * .118]); b.add(q, thread(.026, .34, 26, .006), MT.gold(), 'rollers', { p: [0, .1, 0], ex: [Math.cos(a) * .16, .1, Math.sin(a) * .16], a: i === 6 }); Rl.push(q); }
    b.add(N, gLathe([[.155, -.18], [.2, -.18], [.2, .18], [.155, .18], [.155, -.18]]), mat('#4169b8', { rough: .35, metal: .5 }), 'nut', { p: [0, .1, 0], ex: [0, .62, 0], a: 1 });
    b.add(N, gLathe([[.125, .18], [.2, .18], [.13, .3], [.13, .95], [.1, .95], [.1, .25], [.125, .18]]), MT.steel(), 'rod', { p: [0, .1, 0], ex: [0, .85, 0], a: 1 });
    b.add(N, gTor(.075, .032, 'z'), MT.dark(), 'rod', { p: [0, 1.12, 0], ex: [0, .85, 0] });
    b.ticks.push((t) => { const k = Math.sin(t * .8); S.rotation.y = k * 9; N.position.y = k * .12; Rl.forEach(q => q.rotation.y = -k * 22); });
    b.g.scale.setScalar(.95);
    return b;
  },
  camera() {
    const b = new Bot(), g = b.grp(null, [0, .5, 0]);
    b.add(g, gBox(1.5, .32, .16, .1), mat('#c9ced3', { rough: .3, metal: .7 }), 'body', { p: [0, 0, -.05], ex: [0, 0, -.45], cover: 0, a: 1 });
    b.add(g, gBox(1.42, .25, .03, .06), MT.gloss(), 'body', { p: [0, 0, .04], ex: [0, 0, .75], cover: 1 });
    b.add(g, gBox(1.34, .2, .03, .01), MT.pcb(), 'board', { p: [0, 0, -.03], ex: [0, 0, -.1], a: 1 });
    b.add(g, gBox(.2, .14, .03, .008), MT.chip(), 'board', { p: [.28, 0, -.005], ex: [0, 0, -.1] });
    const eye = (x, r, part, c, a) => { b.add(g, gPuck(r, .09, 'z', .01), MT.joint(), part, { p: [x, 0, .03], ex: [0, 0, .3], a }); b.add(g, gSph(r * .72, 1, 1, .5), mat(c, { rough: .04, clear: 1 }), part, { p: [x, 0, .075], ex: [0, 0, .3] }); };
    eye(-.56, .085, 'ir', '#1a0f33', 0); eye(.56, .085, 'ir', '#1a0f33', 1);
    eye(-.22, .06, 'proj', '#5a1212', 1); eye(.02, .075, 'rgb', '#0b2a4d', 1);
    /* what it measures: rays meeting on an object */
    const rays = b.grp(g);
    for (const x of [-.56, .56]) b.add(rays, gRod([x, 0, .12], [-.05, -.02, 1.35], .004), mat('#e0562f', { glow: .8 }), 'rays', { shadow: false, a: x > 0 });
    b.add(rays, gSph(.13), mat('#f0b429', { rough: .5 }), 'rays', { p: [-.05, -.02, 1.45] });
    return b;
  },
  lidar() {
    const b = new Bot(), g = b.grp(null, [0, .1, 0]);
    b.add(g, gLathe([[0, 0], [.4, 0], [.42, .02], [.42, .2], [.38, .22], [0, .22]]), mat('#c9ced3', { rough: .3, metal: .6 }), 'base', { ex: [0, -.05, 0], a: 1 });
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; b.add(g, gBox(.012, .14, .03, .003), MT.steel(), 'base', { p: [Math.cos(a) * .42, .11, Math.sin(a) * .42], r: [0, -a + PI / 2, 0], ex: [0, -.05, 0] }); }
    b.add(g, gRing(.3, .16, .06).rotateX(PI / 2), MT.copper(), 'motor', { p: [0, .26, 0], ex: [0, .12, 0], a: 1 });
    const R = b.grp(g);
    b.add(R, gBox(.36, .4, .3, .03), MT.dark(), 'emit', { p: [0, .52, 0], ex: [0, .3, 0] });
    b.add(R, gBox(.12, .32, .02, .01), mat('#8a1c12', { rough: .1, clear: 1 }), 'emit', { p: [-.08, .52, .155], ex: [0, .3, .0], a: 1 });
    b.add(R, gBox(.12, .32, .02, .01), mat('#123a66', { rough: .1, clear: 1 }), 'recv', { p: [.08, .52, .155], ex: [0, .3, .0], a: 1 });
    for (let i = 0; i < 9; i++) { const y = (i - 4) * .1; b.add(R, gRod([-.08, .52 + (i - 4) * .025, .17], [-.08, .52 + y * 1.05, .95], .004), mat('#e0341f', { glow: 1 }), 'beam', { ex: [0, .3, 0], shadow: false, a: i === 8 }); }
    b.add(g, gCyl(.4, .4, .52, 'y', 56, true), mat('#241318', { rough: .08, clear: 1, op: .38 }), 'dome', { p: [0, .5, 0], ex: [0, .95, 0], cover: 1, a: 1, shadow: false });
    b.add(g, gPuck(.42, .06, 'y', .015), mat('#c9ced3', { rough: .3, metal: .6 }), 'dome', { p: [0, .79, 0], ex: [0, .95, 0] });
    b.ticks.push(t => { R.rotation.y = t * 1.6; });
    return b;
  },
  imu() {
    const b = new Bot(), g = b.grp(null, [0, .42, 0], [.0, 0, 0]);
    b.add(g, gBox(1, .05, .8, .03), MT.pcb(), 'board', { ex: [0, -.1, 0], a: 1 });
    for (const x of [-.43, .43]) for (const z of [-.33, .33]) b.add(g, gPuck(.035, .056, 'y', .003), MT.gold(), 'board', { p: [x, 0, z], ex: [0, -.1, 0] });
    b.add(g, gBox(.34, .1, .34, .012), MT.chip(), 'mems', { p: [-.05, .08, 0], ex: [0, .55, 0], cover: 1, a: 1 });
    /* the tiny proof mass on springs inside */
    b.add(g, gBox(.14, .03, .14, .006), MT.gold(), 'mass', { p: [-.05, .06, 0], ex: [0, .18, 0], a: 1 });
    for (const s of [-1, 1]) { b.add(g, gBox(.09, .012, .012, .002), MT.metal(), 'mass', { p: [-.05 + s * .11, .06, .04], ex: [0, .18, 0] }); b.add(g, gBox(.09, .012, .012, .002), MT.metal(), 'mass', { p: [-.05 + s * .11, .06, -.04], ex: [0, .18, 0] }); }
    b.add(g, gBox(.16, .05, .12, .008), MT.chip(), 'mcu', { p: [.3, .05, .12], ex: [0, .1, 0], a: 1 });
    b.add(g, gBox(.2, .09, .1, .01), mat('#e8e4da', { rough: .6 }), 'board', { p: [.26, .06, -.28], ex: [0, -.1, 0] });
    const arrow = (to, c, key) => { b.add(g, gRod([-.05, .12, 0], to.map((v, i) => v * .85 + [-.05, .12, 0][i] * .15), .012), mat(c, { rough: .5 }), key, { ex: [0, .55, 0], a: 1 }); const h = new THREE.ConeGeometry(.04, .12, 20); const d = new THREE.Vector3(to[0] + .05, to[1] - .12, to[2]).normalize(); h.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); b.add(g, h, mat(c, { rough: .5 }), key, { p: to, ex: [0, .55, 0] }); };
    arrow([.75, .12, 0], '#d23b2f', 'axes'); arrow([-.05, .85, 0], '#2f9a55', 'axes'); arrow([-.05, .12, .75], '#2f55c8', 'axes');
    b.ticks.push(t => { g.rotation.z = Math.sin(t * .9) * .16; g.rotation.x = Math.cos(t * .7) * .12; });
    return b;
  },
  compute() {
    const b = new Bot(), g = b.grp(null, [0, .3, 0]);
    b.add(g, gBox(1.5, .05, 1.15, .03), mat('#15523a', { rough: .6 }), 'carrier', { ex: [0, -.12, 0], a: 1 });
    for (const [x, z, w, d, h] of [[-.62, .45, .18, .22, .16], [-.38, .45, .18, .22, .16], [-.12, .47, .16, .18, .1], [.12, .47, .16, .18, .1], [.6, .42, .22, .28, .12], [.62, -.4, .12, .26, .1]]) b.add(g, gBox(w, h, d, .01), mat('#b9bec4', { rough: .3, metal: .7 }), 'carrier', { p: [x, h / 2 + .02, z], ex: [0, -.12, 0] });
    b.add(g, gBox(.95, .035, .75, .012), mat('#1c2f28', { rough: .55 }), 'som', { p: [0, .1, -.1], ex: [0, .22, 0], a: 1 });
    b.add(g, gBox(.34, .05, .34, .01), mat('#2a2d33', { rough: .15, metal: .6 }), 'soc', { p: [0, .14, -.1], ex: [0, .42, 0], a: 1 });
    for (const [x, z] of [[-.34, -.26], [-.34, .06], [.34, -.26], [.34, .06]]) b.add(g, gBox(.18, .04, .24, .006), MT.chip(), 'mem', { p: [x, .135, z], ex: [0, .3, 0], a: x > 0 && z > 0 });
    b.add(g, gBox(1, .06, .8, .015), MT.steel(), 'cool', { p: [0, .2, -.1], ex: [0, .85, 0], cover: 1, a: 1 });
    for (let i = 0; i < 17; i++) b.add(g, gBox(.018, .24, .78, .004), MT.metal(), 'cool', { p: [-.46 + i * .0575, .34, -.1], ex: [0, .85, 0], cover: 1 });
    return b;
  },
  battery() {
    const b = new Bot(), g = b.grp(null, [0, .1, 0]);
    b.add(g, gBox(1.35, .05, .85, .03), MT.dark(), 'case', { p: [0, .02, 0], ex: [0, -.05, 0] });
    b.add(g, gLoft([[0, 1.35, .85, 0, 7], [.62, 1.35, .85, 0, 7]], { caps: false, sub: 2, seg: 80 }), mat('#4b5563', { rough: .5 }), 'case', { p: [0, .03, 0], ex: [0, 0, -1.25], cover: 1, a: 1 });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) {
      const p = [-.52 + i * .173 + (j % 2) * .0, .32, -.27 + j * .18];
      b.add(g, gCyl(.078, .078, .5, 'y', 24), mat(['#2f9a8a', '#3a7fc0'][(i) % 2], { rough: .45 }), 'cells', { p, a: i === 6 && j === 3 });
      b.add(g, gCyl(.03, .03, .03, 'y', 16), MT.metal(), 'cells', { p: [p[0], .58, p[2]] });
    }
    for (let i = 0; i < 3; i++) b.add(g, gBox(.3, .012, .7, .003), MT.copper(), 'bus', { p: [-.43 + i * .43, .605, 0], ex: [0, .3, 0], a: i === 0 });
    b.add(g, gBox(1.1, .025, .3, .008), MT.pcb(), 'bms', { p: [0, .65, .2], ex: [0, .6, 0], a: 1 });
    for (let i = 0; i < 6; i++) b.add(g, gBox(.08, .03, .1, .004), MT.chip(), 'bms', { p: [-.4 + i * .16, .675, .2], ex: [0, .6, 0] });
    b.add(g, gBox(.26, .12, .12, .02), mat('#e8762c', { rough: .5 }), 'plug', { p: [.48, .69, -.2], ex: [0, .6, 0], a: 1 });
    return b;
  },
  hand() {
    const b = new Bot(), g = b.grp(null, [0, .05, 0]), sk = mat('#e4e6e8', { rough: .4 }), tip = mat('#3b6fd4', { rough: .75 });
    b.add(g, gLathe([[0, 0], [.17, 0], [.19, .03], [.19, .2], [.16, .26], [0, .26]]), MT.dark(), 'wrist', { ex: [0, -.15, 0], a: 1 });
    b.add(g, gLoft([[.24, .3, .17, 0, 2.8], [.32, .44, .2, 0, 3], [.6, .52, .21, 0, 3.2], [.76, .5, .17, 0, 3]], { a0: 0, a1: PI }), sk, 'palm', { ex: [0, 0, .4], cover: 1, a: 1 });
    b.add(g, gLoft([[.24, .3, .17, 0, 2.8], [.32, .44, .2, 0, 3], [.6, .52, .21, 0, 3.2], [.76, .5, .17, 0, 3]], { a0: PI, a1: 2 * PI }), sk, 'palm', { ex: [0, 0, -.35], cover: 1 });
    for (let i = 0; i < 5; i++) { const x = -.16 + i * .08; b.add(g, gCyl(.032, .032, .26, 'y', 20), MT.metal(), 'motors', { p: [x, .46, 0], a: i === 0 }); b.add(g, gCyl(.034, .034, .05, 'y', 20), MT.copper(), 'motors', { p: [x, .34, 0] }); }
    const fingers = [], F = (x, y, z, L, rz, ry, k) => {
      const j0 = b.grp(g, [x, y, z], [0, ry, rz]); const seg = [];
      let par = j0;
      [L, L * .72, L * .55].forEach((l, i) => {
        b.add(par, gPuck(.042 - i * .004, .085, 'x', .008), MT.dark(), 'joints', { a: k === 3 && i === 1 });
        b.add(par, gLoft([[.02, .06, .062, 0, 2.6], [l * .3, .075, .075, 0, 2.8], [l * .8, .07, .068, 0, 2.8], [l - .01, .055, .055, 0, 2.4]], { seg: 24, sub: 3 }), i === 2 ? sk : sk, 'links', { a: k === 1 && i === 0 });
        b.add(par, gRod([0, .03, -.045], [0, l - .02, -.045], .006), mat('#d23b2f', { rough: .5 }), 'tendon', { ex: [0, 0, -.12], a: k === 0 && i === 0 });
        if (i === 2) b.add(par, gSph(.036, 1, 1.25, 1), tip, 'touch', { p: [0, l, .006], ex: [0, .1, .05], a: k === 2 });
        const n = b.grp(par, [0, l, 0]); seg.push(n); par = n;
      });
      fingers.push([j0, seg, k]);
    };
    F(-.19, .78, 0, .24, .1, 0, 0); F(-.065, .8, 0, .27, .03, 0, 1); F(.06, .79, 0, .25, -.04, 0, 2); F(.185, .76, 0, .21, -.12, 0, 3);
    F(-.24, .42, .06, .2, .95, .5, 4);
    b.ticks.push(t => fingers.forEach(([j, s, k]) => { const c = .22 + .2 * Math.sin(t * 1.1 - k * .45); j.rotation.x = c * (k === 4 ? .8 : 1.1); s[0].rotation.x = c * 1.5; s[1].rotation.x = c * 1.1; }));
    return b;
  },
  gripper() {
    const b = new Bot(), g = b.grp(null, [0, 1.42, 0], [PI, 0, 0]), blk = mat('#2a2d32', { rough: .45, metal: .3 });
    b.add(g, gPuck(.2, .08, 'y', .015), MT.metal(), 'mount', { p: [0, .0, 0], ex: [0, -.2, 0], a: 1 });
    b.add(g, gLoft([[.04, .36, .36, 0, 2.5], [.2, .42, .38, 0, 2.8], [.45, .5, .32, 0, 3], [.55, .46, .26, 0, 3]], { a0: 0, a1: PI }), blk, 'body', { ex: [0, 0, .5], cover: 1, a: 1 });
    b.add(g, gLoft([[.04, .36, .36, 0, 2.5], [.2, .42, .38, 0, 2.8], [.45, .5, .32, 0, 3], [.55, .46, .26, 0, 3]], { a0: PI, a1: 2 * PI }), blk, 'body', { ex: [0, 0, -.45], cover: 1 });
    b.add(g, gCyl(.1, .1, .24), MT.copper(), 'drive', { p: [0, .2, 0], a: 1 });
    b.add(g, gCyl(.03, .03, .2), MT.gold(), 'drive', { p: [0, .42, 0] });
    b.add(g, gBox(.2, .16, .012, .004), MT.pcb(), 'ctrl', { p: [0, .24, .13], ex: [0, 0, .16], a: 1 });
    const sides = [];
    for (const s of [-1, 1]) {
      const A = b.grp(g, [s * .17, .5, 0]), B = b.grp(g, [s * .1, .54, 0]);
      b.add(A, gRod([0, 0, 0], [0, .36, 0], .032), MT.steel(), 'links', { a: s > 0 }); b.add(A, gPuck(.045, .12, 'z'), MT.dark(), 'links');
      b.add(B, gRod([0, 0, 0], [0, .36, 0], .02), MT.steel(), 'links');
      const T = b.grp(g);
      b.add(T, gBox(.07, .32, .16, .014), blk, 'finger', { p: [0, .14, 0], a: s > 0 });
      b.add(T, gBox(.025, .24, .15, .006), mat('#4a4e55', { rough: .95 }), 'pad', { p: [-s * .05, .17, 0], ex: [-s * .02, .12, 0], a: s < 0 });
      sides.push([A, B, T, s]);
    }
    b.add(g, gBox(.2, .2, .2, .02), mat('#f0b429', { rough: .6 }), 'prop', { p: [0, 1.05, 0] });
    b.ticks.push(t => { const k = .5 + .5 * Math.sin(t * 1.1); for (const [A, B, T, s] of sides) { const a = -s * (.1 + .42 * k); A.rotation.z = a; B.rotation.z = a; T.position.set(s * .17 + Math.sin(-a) * .36, .5 + Math.cos(a) * .36, 0); } });
    return b;
  },
  encoder() {
    const b = new Bot(), g = b.grp(null, [0, .32, 0]), R = b.grp(g, [0, 0, 0]);
    b.add(g, gBox(1.15, .05, 1.15, .06), MT.pcb(), 'board', { ex: [0, -.12, 0], a: 1 });
    for (const x of [-.47, .47]) for (const z of [-.47, .47]) b.add(g, gPuck(.05, .056, 'y', .004), MT.gold(), 'board', { p: [x, 0, z], ex: [0, -.12, 0] });
    b.add(g, gBox(.3, .07, .3, .012), MT.chip(), 'chip', { p: [0, .06, 0], ex: [0, .05, 0], a: 1 });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.add(g, gBox(.07, .012, .024, .002), MT.metal(), 'chip', { p: [s * .185, .035, -.11 + i * .055], ex: [0, .05, 0] });
    for (const [x, z] of [[-.34, .2], [-.34, .06], [.36, -.2]]) b.add(g, gBox(.07, .045, .045, .004), mat('#c8a877', { rough: .6 }), 'board', { p: [x, .045, z], ex: [0, -.12, 0] });
    b.add(g, gBox(.2, .1, .13, .01), mat('#e8e4da', { rough: .6 }), 'board', { p: [.33, .07, .33], ex: [0, -.12, 0] });
    /* the magnet: two poles, turning with the shaft */
    [['#c8402f', 0], ['#2f62b8', Math.PI]].forEach(([c, a], i) => b.add(R, new THREE.CylinderGeometry(.27, .27, .13, 48, 1, false, a, Math.PI), mat(c, { rough: .35 }), 'magnet', { p: [0, .24, 0], ex: [0, .2, 0], a: i }));
    b.add(R, gPuck(.33, .1, 'y', .015), MT.steel(), 'shaft', { p: [0, .35, 0], ex: [0, .4, 0] });
    b.add(R, gCyl(.17, .17, .62, 'y', 48), MT.metal(), 'shaft', { p: [0, .69, 0], ex: [0, .4, 0], a: 1 });
    b.add(R, gBox(.06, .3, .03, .004), MT.dark(), 'shaft', { p: [0, .84, .165], ex: [0, .4, 0] });
    b.add(g, gCyl(.56, .56, .5, 'y', 64, true), mat('#8fa39c', { rough: .25, clear: 1, op: .3 }), 'house', { p: [0, .28, 0], ex: [0, 0, -1], cover: 1, a: 1, shadow: false });
    b.add(g, gLathe([[.2, .53], [.56, .53], [.56, .57], [.2, .57], [.2, .53]], 64), mat('#8fa39c', { rough: .3, clear: 1, op: .45 }), 'house', { ex: [0, 0, -1], cover: 1, shadow: false });
    b.ticks.push(t => { R.rotation.y = Math.sin(t * .8) * 1.5; });
    return b;
  },
  tactile() {
    const b = new Bot(), g = b.grp(null, [0, .3, 0]);
    b.add(g, gLoft([[0, 1, 1, 0, 4], [.1, 1, 1, 0, 4], [.22, .86, .86, 0, 3.2], [.3, .5, .5, 0, 2.6]]), mat('#5d8fd9', { rough: .85, op: .82 }), 'gel', { p: [0, .16, 0], ex: [0, .75, 0], a: 1 });
    b.add(g, gBox(.98, .02, .98, .008), mat('#d8dce0', { rough: .5 }), 'grid', { p: [0, .13, 0], ex: [0, .36, 0], a: 1 });
    const dots = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) dots.push([b.add(g, gBox(.09, .014, .09, .004), mat('#2a8f6b', { rough: .5 }), 'grid', { p: [-.39 + i * .13, .146, -.39 + j * .13], ex: [0, .36, 0], shadow: false }), i, j]);
    b.add(g, gBox(1, .045, 1, .02), MT.pcb(), 'adc', { p: [0, .06, 0], ex: [0, .06, 0], a: 1 });
    b.add(g, gBox(.2, .05, .2, .008), MT.chip(), 'adc', { p: [0, .02, 0], ex: [0, .02, 0] });
    b.add(g, gBox(1.06, .08, 1.06, .03), MT.steel(), 'mount', { p: [0, -.04, 0], ex: [0, -.14, 0], a: 1 });
    const lo = new THREE.Color('#1f7d8c'), hi = new THREE.Color('#ff5a2a');
    b.ticks.push(t => { const x = 3 + 2.2 * Math.sin(t * .8), z = 3 + 2.2 * Math.cos(t * .62); for (const [m, i, j] of dots) { const k = Math.exp(-((i - x) ** 2 + (j - z) ** 2) / 2.6); if (!m.userData.hot) m.material.color.copy(lo).lerp(hi, k); } });
    return b;
  },
  vacuum() {
    const b = new Bot(), g = b.grp(null, [0, 1.2, 0]);
    b.add(g, gPuck(.18, .08, 'y', .012), MT.metal(), 'mount', { p: [0, .16, 0], ex: [0, .5, 0], a: 1 });
    b.add(g, gBox(1.3, .2, .8, .05), mat('#e4e6e8', { rough: .4 }), 'manifold', { ex: [0, .25, 0], a: 1 });
    b.add(g, gBox(.34, .16, .24, .03), MT.dark(), 'pump', { p: [.42, .17, 0], ex: [0, .5, 0], a: 1 });
    b.add(g, gTube([[-.4, .1, 0], [-.42, .3, 0], [-.3, .42, .02], [-.2, .5, .02]], .035), mat('#4a4e55', { rough: .7 }), 'pump', { ex: [0, .5, 0] });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const x = -.5 + i * .25, z = -.26 + j * .26;
      b.add(g, gCyl(.03, .03, .1), MT.metal(), 'valve', { p: [x, -.14, z], a: i === 4 && j === 2 });
      b.add(g, gLathe([[.03, 0], [.05, -.01], [.045, -.035], [.062, -.05], [.052, -.075], [.095, -.13], [.09, -.13], [.045, -.08], [.03, 0]], 28), mat('#d8583a', { rough: .75 }), 'cups', { p: [x, -.18, z], ex: [0, -.2, 0], a: i === 0 && j === 2 });
    }
    b.add(g, gBox(1.15, .6, .75, .012), mat('#c79a62', { rough: .9 }), 'prop', { p: [0, -.64, 0], ex: [0, -.4, 0] });
    b.add(g, gBox(1.155, .605, .1, .01), mat('#e2c08e', { rough: .7 }), 'prop', { p: [0, -.64, 0], ex: [0, -.4, 0] });
    return b;
  },
};
/* ---------- Stage: renderer, camera, selection, take-apart, labels ---------- */
const ACCENT = new THREE.Color('#1f35ff');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* a phone or a tablet: the picture is drawn less often, so the page scrolls and the object turns without a stutter */
const PHONE = matchMedia('(hover: none) and (pointer: coarse)').matches;

function makeEnv(r) {
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const add = (c, i, p, k) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.scale.set(...k); s.add(m); };
  add('#d9dde2', .62, [0, 0, 0], [20, 14, 20]);
  add('#ffffff', 9, [0, 6.6, 0], [9, .2, 9]);
  add('#ffffff', 6, [-9.6, 2, 3], [.2, 6, 7]);
  add('#ffffff', 3.2, [9.6, 1, -2], [.2, 7, 5]);
  add('#ffffff', 3, [0, 2, 9.7], [7, 4, .2]);
  add('#5b6068', .5, [0, -6.8, 0], [20, .2, 20]);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .035).texture;
  p.dispose();
  return t;
}

const inSight = m => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true; };
/* corners of the boxes around every visible mesh of a bot */
function corners(bot, keep) {
  const out = []; bot.g.updateMatrixWorld(true);
  for (const m of bot.meshes) { if (!inSight(m) || (keep && !keep(m))) continue; const g = m.geometry; g.boundingBox || g.computeBoundingBox(); const a = g.boundingBox.min, b = g.boundingBox.max; for (let i = 0; i < 8; i++) out.push(new THREE.Vector3(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z).applyMatrix4(m.matrixWorld)); }
  return out;
}
/* where the camera looks and how far it stands so that all points fill a W x H rectangle; dir goes from the target to the camera, px is half the canvas height over tan(fov / 2) */
function fitPoints(pts, dir, px, W, H) {
  const rt = new THREE.Vector3(dir.z, 0, -dir.x).normalize(), up = new THREE.Vector3().crossVectors(dir, rt), t = new THREE.Vector3(); let d = 6;
  for (const p of pts) t.addScaledVector(p, 1 / pts.length);
  for (let n = 0; n < 14; n++) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const a = t.dot(rt), b = t.dot(up), c = t.dot(dir);
    for (const p of pts) { const s = px / Math.max(.2, d - p.dot(dir) + c), x = (p.dot(rt) - a) * s, y = (p.dot(up) - b) * s; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    t.addScaledVector(rt, (x0 + x1) / 2 * d / px).addScaledVector(up, (y0 + y1) / 2 * d / px); d *= Math.max((x1 - x0) / W, (y1 - y0) / H);
  }
  return { t, d };
}

/* parts that turn around their own axis: a label point that turned with them would run in circles */
const SPINS = new Set(['rotor', 'flange', 'wave', 'ball', 'flex', 'screw']);
/* parts that travel around an axis: the name stays beside the axis, only its line follows the part */
const ORBITS = new Set(['emit', 'recv']);
/* A hall of robots is some two hundred pieces. While it stands whole, a phone draws pieces of one colour on one holder as a single piece.
   The pieces themselves wait on layer 1: the finger still finds them, and they come back when the hall is taken apart. */
function fuseBot(bot, t) {
  const say = m => m.matrix.elements.map(x => x.toFixed(4)).join() + m.visible + m.material.color.getHex() + m.material.opacity, was = bot.meshes.map(say), move = new Set(), by = new Map(), out = [];
  if (!reduced) for (const s of [.31, 1.07, 2.63, 4.4, 7.9, t]) { for (const f of bot.ticks) f(s, true); bot.g.updateMatrixWorld(true); bot.meshes.forEach((m, i) => { if (say(m) !== was[i]) move.add(m); }); }   /* a piece that moves by itself stays a piece */
  for (const m of bot.meshes) {
    const M = m.material, k = [m.parent.uuid, M.type, M.color.getHex(), M.roughness, M.metalness, M.clearcoat || 0, M.emissive.getHex(), M.emissiveIntensity, m.castShadow].join();
    if (!move.has(m) && m.visible && !M.transparent && !m.children.length) by.has(k) ? by.get(k).push(m) : by.set(k, [m]);
  }
  for (const a of by.values()) if (a.length > 1) { const o = new THREE.Mesh(gFuse(a.map(m => [m.geometry, m.matrix])), a[0].material.clone()); o.castShadow = a[0].castShadow; o.receiveShadow = true; a[0].parent.add(o); out.push([o, a]); }
  return out;
}
class Stage {
  constructor(canvas, wrap, onPick) {
    this.canvas = canvas; this.wrap = wrap; this.onPick = onPick;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .8;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;   /* shadows are drawn again only when something has moved */
    r.debug.checkShaderErrors = false;
    this.dpr = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(this.dpr);
    this.scene = new THREE.Scene(); this.scene.environment = makeEnv(r);
    const sun = this.sun = new THREE.DirectionalLight('#fff6ea', 1.35); sun.position.set(2.2, 4.6, 3.2); sun.castShadow = true;
    sun.shadow.mapSize.setScalar(PHONE ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.6, bottom: -2.4, near: .5, far: 12 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; sun.shadow.radius = 5;
    this.scene.add(sun);
    const f = this.floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ color: '#0f3029', opacity: .15 })); f.rotation.x = -PI / 2; f.receiveShadow = true; this.scene.add(f);
    this.cam = new THREE.PerspectiveCamera(28, 1, .05, 60);
    this.ctl = new THREE.OrbitControls(this.cam, canvas);
    Object.assign(this.ctl, { enablePan: false, enableDamping: true, dampingFactor: .08, rotateSpeed: .8, zoomSpeed: .7, minPolarAngle: .15, maxPolarAngle: 1.72, autoRotateSpeed: .9 });
    this.ctl.addEventListener('start', () => this.hand(true)); this.ctl.addEventListener('end', () => this.hand(false)); canvas.addEventListener('pointercancel', () => { this.hand(false); this.woke -= 900; });   /* the browser took the finger to scroll the page */
    this.ctl.addEventListener('change', () => { this.dirty = 6; });
    this.ex = 0; this.exT = 0; this.sel = null; this.hover = null; this.clock = 0; this.dirty = 5; this.view = [0, 0, 0, 0]; this.moved = true; this.woke = 0; this.rolled = -1e9; this.level = 0; this.gaps = []; this.calm = []; this.hush = 0;
    this.ray = new THREE.Raycaster(); this.ray.layers.enable(1);
    let down = null;
    canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) this.onPick(this.at(e)); down = null; });
    canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const k = this.at(e); if (k !== this.hover) { this.hover = k; canvas.style.cursor = k ? 'pointer' : 'grab'; this.onHover && this.onHover(k); } });
    document.addEventListener('touchstart', e => { if (e.touches.length > 1) down = null; }, { capture: true, passive: true });   /* a finger that rests during a pinch is not a tap */
    canvas.addEventListener('pointerleave', () => { this.hover = null; this.onHover && this.onHover(null); });
    this.sizeWatch = new ResizeObserver(() => this.resize()); this.sizeWatch.observe(wrap);
    this.resize();
    let last = performance.now(), tick = last;
    const loop = now => {
      requestAnimationFrame(loop); const gap = now - tick; tick = now; if (document.hidden || !this.on) { last = now; this.drew = null; return; }
      if (PHONE) { this.pace(gap); if (this.hush > 0 && this.idle(now)) { this.hush--; this.drew = false; return; } if (this.idle(now) && (now - this.rolled < 160 || now - last < 30)) { this.drew = false; return; } }
      const dt = Math.min(.05, (now - last) / 1000); last = now; this.drew = this.step(dt);
    };
    requestAnimationFrame(loop);
    if (PHONE) addEventListener('scroll', () => { this.rolled = performance.now(); }, { capture: true, passive: true });
    /* a phone may take the 3D memory away while the page is in the background: the light and the shadows are made again */
    canvas.addEventListener('webglcontextrestored', () => { this.scene.environment = makeEnv(r); this.moved = true; this.dirty = 30; });
    document.addEventListener('visibilitychange', () => { this.dirty = Math.max(this.dirty, 6); });
  }
  wake() { this.woke = performance.now(); }
  /* only the slow turn and the moving parts are left: nobody waits for this picture */
  idle(now) { return !this.fly && !this.held && now - this.woke > 900 && Math.abs(this.ex - this.exT) <= .0005; }
  /* A phone that cannot keep up gets fewer pixels, then an object without shadows on itself.
     A screen that is slow by itself, as in the battery saver, shows the same gaps while nothing is drawn, and then nothing is taken away. */
  pace(gap) {
    if (this.drew === null || gap > 200 || this.level > 1) return; const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1];
    if (!this.drew) { this.calm.push(gap); if (this.calm.length > 24) this.calm.shift(); return; }
    this.gaps.push(gap); if (this.gaps.length < 40) return; const g = mid(this.gaps); if (g < 22) { this.gaps = []; this.sure = false; return; }
    if (this.calm.length < 8) { this.hush ||= 10; this.gaps.shift(); return; }
    this.gaps = []; if (g <= mid(this.calm) * 1.3) { this.sure = false; return; }
    if (!this.sure) { this.sure = true; this.calm = []; this.hush = 10; return; }   /* the screen itself may have slowed down since: measure it again before anything is taken away */
    this.sure = false; this.level++; this.r.setPixelRatio(Math.min(this.dpr, [2, 1.5, 1.2][this.level])); this.matte(); this.wake(); this.dirty = 6;
  }
  matte() { if (this.bot && PHONE) for (const m of [...this.bot.meshes, ...(this.bot.fused || []).map(f => f[0])]) m.receiveShadow = this.level < 2; }
  whole(on) { const b = this.bot; if (!b.fused || b.isWhole === on) return; b.isWhole = on; for (const [o, a] of b.fused) { o.visible = on; for (const m of a) m.layers.set(on ? 1 : 0); } }
  resize() {
    const w = this.wrap.clientWidth, h = this.wrap.clientHeight; if (!w || !h || (w === this.w && h === this.h)) return;
    this.w = w; this.h = h; this.r.setSize(w, h, false); this.frame(false); this.dirty = 6;
  }
  at(e) {
    if (!this.bot) return null;
    const b = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: -(e.clientY - b.top) / b.height * 2 + 1 }, this.cam);
    for (const h of this.ray.intersectObjects(this.bot.meshes, false)) {
      const u = h.object.userData;
      if (h.object.material.opacity < .3 || !this.pickable(u.part)) continue;
      return u.part;
    }
    return null;
  }
  pickable(p) { return p && p !== 'frame' && p !== 'prop' && (!this.keys || this.keys.includes(p)); }
  /* show a Bot; keys = part ids that can be selected */
  show(bot, keys, o = {}) {
    if (this.bot) this.scene.remove(this.bot.g);
    if (this.set) { this.scene.remove(this.set); for (const m of this.set.children) { m.geometry.dispose(); m.material.dispose(); } this.set = null; }
    this.bot = bot; this.keys = keys; this.sel = null; this.scene.add(bot.g);
    if (o.set) { this.set = o.set; this.scene.add(o.set); }
    { const q = this.sun.shadow.camera, w = o.wide ? 5 : 2.4; if (q.right !== w) { q.left = -w; q.right = w; q.top = w + .2; q.bottom = -w; q.updateProjectionMatrix(); } }
    this.sun.position.set(...(o.sun || [2.2, 4.6, 3.2])); this.fit = !o.wide;
    this.floor.visible = !bot.air; this.zoomK = o.zoom || 1; this.group = o.wide; this.far = o.far || 0; this.spinOn = !!o.anim;
    this.ex = 0; this.exT = o.ex || 0; bot.explode(0);
    bot.g.updateMatrixWorld(true);
    const seen = bot.meshes.filter(m => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true; });   /* hidden props must not shift the frame */
    const box = new THREE.Box3(); for (const m of seen) box.expandByObject(m);
    bot.box = box;
    bot.explode(1); bot.g.updateMatrixWorld(true);
    const b2 = new THREE.Box3(); for (const m of seen) b2.expandByObject(m); bot.box2 = b2; bot.explode(0);
    this.pts = o.spread ? this.surface(keys, o.az ?? .55) : null;
    this.az = o.az ?? .55; this.el = o.el; this.touched = false; this.turn = o.still ? 0 : .26; if (this.fit) this.cloud(); this.sway = 0; this.ctl.autoRotate = !reduced && !o.still; this.frame(true); this.paint(true);
    if (PHONE && o.wide) { bot.g.updateMatrixWorld(true); bot.fused ||= fuseBot(bot, this.clock); this.whole(!this.exT); }
    this.matte(); this.moved = true; this.even = false; this.wake(); this.dirty = 6;
  }
  /* an object is framed by what is really seen: its corners, whole and taken apart, over the whole swing of the slow turn */
  cloud() { const b = this.bot, ex = this.ex, one = k => { b.explode(k); return corners(b, m => m.userData.part !== 'beam'); }, get = () => { this.pc = [one(0), one(1)]; b.explode(ex); }; b.ahead ? b.ahead(get) : get(); }
  seen(k) {
    const [a, z] = this.pc, p = k < .001 ? a : a.map((q, i) => q.clone().lerp(z[i], k)); if (!this.turn || this.touched) return p;
    const x = p.map(q => q.x), w = p.map(q => q.z), c = new THREE.Vector3((Math.min(...x) + Math.max(...x)) / 2, 0, (Math.min(...w) + Math.max(...w)) / 2), Y = new THREE.Vector3(0, 1, 0);
    return [-this.turn, 0, this.turn].flatMap(t => p.map(q => q.clone().sub(c).applyAxisAngle(Y, t).add(c)));
  }
  /* width to height of the object as it will be seen, whole or taken apart */
  aspect() {
    if (!this.bot || !this.fit || !this.pc) return .6;
    const el = this.el || .16, d = this.touched ? this.cam.position.clone().sub(this.ctl.target).normalize() : new THREE.Vector3(Math.sin(this.az) * Math.cos(el), Math.sin(el), Math.cos(this.az) * Math.cos(el)), rt = new THREE.Vector3(d.z, 0, -d.x).normalize(), up = new THREE.Vector3().crossVectors(d, rt), pts = this.seen(Math.round(this.exT)), size = a => { const p = pts.map(v => v.dot(a)); return Math.max(...p) - Math.min(...p); }; return size(rt) / size(up); }
  refit() { this.moved = true; if (this.fit) { this.cloud(); this.frame(false); this.dirty = 30; } }
  /* where the free area is (px insets) so the robot sits clear of the panels */
  frame(reset) {
    if (!this.bot || !this.w) return; this.wake();
    const [l, t, r, b] = this.view, W = Math.max(120, this.w - l - r), H = Math.max(120, this.h - t - b);
    const k = this.ex, bx = this.bot.box, b2 = this.bot.box2;
    const lo = bx.min.clone().lerp(b2.min, k * .9), hi = bx.max.clone().lerp(b2.max, k * .9);
    let c = lo.clone().add(hi).multiplyScalar(.5); const s = hi.clone().sub(lo);
    const rad = Math.max(s.x, s.z), f = Math.tan(this.cam.fov * PI / 360);
    let d = Math.max(s.y / 2 / f * (this.h / H), rad * .5 / f / (W / this.h) * 1.02) * 1.12 * this.zoomK * (1 + this.far * k) + rad * .3;
    if (this.group && W > 330) {   /* a row of robots seen from above: every corner of the box has to land inside the free area */
      const el = this.el || .16, dir = new THREE.Vector3(Math.sin(this.az) * Math.cos(el), Math.sin(el), Math.cos(this.az) * Math.cos(el)), rt = new THREE.Vector3(Math.cos(this.az), 0, -Math.sin(this.az)), up = new THREE.Vector3().crossVectors(dir, rt);
      d = 0; for (let i = 0; i < 8; i++) { const v = new THREE.Vector3(i & 1 ? s.x / 2 : -s.x / 2, i & 2 ? s.y / 2 : -s.y / 2, i & 4 ? s.z / 2 : -s.z / 2), q = v.dot(dir); d = Math.max(d, (Math.abs(v.dot(up)) / f * (this.h / H) + q) * .9, Math.abs(v.dot(rt)) / f * (this.h / W) + q); }
    }
    if (this.fit) {
      const el = this.el || .16, dir = reset ? new THREE.Vector3(Math.sin(this.az) * Math.cos(el), Math.sin(el), Math.cos(this.az) * Math.cos(el)) : this.cam.position.clone().sub(this.ctl.target).normalize();
      const q = fitPoints(this.seen(k), dir, this.h / 2 / f, W, H); c = q.t; d = q.d;
    }
    this.cam.aspect = this.w / this.h;
    this.cam.setViewOffset(this.w, this.h, (r - l) / 2, (b - t) / 2, this.w, this.h);
    this.cam.updateProjectionMatrix();
    this.dist = d; this.ctl.minDistance = d * .35; this.ctl.maxDistance = d * 1.9;
    if (reset) { const el = this.el || .16; this.ctl.target.copy(c); this.cam.position.set(c.x + Math.sin(this.az) * Math.cos(el) * d, c.y + Math.sin(el) * d, c.z + Math.cos(this.az) * Math.cos(el) * d); this.ctl.update(); this.fly = null; }
    else if (!this.sel || this.hold) { const v = this.cam.position.clone().sub(this.ctl.target).normalize(); this.fly = { t: c, p: c.clone().addScaledVector(v, d) }; }
    this.center = c;
  }
  /* while fingers are on the object the page does not move the camera; what it wanted to do waits until they are lifted */
  hand(on) { this.wake(); this.held = on; this.mine = on || this.near(); if (on) { this.touched = true; this.ctl.autoRotate = false; this.fly = null; } else if (this.late) { this.late = false; this.setView(...this.view); } }
  setView(l, t, r, b, reset) { this.view = [l, t, r, b]; if (!reset && this.held) { this.late = true; return; } if (reset || !this.near()) this.frame(reset); }   /* someone who came closer stays there */
  /* the camera stands, or is about to stand, closer than the place from which the whole object is seen */
  near() { const f = this.fly; return !!this.bot && this.dist > 0 && (f ? f.p.distanceTo(f.t) : this.cam.position.distanceTo(this.ctl.target)) < this.dist * .86; }
  /* the places where a part can be pointed at: its own label point first, then every copy of it */
  spots(k) {
    const b = this.bot, V = () => new THREE.Vector3(); if (b.mark && b.mark[k]) return b.open[k].map(o => () => o.getWorldPosition(V()));
    const mid = m => { const g = m.geometry; g.boundingSphere || g.computeBoundingSphere(); return () => g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld); };
    return [() => this.point(k), ...(this.pts ? [] : b.meshes.filter(m => m.userData.part === k && inSight(m)).map(mid))];
  }
  /* the still point a name keeps to while its part goes round */
  hub(k) { const m = this.pts && ORBITS.has(k) && this.bot.anchor[k]; return m ? () => { const p = m.parent.getWorldPosition(new THREE.Vector3()); p.y = m.getWorldPosition(new THREE.Vector3()).y; return p; } : null; }
  /* 1: the part itself is the first thing the eye meets at this place, 0: it sits inside the body, -1: a box or another prop is in front */
  clear(k, v, seen) { const from = this.cam.position, L = v.distanceTo(from); this.ray.set(from, v.clone().sub(from).normalize()); const h = this.ray.intersectObjects(seen, false).find(h => h.object.material.opacity > .3); const u = h && h.object.userData.part; return !h || h.distance > L - .02 || u === k ? 1 : u === 'prop' ? -1 : 0; }
  zoom(k) { this.wake(); this.mine = true; this.ctl.autoRotate = false; const v = this.cam.position.clone().sub(this.ctl.target); const L = clamp(v.length() * k, this.ctl.minDistance, this.ctl.maxDistance); this.fly = { t: this.ctl.target.clone(), p: this.ctl.target.clone().add(v.setLength(L)) }; this.dirty = 30; }
  reach(L) { const v = this.cam.position.clone().sub(this.ctl.target); this.cam.position.copy(this.ctl.target).add(v.setLength(clamp(L, this.ctl.minDistance, this.ctl.maxDistance))); this.dirty = 6; }
  explode(t) { this.wake(); if (t !== this.exT) this.mine = false; this.exT = t; this.dirty = 30; }   /* mine: the visitor came closer while the parts were moving, so the camera stays with them */
  select(k) {
    this.sel = k; this.paint(); this.wake(); this.dirty = 30;
    if (this.hold) return;                                 /* the whole object stays in view, colour alone shows the part */
    if (k) { this.ctl.autoRotate = false; const p = this.point(k); if (p) { const v = this.cam.position.clone().sub(this.ctl.target).normalize(); const tgt = this.center.clone().lerp(p, .72); this.fly = { t: tgt, p: tgt.clone().addScaledVector(v, this.dist * .66) }; } }
    else this.frame(false);
  }
  /* label points on the visible surface, spread around the part, so rings are not marked at their empty centre */
  surface(keys, az) {
    const bot = this.bot, out = {}, v = new THREE.Vector3(), mid = m => { m.updateWorldMatrix(true, false); m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); return m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld); };
    keys.forEach((k, i) => {
      const m = bot.anchor[k]; if (!m) return;
      const a = i % 2 ? .75 : -.75, u = i % 4 > 1 ? -.6 : .6, d = new THREE.Vector3(Math.sin(az) + Math.cos(az) * a, .16 + u, Math.cos(az) - Math.sin(az) * a);
      m.updateWorldMatrix(true, false); const pos = m.geometry.attributes.position; let best = -1e9; const p0 = new THREE.Vector3();
      for (let j = 0; j < pos.count; j++) { v.fromBufferAttribute(pos, j).applyMatrix4(m.matrixWorld); const s = v.dot(d); if (s > best) { best = s; p0.copy(v); } }
      const c0 = mid(m); p0.lerp(c0, .12); let still = null;
      if (SPINS.has(k)) { bot.explode(1); still = [p0.clone(), mid(m).sub(c0)]; bot.explode(0); m.updateWorldMatrix(true, false); }
      out[k] = [m, m.worldToLocal(p0.clone()), still];   /* kept in the part's own frame, so the point moves with it; on a part that only spins it stands still */
    });
    return out;
  }
  /* the places of a part that nothing covers; a part has none when an object in the hand hides it */
  aimMarks() {
    const b = this.bot; if (!b || !b.mark) return; const v = new THREE.Vector3(), seen = b.meshes.filter(inSight); b.at = {}; b.open = {}; this.cam.updateMatrixWorld();
    for (const k in b.mark) {
      const ok = b.open[k] = []; for (const o of b.mark[k]) {
        o.updateWorldMatrix(true, false); o.getWorldPosition(v); const from = this.cam.position, L = v.distanceTo(from); this.ray.set(from, v.clone().sub(from).normalize());
        const hit = this.ray.intersectObjects(seen, false).find(h => h.object.material.opacity > .3); if (!hit || hit.distance > L - .06) ok.push(o);
      }
      b.at[k] = ok[0] || null;
    }
  }
  point(k) { const at = this.bot && this.bot.at; if (at && k in at) return at[k] ? at[k].getWorldPosition(new THREE.Vector3()) : null; if (this.pts && this.pts[k]) { const [m, q, still] = this.pts[k]; if (still) return still[0].clone().addScaledVector(still[1], this.ex); m.updateWorldMatrix(true, false); return q.clone().applyMatrix4(m.matrixWorld); } const m = this.bot && this.bot.anchor[k]; if (!m) return null; m.updateWorldMatrix(true, false); if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); return m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld); }
  /* target look of every mesh for the current selection */
  paint(now) {
    if (!this.bot) return;
    const inner = this.sel && this.bot.meshes.some(m => m.userData.part === this.sel && !m.userData.cover);
    for (const m of this.bot.meshes) {
      const u = m.userData, hit = this.sel && u.part === this.sel;
      u.tOp = !this.sel ? u.op : hit ? Math.max(u.op, .9) : u.cover && inner ? .1 : u.part === 'prop' ? .15 : .42 * u.op;
      u.tK = hit ? 1 : 0; u.hot = hit;
      if (now) { u.cOp = u.tOp; u.cK = u.tK; this.look(m); }
    }
  }
  look(m) {
    const u = m.userData, M = m.material, tr = u.cOp < .985;
    if (M.transparent !== tr) { M.transparent = tr; M.needsUpdate = true; }
    M.opacity = u.cOp; M.depthWrite = u.cOp > .5; m.castShadow = u.cOp > .3 && u.part !== 'beam';
    if (!u.base) u.base = M.color.clone();
    if (u.cK > .001 || u.was) { M.color.copy(u.base).lerp(ACCENT, u.cK * .82); if (M.emissive) { M.emissive.copy(u.em).lerp(ACCENT, u.cK); M.emissiveIntensity = u.ei * (1 - u.cK) + u.cK * .32; } u.was = u.cK > .001; }
  }
  step(dt) {
    /* on a phone the show rests after twenty seconds without a touch, so the phone stays cool; a hand that has closed has nothing left to move */
    const live = PHONE ? clamp(21 - (performance.now() - this.woke) / 1000, 0, 1) : 1, animating = this.bot && this.bot.ticks.length && !this.bot.rest && !reduced && this.spinOn && live > 0;
    if (!live) this.ctl.autoRotate = false;
    if (this.ctl.autoRotate || animating) this.dirty = Math.max(this.dirty, 2);
    if (this.dirty <= 0) return false; this.dirty--;
    const e = 1 - Math.exp(-dt * 9);
    if (Math.abs(this.ex - this.exT) > .0005) { this.ex += (this.exT - this.ex) * (reduced ? 1 : this.slow ? 1 - Math.exp(-dt * this.slow) : e); this.dirty = 6; this.moved = true; this.whole(this.ex < .001 && !this.exT); this.bot.explode(this.ex); if (!this.mine && (!this.sel || this.hold)) this.frame(false); }
    if (this.set) { const o = clamp(1 - this.ex * 5, 0, 1) * (this.sel ? .25 : 1), was = this.set.userData.o; if (o !== was) { this.set.userData.o = o; this.moved = true; this.set.visible = o > .02; for (const m of this.set.children) { const M = m.material, tr = o < .985; if (M.transparent !== tr) { M.transparent = tr; M.needsUpdate = true; } M.opacity = o; } } }
    if (this.bot) for (const m of this.bot.meshes) { const u = m.userData; const a = u.tOp - u.cOp, k = u.tK - u.cK; if (Math.abs(a) > .004 || Math.abs(k) > .004) { u.cOp += a * e; u.cK += k * e; this.dirty = 6; this.moved = true; this.look(m); } else if (a || k) { u.cOp = u.tOp; u.cK = u.tK; this.look(m); } }
    if (animating) { this.clock += dt * live * (this.ex > .5 ? .35 : 1); this.moved = true; for (const f of this.bot.ticks) f(this.clock, true); }
    if (this.fly) { this.ctl.target.lerp(this.fly.t, reduced ? 1 : e * .8); this.cam.position.lerp(this.fly.p, reduced ? 1 : e * .8); this.fly.age = (this.fly.age || 0) + dt; if (this.fly.age > 1.1 || this.cam.position.distanceTo(this.fly.p) < .004) this.fly = null; else this.dirty = 6; }
    if (this.ctl.autoRotate) this.sway = (this.sway || 0) + dt; this.ctl.autoRotateSpeed = Math.cos((this.sway || 0) * .42) * 1.04 * live; if (this.sway > 44) this.ctl.autoRotate = false; /* gentle sway, so labels keep their side */
    this.ctl.update();
    if (this.moved) { this.even = !this.even; if (!PHONE || this.even) { this.r.shadowMap.needsUpdate = true; this.moved = false; } }   /* on a phone a part that keeps moving renews its shadow every second time */
    this.r.render(this.scene, this.cam);
    this.onFrame && this.onFrame(); return true;
  }
  project(v) { this.cam.updateMatrixWorld(); const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; }
}

/* flat scenery in the colour of the place, one per kind of workplace */
function makeSet(kind, tone, soft = 1) {
  const g = new THREE.Group(), c = new THREE.Color(tone);
  const M = k => { const q = c.clone(); const h = {}; q.getHSL(h); q.setHSL(h.h, h.s * (k < 0 ? 1 : .9), clamp(h.l + k, .05, .95)); return new THREE.MeshStandardMaterial({ color: q, roughness: .95, side: THREE.DoubleSide }); };
  const lo = M(-.09 * soft), mid = M(-.04 * soft), hi = M(.07 * soft);
  const all = new Map([[lo, []], [mid, []], [hi, []]]), at = new THREE.Object3D(), put = (geo, m, p, r) => { at.position.set(...p); at.rotation.set(...(r || [0, 0, 0])); at.updateMatrix(); all.get(m).push([geo, at.matrix.clone()]); };   /* three tones, three pieces */
  if (HALLS[kind]) HALLS[kind](put, { lo, mid, hi });
  else if (kind === 'factory') {
    put(gBox(3.4, .1, .6, .03), lo, [0, .62, -1.25]); for (let i = 0; i < 14; i++) put(gCyl(.035, .035, .56, 'z', 16), hi, [-1.56 + i * .24, .69, -1.25]);
    for (const x of [-1.4, 0, 1.4]) put(gBox(.08, .6, .5, .01), mid, [x, .3, -1.25]);
    put(gBox(.5, .34, .44, .03), hi, [-.95, .9, -1.25]); put(gBox(.36, .26, .4, .03), lo, [1.05, .86, -1.25]);
  } else if (kind === 'warehouse') {
    for (const x of [-1.5, 0, 1.5]) for (const z of [-1.9, -1.35]) put(gBox(.06, 2.3, .06, .01), lo, [x, 1.15, z]);
    for (const y of [.18, .9, 1.62]) { put(gBox(3.1, .05, .6, .01), mid, [0, y, -1.62]); [-1.2, -.7, -.2, .45, 1.05].forEach((x, i) => (i + y * 10 | 0) % 4 && put(gBox(.4 - i % 2 * .08, .3 + i % 3 * .07, .42, .015), i % 2 ? hi : lo, [x, y + .19 + i % 3 * .035, -1.6])); }
  } else if (kind === 'home') {
    put(gBox(1.7, .26, .7, .09), mid, [-.45, .3, -1.35]); put(gBox(1.7, .5, .2, .09), mid, [-.45, .6, -1.66]); for (const x of [-1.32, .42]) put(gBox(.2, .4, .74, .08), lo, [x, .4, -1.35]);
    put(gBox(.44, .34, .16, .07), hi, [-.95, .57, -1.46], [-.2, .1, .1]);
    put(gCyl(.015, .015, 1.5), lo, [1.05, .75, -1.5]); put(gCyl(.13, .22, .28, 'y', 32, true), hi, [1.05, 1.56, -1.5]); put(gPuck(.16, .03, 'y'), lo, [1.05, .015, -1.5]);
  } else if (kind === 'lab') {
    put(gBox(2.6, .05, .7, .01), mid, [0, .78, -1.5]); for (const x of [-1.2, 1.2]) put(gBox(.06, .76, .6, .01), lo, [x, .38, -1.5]);
    for (const x of [-.6, .15]) { put(gBox(.62, .38, .03, .01), lo, [x, 1.16, -1.55]); put(gBox(.06, .2, .06, .01), mid, [x, .9, -1.56]); } put(gBox(.24, .44, .44, .02), hi, [.85, 1.03, -1.5]);
  } else if (kind === 'plant') {
    for (const [y, r] of [[.35, .13], [.75, .09], [1.05, .06]]) { put(gCyl(r, r, 4, 'x'), y > .7 ? hi : mid, [0, y, -1.35]); for (const x of [-1.2, .2, 1.3]) put(gPuck(r * 1.45, .06, 'x'), lo, [x, y, -1.35]); }
    put(gCyl(.06, .06, .7), lo, [.75, .7, -1.35]); put(gTor(.17, .02, 'z'), lo, [.75, 1.12, -1.2]); put(gCyl(.02, .02, .3, 'z'), lo, [.75, 1.12, -1.28]);
    put(gCyl(.5, .5, 1.9, 'y', 48), mid, [-1.5, .95, -2.2]); put(gSph(.5, 1, .35, 1), mid, [-1.5, 1.9, -2.2]);
  } else if (kind === 'street') {
    put(gBox(3.5, .1, 1.5, .02), mid, [0, .05, -1.75]); put(gCyl(.03, .045, 2.1), lo, [-1.25, 1.1, -1.4]); put(gBox(.5, .04, .12, .02), lo, [-1.05, 2.12, -1.4]);
    put(gCyl(.1, .12, .44), lo, [1.25, .32, -1.35]); put(gSph(.1), lo, [1.25, .55, -1.35]); put(gCyl(.04, .04, .32, 'x'), lo, [1.25, .4, -1.35]);
  } else if (kind === 'air') {
    const s = new THREE.Shape(); s.moveTo(-.8, 0); s.lineTo(.8, 0); s.lineTo(.8, .5); s.lineTo(0, 1); s.lineTo(-.8, .5);
    put(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), hi, [-1.35, -.4, -2]); put(gBox(1.12, .05, 1.2, .01), lo, [-1.78, .36, -1.5], [0, 0, .56]); put(gBox(1.12, .05, 1.2, .01), lo, [-.92, .36, -1.5], [0, 0, -.56]);
    for (const [x, z, h] of [[.9, -1.8, .9], [1.5, -1.5, .6]]) { put(gCyl(.03, .04, h), lo, [x, -.4 + h / 2, z]); put(gSph(.3 * h + .06, 1, 1.25, 1), mid, [x, -.4 + h + .1, z]); }
  }
  for (const [m, list] of all) if (list.length) { const o = new THREE.Mesh(gFuse(list), m); o.castShadow = o.receiveShadow = true; g.add(o); }
  return g;
}

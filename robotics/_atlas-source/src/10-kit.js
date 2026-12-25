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

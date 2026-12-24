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

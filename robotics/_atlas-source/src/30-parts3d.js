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

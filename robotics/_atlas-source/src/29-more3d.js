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

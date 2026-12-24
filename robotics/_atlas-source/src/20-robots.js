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

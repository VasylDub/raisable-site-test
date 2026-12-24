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

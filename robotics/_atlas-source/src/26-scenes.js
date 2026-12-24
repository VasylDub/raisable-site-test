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

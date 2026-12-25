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

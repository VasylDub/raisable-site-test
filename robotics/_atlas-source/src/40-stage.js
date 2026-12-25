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

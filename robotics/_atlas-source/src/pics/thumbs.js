// Renders the small pictures of the picker: every robot, type of robot, part and hand. Run it when one of them is new or looks different.
// Usage: bash build.sh, serve the folder, then   node src/pics/thumbs.js <url of the private build> <chrome profile dir>
// Writes src/pics/t/*.webp (copied to the site) and src/52-thumbs.js (the same pictures inside the private file).
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const [, , url, prof] = process.argv, dir = __dirname, port = 9800 + Math.floor(Math.random() * 90), sl = ms => new Promise(r => setTimeout(r, ms)), SIZE = 176;
/* runs inside the page */
const code = SIZE => {
  const FIG = { r: id => ROBOT_3D[id](), t: id => T3[id](), c: id => PART_3D[id](), h: id => HAND_3D(HANDS.find(h => h.id === id).fig) };
  const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(SIZE, SIZE, false); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .85;
  const s = new THREE.Scene(); s.environment = makeEnv(r); const l = new THREE.DirectionalLight('#fff', 1.3); l.position.set(2, 4, 3); s.add(l); const cam = new THREE.PerspectiveCamera(24, 1, .02, 60);
  window.thumb = (k, id) => {
    const bot = FIG[k](id), az = k === 'c' ? COMPS.find(c => c.id === id).az : k === 'r' && id === 'ur' ? -1.15 : k === 'h' ? -.5 : undefined, a = az ?? .55;
    s.add(bot.g); bot.g.updateMatrixWorld(true); const b = new THREE.Box3(); for (const m of bot.meshes) if (inSight(m)) b.expandByObject(m);
    const q = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), d = Math.max(z.y, Math.hypot(z.x, z.z) * .86) / 2 / Math.tan(12 * PI / 180) * 1.1 + z.z * .3;
    cam.position.set(q.x + Math.sin(a) * d, q.y + d * .16, q.z + Math.cos(a) * d); cam.lookAt(q);
    if (k === 'h') {   /* the fingers fill the picture, the forearm runs out of it at the bottom */
      const dir = new THREE.Vector3(Math.sin(-.5) * .985, .17, Math.cos(-.5) * .985).normalize(), f = fitPoints(corners(bot, m => m.userData.part !== 'fore' && m.userData.part !== 'motors' || HANDS.find(h => h.id === id).fig.motors === 'hand'), dir, 66 / Math.tan(12 * PI / 180), 122, 124);
      cam.position.copy(f.t).addScaledVector(dir, f.d); cam.lookAt(f.t);
    }
    r.render(s, cam); const out = c.toDataURL('image/webp', .86); s.remove(bot.g); bot.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); return out;
  };
  return [...Object.keys(ROBOT_3D).map(i => ['r', i]), ...[...new Set(Object.values(SECTORS).flat().map(x => x.shape))].map(i => ['t', i]), ...COMPS.map(c => ['c', c.id]), ...HANDS.map(h => ['h', h.id])];
};
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + prof, '--no-first-run', '--use-angle=metal', url], { stdio: 'ignore' });
(async () => {
  let v; for (let i = 0; i < 50; i++) { try { v = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (v.find(x => x.type === 'page')) break; } catch (e) { } await sl(200); }
  const ws = new WebSocket(v.find(x => x.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const p = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (p[d.id]) p[d.id](d.result); };
  const ev = async x => { const r = await new Promise(r => { p[++id] = r; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, returnByValue: true } })); }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  for (let i = 0; i < 60 && await ev('typeof makeSet + document.readyState') !== 'functioncomplete'; i++) await sl(250);
  const jobs = await ev(`(${code})(${SIZE})`), out = {}, T = path.join(dir, 't'); fs.rmSync(T, { recursive: true, force: true }); fs.mkdirSync(T);
  for (const [k, i] of jobs) { const d = await ev(`thumb('${k}','${i}')`); if (!d.startsWith('data:image/webp')) throw new Error('no picture: ' + k + i); out[k + i] = d; fs.writeFileSync(path.join(T, k + i + '.webp'), Buffer.from(d.split(',')[1], 'base64')); }
  fs.writeFileSync(path.join(dir, '../52-thumbs.js'), '/* made by src/pics/thumbs.js */\nconst THUMBS = ' + JSON.stringify(out) + ';\n');
  console.log(jobs.length, 'pictures', Math.round(JSON.stringify(out).length / 1024), 'KB'); ws.close(); ch.kill(); setTimeout(() => process.exit(0), 300);
})().catch(e => { console.log(e.message); ch.kill(); process.exit(1); });

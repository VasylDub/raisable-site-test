// Renders the pictures of the layers with headless Chrome. Usage: node src/pics/render.js <url of the private build> <chrome profile dir>
// Add names at the end to draw only those pictures and keep the rest: ... n-map
// Writes src/pics/*.webp (copied to the site) and src/52-layer-pics.js (the same pictures inside the private file).
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const [, , url, prof, ...only] = process.argv, dir = __dirname, port = 9900 + Math.floor(Math.random() * 90), sl = ms => new Promise(r => setTimeout(r, ms));
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + prof, '--no-first-run', '--use-angle=metal', url], { stdio: 'ignore' });
(async () => {
  let v; for (let i = 0; i < 50; i++) { try { v = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (v.find(x => x.type === 'page')) break; } catch (e) { } await sl(200); }
  const ws = new WebSocket(v.find(x => x.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const p = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (p[d.id]) p[d.id](d.result); };
  const ev = x => new Promise(r => { p[++id] = r; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, returnByValue: true } })); });
  for (let i = 0; i < 40 && !(await ev('typeof ROBOT_3D')).result?.value?.includes('object'); i++) await sl(250);
  const G = eval(fs.readFileSync(path.join(dir, '../53-data-layers.js'), 'utf8') + ';GROUPS').map(g => g.l), out = only.length ? eval(fs.readFileSync(path.join(dir, '../52-layer-pics.js'), 'utf8') + ';LAYER_PICS') : {}, code = `(()=>{${fs.readFileSync(path.join(dir, 'layers3d.js'), 'utf8')};return `;
  const jobs = [...G.map((l, i) => ['g' + i, `layerPic(${JSON.stringify(l[0] === 9 ? ['digit', 9, 'dog'] : l)},640,372,1)`]), ...G.flat().map(l => ['l' + l, `layerPic([${l}],240,180,0)`]), ...['all', 'factory', 'warehouse', 'home', 'lab', 'plant', 'street', 'air', 'hands', 'parts', 'companies', 'map', 'suppliers', 'contracts', 'investors', 'budget', 'lean'].map(k => ['n-' + k, `layerPic(["${k}"],200,150,0)`])];
  for (const [k, x] of jobs) { if (only.length && !only.includes(k)) continue; const r = await ev(code + x + '})()'); if (!r.result.value) { console.log(k, r.exceptionDetails?.exception?.description?.slice(0, 300)); continue; } out[k] = r.result.value; fs.writeFileSync(path.join(dir, k + '.webp'), Buffer.from(r.result.value.split(',')[1], 'base64')); }
  fs.writeFileSync(path.join(dir, '../52-layer-pics.js'), '/* made by src/pics/render.js */\nconst LAYER_PICS = ' + JSON.stringify(out) + ';\n');
  console.log(Object.keys(out).length, 'pictures', Math.round(JSON.stringify(out).length / 1024), 'KB'); ws.close(); ch.kill(); setTimeout(() => process.exit(0), 300);
})();

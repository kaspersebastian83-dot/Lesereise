/* Own voices for Ehfje, Papa and Mama (voice/sprecher.tsv, tools/figurenstimmen.py): the marks fit the texts, every joined recording fits its word times,
   and the browser decodes them at the same length.
   Run: node tests/figurenstimmen.js   (needs playwright with chromium; a few seconds) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', mp3: 'audio/mpeg' };
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
const tsv = f => fs.readFileSync(path.join(ROOT, 'voice', f), 'utf8').split('\n').filter(l => l.includes('\t')).map(l => l.split('\t'));
const T = Object.fromEntries(tsv('clips.tsv').map(([k, ...t]) => [k, t.join('\t')])), L = tsv('sprecher.tsv'), keys = [...new Set(L.map(l => l[0]))];
ok('every mark fits its text', L.every(([k, sp, a, b, t]) => 'EPMN'.includes(sp) && T[k] && [...T[k]].slice(+a, +b).join('') === t), L.filter(([k, , a, b, t]) => !T[k] || [...T[k]].slice(+a, +b).join('') !== t).map(l => l[0]).slice(0, 5));
const A = k => JSON.parse(fs.readFileSync(path.join(ROOT, 'audio/align', k + '.json'), 'utf8')), odd = keys.filter(k => { const a = A(k); return a.cs.length !== [...T[k]].length || a.cs.some((v, i) => i && v < a.cs[i - 1]) || a.cs[a.cs.length - 1] > a.d * 100 || Math.abs(a.e.length / 50 - a.d) > .05; });
ok('word times fit the text and the length', !odd.length, odd.slice(0, 5));
const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; const p = path.join(ROOT, f);
  if (!p.startsWith(ROOT + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), c = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  await c.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  const p = await c.newPage(); p.on('pageerror', e => ok('no error on the page', false, String(e))); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  const len = await p.evaluate(async ks => { const out = [], X = new (window.OfflineAudioContext)(1, 44100, 44100); for (const k of ks) { const d = await X.decodeAudioData(await (await fetch('audio/' + k + '.mp3')).arrayBuffer()), a = await (await fetch('audio/align/' + k + '.json')).json(); if (Math.abs(d.duration - a.d) > .08) out.push([k, d.duration, a.d]); } return out; }, keys.filter((k, i) => i % 7 === 0));
  ok('the browser hears the same length (every 7th recording)', !len.length, len.slice(0, 5));
  await b.close(); srv.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0);
})();

/* The painted pictures: the start works without any other file, a story shows its paintings, keeps the drawing when a picture is missing,
   and a story downloaded for the road shows them without internet.
   Run: node tests/gemaelde.js   (needs playwright with chromium; about a minute) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json', png: 'image/png' };
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; const p = path.join(ROOT, f);
  if (!p.startsWith(ROOT + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const open = async (c, url) => { const p = await c.newPage(); p.on('pageerror', e => ok('no error on the page', false, String(e))); await p.goto(url); await p.evaluate(() => { playOne = async () => { await wait(200); }; }); return p; };
const AUS = () => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); };
const scene = async (p, set) => { await p.evaluate(s => { const t = bMainTales().concat(TALES).find(t => t.sc && t.sc.some(x => x.set === s)); startTale2(t); tale.run = ++taleRun; tale.i = t.sc.findIndex(x => x.set === s) - 1; nextScene2(); }, set); await p.waitForTimeout(500); await p.waitForFunction(() => TB.st.classList.contains('gem'), null, { timeout: 4000 }).catch(() => {});
  return p.evaluate(() => { const g = TB.st.classList.contains('gem'), i = TB.st.querySelector('.l-gem img'), v = q => { const e = TB.st.querySelector(q); return !!e && getComputedStyle(e).visibility === 'visible'; }; return { g, w: i ? i.naturalWidth : 0, drawn: v('.l-far') || v('.eikroom') }; }); };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL_ = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), ctx = async () => { const c = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true }); await c.addInitScript(AUS); return c; };
  const c1 = await ctx(), p = await open(c1, URL_), files = await p.evaluate(() => Object.keys(GEMALT));
  ok('the start pictures are in the page', await p.evaluate(async () => { const I = [...document.querySelectorAll('#tagBild img,#welt img')]; await Promise.all(I.map(i => i.decode())); return I.length > 5 && I.every(i => i.naturalWidth > 300 && i.src.startsWith('blob:')); }));
  const dir = fs.readdirSync(path.join(ROOT, 'gemaelde')).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5)).sort(); ok('GEMALT and the folder gemaelde/ agree', String(dir) === String([...files].sort()), dir);
  ok('every painting belongs to a story', await p.evaluate(() => Object.keys(GEMALT).every(g => [...bMainTales(), ...TALES, NIKO2, ...Object.values(ADVD)].some(t => t && t.sc && gmdSets(t).includes(g)))));
  /* one scene for each painting (the sets that share it work the same way), four pages side by side */
  const je = await p.evaluate(() => { const S = bMainTales().concat(TALES).flatMap(t => (t.sc || []).map(x => x.set)); return Object.values(GEMALT).map(v => v.split(' ').find(s => S.includes(s))).filter(Boolean); });
  const P = [p, ...await Promise.all([1, 2, 3].map(() => open(c1, URL_)))]; await Promise.all(P.map(async p => { while (je.length) { const s = je.shift(), r = await scene(p, s); ok(s + ': painted, old drawing hidden', r.g && r.w > 500 && !r.drawn, r); } }));
  /* the painting takes part where the story moves the sky, the ground or the water */
  const box = () => p.evaluate(() => { const r = TB.st.querySelector('.l-gem').getBoundingClientRect(); return [r.top, r.width]; });
  await scene(p, 'sandbank'); const w0 = await box(); await p.evaluate(() => tide(53)); await p.waitForTimeout(2000); const w1 = await box(); ok('sandbank: the painted water rises', w1[0] < w0[0] - 80, [w0, w1]);
  await scene(p, 'kikidorf'); const k0 = await box(); await p.evaluate(() => TB.sc.rise(1)); await p.waitForTimeout(1400); const k1 = await box(); ok('kikidorf: the ground drops away', k1[1] > k0[1] * 1.3, [k0, k1]);
  await scene(p, 'urkall'); await p.evaluate(() => urkConverge(800)); ok('urkall: the painted sky shrinks into the dot', await p.waitForFunction(() => getComputedStyle(TB.st.querySelector('.l-gem')).opacity === '0', null, { timeout: 5000 }).then(() => true, () => false));
  const c2 = await ctx(); await c2.route('**/gemaelde/**', r => r.abort()); const q = await open(c2, URL_); for (const s of ['bhfhof', 'bhfstall']) { const r = await scene(q, s); ok(s + ': picture missing, the drawing stays', !r.g && r.drawn, r); }
  /* slow internet: the first painting arrives after the one that replaced it */
  const c4 = await ctx(); await c4.route('**/gemaelde/wohnregen.webp', async r => { await new Promise(f => setTimeout(f, 2500)); await r.continue(); }); const l = await open(c4, URL_);
  const spaet = await l.evaluate(async () => { const t = bMainTales().concat(TALES).find(t => t.sc && t.sc.some(x => x.set === 'lwlregen')); startTale2(t); tale.run = ++taleRun; tale.i = t.sc.findIndex(x => x.set === 'lwlregen') - 1; nextScene2();
    const st = TB.st, alt = gmdHol('wohnregen'), early = alt.ok; await gmdHol('wohn').p; gmdNeu('wohn', 0, st); await alt.p; await new Promise(f => setTimeout(f, 50)); const I = [...st.querySelectorAll('.l-gem img')]; return { early, ok: alt.ok, last: I.length && I[I.length - 1].src.split('/').pop() }; });
  ok('slow internet: an older painting does not cover the newer one', !spaet.early && spaet.ok && spaet.last === 'wohn.webp', spaet);
  /* for the road: take one story along, then no internet */
  const c3 = await ctx(), o = await open(c3, URL_); await o.evaluate(() => navigator.serviceWorker.ready); await o.evaluate(async () => { await offList(); OFF.parts = null; const f = offList; offList = async () => { await f(); Object.values(OFF.parts).forEach(x => x.files = x.files.filter(y => y[0].startsWith('gemaelde/'))); }; offSet(['bauernhof']); });
  await o.waitForFunction(() => OFF.parts && OFF.parts.bauernhof && !OFF.run && offDone('bauernhof'), null, { timeout: 20000 }); await o.reload(); await o.waitForTimeout(500); await c3.setOffline(true); await o.reload(); await o.evaluate(() => { playOne = async () => { await wait(200); }; });
  for (const s of ['bhfhof', 'bhfabend']) { const r = await scene(o, s); ok(s + ': without internet', r.g && r.w > 500, r); }
  await b.close(); srv.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0);
})();

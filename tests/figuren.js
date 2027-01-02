/* Ehfje and her family as paintings: every pose and every face has its picture, exactly one body is visible, other people stay drawn,
   without the file the old drawings stay, and without internet the paintings still come.
   Run: node tests/figuren.js   (needs playwright with chromium; about half a minute) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json', png: 'image/png' };
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; const p = path.join(ROOT, f);
  if (!p.startsWith(ROOT + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const open = async (c, url) => { const p = await c.newPage(); p.on('pageerror', e => ok('no error on the page', false, String(e))); await p.goto(url); await p.evaluate(() => { playOne = async () => { await wait(200); }; }); return p; };
const AUS = () => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL_ = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), ctx = async () => { const c = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true }); await c.addInitScript(AUS); return c; };
  const scene = (p, set) => p.evaluate(async s => { await FIG.da; const t = bMainTales().concat(TALES).find(t => t.sc && t.sc.some(x => x.set === s)); startTale2(t); tale.run = ++taleRun; tale.i = t.sc.findIndex(x => x.set === s) - 1; nextScene2(); await wait(900);
    const F = [...TB.st.querySelectorAll('.eef,.famp,.famdog,.famjn,.sck')]; return { n: F.length, painted: F.filter(e => e.querySelector('svg.gmx image')).length }; }, set);
  const c1 = await ctx(), p = await open(c1, URL_); ok('the pictures are loaded', await p.evaluate(async () => { await FIG.da; return FIG.an && FIG.bild.length > 100 && FIG.bild.every(i => i.naturalWidth > 20); }));
  /* every mood and every arm pose that appears anywhere in the code */
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), moods = {}, arms = { hexe: new Set(['dn', 'putz']), papa: new Set(['dn', 'hsow', 'hsoz']), mama: new Set(['dn']), oma: new Set(['dn']), opa: new Set(['dn', 'mund', 'stirn']) };
  for (const m of src.matchAll(/mood\('(hexe|mama|papa|oma|opa|boris|janneke|socke)','([a-z]+)'/g)) (moods[m[1]] = moods[m[1]] || new Set(['smile'])).add(m[2]);
  for (const m of src.matchAll(/famArm\('(papa|mama|oma|opa)','([a-z]+)'/g)) arms[m[1]].add(m[2]); for (const m of src.matchAll(/efArm\('([a-z]+)'/g)) arms.hexe.add(m[1]);
  const res = await p.evaluate(([M, A]) => { const C = { hexe: ['eef', 'eef ride', 'eef sitb', 'eef betpj', 'eef betpj sitb'], papa: ['famp fampa', 'famp fampa splsitz', 'famp fampa splcross'], mama: ['famp'], oma: ['famp omaf', 'famp omaf schuerze'], opa: ['famp omapa'], boris: ['famdog'], janneke: ['famjn'], socke: ['sck'] }, out = [], box = document.createElement('div'); document.body.append(box);
    const fn = { hexe: eefjeSVG, papa: papaSVG, mama: mamaSVG, oma: omaSVG, opa: opaSVG, boris: borisSVG, janneke: jannekeSVG, socke: sockeSVG }, da = e => getComputedStyle(e).display !== 'none';
    for (const w in M) for (const c of C[w]) { box.innerHTML = `<div class="tp2 chr ${c}"><div class="bb">${fn[w]()}</div></div>`; const E = box.firstChild, s = E.querySelector('svg');
      for (const a of (A[w] || ['dn'])) { E.dataset.arm = a; E.dataset.mood = 'smile'; const k = [...s.querySelectorAll('.gb')].filter(g => da(g) && [...g.querySelectorAll('image')].some(da) && !/^(stirn|mund)$/.test(a)).length; if (s.querySelector('.gb') && !/^(stirn|mund)$/.test(a) && k !== 1) out.push([c, a, k]); }
      for (const m of M[w]) { E.dataset.mood = m; const n = [...s.querySelectorAll('.gf:not(.gf-blk)')].filter(da).length; if (n !== (m === 'smile' && w !== 'boris' || m === 'bored' && w === 'papa' ? 0 : 1)) out.push([c, 'face ' + m, n]); } }
    box.remove(); return out; }, [Object.fromEntries(Object.entries(moods).map(([k, v]) => [k, [...v]])), Object.fromEntries(Object.entries(arms).map(([k, v]) => [k, [...v]]))]);
  ok('every pose shows one body, every mood one face', !res.length, res);
  ok('recoloured drawings of other people stay drawn', await p.evaluate(() => [lotteSVG, neleSVG, greteSVG, miuSVG, tillySVG, hrzBabyEfSVG].every(f => !/<image/.test(f())) && FIG.an));
  ok('code finds her hand, his nose and his collar (leash)', await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = eefjeSVG() + borisSVG(); return ['dn', 'up', 'fwd', 'hug', 'putz'].every(a => d.querySelector('.arm-' + a + ' circle')) && !!d.querySelector('.famhd .famnose') && !!d.querySelector('.famhd circle[fill="#ffd84a"]'); }));
  for (const s of ['famgarten', 'kikidorf']) { const r = await scene(p, s); ok(s + ': painted', r.n > 0 && r.painted === r.n, r); }
  /* without the file */
  const c2 = await ctx(); await c2.route('**/figuren/**', r => r.abort()); const q = await open(c2, URL_), r2 = await scene(q, 'famgarten'); ok('file missing: the drawings stay', r2.n > 0 && !r2.painted, r2);
  /* without internet */
  const c3 = await ctx(), o = await open(c3, URL_); await o.evaluate(() => navigator.serviceWorker.ready); await o.waitForFunction(async () => { for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/figuren\.json/.test(r.url)) return true; return false; }, null, { timeout: 15000, polling: 300 });
  await o.reload(); await o.waitForTimeout(500); await c3.setOffline(true); await o.reload(); const r3 = await scene(o, 'famgarten'); ok('without internet: painted', r3.n > 0 && r3.painted === r3.n, r3);
  await b.close(); srv.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0);
})();

/* The home screen: every place can be touched in its middle, is big enough, lies on the screen and leads where it should; day and evening.
   Run: node tests/startbild.js   (needs playwright with chromium; about half a minute) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
const ZIEL = { ortBerg: 'game', ortWald: 'game', ortTurm: 'game', ortBaum: 'game', ortBruecke: 'game', ortTrommel: 'game', ortStrand: 'game', ortKarten: 'game', btnTrip: 'trip', btnMeadow: 'meadow', btnGute: 'gute', btnTale: 'bookScr', ortFunkel: 'pflege' };

async function size(b, w, h, abend) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(), at = ` (${w}x${h}${abend ? ', evening' : ''})`; p.setDefaultTimeout(15000);
  p.on('pageerror', e => ok('no error on the page' + at, false, String(e)));
  await p.clock.install({ time: new Date(2027, 0, 2, abend ? 18 : 10) });
  await p.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  await p.goto(PAGE);
  const home = () => p.evaluate(() => { playOne = async () => { await wait(300); }; STATIONS.forEach(s => S.seen[s.id] = true); S.seen.book = S.seen.bnav = true; S.herd = 6; S.stars = 1888; S.level = SETS.length - 1; goHome(); });
  await home(); await p.waitForTimeout(700);
  ok('time of day' + at, await p.evaluate(() => $('home').classList.contains('abend')) === !!abend);
  const nam = await p.evaluate(() => { const N = [...document.querySelectorAll('#home .ortnam')].map(e => [e.textContent, e.getBoundingClientRect()]), out = [];
    N.forEach(([n, r], i) => { if (r.width < 10 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push('off: ' + n); N.slice(i + 1).forEach(([m, q]) => { if (r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) out.push(n + ' / ' + m); }); }); return { n: N.length, out }; });
  ok('every place has its name, no name covers another' + at, nam.n === await p.evaluate(() => ORTE.length + 2) && !nam.out.length, nam);
  const an = () => p.evaluate(() => [$('ortWald').querySelector('.ortnam').offsetWidth > 0, JSON.parse(localStorage.getItem(LS) || '{}').namen]);
  await p.locator('#btnNamen').click(); let na = await an(); ok('names off, and saved' + at, !na[0] && na[1] === false, na);
  await p.locator('#btnNamen').click(); na = await an(); ok('names on again' + at, na[0] && na[1] === true, na);
  const r = await p.evaluate(() => { const out = []; document.querySelectorAll('.ort,#letterSky button,#btnGear,#ppBtn').forEach(e => { const q = e.getBoundingClientRect(), n = e.id || e.textContent, x = q.left + q.width / 2, t = document.elementFromPoint(x, q.top + q.height * .45), ort = e.classList.contains('ort');
    if (!t || t.closest('button') !== e) out.push([n, 'covered']); if (q.left < -2 || q.top < -2 || q.right > innerWidth + 2 || q.bottom > innerHeight + 2) out.push([n, 'off the screen']);
    if (ort && innerWidth >= 1000 && Math.min(q.width, q.height) < 90) out.push([n, 'small', Math.round(q.width), Math.round(q.height)]); }); return out; });
  ok('everything can be touched' + at, !r.length, r);
  for (const [id, scr] of Object.entries(ZIEL)) { await home(); await p.waitForTimeout(350); await p.locator('#' + id).tap({ force: true }); await p.waitForTimeout(500);
    const s = await p.evaluate(() => document.querySelector('.screen.on').id); ok(id + ' opens ' + scr + at, s === scr, s);
    if (scr === 'game') { await p.waitForTimeout(500); const r = await p.evaluate(() => { if (!$('ortBild').querySelector('svg.bg')) return ['no picture']; const q = [...document.querySelectorAll('#stage button,#btnHome,#ppBtn')]; if (q.length < 3) return ['empty'];
      return q.filter(e => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !t || t.closest('button') !== e || b.left < -2 || b.right > innerWidth + 2 || b.bottom > innerHeight + 2; }).map(e => e.id || e.className); });
      ok(id + ': its own picture, everything free to touch' + at, !r.length, r); } }
  await p.context().close();
}
(async () => { const b = await chromium.launch(); await Promise.all([size(b, 1180, 820), size(b, 1024, 768, true), size(b, 820, 1180), size(b, 844, 390, true)]); await b.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0); })();

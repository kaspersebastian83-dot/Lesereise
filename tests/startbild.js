/* The home screen and the groups behind it: never more than five places at once, every one can be touched in its middle, is big enough, lies on the
   screen and leads where it should; every game is still there; day and evening.
   Run: node tests/startbild.js   (needs playwright with chromium; about half a minute) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
const ZIEL = { ortBerg: 'game', ortWald: 'game', ortTurm: 'game', ortBaum: 'game', ortBruecke: 'game', ortTrommel: 'game', ortStrand: 'game', ortKarten: 'game', btnTrip: 'trip', btnMeadow: 'meadow', btnGute: 'gute', btnTale: 'bookScr', ortFunkel: 'pflege', ortSpiel: 'pflege' };
const GRUPPE = { ortLausch: 'wald', ortSchloss: 'schloss', ortHerde: 'einhorn' };

async function size(b, w, h, abend) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(), at = ` (${w}x${h}${abend ? ', evening' : ''})`; p.setDefaultTimeout(15000);
  p.on('pageerror', e => ok('no error on the page' + at, false, String(e)));
  await p.clock.install({ time: new Date(2027, 0, 2, abend ? 18 : 10) });
  await p.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  await p.goto(PAGE);
  const home = () => p.evaluate(() => { playOne = async () => { await wait(300); }; STATIONS.forEach(s => S.seen[s.id] = true); S.seen.book = S.seen.bnav = true; S.herd = 6; S.stars = 1888; S.level = SETS.length - 1; goHome(); });
  ok('the start screen has the country behind it' + at, await p.evaluate(ab => !$('tagBild').hidden && !!$('tagBild').querySelector('.bg img') && $('tagBild').classList.contains('abend') === ab, !!abend));
  await home(); await p.waitForTimeout(700);
  const gr = await p.evaluate(() => { const o = []; for (const s of document.querySelectorAll('.screen')) { show(s.id); if ($('tagBild').hidden !== !GRUND[s.id]) o.push(s.id); } goHome(); return o; }); ok('only the quiet screens show it' + at, !gr.length, gr);
  ok('time of day' + at, await p.evaluate(() => $('home').classList.contains('abend')) === !!abend);
  const frei = async wo => { const nam = await p.evaluate(() => { const N = [...document.querySelectorAll('.screen.on .ortnam')].filter(e => e.offsetParent).map(e => [e.textContent, e.getBoundingClientRect()]), out = [];
    N.forEach(([n, r], i) => { if (r.width < 10 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push('off: ' + n); N.slice(i + 1).forEach(([m, q]) => { if (r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) out.push(n + ' / ' + m); }); }); return { n: N.length, out }; });
  const plaetze = await p.evaluate(() => [...document.querySelectorAll('.screen.on .ort')].filter(e => e.offsetParent).length);
  ok(wo + ': at most five places, each has its name, no name covers another' + at, plaetze <= (wo === 'home' ? 5 : 4) && nam.n === plaetze + (wo === 'home' ? 1 : 0) && !nam.out.length, [plaetze, nam]);
  const r = await p.evaluate(() => { const out = []; [...document.querySelectorAll('.ort,#letterSky button,#btnGear,#btnGebiet,#ppBtn')].filter(e => e.id === 'ppBtn' || e.offsetParent).forEach(e => { const q = e.getBoundingClientRect(), n = e.id || e.textContent, x = q.left + q.width / 2, t = document.elementFromPoint(x, q.top + q.height * .45), ort = e.classList.contains('ort');
    if (!t || t.closest('button') !== e) out.push([n, 'covered']); if (q.left < -2 || q.top < -2 || q.right > innerWidth + 2 || q.bottom > innerHeight + 2) out.push([n, 'off the screen']);
    if (ort && innerWidth >= 1000 && Math.min(q.width, q.height) < 150) out.push([n, 'small', Math.round(q.width), Math.round(q.height)]); }); return out; });
  ok(wo + ': everything can be touched' + at, !r.length, r); };
  await frei('home'); for (const [id, g] of Object.entries(GRUPPE)) { await home(); await p.waitForTimeout(300); await p.locator('#' + id).tap({ force: true }); await p.waitForTimeout(500);
    ok(id + ' opens its group' + at, await p.evaluate(g => $('gebiet').classList.contains('on') && !$('gebiet').querySelector(`[data-g=${g}]`).hidden, g)); await frei(g); }
  await p.locator('#btnGebiet').tap(); ok('and home again' + at, await p.evaluate(() => $('home').classList.contains('on')));
  const an = () => p.evaluate(() => [document.querySelector('#ortLausch .ortnam').offsetWidth > 0, JSON.parse(localStorage.getItem(LS) || '{}').namen]);
  for (const v of ['0', '1']) { await p.evaluate(v => { openParent(); document.querySelector(`#pNamen [data-v="${v}"]`).click(); $('pClose').click(); }, v); const na = await an(); ok(`names ${v === '1' ? 'on again' : 'off'}, and saved` + at, na[0] === (v === '1') && na[1] === (v === '1'), na); }
  ok('every letter game has a place' + at, await p.evaluate(() => STATIONS.every(s => document.querySelectorAll(`.station[data-id=${s.id}]`).length === 1)));
  for (const [id, scr] of Object.entries(ZIEL)) { await home(); await p.waitForTimeout(350); const g = await p.evaluate(id => { const P = $(id).closest('.platz'); return P && P.dataset.g; }, id); if (g) { await p.locator('#' + Object.keys(GRUPPE).find(k => GRUPPE[k] === g)).tap({ force: true }); await p.waitForTimeout(300); } await p.locator('#' + id).tap({ force: true }); await p.waitForTimeout(500);
    const s = await p.evaluate(() => document.querySelector('.screen.on').id); ok(id + ' opens ' + scr + at, s === scr, s);
    if (scr === 'game') { await p.waitForTimeout(500); const r = await p.evaluate(() => { if (!$('ortBild').querySelector('.bg img')) return ['no picture']; const q = [...document.querySelectorAll('#stage button,#btnHome,#ppBtn')]; if (q.length < 3) return ['empty'];
      return q.filter(e => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !t || t.closest('button') !== e || b.left < -2 || b.right > innerWidth + 2 || b.bottom > innerHeight + 2; }).map(e => e.id || e.className); });
      ok(id + ': its own picture, everything free to touch' + at, !r.length, r); } }
  await p.context().close();
}
(async () => { const b = await chromium.launch(); await Promise.all([size(b, 1180, 820), size(b, 1024, 768, true), size(b, 820, 1180), size(b, 844, 390, true)]); await b.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0); })();

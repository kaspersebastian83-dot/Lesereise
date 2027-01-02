/* Tickling the unicorn empties the place: things jump back to the shelf one by one. Petting loses nothing, letters, stars and gifts stay.
   Run: node tests/kitzeln.js [folder for pictures]   (needs playwright with chromium; about half a minute) */
const { chromium } = require('playwright');
const HTML = require('fs').readFileSync(require('path').resolve(__dirname, '../index.html')); let PAGE; const BILD = process.argv[2];
const srv = require('http').createServer((q, a) => { const top = q.url === '/'; a.writeHead(top ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }); a.end(top ? HTML : ''); });
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
const RUHE = () => JSON.stringify([S.stars, S.level, S.streak, S.tr, S.lt, S.kiste, S.loot, S.nm, S.herd, S.farbe]);
async function open(b, w, h) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: BILD ? 2 : 1 })).newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', e => ok('no error on the page', false, String(e)));
  await p.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  await p.goto(PAGE); await p.evaluate(() => { playOne = () => wait(200); Object.assign(S, { herd: 6, stars: 321, level: 3, streak: 4, kiste: 6, tr: { A: 1, M: 1 }, lt: { A: [1, 1] }, farbe: { 0: 'rosa' } }); ALLADV.slice(0, 5).forEach(a => S.loot[a.id] = true); goHome(); });
  return p; }
/* a place with many things in it; returns how many can come off */
const voll = (p, o) => p.evaluate(o => { const D = PFL_T.filter(t => t.k === 'deko').map(t => t.id), d = k => [[120, 120], [150, 110], [95, 120], [70, 70], [165, 95], [140, 130], [110, 140], [85, 135]].map((q, n) => [D[n % D.length], ...q]).slice(0, k);
  S.deko = { 0: d(8), b0: d(3).map(q => [q[0], 105, 140]) }; S.beet = [['m', 4], ['e', 4], ['b', 3], ['m', 1]];
  S.stall = { 0: { w: 2, m: [['bett', -22, 16, 0], ['teddy', -22, 23, 0], ['kette', -25, 50, 0], ['bild', -30, 42, 0], ['lampe', 38, 17, 0], ['teppich', 0, 15, 0], ['pflanze', 30, 15, 0]] } };
  openPflege(0, o); if (o === 'bad') { PFL.enten = [50, 90, 150, 200]; PFL.schaum = [[100, 100, 10], [130, 110, 10]]; PFL.nass = [[90, 120]]; pflDraw(); }
  if (o === 'arzt') { Object.assign(PFL, { plast: [['pherz', 100, 110, 0], ['pstern', 130, 120, 20]], binde: true, fieber: false, hicks: false, bauch: false, dorn: false }); PFL.aua = [[100, 110]]; pflDraw(); pflGesund(); } save(); return pflTeile().length; }, o);
/* rub her: a real finger, back and forth; returns after n strokes */
async function reib(p, n, weit = .5) { const r = await p.evaluate(() => { const u = PFL.o === 'stall' ? document.querySelector('#pflUni svg.uni') : $('pflUni'), q = u.getBoundingClientRect(), b = []; for (let y = .3; y < .8; y += .04) for (let x = .3; x < .75; x += .04) { const X = q.left + q.width * x, Y = q.top + q.height * y, e = document.elementFromPoint(X, Y); if (e && e.closest('#pflUni') && !e.closest('.deko,.plast,.ente,.dorn')) b.push([X, Y]); } return [b[b.length >> 1], q.width, q.height]; });
  const [[x, y], w] = r; await p.mouse.move(x, y); await p.mouse.down(); for (let k = 0; k < n; k++) { await p.mouse.move(x + (k % 2 ? 1 : -1) * w * weit / 2, y, { steps: 4 }); await p.waitForTimeout(60); } return () => p.mouse.up(); }
async function ort(b, o, w, h) { const p = await open(b, w, h), at = ` ${o} (${w}x${h})`, n0 = await voll(p, o), ruhe = await p.evaluate(RUHE); await p.waitForTimeout(400); const n = () => p.evaluate(() => pflTeile().length); ok('full' + at, n0 >= 3, n0);
  for (let k = 0; k < 6; k++) await (await reib(p, 1, .15))(); ok('petting loses nothing' + at, await n() === n0, [n0, await n()]);
  const auf = await reib(p, 1); let k = 0; while (await n() > n0 - 2 && k++ < 30) { await auf(); await (await reib(p, 6))(); } await p.waitForTimeout(50); if (BILD) await p.screenshot({ path: `${BILD}/kitzeln_${o}_${w}.png` });
  const jetzt = await n(); await p.waitForTimeout(600); ok('whoever stops keeps the rest' + at, jetzt < n0 && await n() === jetzt && (n0 < 4 || jetzt > 0), [n0, jetzt]);
  const zu = await reib(p, 90); await zu(); await p.waitForTimeout(1100); const r = await p.evaluate(() => [pflTeile().length, document.querySelectorAll('.pflfly').length, !!PFL.d]); ok('tickled on: empty, nothing left hanging' + at, !r[0] && !r[1] && !r[2], r);
  ok('letters, stars, gifts as before' + at, ruhe === await p.evaluate(RUHE)); await p.evaluate(() => { save(); });
  const leer = await p.evaluate(o => o === 'wiese' ? !S.deko[0].length && S.deko.b0.length === 3 : o === 'baby' ? S.deko[0].length === 8 && !S.deko.b0.length : o === 'garten' ? S.beet.every(x => !x) && S.deko[0].length === 8 : o === 'stall' ? !S.stall[0].m.length && S.stall[0].w === 2 : o === 'bad' ? !PFL.enten.length && !PFL.schaum.length : !PFL.plast.length && !PFL.binde && PFL.heil && !pflLeid(), o); ok('only this place is empty' + at, leer);
  const t = { wiese: 'blume', baby: 'blume', bad: 'ente', garten: 'smoehre', stall: 'teddy', arzt: 'pherz' }[o]; await p.locator(`#pflShelf [data-t=${t}]`).tap(); await p.waitForTimeout(1000); ok('and she can start again' + at, await n() === 1); await p.context().close(); }
async function krank(b) { const p = await open(b, 1180, 820); await p.evaluate(() => { openPflege(0, 'arzt'); PFL.plast.push(['pherz', 100, 110, 0]); pflDraw(); }); const zu = await reib(p, 30); await zu(); ok('doctor: while she is ill the plaster stays', await p.evaluate(() => PFL.plast.length === 1 && PFL.aua.length > 0));
  await voll(p, 'wiese'); const z = await reib(p, 14); await p.evaluate(() => goHome()); await z(); await p.waitForTimeout(1200); ok('home while tickling: nothing hangs', await p.evaluate(() => PFL === null && !document.querySelector('.pflfly')));
  await voll(p, 'stall'); await p.evaluate(() => stuTipp(stuBett(), stuEl(stuBett()))); await p.waitForFunction(() => PFL.schlaf); const u = await reib(p, 40); await u(); ok('room: the first touch only wakes her', await p.evaluate(() => !PFL.schlaf && S.stall[0].m.length === 7)); await p.waitForTimeout(1200);
  const v = await reib(p, 90); await v(); await p.waitForTimeout(1200); ok('room: then it empties, the bed too', await p.evaluate(() => !S.stall[0].m.length && !PFL.schlaf && !$('pflUni').style.getPropertyValue('--sx')));
  await voll(p, 'wiese'); await p.evaluate(() => PFL.used.clear()); ok('full: the finger shows tickling', await p.waitForFunction(() => PFL.kz === 1, null, { timeout: 15000 }).then(() => true, () => false)); await p.context().close(); }
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); PAGE = `http://127.0.0.1:${srv.address().port}/`; const b = await chromium.launch(), jobs = [() => krank(b)]; for (const o of ['wiese', 'baby', 'bad', 'arzt', 'garten', 'stall']) jobs.push(() => ort(b, o, 1180, 820)); for (const o of ['wiese', 'garten', 'stall']) jobs.push(() => ort(b, o, 820, 1180));
  const run = async () => { let j; while ((j = jobs.shift())) await j().catch(e => ok('ran to the end', false, String(e).slice(0, 400))); }; await Promise.all([run(), run(), run(), run()]); await b.close(); console.log(bad ? bad + ' failed' : 'all fine'); process.exit(bad ? 1 : 0); })();

/* The family's own paintings (MAL): Eefje on the start screen and after a round covers nothing and takes no taps, every painting loads from the
   page itself, and the journey shows the painted sky only where it belongs.
   Run: node tests/mal-bilder.js   (needs playwright with chromium; a few seconds) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
async function size(b, w, h, hour) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(), at = ` (${w}x${h}${hour > 16 ? ', evening' : ''})`;
  p.on('pageerror', e => ok('no error on the page' + at, false, String(e)));
  await p.clock.install({ time: new Date(2027, 0, 2, hour) });
  await p.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  await p.goto(PAGE); await p.evaluate(() => { playOne = async () => { await wait(300); }; S.herd = 6; });
  /* Eefje on the screen: whole, loaded, and touching none of the others (a little air is taken off: the cut-out has empty corners) */
  const frei = sel => p.evaluate(async sel => { const e = document.querySelector('.screen.on .eefbild'); if (!e) return 'no Eefje'; await e.decode(); e.getAnimations().forEach(a => a.cancel()); const r = e.getBoundingClientRect(), out = [];
    if (r.left < -1 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight || r.width < 60) out.push(['not whole', r.left, r.top, r.right, r.bottom]);
    for (const s of sel) { const g = document.createRange(); g.selectNodeContents(document.querySelector(s)); const q = (s === '#doneStars' ? g : document.querySelector(s)).getBoundingClientRect(); if (r.left + 4 < q.right && r.right - 4 > q.left && r.top < q.bottom && r.bottom > q.top) out.push([s, r.left, r.right, q.left, q.right]); }
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (t === e) out.push('takes the tap'); return out.length ? out : ''; }, sel);
  let f = await frei(['#btnStart']); ok('start: Eefje waves, the button is free' + at, !f, f);
  for (const n of ['klatscht', 'huepft']) { await p.evaluate(n => { G = { mode: 'laute' }; finishRound(); eefBild('done', n); }, n); await p.waitForTimeout(150); f = await frei(['#btnDone', '#doneStars', '#ppBtn']); ok(`after a round: Eefje ${n}, nothing covered` + at, !f, f); }
  ok('only one Eefje' + at, await p.evaluate(() => document.querySelectorAll('#done .eefbild').length === 1));
  if (w === 1180) {
    ok('every painting loads from the page itself', await p.evaluate(async () => { for (const u of Object.values(MAL)) { if (!u.startsWith('data:')) return false; const i = new Image(); i.src = u; await i.decode(); } return true; }));
    const r = await p.evaluate(() => TRIPS.map(d => { const o = [d.id]; goHome(); trip = { uni: 0 }; startRide(d); o.push($('rideWorld').style.background.includes('url('), $('ride').classList.contains('gemalt')); arrive(d); o.push($('landWorld').style.background.includes('url('), $('land').classList.contains('gemalt')); stopScene(); qClear(); return o; }));
    const soll = { wiese: [false, true], schloss: [true, true] }; ok('journey: painted only where it belongs', r.every(([id, a, a2, c, c2]) => { const [x, y] = soll[id] || [false, false]; return a === x && a2 === x && c === y && c2 === y; }), r); }
  await p.context().close();
}
(async () => { const b = await chromium.launch(); await Promise.all([size(b, 1180, 820, 10), size(b, 1024, 768, 19), size(b, 820, 1180, 10), size(b, 844, 390, 10)]); await b.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0); })();

/* The four places to play with the unicorns: her room, rainbow flight, hide and seek, dance. Every one played through, left half-way,
   stopped by the 🚽, and wild fingers in all of them.
   Run: node tests/einhorn-spielorte.js   (needs playwright with chromium; under a minute) */
const { chromium } = require('playwright');
const HTML = require('fs').readFileSync(require('path').resolve(__dirname, '../index.html')); let PAGE;
/* over http: with file:// Chromium itself sometimes forgets localStorage on a reload */
const srv = require('http').createServer((q, a) => { const top = q.url === '/'; a.writeHead(top ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }); a.end(top ? HTML : ''); });
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
async function open(b, w = 1180, h = 820) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(); p.setDefaultTimeout(40000);
  p.on('pageerror', e => ok('no error on the page', false, String(e)));
  await p.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  await p.goto(PAGE); await prep(p); return p; }
const prep = p => p.evaluate(() => { window.LOG = []; playOne = k => { LOG.push(k); return new Promise(r => { const t = setTimeout(() => { curRes = null; r(); }, 300); curRes = () => { clearTimeout(t); curRes = null; r(); }; }); }; S.herd = 6; goHome(); });
const mid = async (p, sel) => { const r = await p.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
async function drag(p, a, c) { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, { steps: 4 }); await p.mouse.move(...c, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150); }

async function reihe(b, w, h) { const p = await open(b, w, h), at = ` (${w}x${h})`; await p.evaluate(() => openPflege(0)); await p.waitForFunction(() => $('ppBtn').getBoundingClientRect().width > 0);
  const frei = () => p.evaluate(() => { const L = [...document.querySelectorAll('#pflege .bar button,#pflOrte button,#ppBtn')].map(e => e.getBoundingClientRect()); let n = 0;
    L.forEach((a, i) => L.slice(i + 1).forEach(c => { const dx = (a.left + a.right - c.left - c.right) / 2, dy = (a.top + a.bottom - c.top - c.bottom) / 2; if (Math.hypot(dx, dy) < (a.width + c.width) / 2 - 1) n++; })); return [n, Math.min(...L.map(a => a.left)) >= 0 && Math.max(...L.map(a => a.right)) <= innerWidth, Math.min(...L.map(a => a.width))]; });
  let r = await frei(); ok('caring: all round buttons beside each other, big enough' + at, !r[0] && r[1] && (w < 1000 || r[2] > 104), r);
  const karten = () => p.evaluate(() => { const K = [...document.querySelectorAll('#pflKarten .pflkarte')], R = K.map(e => e.getBoundingClientRect());
    return [$('pflKarten').hidden ? 0 : K.length, R.every((q, i) => q.left >= 0 && q.right <= innerWidth && q.top >= $('ppBtn').getBoundingClientRect().bottom && q.bottom <= innerHeight && document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2).closest('button') === K[i])]; });
  const wahl = k => p.locator(`#pflOrte [data-o=${k}]`).tap();
  await wahl('spielen'); await p.waitForTimeout(700); let k = await karten(); ok('the rainbow shows the four places to play' + at, k[0] === 4 && k[1], k);
  await wahl('pflegen'); await p.waitForTimeout(700); k = await karten(); ok('the tree shows the six places to care' + at, k[0] === 6 && k[1], k);
  await wahl('pflegen'); k = await karten(); ok('the same button closes them' + at, k[0] === 0 && await p.evaluate(() => PFL.o === 'wiese'), k);
  const regal = () => p.evaluate(() => [...document.querySelectorAll('#pflShelf .pflt')].filter(b => b.offsetParent).map(b => b.dataset.t));
  for (const o of ['wiese', 'bad', 'arzt', 'baby', 'tee', 'garten', 'stall']) { await p.evaluate(o => openPflege(0, o), o); const a = await regal(), W = await p.locator('#pflWend').count(); if (W) await p.locator('#pflWend').tap(); const z = W ? await regal() : [], alle = await p.evaluate(o => PFL_T.filter(t => t.o.split(' ').includes(o)).map(t => t.id), o);
    ok(`shelf ${o}: at most five things at once, both halves together are everything` + at, a.length <= 5 && z.length <= 5 && [...a, ...z].sort().join() === alle.sort().join(), [a, z]); }
  await p.context().close(); }

async function stall(b) { const p = await open(b); await p.evaluate(() => openPflege(0, 'stall'));
  for (const id of ['bett', 'teddy', 'kette', 'bild', 'lampe', 'teppich', 'pflanze', 'mobile', 'farbe']) { await p.evaluate(id => { PFL.selbst = true; pflZeig({ id }); }, id); await p.locator(`#pflShelf [data-t=${id}]`).tap(); await p.waitForTimeout(700); }
  /* every thing flies for about half a second, longer on a busy computer: wait until all have landed, then count */
  const da = () => p.evaluate(() => [S.stall[0].m.length, S.stall[0].w, document.querySelectorAll('.pflfly').length]);
  await p.waitForFunction(() => LOG.includes('g_pfl_zimmer') && !PFL.flies.size && !document.querySelector('.pflfly')); let n = await da(); ok('room: everything stands, the wall is painted', n.join() === '8,1,0', n);
  await p.evaluate(() => { S.stall[0] = { w: 0, m: [] }; stuMal(); ['bett', 'teddy', 'kette', 'bild', 'lampe', 'teppich', 'pflanze', 'mobile', 'farbe'].forEach(id => { const t = PFL_T.find(t => t.id === id && t.o === 'stall'); pflZeig({ id }); const b = $('pflShelf').querySelector(`[data-t="${id}"]`); pflSelf(t, pflFly(t, ...centerOf(b)), b); }); });
  await p.waitForFunction(() => !PFL.flies.size && !document.querySelector('.pflfly')); n = await da(); ok('room: all nine at once, nothing gets lost', n.join() === '8,1,0', n);
  const X = id => p.evaluate(id => S.stall[0].m.find(d => d[0] === id).slice(), id), bett = await mid(p, '.spom[data-id=bett]');
  await drag(p, await mid(p, '.spom[data-id=teddy]'), [bett[0], bett[1] - 40]); let t = await X('teddy'), d = await X('bett'); ok('room: the teddy sits in the bed', t[2] === d[2] + 7, [t, d]);
  await drag(p, [bett[0] - 150, bett[1] + 105], [bett[0] - 50, bett[1] + 105]); const t2 = await X('teddy'), d2 = await X('bett'); ok('room: the bed moves, the teddy comes along', d2[1] > d[1] + 5 && Math.abs(t2[1] - t[1] - d2[1] + d[1]) < .01, [t, t2, d, d2]);
  await drag(p, await mid(p, '.spom[data-id=bild]'), [600, 600]); let q = await X('bild'); ok('room: a picture stays on the wall', q[2] >= 37, q);
  await drag(p, await mid(p, '.spom[data-id=lampe]'), [1000, 250]); q = await X('lampe'); ok('room: a lamp stays on the floor', q[2] <= 25, q);
  const g = await p.evaluate(() => { const r = document.querySelector('.spom[data-id=lampe]').getBoundingClientRect(); for (let y = r.top + 4; y < r.bottom; y += 8) for (let x = r.left + 4; x < r.right; x += 8) { const e = document.elementFromPoint(x, y); if (e && e.closest('.spom[data-id=lampe]')) return [x, y]; } return null; });      // the plant may stand in front of its middle
  ok('room: the lamp can still be grabbed behind the plant', g); await drag(p, g, await mid(p, '#pflShelf')); ok('room: back on the shelf', await p.evaluate(() => !S.stall[0].m.some(d => d[0] === 'lampe')));
  const v = await X('bild'); await p.touchscreen.tap(...await mid(p, '.spom[data-id=bild]')); await p.waitForTimeout(100); ok('room: a tap changes the picture', (await X('bild'))[3] === (v[3] + 1) % 4);
  await drag(p, [bett[0] - 50, bett[1] + 105], [bett[0] - 46, bett[1] + 105]); await p.waitForFunction(() => PFL.schlaf); ok('room: she sleeps in her bed', await p.evaluate(() => !!document.querySelector('.studecke')));
  const u = await mid(p, '#pflUni'); await p.touchscreen.tap(u[0], u[1]); await p.waitForTimeout(1200); ok('room: a tap wakes her', await p.evaluate(() => !PFL.schlaf && !document.querySelector('.studecke') && !$('pflUni').style.getPropertyValue('--sx')));
  await p.evaluate(() => { const e = PFL_T.find(t => t.id === 'bett'); stuRaum(); window.VOR = JSON.stringify(S.stall[0]); openPflege(1, 'stall'); }); ok('room: another unicorn has a room of her own', await p.evaluate(() => stuRaum().m.length === 0));
  for (let k = 0; k < 40; k++) await p.evaluate(k => { const t = PFL_T.filter(t => t.o === 'stall')[k % 9]; stuLeg(t, Math.random() * innerWidth, Math.random() * innerHeight, k % 2); }, k); ok('room: never overfull', await p.evaluate(() => S.stall[1].m.length <= STU_MAX && S.stall[1].m.filter(d => d[0] === 'bett').length === 1));
  const aus = await p.evaluate(() => [...document.querySelectorAll('.spom')].filter(e => { const r = e.getBoundingClientRect(), t = $('ppBtn').getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; return x < 0 || x > innerWidth || y < 60 || y > $('pflShelf').getBoundingClientRect().top || (x > t.left && y < t.bottom); }).map(e => e.dataset.id)); ok('room: everything can be reached', !aus.length, aus);
  const vor = await p.evaluate(() => VOR); await p.reload(); ok('room: tomorrow it is as she left it', await p.evaluate(v => JSON.stringify(S.stall[0]) === v, vor));
  await p.evaluate(() => { S.stall = { 0: { w: 99, m: [['quatsch', 1, 2, 3], ['bett', 'x', 2, 0], ['bild', 0, 45, 77], null] }, 3: null }; save(); }); await p.reload(); await prep(p); await p.evaluate(() => openPflege(0, 'stall')); ok('room: nonsense in the memory does no harm', await p.evaluate(() => stuRaum().m.length === 1 && stuRaum().w === 0 && document.querySelectorAll('.spom').length === 1)); await p.context().close(); }

async function flug(b) { const p = await open(b); await p.evaluate(() => openPflege(0, 'flug')); await p.waitForTimeout(800);
  await p.mouse.move(700, 300); await p.mouse.down(); await p.waitForTimeout(1500); let f = await p.evaluate(() => [PFL.f.x, PFL.f.y]); ok('flight: she comes to the finger', Math.abs(f[0] - 700) < 40 && Math.abs(f[1] - 300) < 40, f); await p.mouse.up();
  await p.evaluate(() => { const F = PFL.f; window.IV = setInterval(() => { if (PFL && PFL.f === F) F.st.push({ x: F.x + 60, y: F.y, c: '#fff', r: 0 }); }, 90); });
  await p.waitForFunction(() => PFL.f.fr.length === 3); ok('flight: three friends come along, never herself', await p.evaluate(() => { const k = PFL.f.fr.map(f => f.k); return new Set(k).size === 3 && !k.includes(0); }));
  await p.waitForFunction(() => LOG.includes('g_pfl_himmel')); await p.evaluate(() => clearInterval(IV)); await p.waitForFunction(() => PFL.f.fr.length === 0); ok('flight: after the party they fly on', true);
  await p.evaluate(() => $('ppBtn').click()); const a = await p.evaluate(() => PFL.f.t); await p.waitForTimeout(500); ok('flight: the 🚽 stops it', a === await p.evaluate(() => PFL.f.t)); await p.evaluate(() => ppZu()); await p.waitForTimeout(1200); ok('flight: and it goes on', a < await p.evaluate(() => PFL.f.t));
  await p.evaluate(() => { S.herd = 0; openPflege(0, 'flug'); PFL.f.n = 9; flgFang(PFL, { x: 1, y: 1 }); }); ok('flight: with no friend yet her foal comes', await p.evaluate(() => PFL.f.fr[0].k === -1)); await p.context().close(); }

async function such(b) { const p = await open(b); await p.evaluate(() => openPflege(0, 'such')); const T = k => p.evaluate(k => { const r = suEl(k).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, k);
  for (let n = 1; n <= 4; n++) { await p.waitForFunction(n => PFL.su.ph === 'such' && PFL.su.n === n, n); await p.waitForTimeout(700); const wo = await p.evaluate(() => PFL.su.wo);
    if (n < 3) { await p.touchscreen.tap(...await T((wo + 2) % 5)); await p.waitForTimeout(300); ok('hide and seek: somebody else looks out, nothing is wrong', await p.evaluate(() => PFL.su.ph === 'such' && !!document.querySelector('.gast2'))); }
    await p.touchscreen.tap(...await T(wo)); await p.waitForTimeout(200); ok('hide and seek: found, round ' + n, await p.evaluate(() => PFL.su.ph === 'da' && !!document.querySelector('.spov.raus'))); }
  ok('hide and seek: a new place every time', await p.waitForFunction(() => PFL.su.n === 5).then(() => true));
  await p.waitForFunction(() => PFL.su.ph === 'such'); await p.waitForFunction(() => PFL.su.rat >= 3); ok('hide and seek: help when she waits', await p.evaluate(() => LOG.includes('g_pfl_wo'))); await p.context().close(); }

async function tanz(b) { const p = await open(b); await p.evaluate(() => openPflege(0, 'tanz')); const L = ['stampf', 'drehen', 'steig', 'spring']; for (const k of L) await p.locator(`#pflShelf [data-t=${k}]`).tap(); await p.locator('#pflShelf [data-t=wackel]').tap();
  await p.waitForFunction(() => PFL.tz.ph === 'alle'); ok('dance: her four steps in her order, quick taps are kept', await p.evaluate(L => PFL.tz.tanz.join() === L.join(), L)); await p.waitForTimeout(300); ok('dance: all three dance', await p.evaluate(() => document.querySelectorAll('.tin.stampf').length === 3));
  await p.waitForFunction(() => PFL.tz.ph === 'frei'); ok('dance: praise, then the next dance may begin', await p.evaluate(() => LOG.join().endsWith('g_pfl_alle,g_pfl_bravo') && PFL.tz.tanz.length === 0 && !document.querySelector('.spoplatz .an')));
  await p.evaluate(() => { PFL.tz.still = 90; }); await p.waitForTimeout(700); const still = await p.evaluate(() => $('pflege').classList.contains('still')); await p.locator('#pflShelf [data-t=wackel]').tap(); ok('dance: the music rests when nobody plays, a tap starts it again', still && await p.evaluate(() => !$('pflege').classList.contains('still') && PFL.tz.still < 5)); await p.context().close(); }

/* wild fingers, other places, home at any moment */
async function wild(b, w, h) { const p = await open(b, w, h); const t0 = Date.now(); let n = 0; while (Date.now() - t0 < 30000) { await p.evaluate(n => {
      if (!PFL) { openPflege(Math.random() * 7 | 0, ['stall', 'flug', 'such', 'tanz'][n % 4]); return; } if (Math.random() < .012) return goHome(); if (Math.random() < .02) return openPflege(PFL.i, ['stall', 'flug', 'such', 'tanz', 'bad', 'tee', 'wiese'][Math.random() * 7 | 0]);
      const id = 3 + (Math.random() * 2 | 0), x = Math.random() * innerWidth, y = innerHeight * (.14 + Math.random() * .86), e = document.elementFromPoint(x, y); if (!e || !e.closest('#pflege') || e.closest('.bar')) return; const ev = (k, x, y) => new PointerEvent(k, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y });
      e.dispatchEvent(ev('pointerdown', x, y)); if (Math.random() < .6) for (let k = 0; k < 4; k++) window.dispatchEvent(ev('pointermove', Math.random() * innerWidth, Math.random() * innerHeight)); if (Math.random() < .85) window.dispatchEvent(ev(Math.random() < .1 ? 'pointercancel' : 'pointerup', Math.random() * innerWidth, Math.random() * innerHeight)); }, n++); await p.waitForTimeout(25); }
  await p.evaluate(() => goHome()); await p.waitForTimeout(1500); const r = await p.evaluate(() => [PFL === null, !$('pflSpiel').innerHTML, document.querySelectorAll('.pflfly').length, Object.values(S.stall).every(R => R.m.every(d => d.slice(1).every(Number.isFinite) && d[2] > 10 && d[2] < innerHeight / spoU())), JSON.stringify(S.stall)]); ok(`wild fingers: home is home, the rooms are whole (${w}x${h}, ${n} touches)`, r[0] && r[1] && !r[2] && r[3], r); await p.context().close(); }

(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); PAGE = `http://127.0.0.1:${srv.address().port}/`; const b = await chromium.launch();
  const nur = process.argv[2], jobs = [() => reihe(b, 1180, 820), () => stall(b), () => flug(b), () => such(b), () => tanz(b), () => reihe(b, 820, 1180), () => wild(b, 1180, 820), () => wild(b, 820, 1180)].filter(j => !nur || String(j).includes(nur)), run = async () => { let j; while ((j = jobs.shift())) await j().catch(e => ok('ran to the end', false, String(e).slice(0, 400))); };
  await Promise.all([run(), run(), run(), run()]); await b.close(); console.log(bad ? bad + ' failed' : 'all fine'); process.exit(bad ? 1 : 0); })();

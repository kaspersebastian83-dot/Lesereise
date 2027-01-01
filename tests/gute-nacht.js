/* Putting everybody to bed: every order, drag or tap, leaving half-way, the 🚽 stop, wild fingers, and what the play time does with it.
   Run: node tests/gute-nacht.js   (needs playwright with chromium; about a minute) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
async function open(b, hour, zeit, w = 1180, h = 820) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(); p.setDefaultTimeout(30000);
  p.on('pageerror', e => ok('no error on the page', false, String(e)));
  await p.addInitScript(([hour, zeit]) => { localStorage.setItem('funkelsLesereise.v1.zeit', zeit); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); Date.prototype.getHours = () => hour; }, [hour, zeit]);
  await p.goto(PAGE);
  await p.evaluate(() => { window.LOG = []; playOne = k => { LOG.push(k); return new Promise(r => { const t = setTimeout(() => { curRes = null; r(); }, 300); curRes = () => { clearTimeout(t); curRes = null; r(); }; }); }; goHome(); $('btnGute').click(); });
  return p;
}
const step = (p, s) => p.waitForFunction(s => GN && GN.step === s, s);
const mid = async (p, sel, fy = .6) => { const r = await p.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height * fy]; };
async function one(p, id, drag) {
  await step(p, 'wahl'); await p.touchscreen.tap(...await mid(p, '.gnf.' + id)); await done(p, id, drag); }
async function done(p, id, drag) {
  await step(p, 'decke'); await p.waitForTimeout(900); const [x, y] = await mid(p, '.gnf.' + id);
  if (drag) { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y - 40, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(150);
    const c = await p.evaluate(() => [GN.step, GN.c]); ok(id + ': the blanket stays where she let go', c[0] === 'decke' && c[1] > 0 && c[1] < .55, c);
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y - 500, { steps: 6 }); await p.mouse.up(); } else await p.touchscreen.tap(x, y);
  await step(p, 'kuss'); await p.touchscreen.tap(x, y); await p.waitForFunction(id => GN.schlaf.has(id) && GN.F.find(f => f.id === id).el.classList.contains('schlaeft'), id); }

async function ganz(b, hour, zeit, order, drag) {
  const at = ` (${hour} h)`, p = await open(b, hour, zeit); for (const id of order) await one(p, id, drag); await done(p, 'ehfje', drag);
  await step(p, 'licht'); await p.touchscreen.tap(...await mid(p, '.gnf.boris')); await p.waitForTimeout(200); ok('a sleeping friend only snuffles' + at, await p.evaluate(() => GN.step === 'licht'));
  await p.touchscreen.tap(...await mid(p, '#gnLampe', .3)); await p.waitForFunction(() => $('gute').classList.contains('zu'));
  if (hour >= 17) { await p.waitForFunction(() => zAn && !$('schlaf').hidden); const z = await p.evaluate(() => [Z.p, Z.gn, GN === null, Z.used < 200]); ok('evening: the night picture, only a grown-up wakes it' + at, z[0] === 'schlaf' && z[1] && z[2] && z[3], z);
    await p.evaluate(() => zFrage()); const n = await p.evaluate(() => String(eval(document.querySelector('.zsum').textContent.split('=')[0]))); for (const d of n) await p.locator(`[data-n="${d}"]`).click();
    const t = await p.evaluate(() => document.querySelector('.zwahl').textContent); ok('the time left is offered' + at, /Noch (19|20) Minuten/.test(t), t); await p.locator('.zwahl .pri').first().click();
    await p.waitForFunction(() => !zAn && $('schlaf').hidden); ok('awake again, flag gone' + at, await p.evaluate(() => Z.p === '' && !Z.gn && Z.bis >= 19 * 60)); }
  else { await step(p, 'ende'); await p.waitForTimeout(300); await p.locator('#gnWach').click(); ok('daytime: the sun wakes it' + at, await p.evaluate(() => $('home').classList.contains('on') && GN === null && !zAn)); }
  const log = await p.evaluate(() => LOG.filter(k => /_gn$|sterne|buch/.test(k)).join(' ')); ok('everybody hears goodnight, in her order' + at, log === [...order, 'ehfje'].map(i => `gn_${i}_gn`).join(' ') + ' gn_sterne gn_buch', log);
  await p.context().close(); }
/* nobody touches anything: it goes on by itself */
async function allein(b) { const p = await open(b, 12, '{"min":0}', 820, 1180);
  await p.evaluate(() => setInterval(() => { if (GN && GN.still > .4 && GN.still < 23) GN.still = 23.5; }, 100));
  await p.waitForFunction(() => GN && GN.step === 'ende', null, { timeout: 150000 }); ok('by itself to the end', await p.evaluate(() => GN.schlaf.size === GN_WER.length)); await p.context().close(); }
/* leaving at any moment, coming back, the 🚽 in between, twenty wild taps a second */
async function wild(b) { const p = await open(b, 12, '{"min":0}');
  await one(p, 'socke', false); await p.evaluate(() => goHome()); await p.waitForTimeout(2500);
  ok('left half-way: nothing goes on', await p.evaluate(() => { const n = LOG.length; return GN === null && $('home').classList.contains('on') && !$('gnWelt').innerHTML && n === LOG.length; }));
  await p.evaluate(() => $('btnGute').click()); await step(p, 'wahl'); ok('she starts afresh', await p.evaluate(() => GN.schlaf.size === 0));
  await p.touchscreen.tap(...await mid(p, '.gnf.einhorn')); await p.evaluate(() => $('ppBtn').click()); await p.waitForTimeout(1800);
  ok('🚽 holds everything', await p.evaluate(() => HALT.on && GN.step === 'los')); await p.evaluate(() => ppZu()); await step(p, 'decke'); ok('and it goes on from there', await p.evaluate(() => GN.cur.id === 'einhorn'));
  const t0 = Date.now(); let n = 0; while (Date.now() - t0 < 90000 && !await p.evaluate(() => $('gute').classList.contains('buch'))) { await p.evaluate(() => { const x = Math.random() * innerWidth, y = innerHeight * (.15 + .85 * Math.random()), t = document.elementFromPoint(x, y); if (t && t.closest('#gnRahmen')) ['pointerdown', 'pointerup'].forEach(k => t.dispatchEvent(new PointerEvent(k, { bubbles: true, pointerId: 5, clientX: x, clientY: y }))); }); n++; await p.waitForTimeout(50); }
  ok('wild taps: everybody sleeps, each once', await p.evaluate(() => GN && GN.schlaf.size === GN_WER.length && LOG.slice(LOG.lastIndexOf('gn_start')).filter(k => k.endsWith('_gn')).length === GN_WER.length), n); await p.context().close(); }
/* the page in the book: its own chapter, the bookmark leads there (also when she had laid it elsewhere before), and she comes back into the book */
async function buch(b) { const p = await open(b, 12, '{"min":0}');
  await p.evaluate(() => { S.seen.book = S.seen.bnav = true; S.herd = 3; S.bmk = 'eefje'; S.bmkNew = 'silvester'; window.NEU = bmkKey() === bNewest(); S.bmk = 'gute'; S.bmkNew = bNewest(); openBook(0, 'back'); }); await p.waitForTimeout(500);
  ok('book: a new page takes the bookmark, the contents page shows where it lies', await p.evaluate(() => NEU && /Alle ins Bett/.test(document.querySelector('.tbm').textContent)));
  await p.locator('#bmk').tap({ position: { x: 8, y: 30 }, force: true }); await p.waitForFunction(() => bKey(bItems()[BOOK.i]) === 'gute' && !BOOK.busy); ok('book: the bookmark leads to it', await p.evaluate(() => bChapOf(BOOK.i).c.id === 'gutenacht' && LOG.includes('t_gute_titel')));
  const tap = async () => { const r = await p.locator('#bookWrap').boundingBox(); await p.touchscreen.tap(r.x + r.width * .7, r.y + r.height * .5); await step(p, 'wahl'); };
  await tap(); await p.locator('#btnGuteHome').tap(); await p.waitForTimeout(300); ok('book: 🏠 goes back to the page', await p.evaluate(() => GN === null && $('bookScr').classList.contains('on') && bKey(bItems()[BOOK.i]) === 'gute' && !S.tales.gute));
  await p.waitForTimeout(500); await tap(); await p.evaluate(() => { GN.F.forEach(f => GN.schlaf.add(f.id)); gnBuch(); }); await step(p, 'ende'); await p.locator('#gnWach').click(); await p.waitForTimeout(300);
  ok('book: after the end the star is on the page', await p.evaluate(() => $('bookScr').classList.contains('on') && !!document.querySelector('.pgR .done'))); await p.context().close(); }
/* the play time runs out in the middle */
async function zeitUm(b) { const p = await open(b, 12, JSON.stringify({ min: 10, used: 595, bis: 600, nach: 0, p: '', day: '' }));
  await p.evaluate(() => { Z.used = 599; Z.bis = 600; Z.p = 'warn'; ZL.sag = 0; }); await one(p, 'boris', false); await p.waitForTimeout(1500);
  ok('time is up: she may finish', await p.evaluate(() => !zAn && !!GN && Z.used > 600)); await p.evaluate(() => { Z.used = Z.bis + 301; }); await p.waitForFunction(() => zAn && GN === null); ok('but not for ever', true); await p.context().close(); }
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  await Promise.all([ganz(b, 19, '{"min":20}', ['boris', 'janneke', 'socke', 'eltern', 'einhorn', 'teddy'], true), ganz(b, 12, '{"min":0}', ['teddy', 'einhorn', 'eltern', 'boris', 'janneke', 'socke'], false), allein(b), wild(b), zeitUm(b), buch(b)]);
  await b.close(); console.log(bad ? bad + ' FAIL' : 'all ok'); process.exit(bad ? 1 : 0); })();

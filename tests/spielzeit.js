/* Play time: warning, soft ending, night picture, sum, more time, done for today, next day, reload.
   Run: node tests/spielzeit.js [folder for pictures]   (needs playwright with chromium) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html'), PIC = process.argv[2];
let bad = 0; const errors = [];
const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
(async () => {
  const b = await chromium.launch();
  async function open(z, size) {
    const c = await b.newContext({ viewport: size || { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 2 }), p = await c.newPage(); p.setDefaultTimeout(10000);
    p.on('pageerror', e => errors.push(String(e)));
    await p.addInitScript(z => { if (z && !localStorage.getItem('funkelsLesereise.v1.zeit')) localStorage.setItem('funkelsLesereise.v1.zeit', JSON.stringify(z)); }, z);
    await p.goto(PAGE);
    p.stub = () => p.evaluate(() => { window.LOG = []; window.realPlay = playOne; playOne = async k => { if (zAn) return wait(300); LOG.push(k); await wait(30); }; zSay = async k => { LOG.push(k); return true; };
      S.seen = { laute: true, anlaut: true, malen: true, book: true, bnav: true }; S.herd = 6; });
    p.z = () => p.evaluate(() => ({ ...Z, an: zAn, scr: document.querySelector('.screen.on').id, night: !$('schlaf').hidden, log: LOG }));
    p.left = s => p.evaluate(s => { Z.used = Z.bis - s; }, s);
    await p.stub(); return p; }
  const sleeping = p => p.waitForFunction(() => zAn && !$('schlaf').hidden, null, { timeout: 8000 }).then(() => true, () => false);
  const hold = async p => { const m = await p.locator('#zMond').boundingBox(); await p.mouse.move(m.x + m.width / 2, m.y + m.height / 2); await p.mouse.down(); await p.waitForTimeout(1800); await p.mouse.up(); };
  const solve = async (p, wrong) => { const t = await p.locator('.zsum').innerText(), [x, y] = t.match(/\d+/g).map(Number); for (const d of String(wrong ? 99 : x + y)) await p.locator(`.ztast [data-n="${d}"]`).click(); };
  const pic = (p, n) => PIC ? p.screenshot({ path: `${PIC}/${n}.png` }) : null;

  /* the parts do not depend on each other and run at the same time */
  const parts = [async () => {
  let p = await open(), z = await p.z();
  ok('20 minutes by default', z.min === 20 && z.bis === 1200 && !z.an, z);
  await p.waitForTimeout(900); ok('start screen does not count', (await p.z()).used === 0);

  /* a letter task: warning, time up, she finishes it, then sleep */
  await p.evaluate(() => { startRound('laute'); }); await p.waitForTimeout(1300);
  z = await p.z(); ok('counts while playing', z.used > .5 && z.used < 3, z);
  await p.left(100); await p.waitForTimeout(2600); await pic(p, 'warnung');
  z = await p.z(); ok('Ulla yawns once', z.p === 'warn' && z.log.filter(k => k === 'z_muede').length === 1, z);
  await p.left(0); await p.waitForTimeout(1500); z = await p.z(); ok('time up: the letter may be finished', z.p === 'aus' && !z.an && z.scr === 'game', z);
  await p.evaluate(() => { correct(null); }); ok('asleep after the letter', await sleeping(p));
  await p.waitForTimeout(2500); await pic(p, 'nacht');
  z = await p.z(); ok('star is counted, asleep', z.p === 'schlaf' && await p.evaluate(() => S.stars === 1), z);
  await p.mouse.click(300, 600); await p.waitForTimeout(100); ok('tap on the night: psst', (await p.z()).log.includes('z_psst'));
  ok('Elternbereich cannot open meanwhile', await p.evaluate(() => { openParent(); return !$('parent').classList.contains('on'); }));
  await p.mouse.click(1000, 120); await p.waitForTimeout(300); ok('short tap on the moon does nothing', await p.locator('#zFrage').isHidden());

  await p.reload(); await p.stub(); ok('still asleep after reopening', await sleeping(p));
  await hold(p); await pic(p, 'aufgabe'); await solve(p, true); ok('wrong answer: still locked', (await p.locator('.zbox').innerText()).includes('stimmt nicht') && (await p.z()).an);
  await solve(p); await pic(p, 'auswahl'); await p.locator('[data-m="5"]').click(); await p.waitForTimeout(3000);
  z = await p.z(); ok('5 more minutes', !z.an && !z.night && z.bis === 300 && z.p === '' && z.scr === 'start', z);

  }, async () => {
  /* the last letter of a round leads to the new friend first */
  let p = await open(), z;
  await p.evaluate(() => { startRound('laute'); G.i = S.roundLen - 2; }); await p.left(0); await p.waitForTimeout(2000);
  if ((await p.z()).p !== 'aus') await p.waitForTimeout(1500);
  await p.evaluate(() => { correct(null); }); await p.waitForTimeout(1500); z = await p.z(); ok('last letter of the round still comes', !z.an && z.scr === 'game', z);
  await p.evaluate(() => { correct(null); }); await p.waitForTimeout(1500); z = await p.z(); ok('round is celebrated', z.scr === 'done' && !z.an, z);
  await p.locator('#btnDone').click({ force: true }); await p.waitForTimeout(600); ok('new friend is shown', (await p.z()).scr === 'story'); await p.evaluate(() => storyNext());
  ok('then sleep', await sleeping(p));

  /* done for today, reload, next day */
  await hold(p); await solve(p); await p.locator('[data-m="0"]').click(); z = await p.z(); ok('done for today', z.p === 'fertig' && z.an, z); await p.waitForTimeout(400); await pic(p, 'fertig');
  await p.reload(); await p.stub(); ok('done for today survives reopening', await sleeping(p));
  await p.evaluate(() => { Z.day = '2020-1-1'; }); await p.waitForTimeout(900); z = await p.z(); ok('next day starts by itself with full time', !z.an && !z.night && z.bis === 1200 && z.used < 2, z);

  }, async () => {
  /* a story: may be finished, back on the book it is time; the limit holds */
  let p = await open(), z;
  await p.evaluate(() => openBook(null, 'back')); await p.evaluate(() => startTale(BETT2)); await p.left(0); await p.waitForTimeout(3000);
  z = await p.z(); ok('story goes on after the end', z.scr === 'tale' && z.p === 'aus' && !z.an, z);
  await p.evaluate(() => { zSave(); }); const nach = (await p.z()).nach; ok('extra time counts', nach > 0, nach);
  await p.evaluate(() => taleShelf()); ok('asleep back on the book', await sleeping(p));
  await hold(p); await solve(p); await p.locator('[data-m="15"]').click(); await p.waitForTimeout(3200); z = await p.z(); ok('wakes on the book', z.scr === 'bookScr' && !z.an && z.bis === 900, z);
  await p.evaluate(() => startTale(BETT2)); await p.left(0); await p.waitForTimeout(3000); await p.evaluate(() => { Z.nach = ZNACH; }); ok('story ends after 5 extra minutes at the latest', await sleeping(p));
  /* a night nobody answered is still there the next day, with the full time on offer */
  await p.evaluate(() => { Z.day = '2020-1-1'; }); await p.waitForTimeout(900); ok('unanswered night stays', (await p.z()).an);
  await hold(p); await solve(p); await p.locator('[data-m="20"]').click(); await p.waitForTimeout(3000); ok('new day, 20 minutes', (await p.z()).bis === 1200);

  }, async () => {
  /* free play, hub, trip */
  let p = await open(), z;
  await p.evaluate(() => { goHome(); openPflege(0); }); await p.left(0); ok('unicorn care falls asleep', await sleeping(p));
  await p.evaluate(() => { zNeu(); zZu(); trip = { uni: 0 }; startRide(TRIPS[0]); }); await p.left(0); await p.waitForTimeout(3000); z = await p.z(); ok('ride goes on', z.scr === 'ride' && !z.an, z);

  /* closing the game while the extra time runs */
  await p.evaluate(() => { zSave(); }); await p.reload(); await p.stub(); ok('closing during the extra time does not help', await sleeping(p));
  /* parent area */
  await p.evaluate(() => { zNeu(); zZu(); goHome(); openParent(); }); await p.locator('#pZeit [data-v="10"]').click(); await pic(p, 'eltern'); z = await p.z(); ok('10 minutes', z.min === 10 && z.bis === 600, z);
  await p.waitForTimeout(900); ok('parent area does not count', (await p.z()).used === 0);
  await p.locator('#pZeit [data-v="0"]').click(); await p.evaluate(() => goHome()); await p.evaluate(() => { Z.used = 9999; }); await p.waitForTimeout(900); ok('off is off', !(await p.z()).an);
  /* broken storage */
  p = await open({ min: 'x', used: -5, bis: null, p: 'quatsch', day: 7 }); z = await p.z(); ok('broken entry is ignored', z.min === 20 && z.used === 0 && z.bis === 1200 && !z.an, z);
  }, ...[['handy-quer', 740, 360], ['handy-hoch', 390, 844], ['ipad-hoch', 820, 1180]].map(([n, w, h]) => async () => {   // small screens
  const p = await open({ min: 20, used: 1200, bis: 1200, nach: 0, p: 'schlaf', day: 'x' }, { width: w, height: h }); await sleeping(p); await p.waitForTimeout(2300); await pic(p, n); await hold(p);
    const box = await p.locator('.zbox').boundingBox(); ok(n + ': sum fits', box && box.y >= 0 && box.y + box.height <= h && box.x >= 0 && box.x + box.width <= w && await p.evaluate(() => { const e = document.querySelector('.zbox'); return e.scrollHeight <= e.clientHeight + 1; }), box); await pic(p, n + '-aufgabe'); })];
  await Promise.all(parts.map(f => f().catch(e => { bad++; console.log('FAIL', String(e).slice(0, 400)); })));
  ok('no script errors', !errors.length, errors);
  await b.close(); process.exit(bad ? 1 : 0);
})();

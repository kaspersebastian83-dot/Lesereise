/* Ulla's greeting is the only recording that plays at the start; the second audio element (toilet button, reminder) is unlocked later.
   Run: node tests/start-ton.js   (needs playwright with chromium) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..');
const srv = require('http').createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream' }); r.end(e ? '' : d); }); });
let bad = 0; const ok = (n, v, i) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(i)); };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const open = async pipi => { const c = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
    await p.addInitScript(pipi => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', JSON.stringify(pipi)); localStorage.setItem('funkelsLesereise.v1', '{"seen":{"book":true,"bnav":true}}');
      window.PL = []; const P = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { PL.push([this === AUD ? 'AUD' : 'PAUD', this.src.startsWith('blob:') ? 'silent' : this.src.split('/').pop()]); return P.call(this); }; }, pipi);
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForTimeout(800); const q = await p.locator('#btnStart').boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2);
    await p.waitForFunction(() => PL.some(x => /^b_hallo/.test(x[1]))); return p; };
  const pl = p => p.evaluate(() => PL);
  await Promise.all([async () => {
    const p = await open({ min: 0 }); await p.waitForTimeout(1500); let l = await pl(p);
    ok('start: only the one element plays', l.every(x => x[0] === 'AUD') && await p.evaluate(() => !PAUD.src && !AUD.paused), l);
    await p.locator('#ppBtn').dispatchEvent('pointerdown'); const q = await p.locator('#ppBtn').boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); await p.waitForTimeout(1200);
    ok('toilet button: the call is spoken, the greeting waits', await p.evaluate(() => PV.on && PV.frei && !PAUD.paused && PAUD.currentTime > .2 && /pp_ruf/.test(PAUD.src) && AUD.paused), await pl(p)); ok('no page errors', !p.errs.length, p.errs);
  }, async () => {
    const p = await open({ min: 30, last: 0 }); await p.evaluate(() => { stopAll(); BOOK.run++; clearTimeout(BOOK.idle); PV.spiel = 100; }); await p.waitForTimeout(300); await p.touchscreen.tap(5, 400); await p.waitForTimeout(300);
    ok('a quiet tap before the first question unlocks the second element', await p.evaluate(() => PV.frei), await pl(p));
    await p.evaluate(() => { stopAll(); BOOK.run++; clearTimeout(BOOK.idle); PV.spiel = 200; }); let on = false;      // polled from outside: the page's own timers stand still while it asks
    for (let k = 0; k < 60 && !on; k++) { await new Promise(r => setTimeout(r, 200)); on = await p.evaluate(() => PV.on && /pp_frage/.test(PAUD.src) && PAUD.currentTime > .2); }
    ok('the question is spoken without a tap', !!on, await pl(p)); ok('no page errors (2)', !p.errs.length, p.errs);
  }].map(f => f()));
  await b.close(); srv.close(); console.log(bad ? bad + ' failed' : 'all fine'); process.exit(bad ? 1 : 0);
})();

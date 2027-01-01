/* "Ich muss mal!": the world stands still and goes on where it was, call, stickers, reminder, button on every screen.
   Run: node tests/bescheid-sagen.js [folder for pictures]   (needs playwright with chromium) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..'), PIC = process.argv[2]; let PAGE;
/* over http: on file:// Chromium shows an init script an empty storage after a reload */
const srv = require('http').createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(e ? '' : d); }); });
let bad = 0; const errors = [];
const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); PAGE = `http://127.0.0.1:${srv.address().port}/index.html`;
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  async function open(pp, size, zeit) {
    const c = await b.newContext({ viewport: size || { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: PIC ? 2 : 1 }), p = await c.newPage(); p.setDefaultTimeout(10000);
    p.on('pageerror', e => errors.push(String(e)));
    await p.addInitScript(([pp, zeit]) => { localStorage.setItem('funkelsLesereise.v1.zeit', JSON.stringify(zeit || { min: 0 })); if (pp && !localStorage.getItem('funkelsLesereise.v1.pipi')) localStorage.setItem('funkelsLesereise.v1.pipi', JSON.stringify(pp)); }, [pp, zeit]);
    await p.goto(PAGE);
    p.stub = () => p.evaluate(() => { window.LOG = []; window.realPlay = playOne; playOne = async () => { await wait(300); }; ppSay = async k => { LOG.push(k); return true; };
      S.seen = { laute: true, anlaut: true, malen: true, book: true, bnav: true }; S.herd = 6; });
    p.st = () => p.evaluate(() => ({ on: PV.on, halt: HALT.on, st: PP.st.length, last: PP.last, scr: document.querySelector('.screen.on').id, open: !$('pipi').hidden, log: LOG }));
    p.zu = () => p.waitForFunction(() => !PV.on && !HALT.on, null, { timeout: 8000 });
    p.stern = async (ms = 1700) => { const m = await p.locator('#ppStern').boundingBox(); await p.mouse.move(m.x + m.width / 2, m.y + m.height / 3); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); };
    await p.stub(); return p; }
  const pic = (p, n) => PIC ? p.screenshot({ path: `${PIC}/${n}.png` }) : null;

  const parts = [async () => {      // stop and go on
    const p = await open({ min: 0 });
    const r = await p.evaluate(async () => { const raw = ms => new Promise(r => HALT.timer(r, ms)), o = { iv: 0, raf: 0, to: 0, late: 0, gone: 0 }; const n0 = now();
      setTimeout(() => o.to = now() - n0, 600); const g = setTimeout(() => o.gone = 1, 700); setInterval(() => o.iv++, 50); const f = () => { o.raf++; requestAnimationFrame(f); }; f();
      const d = document.body.appendChild(document.createElement('div')); let fin = 0; const a = d.animate([{ opacity: 0 }, { opacity: 1 }], 1000); a.onfinish = () => fin = 1;
      await raw(300); HALT.stop(); const h = { iv: o.iv, raf: o.raf, n: now(), a: a.currentTime }; setTimeout(() => o.late = 1, 100); clearTimeout(g); await raw(1200);
      const still = { iv: o.iv - h.iv, raf: o.raf - h.raf, n: now() - h.n, a: a.currentTime - h.a, to: o.to, late: o.late, fin }; HALT.go(); await raw(1000); return { still, end: { ...o, fin, moved: o.iv > h.iv + 5 && o.raf > h.raf + 5 } }; });
    ok('timers, frames, animations and the clock stand still', !r.still.iv && !r.still.raf && r.still.n === 0 && Math.abs(r.still.a) < 150 && !r.still.to && !r.still.late && !r.still.fin, r.still);
    ok('and go on where they were', r.end.moved && r.end.to >= 590 && r.end.to < 800 && r.end.late && !r.end.gone && r.end.fin, r.end);
    const s = await p.evaluate(async () => { const raw = ms => new Promise(r => HALT.timer(r, ms)), n = 8000 * 2, B = new Uint8Array(44 + n).fill(128), v = new DataView(B.buffer), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
      setClip('z_wach', new Blob([B], { type: 'audio/wav' })); let done = 0; realPlay('z_wach').then(() => done = 1); await raw(700); HALT.stop(); const t = AUD.currentTime; await raw(2500); const x = { t, same: Math.abs(AUD.currentTime - t) < .1, paused: AUD.paused, done }; HALT.go(); await raw(600); x.on = !AUD.paused && !done; await raw(1800); x.end = done;
      done = 0; HALT.stop(); realPlay('z_wach').then(() => done = 1); await raw(600); x.held = AUD.paused && !done; HALT.go(); await raw(2700); x.later = done; return x; });
    ok('the recording waits in the middle and is spoken to its end', s.t > .2 && s.same && s.paused && !s.on === false && s.end, s); ok('a recording that starts meanwhile waits too', s.held && s.later, s);
  }, async () => {      // a story, stickers
    const p = await open({ min: 0 }); let z;
    await p.evaluate(() => startTale(BETT2)); await p.waitForTimeout(1500); await p.evaluate(() => { window.T0 = [tale, TB]; }); await pic(p, 'knopf-geschichte');
    await p.locator('#ppBtn').click(); await p.waitForTimeout(700); z = await p.st(); ok('the unicorn calls and praises telling', z.on && z.halt && z.scr === 'tale' && z.log.join() === 'pp_ruf,pp_super', z); await pic(p, 'ruf');
    await p.stern(400); ok('short tap on the star does nothing', await p.locator('#ppEltern').isHidden());
    await p.locator('#ppWeiter').click(); await p.zu(); z = await p.st(); ok('tapped for fun: back at once, no sticker, the story is the same', !z.open && !z.st && !z.last && z.scr === 'tale' && !z.log.includes('pp_da') && await p.evaluate(() => T0[0] === tale && T0[1] === TB), z);
    await p.locator('#ppBtn').click(); await p.stern(); await pic(p, 'eltern-wahl'); await p.locator('[data-p=gp]').click(); await p.waitForTimeout(500); await pic(p, 'sticker-wahl');
    await p.locator('.ppwahl').first().click({ force: true }); await p.waitForTimeout(300); await p.locator('.ppwahl').nth(1).click({ force: true }); await p.waitForTimeout(900); await pic(p, 'album'); z = await p.st(); ok('told and tried: two stickers', z.st === 2 && z.log.includes('pp_gesagt'), z);
    await p.locator('#ppWeiter').click(); await p.zu(); z = await p.st(); ok('welcome back, story goes on', z.log.includes('pp_da') && z.scr === 'tale' && z.last > 0, z);
    await p.reload(); await p.stub(); ok('stickers are kept', (await p.st()).st === 2);
    await p.evaluate(() => { PP.st = PPS.slice(0, 12); goHome(); }); await p.waitForTimeout(500); await p.locator('#ppBtn').click(); ok('full page', await p.locator('#ppAlbum .da').count() === 12); await p.stern(); await p.locator('[data-p=p]').click(); await p.locator('.ppwahl').first().click({ force: true }); ok('then a new page', await p.locator('#ppAlbum .da').count() === 1 && (await p.st()).log.includes('pp_probiert'));
  }, async () => {      // reminder
    const p = await open({ min: 60, last: Date.now() - 61 * 6e4 }); let z;
    await p.evaluate(() => goHome()); await p.waitForTimeout(2200); ok('no question right after the start', !(await p.st()).on);
    await p.evaluate(() => { PV.spiel = 310; });      /* no tap since the start: it asks two minutes later than after a tap */ await p.waitForTimeout(2600); z = await p.st(); ok('the unicorn asks', z.on && z.log.includes('pp_frage'), z); await pic(p, 'wecker');
    await p.locator('#ppWeiter').click(); await p.zu(); z = await p.st(); ok('no is fine', z.log.includes('pp_nein') && !z.open && z.scr === 'home', z); await p.waitForTimeout(2500); ok('and it does not ask again', !(await p.st()).on);
    await p.evaluate(() => { PP.last = 1; }); await p.waitForTimeout(2600); await p.locator('#ppJa').click({ force: true }); await p.waitForTimeout(300); ok('yes: it calls', (await p.st()).log.includes('pp_ruf')); await p.evaluate(() => ppZu()); await p.zu();
    await p.evaluate(() => { PP.last = 1; PP.min = 0; PV.still = 0; }); await p.waitForTimeout(2300); ok('off is off', !(await p.st()).on);
    await p.evaluate(() => { PP.min = 60; PP.last = 1; PV.still = 0; ZL.finger.add(9); }); await p.waitForTimeout(2300); ok('not while a finger is down', !(await p.st()).on); await p.evaluate(() => { PP.last = Date.now(); ZL.finger.clear(); });
    await p.evaluate(() => openParent()); await p.waitForTimeout(500); ok('no button in the parent area', await p.locator('#ppBtn').isHidden()); await p.locator('#pPipi').scrollIntoViewIfNeeded(); await pic(p, 'elternbereich');
    await p.locator('#pPipiMin [data-v="90"]').click(); await p.locator('#pPipi [data-k="0"]').click(); await p.evaluate(() => goHome()); await p.waitForTimeout(500); ok('settings', await p.locator('#ppBtn').isHidden() && await p.evaluate(() => PP.min === 90 && JSON.parse(localStorage.getItem(PPK)).knopf === false));
    const q = await open({ min: 'x', knopf: 7, last: 9e15, st: ['<b>', '🦄', 3] }); ok('broken entry is ignored', await q.evaluate(() => PP.min === 120 && PP.knopf && PP.last === 0 && PP.st.join() === '🦄'));
    /* with the play time: it does not run meanwhile, and there is no button at night */
    const r = await open({ min: 0 }, null, { min: 20 }); await r.evaluate(() => { zSay = async () => true; goHome(); }); await r.waitForTimeout(900); await r.locator('#ppBtn').click(); const u = await r.evaluate(() => Z.used); await r.waitForTimeout(1500); ok('play time stands still', await r.evaluate(() => Z.used) === u); await r.evaluate(() => ppZu()); await r.zu(); await r.waitForTimeout(900); ok('and runs again', await r.evaluate(() => Z.used) > u);
    await r.evaluate(() => { Z.used = Z.bis; }); await r.waitForFunction(() => zAn); await r.waitForTimeout(500); ok('no button at night', await r.locator('#ppBtn').isHidden());
  }, ...[['ipad', 1180, 820], ['ipad-hoch', 820, 1180], ['handy', 740, 360], ['handy-hoch', 390, 844]].map(([n, w, h]) => async () => {      // the button is free on every screen
    const p = await open({ min: 0 }, { width: w, height: h });
    const go = { home: () => goHome(), laute: () => startRound('laute'), malen: () => startRound('malen'), reim: () => startRound('reim'), trommel: () => startRound('trommel'), meadow: () => { goHome(); $('btnMeadow').click(); }, pflege: () => { goHome(); openPflege(0); }, trip: () => { goHome(); $('btnTrip').click(); }, chest: () => tripChest(), ride: () => { trip = { uni: 0 }; startRide(TRIPS[0]); }, book: () => { trip = null; openBook(null, 'back'); }, tale: () => startTale(BETT2) };
    for (const k in go) { await p.evaluate(`(${go[k]})()`); await p.waitForTimeout(1300);
      const r = await p.evaluate(() => { const B = $('ppBtn'), a = B.getBoundingClientRect(), hit = [...document.querySelectorAll('.screen.on button,.screen.on #taleDots i,.screen.on .count')].filter(x => { const s = getComputedStyle(x), q = x.getBoundingClientRect(); return q.width && s.visibility !== 'hidden' && s.pointerEvents !== 'none' && q.left < a.right - 2 && q.right > a.left + 2 && q.top < a.bottom - 2 && q.bottom > a.top + 2 && (Math.min(q.right, a.right) - Math.max(q.left, a.left)) * (Math.min(q.bottom, a.bottom) - Math.max(q.top, a.top)) > q.width * q.height * .15; })      // the rim of a big picture may lie under it
       .map(x => x.id || x.className || x.textContent);
        return { hidden: B.hidden, inside: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight, hit }; });
      ok(`${n} ${k}: button is free`, !r.hidden && r.inside && !r.hit.length, r); await pic(p, `${n}-${k}`); }
    await p.locator('#ppBtn').click(); await p.waitForTimeout(700); await pic(p, `${n}-ruf`);
    const lap = await p.evaluate(() => { const R = s => document.querySelector(s).getBoundingClientRect(), o = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, e = ['.ppblase', '#ppAlbum', '#ppWeiter', '#ppStern'].map(s => [s, R(s)]), out = [];
      e.forEach(([s, a], i) => { if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) out.push(s + ' outside'); e.slice(i + 1).forEach(([t, c]) => { if (o(a, c)) out.push(s + t); }); }); return out; });
    ok(n + ': call picture fits', !lap.length, lap);
  })];
  await Promise.all(parts.map(f => f().catch(e => { bad++; console.log('FAIL', String(e).slice(0, 400)); })));
  ok('no script errors', !errors.length, errors);
  await b.close(); process.exit(bad ? 1 : 0);
})();

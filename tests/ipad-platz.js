/* Room for small fingers on the iPad: the 🚽 button covers nothing she needs, the finger takes the thing under it, the reading line leaves the
   things to touch free, and the miniatures of a long chapter stay big.
   Run: node tests/ipad-platz.js   (needs playwright with chromium; about a minute) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };

async function open(b, w, h) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(); p.setDefaultTimeout(30000);
  p.on('pageerror', e => ok('no error on the page', false, String(e)));
  await p.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  await p.goto(PAGE);
  await p.evaluate(() => { playOne = async () => { await wait(300); }; S.seen = { laute: true, malen: true, book: true, bnav: true }; STATIONS.forEach(s => S.seen[s.id] = true); S.herd = 6; S.advAll = true; });
  return p;
}
/* what the button lies on, as a share of that thing */
const under = (p, sel) => p.evaluate(sel => { const t = $('ppBtn').getBoundingClientRect(); return [...document.querySelectorAll(sel)].filter(e => e.id !== 'ppBtn').map(e => { const r = e.getBoundingClientRect();
  return [e.id || e.className, Math.max(0, Math.min(r.right, t.right) - Math.max(r.left, t.left)) * Math.max(0, Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top)) / (r.width * r.height || 1)]; }).filter(x => x[1] > 0); }, sel);

async function size(b, w, h) {
  const p = await open(b, w, h), at = ` (${w}x${h})`;
  await p.evaluate(() => { S.stars = 1888; goHome(); }); await p.waitForTimeout(600); const hs = await under(p, '#home .top button,#home .stars,.ort,#letterSky button'); ok('home: every button is free, also with many stars' + at, !hs.length, hs);
  await p.evaluate(() => { trip = { uni: 0 }; tripMap(); }); await p.waitForTimeout(1200);
  let u = await under(p, '#trip button'); ok('travel map: every place is free' + at, !u.length, u);
  const off = await p.evaluate(() => [...document.querySelectorAll('.place')].filter(e => e.getBoundingClientRect().bottom > innerHeight).length); ok('travel map: nothing cut off' + at, !off, off);

  await p.evaluate(() => { goHome(); 'MALOISN'.split('').forEach(l => S.tr[l] = 1); startRound('malen'); setTimeout(() => { strandNeu.push('S'); strand(() => { window.NEXT = 1; }, false); }, 400); });
  await p.waitForSelector('.stmitte .orb'); await p.waitForTimeout(900);
  u = await under(p, '.screen.on button,#prog'); ok('beach: all buttons are free' + at, !u.length, u);
  await p.evaluate(() => document.querySelector('.stf:not([disabled])').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  const o = await p.locator('.stmitte .orb').boundingBox(); await p.touchscreen.tap(o.x + o.width / 2, o.y + o.height / 2);
  await p.waitForTimeout(700); ok('beach: the shell goes on' + at, await p.evaluate(() => window.NEXT === 1 && $('pipi').hidden));

  await p.evaluate(() => { goHome(); startTale2(BETT2); }); await p.waitForFunction(() => tale && TB && $('ppBtn').dataset.s === 'tale');
  const W = await p.evaluate(() => { const t = $('ppBtn').getBoundingClientRect(), bw = $('bigWord'); bw.style.transition = 'none';
    return [...new Set([...bMainTales(), ...Object.values(ADVD)].flatMap(t => t.sc || []).map(s => s.a && s.a.w).filter(x => typeof x === 'string'))].filter(w => { bw.innerHTML = wordHTML(w); bw.className = 'mini';
      const r = bw.getBoundingClientRect(); return r.right > t.left && r.left < t.right && r.bottom > t.top && r.top < t.bottom; }); });
  ok('stories: no small word under the button' + at, !W.length, W);
  const V = await p.evaluate(() => { const bw = $('bigWord'), B = [...document.querySelectorAll('#tale .bar button')].map(e => e.getBoundingClientRect()), bad = []; bw.style.animation = 'none';
    [...new Set([...bMainTales(), ...Object.values(ADVD)].flatMap(t => t.sc || []).map(s => s.a && s.a.w).filter(x => typeof x === 'string'))].forEach(w => ['hold', 'mini'].forEach(c => { bw.innerHTML = wordHTML(w); bw.className = c; const r = bw.getBoundingClientRect();
      if (B.some(b => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top)) bad.push(w + ' ' + c); })); bw.className = ''; bw.style.animation = ''; return bad; });
  ok('stories: no word over the buttons on the left' + at, !V.length, V);
  u = await under(p, '#tale button,#taleDots'); ok('stories: buttons and dots are free' + at, !u.length, u);

  const mond = []; for (const s of ['done', 'meadow', 'trip', 'land', 'ride', 'bookScr', 'game', 'home']) { await p.evaluate(s => { goHome(); s === 'bookScr' ? openBook(null, 'contents') : s === 'game' ? startRound('laute') : s === 'trip' ? $('btnTrip').click() : show(s); }, s); await p.waitForFunction(s => $('ppBtn').dataset.s === s, s);
    if (await p.evaluate(() => { const a = $('ppBtn').getBoundingClientRect(), b = document.querySelector('#sky .moon').getBoundingClientRect(); return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; })) mond.push(s);
    const auf = await p.evaluate(() => [...document.querySelectorAll('.screen')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id)); if (auf.length !== 1 || auf[0] !== s) mond.push('visible: ' + auf); }
  ok('the moon is clear of the button, one screen at a time' + at, !mond.length, mond);

  await p.evaluate(() => { goHome(); openBook(bItems().findIndex(x => x.k === 'kap' && x.ch.mem.length > 15), 'back'); }); await p.waitForTimeout(2200);
  const m = await p.evaluate(() => { const L = bItems().find(x => x.k === 'kap' && x.ch.mem.length > 15).ch.mem, e = [...document.querySelectorAll('.bmi')]; return { want: L.length, n: new Set(e.map(x => x.dataset.go)).size,
    min: Math.min(...e.map(x => x.querySelector('.mm').getBoundingClientRect().width)) / innerHeight }; });
  ok('long chapter: all stories, big enough' + at, m.n === m.want && m.min > .09, m);
  await p.context().close();
}
/* the book held upright: every chapter and every story lies on its page */
async function hoch(b) { const p = await open(b, 820, 1180);
  const aus = await p.evaluate(async () => { const r = []; for (let i = 0; i < bItems().length; i++) { openBook(i, 'back'); await wait(20);
    for (const [pg, sel] of [['.pgL', '.pgL .tr,.pgL .bmi,.pgL .ttl'], ['.pgR', '.pgR .bmi,.pgR .ttl,.pgR .exc,.pgR .seal,.pgR .tbm']]) { const P = $('bk').querySelector(pg).getBoundingClientRect();
      document.querySelectorAll('#bk>' + sel.split(',').join(',#bk>')).forEach(e => { const q = e.getBoundingClientRect(); if (q.left < P.left - 1 || q.right > P.right + 1 || q.top < P.top - 1 || q.bottom > P.bottom + 1) r.push([bKey(bItems()[i]), e.className]); }); } } return r; });
  ok('book upright: nothing cut off', !aus.length, aus.slice(0, 8)); const n = await p.evaluate(() => document.querySelectorAll('#bkTabs .btab').length === bNav().chaps.length && [...document.querySelectorAll('.btab')].every(e => e.getBoundingClientRect().right <= innerWidth)); ok('book upright: all tabs on the screen', n); await p.context().close(); }
/* press every thing once: that one must come along, and the reading line must not lie on it */
async function pick(b, id, n) {
  const p = await open(b, 1180, 820);
  await p.evaluate(([id, n]) => { S.read = true; trip = { uni: 0 }; const o = ready2; ready2 = function () { o(); window.RDY = 1; TB.it.forEach(clearTimeout); };
    startTale2(id.startsWith('tuer') ? advTale(+id.slice(4)) : bMainTales().find(t => t.id === id)); setTimeout(() => { tale.i = n - 2; nextScene2(); }, 3000); }, [id, n]);
  await p.waitForFunction(n => window.RDY && tale.i === n - 1 && TB.live, n); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { ghostOff(); readPlace(TB.n('h')); const R = $('taleRead'), k = CLIPS[TB.n('h')] ? TB.n('h') : TB.n(), ws = readWords(CLIPS[k].text); readLines(ws);
    R.textContent = ws.filter(w => w.a === 0).map(w => w.t).join(' '); const q = R.getBoundingClientRect();
    return { pts: TB.a.ids.map(id => [id, ...ctr(TB.els[id])]), covered: TB.a.ids.filter(id => { const [x, y] = ctr(TB.els[id]); return x > q.left && x < q.right && y > q.top && y < q.bottom; }) }; });
  ok(`${id}_${n}: the reading line leaves them free`, !r.covered.length, r.covered);
  const wrong = [];
  for (const [i, x, y] of r.pts) { await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(80); const g = await p.evaluate(() => TB.dg && TB.dg.id); if (g !== i) wrong.push([i, g]); await p.mouse.up(); await p.waitForTimeout(700); }
  ok(`${id}_${n}: the finger takes the thing under it`, !wrong.length, wrong);
  await p.context().close();
}
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  await Promise.all([[1180, 820], [1024, 690], [1366, 1024]].map(s => size(b, ...s))); await hoch(b);
  await Promise.all([['weihronte', 4], ['weihbaum', 5], ['tuer19', 1], ['aufraeumen', 2], ['klonki', 5]].map(s => pick(b, ...s)));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'all ok'); process.exit(bad ? 1 : 0); })();

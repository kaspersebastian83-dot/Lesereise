/* Our own pictures (BILD): every word of the drum, the tower, the first-sound and the rhyme game and every beach friend has one, each really paints inside its box, and a row of choices never mixes drawings and emoji.
   Run: node tests/bilder.js   (needs playwright with chromium; a few seconds) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true })).newPage();
  p.on('pageerror', e => ok('no error on the page', false, String(e)));
  await p.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  await p.goto(PAGE);
  await p.evaluate(() => { playOne = async () => { await wait(300); }; STATIONS.forEach(s => S.seen[s.id] = true); S.level = SETS.length - 1; goHome(); });
  const miss = await p.evaluate(() => TRM_W.filter(w => !BILD[w.emoji]).map(w => w.word)); ok('every drum word is drawn', !miss.length, miss);
  const anl = await p.evaluate(() => Object.values(ANLAUT).flat().filter(([, e]) => !BILD[e]).map(([w]) => w)); ok('every picture of the first-sound game is drawn', !anl.length, anl);
  const rest = await p.evaluate(() => [...RHYMES.flat().map(x => [x.w, x.e]), ...Object.values(FREUND)].filter(([, e]) => !BILD[e]).map(([w, e]) => w || e)); ok('every rhyme and every friend on the beach is drawn', !rest.length, rest);
  const wd = await p.evaluate(() => WORDS.filter(w => !BILD[w.emoji]).map(w => w.word)); ok('every word of the tower is drawn', !wd.length, wd);
  const odd = await p.evaluate(() => { const box = el('div'); box.style.cssText = 'position:fixed;left:0;top:0;font-size:100px'; document.body.append(box);
    const out = Object.keys(BILD).filter(k => { box.innerHTML = bild(k); const g = box.querySelector('g').getBBox();
      return /NaN|undefined/.test(BILD[k]) || g.width < 45 || g.height < 45 || g.x < -8 || g.y < -8 || g.x + g.width > 108 || g.y + g.height > 108; }); box.remove(); return out; });
  ok('every drawing fills its box and stays inside', !odd.length, odd);
  const r = await p.evaluate(() => { const c = { rows: 0, own: 0, mixed: [], drum: 0 };
    for (const m of ['wort', 'reim', 'trommel']) for (let i = 0; i < 60; i++) { startRound(m); stopAll();
      const n = [...document.querySelectorAll(m === 'wort' ? '#stage .tile.pic' : m === 'reim' ? '#stage .tile.pic,#stage .rmpic' : '#stage .rmpic')].map(x => !!x.querySelector('.wbild'));
      c.rows++; if (n.every(x => x)) { c.own++; if (m === 'trommel') c.drum++; } else if (n.some(x => x)) c.mixed.push(m); } goHome(); return c; });
  ok('no row mixes the two styles', !r.mixed.length, r); ok('the drum always shows a drawing', r.drum === 60, r);
  const wortRow = await p.evaluate(() => { const keep = WORDS.splice(0, 999, ...TRM_W); S.streak = WAHL_3; startRound('wort'); const n = document.querySelectorAll('#stage .tile.pic .wbild').length; WORDS.splice(0, 999, ...keep); goHome(); return n; });
  ok('a row of drawn words is shown as drawings', wortRow === 3, wortRow);
  await b.close(); console.log(bad ? bad + ' failed' : 'all ok'); process.exit(bad ? 1 : 0);
})();

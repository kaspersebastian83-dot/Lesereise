/* Zauberkarten (finding pairs): whole rounds played well and badly, turning back, help, leaving early, every table size on every screen.
   Run: node tests/zauberkarten.js   (needs playwright with chromium; about half a minute) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');
let bad = 0; const ok = (name, v, info) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name, v ? '' : JSON.stringify(info)); };
async function page(b, w, h, herd = 9) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', e => ok('no error on the page', false, String(e)));
  await p.addInitScript(() => { localStorage.setItem('funkelsLesereise.v1.zeit', '{"min":0}'); localStorage.setItem('funkelsLesereise.v1.pipi', '{"min":0}'); });
  await p.goto(PAGE);
  await p.evaluate(herd => { window.SAID = []; playOne = async k => { SAID.push(k); await wait(60); }; STATIONS.forEach(s => S.seen[s.id] = true); S.herd = herd; S.stars = 10; S.level = 1; S.streak = 7; goHome();
    window.K = () => [...document.querySelectorAll('.memk')]; window.partner = c => K().find(x => x !== c && x.dataset.k === c.dataset.k); window.zu = () => K().filter(c => !c.classList.contains('auf')); window.other = c => zu().find(x => x !== c && x.dataset.k !== c.dataset.k); }, herd);
  return p;
}
const ready = p => p.waitForFunction(() => G && !G.busy && K().length && K().every(c => !c.classList.contains('auf')));
const table = async p => { await ready(p); await p.waitForTimeout(450); return p.evaluate(() => K().length); };
const pair = p => p.evaluate(() => { const a = zu()[0], c = partner(a); a.click(); c.click(); });

async function good(b) { const p = await page(b, 1180, 820); await p.evaluate(() => startRound('memo')); const sizes = [], uni = [];
  for (let t = 0; t < 3; t++) { const n = await table(p); sizes.push(n); uni.push(await p.evaluate(() => K().every(c => c.querySelector('.vor .uni')))); for (let i = 0; i < n / 2; i++) { await pair(p); await p.waitForTimeout(80); } }
  ok('the table grows: 4, 6, 8 cards', String(sizes) === '4,6,8', sizes); ok('only the last table shows unicorns', String(uni) === 'false,false,true', uni);
  await p.waitForSelector('#done.on'); const r = await p.evaluate(() => [S.memo, S.stars, S.herd, S.level, S.streak, $('doneStars').textContent, JSON.parse(localStorage.getItem(LS)).memo]);
  ok('three stars, one new unicorn, letter level untouched, size saved', JSON.stringify(r) === '[4,13,10,1,7,"★★★",4]', r); await p.context().close(); }

async function badly(b) { const p = await page(b, 1180, 820); await p.evaluate(() => { S.memo = 3; startRound('memo'); G.i = 1; stopAll(); nextTask(false); }); const n = await table(p); ok('S.memo = 3 lays six cards', n === 6, n);
  await p.evaluate(() => { window.A = K()[0]; A.click(); other(A).click(); }); ok('two different cards stay open at first', await p.evaluate(() => zu().length) === 4);
  await p.waitForTimeout(1000); ok('still open after a second', await p.evaluate(() => zu().length) === 4); await p.waitForFunction(() => zu().length === 6); ok('then they turn back', true);
  ok('the first miss is explained once', await p.evaluate(() => SAID.filter(k => k === 'g_memo_fast').length) === 1);
  await p.evaluate(() => { A.click(); other(A).click(); K().find(c => !c.classList.contains('auf')).click(); }); ok('a third tap right away does nothing', await p.evaluate(() => zu().length) === 4);
  await p.waitForTimeout(750); await p.evaluate(() => { window.C = zu()[0]; C.click(); }); ok('a bit later it turns the two back and opens the new one', await p.evaluate(() => zu().length === 5 && C.classList.contains('auf')));
  await p.evaluate(() => C.click()); ok('tapping an open card only says its name again', await p.evaluate(() => zu().length === 5 && C.classList.contains('auf')));
  await p.waitForTimeout(2300); ok('a single open card stays open', await p.evaluate(() => C.classList.contains('auf')));
  await p.evaluate(() => { other(C).click(); }); await p.waitForFunction(() => zu().length === 6);
  for (let i = 0; i < 6; i++) { await p.evaluate(i => { const a = i % 2 ? partner(A) : A, o = other(a); a.click(); o.click(); }, i); await p.waitForTimeout(760); }
  await p.waitForFunction(() => zu().length === 6); await p.evaluate(() => A.click()); await p.waitForFunction(() => partner(A).classList.contains('hint')); ok('after misses the matching card glows', true);
  await p.evaluate(() => partner(A).click()); await pair(p); await p.waitForTimeout(80); await pair(p); await p.waitForTimeout(50);
  const r = await p.evaluate(() => [S.memo, S.stars]); ok('a hard table: star counted, next one smaller', String(r) === '2,11', r); await p.context().close(); }

async function leave(b) { const p = await page(b, 1180, 820, 3);
  await p.evaluate(() => { startRound('memo'); goHome(); }); await p.waitForTimeout(500);
  await p.evaluate(() => startRound('memo')); await table(p); await p.evaluate(() => { K()[0].click(); other(K()[0]).click(); goHome(); }); await p.waitForTimeout(2600);
  ok('leaving during the look or with open cards is quiet', await p.evaluate(() => $('home').classList.contains('on') && !G));
  await p.evaluate(() => { startRound('memo'); G.i = 2; stopAll(); nextTask(false); }); await table(p); await pair(p); await p.waitForTimeout(80); await pair(p); await p.evaluate(() => goHome());
  ok('going home during the praise keeps the new unicorn', await p.evaluate(() => S.herd) === 4); await p.context().close(); }

async function sizes(b, w, h, min) { const p = await page(b, w, h, 15), at = ` (${w}x${h})`;
  const fehl = () => p.evaluate(min => { const out = [], R = K().map(c => c.getBoundingClientRect());
    K().forEach((c, i) => { const q = R[i], t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (!t || t.closest('.memk') !== c) out.push('covered'); if (q.left < 0 || q.top < 0 || q.right > innerWidth || q.bottom > innerHeight) out.push('off the screen'); if (q.width < min) out.push('small ' + Math.round(q.width));
      const bar = ['btnHome', 'ppBtn'].some(id => { const e = $(id).getBoundingClientRect(); return e.width && q.left < e.right && q.right > e.left && q.top < e.bottom && q.bottom > e.top; }); if (bar) out.push('under a button'); });
    return [...new Set(out)]; }, min);
  for (const n of [2, 3, 4]) for (const i of [1, 2]) { await p.evaluate(([n, i]) => { S.memo = n; startRound('memo'); G.i = i; stopAll(); nextTask(false); }, [n, i]); await p.waitForTimeout(1500);
    const r = await fehl(), c = await p.evaluate(() => K().length); if (r.length || c !== 2 * n) ok(n + ' pairs fit' + at, false, [c, r]); }
  ok('every table fits' + at, true); await p.setViewportSize({ width: h, height: w }); let r; for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); r = (await fehl()).filter(x => !/small/.test(x)); if (!r.length) break; } ok('turning the iPad lays them out again' + at, !r.length, r); await p.context().close(); }

async function picks(b) { const p = await page(b, 1180, 820, 15);
  const r = await p.evaluate(() => { const out = new Set(), R = w => MEM_NAH.findIndex(r => r.includes(w)); MEM_NAH.flat().forEach(w => { if (!TRM_W.some(x => x.word === w)) out.add('unknown ' + w); });
    for (let i = 0; i < 400; i++) { const u = [], n = 2 + i % 3, d = [memDinge(n, u), memDinge(n, u)]; d.forEach(s => { const q = s.map(x => R(x.name)).filter(x => x >= 0); if (s.length !== n || new Set(s.map(x => x.k)).size !== n || new Set(q).size !== q.length) out.add('things ' + n); }); if (d[0].some(x => d[1].some(y => y.k === x.k))) out.add('repeats'); const e = memUni(n); if (!e || e.length !== n) out.add('unicorns ' + n); }
    S.herd = 0; if (memUni(2)) out.add('one unicorn is no table'); S.herd = 1; S.farbe = { 0: Object.keys(SHAMPOO)[0], 1: Object.keys(SHAMPOO)[0] }; if (memUni(2)) out.add('same colours'); S.farbe = {}; return [...out]; });
  ok('no lookalikes, no repeats, unicorns only when they differ', !r.length, r); await p.context().close(); }

/* every word has its painting, it can be shown, and only the cards use it */
async function paintings(b) { const p = await page(b, 1180, 820);
  const r = await p.evaluate(async () => { const out = [], W = TRM_W.map(w => w.word); W.filter(w => !MEMBILD[w]).forEach(w => out.push('no painting: ' + w)); Object.keys(MEMBILD).filter(w => !W.includes(w)).forEach(w => out.push('no such word: ' + w));
    if (new Set(Object.values(MEMBILD)).size !== Object.keys(MEMBILD).length) out.push('two words share a picture');
    await Promise.all(TRM_W.map(async w => { const d = el('div', '', memPic(w)), i = d.querySelector('img'); try { await i.decode(); if (Math.max(i.naturalWidth, i.naturalHeight) < 300) out.push('small: ' + w.word); } catch (e) { out.push('broken: ' + w.word); } })); return out; });
  ok('every word has a painting that can be shown', !r.length, r);
  await p.evaluate(() => startRound('memo')); await table(p); ok('the cards show the paintings', await p.evaluate(() => K().every(c => { const i = c.querySelector('.vor img'); return i && i.naturalWidth > 0 && !c.querySelector('.vor svg'); })));
  await p.evaluate(() => startRound('trommel')); await p.waitForTimeout(600); ok('the word games keep the drawings', await p.evaluate(() => !!$('stage').querySelector('svg') && !$('stage').querySelector('img')));
  await p.context().close(); }
(async () => { const b = await chromium.launch(); await Promise.all([good(b), badly(b), leave(b)]); await Promise.all([picks(b), paintings(b), sizes(b, 1180, 820, 95), sizes(b, 820, 1180, 95), sizes(b, 844, 390, 40)]); await b.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0); })();

/* Last letter of a name, home at once, open the name again: the name must be finished, its star counted exactly once.
   Run: node tests/name-nach-hause.js   (needs playwright with chromium) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');

async function check(browser, id) {
  const p = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true })).newPage(), errors = [];
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(PAGE);
  await p.evaluate(id => { S.seen.malen = true; S.kiste = 6; playOne = async () => {}; flyby = () => {}; namStand[id] = NAMEN[id].n.length - 1; startRound('malen'); }, id);
  await p.locator('.namtuer').click({ force: true });
  await p.locator(`.namb[data-n=${id}]`).click({ force: true });
  const strokes = await p.evaluate(() => { const sv = document.querySelector('.trcsv'), m = sv.getScreenCTM();
    return [...sv.querySelectorAll('.tp0')].map(e => { const L = e.getTotalLength(), n = Math.max(1, Math.round(L / 6));
      return Array.from({ length: n + 1 }, (_, i) => { const q = e.getPointAtLength(L * i / n), z = new DOMPoint(q.x, q.y).matrixTransform(m); return [z.x, z.y]; }); }); });
  for (const s of strokes) { await p.mouse.move(...s[0]); await p.mouse.down(); for (const q of s) await p.mouse.move(...q, { steps: 2 }); await p.mouse.up(); }
  await p.locator('#btnHome').click({ force: true });
  await p.waitForTimeout(1300);                                   // longer than the pause before the celebration
  const got = await p.evaluate(id => ({ done: S.nm[id], stars: S.stars, saved: JSON.parse(localStorage.getItem(LS)).stars }), id);
  await p.evaluate(() => startRound('malen'));                    // the figure first arrives on the beach, then the picker comes back
  await p.locator('.namtuer').click({ force: true, timeout: 12000 });
  await p.locator(`.namb[data-n=${id}]`).click({ force: true });
  got.reopened = await p.evaluate(() => (document.querySelector('.trcsv') || { dataset: {} }).dataset.ch);
  const ok = got.done === 1 && got.stars === 1 && got.saved === 1 && got.reopened === id[0].toUpperCase() && !errors.length;
  console.log(ok ? 'ok  ' : 'FAIL', id, JSON.stringify(got), errors.join(' '));
  return ok;
}
(async () => { const b = await chromium.launch(); const r = await Promise.all(['eefje', 'mama', 'papa', 'boris', 'socke'].map(id => check(b, id)));
  await b.close(); process.exit(r.every(Boolean) ? 0 : 1); })();

/* She leaves in the middle of a celebration: what she has earned must be hers all the same.
   Run: node tests/weg-beim-jubeln.js   (needs playwright with chromium) */
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '../index.html');

/* each case leaves early and returns what was kept */
const CASES = {
  'last star of a round, home during the praise: the new unicorn': [async () => {
    S.herd = 2; startRound('laute'); G.i = S.roundLen - 1; correct(document.querySelector('.tile')); await wait(200); goHome(); await wait(300);
    return S.herd; }, 3],
  'treasure chest, home before the ornament has landed: she wears it': [async () => {
    S.herd = 2; 'AEIOU'.split('').forEach(L => S.tr[L] = 1); startRound('malen'); document.querySelector('.zumstrand').click(); await wait(500);
    document.querySelector('.stkiste').click(); await wait(200); goHome(); await wait(300);
    return S.kiste + ' ' + (S.deko[2] || []).map(d => d[0]); }, '1 muschel'],
  'trip, home during the thank-you: the gift': [async () => {
    window.say = () => new Promise(() => {}); trip = { uni: 0 }; show('land'); const who = document.querySelector('#land');
    Q = { adv: ALLADV[0], who, els: {} }; endQuest(trip); goHome();
    return !!S.loot[ALLADV[0].id]; }, true],
  'calendar story played to the end, straight back: the star': [async () => {
    S.advAll = true; trip = { uni: 0 }; startTale2(advTale(3), { adv: 3 }); await wait(300); TB = null; endTale(); await wait(100);
    document.getElementById('btnTaleHome').click(); await wait(100); document.getElementById('btnAdvBook').click(); await wait(900);
    return !!S.adv.done[3]; }, true],
  'doctor, other place during the last treatment: she is well': [async () => {
    openPflege(0, 'arzt'); Object.assign(PFL, { leid: ['hicks'], aua: [], fieber: false, hicks: true, bauch: false, dorn: false });
    const t = PFL_T.find(t => t.id === 'wasser'); pflUse(t, pflFly(t, 300, 300), 226, 90); await wait(200); openPflege(0, 'wiese'); openPflege(0, 'arzt');
    return PFL.heil; }, true],
};
(async () => { const b = await chromium.launch(); let ok = true;
  await Promise.all(Object.entries(CASES).map(async ([name, [fn, want]]) => {
    const p = await (await b.newContext({ viewport: { width: 1180, height: 820 } })).newPage(), errors = [];
    p.on('pageerror', e => errors.push(String(e)));
    await p.goto(PAGE);
    await p.evaluate(() => { ['laute', 'malen', 'adv', 'book', 'bnav', 'intro'].forEach(k => S.seen[k] = true); window.playOne = () => wait(600); window.flyby = () => {}; });
    const got = await p.evaluate(fn), good = got === want && !errors.length; ok = ok && good;
    console.log(good ? 'ok  ' : 'FAIL', name, JSON.stringify(got), errors.join(' ')); }));
  await b.close(); process.exit(ok ? 0 : 1); })();

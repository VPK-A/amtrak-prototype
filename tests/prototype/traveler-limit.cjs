// Eight-traveler limit (design update 14 Dec 2026): the eighth seat is accepted with no alert; a ninth tap shows the
// alert, keeps the count at 8 and disables plus buttons that would add a seat, even after the alert is dismissed,
// until the count drops below 8. Minus buttons stay available throughout.
const { chromium } = require('playwright');
const URL = require('url').pathToFileURL(require('path').resolve(__dirname, '../../prototypes/sprint4/index.html')).href;
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1300 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); const w = ms => p.waitForTimeout(ms);
  const st = () => p.evaluate(() => { const plus = [...document.querySelectorAll('#device [data-a="pax"][data-g="std"][data-d="1"]')];
    return { adults: D().booking.pax.adult, alert: !!document.querySelector('#device #trav-limit'), dis: plus.filter(x => x.disabled).map(x => x.dataset.k).join(), minus: !document.querySelector('#device [data-a="pax"][data-k="adult"][data-d="-1"]').disabled, focus: document.activeElement.id }; });
  for (const v of [1, 2]) {
    const T = `V${v}`;
    await p.evaluate(v => { TB.v = v; TB.dev = 'iphone'; VS[v] = makeVS('returning'); D().booking.pax.adult = 7; goLoc('travelers'); }, v); await w(500);
    const plus = '#device [data-a="pax"][data-k="adult"][data-d="1"]';
    await p.click(plus); await w(300); let s = await st();
    ok(s.adults === 8 && !s.alert && !s.dis && s.minus, `${T} eighth traveler accepted, no alert, plus buttons enabled`);
    await p.click(plus); await w(300); s = await st();
    ok(s.adults === 8 && s.alert && s.focus === 'trav-limit', `${T} ninth traveler: alert shown and focused, count stays 8`);
    ok(s.dis === 'adult,senior,ya,youth,child' && s.minus, `${T} seat-adding plus buttons disabled (a lap infant still allowed), minus available`);
    await p.click('#device [data-a="pax-max-close"]'); await w(300); s = await st();
    ok(!s.alert && s.dis === 'adult,senior,ya,youth,child', `${T} alert dismissed: plus buttons stay disabled`);
    await p.click('#device [data-a="pax"][data-k="adult"][data-d="-1"]'); await w(300); s = await st();
    ok(s.adults === 7 && !s.alert && !s.dis, `${T} below eight: plus buttons enabled again`);
  }
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  console.log(`${pass}/${pass + fail} passed`); await b.close(); process.exit(fail ? 1 : 0);
})();

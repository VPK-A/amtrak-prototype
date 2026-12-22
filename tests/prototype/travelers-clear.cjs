// Select travelers footer: Save, then Clear (Figma TR.0). Clear puts the screen back to a new booking's defaults on both
// the Standard and Pass Rider versions, keeps the screen open, and Back still undoes it.
const { chromium } = require('playwright');
const res = []; const ok = (c, m) => { res.push([!!c, m]); console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 1100 }, reducedMotion: 'reduce' });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname, '../../prototypes/sprint4/index.html')).href);
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), D_ = '#device ';
  const click = async (s, ms = 500) => { await p.locator(D_ + s).first().click(); await w(ms); };
  const pick = () => ev(() => { const b = D().booking; return JSON.stringify([b.pax, b.tdisc, b.disc, b.assistOn, b.ask, b.prType, b.prPax, b.prKinds, b.ta || {}]); });
  const fresh = () => ev(() => { const f = freshBooking(D()); return JSON.stringify([f.pax, f.tdisc, f.disc, f.assistOn, f.ask, f.prType, f.prPax, f.prKinds, {}]); });
  for (const [sc, label, setup] of [
    ['returning', 'Standard', "b.pax={adult:2,senior:1,ya:0,youth:0,child:1,infant:0};b.tdisc={'adult-2':'military'};"],
    ['passrider', 'Pass Rider', "b.prType='business';b.prPax={me:true,people:{jordan:true},comp:1};"]]) for (const th of ['light', 'dark']) {
    const T = `${label} ${th}`;
    await ev(([sc, th, fn]) => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.theme = th; VS[1] = makeVS(sc); goLoc('tab:book'); A['open-booking'](); (new Function('b', fn))(D().booking); render(); }, [sc, th, setup]); await w(500);
    await click('[data-a="pick-travelers"]', 800);
    const btns = await ev(() => [...document.querySelectorAll('#device .pane__foot button')].map(b => [b.dataset.a, b.textContent.trim(), b.className]));
    ok(btns.length === 2 && btns[0][1] === 'Save' && btns[1][1] === 'Clear' && /ads-link/.test(btns[1][2]), `${T}: footer has Save, then a Clear text link (master TR.0) (${JSON.stringify(btns)})`);
    const before = await pick();
    ok(before !== await fresh(), `${T}: setup differs from the defaults`);
    await click('[data-a="trav-clear"]', 600);
    // A changed discount or assistance answer asks first (centered destructive dialog); counts alone clear straight away
    const asked = await p.locator(D_ + '.pdialog').count();
    ok(asked === (/tdisc|disc=|assist|ask=|\bta=/.test(setup) ? 1 : 0), `${T}: Clear asks first only when a discount or assistance choice changed (${asked})`);
    if (asked) { await p.locator(D_ + '.pdialog button', { hasText: /^Confirm$/ }).click(); await w(600); }
    ok(await pick() === await fresh(), `${T}: Clear resets travelers to the new-booking defaults`);
    ok(await p.locator(D_ + '[data-a="trav-clear"]').count() === 1 && await ev(() => document.activeElement && document.activeElement.dataset.a) === 'trav-clear', `${T}: screen stays open with focus on Clear`);
    await click('[data-a="back"]', 700);
    ok(await pick() === before, `${T}: Back after Clear restores the earlier travelers`);
    await click('[data-a="pick-travelers"]', 800); await click('[data-a="trav-clear"]', 500);
    if (await p.locator(D_ + '.pdialog').count()) { await p.locator(D_ + '.pdialog button', { hasText: /^Confirm$/ }).click(); await w(500); }
    await click('[data-a="pick-travelers-done"]', 700);
    ok(await pick() === await fresh() && await p.locator(D_ + '[data-a="trav-clear"]').count() === 0, `${T}: Clear then Save keeps the defaults and returns to New booking`);
  }
  ok(!errs.length, 'no page errors ' + errs.join('|'));
  console.log(`${res.filter(r => r[0]).length}/${res.length} passed`); await br.close();
})();

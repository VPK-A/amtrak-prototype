// Typed promotion code: this booking only; abandoning the booking clears it; account coupons untouched.
// Lounge passes removed from the coupon wallet and saved-code picker. (Both concepts)
const { chromium } = require('playwright');
const res = []; const ok = (c, m) => { res.push([!!c, m]); console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 1100 }, reducedMotion: 'reduce' });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname, '../../prototypes/sprint4/index.html')).href);
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), D_ = '#device ';
  const click = async s => { await p.locator(D_ + s).first().click(); await w(300); };
  const wallet = () => ev(() => JSON.stringify([D().coupons, D().couponsPast || []]));
  const txt = () => ev(() => document.querySelector('#device').innerText.replace(/\s+/g, ' '));
  // New booking (Figma 3295:51258): the coupon row opens the code screen; Done returns
  const openCode = () => click('#ff-coderow');
  const back = () => click('.ads-navbar [data-a="back"]');
  const save = () => click('[data-a="apc-save"]');
  const enterCode = async c => { await openCode(); await p.fill(D_ + '#apc-in', c); await save(); };
  const rowVal = () => ev(() => (document.querySelector('#device #ff-coderow .ads-selectrow__value') || {}).textContent);
  for (const v of [1]) {
    const T = `C${v}`;
    await ev(v => { TB.v = v; TB.dev = 'iphone'; VS[v] = makeVS('returning'); D().last = null; D().booking.from = D().booking.to = null; /* no earlier search: fields start empty */ goLoc('tab:book'); }, v); await w(300);
    const before = await wallet();
    await click('[data-a="open-booking"]');
    await enterCode('fall');
    ok(await ev(() => D().booking.codeText === 'FALL' && D().booking.codeSrc === 'manual'), `${T} typed code entered (FALL)`);
    // navigate within the booking: stations, dates, travelers, Find trains check
    await click('#ff-from'); await p.fill(D_ + '#ss-q', 'NYP'); await w(150); await click('[data-a="choose-station"][data-code="NYP"]');
    await p.fill(D_ + '#ss-q', 'WAS'); await w(150); await click('[data-a="choose-station"][data-code="WAS"]'); // the selector moves on to To
    await click('#ff-dep'); await p.locator(D_ + '.psheet [data-a="back"], ' + D_ + '.psheet .pane__foot .ads-btn').first().click(); await w(300);
    await click('[data-a="pick-travelers"]'); await click('[data-a="pick-travelers-done"]');
    ok(await rowVal() === 'FALL', `${T} code kept while editing and navigating within the booking`);
    await click('[data-a="find-trains"]'); await w(900);
    ok(await ev(() => D().booking.codeText) === 'FALL', `${T} code kept through the Find trains check`);
    ok(await wallet() === before && !(await ev(() => savedCodes().some(c => c.code === 'FALL'))), `${T} entering and checking never adds to My coupons or Saved codes`);
    if ((await ev(() => sheet().stack.length)) > 1) await ev(() => { popTo(0); });
    await w(200);
    // leaving without a cart keeps the typed code (design review); abandoning with a cart clears it
    await click('.psheet [data-a="close"]');
    ok(await ev(() => !nav().dialog && !nav().sheet && D().booking.codeText === 'FALL'), `${T} leaving before a cart: no question, typed code kept`);
    await click('[data-a="open-booking"]');
    ok(await rowVal() === 'FALL', `${T} reopening New booking shows the typed code`);
    await ev(() => { D().cart = [{ label: 'Sample train' }]; render(); }); await click('.psheet [data-a="close"]'); await click('[data-dlg="1"]'); await w(300);
    ok(await ev(() => !nav().sheet && D().booking.codeText === '' && D().booking.from === 'NYP'), `${T} after Abandon booking: code cleared, trip details kept`);
    await click('[data-a="open-booking"]');
    ok(await rowVal() === 'Apply code', `${T} after abandoning, New booking starts with an empty code`);
    ok(await wallet() === before, `${T} account coupons unchanged after abandoning`);
    // removing a typed code doesn't touch account coupons
    await enterCode('ABCD'); await openCode(); await click('[data-a="apc-clear"]'); await save();
    ok(await ev(() => D().booking.codeText === '') && await wallet() === before, `${T} removing a typed code leaves account coupons alone`);
    // a saved code chosen from Saved codes is an account coupon: kept on abandoning, wallet unchanged
    await openCode(); await click('[data-a="apc-pick"][data-code="60310045672211"]'); await save();
    await ev(() => { D().cart = [{ label: 'Sample train' }]; render(); }); await click('.psheet [data-a="close"]'); if (await p.locator(D_ + '[data-dlg="1"]').count()) await click('[data-dlg="1"]');
    ok(await ev(() => D().booking.codeText === '60310045672211') && await wallet() === before, `${T} a chosen saved code stays selected after Abandon booking; wallet unchanged`);
    await click('[data-a="open-booking"]'); await openCode(); await click('[data-a="apc-clear"]'); await save();
    ok(await wallet() === before && /still in My coupons/.test(await ev(() => (V().toast || {}).msg || '')), `${T} removing a saved code from the booking keeps it in My coupons`);
    // Escape at Fare Finder with a cart: Abandon booking clears a typed code
    await enterCode('WXYZ'); await ev(() => { D().cart = [{ label: 'Sample train' }]; render(); }); await p.focus(D_ + '#ff-coderow'); await p.keyboard.press('Escape'); await w(300);
    if (await p.locator(D_ + '[data-dlg="1"]').count()) await click('[data-dlg="1"]');
    ok(await ev(() => !nav().sheet && D().booking.codeText === ''), `${T} Escape → Abandon booking clears the typed code`);
    // ---- Lounge passes removed ----
    await ev(() => { goLoc('coupons'); }); await w(400);
    const t = await txt();
    ok(!/lounge/i.test(t) && await ev(() => !D().coupons.some(c => /lounge/i.test(c.kind + c.name)) && !(D().couponsPast || []).some(c => /lounge/i.test(c.kind + c.name))), `${T} no lounge passes in My coupons (available, used or expired)`);
    ok(await p.locator(D_ + '.cpl-list[aria-label="Your coupons"] .cpl__info').count() === await ev(() => D().coupons.length), `${T} every available coupon is listed with a details button`);
    await ev(() => { goLoc('profile'); }); await w(300); ok(/My coupons/.test(await txt()) && new RegExp(`${await ev(() => D().coupons.length)} available`).test(await txt()), `${T} coupon count matches the wallet`);
    await ev(() => { goLoc('ff'); }); await w(300); await openCode(); ok(await ev(() => document.querySelectorAll('#device .apc-row').length) === 5, `${T} Apply coupon lists the 5 saved codes`);
    ok(!/lounge/i.test(await txt()), `${T} Apply coupon lists no lounge passes`);
  }
  ok(!errs.length, 'no page errors ' + errs.join('|'));
  console.log(`${res.filter(r => r[0]).length}/${res.length} passed`); await br.close();
})();

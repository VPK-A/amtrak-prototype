// Leaving a booking (Figma 1207:266332): "Leave and empty your cart?" only once a fare is in the cart, never on the
// departure list or on Fare selection before Continue.
const { chromium } = require('playwright'); const path = require('path'), url = require('url');
const AXE = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'), SHOT = process.env.OUT;
const res = []; const ok = (c, m) => { res.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + m); };
const D = '#device ', L = D + '.pane:last-child ', EDIT = L + '.ads-navbar__pill[data-a="s5-edit"]', X = L + '.ads-navbar [data-a="close"]', BACK = L + '.ads-navbar [data-a="back"]';
(async () => {
  const br = await chromium.launch();
  const make = async () => {
    const p = await br.newPage({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: SHOT ? 1.5 : 1, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000);
    p.on('pageerror', e => ok(false, 'page error ' + e.message));
    await p.goto(url.pathToFileURL(path.resolve(__dirname, '../../prototypes/sprint4/index.html')).href);
    await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
    const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
    const h = { p, w, ev,
      open: async rt => { await ev(rt => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.theme = 'light'; TB.s5v = 'f1'; VS[1] = makeVS('returning'); V().toast = null; goLoc('ff'); const b = D().booking; b.from = 'NYP'; b.to = 'WAS'; b.dep = '2026-11-05'; if (rt) { b.trip = 'rt'; b.ret = '2026-11-08'; } render(); }, rt); await w(200); await p.locator(D + '[data-a="find-trains"]').click(); await w(2700); },
      fare: async id => { await ev(id => [...document.querySelectorAll(`#device section.pane [data-trip="${id}"] [data-a="s5-fare"][data-cls="Coach"]`)].pop().click(), id); await w(500); },
      pick: async () => { await p.locator(L + '.s5fo [data-a], ' + L + 'input[name="s5fare"], ' + L + '[data-a="s5-pick"]').first().click({ timeout: 1500 }).catch(() => {}); await ev(() => { const r = document.querySelectorAll('#device section.pane'), q = r[r.length - 1], i = q.querySelector('input[type="radio"][name^="s5f"]:not(:disabled)'); if (i && !q.querySelector('input[type="radio"][name^="s5f"]:checked')) i.click(); }); await w(300); },
      cont: async () => { await p.locator(L + '[data-a="cart-add"]').click(); await w(600); },
      st: () => ev(() => ({ s: nav().sheet ? nav().sheet.stack.map(r => r.s + (r.p.leg || '')).join('>') : '', d: nav().dialog ? nav().dialog.title : '', sel: Object.keys(D().s5sel || {}).length, cart: (D().cart || []).length, from: D().booking.from, ret: D().booking.trip })),
      tap: async s => { await p.locator(s).first().click(); await w(450); }, keep: async () => { await p.locator('.pdialog .ads-btn--secondary').click(); await w(350); }, leave: async () => { await p.locator('.pdialog .ads-btn--destructive').click(); await w(500); } };
    return h; };
  const Q = 'Leave and empty your cart?';
  const before = async () => { const h = await make(); let s;
    await h.open(true); await h.tap(EDIT); s = await h.st(); ok(!s.d && s.s === 'ff', 'departure list: the search pill goes to Fare Finder with no question');
    await h.open(true); await h.tap(BACK); s = await h.st(); ok(!s.d && s.s === 'ff', 'departure list: Back asks nothing');
    await h.open(true); await h.tap(X); s = await h.st(); ok(!s.d && !s.s, 'departure list: X closes with no question');
    await h.open(true); await h.fare('t1'); await h.pick(); await h.tap(X); s = await h.st(); ok(!s.d && !s.s, 'departure Fare selection before Continue: X asks nothing');
    await h.open(false); await h.fare('t1'); await h.tap(BACK); await h.tap(EDIT); s = await h.st(); ok(!s.d && s.s === 'ff', 'one-way, looked at fares but chose none: no question'); };
  const after = async () => { const h = await make(); let s;
    await h.open(true); await h.fare('t1'); await h.pick(); await h.cont(); s = await h.st(); ok(/handoffret$/.test(s.s) && s.sel === 1, 'a departure fare is chosen: the Return list opens');
    await h.tap(EDIT); s = await h.st(); ok(s.d === Q && /handoffret$/.test(s.s), 'Return list: the search pill asks first');
    const v = await h.ev(() => { const b = [...document.querySelectorAll('.pdialog__actions .ads-btn')].map(e => ({ t: e.textContent, y: e.getBoundingClientRect().y, c: getComputedStyle(e).backgroundColor })).sort((a, b) => a.y - b.y); return { b, body: document.querySelector('#dlg-b').textContent, f: document.activeElement.textContent }; });
    ok(v.b.map(x => x.t).join() === 'Leave and empty cart,Keep my cart' && v.body === 'Going back to your search will empty your cart. You’ll need to choose your trips and fares again.', 'wording and button order match Figma');
    ok(v.f === 'Keep my cart', 'the safe button has the focus');
    if (SHOT) await h.p.locator('#device .app').first().screenshot({ path: SHOT + '/leave.png' });
    await h.p.addScriptTag({ content: AXE }); const a = await h.ev(async () => (await axe.run('.pdialog', { resultTypes: ['violations'] })).violations.map(x => x.id)); ok(!a.length, `axe (${a})`);
    await h.keep(); s = await h.st(); ok(!s.d && /handoffret$/.test(s.s) && s.sel === 1, 'Keep my cart: same screen, fare kept');
    await h.tap(X); s = await h.st(); ok(s.d === Q, 'Return list: X asks first'); await h.p.keyboard.press('Escape'); await h.w(300); s = await h.st(); ok(!s.d && s.sel === 1, 'Escape keeps the cart');
    await h.tap(EDIT); await h.leave(); s = await h.st(); ok(s.s === 'ff' && !s.sel && !s.cart && s.from === 'NYP' && s.ret === 'rt', 'Leave and empty cart: Fare Finder, cart empty, search kept'); };
  const more = async () => { const h = await make(); let s;
    await h.open(true); await h.fare('t1'); await h.pick(); await h.cont(); await h.tap(X); await h.leave(); s = await h.st(); ok(!s.s && !s.sel && !s.cart, 'X, then Leave and empty cart: the booking closes');
    await h.open(true); s = await h.st(); await h.tap(X); s = await h.st(); ok(!s.d && !s.s, 'a new search starts clean: no question on the departure list');
    await h.open(false); await h.fare('t1'); await h.pick(); await h.cont(); s = await h.st(); ok(s.cart === 1, 'one-way: Continue puts the trip in the cart');
    for (let i = 0; i < 4 && !/handoff$/.test((await h.st()).s); i++) await h.tap(L + '[data-a="back"]'); s = await h.st(); ok(!s.d && /handoff$/.test(s.s), 'one-way: going back within the booking asks nothing');
    await h.tap(BACK); s = await h.st(); ok(s.d === Q, 'one-way with a fare in the cart: Back to Fare Finder asks first'); await h.leave(); s = await h.st(); ok(s.s === 'ff' && !s.cart, 'and empties the cart'); };
  await Promise.all([before(), after(), more()].map(x => x.catch(e => ok(false, String(e).slice(0, 300)))));
  await br.close(); console.log(`${res.filter(Boolean).length}/${res.length} passed`); process.exit(res.every(Boolean) ? 0 : 1);
})();

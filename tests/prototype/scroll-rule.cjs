// Scroll rule: a screen reached by going forward (opening it, Save, choosing a value) starts at the top; a screen
// reached by Back, Close, Cancel or Escape keeps the position it had.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 1300 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../prototypes/sprint4/index.html'));
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const ev = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms), D = '#device ';
  const click = async (s, ms = 700) => { await p.locator(D + s).first().click(); await w(ms); };
  // the scroll area of the screen on top
  const top = () => ev(() => { const a = [...document.querySelectorAll('#device .psheet [data-scroll]')].filter(e => !e.closest('.navstage__under')); const e = a.pop(); return e ? Math.round(e.scrollTop) : -1; });
  const setTop = y => ev(y => { const a = [...document.querySelectorAll('#device .psheet [data-scroll]')].filter(e => !e.closest('.navstage__under')); const e = a.pop(); e.scrollTop = y; return Math.round(e.scrollTop); }, y);
  const profile = async () => { await ev(() => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.text = 100; VS[1] = makeVS('returning'); goLoc('profile'); }); await w(500); };

  // Profile is taller than the screen: scroll down, open an editor, come back
  await profile();
  const y0 = await setTop(260); ok(y0 > 100, `Profile scrolls (${y0})`);
  await click('[data-k="row-dob"]');
  ok(await top() === 0, 'forward: the editor opens at the top');
  await click('.ads-navbar__lead .ads-icon-btn');
  ok(Math.abs(await top() - y0) <= 2, `Back: Profile keeps its position (${await top()} vs ${y0})`);

  // Escape behaves like Back
  await click('[data-k="row-dob"]'); await p.keyboard.press('Escape'); await w(600);
  ok(Math.abs(await top() - y0) <= 2, 'Escape: Profile keeps its position');

  // Save moves forward: Profile starts at the top
  await click('[data-k="row-dob"]');
  await p.fill(D + 'input[data-f="dob"]', '02/14/1990'); await p.locator(D + 'input[data-f="dob"]').dispatchEvent('change'); await w(100);
  await click('.pane__foot [data-a="edit-save"]', 1600);
  ok(await ev(() => D().profile.dob) && await top() === 0, `Save: back on Profile at the top (${await top()})`);

  // Leaving a changed editor through Back and "Discard" moves on: Profile starts at the top. "Keep editing" stays put.
  await profile(); const y1 = await setTop(260);
  await click('[data-k="row-dob"]');
  await p.fill(D + 'input[data-f="dob"]', '02/14/1990'); await p.locator(D + 'input[data-f="dob"]').dispatchEvent('change'); await w(100);
  await click('.ads-navbar__lead .ads-icon-btn');
  ok(await p.locator(D + '.pdialog').count() === 1, 'Back from a changed editor asks "Discard changes?"');
  await p.locator(D + '.pdialog button:has-text("Keep editing")').click(); await w(500);
  ok(await p.locator(D + 'input[data-f="dob"]').count() === 1, 'Keep editing: still on the editor');
  await click('.ads-navbar__lead .ads-icon-btn');
  await p.locator(D + '.pdialog button:has-text("Discard")').click(); await w(700);
  ok(y1 > 100 && await top() === 0 && await p.locator(D + 'input[data-f="dob"]').count() === 0, `Back, then Discard: Profile starts at the top (${await top()})`);

  // Closing a sheet keeps the screen underneath where it was; opening it again starts at the top
  await ev(() => { VS[1] = makeVS('returning'); goLoc('tab:book'); }); await w(400);
  const m0 = await ev(() => { const m = document.querySelector('#device [data-scroll="main"]'); m.scrollTop = 120; return Math.round(m.scrollTop); });
  await ev(() => A['open-booking']()); await w(600);
  await click('.ads-sheet-header__close');
  ok(await ev(() => !nav().sheet && Math.round(document.querySelector('#device [data-scroll="main"]').scrollTop)) === m0, `Close: the Book tab keeps its position (${m0})`);

  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(`${pass}/${pass + fail} passed`); await br.close(); process.exit(fail ? 1 : 0);
})();

// NMA-697 BR3: the coupon terms links open an external web page (address from AEM), not a sheet in the app.
// Run: node tests/prototype/coupon-terms.cjs   (file://, no server)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const br = await chromium.launch(), p = await (await br.newContext({ viewport: { width: 1400, height: 1500 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), D_ = '#device ', shot = async n => { if (process.env.SHOTS) await p.locator('#device .app').screenshot({ path: path.join(process.env.SHOTS, n + '.png') }); };
  await p.goto('file://' + path.resolve(__dirname, '../../prototypes/sprint4/index.html')); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const open = async (th = 'light') => { await ev(th => { TB.v = 1; TB.dev = 'iphone'; TB.theme = th; TB.cpn = 'current'; VS[1] = makeVS('returning'); V().toast = null; goLoc('coupons'); }, th); await w(700); };
  const native = () => ev(() => { const n = document.querySelector('#device .native'); return n ? n.innerText.replace(/\s+/g, ' ') : ''; });
  await open();
  const link = p.locator(D_ + '.pane:last-child [data-a="coupon-terms"]');
  ok(await link.count() === 1 && await link.getAttribute('role') === 'link' && /Coupon terms and conditions, opens a web page/.test(await link.innerText() + await link.textContent()) && await link.locator('.ads-icon--external').count() === 1, 'My coupons: the terms link says it opens a web page and has the external icon');
  await link.scrollIntoViewIfNeeded(); await shot('list'); await link.click(); await w(300); await shot('list-web');
  ok(/Opens the coupon terms web page/.test(await native()) && /AEM/.test(await native()) && await ev(() => !nav().info), 'tapping it leaves the app for a web page; no sheet opens in the app');
  await p.locator(D_ + '[data-a="native-web"]').click(); await w(300);
  ok(await ev(() => !nav().native && document.activeElement.dataset.a === 'coupon-terms') && await link.count() === 1, 'back in the app: My coupons is as it was, with focus on the link');
  await link.click(); await w(200); await p.keyboard.press('Escape'); await w(200); ok(await ev(() => !nav().native), 'Escape comes back too');
  await p.locator(D_ + '.pane:last-child .cpl__info').first().click(); await w(400); await shot('details');
  const dl = p.locator(D_ + '.cpn-terms--dlg [data-a="coupon-terms"]');
  ok(await dl.count() === 1, 'Coupon details has the same link'); await dl.click(); await w(300); await shot('details-web');
  ok(/Opens the coupon terms web page/.test(await native()), 'and it opens the web page'); await p.locator(D_ + '[data-a="native-web"]').click(); await w(300);
  ok(await ev(() => nav().info && nav().info.stack.length === 1 && /^coupon:/.test(nav().info.stack[0])), 'back in the app: Coupon details is still open');
  await open(); await ev(() => { V().net = 'offline'; render(); }); await w(200); await link.click(); await w(300);
  ok(!(await native()) && /Connect to view the coupon terms/.test(await ev(() => document.querySelector('#device').innerText)), 'offline: a message says a connection is needed');
  await open('dark'); await link.scrollIntoViewIfNeeded(); await link.click(); await w(300); await shot('dark-web');
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(`${pass}/${pass + fail} passed`); await br.close(); process.exit(fail ? 1 : 0);
})();

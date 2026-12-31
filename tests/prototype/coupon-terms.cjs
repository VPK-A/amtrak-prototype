// NMA-697 BR3: the coupon terms links open the terms web page in an in-app browser (Figma CP.6), and Done comes back.
// Run: node tests/prototype/coupon-terms.cjs   (file://, no server)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const br = await chromium.launch(), p = await (await br.newContext({ viewport: { width: 1400, height: 1500 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), D_ = '#device ', shot = async n => { if (process.env.SHOTS) await p.locator('#device .app').screenshot({ path: path.join(process.env.SHOTS, n + '.png') }); };
  await p.goto('file://' + path.resolve(__dirname, '../../prototypes/sprint4/index.html')); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const open = async (th = 'light') => { await ev(th => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.theme = th; TB.cpn = 'current'; VS[1] = makeVS('returning'); V().toast = null; goLoc('coupons'); }, th); await w(700); };
  const native = () => ev(() => { const n = document.querySelector('#device .native'); return n ? (n.getAttribute('aria-label') + ' ' + n.innerText).replace(/\s+/g, ' ') : ''; });
  await open();
  const link = p.locator(D_ + '.pane:last-child [data-a="coupon-terms"]');
  ok(await link.count() === 1 && await link.getAttribute('role') === 'link' && /Coupon terms and conditions, opens a web page/.test(await link.innerText() + await link.textContent()) && await link.locator('.ads-icon--external').count() === 1, 'My coupons: the terms link says it opens a web page and has the external icon');
  await link.scrollIntoViewIfNeeded(); await shot('list'); await link.click(); await w(300); await shot('list-web');
  ok(/Web page: How to Use Amtrak Coupons/.test(await native()) && /Done/.test(await native()) && /https:\/\/www\.amtrak\.com/.test(await native()) && await ev(() => !nav().info), 'tapping it opens the web page in an in-app browser with Done and the address');
  ok(await ev(() => { const i = document.querySelector('#device .wb__page img'), s = i.parentElement; return i.complete && i.naturalWidth === 390 && s.scrollHeight > s.clientHeight + 400 && document.activeElement.classList.contains('wb__done'); }), 'the page picture loads and scrolls, and focus starts on Done');
  ok(await ev(() => { const a = document.querySelector('#device .app').getBoundingClientRect(), n = document.querySelector('#device .native').getBoundingClientRect(), u = document.querySelector('#device .wb__url > span').getBoundingClientRect(), d = document.querySelector('#device .wb__done').getBoundingClientRect(), t = document.querySelector('#device .wb__tools').getBoundingClientRect(); return Math.abs(a.width - n.width) < 1 && Math.abs(a.bottom - n.bottom) < 1 && u.right < t.left && d.left + 40 < u.left; }), 'it fills the screen and the bar does not overlap');
  await p.keyboard.press('Tab'); ok(await ev(() => !!document.activeElement.closest('.native')), 'Tab stays in the web page');
  await p.locator(D_ + '[data-a="native-web"]').click(); await w(300);
  ok(await ev(() => !nav().native && document.activeElement.dataset.a === 'coupon-terms') && await link.count() === 1, 'back in the app: My coupons is as it was, with focus on the link');
  await link.click(); await w(200); await p.keyboard.press('Escape'); await w(200); ok(await ev(() => !nav().native), 'Escape comes back too');
  await p.locator(D_ + '.pane:last-child .cpl__info').first().click(); await w(400); await shot('details');
  const dl = p.locator(D_ + '.cpn-terms--dlg [data-a="coupon-terms"]');
  ok(await dl.count() === 1, 'Coupon details has the same link'); await dl.click(); await w(300); await shot('details-web');
  ok(/Web page: How to Use Amtrak Coupons/.test(await native()), 'and it opens the web page'); await p.locator(D_ + '[data-a="native-web"]').click(); await w(300);
  ok(await ev(() => nav().info && nav().info.stack.length === 1 && /^coupon:/.test(nav().info.stack[0])), 'back in the app: Coupon details is still open');
  await open(); await ev(() => { V().net = 'offline'; render(); }); await w(200); await link.click(); await w(300);
  ok(!(await native()) && /Connect to view the coupon terms/.test(await ev(() => document.querySelector('#device').innerText)), 'offline: a message says a connection is needed');
  await open('dark'); await link.scrollIntoViewIfNeeded(); await link.click(); await w(300); await shot('dark-web');
  for (const [d, o] of [['android', 'portrait'], ['ipad', 'portrait'], ['iphone', 'landscape']]) { await open(); await ev(([d, o]) => { TB.dev = d === 'ipad' ? 'ipad' : 'iphone'; TB.orient = o; if (d === 'android') loc().platform = 'android'; render(); }, [d, o]); await w(300); await ev(() => A['coupon-terms']()); await w(300); await shot('web-' + d + '-' + o);
    ok(await ev(() => { const n = document.querySelector('#device .native').getBoundingClientRect(), s = document.querySelector('#device .wb__page').getBoundingClientRect(); return s.height > 120 && s.width <= n.width + 1 && !!document.querySelector('#device .native [data-a="native-web"]'); }), `${d} ${o}: the page and its close control show`); }
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(`${pass}/${pass + fail} passed`); await br.close(); process.exit(fail ? 1 : 0);
})();

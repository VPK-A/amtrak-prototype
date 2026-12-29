// No fare is preselected on Fare selection (NMA-1772, changed 2026-12-24): regular and corporate travelers choose one.
// Until then the footer has no amount and Continue asks for a fare. A Pass Rider's one fare stays selected.
const { chromium } = require('playwright'); const path = require('path'), url = require('url');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
const D = '#device ', P = D + '.pane:last-child ', FILE = url.pathToFileURL(path.resolve(__dirname, '../../prototypes/sprint4/index.html')).href, SHOT = process.env.SHOTS;
(async () => { const br = await chromium.launch();
 const run = async job => { const p = await br.newPage({ viewport: { width: 1400, height: 1300 }, deviceScaleFactor: SHOT ? 2 : 1, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000); p.on('pageerror', e => ok(false, 'page error ' + e.message));
  await p.goto(FILE); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), shot = async n => { if (SHOT) await p.locator('#device').screenshot({ path: `${SHOT}/${n}.png` }); };
  const open = async ({ js = '', mode = 'v1', sc = 'returning', dev = 'iphone', orient = 'portrait' } = {}) => { await ev(([js, mode, sc, dev, orient]) => { TB.s5rev = false; s5RevApply(); TB.v = 1; TB.dev = dev; TB.orient = orient; TB.s5v = 'f1'; TB.s5d = mode; TB.s6bun = 'ok'; VS[1] = makeVS(sc); goLoc('ff'); const b = D().booking; b.from = 'NYP'; b.to = 'WAS'; b.dep = addDays(TODAY_S, 3); s5().sort = 'dep'; new Function('b', js)(b); render(); }, [js, mode, sc, dev, orient]); await w(150); await p.locator(D + '[data-a="find-trains"]').click(); await w(1200); };
  const cls = async (t, c) => { await ev(([t, c]) => [...document.querySelectorAll(`#device section.pane [data-trip="${t}"] [data-a="s5-fare"][data-cls="${c}"]`)].pop().click(), [t, c]); await w(500); };
  const st = () => ev(() => { const P = [...document.querySelectorAll('#device section.pane')].pop(), f = P.querySelector('.pane__foot'), e = P.querySelector('#s5-fareerr'), vis = e => !!e && e.getClientRects().length > 0;
    return { fare: (P.querySelector('input[name="s5fare"]:checked') || { dataset: {} }).dataset.v || null, on: P.querySelectorAll('.s7fares .is-on').length, other: [...P.querySelectorAll('input[name="s5rtype"]:checked, input[name="s6bundle"]:checked')].length, foot: f.innerText.replace(/\s+/g, ' ').trim(), cart: !!f.querySelector('[data-a="cart-add"]'), dis: f.querySelector('.ads-btn').disabled, err: vis(e) ? e.innerText.trim() : '', focus: document.activeElement === e, fits: vis(e) && (() => { const a = e.getBoundingClientRect(), h = e.previousElementSibling.getBoundingClientRect(); return Math.abs(a.left - h.left) < 1.5 && Math.abs(a.right - h.right) < 1.5; })(), seen: vis(e) && e.getBoundingClientRect().top >= P.querySelector('.pane__scroll').getBoundingClientRect().top - 1 && e.getBoundingClientRect().bottom <= f.getBoundingClientRect().top + 1, brk: /Price breakdown/.test(P.innerText), top: D().s5sel && !!D().s5sel.dep, n: nav().sheet.stack.length }; });
  const cont = async () => { await p.locator(P + '.pane__foot .ads-btn').click(); await w(500); }, flex = async () => { await p.locator(P + 'label[for="s5f-Flex"]').click(); await w(300); };
  const HINT = /Choose a fare( to see your total)? Continue$/;
  if (job.length > 1) for (const [n, t, c, o] of job) await one(n, t, c, o); else await job[0]({ p, P, ev, w, st, open, cls, flex, cont, shot, HINT }); await p.close();
  async function one(n, t, c, o) { const id = n.replace(/\W+/g, '-'); await open(o); await cls(t, c); let s = await st(); await shot(id + '-1');
    ok(!s.fare && !s.on && !s.brk && !s.err, `${n}: no fare is selected`); ok(HINT.test(s.foot) && !/\d/.test(s.foot) && !s.cart && !s.dis, `${n}: no amount yet, and Continue can be tapped (${s.foot})`);
    if (/Rooms/.test(c) || t === 't11') ok(s.other === 1, `${n}: the lowest room or bundle is still selected`);
    const depth = s.n; await cont(); s = await st(); await shot(id + '-2'); ok(s.n === depth && !s.top && /Choose a fare before you continue/.test(s.err) && s.focus && s.seen && s.fits, `${n}: Continue asks for a fare, in view and in focus`);
    await flex(); s = await st(); await shot(id + '-3'); ok(s.fare === 'Flex' && !s.err && s.cart && /\d/.test(s.foot) && !HINT.test(s.foot), `${n}: a choice clears the message and shows the total (${s.foot})`); }
 };
 const CASES = [['Coach', 't4', 'Coach', {}], ['private room', 't7', 'Rooms', {}], ['room bundle', 't11', 'Rooms', {}], ['seat bundle', 't11', 'Coach', {}], ['Coach with discounts', 't4', 'Coach', { js: "b.disc = 'military'" }], ['Coach, V2', 't4', 'Coach', { mode: 'v2', js: "b.disc = 'military'" }], ['Coach, no drawer', 't4', 'Coach', { mode: 'static', js: "b.disc = 'military'" }], ['Coach in points', 't4', 'Coach', { js: "b.pay = 'points'" }], ['Coach, landscape', 't4', 'Coach', { orient: 'landscape' }], ['Coach, iPad', 't4', 'Coach', { dev: 'ipad' }]];
 const extra = async ({ p, P, ev, w, st, open, cls, flex, cont, shot, HINT }) => {
  // Another class or room starts again without a fare
  await open(); await cls('t1', 'Coach'); await flex(); await p.locator(P + '[data-a="s6-cls"][data-v="Business"]').click(); await w(300); let s = await st(); ok(!s.fare && HINT.test(s.foot), 'another class: no fare selected');
  await open(); await cls('t7', 'Rooms'); await flex(); await p.locator(P + 'label[for="s5r-bedroom"]').click(); await w(300); s = await st(); ok(!s.fare && s.other === 1 && HINT.test(s.foot), 'another room type: no fare selected');
  // Round trip: both legs ask
  await open({ js: "b.trip = 'rt'; b.ret = addDays(b.dep, 3)" }); await cls('t4', 'Coach'); s = await st(); ok(/^Departure/.test(s.foot) && HINT.test(s.foot), `round trip, departure (${s.foot})`); await flex(); await cont(); await w(1200); await cls('t1', 'Coach'); s = await st(); ok(!s.fare && /^Trip total/.test(s.foot) && HINT.test(s.foot), `round trip, return (${s.foot})`); await flex(); s = await st(); ok(/Trip total/.test(s.foot) && /\$\d/.test(s.foot) && /round trip/.test(s.foot), `round trip: the total covers both legs (${s.foot})`);
  // TripLink chooses too; Pass Rider keeps its one fare
  await open({ sc: 'triplink' }); await cls('t4', 'Coach'); s = await st(); ok(!s.fare && HINT.test(s.foot), 'TripLink: no fare is selected');
  await open({ sc: 'passrider', js: "b.intent = 'pr'; b.prType = 'leisure';" }); await cls('t4', 'Coach'); s = await st(); await shot('pass-rider'); ok(s.cart && !HINT.test(s.foot), `Pass Rider: the one fare is ready to continue (${s.foot})`);
 };
  await Promise.all([run(CASES.slice(0, 4)), run(CASES.slice(4, 7)), run(CASES.slice(7)), run([extra])]);
  await br.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); })();

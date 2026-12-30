// Price note: “Discounts applied later.” shows on search results only, and only when a traveler discount or a code
// lowers a price on the list. Fare selection never says “applied later” or “before discounts”, in any discount design.
const { chromium } = require('playwright'); const path = require('path'), url = require('url');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
const D = '#device ', FILE = url.pathToFileURL(path.resolve(__dirname, '../../prototypes/sprint4/index.html')).href, SHOT = process.env.SHOTS;
const LATER = /Discounts applied later/, BEFORE = /applied later|before (your Pass Rider )?discounts?/i;
(async () => { const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1400, height: 1300 }, deviceScaleFactor: SHOT ? 2 : 1, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000); p.on('pageerror', e => ok(false, 'page error ' + e.message));
  await p.goto(FILE); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), shot = async n => { if (SHOT) await p.locator('#device').screenshot({ path: `${SHOT}/${n}.png` }); };
  const open = async (js, mode, sc = 'returning') => { await ev(([js, mode, sc]) => { TB.s5rev = false; s5RevApply(); TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.s5v = 'f1'; TB.s5d = mode; TB.s6bun = 'ok'; VS[1] = makeVS(sc); goLoc('ff'); const b = D().booking; b.from = 'NYP'; b.to = 'WAS'; b.dep = addDays(TODAY_S, 3); s5().sort = 'dep'; new Function('b', js)(b); render(); }, [js, mode, sc]); await w(150); await p.locator(D + '[data-a="find-trains"]').click(); await w(3000); };
  const note = () => ev(() => { const e = [...document.querySelectorAll('#device section.pane')].pop().querySelector('.s5n__t'); return e ? e.innerText.trim() : ''; }), pane = () => ev(() => [...document.querySelectorAll('#device section.pane')].pop().innerText.replace(/\s+/g, ' '));
  const pick = async (t, c) => { await ev(([t, c]) => [...document.querySelectorAll(`#device section.pane [data-trip="${t}"] [data-a="s5-fare"][data-cls="${c}"]`)].pop().click(), [t, c]); await w(400); };
  const CASES = [['no discount', '', false], ['two adults, no discount', 'b.pax.adult = 2', false], ['military', "b.disc = 'military'", true], ['a child', 'b.pax.child = 1', true], ['a senior', 'b.pax.senior = 1', true]];
  for (const mode of ['v1', 'v2', 'static']) for (const [n, js, want] of CASES) { await open(js, mode); const t = await note(); if (mode === 'v1') await shot(n.replace(/\W+/g, '-')); ok(/^One-way price per traveler\./.test(t) && LATER.test(t) === want, `${mode}, results, ${n}: “${t}”`);
    for (const [tr, c] of mode === 'v1' ? [['t4', 'Coach'], ['t7', 'Rooms'], ['t9', 'Business'], ['t11', 'Rooms']] : [['t4', 'Coach']]) { if (tr !== 't4') await open(js, mode); await pick(tr, c); const f = await pane(); if (mode === 'v1' && want && n === 'military') await shot(`fare-${tr}`); ok(/Choose a fare|Continue/.test(f) && !BEFORE.test(f), `${mode}, fare selection ${tr} ${c}, ${n}: no “later” or “before discounts” (${await note()})`); } }
  // A code on its own, then in points (codes don't apply to points)
  await open("b.code = { code: 'FALL', name: 'Fall sale', benefit: '10% off', pct: 10 }; b.codeState = null", 'v1'); ok(LATER.test(await note()), 'results, promo code: discounts applied later');
  await open("b.disc = 'military'; b.pay = 'points'", 'v1'); ok(!LATER.test(await note()), `results, points: its own note (${await note()})`);
  for (const mode of ['current', 'summary', 'rules']) { await open('', mode); ok(!LATER.test(await note()), `${mode}, results, no discount`); await pick('t4', 'Coach'); ok(!BEFORE.test(await pane()), `${mode}, fare selection: no “before discounts”`); }
  console.log(`${pass}/${pass + fail} passed`); await br.close(); process.exit(fail ? 1 : 0); })();

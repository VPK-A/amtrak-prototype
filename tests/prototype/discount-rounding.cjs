// Each discount rounds up to a whole dollar before it's taken off (Amtrak doesn't show cents), on every screen
const { chromium } = require('playwright'); const path = require('path'), url = require('url');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
const D = '#device ';
(async () => { const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 1300 }, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000); p.on('pageerror', e => ok(false, 'page error ' + e.message));
  await p.goto(url.pathToFileURL(path.resolve(__dirname, '../../prototypes/sprint4/index.html')).href); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  const low = async () => { await ev(() => { const r = document.querySelectorAll('#device section.pane'), q = r[r.length - 1], h = q && q.querySelector('input[name="s5rtype"]:not(:disabled), input[name="s6bundle"]:not(:disabled)'); if (h && !q.querySelector('input[name="s5rtype"]:checked, input[name="s6bundle"]:checked')) h.click(); const P = [...document.querySelectorAll('#device section.pane')].pop(), i = P && P.querySelector('input[name="s5fare"]'); if (i && !P.querySelector('input[name="s5fare"]:checked')) i.click(); }); await w(150); }; // no fare is preselected (NMA-1772): choose the lowest
  const open = async (mode, js) => { await ev(([mode, js]) => { TB.s5rev = false; s5RevApply(); TB.v = 1; TB.dev = 'iphone'; TB.s5v = 'f1'; TB.theme = 'light'; TB.s6bun = 'ok'; TB.s5d = mode; VS[1] = makeVS('returning'); goLoc('ff'); const b = D().booking; b.from = 'NYP'; b.to = 'WAS'; b.dep = addDays(TODAY_S, 3); s5().sort = 'dep'; new Function('b', js)(b); render(); }, [mode, js]); await w(200); await p.locator(D + '[data-a="find-trains"]').click(); await w(3000); };
  const pick = async (t, c) => { await ev(([t, c]) => [...document.querySelectorAll(`#device section.pane [data-trip="${t}"] [data-a="s5-fare"][data-cls="${c}"]`)].pop().click(), [t, c]); await w(500); await low(); };
  const txt = () => ev(() => { const P = [...document.querySelectorAll('#device section.pane')].pop(); P.querySelectorAll('details').forEach(d => { d.open = true; }); return P.innerText.replace(/\s+/g, ' '); });
  const cents = t => (t.match(/\$[\d,]+\.\d\d/g) || []);
  // The sums, against the rule: every traveler's discount rounded up, then the code's
  const r = await ev(() => { TB.s5rev = false; s5RevApply(); VS[1] = makeVS('returning'); const b = D().booking, tr = { name: 'Northeast Regional' }, out = {}; TB.s5d = 'rules'; b.pay = 'cash'; b.pax = { adult: 0, senior: 2, ya: 0, youth: 0, child: 0, infant: 0 }; out.two = s5RuleTotal(b, tr, 'Coach', 35, 0); b.pax = { adult: 1, senior: 0, ya: 0, youth: 0, child: 1, infant: 0 }; out.child = s5RuleTotal(b, tr, 'Coach', 35, 0); out.room = s5RuleTotal(b, tr, 'Rooms', 1794, 1); b.pax = { adult: 0, senior: 1, ya: 0, youth: 0, child: 0, infant: 0 }; b.code = { code: 'X', name: 'X', benefit: '10% off', pct: 10 }; b.codeState = 'applied'; out.code = s5RuleTotal(b, tr, 'Coach', 35, 0); b.code = null; out.whole = s5RuleTotal(b, tr, 'Coach', 40, 0); return out; });
  ok(r.two.full === 70 && r.two.net === 62, `2 seniors at $35: $4 off each, $70 to $62 (${r.two.net})`);
  ok(r.child.net === 52, `adult and child at $35: 50% off rounds up to $18, $52 (${r.child.net})`);
  ok(r.room.net === 1704, `child in a $1,794 room: 5% rounds up to $90 (${r.room.net})`);
  ok(r.code.net === 27, `senior with a 10% code at $35: $4, then $4 more, $27 (${r.code.net})`);
  ok(r.whole.net === 36, 'a discount that is already whole doesn’t change ($40, $4 off)');
  // On the screens, in each discount design
  for (const mode of ['static', 'cart', 'v1', 'v2', 'rules', 'summary']) for (const [t, c, n] of [['t1', 'Coach', 'direct seat'], ['t9', 'Business', 'seat bundle'], ['t7', 'Rooms', 'direct room'], ['t11', 'Rooms', 'room bundle']]) {
    await open(mode, 'b.pax.senior = 1; b.pax.child = 1'); let bad = cents(await txt()); await pick(t, c); await low(); const fare = await txt(); bad = bad.concat(cents(fare));
    const amt = await ev(() => { const e = [...document.querySelectorAll('#device .pane:last-child .s5-ffoot__amt')].pop().cloneNode(true); e.querySelectorAll('s, .ads-sr-only').forEach(x => x.remove()); return e.textContent.trim(); });
    await low(); await p.locator(D + '.pane:last-child [data-a="cart-add"]').click(); await w(300); const sel = await ev(() => { const s = D().s5sel.dep, b = D().booking, res = s5Trips(b, 'dep'); return '$' + s5SelTotal(b, res.list.find(x => x.id === s.trip), res, s).toLocaleString('en-US'); });
    ok(!bad.length && sel === amt, `${mode}, ${n}: whole dollars, and the total carries on unchanged (${amt} / ${sel}${bad.length ? ' cents: ' + bad.slice(0, 3) : ''})`); }
  // The price drawer's lines add up
  await open('cart', 'b.pax.senior = 1; b.pax.child = 1'); await pick('t1', 'Coach'); const s = await ev(() => { const n = e => { const c = e.cloneNode(true); c.querySelectorAll('s').forEach(x => x.remove()); const m = c.textContent.replace(/[^\d.−]/g, '').replace('−', '-'); return +m; }; const r = [...document.querySelectorAll('#device .pane:last-child .s5-savacc .s5-tot__row dd')].map(n); return { sum: r.slice(0, -1).reduce((a, x) => a + x, 0), total: r[r.length - 1], r }; });
  ok(s.r.length > 2 && s.sum === s.total, `the price drawer’s lines add up to its total (${s.r.join(', ')})`);
  await br.close(); console.log(`${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0); })();

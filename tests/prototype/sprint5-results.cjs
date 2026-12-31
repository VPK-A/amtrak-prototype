// Sprint 5 · Fare search results: the approved stories (NMA-748, 1094, 1096, 759, 1098, 1097, 1095), the proposed
// designs being tagged as such, Sprint 4 rules still holding (cart, assistance), and axe in light and dark.
const { chromium } = require('playwright');
const AXE = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const res = []; const ok = (c, m) => { res.push([!!c, m]); console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 1100 }, reducedMotion: 'reduce' });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname, '../../prototypes/sprint4/index.html')).href);
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  await p.addScriptTag({ content: AXE });
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), D_ = '#device ';
  const low = async () => { await ev(() => { const r = document.querySelectorAll('#device section.pane'), q = r[r.length - 1], h = q && q.querySelector('input[name="s5rtype"]:not(:disabled), input[name="s6bundle"]:not(:disabled)'); if (h && !q.querySelector('input[name="s5rtype"]:checked, input[name="s6bundle"]:checked')) h.click(); const P = [...document.querySelectorAll('#device section.pane')].pop(), i = P && P.querySelector('input[name="s5fare"]'); if (i && !P.querySelector('input[name="s5fare"]:checked')) i.click(); }); await w(150); }; // no fare is preselected (NMA-1772): choose the lowest
  const open = async (sc = 'returning', js = '', th = 'light') => { await ev(([sc, js, th]) => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.theme = th; TB.s5v = TB.s5vNext || 'legacy'; TB.s5d = 'current'; VS[1] = makeVS(sc); V().toast = null; goLoc('ff'); const b = D().booking; b.from = 'NYP'; b.to = 'WAS'; b.dep = '2026-11-05'; if (js) eval(js); render(); }, [sc, js, th]); await w(300); };
  const find = async () => { await p.locator(D_ + '[data-a="find-trains"]').click(); await w(3000); };
  const txt = () => ev(() => document.querySelector('#device').innerText.replace(/\s+/g, ' '));
  // Proposed tags can be hidden by a skin (wireframe branch), so they're checked in the markup, not on screen
  const tags = () => ev(() => [...document.querySelectorAll('#device .s5-tag')].map(e => e.textContent).join(' | '));
  const stack = () => ev(() => nav().sheet ? nav().sheet.stack.map(r => r.s + (r.p.leg || '')).join('>') : '');
  // Sprint 7 added Traveler information, Add-ons and Seats between Accommodations and the trip summary: step through them
  const toSum = async () => { for (let i = 0; i < 4; i++) { const more = await ev(() => { const e = [...document.querySelectorAll('#device section.pane [data-a="s7-next"]')].pop(); if (!e) return false; e.click(); return true; }); if (!more) break; await w(400); } };
  const cards = () => ev(() => [...document.querySelectorAll('#device .s5-trip')].map(c => ({ id: c.dataset.trip, text: c.innerText.replace(/\s+/g, ' '), cls: [...c.querySelectorAll('.s5-class')].map(b => [b.dataset.cls, b.disabled, b.querySelector('.s5-class__price').textContent]) })));
  const axe = async n => { const v = await ev(async () => (await axe.run('#device .psheet', { resultTypes: ['violations'] })).violations.map(x => x.id + ':' + x.nodes.length)); ok(!v.length, `axe ${n} (${v})`); };

  // ---- NMA-748 one-way results ----
  await open(); await find();
  let t = await txt(), c = await cards();
  ok(await stack() === 'ff>handoff' && /Departure/.test(t), 'Find trains opens the Departure results');
  ok(/NYP New York .* WAS Washington/.test(t) && /Thu, Nov 5 · 1 adult · 11 trips/.test(t), 'AC1 header: route, date, travelers and number of results');
  ok(c.length === 11, 'AC7 every trip returned is shown (11), none truncated');
  const segs = await ev(() => s5Sorted(s5Trips(D().booking, 'dep').list).map(x => [x.segs, x.dep, x.status, x.low]));
  { const rk = x => x[2] === 'canceled' ? 2 : x[3] === null || x[3] === Infinity ? 1 : 0; ok(segs.every((x, i) => !i || rk(x) > rk(segs[i - 1]) || (rk(x) === rk(segs[i - 1]) && x[1] >= segs[i - 1][1])), 'AC6 default order: earliest departure first among bookable trips, then sold-out, then canceled (design decision SR.31)'); }
  ok(segs.some(x => x[2] === 'canceled') && segs.some(x => x[3] === Infinity) && segs.findIndex(x => x[3] === Infinity) < segs.length - 1, 'AC6 canceled and sold-out trips keep their sorted place');
  ok(c.some(x => /Canceled/.test(x.text)) && c.some(x => /Delayed 25 min/.test(x.text)), 'AC4 delayed and canceled trips are shown');
  ok(c.some(x => x.cls.length && x.cls.every(k => k[2] === 'Sold out')), 'AC5 a fully sold-out trip is still shown');
  await open('returning', "D().booking.dep = TODAY_S"); await find();
  ok((await cards()).every(x => !/6:10 AM|7:00 AM/.test(x.text)) && (await cards()).some(x => /Delayed/.test(x.text)), 'AC4 departed trains are gone today; a delayed one stays until it actually leaves');
  await open('rpa'); await find();
  ok((await cards()).length === 11, 'AC3 a discount doesn’t filter out trips');

  // ---- NMA-1094 trip card ----
  await open(); await find(); c = await cards();
  const by = id => c.find(x => x.id === id);
  ok(/Northeast Regional 171/.test(by('t1').text) && /6:10 AM .*8:44 AM/.test(by('t1').text) && /2h 34m · Direct/.test(by('t1').text), 'train name and number, departure, arrival, duration, Direct');
  ok(/9:25 AM 9:50 AM/.test(by('t3').text.replace(/Scheduled |Now /g, '')), 'delayed: scheduled and updated times both shown');
  ok(await ev(() => !!document.querySelector('#device [data-trip="t3"] s.s5-was') && !!document.querySelector('#device [data-trip="t3"] b.s5-now')), 'delayed: updated time is visually distinct from the scheduled one');
  ok(/\+1 day/.test(by('t8').text) && /Overnight/.test(by('t8').text), 'arrival on a later day and the overnight indicator (direct)');
  ok(/Overnight/.test(by('t11').text) && /3 segments/.test(by('t11').text), 'overnight indicator on a multi-segment trip, with its number of segments');
  ok(/2 segments · 45m layover in Philadelphia/.test(by('t9').text), 'multi-segment: segments and layover');
  ok(/Self-transfer: change stations/.test(by('t10').text) && await ev(() => !document.querySelector('#device .s5-trip__svc .ads-icon') && /Train and bus/.test(document.querySelector('#device [data-trip="t10"] .s5-trip__svc').textContent)), 'no service icon on the card (service type stays for screen readers) and the self-transfer indicator');

  // ---- NMA-1096 classes of service ----
  ok(by('t1').cls.map(k => k[0]).join() === 'Coach,Business' && by('t2').cls.map(k => k[0]).join() === 'Business,First' && by('t7').cls.map(k => k[0]).join() === 'Coach,Business,Rooms', 'classes in order; First only on Acela, rooms on non-Acela; unoffered classes hidden');
  ok(by('t4').cls[1][1] && by('t4').cls[1][2] === 'Sold out' && !by('t4').cls[0][1], 'a sold-out class is shown and disabled beside an available one');
  ok(/^\$\d+$/.test(by('t1').cls[0][2]), 'lowest fare shown per class');

  // ---- NMA-1098 / 1097 / 1095 ----
  ok(/Seat prices are per traveler, one way/.test(await txt()), 'pricing note on the results screen');
  await p.locator(D_ + '[data-topic="s5-pricing"]').click(); await w(400);
  ok(/Seats/.test(await txt()) && /Rooms/.test(await txt()) && /per traveler/.test(await txt()) && /covers everyone in the room/.test(await txt()), 'pricing sheet explains seat and room prices'); await axe('pricing sheet');
  await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300);
  ok(await ev(() => TB.s5c == null) && await p.locator(D_ + '[data-topic="s5-classes"]').count() === 1 && await p.locator(D_ + '[data-topic="s5-fares"]').count() === 0, 'Concept Update 1 is the default: Compare classes on results (NMA-756); fare types are on Choose a fare, not results (NMA-1097)');
  ok(!/crosses the U.S.–Canada border/.test(await txt()), 'no border information on a domestic trip');
  await open('returning', "s5().outcome = 'border'"); await find();
  ok(/This trip crosses the U\.S\.–\s*Canada border/.test(await txt()), 'border information on a cross-border trip');
  await p.locator(D_ + '[data-topic="s5-border"]').click(); await w(400);
  ok(/passport/.test(await txt()), 'border sheet shows what to expect');

  await open(); await find(); await p.locator(D_ + '[data-trip="t1"] .s5-details').click(); await w(400);
  ok(/Trip details/.test(await txt()) && /Washington/.test(await ev(() => document.querySelector('#device #s5d-panel').innerText)) && !/Amenities/.test(await txt()) && await stack() === 'ff>handoff', 'NMA-1093: Details opens the route without leaving results');
  const nStops = () => ev(() => document.querySelectorAll('#device #s5d-panel .s5-stop').length);
  const s0 = await nStops(); await p.locator(D_ + '[data-a="s5-stops"]').first().click(); await w(300);
  ok(s0 === 2 && await nStops() > 2 && /Hide stops/.test(await txt()) && /Times can change/.test(await txt()), `NMA-1093: collapsed to first and last stop by default, expands to every stop (${s0})`); await axe('trip details');
  await p.locator(D_ + '#s5d-services').click(); await w(300);
  ok(/Amenities and add-ons/.test(await txt()) && /Sprint 6 · NMA-1092/.test(await tags()), 'Services (NMA-1092) is tagged Sprint 6');
  await ev(() => { s5().dtab = 'route'; });
  await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300);
  await p.locator(D_ + '[data-trip="t2"] .s5-details').click(); await w(400);
  ok(/Nonstop · /.test(await txt()) && await p.locator(D_ + '[data-a="s5-stops"]').count() === 0, 'NMA-1093: a nonstop train says so, with no expand');
  await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300);
  await p.locator(D_ + '[data-trip="t10"] .s5-details').click(); await w(400);
  t = await txt();
  ok(/Connection in .* · 1h 10m/.test(t) && /Self-transfer/.test(t) && /partner bus company/.test(t) && await ev(() => document.querySelectorAll('#device .s5-seg').length) === 2, 'NMA-1093: each segment separately, with the connection, self-transfer and the bus operator');
  await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300);
  // ---- NMA-759 unsuccessful searches ----
  await open('returning', "s5().outcome = 'nodate'"); await find();
  ok(/No available trains on this route on Thu, Nov\. 5/.test(await txt()) && /next trains are on Sat, Nov\. 7/.test(await txt()) && await stack() === 'ff', 'no trains on the date: says so and names the next date');
  await p.locator(D_ + '.pdialog button', { hasText: 'See trains on Sat, Nov. 7' }).click(); await w(500);
  ok(await stack() === 'ff>handoff' && /Sat, Nov 7/.test(await txt()), 'the next date opens its results');
  await open('returning', "s5().outcome = 'noroute'"); await find();
  ok(/No trains between these stations/.test(await txt()) && await stack() === 'ff', 'route not served');
  await p.locator(D_ + '.pdialog button', { hasText: 'Change stations' }).click(); await w(300);
  ok(await ev(() => D().booking.from === 'NYP' && D().booking.to === 'WAS'), 'Fare Finder values are kept after an error');
  await open('assist', "s5().outcome = 'assist'"); await find();
  ok(!/Assistance isn’t available at this station/.test(await txt()) && await stack() === 'ff>handoff' && await ev(() => !S5_OUTCOMES.some(o => o[0] === 'assist')), 'assistance not available moved to NMA-620 (Sprint 7): no Sprint 5 dialog or outcome');
  await open('returning', "V().net = 'error'"); await find();
  ok(/We couldn’t search right now/.test(await txt()) && !/\b\d{3}\b error|Error code/.test(await txt()) && await p.locator(D_ + '[data-a="retry"]').count() === 1, 'technical failure: clear message, retry, no codes');

  // ---- Offline on results, cart (Sprint 4 rule), round trip (proposed) ----
  await open(); await find(); await ev(() => { V().net = 'offline'; render(); }); await w(200);
  await p.locator(D_ + '[data-a="s5-fare"]:not([disabled])').first().click(); await w(300);
  ok(/You’re offline/.test(await txt()) && await stack() === 'ff>handoff' && !(await ev(() => (D().cart || []).length)), 'offline: results stay visible, choosing a fare is blocked');
  await ev(() => { V().net = 'online'; V().toast = null; render(); });
  // ---- Choose a fare (proposed; follows the current app: class, fare options, price, Continue) ----
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  t = await txt();
  ok(await stack() === 'ff>handoff>s5faredep' && /Accommodations/.test(t) && /Choose a class of service/.test(t) && !(await ev(() => (D().cart || []).length)), 'choosing a class opens Accommodations (Sprint 6 NMA-1772); nothing in the cart yet');
  ok(/171 Northeast Regional/.test(t) && /6:10am/.test(t) && /8:44am/.test(t) && await ev(() => document.querySelector('#device .pane:last-child .s6-class[aria-pressed="true"]').dataset.v === 'Coach'), 'the trip summary and the chosen class are shown');
  ok(/Value/.test(t) && /Flex/.test(t) && /30% cancellation fee applies/.test(t) && /No cancellation fee/.test(t) && /per traveler/.test(t), 'fare options show their price and rules');
  const amt = () => ev(() => document.querySelector('#device .pane:last-child .s5-ffoot__amt').textContent);
  await low(); const a1 = await amt(); await p.locator(D_ + '.pane:last-child #s5f-Flex').check({ force: true }); await w(300);
  await low(); ok(a1 !== await amt() && await ev(() => document.querySelector('#device .pane:last-child [data-a="cart-add"]').dataset.fare) === 'Flex' && /for 1 traveler/.test(await txt()), 'choosing a fare updates the price and what Continue adds');
  await p.locator(D_ + '.pane:last-child [data-a="s6-cls"][data-v="Business"]').click(); await w(300);
  await low(); ok(await p.locator(D_ + '.pane:last-child [data-a="s6-cls"][data-v="Business"][aria-pressed="true"]').count() === 1 && await ev(() => document.querySelector('#device .pane:last-child [data-a="cart-add"]').dataset.cls) === 'Business', 'class buttons switch class without going back to results'); await axe('choose a fare');
  await open(); await find(); await p.locator(D_ + '[data-trip="t4"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(await ev(() => document.querySelector('#device .pane:last-child [data-a="s6-cls"][data-v="Business"]').disabled) && /Sold out/.test(await txt()), 'a sold-out class is shown and disabled');
  await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(500);
  await toSum();
  ok(await ev(() => (D().cart || []).length === 1) && await stack() === 'ff>handoff>s5faredep>s7trav>s7addons>s5sum' && /In your cart/.test(await txt()) && /1 Coach seat/.test(await txt()) && /Sale fare/.test(await txt()), 'Continue adds to the simulated cart and shows the trip summary (Sprint 4 abandon rule still has something to act on)');
  await open('returning', "D().booking.trip = 'rt'; D().booking.ret = '2026-11-08'"); await find();
  await p.locator(D_ + '[data-a="s5-fare"]:not([disabled])').first().click(); await w(500); await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(700);
  ok(await stack() === 'ff>handoff>s5faredep>handoffret' && /WAS Washington .* NYP New York/.test(await txt()) && /Sprint 6 · NMA-1109/.test(await txt()) && !(await ev(() => (D().cart || []).length)), 'round-trip: the return step follows the departure fare, tagged Proposed');
  await p.locator(D_ + '.pane:last-child [data-a="s5-fare"]:not([disabled])').first().click(); await w(500); await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(700);
  await toSum();
  ok(/Trip summary Departure .*Thu\w*, 11\/05.* Return .*Sun\w*, 11\/08/.test(await txt()), 'the trip summary shows both legs');

  // ---- Canadian stations and real border crossings ----
  ok(await ev(() => ['TWO', 'MTR', 'VAC'].every(c => ST[c] && ST[c].country === 'CA') && ST.NYP.country === 'US'), 'Toronto, Montreal and Vancouver are stations');
  await open('returning', "D().booking.to = 'MTR'"); await find(); t = await txt();
  ok(/MTR Montreal/.test(t) && /Adirondack/.test(t) && /This trip crosses the U\.S\.–\s*Canada border/.test(t) && (await cards()).every(x => /Crosses the border/.test(x.text)), 'New York to Montreal: Adirondack trips, border alert and card flags without the test control');
  await open('returning', "const b = D().booking; b.from = 'SEA'; b.to = 'VAC'"); await find();
  ok(/Amtrak Cascades/.test(await txt()) && /crosses the U\.S\.–\s*Canada border/.test(await txt()), 'Seattle to Vancouver: Cascades, crosses the border');
  await open('returning', "const b = D().booking; b.from = 'WAS'; b.to = 'TWO'"); await find();
  ok(/Maple Leaf/.test(await txt()) && /2 segments/.test(await txt()), 'Washington to Toronto connects to the Maple Leaf');
  await open('returning', "const b = D().booking; b.from = 'TWO'; b.to = 'MTR'"); await find();
  ok(/No trains between these stations/.test(await txt()) && await stack() === 'ff', 'Toronto to Montreal is not an Amtrak route');
  await open(); await find();
  ok(!/crosses the U.S.–Canada border/.test(await txt()), 'domestic trips still show no border information');

  // ---- Results drawer: Pay with points, and the trip total on a round trip (proposed) ----
  await low(); ok(await p.locator(D_ + '.pane:last-child .pane__foot #s5-points').count() === 1, 'Departure has a drawer with Pay with points');
  await p.locator(D_ + '#s5-points').check({ force: true }); await w(300);
  ok(await ev(() => D().booking.pay === 'points') && /pts/.test(await ev(() => document.querySelector('#device .s5-class__price').textContent)), 'turning on points switches the prices to points');
  await open('returning', "const b = D().booking; b.code = { code: 'FALL', benefit: '10% off' }; b.codeText = 'FALL'; b.codeState = 'applied'"); await find();
  await p.locator(D_ + '#s5-points').click({ force: true }); await w(300);
  t = await txt();
  ok(await ev(() => D().booking.pay === 'points' && !!D().booking.code) && !(await ev(() => document.querySelector('.pdialog'))) && /Promo codes and coupons don’t apply to points/.test(t) && /Passenger discounts still apply/.test(t), 'NMA-761 AC#3: with a code, points switch straight away and the results say the code isn’t used');
  ok(!/Code FALL applies/.test(t), 'NMA-761 AC#3: the code is not shown as applying to points');
  await p.locator(D_ + '#s5-points').uncheck({ force: true }); await w(300);
  ok(/Code FALL applies/.test(await txt()) && !/isn’t used while prices are in points/.test(await txt()), 'switching back to cash brings the code back');
  await open('returning', "const b = D().booking; b.pay = 'points'"); await find();
  ok(await p.locator(D_ + '#s5-points').count() === 1 && /Prices in points/.test(await txt()) && !/Proposed · NMA-761/.test(await tags()), 'NMA-761 AC#1: a points search shows points, with the switch on results (approved, no Proposed tag)');
  await open('passrider', "const b = D().booking; b.intent = 'pr'; b.prType = 'leisure'"); await find();
  ok(await p.locator(D_ + '#s5-points').count() === 0, 'NMA-761 AC#4: no cash/points switch for Pass Rider');
  await open('returning', "const b = D().booking; b.trip = 'rt'; b.ret = '2026-11-08'"); await find();
  await low(); ok(!/Trip total/.test(await ev(() => document.querySelector('#device .pane:last-child .pane__foot').innerText)), 'Departure drawer has no total yet');
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  await low(); const depAmt = await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot__amt').textContent);
  await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(700);
  await low(); let f = await ev(() => document.querySelector('#device .pane:last-child .pane__foot').innerText.replace(/\s+/g, ' '));
  ok(f.includes('Trip total so far ' + depAmt) && !/Choose a fare/.test(f) && /Pay with points/.test(f) && await ev(() => !document.querySelector('#device .pane:last-child .s5-totacc').open), 'Return drawer: trip total so far, collapsed by default, with Pay with points');
  await p.locator(D_ + '.pane:last-child .s5-totacc > summary').click(); await w(300);
  f = await ev(() => document.querySelector('#device .pane:last-child .pane__foot').innerText.replace(/\s+/g, ' '));
  ok(f.includes('Departure ' + depAmt) && /Return Choose a fare/.test(f), 'opening it shows the departure cost and the return still to choose');
  await p.locator(D_ + '#s5-points').check({ force: true }); await w(300);
  ok(await ev(() => document.querySelector('#device .pane:last-child .s5-totacc').open), 'it stays open after switching to points'); await p.locator(D_ + '#s5-points').uncheck({ force: true }); await w(300);
  await p.locator(D_ + '.pane:last-child [data-a="s5-fare"]:not([disabled])').first().click(); await w(500);
  await low(); f = await ev(() => document.querySelector('#device .pane:last-child .pane__foot').innerText.replace(/\s+/g, ' '));
  const num = x => +x.replace(/[^0-9.]/g, ''), m = f.match(/Trip total (\$[\d.,]+) Departure (\$[\d.,]+) Return (\$[\d.,]+)/);
  ok(m && Math.abs(num(m[2]) + num(m[3]) - num(m[1])) < 0.01 && f.includes('Return ' + m[3] + ' for 1 traveler'), `return fare: trip total, each leg, and the return price by Continue (${f})`); await axe('return fare with total');

  // ---- Results concepts (design exploration): compare the experience of each class ----
  ok(await ev(() => [...document.querySelector('#tbS5c').options].map(o => o.text.split(':')[0]).join()) === 'Concept Update 1,Concept Update 3,Concept Update 4' && /\(Sprint 5\)/.test(await ev(() => document.querySelector('label[for="tbS5c"]').textContent)), 'concept switcher: Current, Concept Update 1, Concept Update 2 (labelled Sprint 5)');
  await open('returning', "TB.s5c = 'c1'"); await find();
  ok(await p.locator(D_ + '[data-topic="s5-fares"]').count() === 0 && await p.locator(D_ + '[data-topic="s5-classes"]').count() === 1 && /Proposed · Concept Update 1/.test(await tags()), 'Concept 1: Compare classes on results, no fare comparison (NMA-1097 moved to Choose a fare); tagged Proposed');
  await p.locator(D_ + '[data-topic="s5-classes"]').click(); await w(400);
  t = await txt();
  ok(/Compare classes/.test(t) && /No middle seat and plenty of legroom/.test(t) && /1\/3/.test(t) && await p.locator(D_ + '.s5-cx__pager [data-a="s5-cmp-step"]').count() === 2 && /What’s included/.test(t) && /Refund policy/.test(t) && await ev(() => [...document.querySelectorAll('#device .s5-cx__tabs [role="tab"]')].map(e => e.childNodes[0].textContent).join()) === 'Coach,Business,First,Private Room' && await p.locator(D_ + '#s5cmp-Coach[aria-selected="true"]').count() === 1 && await p.locator(D_ + '.s5-cx__media img').count() === 1 && await stack() === 'ff>handoff', 'Concept 1: Compare classes drawer (Figma 1322:304876) has a tab per class, with a photo, description and what the class offers, without leaving results'); await axe('compare classes');
  await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300);
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(await p.locator(D_ + '.pane:last-child [data-topic="s5-fares"]').count() === 1, 'Concept 1: fare types are compared on Choose a fare');
  ok(await ev(() => { TB.s5c = 'c2'; return s5c(); }) === 'c1' && await ev(() => { TB.s5c = null; return s5c(); }) === 'c1', 'retired concepts (Current, Concept Update 2) fall back to Concept Update 1'); await ev(() => { TB.s5c = null; });

  // ---- Discount pricing concept (exploration): strikethrough for one traveler ----
  ok(await ev(() => [...document.querySelector('#tbS5d').options].map(o => o.value).join()) === 'v1,v2,static' && /Savings drawer/.test(await ev(() => document.querySelector('label[for="tbS5d"]').textContent)), 'savings drawer switcher: V1 (default), V2 and no drawer');
  // The two pricing options: strikethrough by the price (default, nothing opens) and the price drawer
  ok(await ev(() => { const v = TB.s5d; delete TB.s5d; const d = s5dm(); TB.s5d = v; return d; }) === 'v1', 'the savings drawer starts with V1');
  await open('returning', "b.pax.senior = 1; TB.s5d = 'static'"); await find();
  ok(!(await ev(() => document.querySelectorAll('#device .s5-class s').length)), 'default pricing: cards show full prices, nothing struck through');
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  await low(); ok(await ev(() => { const f = document.querySelector('#device .pane:last-child .s5-ffoot__amt'); return !!f.querySelector('s.s5-ffoot__was') && !!f.querySelector('.s5-ffoot__ic') && !document.querySelector('#device .pane:last-child .s5-savacc') && !document.querySelector('#device .pane:last-child .s5-fopt s'); }), 'default pricing: the price beside Continue is struck through with the discount icon; fares are full price; nothing opens');
  await open('returning', "b.pax.senior = 1; TB.s5d = 'cart'"); await find();
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  await low(); await p.locator(D_ + '.pane:last-child .s5-savacc summary').click(); await w(300);
  await low(); ok(await ev(() => { const d = document.querySelector('#device .pane:last-child .s5-savacc'), f = document.querySelector('#device .pane:last-child .s5-ffoot__amt'); return d.open && /Total savings/.test(d.innerText) && /Total/.test(d.querySelector('.s5-tot__row--total').innerText) && !!d.querySelector('.s5-tot__row s') && !f.querySelector('s'); }), 'price drawer: opens to Total savings, struck prices on discounted lines and a Total; the price beside Continue has no strikethrough');
  const code = "const b = D().booking; b.code = { code: 'FALL', benefit: '20% off' }; b.codeText = 'FALL'; b.codeState = 'applied'";
  const strikeOf = id => ev(id => [...document.querySelectorAll(`#device [data-trip="${id}"] .s5-class`)].map(x => [x.querySelector('.s5-strike') && x.querySelector('.s5-strike').textContent.replace('Was ', ''), (x.querySelector('.s5-netp') || x.querySelector('.s5-class__price')).textContent.replace('Now ', '')]), id);
  await open('returning', code + "; TB.s5d = 'current'"); await find();
  ok((await strikeOf('t1')).every(x => !x[0]), 'Current: no strikethrough; prices before discounts');
  await open('returning', code + "; TB.s5d = 'strike'"); await find();
  let sk = await strikeOf('t1');
  ok(sk.every(x => x[0] && +x[0].slice(1) - Math.ceil(+x[0].slice(1) * 0.2) === +x[1].slice(1)), `Strikethrough: one traveler with a 20% code shows the full price struck through and the code price (${JSON.stringify(sk)})`);
  ok(/Seat prices include Code FALL/.test(await txt()) && /Price includes Code FALL/.test(await txt()) && /Proposed · Discount pricing/.test(await tags()), 'the results and cards name the discount; tagged Proposed');
  ok(await ev(() => /with Code FALL/.test(document.querySelector('#device [data-trip="t1"] .s5-class').textContent)), 'screen readers hear the discount on each class');
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  await low(); ok(await ev(() => document.querySelector('#device .pane:last-child .s5-fopt .s5-strike') !== null) && /with Code FALL/.test(await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot').innerText)) && await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot__amt').textContent) === sk[0][1], 'Choose a fare carries the struck-through fare and the discounted total');
  await open('returning', "D().booking.disc = 'military'; TB.s5d = 'strike'"); await find();
  sk = await strikeOf('t1');
  ok(sk.every(x => x[0] && +x[0].slice(1) - Math.ceil(+x[0].slice(1) * 0.1) === +x[1].slice(1)) && /Seat prices include Military/.test(await txt()), 'a traveler discount type (Military) also shows as strikethrough');
  await open('returning', code + "; D().booking.pax.adult = 2; TB.s5d = 'strike'"); await find();
  ok((await strikeOf('t1')).every(x => !x[0]) && /Code FALL applies/.test(await txt()), 'more than one traveler keeps the current pattern');
  await open('returning', code + "; D().booking.pay = 'points'; TB.s5d = 'strike'"); await find();
  ok((await strikeOf('t1')).every(x => !x[0]), 'points: codes don’t apply, so no strikethrough from a code');
  await ev(() => { TB.s5d = 'current'; });

  // ---- Multi-segment: bundles on Accommodations (Sprint 6 NMA-1713 replaces the Sprint 5 class combinations screen) ----
  await open(); await find();
  await p.locator(D_ + '[data-trip="t11"] [data-a="s5-fare"][data-cls="Rooms"]').click(); await w(500);
  t = await txt();
  const buns = () => ev(() => [...document.querySelectorAll('#device .pane:last-child .s6-bun, #device .pane:last-child .s7bun__t')].map(c => c.innerText.replace(/\s+/g, ' ')));
  let bl = await buns();
  const cardRooms = c.find(x => x.id === 't11') ? c.find(x => x.id === 't11').cls.find(k => k[0] === 'Rooms')[2] : null;
  ok(await stack() === 'ff>handoff>s5faredep' && /One-way price per traveler\./.test(t) && !/before discounts/.test(t) && bl.length > 1 && bl.every(x => (x.match(/[A-Z]{3} → to [A-Z]{3}:/g) || []).length === 3) && bl.every(x => !/seat/i.test(x)) && bl[0].includes(cardRooms.replace('from ', '')), `a multi-segment class opens Accommodations with bundles that list each segment; the cheapest matches the card (${cardRooms} / ${bl[0]})`);
  ok(!(await ev(() => document.querySelector('#device .pane:last-child input[name="s6bundle"]:checked'))), 'no bundle is chosen for the customer'); await p.locator(D_ + '.pane:last-child .s7room label').first().click(); await w(300); t = await txt();
  ok(/Lounge access available at select stations/.test(t) && /Choose a fare/.test(t) && await p.locator(D_ + '.pane:last-child .s7room.is-selected .s7car input[name="s5fare"]').count() >= 2 && /Value/.test(t) && /Flex/.test(t), 'the selected bundle has room and amenity details, with the fare types under it'); await ev(() => { [...document.querySelectorAll('#device .pane__scroll')].pop().scrollTop = 0; }); await axe('bundles'); // axe can't read a label that is scrolled off the page
  await p.locator(D_ + '.pane:last-child .s6-bun').nth(1).click(); await w(400);
  const b1 = (await ev(() => document.querySelectorAll('#device .pane:last-child .s6-bun .s5-fopt__head > span:first-child')[1].firstChild.textContent)).trim();
  ok(await ev(() => { const i = document.querySelectorAll('#device .pane:last-child .s6-bun input'); return !i[0].checked && i[1].checked; }), `choosing another bundle selects it (${b1})`);
  await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(500);
  await toSum();
  ok(await ev(() => (D().cart || []).length === 1) && (await txt()).includes(b1), 'Continue adds it; the trip summary names the bundle');
  // Party size: a private room holds up to 2 travelers; seats are per traveler; totals cover the whole party
  await open('returning', "D().booking.pax.adult = 3"); await find(); c = await cards();
  const unit = await ev(() => s5Trips(D().booking, 'dep').list.find(t => t.id === 't7').cls.Rooms);
  ok(c.find(x => x.id === 't7').cls.find(k => k[0] === 'Rooms')[2] === 'from $' + (unit * 2).toLocaleString('en-US'), '3 travelers: a direct trip’s room price is the total for the 2 rooms they need');
  await p.locator(D_ + '[data-trip="t7"] [data-a="s5-fare"][data-cls="Rooms"]').click(); await w(500);
  await low(); ok(/3 travelers need 2 Roomettes/.test(await txt()) && /for 3 travelers, 2 rooms/.test(await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot').innerText)) && await ev(u => document.querySelector('#device .pane:last-child .s5-ffoot__amt').textContent === '$' + (u * 2).toLocaleString('en-US'), unit), 'Accommodations: says how many rooms, and the total covers both rooms');
  await open('returning', "D().booking.pax.adult = 3"); await find(); c = await cards();
  const card11 = c.find(x => x.id === 't11').cls.find(k => k[0] === 'Rooms')[2];
  await p.locator(D_ + '[data-trip="t11"] [data-a="s5-fare"][data-cls="Rooms"]').click(); await w(500);
  const cb3 = await buns();
  ok(cb3.every(x => /total for 3 travelers, 2 rooms/.test(x) && (x.match(/: 2 (Roomettes|Bedrooms|Family Rooms)/g) || []).length === 3) && cb3[0].includes(card11.replace('from ', '')), `multi-segment rooms: 2 rooms on every train for 3 travelers, totals for the party, cheapest = card (${card11})`);
  await low(); const amt3 = await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot__amt').textContent);
  await low(); ok(/for 3 travelers, 2 rooms/.test(await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot').innerText)), 'the bundle’s fares are totals for 3 travelers in 2 rooms');
  await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(500);
  await toSum();
  ok((await txt()).includes(amt3.replace('.00', '')), `the trip summary shows the same total (${amt3})`);
  await open(); await find();
  await p.locator(D_ + '[data-trip="t9"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok((await buns()).length === 1 && /Coach bundle/.test(await txt()), 'Coach on a multi-segment trip is a single all-Coach bundle');
  await open(); await find();
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(await stack() === 'ff>handoff>s5faredep' && await p.locator(D_ + '.pane:last-child .s6-bun').count() === 0, 'a direct trip goes to Accommodations with no bundles');

  // ---- Overarching updates: header, full screen, Sprint 6 tag, price-first card ----
  await open(); await find();
  ok(await ev(() => { const h = document.querySelector('#device .pane:last-child .ads-navbar__title'); return /NYP New York → WAS Washington/.test(h.textContent) && /Departure · Thu, Nov 5 · 1 adult · 11 trips/.test(h.querySelector('.ads-navbar__sub').textContent); }), 'the route, date, travelers and number of trains are in the header');
  ok(await ev(() => { const s = document.querySelector('#device .psheet'); const d = document.querySelector('#device').getBoundingClientRect(); return s.classList.contains('psheet--full') && Math.abs(s.getBoundingClientRect().top - d.top) < 1 && s.getBoundingClientRect().height >= d.height - 1; }), 'results open full screen, not as a drawer');
  ok(await ev(() => { const c = document.querySelector('#device [data-trip="t1"]'); const amt = c.querySelector('.s5-from__amt'), tm = c.querySelector('.s5-trip__times'); const lo = Math.min(...[...c.querySelectorAll('.s5-class__price')].map(e => +e.textContent.replace(/[^0-9.]/g, '')).filter(Boolean)); return +amt.textContent.replace(/[^0-9.]/g, '') === lo && parseFloat(getComputedStyle(amt).fontSize) > parseFloat(getComputedStyle(tm).fontSize); }), 'the card leads with its lowest price, larger than the times');
  ok(await ev(() => /Canceled/.test(document.querySelector('#device [data-trip="t5"] .s5-from').textContent) && /Sold out/.test(document.querySelector('#device [data-trip="t6"] .s5-from').textContent)), 'canceled and sold-out trips say so where the price would be');
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(!/Out of scope for Sprint 5/.test(await txt()) && await ev(() => !document.querySelector('#device .pane:last-child .s5-s6')), 'Choose a fare no longer carries the out-of-scope banner (Sprint 6 is in scope)');
  await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(500);
  await toSum();
  ok(!/Out of scope for Sprint 5/.test(await txt()) && /Trip summary/.test(await txt()), 'and neither does the trip summary (NMA-774 is in Sprint 7)');
  await open(); await find(); await p.locator(D_ + '[data-trip="t11"] [data-a="s5-fare"][data-cls="Rooms"]').click(); await w(500);
  ok(!/Out of scope for Sprint 5/.test(await txt()), 'nor do bundles');
  // ---- Concept Update 3: rails by type of trip ----
  await open('returning', "TB.s5c = 'c3'"); await find();
  const rails = await ev(() => [...document.querySelectorAll('#device .s5-rail')].map(r => [r.querySelector('.s5-rail__h').firstChild.textContent.trim(), [...r.querySelectorAll('.s5-trip')].map(t => t.dataset.trip).join()]));
  ok(JSON.stringify(rails) === JSON.stringify([['Direct trains', 't1,t2,t3,t4,t7,t8,t6,t5'], ['Multiple trains', 't9,t11'], ['Trips with a bus', 't10']]), `rails: direct, multiple trains, with a bus; every trip, in the default order (${JSON.stringify(rails)})`);
  ok(await ev(() => getComputedStyle(document.querySelector('#device .s5-rail__list')).overflowX === 'auto') && /Proposed · Concept Update 3/.test(await tags()), 'rails scroll sideways; tagged Proposed'); await axe('rails');
  await p.locator(D_ + '.s5-rail [data-trip="t9"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(await stack() === 'ff>handoff>s5faredep' && await p.locator(D_ + '.pane:last-child .s7bun__t').count() === 1, 'a card in a rail works the same (multi-segment opens Accommodations with bundles)');
  // ---- Concept Update 4: departure board ----
  await open('returning', "TB.s5c = 'c4'"); await find();
  ok(await ev(() => [...document.querySelectorAll('#device .s5-row')].map(r => r.dataset.trip).join()) === await ev(() => s5Sorted(s5Trips(D().booking, 'dep').list).map(t => t.id).join()) && await ev(() => !document.querySelector('#device .s5-row .s5-class')), 'departure board: one row per trip, in the default order, classes folded away');
  await p.locator(D_ + '.s5-jump', { hasText: 'Lowest fare' }).click(); await w(400);
  const lowRow = await ev(() => [...document.querySelectorAll('#device .s5-row.is-open')].map(r => r.dataset.trip).join());
  ok(lowRow === 't8' && await ev(() => document.activeElement.id === 's5row-t8') && await ev(() => document.querySelector('#device .s5-row.is-open .s5-class') !== null), `Jump to Lowest fare opens that row in place (${lowRow})`);
  await p.locator(D_ + '#s5row-t1').click(); await w(300);
  ok(await ev(() => document.querySelector('#device #s5row-t1').getAttribute('aria-expanded')) === 'true' && /Proposed · Concept Update 4/.test(await tags()), 'a row opens when tapped; tagged Proposed'); await axe('departure board');
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(await stack() === 'ff>handoff>s5faredep', 'choosing a class from the board opens Choose a fare');
  await ev(() => { TB.s5c = null; });

  // ---- Proposed designs are tagged; flagged stories are in the notes ----
  await open(); await find(); t = await txt();
  ok(!/Proposed · NMA-(755|758|760|761|762|1093|1140)/.test(await tags()), 'stories Ready for Design carry no Proposed tag');
  ok(await ev(() => [...NOTES.scope].some(n => /Sprint 6/.test(n) && /1097/.test(n) && /1109/.test(n) && /1092/.test(n) && /757/.test(n) && /Cancelled: NMA-1105, 1138, 1141 and 1169/.test(n))) && await ev(() => [...NOTES.scope].some(n => /NMA-620/.test(n))), 'Sprint 6 moves, cancellations and the NMA-620 move are in the reviewer notes');
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  await p.locator(D_ + '.pane:last-child [data-topic="s5-fares"]').click(); await w(300);
  t = await txt(); ok(/Compare fares/.test(t) && /Flex\+/.test(t) && /No seat choice/.test(t) && /50% cancellation fee applies/.test(t) && /No free checked bags/.test(t), 'fare comparison (NMA-1097) opens from Choose a fare on the Sale tab');
  await p.locator(D_ + '#s5cf-Flex').click(); await w(200); t = await txt(); ok(/Changes permitted/.test(t) && /No cancellation fee/.test(t) && /1 free checked bag,/.test(t) && await ev(() => document.activeElement.id) === 's5cf-Flex', 'each fare has its own tab');
  await p.locator(D_ + '[data-topic="s5-refund-fares"]').click(); await w(300); t = await txt(); ok(/Refund policy/.test(t) && /Refund of 50% of the fare/.test(t) && /Limited seats/.test(t), 'Refund policy: description, refundability and restrictions for each fare');
  await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300);

  // ---- NMA-758 (Ready for Design): sort and filter ----
  await open(); await find();
  const shown = () => ev(() => [...document.querySelectorAll('#device .s5-trip')].map(c => c.dataset.trip).join());
  const allIds = await shown();
  await p.locator(D_ + '[data-a="s5-sf-open"]').click(); await w(400);
  t = await txt();
  ok(/Sort & Filter/.test(t) && ['Sort by', 'Most direct', 'Departure time', 'Fastest trip', 'Lowest fare', 'Filters', 'Time of day', 'Route', 'Class of service', 'Add-ons for your trip', '12am - 6am', '6pm - 12am', 'Bike', 'Golf'].every(x => t.includes(x)) && await p.locator(D_ + '#s5sfg-route[aria-expanded="false"]').count() === 1 && await ev(() => document.querySelector('#device #s5s-dep').checked), 'the sheet has the four sorts (Departure time by default) and the four filter groups, from the trips returned');
  await p.locator(D_ + '#s5sfg-route').click(); await w(200);
  await p.locator(D_ + 'label[for="s5sf-route-Acela"]').click(); await w(200);
  ok(/^1/.test(await p.locator(D_ + '#s5sfg-route .s5-sfg__badge').innerText()) && await p.locator(D_ + '[data-a="s5-sf-save"]').innerText() === 'Save' && await p.locator(D_ + '[data-a="s5-sf-clear"]').innerText() === 'Clear', 'a group with a choice shows a count badge; the buttons are Save and Clear (Figma 1092:56052)');
  await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300);
  ok(await shown() === allIds && await p.locator(D_ + '.s5-sf__n').count() === 0, 'closing without saving changes nothing');
  await p.locator(D_ + '[data-a="s5-sf-open"]').click(); await w(400);
  ok(await ev(() => !document.querySelector('#device #s5sf-route-Acela').checked), 'reopening starts from the saved choices');
  await p.locator(D_ + '#s5sfg-route').click(); await w(200);
  await p.locator(D_ + 'label[for="s5sf-route-Acela"]').click(); await w(150);
  await p.locator(D_ + 'label[for="s5sf-cls-First"]').click(); await w(150);
  await p.locator(D_ + 'label[for="s5s-dep"]').click(); await w(150);
  await p.locator(D_ + '[data-a="s5-sf-save"]').click(); await w(400);
  ok(await shown() === 't2,t6' && (await ev(() => document.querySelector('#device .s5-sf__n').textContent)) === '2' && /Showing 2 of 11 trains · sorted by departure time/.test(await txt()), `saving filters the trips and shows the count of filters (${await shown()})`);
  await p.locator(D_ + '[data-a="s5-sf-open"]').click(); await w(400);
  await p.locator(D_ + '[data-a="s5-sf-clear"]').click(); await w(200);
  ok(await ev(() => document.querySelector('#device #s5s-dep').checked && ![...document.querySelectorAll('#device .info-sheet input[type=checkbox]')].some(x => x.checked)), 'Clear all resets every section to the default');
  await p.locator(D_ + 'label[for="s5sf-tod-night"]').click(); await w(150);
  await p.locator(D_ + '[data-a="s5-sf-save"]').click(); await w(400);
  ok(/No trains match your filters/.test(await txt()) && await p.locator(D_ + '[data-a="s5-sf-reset"]').count() === 1, 'filters with no matches say so');
  await p.locator(D_ + '[data-a="s5-sf-reset"]').click(); await w(300);
  ok(await shown() === allIds, 'Clear filters brings every trip back'); await axe('sort and filter');
  await open('returning', "s5().outcome = 'single'"); await find();
  ok(await p.locator(D_ + '[data-a="s5-sf-open"]').count() === 0, 'one trip: no Sort and filter');

  // ---- NMA-760 (Ready for Design): service and station alerts ----
  await open('returning', "s5().outcome = 'alerts'"); await find();
  const al = await ev(() => [...document.querySelectorAll('#device .s5-alert__type')].map(e => e.textContent));
  ok(al.join('|') === 'Service alert|Station alert · PHL|Passenger service notice', `alerts in order: service, station, passenger notice (${al.join('|')})`);
  ok(/Weather delays on the Northeast Corridor Effective October 28, 2026 Read more/.test(await txt()) && /Parking garage elevator access unavailable Effective October 27, 2026/.test(await txt()) && /Train schedule changes Effective December 14, 2026/.test(await txt()), 'each alert card has its reason and effective date');
  await p.locator(D_ + '[data-a="s5-alert"]').first().click(); await w(400);
  const dlgT = () => ev(() => document.querySelector('#device .info-sheet--alert').innerText.replace(/\s+/g, ' ')), dlgAxe = async n => { const v = await ev(async () => (await axe.run('#device .info-layer', { resultTypes: ['violations'] })).violations.map(x => x.id + ':' + x.nodes.length)); ok(!v.length, `axe ${n} (${v})`); };
  const shut = async () => { await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300); };
  ok(/^Service alert .*high winds.*PSN 1026-91/.test(await dlgT()) && await stack() === 'ff>handoff', 'an alert opens its full text in the app'); await dlgAxe('service alert');
  await shut();
  await p.locator(D_ + '[data-a="s5-alert"]').nth(1).click(); await w(400);
  ok(/^Station alert · PHL .*30th Street Station \(PHL\).*Arrive in Philadelphia/.test(await dlgT()) && await p.locator(D_ + '.s5-ad__map').count() === 1, 'the station alert has the station’s information and map'); await dlgAxe('station alert');
  await p.locator(D_ + '[data-a="s5-al-maps"]').click(); await w(300);
  ok(/maps app/.test(await txt()), 'Open in Maps leaves the app'); await p.locator(D_ + '[data-a="native-web"]').click(); await w(300);
  ok(await ev(() => document.activeElement && document.activeElement.dataset.a) === 's5-al-maps', 'coming back returns focus to Open in Maps');
  await shut();
  await p.locator(D_ + '[data-a="s5-alert"]').nth(2).click(); await w(400);
  ok(/Southbound Train 93 departing New York \(NYP\).*Bus 3193.*Bus 3093.*Northbound Train 94.*Bus 3194.*Bus 3094.*PSN 1226-114/.test(await dlgT()) && await ev(() => { const b = document.querySelector('#device .info-sheet--alert .info-body'); return b.scrollHeight > b.clientHeight; }), 'the passenger service notice lists both directions and scrolls'); await dlgAxe('passenger service notice');
  await shut();
  ok(await p.locator(D_ + '[data-a="s5-fare"]:not([disabled])').count() > 0, 'alerts never block choosing a trip'); await axe('alerts');
  // ---- NMA-755 (approved): Lowest fare, Fastest trip and Sale ----
  const badges = () => ev(() => Object.fromEntries([...document.querySelectorAll('#device .s5-trip')].map(c => [c.dataset.trip, [...c.querySelectorAll('.ads-badge')].map(b => b.textContent).join('/')])));
  let bd = await badges();
  ok(/Fastest trip/.test(bd.t2) && /Lowest fare/.test(bd.t8) && /Sale/.test(bd.t3) && /Delayed/.test(bd.t3) && /Sale/.test(bd.t9), 'Lowest fare, Fastest trip and Sale badges; a delayed trip keeps its badge');
  ok(!/Lowest|Fastest|Sale/.test(bd.t5) && !/Lowest|Fastest|Sale/.test(bd.t6), 'no badges on canceled or fully sold-out trips');
  ok(await ev(() => /Sale fare available/.test(document.querySelector('#device [data-trip="t3"] [data-cls="Business"]').textContent) && !/Sale/.test(document.querySelector('#device [data-trip="t3"] [data-cls="Coach"]').textContent)), 'Sale also marks the class that has the sale fare');
  // Private Rooms: choose the room type first (Roomette, Bedroom, Family Room), then the fare type
  await open(); await find();
  await p.locator(D_ + '[data-trip="t7"] [data-a="s5-fare"][data-cls="Rooms"]').click(); await w(500);
  t = await txt();
  const rt = await ev(() => [...document.querySelectorAll('#device .pane:last-child .s5-room')].map(o => [o.querySelector('.s5-fopt__head span').firstChild.data.trim(), o.querySelector('input').disabled, o.querySelector('input').checked]));
  ok(rt.map(x => x[0]).join() === 'Roomette,Bedroom,Family Room' && !rt.some(x => x[2]) && rt[2][1] && /Sold out/.test(t) && /Lounge access available at select stations/.test(t) && /Fits 2 adults, 2 children/.test(t), `room types come first; none chosen for the customer; a sold-out type can’t be chosen (${JSON.stringify(rt)})`);
  await low(); ok(await ev(() => { const h = [...document.querySelectorAll('#device .pane:last-child .s7hd__t')].map(e => e.textContent); return h.indexOf('Choose a room type') >= 0 && h.indexOf('Choose a room type') < h.indexOf('Choose a fare'); }), 'the room type comes before the fare type');
  await low(); const rmAmt = await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot__amt').textContent);
  await p.locator(D_ + '.pane:last-child label[for="s5r-bedroom"]').click(); await w(300);
  await low(); const bdAmt = await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot__amt').textContent);
  await low(); ok(+bdAmt.replace(/[$,]/g, '') > +rmAmt.replace(/[$,]/g, '') && await ev(() => document.querySelector('#device .pane:last-child [data-a="cart-add"]').dataset.rtype) === 'bedroom', `choosing a Bedroom changes the fares and total (${rmAmt} → ${bdAmt})`);
  await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(500);
  await toSum();
  ok(/1 Bedroom for 1 traveler/.test(await txt()) && (await txt()).includes(bdAmt.replace('.00', '')), 'the trip summary names the room type and its total');
  await open('returning', "const b = D().booking; b.pax.adult = 2; b.pax.child = 2"); await find();
  await p.locator(D_ + '[data-trip="t11"] [data-a="s5-fare"][data-cls="Rooms"]').click(); await w(500);
  t = await txt();
  ok(/: 2 Roomettes/.test(t) && /: Family Room/.test(t) && !/2 Family Rooms/.test(t), 'a family of 4: bundles with 2 Roomettes, or 1 Family Room');
  await p.locator(D_ + '.pane:last-child .s6-bun', { hasText: 'Family Room bundle' }).click(); await w(300);
  await low(); ok(/for 4 travelers, 1 room/.test(await ev(() => document.querySelector('#device .pane:last-child .s5-ffoot').innerText)), 'choosing the Family Room bundle: 1 room for the 4 travelers');
  // Fare types by class and route (fare-type definitions)
  await open(); await find();
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  let fnames = await ev(() => [...document.querySelectorAll('#device .pane:last-child .s5-fopt__head > span:first-child')].map(e => e.textContent));
  ok(fnames.join() === 'Value,Flex,Flex+' && !/Choose a seat|Seat choice included/.test(await txt()) && /2 free carry-on bags/.test(await txt()) && /2 free checked bags, \$20\/additional bag/.test(await txt()) && /1 free carry-on bag, \$20\/additional bag/.test(await txt()) && /Baggage allowance/.test(await txt()), `reserved Coach: Value, Flex, Flex+; no seat choice; bag allowance per fare (${fnames})`);
  await p.locator(D_ + '.pane:last-child [data-a="s6-cls"][data-v="Business"]').click(); await w(300);
  ok(/Choose a seat for a fee/.test(await txt()) && /Seat choice included/.test(await txt()), 'Business: seat choice for a fee on Value and Flex, included with Flex+');
  await p.evaluate(() => document.querySelector('#device .pane:last-child #s5f-FlexPlus').scrollIntoView()); await p.locator(D_ + '.pane:last-child label[for="s5f-FlexPlus"]').click(); await w(300);
  await low(); ok(await ev(() => document.querySelector('#device .pane:last-child [data-a="cart-add"]').dataset.fare) === 'Flex+', 'Flex+ can be chosen');
  await open('returning', "const b = D().booking; b.from = 'SEA'; b.to = 'VAC'"); await find();
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(/Choose a seat for a fee/.test(await txt()) && /Seat choice included/.test(await txt()), 'Cascades Coach: seat choice by fare');
  await open('returning', "const b = D().booking; b.from = 'EMY'; b.to = 'SAC'"); await find();
  ok(/Capitol Corridor/.test(await txt()) && (await cards()).every(x => x.cls.map(k => k[0]).join() === 'Coach'), 'Capitol Corridor: unreserved Coach only');
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  fnames = await ev(() => [...document.querySelectorAll('#device .pane:last-child .s5-fopt__head > span:first-child')].map(e => e.textContent));
  ok(fnames.join() === 'Flex' && /Coach is unreserved on this train/.test(await txt()), `unreserved Coach: Flex only (${fnames})`);
  await p.locator(D_ + '.pane:last-child [data-a="back"]').click(); await w(400);
  await p.locator(D_ + '[data-trip="t2"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  fnames = await ev(() => [...document.querySelectorAll('#device .pane:last-child .s5-fopt__head > span:first-child')].map(e => e.textContent));
  ok(fnames.join() === 'Sale,Flex', `unreserved Coach with a sale: Sale and Flex (${fnames})`);
  // Sale is a fare type: the Sale badge means a Sale fare is one of the choices for that trip and class
  await open(); await find();
  const t3b = await ev(() => document.querySelector('#device [data-trip="t3"] [data-cls="Business"] .s5-class__price').textContent);
  await p.locator(D_ + '[data-trip="t3"] [data-a="s5-fare"][data-cls="Business"]').click(); await w(500);
  const fopts = await ev(() => [...document.querySelectorAll('#device .pane:last-child .s5-fopt')].map(o => [o.querySelector('.s5-fopt__head span').textContent, o.querySelector('.s5-fopt__price').textContent.split(' ')[0], o.querySelector('input').checked]));
  ok(fopts.map(f => f[0]).join() === 'Sale,Value,Flex,Flex+' && fopts[0][1] === t3b && !fopts.some(f => f[2]) && /50% cancellation fee/.test(await txt()), `a class with a sale offers a Sale fare type first, at the card’s price, with none selected (${JSON.stringify(fopts)})`);
  ok(+fopts[1][1].slice(1) > +fopts[0][1].slice(1), 'Value costs more than Sale');
  await p.locator(D_ + '.pane:last-child [data-a="s6-cls"][data-v="Coach"]').click(); await w(300);
  ok(!(await ev(() => [...document.querySelectorAll('#device .pane:last-child .s5-fopt__head span:first-child')].some(e => e.textContent === 'Sale'))), 'a class without a sale has no Sale fare');
  await p.locator(D_ + '.pane:last-child [data-a="s6-cls"][data-v="Business"]').click(); await w(300); await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(500);
  await toSum();
  ok(/Sale/.test(await txt()) && await ev(() => D().s5sel.dep.fare === 'Sale'), 'choosing the Sale fare carries into the cart and summary');
  await open('returning', "const b = D().booking; b.from = 'NYP'; b.to = 'BOS'; window._s5o = window._s5o || s5Trips; s5Trips = (o => (b, l) => { const r = o(b, l); if (r.list.length < 8) return r; r.list.find(t => t.id === 't7').cls.Coach = r.list.find(t => t.id === 't8').cls.Coach; r.list.forEach(t => { t.low = Math.min(...Object.values(t.cls).filter(x => x != null).concat(Infinity)); }); return r; })(s5Trips)"); await find();
  bd = await badges();
  ok(/Lowest fare/.test(bd.t7) && /Lowest fare/.test(bd.t8), 'tied options both get the badge');
  await ev(() => { s5Trips = window._s5o; });
  await open('returning', "s5().outcome = 'single'"); await find(); bd = await badges();
  ok(Object.values(bd).every(x => !/Lowest|Fastest/.test(x)) && /New train/.test(bd.t4), 'AC6: one result shows no Lowest fare or Fastest trip, but New train still shows');
  await open('passrider', "const b = D().booking; b.intent = 'pr'; b.prType = 'business'"); await find(); bd = await badges();
  ok(Object.values(bd).every(x => !/Lowest fare|Sale/.test(x)) && Object.values(bd).some(x => /Fastest trip/.test(x)), 'Pass Rider business: no Lowest fare and no Sale; Fastest trip still shows');
  // ---- Meeting decisions ----
  await open(); await find(); c = await cards();
  ok(/^\$\d+$/.test(c.find(x => x.id === 't9').cls[0][2]), 'NMA-1138 → NMA-1096: multi-segment trips are priced like single-segment ones (no “from”)');
  ok(/Only 2 seats left at this price/.test(c.find(x => x.id === 't1').text) && /Only 4 seats left at this price/.test(c.find(x => x.id === 't1').text), 'NMA-762: low inventory is shown for each class it applies to, at its price');
  ok(/Only 1 room left at this price/.test(c.find(x => x.id === 't7').text), 'NMA-762: rooms can carry it too');
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(/2 (seats )?left at this price/.test(await p.locator(D_ + '.pane:last-child .s6-cos').innerText()) && await p.locator(D_ + '.pane:last-child .s5-fopt__left').count() === 0 && !/left at this price/.test(await p.locator(D_ + '.pane:last-child .s7fares').innerText()), 'NMA-762: on Fare selection it shows on the class, not on a fare (user, December 29, 2026)');
  await open('returning', "s5().outcome = 'hold'"); await find();
  await p.locator(D_ + '[data-trip="t1"] [data-a="s5-fare"][data-cls="Coach"]').click(); await w(500);
  ok(!/\d+:\d\d remaining|timer/i.test(await txt()), 'NMA-757: no visible hold timer');
  await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(400);
  ok(await stack() === 'ff>handoff>s5faredep>s7trav' && await ev(() => (D().cart || []).length === 1 && !!D().s7hold), 'NMA-757 AC#1: the hold is created when Continue adds the fare to the cart, not before');
  await p.locator(D_ + '.pane:last-child [data-a="s7-next"]').last().click(); await w(400);
  ok(/Your trip is no longer held/.test(await txt()) && /Start a new search/.test(await txt()), 'NMA-757 AC#11: when the hold runs out the next step says so and offers a new search');
  await p.locator('.pdialog button', { hasText: 'Start a new search' }).click(); await w(400);
  ok(await stack() === 'ff' && await ev(() => !D().s7hold && !(D().cart || []).length && D().booking.from === 'NYP'), 'NMA-757 AC#11: the search starts again with its details kept');
  ok(await ev(() => [...document.querySelector('#tbS5').options].length === S5_OUTCOMES.length) && /\(Sprint 5\)/.test(await ev(() => document.querySelector('label[for="tbS5"]').textContent)), 'the new control is labelled (Sprint 5)');
  await open('passrider', "const b = D().booking; b.intent = 'pr'; b.prType = 'leisure'"); await find();
  c = await cards();
  ok(/^\$\d+$/.test(c[0].cls[0][2]) && /Retail fares, before your Pass Rider discount/.test(await txt()) && !/Pass Rider fare/.test(await txt()), 'NMA-1140 Leisure: retail fares, with the policy');
  await p.locator(D_ + '[data-topic="s5-prpolicy"]').click(); await w(400);
  ok(/Pass Rider pricing/.test(await txt()) && /Within 1 hour of departure/.test(await txt()), 'NMA-1140: the Pass Rider policy opens from results');
  await p.locator(D_ + '[data-a="info-close"]').last().click({ force: true }); await w(300);
  await open('passrider', "const b = D().booking; b.intent = 'pr'; b.prType = 'business'"); await find(); c = await cards();
  ok(c.filter(x => x.cls.some(k => !k[1])).every(x => x.cls.filter(k => !k[1]).every(k => k[2] === '$0')), 'NMA-1140 Business travel: every class offered shows $0');
  await open(); await find(); await axe('results light');
  await open('returning', '', 'dark'); await find(); await axe('results dark');
  // ---- Sprint 5/6 story alignment (2026-11-27) ----
  await open('returning', "b.from = 'NYP'; b.to = 'MTR';"); await find();
  await p.locator(D_ + '[data-a="s5-sf-open"]').click(); await w(500);
  ok(/Sort by/.test(await txt()), 'NMA-758: Sort and filter opens on a cross-border route');
  await ev(() => { nav().info = null; render(); }); await p.locator(D_ + '.s5-details').first().click(); await w(500);
  ok(/crosses the U\.S\.–Canada border/.test(await txt()) && await p.locator(D_ + '.info-body [data-a="info-push"][data-topic="s5-border"]').count() === 1 && /Total trip time: .* stops?/.test(await txt()), 'NMA-1093: route details show border inspection info, with the number of stops');
  await ev(() => { nav().info = null; render(); });
  await open('returning'); await find(); await ev(() => openInfo('s5-trip:t11')); await w(400);
  ok(await p.locator(D_ + '.info-body .s5-seg').count() === 3 && await p.locator(D_ + '.info-body .s5-conn').count() === 2, 'NMA-1093: a 3-segment trip lists each segment and both connections');
  await ev(() => openInfo('s5-trip:t3')); await w(400);
  ok(await p.locator(D_ + '.info-body .s5-stop .s5-was').count() >= 2, 'NMA-1093: a delayed train shows scheduled and updated times in the route');
  await ev(() => { nav().info = null; render(); });
  ok(await ev(() => { const l = s5Trips(D().booking, 'dep').list, by = k => [...l].sort(S5_SORTS[k][1]); return by('dep').every((t, i, a) => !i || a[i - 1].dep < t.dep || (a[i - 1].dep === t.dep && a[i - 1].arr <= t.arr)) && by('fare').every((t, i, a) => !i || a[i - 1].first <= t.first); }), 'NMA-758: departure ties sort by arrival; lowest fare uses the first available class');
  await open('returning', "b.trip = 'rt'; b.ret = '2026-11-08'; s5().outcome = 'nodate-both'"); await find();
  ok(/No trains on your dates/.test(await txt()) && /return on/.test(await txt()) && await p.locator('#device .ads-btn', { hasText: /^See next available trains$/ }).count() === 1, 'NMA-759 BR#1.2: both dates unavailable, with the next dates for each');
  await ev(() => { nav().dialog = null; render(); });
  await open('returning', "s5().outcome = 'alerts'"); await find();
  ok(/Station alert · PHL/.test(await txt()), 'NMA-760 AC#2: the transfer station has its alert');
  await open('passrider', "b.prType = 'business'"); await find();
  ok(await ev(() => s5Trips(D().booking, 'dep').list.filter(t => /Acela/.test(t.name)).every(t => !('First' in t.cls))), 'NMA-1140 AC#1: no Acela First on Pass Rider business travel');
  await open('returning', "b.disc = 'military'; b.code = clone(PROFILE_CODES[0]); b.codeState = 'applied';"); await find();
  ok(/Fall Northeast sale: 20% off Northeast Regional Coach, Military apply/.test(await txt()) && !/NMA-764/.test(await tags()), 'NMA-764: the card names the code and the traveler discount together');
  await p.locator(D_ + '[data-topic="s5-disc"]').first().click(); await w(400);
  ok(/Your discounts/.test(await txt()) && /active-duty/.test(await txt()), 'NMA-764: discount rules open from the card');
  await ev(() => { nav().info = null; render(); });
  await open('guest'); await find();
  ok(await p.locator(D_ + '[data-k="s5-signin"]').count() === 0 && !/Guest Rewards member/.test(await txt()), 'Results: no sign-in prompt for guests (design call, sets aside NMA-975 AC1)');
  await ev(() => { V().net = 'online'; V().toast = null; D().booking.pax.adult = 2; render(); startVerify('sign-in'); endVerify(true); }); await w(500);
  ok(await ev(() => D().signedIn && D().booking.from === 'NYP' && D().booking.pax.adult === 2 && nav().sheet && nav().sheet.stack.some(r => r.s === 'handoff')), 'NMA-975 AC3: after sign-in the results, search and travelers are still there');
  // ---- Figma search results concepts (switcher) ----
  ok(await ev(() => { delete TB.s5v; return s5v() === 'f1' && S5_VIEWS.length === 1 && document.querySelector('#tbS5v').closest('.ctl__group').hidden; }), 'Concept 1 is the only search results design; the design switcher is hidden (was: the switcher lists the two search results concepts');
  for (const v of ['f1', 'f2', 'f3']) {
    await ev(v => { TB.s5vNext = v; }, v); await open('returning', "b.disc = 'military'"); await find();
    const c = await cards(), t3 = c.find(x => x.id === 't3'), t5 = c.find(x => x.id === 't5');
    ok(c.length === 11 && c.every(x => x.id) && await p.locator(D_ + (v === 'f3' ? '.s5f--f3' : '.s5k')).count() === 11, v + ': every trip is listed in the Figma card');
    ok(/Delayed/.test(t3.text) && /Sale/.test(t3.cls.map(x => x[2]).join() + t3.text) && (v !== 'f3' ? await p.locator(D_ + '[data-trip="t3"] .s5k__callout[aria-label*="Military applies"]').count() === 1 : /Military applies/.test(t3.text)) && t3.cls.length === 2 && /Cancell?ed/.test(t5.text) && t5.cls.length === 0, v + ': delay, sale, discount and classes are kept; a canceled trip offers no fares');
    ok((v === 'f1' ? !/Lowest fare|Fastest/.test(c.map(x => x.text).join(' ')) && await p.locator(D_ + '.s5k__badges').count() === 0 : /Lowest fare/.test(c.map(x => x.text).join(' ')) && /Fastest/.test(c.map(x => x.text).join(' '))) && (v === 'f3' ? /Few seats left/ : /2 left at this price/).test(c.find(x => x.id === 't1').text) && (v !== 'f2' || await p.locator(D_ + '.s5k__badges').count() > 0) && await p.locator(D_ + '[data-trip="t1"] .s5-class:not([aria-label])').filter({ hasText: /left/ }).count() >= 1, v + ': NMA-755 indicators under the duration and the NMA-762 urgency signal per class (named by its visible text)');
    if (v === 'f2') {
      const m = await ev(() => { const q = (id, s) => document.querySelector(`#device [data-trip="${id}"] ${s}`), r = e => e.getBoundingClientRect(), cs = e => getComputedStyle(e);
        const h = q('t4', '.s5k__head'), c3 = q('t3', '.s5k__col--a'), b = q('t9', '.s5-class'), d = q('t4', '.s5-class:disabled');
        return { head: r(h).height, headBg: cs(h).backgroundColor, acela: cs(q('t6', '.s5k__head')).backgroundColor, border: cs(q('t4', '')).borderTopColor, radius: cs(q('t4', '')).borderTopLeftRadius, pad: cs(q('t4', '.s5k__main')).paddingTop,
          was: !!c3.querySelector('s.s5k__was'), dash: q('t9', '.s5k__arrow').classList.contains('s5k__arrow--dash'), solid: !q('t4', '.s5k__arrow').classList.contains('s5k__arrow--dash'), moon: !!q('t8', '.s5k__moon'), plus: q('t9', '.s5k__plus').textContent, type: q('t11', '.s5k__type').textContent,
          btnBorder: cs(b).borderTopColor, btnRadius: cs(b).borderTopLeftRadius, price: cs(b.querySelector('.s5-class__price')).color, dis: d ? cs(d).backgroundColor : '', soldOut: q('t6', '.s5k__status').textContent, noFares: !q('t6', '.s5-class'), t5h: r(q('t5', '')).height, t4h: r(document.querySelector('#device .s5k:has(.s5k__badges):has(.s5-callout, .s5k__callout):has(.s5-class)') || q('t4', '')).height }; });
      ok(m.head === 40 && m.headBg === 'rgb(222, 215, 210)' && m.acela === 'rgb(221, 237, 252)' && m.border === 'rgb(222, 215, 210)' && m.radius === '8px' && m.pad === '16px', 'Concept 2 card: 40px tinted service header (blue for Acela), 1px subtle border, 8px radius, 16px padding (Figma master 538:27680)');
      ok(m.was && m.dash && m.solid && m.moon && /additional service/.test(m.plus) && /2 transfers/.test(m.type), 'Concept 2 card: struck scheduled time when delayed, dashed arrow and transfer count with connections, moon on overnight trips');
      ok(m.btnBorder === 'rgb(6, 76, 176)' && m.btnRadius === '4px' && m.price === 'rgb(6, 76, 176)' && m.dis === 'rgb(247, 244, 242)' && /Sold out/.test(m.soldOut) && m.noFares, 'Concept 2 card: class buttons with the brand border, a sold-out class greyed, a sold-out trip labelled with no fares');
      ok(Math.abs(m.t5h - 153) < 0.6 && Math.abs(m.t4h - 269) < 0.6, `Concept 2 card: heights match the Figma master (status only 153px; badges, discount line and 76px class buttons 269px) (${m.t5h} / ${m.t4h})`);
      await p.locator(D_ + '[data-trip="t4"] .s5k__head').click(); await w(400); ok(/Trip details/.test(await txt()), 'Concept 2 card: the service header opens the trip details'); await ev(() => { nav().info = null; render(); }); await w(200);
    }
    await axe('Figma ' + v);
  }
  // ---- Concept 2 (Figma Filter options, Option 2): sticky Filters and Sort, chips, Pay with, Compare classes ----
  await ev(() => { TB.s5vNext = 'f2'; }); await open('returning'); await find();
  ok(/11 results/.test(await txt()) && await p.locator(D_ + '.s5b [data-a="s5-filt-open"]').count() === 1 && /Sort: Departure/.test(await p.locator(D_ + '.s5b [data-a="s5-sortby-open"]').innerText()) && await p.locator(D_ + '.ads-navbar .s5-hbtn').count() === 0 && await ev(() => getComputedStyle(document.querySelector('#device .s5b')).position) === 'sticky', 'Concept 2: Filters and Sort sit in a bar that stays in view; the header has no button');
  ok(await p.locator(D_ + '.s5pw #s5-points').count() === 1 && !(await p.locator(D_ + '#s5-points').isChecked()) && /12,450 points available/.test(await p.locator(D_ + '.s5pw').innerText()) && await p.locator(D_ + '.s5c__alone [data-topic="s5-classes"]').count() === 1 && await p.locator(D_ + '.ads-actionfooter #s5-points').count() === 0, 'Concept 2: Pay with points is a switch in the page with Compare classes under it; the footer switch is gone');
  await p.locator(D_ + '[data-a="s5-filt-open"]').click(); await w(400);
  ok(/Time of day/.test(await txt()) && /Class of service/.test(await txt()) && await p.locator(D_ + '#s5sfg-tod[aria-expanded="true"]').count() === 1 && await p.locator(D_ + '#s5sfg-route[aria-expanded="false"]').count() === 1 && await p.locator(D_ + '[data-a="s5-filt-save"]').innerText() === 'Save' && !/Sort by/.test(await p.locator(D_ + '.s5-sf--filters').innerText()), 'Filters sheet: Time of day and Class of service open, Route and Add-ons closed, Save; sorting is not in it (NMA-758)');
  await p.locator(D_ + 'label[for="s5sf-tod-morning"]').click(); await w(200); await p.locator(D_ + 'label[for="s5sf-cls-Business"]').click(); await w(200);
  ok(await p.locator(D_ + '[data-a="s5-filt-clear"]').count() === 1, 'Filters sheet: Clear all appears once a filter is chosen');
  await p.locator(D_ + '[data-a="s5-filt-save"]').click(); await w(400);
  const nRes = await ev(() => document.querySelectorAll('#device .s5k').length);
  ok(/Filters \(2 selected\)/.test(await txt()) && await p.locator(D_ + '.s5chip').count() === 2 && nRes < 11 && new RegExp(nRes + ' results?').test(await txt()), 'Concept 2: saved filters show as a count and as chips, and narrow the list');
  await p.locator(D_ + '.s5chip').first().click(); await w(300);
  ok(await p.locator(D_ + '.s5chip').count() === 1 && /Filters \(1 selected\)/.test(await txt()), 'Concept 2: a chip removes its filter');
  await p.locator(D_ + '[data-a="s5-filt-open"]').click(); await w(300); await p.locator(D_ + 'label[for="s5sf-cls-Business"]').click(); await w(200); await p.keyboard.press('Escape'); await w(300);
  ok(await p.locator(D_ + '.s5chip').count() === 1, 'Filters sheet: closing without Save keeps the current results');
  await ev(() => { nav().info = null; s5().filt = s5NoFilt(); render(); });
  await p.locator(D_ + '[data-a="s5-sortby-open"]').click(); await w(400);
  ok(await p.locator(D_ + '.s5-sf--sort input[type="radio"]').count() === 4 && /Departure time/.test(await txt()) && await p.locator(D_ + '#s5so-dep').isChecked(), 'Sort by sheet: four options, Departure time chosen by default');
  await p.locator(D_ + 'label[for="s5so-dep"]').click(); await w(400);
  ok(await ev(() => s5().sort === 'dep' && !nav().info) && /Sort: Departure/.test(await txt()) && await ev(() => document.querySelector('#device .s5k').dataset.trip) === await ev(() => s5Sorted(s5Trips(D().booking, 'dep').list)[0].id), 'Sort by: choosing an option applies it and closes the sheet');
  await p.locator(D_ + '.s5pw__sw').click(); await w(300);
  ok(await ev(() => D().booking.pay === 'points') && /pts/.test(await p.locator(D_ + '.s5-class__price').first().innerText()) && await p.locator(D_ + '#s5-points').isChecked(), 'Pay with points: the switch changes prices to points (NMA-761)');
  await ev(() => { D().booking.pay = 'cash'; s5().sort = 'direct'; render(); });
  // ---- Concept 1 (Option 1): Filter in the header, a card with Compare classes, Sort by and Pay with; cards open in place ----
  await ev(() => { nav().info = null; TB.s5vNext = 'f1'; }); await open('returning'); await find();
  // Figma 836:30665 (2 Dec 2026): Back and Edit in the header, a Compare classes and Sort & filter band, Pay with points on its own card
  ok(await p.locator(D_ + '.ads-navbar .ads-navbar__pill[data-a="s5-edit"]').count() === 1 && await p.locator(D_ + '.s5fh [data-topic="s5-classes"]').count() === 1 && /^Sort and filter$/.test(await p.locator(D_ + '.s5fh [data-a="s5-sf-open"]').innerText()) && await p.locator(D_ + '.s5c--pay .s5pw #s5-points').count() === 1 && await p.locator(D_ + '.ads-navbar .s5-hbtn').count() === 0 && /NYP → WAS/.test(await p.locator(D_ + '.pane:last-child .ads-navbar__title').innerText()), 'Concept 1: Back, the route pill (Edit search) and Close in the header; Compare classes and Sort & filter in a band; Pay with points on its own card');
  const hb = await ev(() => { const q = s => document.querySelector('#device ' + s), ab = q('.app').getBoundingClientRect(), r = s => { const b = q(s).getBoundingClientRect(); return { t: Math.round(b.top - ab.top), h: Math.round(b.height), w: Math.round(b.width) }; }; return { edit: r('.pane:last-child .s5-nbtn--close'), back: r('.pane:last-child .ads-navbar__iconback'), nav: r('.pane:last-child .ads-navbar'), band: r('.s5fh'), sw: r('.s5pw__sw .ads-switch__track'), card: r('.s5k'), btn: r('.s5k .s5-classes:not(:has(.s5-class__left)) .s5-class'), btnLeft: r('[data-trip="t1"] .s5-class'), border: getComputedStyle(q('.s5k')).borderTopColor, sticky: getComputedStyle(q('.s5fh')).position, navSh: getComputedStyle(q('.pane:last-child .ads-navbar')).boxShadow }; });
  ok(hb.edit.h === 36 && hb.edit.w === 36 && hb.back.h === 36 && hb.back.w === 36 && hb.nav.t + hb.nav.h === 112 && hb.band.t === 112 && hb.band.h === 42 && hb.navSh === 'none' && hb.edit.t === 57 && hb.sticky === 'sticky' && hb.sw.h === 24 && hb.sw.w === 44 && hb.btn.h === 88 && hb.btnLeft.h >= 104 && hb.btnLeft.h <= 105 && hb.border === 'rgb(222, 215, 210)', `Concept 1: 36px round Back and Close header buttons, navigation ending at 112px, a sticky 42px band under it (Figma Master Screens 836:30665), a 44 x 24 switch, 88px class buttons (104px with “N left at this price”, Figma 863:13407) and the subtle card border (Figma Sprint 5 379:14010) (${JSON.stringify(hb)})`);
  // Figma 863:13407 (3 Dec 2026): New badge, the discount line beside the status, solid transfer arrow, self-transfer, “N left at this price”
  await open('returning', "b.to = 'BOS'; b.disc = 'military'"); await find();
  const f3 = await ev(() => { const q = (id, s) => document.querySelector(`#device [data-trip="${id}"] ${s}`); return { nw: q('t6', '.s5k__head .s5k__new') && q('t6', '.s5k__new').textContent, nw4: !!q('t4', '.s5k__new'), row: q('t3', '.s5k__tags') && [...q('t3', '.s5k__tags').children].map(e => e.textContent).join('|'), late: [...document.querySelectorAll('#device [data-trip="t3"] .s5k__late')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).join('|'), dash: q('t9', '.s5k__arrow').classList.contains('s5k__arrow--dash'), self: q('t10', '.s5k__mid .s5k__self') && q('t10', '.s5k__self').textContent, room: q('t7', '.s5-class[data-cls="Rooms"]').innerText.replace(/\s+/g, ' '), sub: document.querySelector('#device .pane:last-child .ads-navbar').innerText.replace(/\s+/g, ' '), icon: !!document.querySelector('#device .s5n .s5n__i[data-topic="s5-pricing"]'), h: ['t3', 't4', 't5', 't6', 't10'].map(id => Math.round(document.querySelector(`#device [data-trip="${id}"]`).getBoundingClientRect().height)) }; });
  ok(f3.nw === null && !f3.nw4 && f3.row === 'Discount will be applied to cart' && /^(Scheduled )?\d+:\d\d[ap]m Delayed( by \d+ minutes)?\|(Scheduled )?\d+:\d\d[ap]m Delayed/.test(f3.late) && !f3.dash && f3.self === 'Change stations' && /^Private Room from \$\d+ 1 left at this price( ?\. See .*)?$/.test(f3.room) && /Departure · \w{3}, \d\d\/\d\d · 1 traveler/.test(f3.sub) && f3.icon, `Figma 863:13407: no New badge on the sold-out 2165 Acela (NMA-755 business rules), “Discount will be applied to cart” alone in its row, the scheduled time struck through with “Delayed” under each new time (Sprint 5 gallery 600:34080), solid arrow with transfers, “Change stations” for a self-transfer, “Private Room … 1 left at this price”, short date and travelers in the header, the pricing info icon kept for NMA-1098 (${JSON.stringify(f3)})`);
  ok(f3.h.join() === '298,260,126,126,281', `Card heights with the 40px header (Figma Master Screens 836:30665, Sprint 5 gallery 600:34080): delayed with discount 298 (the scheduled time and “Delayed” sit under the new time), discount and classes 260, cancelled 126, sold out 126 (the status sits in the header, SR.30; no New train flag on a sold-out trip, NMA-755), self-transfer 281 (${f3.h})`);
  const f5 = await ev(() => { const q = s => document.querySelector('#device ' + s), cs = (s, k) => getComputedStyle(q(s))[k]; return { bg: cs('.s5k:not(.is-acela) .s5k__head', 'backgroundColor'), bb: cs('.s5k:not(.is-acela) .s5k__head', 'boxShadow'), ac: cs('.s5k.is-acela .s5k__head', 'backgroundColor'), det: q('.s5k__head .s5k__details').textContent.trim(), n: document.querySelectorAll('#device .s5k__head .s5k__details').length, plus: [...document.querySelectorAll('#device .s5k__plus')].map(e => e.textContent).join('|'), lw: cs('.s5fh__link', 'fontWeight'), ed: getComputedStyle(q('.pane:last-child .ads-navbar__pillt .ads-icon') || document.body).display, note: q('.s5n .s5n__t').textContent.trim(), nt: Math.round(q('.s5n .s5n__n').getBoundingClientRect().top - q('.s5n .s5n__t').getBoundingClientRect().bottom) }; });
  // The sold-out 2165 Acela no longer shows New train (NMA-755), so measure the flag on an available new train: the one-result search
  await open('returning', "s5().outcome = 'single'"); await find();
  f5.flag = await ev(() => { const q = s => document.querySelector('#device ' + s), nw = q('.s5k__head .s5k__new'), hd = q('.s5k__head:has(.s5k__new)'); if (!nw) return 'none'; const a = nw.getBoundingClientRect(), b = hd.getBoundingClientRect(); return Math.round(a.left - b.left) + ',' + Math.round(a.top - b.top); });
  ok(f5.bg === 'rgb(255, 255, 255)' && /rgb\(222, 215, 210\)/.test(f5.bb) && f5.ac === 'rgb(221, 237, 252)' && /Details$/.test(f5.det) && f5.n === 9 && f5.flag === '0,0' && /^\+ 1 service/.test(f5.plus) && !/additional/.test(f5.plus) && f5.lw === '400' && /^One-way price per traveler\. Discounts applied later\./.test(f5.note) && f5.nt > 0, `Figma Sprint 5 379:14010: white card header with a rule (Acela tinted), a Details link on every card that can be booked (9 of 11), New train as a top corner flag, “+ 1 service”, regular-weight band links, and the price note with the result count on the line under it (${JSON.stringify(f5)})`);
  // Edit (pencil): from results, the return leg or Choose a fare, back to the filled Fare Finder; Find trains there starts a new search
  await open('returning', "b.to = 'BOS'; b.trip = 'rt'; b.ret = addDays(b.dep, 3)"); await find();
  await ev(() => { s5().sort = 'dur'; }); await p.locator(D_ + '[data-trip="t4"] [data-cls="Coach"]').click(); await w(1500);
  const fh = await ev(() => { const n = document.querySelector('#device .pane:last-child .ads-navbar'); return { t: n.innerText.replace(/\s+/g, ' '), edit: !!n.querySelector('.s5-nbtn--close[data-a="close"]'), back: !!n.querySelector('.ads-navbar__iconback') }; });
  ok(await stack() === 'ff>handoff>s5faredep' && /^Fare selection ?Accommodations$/.test(fh.t.trim()) && fh.edit && fh.back, `Accommodations header (Figma 1025:73038): Fare selection, Back, and the X that closes the booking (${fh.t})`);
  await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(1500);
  ok(await stack() === 'ff>handoff>s5faredep>handoffret' && /^BOS → NYP Return/.test(await ev(() => document.querySelector('#device .pane:last-child .ads-navbar').innerText.replace(/\s+/g, ' '))), 'the return results keep the header, for the return leg');
  await p.locator(D_ + '.pane:last-child [data-a="s5-edit"]').click(); await w(500);
  ok(/Leave and empty your cart\?/.test(await p.locator(D_ + '.pdialog').innerText()), 'Edit from the return leg asks first: a fare is in the cart (Figma 1207:266332)');
  await p.locator(D_ + '.pdialog .ads-btn--destructive').click(); await w(700);
  ok(await stack() === 'ff' && await ev(() => { const b = D().booking; return b.from === 'NYP' && b.to === 'BOS' && b.trip === 'rt' && !!b.ret && document.activeElement.dataset.a === 'find-trains'; }), 'Leave my cart from the return leg: the Fare Finder, still filled in, with focus on Find trains');
  await ev(() => { D().booking.to = 'WAS'; render(); }); await find();
  ok(await stack() === 'ff>handoff' && await ev(() => s5().sort === 'dep' && !Object.keys(D().s5sel || {}).length && !(D().cart || []).length) && /^NYP → WAS Departure/.test(await ev(() => document.querySelector('#device .pane:last-child .ads-navbar').innerText.replace(/\s+/g, ' '))), 'Find trains starts a new search: new results, default sort, no trips chosen');
  await ev(() => { s5().filt.tod = ['morning']; render(); }); ok(/Sort and filter \(1\)/.test(await p.locator(D_ + '.s5fh [data-a="s5-sf-open"]').innerText()), 'Concept 1: Sort & filter carries the count of filters'); await ev(() => { s5().filt = s5NoFilt(); render(); });
  await p.locator(D_ + '.s5fh [data-a="s5-sf-open"]').click(); await w(400); ok(/Sort by/.test(await txt()) && /Time of day/.test(await txt()), 'Sort & filter opens one sheet with sort and filters (NMA-758)'); await ev(() => { nav().info = null; render(); });
  await p.locator(D_ + '.s5fh [data-topic="s5-classes"]').click(); await w(400); t = await txt();
  ok(/Compare classes/.test(t) && /2 points per dollar/.test(t) && !/Compare fares/.test(t), 'Compare classes (NMA-756): what the class offers, no fare comparison inside it');
  await p.locator(D_ + '#s5cmp-Rooms').click(); await w(400); t = await txt();
  ok(/Room type/.test(t) && /All Private Room amenities/.test(t) && /Fits 2 adults/.test(t) && await ev(() => [...document.querySelectorAll('#device #s5cmp-room option')].map(o => o.textContent).join()) === 'Roomette,Bedroom,Accessible Bedroom,Family Room', 'Compare classes: Private Room has a room type select and what each room offers');
  await p.locator(D_ + '#s5cmp-room').selectOption('family'); await w(300);
  ok(/Fits 2 adults, 2 children/.test(await txt()) && /Family Rooms span/.test(await txt()), 'Compare classes: choosing a room type changes the room details');
  await p.locator(D_ + '.s5-cx__link').click(); await w(500);
  ok(/Refunds depend on the fare type/.test(await txt()) && await p.locator(D_ + '.info-sheet:not(.info-sheet--dlg) [data-a="info-back"]').count() === 1, 'Compare classes: Refund policy opens as a deeper level inside the drawer, with Back');
  await ev(() => { nav().info = null; render(); });
  ok(await p.locator(D_ + '.s5k__chev').count() === 0 && await p.locator(D_ + '.s5k__head--page[data-a="s5-trip-open"]').count() === 9 && await ev(() => ['t5', 't6'].every(id => { const c = document.querySelector('#device .pane:last-child [data-trip="' + id + '"]'), h = c.querySelector('.s5k__head--off'); return h && h.tagName === 'DIV' && /(Canceled|Sold out)$/.test(h.innerText.trim()) && !c.querySelector('[data-a="s5-trip-open"], .s5k__details, .s5-class, .s5k__tags'); })) && !/Direct trip/.test(await p.locator(D_ + '[data-trip="t4"] .s5k__mid').evaluate(e => [...e.querySelectorAll(':scope > :not(.ads-sr-only)')].map(x => x.textContent).join(' '))), 'Concept 1: card headers have no chevron and open Trip Details; a canceled or sold-out card shows its status in the header and has no Details link (SR.30); a direct trip shows no label under the arrow');
  // Trip Details (Figma 723:33638) after a 1.7 second loading skeleton (Figma 833:54129)
  await p.locator(D_ + '[data-trip="t9"] .s5k__head').click(); await w(500);
  ok(await stack() === 'ff>handoff>s5tripdep' && await p.locator(D_ + '.s5tp--loading[aria-busy="true"]').count() === 1 && await p.locator(D_ + '.s5sk').count() >= 8 && await p.locator(D_ + '.s5tr').count() === 0 && /Trip details/.test(await p.locator(D_ + '.pane:last-child .ads-navbar__title').innerText()), 'tapping a card header opens Trip Details on its loading skeleton');
  await w(1500);
  await low(); const td = await ev(() => { const q = s => document.querySelector('#device .pane:last-child ' + s), ab = document.querySelector('#device .app').getBoundingClientRect(); return { loading: !!q('.s5tp--loading'), segs: document.querySelectorAll('#device .pane:last-child .s5tr').length, lay: !!q('.s5tr__lay'), tabs: [...document.querySelectorAll('#device .pane:last-child .ads-tab')].map(t => t.textContent + ':' + t.getAttribute('aria-selected')).join(), bandTop: Math.round(q('.s5tp__band').getBoundingClientRect().top - ab.top), bandW: Math.round(q('.s5tp__band').getBoundingClientRect().width), cap: q('.s5tp__cap').textContent, btns: document.querySelectorAll('#device .pane:last-child .pane__foot .s5-class').length, text: q('.s5tp__panel').innerText.replace(/\s+/g, ' ') }; });
  ok(!td.loading && td.segs === 2 && td.lay && td.tabs === 'Route details:true,Amenities:false' && td.bandTop === 112 && td.bandW === 390 && /Seat prices are per traveler/.test(td.cap) && td.btns === 2 && /Departs/.test(td.text) && /Arrives/.test(td.text) && /Service summary/.test(td.text) && /Transfer/.test(td.text) && /layover/.test(td.text) && /Total trip time/.test(td.text), `after 1.7 seconds Trip Details shows the service header edge to edge, Route details with the Service summary, each service and the transfer, and the classes at the foot (${JSON.stringify(td).slice(0, 200)})`);
  await axe('trip details');
  await p.locator(D_ + '.pane:last-child #s5d-services').click(); await w(400);
  { const sc = await ev(() => { const q = x => document.querySelector('#device .pane:last-child ' + x), pn = q('.s5tp__panel'), pg = q('.pane__scroll'), top = () => Math.round(q('.s5tp__tabs').getBoundingClientRect().top); const t0 = top(); pn.scrollTop = 200; return { inner: getComputedStyle(pn).overflowY === 'auto', moved: pn.scrollHeight <= pn.clientHeight || pn.scrollTop > 0, tabs: top() === t0, page: pg.scrollHeight <= pg.clientHeight + 1, tab: pn.tabIndex }; }); await ev(() => { document.querySelector('#device .pane:last-child .s5tp__panel').scrollTop = 0; });
    ok(sc.inner && sc.moved && sc.tabs && sc.page && sc.tab === 0, `Trip Details (Figma 999:122948): only the content inside the card scrolls; the tabs and the trip summary stay put (${JSON.stringify(sc)})`); }
  ok(/Wi-Fi/.test(await txt()) && /Checked baggage/.test(await txt()) && await p.locator(D_ + '.s5am-svc').count() === 2 && await p.locator(D_ + '.s5am-svc .s5am__row').count() === 14 && /Add-ons/.test(await txt()) && await ev(() => { const c = getComputedStyle(document.querySelector('#device .pane:last-child .s5am-svc')); return c.borderTopWidth === '1px' && c.borderRadius === '4px' && c.paddingLeft === '16px'; }) && /Service 2/.test(await txt()) && await p.locator(D_ + '.s5fa__sel, ' + D_ + '.s5fa__item').count() === 0, 'Trip Details: Amenities is the second tab; with two services each has its own bordered card of amenities (TD.11), and since Sprint 7 its add-ons (NMA-1092)');
  await p.locator(D_ + '.pane:last-child .pane__foot [data-a="s5-fare"]').first().click(); await w(600);
  ok(/s5combo|s5fare/.test(await stack()), 'Trip Details: choosing a class goes on to fares');
  await ev(() => { nav().info = null; TB.s5vNext = 'f1'; }); await open('returning'); await find();
  await p.locator(D_ + '.pane:last-child .ads-navbar__pill').click(); await w(500);
  ok(await stack() === 'ff' && await ev(() => D().booking.from === 'NYP' && D().booking.to === 'WAS'), 'Edit goes back to the completed Fare Finder');
  await ev(() => { nav().info = null; s5().fopen = null; render(); });
  await ev(() => { delete TB.s5vNext; TB.s5v = 'legacy'; });
  // ---- Sprint 6 stories assigned to VK (2026-12-04): NMA-1109 same-day round trip, NMA-1097, NMA-975 ----
  const pickOut = async id => { await p.locator(D_ + `.s5-trip[data-trip="${id}"] [data-a="s5-fare"]:not([disabled])`).first().click(); await w(500); await low(); await p.locator(D_ + '.pane:last-child [data-a="cart-add"]').click(); await w(700); };
  await open('returning', "const b = D().booking; b.trip = 'rt'; b.ret = b.dep"); await find(); await pickOut('t1');
  let sd = await ev(() => { const b = D().booking, r = s5Trips(b, 'ret'), o = s5Trips(b, 'dep').list.find(x => x.id === 't1'); return { n: r.list.length, total: r.sameDay && r.sameDay.total, ok: r.list.every(t => t.dep >= o.arr + o.delay + 45) }; });
  t = await txt();
  ok(/handoffret$/.test(await stack()) && sd.ok && sd.n < sd.total && /Same-day return: showing trains that leave at least 45 minutes after your departure arrives/.test(t), `NMA-1109 AC#3: same-day return lists only trains leaving 45+ minutes after the departure arrives (${sd.n} of ${sd.total})`);
  ok((await cards()).length === sd.n, 'NMA-1109: the return list shows exactly those trains');
  await open('returning', "const b = D().booking; b.trip = 'rt'; b.ret = b.dep"); await find(); await pickOut('t8');
  t = await txt();
  ok(/No return trains after your departure arrives/.test(t) && await p.locator(D_ + '.pane:last-child [data-a="s5-outagain"]').count() === 1 && await p.locator(D_ + '.pane:last-child .s5-noret [data-a="s5-edit"]').count() === 1, 'NMA-1109: a late departure that leaves no same-day return says so, with Choose another departure and Change return date'); await axe('no same-day return');
  await p.locator(D_ + '.pane:last-child [data-a="s5-outagain"]').click(); await w(500);
  ok(await stack() === 'ff>handoff', 'Choose another departure goes back to the Departure results');
  await open('returning', "const b = D().booking; b.trip = 'rt'; b.ret = '2026-11-08'"); await find(); await pickOut('t8');
  ok(!/Same-day return/.test(await txt()) && (await cards()).length === 11, 'NMA-1109: returns on a later date aren’t narrowed');
  await open('passrider', "const b = D().booking; b.intent = 'pr'; b.prType = 'leisure'"); await find();
  await p.locator(D_ + '[data-a="s5-fare"]:not([disabled])').first().click(); await w(500);
  ok(await p.locator(D_ + '.pane:last-child [data-topic="s5-fares"]').count() === 0 && await p.locator(D_ + '[data-topic="s5-classes"]').count() >= 0, 'NMA-1097: Pass Rider doesn’t see Compare fare types on Choose a fare');
  await open(); await find(); await p.locator(D_ + '[data-a="s5-fare"]:not([disabled])').first().click(); await w(500);
  ok(await p.locator(D_ + '.pane:last-child [data-topic="s5-fares"]').count() === 1, 'NMA-1097: regular travelers find Compare fare types on Choose a fare');
  await open('guest'); await find();
  ok(await p.locator(D_ + '[data-topic="s5-classes"]').count() === 1, 'NMA-756: Compare classes is on results for a guest too');
  // ---- Sprint 5 review switch (prototype control): Sprint 6 designs held back ----
  ok(await p.locator('#devPanel, #devFab, #devMini').count() === 0 && await ev(() => typeof DEVMODE === 'undefined' && typeof DEV_STORIES === 'undefined'), 'Dev mode is gone: no panel, launcher or story data');
  await open('returning'); await find();
  const tripIds = () => ev(() => [...new Set([...document.querySelectorAll('#device .pane:last-child [data-trip]')].map(e => e.dataset.trip))].sort().join(','));
  const offIds = await tripIds();
  const ordOk = await ev(() => ['direct', 'dep', 'dur', 'fare'].every(k => { s5().sort = k; render(); const seen = new Set(), ids = [...document.querySelectorAll('#device .pane:last-child [data-trip]')].map(e => e.dataset.trip).filter(x => !seen.has(x) && seen.add(x)); return ids.slice(-2).join() === 't6,t5'; }) && (s5().sort = 'direct', render(), true));
  ok(ordOk, 'Design decision (SR.31): in every sort, bookable trips come first, then the sold-out trip (t6), then the canceled trip (t5)');
  ok(/t5/.test(offIds) && /t6/.test(offIds) && await ev(() => !TB.s5rev && !document.querySelector('#tbS5rev').checked), 'Sprint 5 review is off by default: canceled (t5) and sold-out (t6) trips are listed');
  await ev(() => { const c = document.querySelector('#tbS5rev'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }); await w(400);
  const onIds = await tripIds();
  ok(await ev(() => TB.s5rev === true && localStorage.getItem('s4-s5rev') === '1') && onIds === offIds, `Sprint 5 review on: canceled and sold-out trips stay listed, as on the Sprint 5 page (${onIds})`);
  await p.locator(D_ + '.pane:last-child [data-topic="s5-classes"]').first().click(); await w(500);
  ok(await p.locator(D_ + '.s5-moved').count() === 0 && await p.locator(D_ + '.s5-cx .s5-cx__tabs [role="tab"]').count() === 4 && await p.locator(D_ + '.s5-cx__car').count() === 1, 'Sprint 5 review on: Compare classes opens with its four tabs (on the Sprint 5 page since 23 December)');
  await ev(() => { nav().info = null; render(); });
  await p.locator(D_ + '.pane:last-child [data-a="s5-fare"]:not([disabled])').first().click(); await w(500);
  ok(await stack() === 'ff>handoff' && /Sprint 6/.test(await ev(() => (V().toast || {}).msg || '')), 'Sprint 5 review on: a class button does not open Accommodations');
  await ev(() => { V().toast = null; s5().outcome = 'soldout'; render(); }); await w(300);
  ok((await tripIds()).split(',').length >= 5, 'Sprint 5 review on: the "Every train sold out" outcome keeps its trips');
  await ev(() => { s5().outcome = 'results'; const c = document.querySelector('#tbS5rev'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }); await w(400);
  ok(await tripIds() === offIds && await ev(() => localStorage.getItem('s4-s5rev') === '0'), 'Sprint 5 review off again: every trip is back');
  await p.locator(D_ + '.pane:last-child [data-a="s5-fare"]:not([disabled])').first().click(); await w(500);
  ok(/>s5fare/.test(await stack()), 'Sprint 5 review off: a class button opens Accommodations');
  await ev(() => { const c = document.querySelector('#tbS5'); c.value = 'single'; c.dispatchEvent(new Event('change', { bubbles: true })); }); await w(300);
  ok(await stack() === 'ff>handoff', 'Changing the search outcome while Fare selection is open for a trip it leaves out returns to the results');
  await ev(() => { const c = document.querySelector('#tbS5'); c.value = 'results'; c.dispatchEvent(new Event('change', { bubbles: true })); }); await w(300);
  await p.locator(D_ + '.pane:last-child [data-a="s5-fare"]:not([disabled])').first().click(); await w(500);
  await ev(() => { const c = document.querySelector('#tbS5rev'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }); await w(400);
  ok(await stack() === 'ff>handoff', 'Turning Sprint 5 review on while Accommodations is open returns to the results');
  // Sprint 5 revised scope: Sprint 6 scenarios, outcomes and controls are hidden while the switch is on
  const revShown = id => ev(i => [...document.querySelector("#" + i).options].filter(o => !o.hidden && !o.disabled).map(o => o.value).join(','), id);
  ok(!/triplink|passrider/.test(await revShown('tbScenario')) && /returning/.test(await revShown('tbScenario')) && /guest/.test(await revShown('tbScenario')), 'Sprint 5 review on: TripLink and Pass Rider scenarios are hidden');
  ok(await revShown('tbS5') === 'results,soldout,single,newsale,nodate,nodate-ret,nodate-both,noroute,alerts', `Sprint 5 review on: only Sprint 5 search outcomes are listed (${await revShown('tbS5')})`);
  ok(await ev(() => ['tbS5c', 'tbS5d', 'tbS6bal', 'tbS6lvl', 'tbS6ff'].every(i => document.querySelector('#' + i).closest('.ctl__group').hidden)), 'Sprint 5 review on: Sprint 6 and moved-design controls are hidden');
  ok(await ev(() => { const x = document.querySelector('#device .pane:last-child').innerText; return !/Self-transfer/.test(x); }), 'Sprint 5 review on: no self-transfer flag on the cards');
  const saleOn = () => ev(() => [...document.querySelectorAll('#device .pane:last-child [data-trip]')].flatMap(c => [...c.querySelectorAll('[data-cls]')].filter(b => b.querySelector('.s5-class__sale')).map(b => c.dataset.trip + ':' + b.dataset.cls)).filter((x, i, a) => a.indexOf(x) === i).sort().join());
  ok(await saleOn() === 't3:Business,t4:Coach,t8:Coach,t9:Coach', `Sprint 5 review on: the Sale badge shows on a delayed trip and on a trip with one class sold out (NMA-755 BR9, BR10) (${await saleOn()})`);
  const pick = v => ev(v => { const c = document.querySelector('#tbS5'); c.value = v; c.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  await pick('newsale'); await w(300);
  ok(await saleOn() === 't4:Coach' && /New train/.test(await ev(() => document.querySelector('#device .pane:last-child').innerText)), 'Sprint 5 review on: a new train with a Sale fare shows both badges (NMA-755 AC4)');
  await pick('results'); await w(300);
  await ev(() => { const c = document.querySelector('#tbS5rev'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }); await w(300);
  ok(/passrider/.test(await revShown('tbScenario')) && /alerts/.test(await revShown('tbS5')) && await ev(() => !document.querySelector('#tbS5c').closest('.ctl__group').hidden), 'Sprint 5 review off: every scenario, outcome and control is back');
  await ev(() => { s5().outcome = 'border'; VS[2] = makeVS('passrider'); render(); const c = document.querySelector('#tbS5rev'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }); await w(400);
  ok(await ev(() => s5().outcome === 'results' && VS[2].sc === 'new' && document.querySelector('#tbS5').value === 'results'), 'Turning Sprint 5 review on moves a Sprint 6 outcome or scenario to the Sprint 5 default');
  // Trip details, discounts and codes, guest points and "no results for the filters" are held back too
  const revOn = () => ev(() => { TB.s5rev = true; });
  await ev(() => { TB.s5vNext = 'f1'; }); await open('rpa', "D().booking.code = { code: 'SAVE10', name: 'Fall sale', benefit: '10% off', kind: 'Promo code' }"); await revOn(); await find();
  ok(await p.locator(D_ + '.pane:last-child .s5f__head--rev, ' + D_ + '.pane:last-child .s5k__head--rev').count() === 0 && await p.locator(D_ + '.pane:last-child button.s5f__head--btn, ' + D_ + '.pane:last-child [data-a="s5-trip-open"], ' + D_ + '.pane:last-child .s5-details').count() > 0, 'Sprint 5 review on: trip cards open Trip details (on the Sprint 5 page since 23 December)');
  ok(await p.locator(D_ + '.pane:last-child .s5-disc, ' + D_ + '.pane:last-child [data-topic="s5-disc"], ' + D_ + '.pane:last-child .s5-strike').count() === 0 && !/SAVE10|Fall sale|Rail Passenger/.test(await ev(() => document.querySelector('#device .pane:last-child').innerText)), 'Sprint 5 review on: no discounts or codes on results');
  ok(await p.locator(D_ + '.pane:last-child #s5-points').count() === 1, 'Sprint 5 review on: a member keeps Pay with points');
  await ev(() => { s5().filt = { tod: ['night'], route: ['direct'], cls: ['Rooms'], add: [] }; render(); }); await w(300);
  ok(await p.locator(D_ + '.pane:last-child .s5-moved--list').count() === 0 && await p.locator(D_ + '.pane:last-child [data-a="s5-sf-reset"]').count() >= 1 && /No trains match your filters/.test(await ev(() => document.querySelector('#device .pane:last-child').innerText)), 'Sprint 5 review on: filters with no matches show "No trains match your filters" (SR.29)');
  await ev(() => { TB.s5vNext = null; TB.s5v = 'f1'; s5().filt = { tod: [], route: [], cls: [], add: [] }; render(); }); await w(300);
  ok(await p.locator(D_ + '.pane:last-child [data-a="s5-trip-open"] .s5k__details').count() > 0 && !/Discounts applied later/.test(await ev(() => document.querySelector('#device .pane:last-child').innerText)), 'Sprint 5 review on: the current card has its Details link and the price note does not mention discounts');
  await ev(() => { s5().outcome = 'alerts'; render(); }); await w(300);
  ok(await p.locator(D_ + '.pane:last-child .s5-alerts--panel .s5-al').count() === 3 && await p.locator(D_ + '.pane:last-child .s5-al__x').count() === 0 && await p.locator(D_ + '.pane:last-child [data-a="s5-al-more"][aria-expanded="true"]').count() === 1, 'Sprint 5 review on: alerts show in the panel, one above "More trip alerts (2)" and two under it, none dismissible (SR.7)');
  await p.locator(D_ + '.pane:last-child [data-a="s5-al-more"]').click(); await w(300);
  ok(await p.locator(D_ + '.pane:last-child .s5-alerts--panel .s5-al').count() === 1 && await p.locator(D_ + '.pane:last-child [data-a="s5-al-more"][aria-expanded="false"]').count() === 1, 'More trip alerts closes to the first alert');
  await p.locator(D_ + '.pane:last-child [data-a="s5-alert"]').first().click(); await w(300);
  ok(await ev(() => !nav().info && /Sprint 6/.test((V().toast || {}).msg || '')), 'Sprint 5 review on: Read more does not open alert details (SR.8 is not on the page)');
  await ev(() => { V().toast = null; s5().outcome = 'results'; D().booking.trip = 'rt'; D().booking.ret = D().booking.dep; render(); }); await w(300);
  ok(await p.locator(D_ + '.pane:last-child .s5-moved--list').count() === 0 && await p.locator(D_ + '.pane:last-child [data-a="s5-fare"]').count() > 4, 'Sprint 5 review on: a round trip lists its departures');
  await ev(() => { D().booking.ret = addDays(D().booking.dep, 5); render(); }); await p.locator(D_ + '.pane:last-child [data-a="s5-fare"]:not([disabled])').first().click(); await w(700);
  ok(await stack() === 'ff>handoff>handoffret' && /Return/.test(await ev(() => document.querySelector('#device .pane:last-child').innerText)) && await saleOn() === 't2:Business,t4:Coach,t8:Coach,t9:Coach', `Sprint 5 review on: a departure opens the return trips, which have their own Sale badges (NMA-755 AC2) (${await stack()}; ${await saleOn()})`);
  await open('guest', "D().booking.pay = 'points'"); await revOn(); await find();
  ok(await p.locator(D_ + '.pane:last-child #s5-points').count() === 0 && await ev(() => D().booking.pay === 'cash' && !/ pts/.test(document.querySelector('#device .pane:last-child').innerText)), 'Sprint 5 review on: a guest has no Pay with points and sees dollars');
  await ev(() => { TB.s5vNext = null; });
  await ev(() => { const c = document.querySelector('#tbS5rev'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); });
  ok(!errs.length, `no page errors (${errs.join(' | ')})`);
  console.log(`${res.filter(r => r[0]).length}/${res.length} passed`);
  await br.close(); process.exit(res.every(r => r[0]) ? 0 : 1);
})();

// Sprint 6 · Accommodations: NMA-1772, 1712, 1713, 1819, 1714, 1715, 1716, 1717, 773, 1091, 705, 691, 1815, 1836.
// Drives the built page (or S6_PAGE) in Chromium and prints PASS/FAIL counts.
const { chromium } = require('playwright');
const AXE = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const PAGE = process.env.S6_PAGE || require('path').resolve(__dirname, '../../prototypes/sprint4/index.html');
const res = []; const ok = (c, m) => { res.push([!!c, m]); console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 1100 }, reducedMotion: 'reduce' });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(require('url').pathToFileURL(PAGE).href);
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  await p.addScriptTag({ content: AXE });
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), D_ = '#device ', L = D_ + '.pane:last-child ';
  const low = async () => { await ev(() => { const r = document.querySelectorAll('#device section.pane'), q = r[r.length - 1], h = q && q.querySelector('input[name="s5rtype"]:not(:disabled), input[name="s6bundle"]:not(:disabled)'); if (h && !q.querySelector('input[name="s5rtype"]:checked, input[name="s6bundle"]:checked')) h.click(); const P = [...document.querySelectorAll('#device section.pane')].pop(), i = P && P.querySelector('input[name="s5fare"]'); if (i && !P.querySelector('input[name="s5fare"]:checked')) i.click(); }); await w(150); }; // no fare is preselected (NMA-1772): choose the lowest
  const open = async (sc = 'returning', js = '', th = 'light') => { await ev(([sc, js, th]) => { TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.theme = th; TB.s5v = 'f1'; TB.s5d = 'static'; TB.s6bal = 'ok'; TB.s6lvl = 'both'; TB.s6ff = 'later'; VS[1] = makeVS(sc); V().toast = null; V().net = 'online'; goLoc('ff'); const b = D().booking; b.from = 'NYP'; b.to = 'WAS'; b.dep = '2026-11-05'; if (js) eval(js); render(); }, [sc, js, th]); await w(300); };
  const find = async () => { await p.locator(D_ + '[data-a="find-trains"]').click(); await w(3000); };
  const cls = async (trip, k) => { await p.locator(`${L}.s5-trip[data-trip="${trip}"] [data-a="s5-fare"][data-cls="${k}"]`).click(); await w(500); };
  const txt = () => ev(() => document.querySelector('#device .pane:last-child').innerText.replace(/\s+/g, ' '));
  const foot = () => ev(() => document.querySelector('#device .pane:last-child .s5-ffoot').innerText.replace(/\s+/g, ' '));
  const stack = () => ev(() => nav().sheet ? nav().sheet.stack.map(r => r.s + (r.p.leg || '')).join('>') : '');
  // Sprint 7 added Traveler information, Add-ons and Seats between Accommodations and the trip summary: step through them
  const toSum = async () => { for (let i = 0; i < 4; i++) { const more = await ev(() => { const e = [...document.querySelectorAll('#device section.pane [data-a="s7-next"]')].pop(); if (!e) return false; e.click(); return true; }); if (!more) break; await w(400); } };
  const pressed = () => ev(() => [...document.querySelectorAll('#device .pane:last-child .s6-class')].map(b => [b.dataset.v, b.getAttribute('aria-pressed'), b.disabled, b.innerText.replace(/\s+/g, ' ')]));
  const checked = name => ev(n => { const i = document.querySelector(`#device .pane:last-child input[name="${n}"]:checked`); return i ? i.dataset.v : null; }, name);
  const radios = name => ev(n => [...document.querySelectorAll(`#device .pane:last-child input[name="${n}"]`)].map(i => i.dataset.v), name);
  const dlg = () => ev(() => { const d = document.querySelector('#device .pdialog'); return d ? d.innerText.replace(/\s+/g, ' ') : ''; });
  const dlgBtn = async label => { await p.locator(D_ + '.pdialog button', { hasText: label }).first().click(); await w(400); };
  const toastTxt = () => ev(() => (V().toast || {}).msg || '');
  const axe = async n => { await ev(() => document.querySelectorAll('#device .pane__scroll, #device .pane__body').forEach(e => { e.scrollTop = 0; })); const v = await ev(async () => (await axe.run('#device .psheet', { resultTypes: ['violations'] })).violations.map(x => x.id + ':' + x.nodes.length)); ok(!v.length, `axe ${n} (${v})`); };
  const PWD = "b.assist = { cat: 'disability', dis: ['mobility'], wc: false, needs: [] }; b.assistDone = true; setAsk(b, firstKey(b), true); b.assistOn = true;";

  // ---- NMA-1772: from a class on the results to Accommodations ----
  await open(); await find(); await cls('t1', 'Coach');
  let t = await txt();
  ok(await stack() === 'ff>handoff>s5faredep', 'AC#3 a class on the results opens Accommodations');
  ok(await ev(() => /Accommodations/.test(document.querySelector('#device .pane:last-child .ads-navbar').innerText) || /Accommodations/.test(document.querySelector('#device .pane:last-child .ads-navbar').textContent)), 'the screen is named Accommodations');
  ok((await pressed()).find(x => x[0] === 'Coach')[1] === 'true' && (await pressed()).filter(x => x[1] === 'true').length === 1, 'AC#3 the class chosen on the results is selected');
  ok(!(await checked('s5fare')) && (await radios('s5fare'))[0] === 'Value', 'the lowest fare comes first and no fare is selected (changed 2026-12-24)');
  ok(!(await ev(() => (D().cart || []).length)) && !(await ev(() => (D().s5sel || {}).dep)), 'AC#3 the defaults aren’t a booking: nothing is in the cart');
  ok(!/Out of scope for Sprint 5/.test(t) && /Choose a class of service/.test(t) && /Choose a fare/.test(t), 'not marked out of scope; the Figma headings are shown');

  // ---- NMA-1712: trip card, Trip details, travelers ----
  ok(await ev(() => !!document.querySelector('#device .pane:last-child .s6-trip .s5k') && !document.querySelector('#device .pane:last-child .s6-trip .s5-class')), 'AC#1 the results trip card, without its class buttons');
  ok(/171 Northeast Regional/.test(t) && /6:10am/.test(t) && /8:44am/.test(t), 'AC#1 the card shows the trip chosen (train, departure, arrival)');
  ok(/Travelers: 1 adult|1 adult/.test(t) && await ev(() => /1 adult/.test(document.querySelector('#device .pane:last-child .s6-who').textContent)), 'AC#3 the number of travelers from Fare Finder');
  await p.locator(L + '.s6-trip [data-a="s5-trip-open"]').click(); await w(2200);
  ok(await stack() === 'ff>handoff>s5faredep>s5tripdep' && /Route details/.test(await txt()) && /Amenities/.test(await txt()), 'AC#2 the card opens Trip details: route and amenities');
  await p.locator(L + '[data-a="back"]').first().click(); await w(400);
  ok(await stack() === 'ff>handoff>s5faredep', 'Back from Trip details returns to Accommodations');

  // ---- NMA-1713: classes as on the results ----
  let pc = await pressed();
  ok(pc.map(x => x[0]).join() === 'Coach,Business' && /from \$\d+/.test(pc[0][3]) && /from \$\d+/.test(pc[1][3]), 'AC#1 and AC#3 offered classes in order, each with its starting price');
  ok(/ 2 left at this price$/.test(pc[0][3]) && / 4 left at this price$/.test(pc[1][3]) && !/Only/.test(pc[0][3]), 'AC#1 low inventory as on the results');
  await p.locator(L + '[data-a="s6-cls"][data-v="Business"]').click(); await w(400);
  ok((await pressed()).find(x => x[0] === 'Business')[1] === 'true' && !(await checked('s5fare')), 'NMA-773 AC1 another class can be chosen; no fare is selected');
  const f1 = await foot(); await p.locator(L + 'label[for="s5f-Flex"]').click(); await w(400);
  ok(await checked('s5fare') === 'Flex' && (await foot()) !== f1, 'NMA-773 AC2/AC3 choosing a fare updates the mini cart');
  ok(/Trip total \$[\d,]+ for 1 traveler/.test(await foot()), 'NMA-1091 the mini cart shows the total for the travelers');
  await open(); await find(); await cls('t4', 'Coach');
  pc = await pressed();
  ok(pc.find(x => x[0] === 'Business')[2] === true && /Sold out/.test(pc.find(x => x[0] === 'Business')[3]), 'AC#1 a sold-out class is shown and can’t be chosen');
  await open(); await find();
  ok(await ev(() => [...document.querySelectorAll('#device .pane:last-child .s5-trip[data-trip="t5"] [data-a="s5-fare"]')].every(b => b.disabled)), 'NMA-1772 AC#1 a canceled trip can’t be chosen');
  ok(await ev(() => document.querySelector('#device .pane:last-child .s5-trip[data-trip="t4"] [data-cls="Business"]').disabled), 'NMA-1772 AC#2 a sold-out class can’t be chosen on the results');
  await axe('Accommodations (light)');

  // ---- NMA-1714: fares, comparison, unreserved, partner ----
  await open(); await find(); await cls('t1', 'Coach');
  ok((await radios('s5fare')).join() === 'Value,Flex,Flex+', 'AC#1 up to four fares, lowest to highest');
  ok(/1 free carry-on bag, \$20\/additional bag/.test(await txt()) && /2 free checked bags/.test(await txt()) && await p.locator(L + '[data-topic="s5-fares"]').count() === 1, 'AC#3 bags on each fare, and Compare fare types');
  await open('returning', "b.from = 'SAC'; b.to = 'EMY'"); await find(); await cls('t1', 'Coach');
  ok(/Coach is unreserved on this train/.test(await txt()), 'AC#5 unreserved Coach is called out');
  await open(); await find(); await cls('t10', 'Coach');
  ok(/Part of this trip is run by a partner/.test(await txt()) && /can’t guarantee its service level/.test(await txt()), 'AC#6 a partner bus is called out');
  ok(await stack() === 'ff>handoff>s5faredep', 'NMA-1713 AC#4 a multi-segment trip opens Accommodations too (no separate combinations screen)');

  // ---- NMA-1713 AC#4/5, NMA-1715 AC#6: bundles ----
  await open('returning', "b.pax = { adult: 3, senior: 0, ya: 0, youth: 0, child: 0, infant: 0 }"); await find(); await cls('t11', 'Rooms');
  let bk = await radios('s6bundle');
  ok(bk.length === 3 && bk.some(k => /^roomette-/.test(k)) && bk.some(k => /^bedroom-/.test(k)), 'bundles are listed on Accommodations, one per room type');
  ok(!(await checked('s6bundle')), 'no bundle is chosen for the customer (Figma 1142:86696)');
  const prices = await ev(() => [...document.querySelectorAll('#device .pane:last-child .s6-bun .s5-fopt__price')].map(e => +e.textContent.replace(/[^\d.]/g, '').replace(/\..*$/, '')));
  ok(prices.every((x, i) => !i || x >= prices[i - 1]), 'bundles go from the lowest price');
  ok(/Roomette bundle/.test(await txt()) && /NYP → to PHL: 2 Roomettes/.test((await txt()).replace(/\s+/g, ' ')) && !/Coach seat/.test(await txt()), 'a bundle names its room type and the rooms needed');
  ok(/total for 3 travelers, 2 rooms/.test(await txt()) && /One-way price for 3 travelers, all 3 trains\./.test(await txt()) && /Upgraded bedding, pillows, towels & linens/.test(await txt()), 'NMA-1717 a bundle price is the total for the party; what the rooms include is shown');
  await p.locator(`${L}label[for="s6b-${bk[1]}"]`).click(); await w(400);
  ok(await checked('s6bundle') === bk[1] && !(await checked('s5fare')), 'choosing another bundle: no fare is selected');
  await axe('bundles');
  // Bundle states (Figma, December 28, 2026)
  const bun = async (st, trip, k, js = '') => { await ev(x => { TB.s6bun = x; }, st); await open('returning', js); await find(); await cls(trip, k); return txt(); };
  const titles = () => ev(() => [...document.querySelectorAll('#device .pane:last-child .s6-bun .s5-fopt__head > span:first-child, #device .pane:last-child .s7bun__t')].map(e => e.firstChild.textContent));
  let bt = await bun('ok', 't9', 'Business');
  ok((await titles()).join() === 'Business bundle' && /Complimentary non-alcoholic drinks/.test(bt) && /One-way price per traveler/.test(bt) && !/sold out on train/.test(bt), 'seat bundle: the same class on every train, with what the class includes');
  await axe('seat bundle');
  bt = await bun('seat', 't9', 'Business');
  ok((await titles()).join() === 'Business & Coach bundle' && /Business is sold out on train 195/.test(bt), 'seat bundle: Coach fills in only where Business is sold out, and says so');
  bt = await bun('mix', 't11', 'Rooms');
  ok((await titles()).join() === 'Bedroom & Roomette bundle,Bedroom & Family Room bundle' && /Same room not available/.test(bt), 'room bundles mix room types only when no type is left on every train');
  await low(); await p.locator(L + '[data-a="cart-add"]').click(); await w(400);
  ok(await ev(() => /bedroom\+roomette/.test(JSON.stringify(D().s5sel))), 'a mixed room bundle can be continued with');
  await ev(() => { TB.s6bun = 'ok'; }); await open(); await find(); await cls('t11', 'Rooms'); await ev(() => { TB.s6bun = 'rooms'; render(); }); await w(300); bt = await txt();
  ok((await titles()).join() === 'Coach bundle' && /Private Room Sold out/.test(bt) && await p.locator(L + '[data-a="s6-cls"][data-v="Rooms"]').isDisabled(), 'rooms sold out on one train: Private Room is sold out and can’t be chosen');
  await ev(() => { TB.s6bun = 'ok'; });

  // ---- NMA-1716: Superliner level (not shown; kept for the seat selection step) ----
  ok(!/Seat level|Upper level|Lower level/.test(await txt()) && await p.locator(L + '.s6-lvls').count() === 0 && await ev(() => document.getElementById('tbS6lvl').closest('.ctl__group').hidden), 'no seat level on Fare selection, and no control for it');
  await low(); await p.locator(L + '[data-a="cart-add"]').click(); await w(400); ok(await ev(() => !D().s5sel.dep.lvl), 'no level is saved with the trip');
  await ev(() => { S6_SEAT_LEVEL = true; }); await open(); await find(); await cls('t11', 'Coach');
  ok(/Seat level/.test(await txt()) && /For 29 Capitol Limited/.test(await txt()) && (await radios('s6lvl')).join() === 'upper,lower' && await checked('s6lvl') === 'upper', 'AC#3 both levels offered, upper preselected');
  await p.locator(L + '.s6-lvls__i').click(); await w(400);
  ok(/How levels work.*panoramic views.*no stairs/s.test(await ev(() => document.querySelector('#device').innerText)), 'the info icon beside Seat level opens How levels work');
  await p.keyboard.press('Escape'); await w(300);
  await p.locator(L + 'label[for="s6l-lower"]').click(); await w(300);
  ok(await checked('s6lvl') === 'lower', 'AC#3 the customer can choose the lower level');
  await ev(() => { TB.s6lvl = 'nolower'; render(); }); await w(300);
  ok((await radios('s6lvl')).join() === 'upper', 'AC#5 a level that isn’t available isn’t offered');
  await open('returning', PWD); await find(); await cls('t11', 'Coach');
  ok(await checked('s6lvl') === 'lower' && /We chose the lower level because a traveler has a disability/.test(await txt()), 'AC#1 lower level for a party with a disability, and it can change');
  await ev(() => { TB.s6lvl = 'nolower'; render(); }); await w(300);
  ok(/The lower level isn’t available/.test(await txt()) && await checked('s6lvl') === 'upper', 'AC#2 told when the lower level isn’t available; continues on upper');
  await open('returning', "b.assist = { cat: 'station', dis: [], wc: null, needs: ['station'] }; b.assistDone = true; setAsk(b, firstKey(b), true); b.assistOn = true;"); await find(); await cls('t11', 'Coach');
  ok(await checked('s6lvl') === 'upper', 'BR#1.2 an assistance request without a disability doesn’t assign the lower level');
  await open(); await find(); await cls('t1', 'Coach');
  ok(await p.locator(L + '.s6-lvls').count() === 0, 'AC#4 no level choice on a single-level train');
  await open(); await find(); await cls('t11', 'Coach');
  await ev(() => { V().net = 'offline'; render(); }); await w(300);
  await p.locator(L + 'label[for="s6l-lower"]').click(); await w(300);
  ok(await checked('s6lvl') === 'lower', 'the level can be changed offline');
  await ev(() => { V().net = 'online'; render(); }); await w(300);
  await low(); await p.locator(L + '[data-a="cart-add"]').click(); await w(500);
  await toSum();
  ok(await ev(() => D().s5sel.dep.lvl === 'lower') && /Lower level/.test(await txt()), 'the level goes with the trip into the cart and the trip summary');
  await ev(() => { S6_SEAT_LEVEL = false; });

  // ---- NMA-1715: room types ----
  await open(); await find(); await cls('t7', 'Rooms');
  let rt = await ev(() => [...document.querySelectorAll('#device .pane:last-child .s5-room')].map(o => [o.querySelector('input').dataset.v, o.querySelector('input').disabled, o.innerText.replace(/\s+/g, ' ')]));
  ok(rt.map(x => x[0]).join() === 'roomette,bedroom,family' && rt[2][1] && /Sold out/.test(rt[2][2]), 'AC#1/AC#2 room types; a sold-out type shows Sold out and can’t be chosen');
  ok(/^Roomette ?1 left/.test(rt[0][2]) && !/left/.test(rt[1][2] + rt[2][2]) && /1 left at this price/.test(await p.locator(L + '.s6-cos').innerText()), 'AC#2 low inventory shows on the class and on the room type it applies to (user, December 30, 2026)');
  ok(/\$[\d,]+ for 1 room/.test(rt[0][2]) && /\$[\d,]+ for 1 room/.test(rt[1][2]), 'AC#3 a starting price for each room type');
  ok(!rt.some(x => x[0] === 'accessible'), 'AC#8 no Accessible Bedroom when the back end doesn’t offer one');
  await open('returning', PWD); await find(); await cls('t7', 'Rooms');
  ok(await checked('s5rtype') === 'accessible' && /Selected for you because a traveler has a disability/.test(await txt()), 'AC#8 an Accessible Bedroom is assigned to a party with a disability');
  await open('returning', "b.dep = TODAY_S"); await find(); await cls('t7', 'Rooms');
  ok((await radios('s5rtype')).includes('accessible') && !(await checked('s5rtype')), 'AC#8 within 24 hours anyone can choose an Accessible Bedroom (not preselected)');
  await open('returning', "b.pax = { adult: 3, senior: 0, ya: 0, youth: 0, child: 0, infant: 0 }"); await find(); await cls('t7', 'Rooms');
  ok(/3 travelers need 2 Roomettes/.test(await txt()) && await p.locator(L + 'input[type="number"], ' + L + '[data-a="room-count"]').count() === 0, 'AC#9 the rooms needed are set for the customer and can’t be changed');

  // ---- NMA-1819: Pass Rider ----
  await open('passrider', "b.intent = 'pr'; b.prType = 'business';"); await find(); await cls('t1', 'Coach');
  t = await txt();
  ok((await pressed()).every(x => x[2] || /\$0/.test(x[3])), 'AC#3 Pass Rider business: $0 on every class');
  ok(await p.locator(L + 'input[name="s5fare"]').count() === 0 && /Pass Rider fare/.test(t) && /It’s your only fare/.test(t), 'one fare, selected with the class: no fare types');
  ok(/\$0 /.test(await foot()) && await p.locator(L + '[data-topic="s5-fares"]').count() === 0, 'mini cart shows $0; no fare comparison for Pass Rider');
  await axe('Pass Rider');
  await open('passrider', "b.intent = 'pr'; b.prType = 'leisure';"); await find(); await cls('t7', 'Rooms');
  t = await txt(); ok(/Retail fare/.test(t) && /\$[\d,.]+ for 1 room/.test(t) && await p.locator(L + '#s6-points').count() === 0, 'Pass Rider leisure: retail price per room type; never points' + (/Retail fare/.test(t) ? '' : ` [${t.slice(0, 300)}]`));

  // ---- NMA-1717: pricing explanation ----
  await open(); await find(); await cls('t1', 'Coach');
  ok(/One-way price per traveler\./.test(await txt()) && await p.locator(L + '[data-topic="s5-pricing"]').count() === 1, 'AC#1/AC#3 what a price means, with the same sheet as the results');

  // ---- NMA-705: points on Accommodations ----
  ok(await p.locator(L + '#s6-points').count() === 1 && /12,450 points available/.test(await txt()), 'AC#1 signed in: Pay with points on Accommodations');
  await p.locator(L + '#s6-points').check({ force: true }); await w(300); await low();
  ok(await ev(() => D().booking.pay === 'points') && /pts/.test(await foot()), 'AC#1 switching to points updates the prices and the mini cart');
  await low(); await p.locator(L + '[data-a="cart-add"]').click(); await w(500);
  ok(await stack() === 'ff>handoff>s5faredep>s7trav', 'AC#3 100 or more points: Continue goes on');
  await open('returning', "b.pay = 'points'"); await ev(() => { TB.s6bal = 'low'; }); await find(); await cls('t1', 'Coach');
  await low(); await p.locator(L + '[data-a="cart-add"]').click(); await w(500);
  ok(/Not enough points/.test(await dlg()) && /60 points/.test(await dlg()) && await stack() === 'ff>handoff>s5faredep', 'AC#2 fewer than 100 points: told why, and kept on Accommodations');
  await dlgBtn('Switch to cash');
  ok(await ev(() => D().booking.pay === 'cash') && await stack() === 'ff>handoff>s5faredep' && !/pts/.test(await foot()), 'AC#2 Switch to cash: the same fare in dollars, points off');
  await p.locator(L + '#s6-points').check({ force: true }); await w(300);
  await low(); await p.locator(L + '[data-a="cart-add"]').click(); await w(500); await dlgBtn('Buy points');
  ok(/Leave this booking\?/.test(await dlg()), 'AC#2 Buy points first says the booking won’t be kept');
  await dlgBtn('Leave and buy points');
  ok(!(await ev(() => !!nav().sheet)), 'AC#2 leaving to buy points ends the booking');
  await open('guest'); await find(); await cls('t1', 'Coach');
  ok(await p.locator(L + '#s6-points').count() === 0, 'AC#1 signed out: no points switch on Accommodations');

  // ---- NMA-691 with the design recommendation (24 Dec 2026): points are viewable without signing in; the prompt comes when a class is chosen ----
  const pickCls = () => p.locator(L + '[data-trip="t4"] .s5-class').first().click();
  await open('guest'); await p.locator(D_ + '#ff-points').click({ force: true }); await w(400);
  ok(!(await dlg()) && await ev(() => D().booking.pay === 'points') && await ev(() => { const s = document.querySelector('#device #ff-points-h'); return !!s && /^Sign in after you choose a fare to use points\.$/.test(s.innerText) && !!s.querySelector('[data-a="sign-in"]'); }), 'a guest turning on points on Fare Finder is not asked to sign in; the hint has a Sign in link');
  await find();
  ok(/pts/.test(await txt()) && await ev(() => D().booking.pay === 'points' && !D().signedIn), 'NMA-761 AC#5: a guest sees results in points without signing in');
  await ev(() => { D().booking.pay = 'cash'; render(); }); await w(200); await p.locator(L + '#s5-points').click({ force: true }); await w(400);
  ok(!(await dlg()) && await ev(() => D().booking.pay === 'points'), 'a guest turning on points on the results is not asked to sign in');
  await pickCls(); await w(400);
  ok(/Sign in to book with points/.test(await dlg()) && await stack() === 'ff>handoff', 'choosing a class in points asks a guest to sign in');
  await dlgBtn('Not now');
  ok(await ev(() => D().booking.pay === 'cash') && await stack() === 'ff>handoff', 'Not now: stays on the results, points off, prices in dollars');
  await p.locator(L + '#s5-points').click({ force: true }); await w(300); await pickCls(); await w(400); await dlgBtn('Sign in');
  ok(await ev(() => nav().cover && nav().cover.trigger === 'sign-in'), 'Sign in opens the sign-in flow');
  await ev(() => endVerify(false)); await w(300);
  ok(await ev(() => D().booking.pay === 'cash' && !D().signedIn) && await stack() === 'ff>handoff', 'abandoning sign-in: back on the results, points off');
  await p.locator(L + '#s5-points').click({ force: true }); await w(300); await pickCls(); await w(400); await dlgBtn('Sign in'); await ev(() => endVerify(true)); await w(1500);
  { const st = await stack(), pay = await ev(() => D().booking.pay + '/' + D().signedIn); ok(pay === 'points/true' && /^ff>handoff>s5fare/.test(st), `signed in: Accommodations opens for the chosen class, in points (${st}, ${pay})`); }
  await open('guest'); await ev(() => { D().booking.pay = 'points'; }); await find(); await ev(() => { V().net = 'offline'; render(); }); await w(300); await pickCls(); await w(400);
  ok(!(await dlg()) && /offline/i.test(await toastTxt()), 'offline: choosing a class shows the no-connection message, not the prompt');
  await ev(() => { V().net = 'online'; render(); });
  // NMA-691 as written stays behind the prototype control
  await open('guest'); await ev(() => { TB.s6ff = 'prompt'; render(); }); await w(200); await p.locator(D_ + '#ff-points').click({ force: true }); await w(400);
  ok(/Sign in to use points/.test(await dlg()), 'NMA-691 as written (control): Fare Finder asks when points are turned on');
  await dlgBtn('Not now');
  ok(await ev(() => D().booking.pay === 'cash') && await stack() === 'ff', 'as written, Not now: stays on Fare Finder, points off');
  await find(); await p.locator(L + '#s5-points').click({ force: true }); await w(400);
  ok(/Sign in to use points/.test(await dlg()) && await ev(() => D().booking.pay === 'cash'), 'NMA-691 as written (control): the results ask when points are turned on');
  await dlgBtn('Not now'); await ev(() => { delete TB.s6ff; render(); });

  // ---- NMA-1815: Back and Revise search, offline ----
  await open(); await find(); await cls('t1', 'Coach');
  await ev(() => { V().net = 'offline'; render(); }); await w(300);
  await p.locator(L + '[data-a="s6-cls"][data-v="Business"]').click(); await w(300);
  ok((await pressed()).find(x => x[0] === 'Business')[1] === 'true', 'offline: classes and fares can still be changed');
  await low(); await p.locator(L + '[data-a="cart-add"]').click(); await w(400);
  ok(await stack() === 'ff>handoff>s5faredep' && /offline/i.test(await toastTxt()), 'offline: Continue shows a no-connection message and stays');
  await p.locator(L + '.s6-trip [data-a="s5-trip-open"]').click(); await w(400);
  ok(await stack() === 'ff>handoff>s5faredep' && /offline/i.test(await toastTxt()), 'NMA-1712 offline: Trip details need a connection');
  await p.locator(L + '.ads-navbar [data-a="back"]').first().click(); await w(400); await p.locator(L + '.ads-navbar__pill[data-a="s5-edit"]').click(); await w(400);
  ok(await stack() === 'ff' && await ev(() => D().booking.from === 'NYP' && D().booking.to === 'WAS'), 'AC#1 Revise search (offline too): Back, then the results header, to Fare Finder with the search kept');
  await ev(() => { V().net = 'online'; render(); }); await open(); await find(); await cls('t1', 'Coach');
  await p.locator(L + '.ads-navbar .s5-nbtn--close').click(); await w(500);
  ok(await ev(() => !sheet() && !nav().dialog && nav().tab === 'book' && D().booking.from === 'NYP'), 'X closes the booking, with no question, and the search is kept');
  await ev(() => { V().net = 'online'; render(); });
  await open(); await find(); await cls('t1', 'Coach');
  await p.locator(L + '.ads-navbar [data-a="back"]').first().click(); await w(400);
  ok(await stack() === 'ff>handoff', 'AC#2 one-way: Back returns to the results');

  // ---- NMA-1836 round trip ----
  await open('returning', "b.trip = 'rt'; b.ret = '2026-11-08'"); await find(); await cls('t1', 'Coach');
  ok(await stack() === 'ff>handoff>s5faredep' && /Departure/.test(await foot()), 'round trip: Accommodations for the departure');
  await low(); await p.locator(L + '[data-a="cart-add"]').click(); await w(800);
  ok(await stack() === 'ff>handoff>s5faredep>handoffret', 'Continue goes on to the return results (NMA-1109)');
  await cls('t2', 'Business');
  ok(await stack() === 'ff>handoff>s5faredep>handoffret>s5fareret' && (await pressed()).find(x => x[0] === 'Business')[1] === 'true' && /Trip total/.test(await foot()), 'the return gets the same Accommodations, with the trip total in the mini cart');
  await p.locator(L + '.ads-navbar [data-a="back"]').first().click(); await w(400);
  ok(await stack() === 'ff>handoff>s5faredep>handoffret', 'NMA-1815 AC#2 Back from the return Accommodations goes to the return results');

  // ---- Dark mode and iPad ----
  await open('returning', '', 'dark'); await find(); await cls('t11', 'Rooms'); await axe('bundles and level (dark)');
  await open('returning', "TB.dev = 'ipad'"); await find(); await cls('t7', 'Rooms');
  ok(await ev(() => { const pn = document.querySelector('#device .pane:last-child .pane__body') || document.querySelector('#device .pane:last-child'); return pn.scrollWidth <= pn.clientWidth + 1; }), 'iPad: no horizontal overflow');
  await axe('iPad rooms');

  ok(!errs.length, `no page errors (${errs.join(' | ')})`);
  const pass = res.filter(r => r[0]).length; console.log(`${pass}/${res.length} passed`);
  await br.close(); process.exit(pass === res.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });

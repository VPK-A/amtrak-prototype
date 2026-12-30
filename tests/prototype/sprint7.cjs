// Sprint 7 stories (NMA-618, 619, 616, 1051, 1937, 778, 779, 1281, 757, 1092) in the Sprint 4 prototype.
// Run: node tests/prototype/sprint7.cjs   (file://, no server)
const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.resolve(__dirname, '../../prototypes/sprint4/index.html');
(async () => {
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 1400, height: 1500 }, reducedMotion: 'reduce' }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  const low = async () => { await ev(() => { const r = document.querySelectorAll('#device section.pane'), q = r[r.length - 1], h = q && q.querySelector('input[name="s5rtype"]:not(:disabled), input[name="s6bundle"]:not(:disabled)'); if (h && !q.querySelector('input[name="s5rtype"]:checked, input[name="s6bundle"]:checked')) h.click(); const P = [...document.querySelectorAll('#device section.pane')].pop(), i = P && P.querySelector('input[name="s5fare"]'); if (i && !P.querySelector('input[name="s5fare"]:checked')) i.click(); }); await w(150); }; // no fare is preselected (NMA-1772): choose the lowest
  await p.goto(FILE); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const stack = () => ev(() => sheet() ? sheet().stack.map(r => r.s).join('>') : '');
  const txt = () => ev(() => [...document.querySelectorAll('#device section.pane')].pop().innerText.replace(/\s+/g, ' '));
  const dlg = () => ev(() => { const d = document.querySelector('.pdialog'); return d ? d.innerText.replace(/\s+/g, ' ') : ''; });
  const click = sel => ev(s => { const e = [...document.querySelectorAll('#device section.pane ' + s)].pop(); if (!e) throw new Error('no ' + s); e.scrollIntoView({ block: 'center' }); e.click(); }, sel);
  const has = sel => ev(s => !!document.querySelector('#device section.pane:last-of-type ' + s), sel);
  const open = async (sc, js = '') => { await ev(([sc, js]) => { TB.s5rev = false; s5RevApply(); TB.v = 1; TB.dev = 'iphone'; TB.s5v = 'f1'; TB.theme = 'light'; TB.s7pb = 'ok'; TB.s7sc = 'no'; TB.s7chg = 'ok'; VS[1] = makeVS(sc); goLoc('ff'); const b = D().booking; b.from = 'NYP'; b.to = 'WAS'; b.dep = addDays(TODAY_S, 3); s5().sort = 'dep'; if (js) new Function(js)(); render(); }, [sc, js]); await w(200); };
  const find = async () => { await p.locator('#device [data-a="find-trains"]').click(); await w(3000); };
  const choose = async (trip, cls, fare) => { await click(`[data-trip="${trip}"] [data-a="s5-fare"][data-cls="${cls}"]`); await w(600); if (fare) { await ev(f => { const el = [...document.querySelectorAll('#device section.pane input[type=radio]')].find(x => x.dataset.v === f || x.value === f); if (el) el.click(); }, fare); await w(300); } await low(); await click('[data-a="cart-add"]'); await w(500); };
  const next = async () => { await click('[data-a="s7-next"]'); await w(400); };
  const ASSIST = "const b = D().booking; b.pax.adult = 2; b.assist = { cat: 'disability', dis: ['mobility'], wc: false, needs: ['seat', 'animal'], animal: 'large' }; b.assistDone = true; b.assistOn = true; b.assistFromProfile = false; b.ask = { 'adult-1': true, 'adult-2': true }; b.ta = { 'adult-2': { m: { cat: 'companion', dis: [], wc: null, needs: ['station'] }, done: true } };";

  // ---------- NMA-1092: add-ons on Trip details ----------
  await open('returning'); await find();
  await click('[data-trip="t4"] [data-a="s5-trip-open"]'); await w(2000); await click('#s5d-services'); await w(300);
  let t = await txt();
  ok(/Amenities Wi-Fi/.test(t) && /Add-ons Small pets in carriers/.test(t) && /Carry-on bicycle/.test(t), 'NMA-1092 AC1: Trip details lists amenities and the add-ons offered, each with a line');
  await click('[data-a="back"]'); await w(400);
  await click('[data-trip="t10"] [data-a="s5-trip-open"]'); await w(2000); await click('#s5d-services'); await w(300);
  t = await txt();
  ok(await ev(() => document.querySelectorAll('#device section.pane .s5am-svc').length === 2) && /Service 1/.test(t) && /Service 2/.test(t), 'NMA-1092 AC2: more than one service shows each service’s amenities and add-ons separately');
  ok(await ev(() => { const bus = [...document.querySelectorAll('#device section.pane .s5am-svc')].find(x => /Thruway|Bus/.test(x.innerText)); return bus && !/Add-ons/.test(bus.innerText) && /Checked baggage/.test(bus.innerText); }), 'NMA-1092: a bus lists what it has and no add-ons group');
  await click('[data-a="back"]'); await w(400);

  // ---------- NMA-757 and the flow ----------
  ok(await ev(() => !!S7T.idle), 'NMA-1281 BR#1.1: the inactivity timer starts at Find trains');
  ok(await ev(() => !D().s7hold), 'NMA-757: no hold before a fare is added to the cart');
  await choose('t3', 'Coach');
  ok(await stack() === 'ff>handoff>s5fare>s7trav' && await ev(() => D().s7hold && D().s7hold.made === 1), 'NMA-757 AC#1: Continue on Accommodations creates the hold and opens Traveler information');
  ok(!/\d+:\d\d|minutes left|timer/i.test(await txt()), 'NMA-757 AC#12: no hold timer is shown');
  ok(/No assistance requested/.test(await txt()) && !(await has('.assist-mobrow')), 'NMA-618 BR#1.4: a traveler with no assistance is asked nothing');
  await next(); ok(await stack() === 'ff>handoff>s5fare>s7trav>s7addons', 'Traveler information continues to Add-ons');

  // ---------- NMA-1937: policies ----------
  t = await txt();
  ok(['Seat selection', 'Baggage', 'Pets', 'Golf bags'].every(x => t.includes(x)) && await ev(() => document.querySelectorAll('#device section.pane [data-topic^="s7-pol-"]').length === 4) && !/Auto Train/.test(t), 'NMA-1937 AC4: each standalone add-on has a Policy link; no Auto Train policies off the Auto Train route');
  await click('[data-topic="s7-pol-seat"]'); await w(400);
  ok(await ev(() => { const s = document.querySelector('.psheet--info, .pinfo, [class*="info"]'); return /Seat selection policy/.test(document.body.innerText) && /Seat selection rules/.test(document.body.innerText) && /Content pending/.test(document.body.innerHTML); }), 'NMA-1937: the policy opens in the information sheet, in sections, with placeholder content only');
  await ev(() => { nav().info = null; V().net = 'offline'; render(); }); await w(200);
  await click('[data-topic="s7-pol-bag"]'); await w(300);
  ok(await ev(() => !!nav().info), 'NMA-1937: policies open offline');
  await ev(() => { nav().info = null; render(); }); await next();
  ok(await stack() === 'ff>handoff>s5fare>s7trav>s7addons' && /offline/i.test(await ev(() => document.querySelector('#device').innerText)), 'offline: Continue is refused with a message');
  await ev(() => { V().net = 'online'; render(); }); await next();
  ok(await stack() === 'ff>handoff>s5fare>s7trav>s7addons>s5sum', 'NMA-779 AC#8: Coach has no seat step; Add-ons goes to the trip summary');
  ok(/doesn’t have assigned seats/.test(await txt()), 'NMA-779 AC#1: a train without assigned seats shows no seat');
  await open('returning', "const b = D().booking; b.from = 'LOR'; b.to = 'SFA';"); await ev(() => { sheet().stack.push(R('s7addons')); render(); }); await w(300);
  t = await txt();
  ok(/Auto Train/.test(t) && /Vehicle and check-in/.test(t) && /Priority offloading/.test(t) && /Baggage and packing for Auto Train/.test(t), 'NMA-1937 AC1 to AC3: Auto Train shows vehicle, priority offloading and baggage policies');
  await click('[data-topic="s7-pol-vehicle"]'); await w(300);
  ok(await ev(() => ['Standard vehicles', 'Oversized vehicles', 'Motorcycles', 'Special and prohibited vehicles', 'Tips and other guidelines'].every(x => document.body.innerText.includes(x))), 'NMA-1937 AC1: vehicle policy covers each vehicle type, special and prohibited vehicles, and tips');
  await ev(() => { nav().info = null; render(); });

  // ---------- NMA-618 / 619 / 616 / 1051: assistance on Traveler information ----------
  await open('returning', ASSIST); await find(); await choose('t3', 'Business', 'Flex+');
  t = await txt();
  ok(/Traveler 1 · Adult Assistance I have a disability/.test(t) && /Traveler 2 · Adult Assistance I am a personal companion/.test(t), 'NMA-619 AC#1, AC#4: each traveler has their own summary of the Fare Finder answers');
  ok(await has('#s7q-adult-1-mob') && await has('#s7q-adult-1-sa') && !(await has('#s7q-adult-2-mob')) && !(await has('#s7q-adult-2-sa')), 'NMA-618 BR#1.1, BR#3.1, BR#4.2: only the questions that apply; a companion with station assistance alone gets none');
  ok(await ev(() => ['wheelchair-space', 'accessible-seats', 'service-animals', 'accessible-travel'].every(k => document.querySelector(`#device section.pane [data-topic="${k}"]`))), 'NMA-616: accessibility information links sit with the questions');
  ok(await has('[data-a="s7-ff"]') && !(await has('[data-a="assist-edit"]')), 'NMA-618 BR#6.1: Fare Finder answers can’t be edited here');
  await next();
  ok(await stack() === 'ff>handoff>s5fare>s7trav' && /2 answers are missing/.test(await txt()) && await ev(() => document.querySelectorAll('#device section.pane .assist-mobrow.is-error').length === 2), 'NMA-618: Continue is blocked until the required questions are answered');
  await click('#s7q-adult-1-mob .assist-mobrow__btn'); await w(400);
  ok(await stack() === 'ff>handoff>s5fare>s7trav>assist-mob' && /Mobility needs Traveler 1/.test(await txt()), 'NMA-618 BR#2.2: the mobility questions are the Profile questions (NMA-29), for the named traveler');
  await click('input[value="aid"]'); await w(200); await click('[data-a="mob-next"]'); await w(500);
  await click('#s7q-adult-1-sa .assist-mobrow__btn'); await w(400);
  ok(/Large service animal/.test(await txt()) && await has('#mobq-satask'), 'NMA-618 BR#2.2: a large service animal asks the skill or task (NMA-628)');
  await p.locator('#device section.pane #mobq-satask').last().fill('Guiding'); await click('[data-a="mob-next"]'); await w(500);
  t = await txt();
  ok(/Mobility: Mobility aid/.test(t) && /Large service animal trained to: Guiding/.test(t), 'NMA-619 AC#2: the summary updates with the new answers');
  ok(await ev(() => D().s7hold.updates >= 2), 'NMA-757 AC#8: changing assistance answers updates the hold');
  ok(await has('[data-a="s7-save-profile"]') && await ev(() => document.querySelectorAll('#device section.pane [data-a="s7-save-profile"]').length === 1), 'NMA-1051 AC#5: Save to profile is offered to the account holder only, not the companion');
  await click('[data-a="s7-save-profile"]'); await w(1300);
  ok(await ev(() => D().assist.mob === 'aid' && D().assist.saTask === 'Guiding' && D().assist.needs.includes('seat')) && await stack() === 'ff>handoff>s5fare>s7trav' && /match your profile/.test(await txt()), 'NMA-1051 AC#3: Save to profile saves the Fare Finder and Traveler information answers without leaving the booking');
  await click('[data-a="s7-ff"]'); await w(300);
  ok(/Change this in Fare Finder\?/.test(await dlg()) && /search again/.test(await dlg()), 'NMA-618 BR#6.2, BR#6.3: changing those answers goes to Fare Finder for a new search');
  await p.locator('.pdialog button', { hasText: 'Stay here' }).click(); await w(300);

  // ---------- NMA-779 / NMA-778: seats ----------
  await next(); await next();
  t = await txt();
  ok(await stack() === 'ff>handoff>s5fare>s7trav>s7addons>s7seats' && /Traveler 1 · Adult: Seat 15A/.test(t) && /Traveler 2 · Adult: Seat \d+[ACDF]/.test(t) && !/Car \d/.test(t), 'NMA-779 AC#1, NMA-778 BR#4.4: each traveler’s assigned seat; one car, so no car number');
  await click('[data-a="s7-map"]'); await w(400);
  ok(await ev(() => document.querySelectorAll('#device section.pane [data-a="s7-who"]').length === 2) && /Choosing for Traveler 1 · Adult/.test(await txt()) && !(await has('[data-a="s7-car"]')), 'NMA-778 BR#3.1, BR#3.3, BR#4.4: traveler tabs name who is choosing; no car navigation for one car');
  ok(await ev(() => { const m = document.querySelector('#device section.pane .s7map'); return /Front of train/.test(m.innerText) && /Restroom/.test(m.innerText) && /Exit/.test(m.innerText) && /Table/.test(m.innerText) && !!m.querySelector('.s7seat--wc') && !!m.querySelector('.s7seat__dir'); }), 'NMA-778 BR#1.3: direction of travel, exits, restroom, table seats, backward-facing seats and the wheelchair space are shown');
  ok(await ev(() => { const s = [...document.querySelectorAll('#device section.pane .s7seat')]; return s.some(x => x.classList.contains('is-yours')) && s.some(x => x.classList.contains('is-taken') && x.disabled) && s.some(x => x.classList.contains('is-party')) && s.every(x => x.classList.contains('s7seat--key') || x.getAttribute('aria-label')); }) && await has('.s7key'), 'NMA-778 BR#2.1, BR#2.2: your seat, other travelers’ seats, available and unavailable are distinguished, with a key and a name on every seat');
  ok(await ev(() => [...document.querySelectorAll('#device section.pane .s7seat.is-acc:not(.is-yours):not(.is-taken)')].every(x => !x.disabled)), 'NMA-779 AC#7: a traveler who needs an accessible seat can choose among accessible seats');
  await click('[data-a="s7-who"][aria-selected="false"]'); await w(300);
  ok(await ev(() => [...document.querySelectorAll('#device section.pane .s7seat.is-acc')].every(x => x.disabled || x.classList.contains('is-yours'))), 'NMA-779 AC#7: accessible seats are not offered to a traveler without that need');
  const free = await ev(() => [...document.querySelectorAll('#device section.pane .s7map .s7seat:not([disabled]):not(.is-yours):not(.s7seat--wc)')][2].dataset.seat);
  await click(`[data-a="s7-pick"][data-seat="${free}"]`); await w(300);
  ok(await ev(() => document.querySelectorAll('#device section.pane .s7map .s7seat.is-picked').length === 1 && document.querySelectorAll('#device section.pane .s7map .s7seat.is-yours').length === 1 && !document.querySelector('#device section.pane [data-a="s7-seat-save"]').disabled) && /Was /.test(await txt()), 'NMA-778 BR#2.3: the new choice is distinguished from the original assignment');
  await ev(() => { TB.s7chg = 'fail'; }); await click('[data-a="s7-seat-save"]'); await w(1300);
  ok(await ev(() => D().s7seats['dep-0']['adult-2'].by === 'auto') && /couldn’t change your seats/.test(await ev(() => document.querySelector('#device').innerText)), 'NMA-779 AC#4: a failed change says so and keeps the last confirmed seats');
  await ev(() => { TB.s7chg = 'ok'; }); await click(`[data-a="s7-pick"][data-seat="${free}"]`); await w(300); await click('[data-a="s7-seat-save"]'); await w(1900);
  ok(await stack() === 'ff>handoff>s5fare>s7trav>s7addons>s7seats' && await ev(f => D().s7seats['dep-0']['adult-2'].seat === f, free) && (await ev(() => document.querySelector('#device').innerText.replace(/\s+/g, ' '))).includes(`Seat ${free} You chose`), 'NMA-779 AC#4: the change is confirmed after the back end answers, and the summary shows it');
  await ev(() => { V().net = 'offline'; render(); }); await click('[data-a="s7-map"]'); await w(400);
  ok(/You’re offline/.test(await txt()) && await ev(() => [...document.querySelectorAll('#device section.pane .s7map .s7seat:not(.is-yours)')].every(x => x.disabled)), 'NMA-778 connectivity: offline the map can be viewed but not changed');
  await ev(() => { V().net = 'online'; render(); });
  // Eligibility
  await open('returning'); await find(); await choose('t3', 'Business', 'Value');
  await next(); await next();
  ok(await stack() === 'ff>handoff>s5fare>s7trav>s7addons>s5sum' && /Seat \d+[ACDF]/.test(await txt()), 'NMA-779 AC#2, AC#8: Value without Seat Choice skips the seat step; the assigned seat is on the trip summary');
  await open('returning', "TB.s7sc = 'yes';"); await ev(() => { TB.s7sc = 'yes'; }); await find(); await choose('t3', 'Business', 'Value'); await next(); await next();
  ok(await stack() === 'ff>handoff>s5fare>s7trav>s7addons>s7seats' && await has('[data-a="s7-map"]'), 'NMA-779 AC#2: Value with Seat Choice can choose seats');
  // Acela: cars in the chosen class
  await open('returning', "D().booking.pax.adult = 2;"); await find(); await choose('t2', 'Business', 'Flex+'); await next(); await next();
  ok(/Car \d, Seat/.test(await txt()), 'NMA-779 AC#1: Acela shows the car and the seat');
  await click('[data-a="s7-map"]'); await w(400);
  t = await txt();
  ok(/Business is Cars 2 to 9/.test(t) && await ev(() => { const n = document.querySelector('#device section.pane .s5-cx__n').innerText; return /\/8/.test(n); }) && await ev(() => s7Cfg({ svc: 'train', cls: 'Business', name: 'Acela', id: 'x', num: '1' }).cars.join() === '2,3,4,5,6,7,8,9' && s7Cfg({ svc: 'train', cls: 'First', name: 'Acela', id: 'x', num: '1' }).cars.join() === '1'), 'NMA-778 BR#4.3: Acela Business moves among Cars 2 to 9 only');
  const car0 = await ev(() => document.querySelector('#device section.pane .s7map__carname b').innerText);
  await click('[data-a="s7-car"]:not([disabled])'); await w(300);
  ok(await ev(c => document.querySelector('#device section.pane .s7map__carname b').innerText !== c, car0), 'NMA-778 BR#4.2: the customer can move between cars');
  await ev(() => { const r = sheet().stack[sheet().stack.length - 1]; r.u.car = 9; render(); }); await w(200);
  ok(/Car 9 · Quiet Car/.test(await txt()), 'NMA-778 BR#1.3: the Quiet Car is identified');
  ok(await ev(() => { const cfg = { cars: [2, 3], rows: 16, left: ['A', 'B'], right: ['C', 'D'], seed: 0 }; const all = [0, 1, 2, 3, 4, 5].map(sd => s7Car({ ...cfg, seed: sd }, 2)); const fwd = all.find(c => c.aFront), rev = all.find(c => !c.aFront); return fwd && rev && fwd.rows[0].n === 1 && fwd.rows[0].left[0].L === 'A' && rev.rows[0].n === 16 && rev.rows[0].left[0].L === 'D'; }), 'NMA-778 BR#1.3: a car coupled the other way is drawn reversed, with its seat numbers and letters unchanged');

  // ---------- NMA-1281: inactivity ----------
  await ev(() => s7Warn()); await w(300);
  ok(/about to expire/.test(await dlg()) && /Continue booking/.test(await dlg()) && !/Close/.test(await ev(() => document.querySelector('.pdialog').innerHTML.match(/aria-label="Close"/) ? 'Close' : '')), 'NMA-1281 AC#2: the warning says the session is about to expire and offers Continue booking');
  await p.keyboard.press('Escape'); await w(200);
  ok(await ev(() => !!nav().dialog), 'NMA-1281: the warning can’t be dismissed without an answer');
  const st0 = await stack(); await p.locator('.pdialog [data-dlg="0"]').click(); await w(300);
  ok(await ev(() => !nav().dialog && !!S7T.idle && S7T.extends === 1) && await stack() === st0, 'NMA-1281 AC#3: Continue booking restarts the timer and keeps the customer where they were');
  ok(await ev(() => { const el = document.querySelector('#device'); el.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true })); return new Promise(r => setTimeout(() => r(!!S7T.idle), 50)); }), 'NMA-1281 BR#1.3: interaction restarts the inactivity timer');
  await ev(() => { s7Warn(); }); await w(200); await ev(() => s7Expire()); await w(300);
  ok(/Your booking session has expired/.test(await dlg()) && /Start a new search/.test(await dlg()), 'NMA-1281 AC#4: with no answer the session ends and a new search is offered');
  await p.locator('.pdialog [data-dlg="0"]').click(); await w(400);
  ok(await stack() === 'ff' && await ev(() => D().booking.from === 'NYP' && D().booking.to === 'WAS' && !Object.keys(D().s5sel).length && !D().s7hold && !S7T.idle), 'NMA-1281 BR#4.4 to BR#4.6, NMA-757 AC#10: back to Fare Finder with the search kept; selections and the hold are gone');
  ok(await ev(() => S7_CFG.idleMin === 14 && S7_CFG.graceSec === 60 && S7_CFG.holdMin === 30), 'NMA-1281 BR#1.4, BR#4.1: 14 minutes, 60 seconds and 30 minutes are settings, not fixed in the code paths');

  // ---------- NMA-757: failures ----------
  await open('returning', "TB.s7pb = 'fail';"); await ev(() => { TB.s7pb = 'fail'; }); await find(); await click('[data-trip="t3"] [data-a="s5-fare"][data-cls="Coach"]'); await w(600); await low(); await click('[data-a="cart-add"]'); await w(400);
  ok(await stack() === 'ff>handoff>s5fare' && /couldn’t hold this trip/.test(await dlg()) && await ev(() => !(D().cart || []).length), 'NMA-757 AC#14: when the hold can’t be created the customer can’t go on');
  await p.locator('.pdialog [data-dlg="0"]').click(); await w(200);
  await ev(() => { TB.s7pb = 'expired'; }); await low(); await click('[data-a="cart-add"]'); await w(400); await next();
  ok(/no longer held/.test(await dlg()), 'NMA-757 AC#11: a hold that runs out is reported at the next step');
  await p.locator('.pdialog [data-dlg="0"]').click(); await w(400);
  ok(await stack() === 'ff', 'NMA-757 AC#11: and the search starts again');
  await ev(() => { TB.s7pb = 'ok'; });
  await open('returning'); await find(); await choose('t3', 'Coach'); await click('[data-a="back"]'); await w(400);
  await p.locator('#device .pane:last-child .ads-navbar [data-a="back"]').first().click(); await w(500); await p.locator('#device .pane:last-child .ads-navbar__pill[data-a="s5-edit"]').click(); await w(500);
  ok(/Leave and empty your cart/.test(await dlg()), 'a fare is in the cart: Revise search asks first'); await p.locator('.pdialog .ads-btn--destructive').click(); await w(500);
  ok(await stack() === 'ff', 'NMA-757 AC#7: Revise search leaves the booking (the hold is released by the back end)');

  // ---------- NMA-1051: guests, and the reset ----------
  await open('guest', ASSIST); await find(); await choose('t3', 'Coach');
  ok(!(await has('[data-a="s7-save-profile"]')) && await has('[data-topic="accessible-travel"]'), 'NMA-1051 BR#5.3, NMA-616: a guest gets no Save to profile and still sees the information links');
  ok(await ev(() => { const b = D().booking; D().signedIn = true; b.assistFromProfile = true; b.assist.mob = 'aid'; const ri = sheet().stack.length; sheet().stack.push(R('assist', { t: 'adult-1' })); render(); const r = sheet().stack[ri]; r.u.d.needs = r.u.d.needs.filter(n => n !== 'animal'); r.u.replaceOk = true; A['assist-confirm']({ dataset: {} }, ri); return D().booking.assist.mob == null && !D().booking.assistFromProfile; }), 'NMA-1051 AC#2: changing profile answers in Fare Finder resets the follow-up answers for this booking');

  // ---------- Sprint 5 review mode ----------
  await ev(() => { TB.s5rev = true; s5RevApply(); TB.v = 1; VS[1] = makeVS('returning'); goLoc('ff'); const b = D().booking; b.from = 'NYP'; b.to = 'WAS'; b.dep = addDays(TODAY_S, 3); s5().sort = 'dep'; render(); }); await w(200); await find();
  await click('[data-trip="t4"] [data-a="s5-trip-open"]'); await w(2000); await click('#s5d-services'); await w(300);
  ok(!/Add-ons/.test(await txt()) && await ev(() => !S7T.idle) && await ev(() => document.getElementById('tbS7pb').closest('.ctl__group').hidden && document.getElementById('tbS7idle').closest('.ctl__group').hidden), 'Sprint 5 review: Trip details has no add-ons, and the Sprint 7 timer and controls are off');
  await ev(() => { TB.s5rev = false; s5RevApply(); });
  ok(errs.length === 0, `no page errors ${errs.slice(0, 2).join(' | ')}`);
  console.log(`${pass}/${pass + fail} passed`); await br.close(); process.exit(fail ? 1 : 0);
})();

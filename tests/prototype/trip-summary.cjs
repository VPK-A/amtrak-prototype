// NMA-774 View trip summary, checked against the story in the Sprint 4 prototype.
// Run: node trip-summary.cjs   (file://, no server). PAGE=/path/to/index.html checks another build.
const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + (process.env.PAGE ? path.resolve(process.env.PAGE) : path.resolve(__dirname, '../../prototypes/sprint4/index.html'));
(async () => {
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 1400, height: 1500 }, reducedMotion: 'reduce' }), p = await ctx.newPage();
  p.setDefaultTimeout(6000);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  let pass = 0, fail = 0;
  const ok = (c, m, d) => { if (c) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m + (d ? `\n       ${d}` : '')); } };
  const same = (got, want, m) => { const g = JSON.stringify(got), x = JSON.stringify(want); ok(g === x, m, `saw ${g}\n       expected ${x}`); };
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  await p.goto(FILE); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));

  // ---------- Helpers ----------
  const pane = () => p.locator('#device section.pane').last();
  const tap = async sel => { await pane().locator(sel).first().click(); await w(120); };          // a real pointer tap
  const back = async s => { await tap('[data-a="back"]'); await until(s); await w(450); };                                        // the leaving screen stays in the page while it slides away
  const top = () => ev(() => sheet() ? sheet().stack[sheet().stack.length - 1].s : '');
  const stack = () => ev(() => sheet() ? sheet().stack.map(r => r.s).join('>') : '');
  const until = s => p.waitForFunction(x => sheet() && sheet().stack[sheet().stack.length - 1].s === x, s).then(() => w(150));
  const txt = () => ev(() => [...document.querySelectorAll('#device section.pane')].pop().innerText.replace(/\s+/g, ' '));
  const toastTxt = () => ev(() => { const t = document.querySelector('#device .ads-toast'); return t ? t.innerText.replace(/\s+/g, ' ').trim() : ''; });
  const has = async sel => await pane().locator(sel).count() > 0;
  const net = n => ev(x => { V().net = x; V().toast = null; render(); }, n);
  const search = async (sc, o = {}) => { await ev(([sc, o]) => { TB.s5rev = !!o.rev; s5RevApply(); TB.v = 1; TB.dev = 'iphone'; TB.s5v = 'f1'; TB.theme = 'light'; TB.s7pb = 'ok'; TB.s7sc = 'no'; TB.s7chg = 'ok'; VS[1] = makeVS(sc); goLoc('ff');
    const b = D().booking; b.trip = o.rt ? 'rt' : 'ow'; b.from = o.from || 'NYP'; b.to = o.to || 'WAS'; b.dep = addDays(TODAY_S, 5); b.ret = o.rt ? addDays(TODAY_S, 9) : null; if (o.adults) b.pax.adult = o.adults; if (o.pay) b.pay = o.pay; s5().sort = 'dep'; render(); }, [sc, o]); await w(120); };
  // Straight to a step with a trip already chosen
  const at = async (sc, sel, step, o = {}) => { await search(sc, o); await ev(([sel, step, open]) => { D().s5sel = sel; s5().sumOpen = open; sheet().stack.push(R('handoff')); sheet().stack.push(R(step)); render(); }, [sel, step, o.open !== false]); await w(150); };
  const pick = (trip, cls, fare, x = {}) => Object.assign({ trip, cls, fare, combo: null, rtype: null }, x);
  // Choose a trip on the results and a fare on Accommodations by taps; returns what Accommodations said before Continue
  const choose = async (trip, cls, fare, room) => {
    await tap(`[data-trip="${trip}"] [data-a="s5-fare"][data-cls="${cls}"]`); await until('s5fare');
    const radio = async sel => { const r = pane().locator(sel).first(); await r.evaluate(e => { const l = document.querySelector(`label[for="${e.id}"]`) || e.closest('label') || e; l.scrollIntoView({ block: 'center' }); }); const id = await r.getAttribute('id'), l = pane().locator(`label[for="${id}"]`); if (await l.count()) await l.first().click(); else await r.click({ force: true }); await w(150); };
    if (room) await radio(room);
    else if (await has('input[name="s6bundle"]') && !(await has('input[name="s6bundle"]:checked'))) await radio('input[name="s6bundle"]:not(:disabled)');
    if (fare && await has('input[name="s5fare"]')) await radio(`input[name="s5fare"][data-v="${fare}"], input[name="s5fare"][value="${fare}"]`);
    const said = await ev(() => { const q = [...document.querySelectorAll('#device section.pane')].pop(), a = q.querySelector('.s5-ffoot__amt'), f = q.querySelector('input[name="s5fare"]:checked'), c = f && (f.closest('.s7fare, .s7f, .s5-fopt') || f.closest('label')); const cl = a && a.cloneNode(true); if (cl) cl.querySelectorAll('s, .ads-sr-only').forEach(x => x.remove()); return { amt: cl ? cl.textContent.trim() : '', card: c ? (c.parentElement.innerText + ' ' + c.innerText).replace(/\s+/g, ' ') : '' }; });
    await tap('[data-a="cart-add"]'); return said;
  };
  // quick: the results skeleton is cut short on searches after the first, where its timing isn't what is checked
  const quick = on => ev(on => { if (on) { const o = window._real = window.setTimeout; window.setTimeout = (f, ms, ...a) => o(f, ms >= 1000 && ms <= 3000 ? 60 : ms, ...a); } else window.setTimeout = window._real; }, on);
  const find = async fast => { if (fast) await quick(true); await p.locator('#device [data-a="find-trains"]').click(); await until('handoff'); await pane().locator('[data-trip]').first().waitFor(); if (fast) await quick(false); await w(150); };

  // What the summary shows, read from the page
  const read = () => ev(() => { const T = e => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('.ads-sr-only').forEach(x => x.remove()); c.querySelectorAll('br').forEach(x => x.replaceWith(' ')); return c.textContent.replace(/\s+/g, ' ').trim(); };
    const q = [...document.querySelectorAll('#device section.pane')].pop();
    return [...q.querySelectorAll('.s7sum__leg')].map(l => { const col = k => { const c = l.querySelector(`.s5k__col--${k}`); return [T(c.querySelector('.s5k__date')), T(c.querySelector('.s5k__time')), T(c.querySelector('.s5k__stn'))]; }, S = [...l.querySelectorAll('.s7st')], f = S.pop(), one = !S.length, B = '[aria-label="Baggage allowance"] li', facts = [...f.querySelectorAll('li')].filter(x => !x.matches(B)).map(T); // a single train has one card
      return { leg: l.getAttribute('aria-label'), head: T(l.querySelector('.s7sum__h')), dep: col('a'), arr: col('z'), dur: T(l.querySelector('.s5k__dur')), type: T(l.querySelector('.s5k__type')), plus: T(l.querySelector('.s5k__plus')), link: l.querySelectorAll('[data-a="s7-sum-trip"]').length,
        order: [...l.children].filter(x => x !== f && x.matches('.s7st, .s5tr__lay')).map(x => x.matches('.s7st') ? 'S' : 'L').join(''),
        svcs: one ? [{ title: T(l.querySelector('.s5k__head')), route: facts.find(x => /^Operated by/.test(x)) || '', n: '', rows: facts }] : S.map(s => ({ title: T(s.querySelector('.ads-summary__title')), route: T(s.querySelector('.s5-fsum__route')), n: T(s.querySelector('.s5am-svc__n')), rows: [...s.querySelectorAll('li')].map(T) })),
        lays: [...l.querySelectorAll('.s5tr__lay')].map(x => { const c = x.cloneNode(true); c.querySelectorAll('.ads-sr-only').forEach(e => e.remove()); c.querySelectorAll('span, b').forEach(e => e.append(' ')); return T(c); }), fare: { title: T(f.querySelector('.ads-summary__title')), sub: T(f.querySelector('.s5-fsum__route')), amt: T(f.querySelector('.s7sum__amt')), bags: [...f.querySelectorAll(B)].map(T) } }; }); });
  // What the booking holds: the trip, its services and the party
  const data = leg => ev(leg => { const b = D().booking, s = D().s5sel[leg], res = s5Trips(b, leg), t = res.list.find(x => x.id === s.trip), st = x => ({ name: x.name, city: x.city, st: x.st, code: x.code });
    return { date: res.date, from: st(ST[res.from]), to: st(ST[res.to]), dep: t.dep + t.delay, arr: t.arr + t.delay, dur: t.dur, segs: t.segs, num: t.num, name: t.name, op: t.op || '', self: !!t.self, walk: t.walk, sel: s, n: travelerCount(b), list: (t.segs > 1 ? s5Segs(t, res) : [{ num: t.num, name: t.name, from: ST[res.from], to: ST[res.to], dep: t.dep + t.delay, arr: t.arr + t.delay, layover: 0 }]).map(q => ({ num: q.num, name: q.name, dep: q.dep, arr: q.arr, layover: q.layover, from: st(q.from), to: st(q.to) })) }; }, leg);
  // Written here on purpose, not taken from the prototype
  const time = m => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`; };
  const day = (d, m) => { const [y, mo, da] = d.split('-').map(Number), x = new Date(Date.UTC(y, mo - 1, da + Math.floor(m / 1440))); return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x.getUTCDay()]}, ${String(x.getUTCMonth() + 1).padStart(2, '0')}/${String(x.getUTCDate()).padStart(2, '0')}`; };
  const dur = m => [Math.floor(m / 60) ? `${Math.floor(m / 60)}hr` : '', m % 60 ? `${m % 60}min` : ''].filter(Boolean).join(' ');
  const isBus = q => /bus/i.test(q.name), viaRail = (d, q) => /VIA Rail/.test(d.op) && [q.from.code, q.to.code].includes('TWO');
  const BAGS = { std: ['1 free personal item', '1 free carry-on bag, $20/additional bag'], plus: ['1 free personal item', '2 free carry-on bags', '2 free checked bags, $20/additional bag'] };
  // AC1 for one direction: every fact on the trip card and the fare card
  const trip = (g, d, m) => same([g.dep, g.arr, g.dur], [[day(d.date, d.dep), time(d.dep), d.from.name], [day(d.date, d.arr), time(d.arr), d.to.name], dur(d.dur)], `NMA-774 AC1: ${m}: stations, dates, times and total duration match the trip chosen`);
  const services = (g, d, qty, m, tag = 'AC4') => {
    const multi = d.list.length > 1;
    if (!multi) ok(g.svcs.length === 1 && g.svcs[0].title.includes(`${d.list[0].num} ${d.list[0].name}`), `NMA-774 ${tag}: ${m}: 1 service, named on the trip card`, JSON.stringify(g.svcs));
    else same(g.svcs.map(s => [s.title, s.n, s.route.startsWith(`${d.list[g.svcs.indexOf(s)].from.city} → ${d.list[g.svcs.indexOf(s)].to.city}`)]), d.list.map((q, i) => [`${q.num} ${q.name}`, `Service ${i + 1}`, true]), `NMA-774 ${tag}: ${m}: ${d.list.length} services, each with its number, name and cities`);
    if (multi) same(g.svcs.map(s => s.rows.slice(0, 2)), d.list.map(q => [`Departs ${day(d.date, q.dep)}, ${time(q.dep)} ${q.from.name}, ${q.from.city}, ${q.from.st} (${q.from.code})`, `Arrives ${day(d.date, q.arr)}, ${time(q.arr)} ${q.to.name}, ${q.to.city}, ${q.to.st} (${q.to.code})`]), `NMA-774 ${tag}: ${m}: each service has its own stations, dates and times`);
    ok(g.svcs.every(s => s.rows.some(r => r === qty)), `NMA-774 AC1: ${m}: class of service on each service (${qty})`, JSON.stringify(g.svcs.map(s => s.rows)));
    if (multi) ok(g.plus === `+ ${d.segs - 1} service${d.segs > 2 ? 's' : ''}` && g.type === `${d.segs - 1} transfer${d.segs > 2 ? 's' : ''}` && g.svcs.length === d.segs, `NMA-774 AC1: ${m}: the number of segments is shown (${g.plus}, ${g.type})`, `${g.plus} / ${g.type} / ${g.svcs.length}`);
  };
  const operators = (g, d, m) => same(g.svcs.map(s => (s.route.match(/Operated by .*/) || [''])[0]), d.list.map(q => isBus(q) ? 'Operated by a partner bus company' : viaRail(d, q) ? d.op : ''), `NMA-774 AC1: ${m}: another operator is named on the service it runs, and on no other`);

  // ---------- Full path by taps: round trip, member, 2 travelers ----------
  await search('returning', { rt: true, adults: 2 });
  ok(!(await has('.s7sum, .s7sumacc')), 'NMA-774 entry: no summary in Fare Finder');
  await find(); ok(!(await has('.s7sum, .s7sumacc')), 'NMA-774 entry: no summary on the results');
  const dSaid = await choose('t2', 'Business', 'Flex+'); await until('handoff'); await pane().locator('[data-trip="t9"]').first().waitFor();
  ok(!(await has('.s7sum, .s7sumacc')), 'NMA-774 entry: no summary while the return is not chosen');
  const rSaid = await choose('t9', 'Coach', 'Flex'); await until('s7trav');
  ok(await ev(() => { const s = D().s5sel; return s.dep.trip === 't2' && s.dep.cls === 'Business' && s.dep.fare === 'Flex+' && s.ret.trip === 't9' && s.ret.cls === 'Coach' && s.ret.fare === 'Flex'; }), 'NMA-774 entry: trip, class of service and fare type are chosen on both directions', await ev(() => JSON.stringify(D().s5sel)));
  ok(await has('.s7sumacc') && !(await ev(() => document.querySelector('#device section.pane:last-of-type .s7sumacc').open)), 'NMA-774: Traveler information has the summary, closed at first');
  ok(!(await pane().locator('.s7sum').first().isVisible()), 'NMA-774: closed, its content is hidden');
  await tap('.s7sumacc > summary');
  ok(await pane().locator('.s7sum').first().isVisible(), 'NMA-774: a tap opens it');
  let g = await read(), dep = await data('dep'), ret = await data('ret');
  same(g.map(x => [x.leg, x.head]), [['Departure', 'Departure'], ['Return', 'Return']], 'NMA-774 AC3: departure and return are two separate, named summaries');
  trip(g[0], dep, 'round trip, departure'); trip(g[1], ret, 'round trip, return');
  ok(ret.from.code === dep.to.code && ret.to.code === dep.from.code && ret.date > dep.date && g[1].dep[2] === g[0].arr[2] && g[1].dep[0] !== g[0].dep[0], 'NMA-774 AC3: the return runs the other way on its own date');
  services(g[0], dep, '2 Business seats', 'round trip, departure', 'AC3'); services(g[1], ret, '2 Coach seats', 'round trip, return');
  same([g[0].fare.title, g[1].fare.title], ['Flex+ fare', 'Flex fare'], 'NMA-774 AC1, AC3: each direction has its own fare type');
  // Accommodations shows the departure's price, then on the return the total for both directions
  const usd = x => +x.replace(/[^\d.]/g, '');
  same([usd(g[0].fare.amt), usd(g[0].fare.amt) + usd(g[1].fare.amt)], [usd(dSaid.amt), usd(rSaid.amt)], 'NMA-774: the two directions’ prices add up to what Accommodations showed before Continue');
  same([g[0].fare.bags, g[1].fare.bags], [BAGS.plus, BAGS.std], 'NMA-774 AC1: baggage follows the fare type (Flex+ and Flex)');
  ok(BAGS.plus.every(x => dSaid.card.includes(x)) && BAGS.std.every(x => rSaid.card.includes(x)), 'NMA-774 AC1: the baggage lines are the ones on the fare cards', `${dSaid.card} || ${rSaid.card}`);
  // On Seats the step itself lists the seats, so the summary leaves them out there
  const noSeats = x => JSON.stringify(x.map(l => ({ ...l, svcs: l.svcs.map(q => ({ ...q, rows: q.rows.filter(r => !/ · .*: (Car|Seat)|assigned seats|Room numbers/.test(r)) })) })));
  const all = JSON.stringify(g), allSeats = noSeats(g);

  // ---------- Open or closed between steps, and each step ----------
  await tap('[data-a="s7-next"]'); await until('s7addons');
  ok(await has('.s7sumacc[open]') && JSON.stringify(await read()) === all, 'NMA-774: Add-ons has the same summary, still open');
  await tap('.s7sumacc > summary'); ok(!(await has('.s7sumacc[open]')), 'NMA-774: a tap closes it');
  await tap('[data-a="s7-next"]'); await until('s7seats');
  ok(await has('.s7sumacc') && !(await has('.s7sumacc[open]')) && JSON.stringify(await read()) === allSeats, 'NMA-774: Seats has the same summary, still closed');
  await back('s7addons'); ok(await has('.s7sumacc') && !(await has('.s7sumacc[open]')), 'NMA-774: Back to Add-ons keeps it closed');
  await tap('.s7sumacc > summary'); await back('s7trav');
  ok(await has('.s7sumacc[open]'), 'NMA-774: opened on Add-ons, Back to Traveler information keeps it open');
  await tap('[data-a="s7-next"]'); await until('s7addons'); await tap('[data-a="s7-next"]'); await until('s7seats'); await tap('[data-a="s7-next"]'); await until('s5sum');
  ok(await pane().locator('.s7sum').first().isVisible() && !(await has('.s7sumacc')) && JSON.stringify(await read()) === all, 'NMA-774 AC1: the last step, before paying, shows the same summary open, reached by taps from Find trains');

  // ---------- AC2: Trip details from the summary, and Back ----------
  await back('s7seats');
  const before = await stack(); await pane().locator('[data-leg="ret"][data-a="s7-sum-trip"]').scrollIntoViewIfNeeded();
  const y0 = await ev(() => [...document.querySelectorAll('#device section.pane')].pop().querySelector('.pane__scroll').scrollTop);
  await tap('[data-leg="ret"][data-a="s7-sum-trip"]'); await until('s5trip');
  await pane().locator('.s5tr').first().waitFor(); let t = await txt();
  ok(ret.list.every(q => t.includes(`${q.num} ${q.name}`) && t.includes(time(q.dep)) && t.includes(time(q.arr))) && await ev(() => sheet().stack[sheet().stack.length - 1].p.leg === 'ret'), 'NMA-774 AC2: Details on the return opens the return’s Route details, with every service and its times', t.slice(0, 400));
  await tap('#s5d-services'); t = await txt();
  ok(await pane().locator('.s5am-svc').count() === ret.segs && ret.list.every(q => t.includes(`${q.num} ${q.name}`)) && /Wi-Fi/.test(t), 'NMA-774 AC2: Amenities is there too, for each service');
  ok(!(await has('[data-a="s5-fare"]')) && !(await has('[data-a="cart-add"]')), 'NMA-774 AC2: opened from the summary it is to read; no class can be chosen');
  await back('s7seats');
  ok(await stack() === before && await has('.s7sumacc[open]'), 'NMA-774: Back from Trip details returns to the same step with the summary open', await stack());
  ok(await ev(() => { const a = document.activeElement; return a && a.dataset.a === 's7-sum-trip' && a.dataset.leg === 'ret'; }), 'NMA-774: Back returns focus to the return’s Details', await ev(() => document.activeElement.outerHTML.slice(0, 120)));
  const y1 = await ev(() => [...document.querySelectorAll('#device section.pane')].pop().querySelector('.pane__scroll').scrollTop);
  ok(Math.abs(y1 - y0) < 60, 'NMA-774: Back keeps the scroll position', `${y0} then ${y1}`);

  // ---------- Offline ----------
  await net('offline');
  ok(await pane().locator('.s7sum').first().isVisible() && JSON.stringify(await read()) === allSeats, 'NMA-774 offline: the summary is available and unchanged');
  await tap('[data-leg="dep"][data-a="s7-sum-trip"]');
  ok(await top() === 's7seats' && /offline/i.test(await toastTxt()) && !(await has('.s5tr')), 'NMA-774 offline, never opened: a no-connection message and no content', `${await top()} / ${await toastTxt()}`);
  await net('offline'); await tap('[data-leg="ret"][data-a="s7-sum-trip"]'); await until('s5trip'); await w(200); t = await txt();
  ok(await has('.s5tr') && ret.list.every(q => t.includes(time(q.dep)) && t.includes(time(q.arr))) && /might not be up to date/i.test(await ev(() => document.querySelector('#device').innerText)), 'NMA-774 offline, opened before: the last received Route details show, marked as possibly out of date');
  await tap('#s5d-services'); ok(await pane().locator('.s5am-svc').count() === ret.segs, 'NMA-774 offline, opened before: Amenities shows too');
  await back('s7seats'); await net('online');
  await tap('[data-leg="dep"][data-a="s7-sum-trip"]'); await until('s5trip'); await pane().locator('.s5tr').first().waitFor(); t = await txt();
  ok(t.includes('2151 Acela') && t.includes(time(dep.dep)) && t.includes(time(dep.arr)), 'NMA-774 offline: back online, the trip that was refused opens');

  // ---------- Slow connection and server error ----------
  const C9 = pick('t9', 'Coach', 'Flex', { combo: 0 });
  await at('returning', { dep: C9 }, 's7trav'); await net('slow6'); const lay0 = await read(), d9 = await data('dep');
  ok(lay0.length === 1 && lay0[0].svcs.length === 2, 'NMA-774 slow: the summary is available with an insufficient connection');
  const t0 = Date.now(); await tap('[data-a="s7-sum-trip"]'); await until('s5trip');
  ok(await has('.s5tp--loading') && !(await has('.s5tr')), 'NMA-774 slow: a loading state while the call runs');
  await pane().locator('[data-a="retry"]').waitFor({ timeout: 9000 }); const took = Date.now() - t0;
  ok(took > 5500 && took < 8000 && /taking longer than usual/i.test(await txt()) && !(await has('.s5tr')), 'NMA-774 slow: it times out with a message and Try again, without content', `${took} ms`);
  await net('offline'); await tap('[data-a="retry"]'); ok(!(await has('.s5tr')) && /offline/i.test(await toastTxt()), 'NMA-774 slow then offline: Try again says so and shows no content');
  await net('online'); await tap('[data-a="retry"]'); await pane().locator('.s5tr').first().waitFor(); t = await txt();
  ok(d9.list.every(q => t.includes(time(q.dep))) && !(await has('[data-a="retry"]')), 'NMA-774 slow: Try again loads the trip once the connection is back');
  await at('returning', { dep: C9 }, 's7addons'); await net('slow');
  await ev(() => { const o = window.setTimeout; window._ms = []; window._st = o; window.setTimeout = (f, ms, ...a) => { window._ms.push(ms); return o(f, ms === 120000 ? 50 : ms, ...a); }; });
  await tap('[data-a="s7-sum-trip"]'); await pane().locator('[data-a="retry"]').waitFor(); const ms = await ev(() => { window.setTimeout = window._st; return window._ms; });
  ok(ms.includes(120000), 'NMA-774 insufficient connection: the call follows the global standard, 120 seconds', ms.join());
  await at('returning', { dep: C9 }, 's5sum'); await net('error'); await tap('[data-a="s7-sum-trip"]'); await pane().locator('[data-a="retry"]').waitFor();
  ok(/couldn’t load trip details/i.test(await txt()) && !(await has('.s5tr')), 'NMA-774 server error: a message and Try again, without content');
  await tap('[data-a="retry"]'); await w(1900); ok(await has('[data-a="retry"]') && !(await has('.s5tr')), 'NMA-774 server error: a second failure says so again');
  await net('online'); await tap('[data-a="retry"]'); await pane().locator('.s5tr').first().waitFor();
  ok((await txt()).includes(time(d9.arr)), 'NMA-774 server error: Try again loads the trip');
  await back('s5sum'); ok(await has('.s7sum'), 'NMA-774: Back from Trip details returns to the last step');
  await at('returning', { dep: C9 }, 's7trav'); await tap('[data-a="s7-sum-trip"]'); await until('s5trip'); await net('offline'); await w(2000);
  ok(!(await has('.s5tr')), 'NMA-774 offline: the connection drops while a trip never received is loading, so no content is rendered', (await txt()).slice(0, 160));

  // ---------- AC5 and AC6 ----------
  trip(lay0[0], d9, 'layover'); services(lay0[0], d9, '1 Coach seat', 'layover');
  same([lay0[0].order, lay0[0].lays], ['SLS', [`Transfer ${d9.list[0].to.city}, ${d9.list[0].to.st} ${dur(d9.list[1].dep - d9.list[0].arr)} layover`]], 'NMA-774 AC5: the layover sits between its two services, with its city and the time between them');
  await at('returning', { dep: pick('t10', 'Coach', 'Value', { combo: 0 }) }, 's7trav', { adults: 2 }); g = await read(); let d = await data('dep');
  trip(g[0], d, 'self-transfer'); services(g[0], d, '2 Coach seats', 'self-transfer'); operators(g[0], d, 'bus and train');
  const L = g[0].lays[0] || '';
  ok(d.self && g[0].order === 'SLS' && /Self-transfer/.test(L) && /Change stations/.test(L) && L.includes(`${d.walk} min walk`) && L.includes(`${d.list[0].to.city}, ${d.list[0].to.st}`) && /arrange your own transportation between stations/.test(L), 'NMA-774 AC6: the self-transfer says to change stations, where, how far the walk is and to arrange transportation', L);
  ok(L.includes(dur(d.list[1].dep - d.list[0].arr)), 'NMA-774 AC6: the time to make the self-transfer is visible, as it is for a layover', L);
  // Not checked: the sample self-transfer uses one station for both services. Real station pairs come from the back end.

  // ---------- Three trains with rooms: guest, by taps ----------
  await search('guest', { adults: 2 }); await find(true); const r3 = await choose('t11', 'Rooms', 'Flex'); await until('s7trav'); await tap('.s7sumacc > summary');
  g = await read(); d = await data('dep'); trip(g[0], d, 'guest, three trains');
  ok(d.sel.cls === 'Rooms' && d.sel.rtype === 'roomette', 'NMA-774: guest, three trains: a Roomette bundle is chosen', JSON.stringify(d.sel));
  services(g[0], d, '1 Roomette for 2 travelers', 'guest, three trains');
  same([g[0].order, g[0].lays], ['SLSLS', [0, 1].map(i => `Transfer ${d.list[i].to.city}, ${d.list[i].to.st} ${dur(d.list[i + 1].dep - d.list[i].arr)} layover`)], 'NMA-774 AC5: three trains have two layovers, each with its own city and time');
  same(g[0].fare.amt, r3.amt, 'NMA-774: guest, three trains: the price is the one Accommodations showed');
  ok(d.arr >= 1440 && g[0].arr[0] !== g[0].dep[0], 'NMA-774 AC1: an overnight trip arrives on the next date');

  // ---------- One way, single train; delayed; seat level ----------
  await at('guest', { dep: pick('t4', 'Coach', 'Value') }, 's7addons'); g = await read(); d = await data('dep');
  trip(g[0], d, 'guest, one way'); services(g[0], d, '1 Coach seat', 'guest, one way', 'AC1'); operators(g[0], d, 'one Amtrak train');
  ok(g.length === 1 && g[0].head === '' && g[0].lays.length === 0 && g[0].fare.title === 'Value fare' && JSON.stringify(g[0].fare.bags) === JSON.stringify(BAGS.std), 'NMA-774 AC1: one way has one summary, no transfer, its fare type and its baggage');
  await at('returning', { dep: pick('t3', 'Business', 'Flex') }, 's7trav'); g = await read(); trip(g[0], await data('dep'), 'delayed train');
  await at('returning', { dep: pick('t1', 'Coach', 'Flex', { lvl: 'upper' }) }, 's7trav', { from: 'CHI', to: 'DEN' }); g = await read(); d = await data('dep');
  trip(g[0], d, 'Chicago to Denver'); ok(g[0].svcs[0].rows.includes('1 Coach seat · Upper level'), 'NMA-774 AC1: the seat level chosen on a Superliner is shown', JSON.stringify(g[0].svcs[0].rows));

  // ---------- Operated by someone else ----------
  for (const [from, to, id, m] of [['WAS', 'TWO', 't1', 'Washington to Toronto'], ['TWO', 'WAS', 't1', 'Toronto to Washington'], ['NYP', 'MTR', 't2', 'New York to Montreal, train and bus']]) {
    await at('returning', { dep: pick(id, 'Coach', 'Flex', { combo: 0 }) }, 's7trav', { from, to }); g = await read(); d = await data('dep'); operators(g[0], d, m);
    if (id === 't2') ok(g[0].svcs.every((s, i) => !isBus(d.list[i]) || !s.rows.some(r => /This train/.test(r))), `NMA-774 AC1: ${m}: the bus is not called a train`, JSON.stringify(g[0].svcs.map(s => s.rows.slice(-1)))); }

  // ---------- Pass Rider, corporate and points, by taps ----------
  await search('passrider'); ok(await ev(() => intentOf(D().booking)) === 'pr', 'NMA-774: the booking is a Pass Rider booking');
  await find(true); const prSaid = await choose('t9', 'Coach'); await until('s7trav'); await tap('.s7sumacc > summary'); g = await read(); d = await data('dep');
  trip(g[0], d, 'Pass Rider'); services(g[0], d, `${d.n} Coach seat${d.n > 1 ? 's' : ''}`, 'Pass Rider');
  ok(g[0].fare.title === 'Pass Rider fare' && g[0].fare.amt === prSaid.amt && g[0].link === 1, 'NMA-774: Pass Riders get the summary, with their fare, its amount from Accommodations and Trip details', JSON.stringify([g[0].fare, prSaid]));
  await search('triplink'); ok(await ev(() => intentOf(D().booking)) === 'corporate', 'NMA-774: the booking is a corporate (TripLink) booking');
  await find(true); const cSaid = await choose('t2', 'Business', 'Flex'); await until('s7trav'); await tap('.s7sumacc > summary'); g = await read(); d = await data('dep');
  trip(g[0], d, 'corporate'); services(g[0], d, '1 Business seat', 'corporate', 'AC1');
  same([g[0].fare.title, g[0].fare.amt], [`${d.sel.fare} fare`, cSaid.amt], 'NMA-774: corporate travelers get the summary, with the fare and price from Accommodations');
  await search('returning', { pay: 'points' }); await find(true); const pSaid = await choose('t9', 'Coach', 'Flex'); await until('s7trav'); await tap('.s7sumacc > summary'); g = await read();
  ok(/^[\d,]+ pts$/.test(g[0].fare.amt) && g[0].fare.amt.replace(/\D/g, '') === pSaid.amt.replace(/\D/g, ''), 'NMA-774: a points booking shows the same points as Accommodations', `${g[0].fare.amt} / ${pSaid.amt}`);

  // ---------- Changes to the booking ----------
  const seatsOf = async () => (await read()).map(l => l.svcs.flatMap(q => q.rows.filter(x => /(Car|Seat) /.test(x))));
  await search('returning', { rt: true }); await ev(() => { D().s5sel = { dep: { trip: 't2', cls: 'Business', fare: 'Flex', combo: null, rtype: null } }; sheet().stack.push(R('handoff', { leg: 'ret', out: 't2' })); render(); }); await w(200);
  const ret2 = async (trip, cls) => { await choose(trip, cls, 'Flex'); await until('s7trav'); if (!(await has('.s7sumacc[open]'))) await tap('.s7sumacc > summary'); return seatsOf(); };
  const a1 = await ret2('t2', 'First'); await ev(() => { D().s7seats['mark'] = 1; }); await back('s5fare'); await back('handoff');
  const a2 = await ret2('t2', 'Business'), cars = await ev(() => { const q = s7Segs(D().booking).find(x => x.leg === 'ret'), c = s7Cfg(q), k = Object.keys(D().s7seats).find(x => x.startsWith('ret')); return { cars: c.cars, car: Object.values(D().s7seats[k])[0].car, dep: !!D().s7seats.mark }; });
  ok(a1[1].length === 1 && a2[1].length === 1 && a1[1][0] !== a2[1][0] && cars.cars.includes(cars.car) && cars.dep, 'NMA-774: another return fare gets its own seats, and the departure keeps its seats', JSON.stringify([a1, a2, cars]));
  await at('returning', { dep: pick('t1', 'Coach', 'Value'), ret: pick('t2', 'Business', 'Flex') }, 's5sum', { rt: true, pay: 'points' }); g = await read();
  const n = x => +x.replace(/\D/g, ''), tot = await ev(() => document.querySelector('#device section.pane:last-of-type .s7sum .s5-rttot b').textContent);
  ok(n(g[0].fare.amt) + n(g[1].fare.amt) === n(tot), 'NMA-774: in points, the two directions add up to the trip total', `${g[0].fare.amt} + ${g[1].fare.amt} = ${tot}`);
  await search('returning'); await ev(() => { D().booking.pax = { adult: 1, senior: 0, ya: 0, youth: 0, child: 0, infant: 1 }; D().s5sel = { dep: { trip: 't2', cls: 'Business', fare: 'Flex', combo: null, rtype: null } }; s5().sumOpen = true; sheet().stack.push(R('s7trav')); render(); }); await w(200);
  g = await read(); ok(g[0].svcs[0].rows.includes('1 Business seat') && (await seatsOf())[0].length === 1 && /2 travelers/i.test(g[0].fare.sub), 'NMA-774: a lap infant is a traveler with no seat', JSON.stringify(g[0]));
  await ev(() => { s7HoldDrop(); }); ok(await ev(() => !s5().sumOpen), 'NMA-774: a booking that ends leaves the next summary closed');

  // ---------- Sprint 5 review mode ----------
  await ev(() => { TB.s5rev = true; s5RevApply(); render(); }); await w(600); // the leaving screen slides away first
  ok(!/s7trav|s7addons|s7seats|s5sum/.test(await stack()) && !(await ev(() => !!document.querySelector('#device .s7sum, #device .s7sumacc'))), 'Sprint 5 review: turning it on leaves the steps that have the summary', await stack());
  await search('returning', { rev: true }); await find(true); await tap('[data-trip="t4"] [data-a="s5-trip-open"]'); await until('s5trip'); await pane().locator('.s5tr').first().waitFor();
  ok(await has('[data-a="s5-fare"]'), 'Sprint 5 review: Trip details from the results still offers the classes'); await back('handoff');
  await tap('[data-trip="t4"] [data-a="s5-fare"][data-cls="Coach"]'); await w(400);
  ok(!/s5fare|s7trav|s7addons|s7seats|s5sum/.test(await stack()) && !(await ev(() => !!document.querySelector('#device .s7sum, #device .s7sumacc'))), 'Sprint 5 review: choosing a class never reaches the summary', await stack());
  await ev(() => { TB.s5rev = false; s5RevApply(); });
  ok(errs.length === 0, `no page errors ${errs.slice(0, 2).join(' | ')}`);
  console.log(`${pass}/${pass + fail} passed`); await br.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FAIL suite stopped: ' + e.message); process.exit(2); });

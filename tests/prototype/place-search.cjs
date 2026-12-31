// Station search, Amtrak.com logic (NMA-600): up to 3 characters lists stations as before; 4 or more suggests places
// (cities, states and provinces, landmarks, ZIP codes) plus stations whose own name matches; choosing a place lists the
// stations closest to it. Landmark and ZIP search need a connection.
const { chromium } = require('playwright');
const AXE = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL = require('url').pathToFileURL(require('path').resolve(__dirname, '../../prototypes/sprint4/index.html')).href;
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.addScriptTag({ content: AXE });
  const ev = (f, a) => p.evaluate(f, a), w = (ms = 400) => p.waitForTimeout(ms), D = '#device ';
  const places = () => ev(() => [...document.querySelectorAll('#device .ss-placerow')].map(x => x.querySelector('.ss-placerow__name').textContent));
  const codes = () => ev(() => [...document.querySelectorAll('#device .ss-listpanel .ads-stationrow__code')].map(x => x.textContent));
  const dists = () => ev(() => [...document.querySelectorAll('#device .ss-listpanel .ss-dist [aria-hidden]')].map(d => parseFloat(d.textContent)));
  const type = async q => { await p.fill(D + '#ss-q', q); await w(); };
  const choose = async i => { await p.locator(`${D}[data-a="ss-place"][data-i="${i}"]`).dispatchEvent('click'); await w(500); }; // the drawn keyboard can cover a row
  const go = async net => { await ev(net => { TB.v = 1; TB.dev = 'iphone'; VS[1] = makeVS('returning'); V().net = net; goLoc('stations:from'); }, net); await w(800); };
  await go('online');
  await type('Bos'); ok((await places()).length === 0 && (await codes()).includes('BOS'), '3 characters or fewer: the station list, as before');
  await type('PHL'); ok((await codes())[0] === 'PHL', 'station codes still work');
  await type('Phil'); ok((await places())[0] === 'Philadelphia, PA' && (await codes()).every(c => c === 'PHN'), '4+ characters: locations to choose from (a city), plus stations named for it');
  ok(await ev(() => { const h = [...document.querySelectorAll('#device .ss-listpanel .ads-stationrow__header')].map(x => x.textContent); return h.indexOf('Stations') === 0 && h.indexOf('Locations') === 1; }), 'stations come before locations; the group is called Locations');
  ok(await p.locator(D + '.ss-placerow__sub').count() === 0, 'locations show their name only');
  ok(await p.locator(D + '.ss-placerow .ads-icon--chevron-right').count() === 0 && await p.locator(D + '.ss-placerow').count() > 0, 'locations have no caret: choosing one fills the search, it does not open a page');
  await axe('place suggestions');
  await choose(0);
  const c = await codes(), d = await dists();
  ok(c[0] === 'PHL' && d.every((m, i) => i === 0 || m >= d[i - 1]), 'choosing a city lists stations closest first, with distances');
  ok(/Near Philadelphia, PA/.test(await ev(() => document.querySelector('#device .ss-place__t').innerText)) && await ev(() => document.activeElement.classList.contains('ss-place__t')), 'the results say which place, and focus moves there');
  await axe('stations near a place');
  await type('Phila'); ok((await places()).length > 0, 'typing again returns to the place suggestions');
  await choose(0); await type('Philly'); ok(await p.locator(D + '.ss-place__t').count() === 0, 'typing again clears the chosen place');
  await type('Calif'); ok((await places())[0] === 'California', 'a state is a place'); await choose(0);
  ok((await codes()).length > 0 && /In California/.test(await ev(() => document.querySelector('#device .ss-place__t').innerText)), 'choosing a state lists its stations');
  await type('Empire'); ok((await places()).some(x => x === 'Empire State Building'), 'a landmark is a place'); await choose(0); ok((await codes())[0] === 'NYP', 'Empire State Building: New York Penn first');
  await type('1910'); const zi = (await places()).indexOf('19104'); ok(zi >= 0, 'a ZIP code is a place'); await choose(zi); ok((await codes())[0] === 'PHL', 'ZIP 19104: Philadelphia first');
  await type('Princ'); const pi = (await places()).indexOf('Princeton, NJ'); ok(pi >= 0, 'a city without its own station is a place'); await choose(pi); ok((await codes())[0] === 'PJC', 'Princeton: Princeton Junction first');
  await type('Moynihan'); ok((await places()).length === 0 && (await codes())[0] === 'NYP', 'a station’s own name still finds it (Moynihan → New York Penn)');
  await type('Penn'); ok((await codes()).includes('NYP') && (await places()).some(x => x.startsWith('Pennsylvania')), 'station names and places together (Penn)');
  await type('Nowhere'); ok(/No results for “Nowhere”/.test(await ev(() => document.querySelector('#device .ss-listpanel').innerText)), 'no match: No results');
  await type('Phil'); await choose(0); await p.locator(D + '.ss-listpanel [data-a="choose-station"]').first().dispatchEvent('click'); await w(600); ok(await ev(() => selTarget('ff').from) === 'PHL', 'choosing a station near a place fills the field');
  // Prototype control “After a location is tapped”: three ways back to the other locations
  const way = async v => { await p.evaluate(() => { document.querySelector('#protoCtl').hidden = false; }); await p.selectOption('#tbSsp', v); await w(300); };
  const st = () => ev(() => ({ s: sheet().stack.at(-1).s, q: (document.querySelector('#device #ss-q') || {}).value, f: document.activeElement.textContent.trim(), caret: document.querySelectorAll('#device .ss-placerow__caret').length, change: [...document.querySelectorAll('#device .ss-placehead button')].map(x => x.textContent).join() }));
  const near = () => p.locator(D + '.ss-place__t').count(), tapBack = async () => { await p.locator(D + '.ss-head__back').dispatchEvent('click'); await w(700); };
  ok(await ev(() => document.querySelector('#tbSsp').value === 'current' && document.querySelector('#tbSsp').options.length === 4), 'control: Current is the default, with three alternatives');
  await go('online'); await type('Newark'); ok((await places()).join('|') === 'Newark, DE|Newark, NJ|Newark Airport', 'Newark lists three locations');
  await way('back'); await go('online'); await type('Newark'); ok((await st()).caret === 3, 'Back option: each location has a caret'); await axe('locations with a caret');
  await choose(1); ok(await near() === 1 && await p.locator(D + '[aria-label="Back to locations"]').count() === 1, 'Back says where it goes');
  await tapBack(); let x = await st(); ok(x.s === 'stations' && x.q === 'Newark' && (await places()).length === 3 && x.f === 'Newark, NJ', 'Back returns to the locations, search text kept, focus on the one tapped');
  await choose(0); await p.locator(D + '.ss-place__t').press('Escape'); await w(600); ok((await places()).length === 3, 'Escape takes the same step');
  await tapBack(); ok((await st()).s === 'ff', 'a second Back leaves Select station');
  await way('change'); await go('online'); await type('Newark'); ok((await st()).caret === 0, 'Change option: no caret'); await choose(0); ok((await st()).change === 'Change', 'Change sits in the heading'); await axe('stations near a place with Change');
  await p.locator(D + '.ss-placehead button').click(); await w(500); x = await st(); ok((await places()).length === 3 && x.q === 'Newark' && x.f === 'Newark, DE', 'Change returns to the locations with the search text kept');
  await choose(0); await tapBack(); ok((await st()).s === 'ff', 'Change option: Back still leaves Select station');
  await way('expand'); await go('online'); await type('Newark'); await choose(0); ok((await places()).length === 3 && (await codes()).filter(c => c === 'NRK').length === 2 && await p.locator(D + '.ss-placerow[aria-expanded="true"]').count() === 1 && await p.locator(D + '.ss-placeopen li').count() === 5, 'Expand option: the closest five open under the location and the others stay'); await axe('stations open under a location');
  await ev(() => { document.querySelector('#device .ss-placerow').closest('.pane__scroll').scrollTop = 570; }); await w(); await choose(1);
  ok(await ev(() => { const r = document.querySelector('#device .ss-placerow[data-i="1"]').getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + 4); return !!e && !!e.closest('.ss-placerow[data-i="1"]'); }), 'a location opened after scrolling stays visible below the pinned search field'); await choose(0);
  await p.locator(D + '[data-a="ss-place-more"]').dispatchEvent('click'); await w(); ok(await p.locator(D + '.ss-placeopen li').count() > 5, 'Show more stations shows the rest');
  await choose(1); ok(await p.locator(D + '.ss-placeopen').count() === 1 && (await st()).f === 'Newark, NJ', 'opening another location closes the first'); await choose(1); ok(await p.locator(D + '.ss-placeopen').count() === 0, 'tapping it again closes it');
  await choose(1); await p.locator(D + '.ss-placeopen [data-a="choose-station"]').first().dispatchEvent('click'); await w(600); ok(await ev(() => selTarget('ff').from) === 'NWK', 'a station under a location fills the field');
  await way('back'); await ev(() => { TB.dev = 'ipad'; VS[1] = makeVS('returning'); V().net = 'online'; goLoc('stations:from'); }); await w(800); await type('Newark'); await choose(0); ok((await st()).change === 'Change', 'iPad: no Back on this pane, so it shows Change');
  await way('current'); await go('online'); await type('Newark'); await choose(0); x = await st(); ok(!x.change && !x.caret && await p.locator(D + '[aria-label="Back to locations"]').count() === 0, 'Current is unchanged');
  await go('offline');
  await type('Empire'); ok(!(await places()).includes('Empire State Building') && /needs a connection/.test(await ev(() => document.querySelector('#device .ss-listpanel').innerText)), 'offline: no landmarks or ZIP codes, and it says why');
  await type('Phil'); ok((await places())[0].startsWith('Philadelphia, PA'), 'offline: cities still work');
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  console.log('pass', pass, 'fail', fail); await b.close();
  async function axe(n) { const v = await ev(async () => (await window.axe.run('#device .ss-listpanel', { resultTypes: ['violations'] })).violations.map(x => x.id)); ok(!v.length, 'axe ' + n + ' ' + v.join(',')); }
})();

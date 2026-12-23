// Select station: the full list shows by default with fewer than 3 usable saved and recent stations
const { chromium } = require('playwright');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const br = await chromium.launch();
  const run = async (dev, theme) => {
    const p = await br.newPage({ viewport: { width: 1400, height: 1100 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname, '../../prototypes/sprint4/index.html')).href);
    await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
    const D = '#device .pane:last-child ', T = `${dev}/${theme}`;
    const open = async (rec, fav, from, to, field) => {
      await p.evaluate(([dev, theme, rec, fav, from, to]) => { TB.v = 1; TB.dev = dev; TB.theme = theme; VS[1] = makeVS('new'); V().toast = null; goLoc('ff'); const d = D(); d.rec = rec.map((c, i) => ({ c, d: i })); d.fav = fav; Object.assign(d.booking, { from, to }); render(); }, [dev, theme, rec, fav, from, to]);
      await p.waitForTimeout(250); await p.locator(`#device [data-field="${field}"][data-a]`).first().click({ timeout: 5000 }); await p.waitForTimeout(550);
      return p.evaluate(() => { const q = s => [...document.querySelectorAll('#device ' + s)], codes = s => q(`[aria-label="${s}"] .ads-stationrow__code`).map(x => x.textContent);
        return { all: q('.ss-allhead').length, btn: q('[data-a="ss-full"]').length, rec: codes('Recent stations'), fav: codes('Saved stations'), badge: q('.is-other .ads-badge').map(b => b.closest('li').querySelector('.ads-stationrow__code').textContent + ' ' + b.textContent), colors: [...new Set(q('.ads-stationrow__star[aria-pressed]').map(b => getComputedStyle(b).color))], hint: q('.ss-savehint').length }; });
    };
    let s = await open([], [], '', '', 'from'); ok(s.all && !s.btn && !s.rec.length, `${T} no history: full list, no button`);
    s = await open(['BHM'], [], 'BHM', '', 'to'); ok(s.all && !s.btn && !s.rec.length, `${T} only recent is From: no Recents, full list`);
    ok(s.badge.join() === 'BHM Selected as From', `${T} From is marked once in the full list (${s.badge})`); ok(s.colors.length === 1, `${T} one bookmark color (${s.colors})`);
    if (theme === 'light') await p.locator('#device').screenshot({ path: `/tmp/fulllist-${dev}.png` });
    s = await open(['BHM', 'WAS', 'PHL'], [], 'BHM', '', 'to'); ok(s.all && !s.btn && s.rec.join() === 'WAS,PHL', `${T} 2 usable recents: Recents, then full list`);
    s = await open(['BHM', 'WAS', 'PHL', 'BOS'], [], 'BHM', '', 'to'); ok(!s.all && s.btn === 1 && s.rec.length === 3, `${T} 3 usable: Recents only, View full list`);
    if (theme === 'light') await p.locator('#device').screenshot({ path: `/tmp/fulllist3-${dev}.png` });
    await p.locator('#device [data-a="ss-full"]').click(); await p.waitForTimeout(350); ok(await p.locator('#device .ss-allhead').count() === 1, `${T} View full list opens it`);
    s = await open(['WAS'], ['BOS', 'PHL'], '', '', 'from'); ok(!s.all && s.btn === 1, `${T} saved and recents count together`);
    s = await open([], ['BHM', 'PHL', 'BOS'], 'BHM', '', 'to'); ok(s.all && !s.btn && s.fav.length === 3 && !s.hint, `${T} a saved From isn't counted but stays in Saved`);
    s = await open(['WAS', 'BHM'], [], '', 'WAS', 'from'); ok(s.rec.join() === 'BHM' && s.badge.join() === 'WAS Selected as To', `${T} the same when choosing From`);
    // the whole first-time flow, by tapping
    await open([], [], '', '', 'from'); await p.locator('#device [data-a="choose-station"][data-code="BHM"]').first().click(); await p.waitForTimeout(600);
    ok(await p.locator('#device .ss-allhead').count() === 1 && await p.locator('#device [data-a="ss-full"]').count() === 0, `${T} new user picks From: To opens on the full list`);
    const badges = await p.locator('#device .is-other .ads-badge').count(); ok(badges === 1, `${T} the station just picked is marked`);
    ok(!errs.length, `${T} no page errors ${errs[0] || ''}`); await p.close();
  };
  await Promise.all([run('iphone', 'light'), run('iphone', 'dark'), run('ipad', 'light')]);
  await br.close(); console.log(`${n - bad}/${n} passed`); process.exitCode = bad ? 1 : 0;
})();

// Same station picked twice (Select station, list): an empty field turns red with a message; a field that already
// holds a valid station keeps it and an info toast, 24px above the button bar (or the bottom edge), says why.
const { chromium } = require('playwright');
const res = []; const ok = (c, m) => { res.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(), url = require('url').pathToFileURL(require('path').resolve(__dirname, '../../prototypes/sprint4/index.html')).href, D_ = '#device ';
  const run = async (name, { dev = 'iphone', theme = 'light', from = 'BHM', to = null, edit = 'to', pick, q = false, plat }) => {
    const p = await b.newPage({ viewport: { width: 1500, height: 1300 }, reducedMotion: 'reduce' }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000);
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
    await p.evaluate(o => { TB.v = 1; TB.dev = o.dev; TB.theme = o.theme; VS[1] = makeVS('returning'); goLoc('ff'); const k = D().booking; k.from = o.from; k.to = o.to; D().rec = [{ c: 'BHM', d: 0 }, { c: 'FLG', d: 1 }]; push('stations', { field: o.edit }, 0); render(); }, { dev, theme, from, to, edit }); await p.waitForTimeout(400);
    if (q) { await p.locator(D_ + '.pane:last-child input').first().fill(pick.toLowerCase()); await p.waitForTimeout(400); }
    const row = () => p.locator(D_ + `.pane:last-child [data-a="choose-station"][data-code="${pick}"]`).first();
    const y0 = (await row().boundingBox()).y; await row().click(); await p.waitForTimeout(300);
    const st = () => p.evaluate(() => { const d = document.querySelector('#device'), t = d.querySelector('.toast-wrap .ads-toast'), k = d.getBoundingClientRect().height / d.offsetHeight, r = t && t.getBoundingClientRect(), panes = d.querySelectorAll('.pane'), pane = panes[panes.length - 1], foot = [...pane.querySelectorAll('[class*="foot"]')].filter(e => e.offsetHeight > 30 && !e.closest('.toast-wrap')).pop(), app = d.querySelector('.app').getBoundingClientRect(); return { toast: t && t.innerText.trim(), info: t && t.classList.contains('ads-toast--info'), bg: t && getComputedStyle(t).backgroundColor, toFoot: t && foot ? Math.round((foot.getBoundingClientRect().top - r.bottom) / k) : null, toEdge: t && Math.round((app.bottom - r.bottom) / k), red: !!d.querySelector('.ss-group--error'), msg: !!d.querySelector('#ss-sameerr'), from: D().booking.from, to: D().booking.to }; });
    const s = await st(); if (process.env.SHOT) await (await p.$('#device')).screenshot({ path: `${process.env.SHOT}/${name}.png` });
    return { p, s, st, row, y0, y1: (await row().boundingBox()).y, errs };
  };
  await Promise.all([
    (async () => { const r = await run('empty', { pick: 'BHM' }); ok(r.s.red && r.s.msg && !r.s.toast && r.s.to === null, 'empty To: red field and message, no toast'); ok(!r.errs.length, 'no page errors'); })(),
    (async () => { const r = await run('to-set', { to: 'FLG', pick: 'BHM' }); console.log(JSON.stringify(r.s));
      ok(!r.s.red && !r.s.msg && r.s.info && r.s.toast === 'Birmingham (BHM) is already your departure station.', 'To already set: info toast, nothing red'); ok(r.s.from === 'BHM' && r.s.to === 'FLG', 'the route is kept'); ok(r.s.toFoot === 24, `toast is 24px above the button bar (${r.s.toFoot})`); ok(Math.abs(r.y1 - r.y0) < 1, 'the list does not move');
      await r.row().click(); await r.p.waitForTimeout(4000); await r.row().click(); await r.p.waitForTimeout(3000); ok((await r.st()).toast && await r.p.locator(D_ + '.ads-toast').count() === 1, 'tapping again restarts one toast'); await r.p.waitForTimeout(2600); ok(!(await r.st()).toast, 'it goes after 5 seconds'); ok(!r.errs.length, 'no page errors'); })(),
    (async () => { const r = await run('from-set', { to: 'FLG', edit: 'from', pick: 'FLG' }); ok(r.s.toast === 'Flagstaff (FLG) is already your arrival station.' && !r.s.red, 'editing From: the toast says arrival'); await r.p.locator(D_ + '[data-a="ss-swap"]').click(); await r.p.waitForTimeout(300); const a = await r.st(); ok(!a.toast && a.from === 'FLG', 'swap clears the toast'); })(),
    (async () => { const r = await run('search', { to: 'FLG', pick: 'BHM', q: true }); console.log(JSON.stringify(r.s)); ok(r.s.info && !r.s.red && (r.s.toFoot === 24 || r.s.toEdge === 24), `search results: same toast (${r.s.toFoot}/${r.s.toEdge})`); await r.p.locator(D_ + '.pane:last-child input').first().fill('nyp'); await r.p.waitForTimeout(400); await r.p.locator(D_ + '.pane:last-child [data-a="choose-station"][data-code="NYP"]').first().click(); await r.p.waitForTimeout(500); const a = await r.st(); ok(a.to === 'NYP' && !a.toast, 'choosing a valid station clears the toast'); })(),
    (async () => { const r = await run('dark', { theme: 'dark', to: 'FLG', pick: 'BHM' }); ok(r.s.info && !r.s.red && r.s.toFoot === 24, 'dark mode'); })(),
    (async () => { const r = await run('ipad', { dev: 'ipad', to: 'FLG', pick: 'BHM' }); console.log(JSON.stringify(r.s)); ok(r.s.info && !r.s.red, `iPad (${r.s.toFoot}/${r.s.toEdge})`); })(),
  ]);
  console.log(`${res.filter(Boolean).length}/${res.length} passed`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1);
})();

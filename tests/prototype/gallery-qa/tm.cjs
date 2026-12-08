// Toast/alert metrics: node tm.cjs CODE... → toast box, footer top, alert boxes (device coordinates at the Figma height)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const SET = require('./setups.cjs');
(async () => { const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 2600 }, reducedMotion: 'reduce' });
  await p.goto(require('url').pathToFileURL('/home/user/amtrak-prototype/prototypes/sprint4/index.html').href);
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const h = SET.helpers(p);
  for (const code of process.argv.slice(2)) { const FH = fs.readFileSync(path.join(__dirname, 'figma', code + '.png')).readUInt32BE(20);
    try { await SET.S[code](h); } catch (e) { console.log(code, 'ERR', e.message.split('\n')[0]); continue; }
    const r = await p.evaluate(H => { const d = document.querySelector('#device'); d.style.height = H + 'px'; d.style.transform = 'none'; document.querySelector('#deviceBox').style.height = H + 'px'; const o = d.getBoundingClientRect();
      const bx = e => { const b = e.getBoundingClientRect(); return [Math.round(b.left - o.left), Math.round((b.top - o.top) * 10) / 10, Math.round(b.width), Math.round(b.height * 10) / 10].join(','); };
      const vis = e => e.getClientRects().length && !e.closest('.navstage__under,[inert]');
      const t = [...d.querySelectorAll('.ads-toast')].filter(vis).map(bx), a = [...d.querySelectorAll('.psheet .ads-alert')].filter(vis).map(bx), f = [...d.querySelectorAll('.psheet .pane__foot')].filter(vis).map(e => Math.round(e.getBoundingClientRect().top - o.top));
      return `toast[${t.join(' | ')}] foot@${f.join('/')} alert[${a.join(' | ')}] var=${getComputedStyle(d).getPropertyValue('--toast-foot')}`; }, FH);
    console.log(code, r); }
  await br.close(); })();

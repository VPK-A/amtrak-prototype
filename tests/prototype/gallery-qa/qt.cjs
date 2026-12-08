// Text placement: prototype vs Figma master (pos.json). Usage: node qt.cjs [codes...]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const SET = require('./setups.cjs'), POS = JSON.parse(fs.readFileSync(path.join(__dirname, 'pos.json'), 'utf8'));
const norm = s => s.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').trim();
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 2600 }, reducedMotion: 'reduce' });
  await p.goto(require('url').pathToFileURL('/home/user/amtrak-prototype/prototypes/sprint4/index.html').href);
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const h = SET.helpers(p); const codes = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(POS);
  let n = 0, bad = 0;
  for (const code of codes) { if (!SET.S[code] || !POS[code]) continue;
    try { await SET.S[code](h); } catch (e) { console.log(`?? ${code}: ${e.message.split('\n')[0]}`); continue; }
    await p.evaluate(H => { const d = document.querySelector('#device'); d.style.height = H + 'px'; d.style.transform = 'none'; }, ({'TR.1':958,'PF.1':1148})[code] || 844); await p.waitForTimeout(300);
    const pr = await p.evaluate(H => { const dev = document.querySelector('#device').getBoundingClientRect(); const out = [];
      const tw = document.createTreeWalker(document.querySelector('#device'), NodeFilter.SHOW_TEXT); let nd;
      while ((nd = tw.nextNode())) { const t = nd.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue; const el = nd.parentElement; if (el.closest('[inert],.ads-sr-only,.navstage__under,.dev-status')) continue; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        const rg = document.createRange(); rg.selectNodeContents(nd); const rs = [...rg.getClientRects()].filter(r => r.width > 0); if (!rs.length) continue; const r0 = rs[0];
        out.push([t.slice(0, 40), Math.round(r0.left - dev.x), (r0.top + r0.bottom) / 2 - dev.y, parseFloat(cs.fontSize), cs.fontWeight]); }
      return out; });
    const used = new Set(), notes = [];
    for (const [t, x, y, hh] of POS[code]) { const fc = hh < 20 ? y + hh / 2 : y + (hh >= 35 ? 6 : 4.5); let bi = -1, bd = 1e9;
      pr.forEach((r, i) => { if (used.has(i) || !norm(r[0]).startsWith(norm(t).slice(0, 14))) return; const d = Math.abs(r[2] - fc); if (d < bd) { bd = d; bi = i; } });
      n++; if (bi < 0) { bad++; notes.push(`MISSING ${t}`); continue; } used.add(bi); const dy = Math.round(pr[bi][2] - fc), dx = POS[code][0][0] === t ? 0 : pr[bi][1] - x;
      if (Math.abs(dy) > 1 || Math.abs(dx) > 1) { bad++; notes.push(`${t}: y${dy >= 0 ? '+' : ''}${dy} x${dx >= 0 ? '+' : ''}${dx}`); } }
    console.log(`${notes.length ? '--' : 'ok'} ${code}: ${notes.join(' | ')}`); }
  console.log(`${n - bad}/${n} within 1px`); await br.close();
})();

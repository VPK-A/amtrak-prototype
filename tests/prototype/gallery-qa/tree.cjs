// node tree.cjs CODE 'selector' [depth] [H] -> box tree under the last match
const { chromium } = require('playwright'); const SET = require('./setups.cjs');
(async () => { const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 2600 }, reducedMotion: 'reduce' });
  await p.goto('file:///home/user/amtrak-prototype/prototypes/sprint4/index.html'); await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const [code, sel, depth, H] = process.argv.slice(2); await SET.S[code](SET.helpers(p));
  await p.evaluate(H => { const d = document.querySelector('#device'); d.style.height = H + 'px'; d.style.transform = 'none'; }, +H || 844); await p.waitForTimeout(300);
  console.log(await p.evaluate(([sel, depth]) => { const dv = document.querySelector('#device').getBoundingClientRect(); const out = [];
    const walk = (e, d) => { if (d > depth || !e.getClientRects().length) return; const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      out.push(' '.repeat(d) + e.tagName.toLowerCase() + '.' + String(e.className.baseVal ?? e.className).split(' ').slice(0, 2).join('.') + (e.id ? '#' + e.id : '') + ` y${Math.round((r.top - dv.y) * 10) / 10} h${Math.round(r.height * 10) / 10} x${Math.round(r.left - dv.x)} w${Math.round(r.width)} p${cs.paddingTop}/${cs.paddingBottom} m${cs.marginTop}/${cs.marginBottom} g${cs.rowGap} fs${cs.fontSize}/${cs.lineHeight}/${cs.fontWeight}` + (e.children.length ? '' : ' "' + e.textContent.trim().slice(0, 24) + '"'));
      [...e.children].forEach(c => walk(c, d + 1)); };
    const m = [...document.querySelectorAll('#device ' + sel)].filter(e => e.getClientRects().length && !e.closest('[inert],.navstage__under')); if (!m.length) return 'no match'; walk(m[m.length - 1], 0); return out.slice(0, 70).join('\n'); }, [sel, +depth || 4]));
  await br.close(); })();

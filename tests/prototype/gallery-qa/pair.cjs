// pair.cjs out.png CODE... : figma | proto side by side per code
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const out = process.argv[2], codes = process.argv.slice(3); const b = await chromium.launch(); const H = +(process.env.H || 880); const p = await b.newPage({ viewport: { width: codes.length * 790, height: H } });
  const im = f => fs.existsSync(f) ? `<img style="width:390px;display:block" src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">` : '<div style="width:390px">missing</div>';
  await p.setContent('<body style="margin:0;display:flex;gap:10px;background:#f0f;align-items:flex-start">' + codes.map(c => `<div style="display:flex;gap:2px;position:relative">${im('figma/' + c + '.png')}${im('out/' + c + '.proto.png')}<b style="position:absolute;left:340px;top:0;background:#ff0;font:12px sans-serif">${c} F|P</b></div>`).join(''));
  await p.screenshot({ path: out, clip: { x: 0, y: 0, width: codes.length * 790, height: H } }); await b.close(); })();

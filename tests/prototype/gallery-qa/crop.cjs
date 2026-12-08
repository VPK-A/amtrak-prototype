// crop.cjs out.png CODE:y0:y1 ... — stacks the figma|proto halves (780px wide) of each cmp image between y0 and y1
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const out = process.argv[2], items = process.argv.slice(3).map(a => a.split(':')); const b = await chromium.launch();
  let H = 0; const html = '<body style="margin:0;background:#888">' + items.map(([c, y0, y1]) => { const h = y1 - y0; H += h + 16; return `<div style="font:12px sans-serif;background:#ff0;height:14px">${c}</div><div style="width:782px;height:${h}px;overflow:hidden;margin-bottom:2px"><img src="data:image/png;base64,${fs.readFileSync('out/' + c + '.cmp.png').toString('base64')}" style="display:block;margin-top:-${y0}px"></div>`; }).join('') + '</body>';
  const p = await b.newPage({ viewport: { width: 782, height: H } }); await p.setContent(html); await p.screenshot({ path: out }); await b.close(); })();

// Pixel QA: prototype vs Figma master gallery renders. Usage: node qa.cjs [codes...]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = '/home/user/amtrak-prototype', Q = __dirname;
const SET = require('./setups.cjs');
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 2600 }, reducedMotion: 'reduce' });
  await p.goto(require('url').pathToFileURL(path.join(ROOT, 'prototypes/sprint4/index.html')).href);
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  const cmp = await br.newPage({ viewport: { width: 1200, height: 2600 } });
  const h = SET.helpers(p); fs.mkdirSync(path.join(Q, 'out'), { recursive: true });
  const codes = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SET.S);
  for (const code of codes) {
    const fpng = path.join(Q, 'figma', code + '.png'); if (!fs.existsSync(fpng) || !SET.S[code]) { console.log(`?? ${code}: missing ${SET.S[code] ? 'figma png' : 'setup'}`); continue; }
    const fb = fs.readFileSync(fpng), FH = fb.readUInt32BE(20);
    try { await SET.S[code](h); } catch (e) { console.log(`?? ${code}: ${e.message.split('\n')[0]}`); continue; }
    await p.evaluate(H => { const d = document.querySelector('#device'); d.style.height = H + 'px'; d.style.transform = 'none'; d.style.borderRadius = '0'; document.querySelector('#deviceBox').style.height = H + 'px'; document.activeElement && document.activeElement.blur(); }, FH);
    await p.waitForTimeout(350);
    const pb = await p.locator('#device').screenshot({ animations: 'disabled' });
    fs.writeFileSync(path.join(Q, 'out', code + '.proto.png'), pb);
    const r = await cmp.evaluate(async ([a, b]) => {
      const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
      const [A, B] = [await load(a), await load(b)], W = 390, H = A.height;
      const c = document.createElement('canvas'); c.width = W * 3 + 20; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, c.width, H);
      x.drawImage(A, 0, 0); x.drawImage(B, W + 10, 0, W, B.height * W / B.width);
      const da = x.getImageData(0, 0, W, H), db = x.getImageData(W + 10, 0, W, H), dd = x.createImageData(W, H); const rows = []; let tot = 0;
      const far = (P, Q, X, y) => { const i = (y * W + X) * 4; let best = 999; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = X + dx; if (yy < 0 || yy >= H || xx < 0 || xx >= W) continue; const j = (yy * W + xx) * 4; const d = Math.max(Math.abs(P.data[i] - Q.data[j]), Math.abs(P.data[i + 1] - Q.data[j + 1]), Math.abs(P.data[i + 2] - Q.data[j + 2])); if (d < best) best = d; } return best > 60; };
      for (let y = 0; y < H; y++) { let n = 0; for (let X = 0; X < W; X++) { const i = (y * W + X) * 4; const bad = y >= 40 && (far(da, db, X, y) || far(db, da, X, y)); if (bad) n++; dd.data[i] = 255; dd.data[i + 1] = bad ? 0 : 255; dd.data[i + 2] = bad ? 0 : 255; dd.data[i + 3] = 255; } rows.push(n); tot += n; }
      x.putImageData(dd, 2 * W + 20, 0);
      const bands = []; let s = -1, mx = 0; for (let y = 0; y <= H; y++) { const on = y < H && rows[y] > 1; if (on) { if (s < 0) { s = y; mx = 0; } mx = Math.max(mx, rows[y]); } else if (s >= 0) { if (y - s > 0 || mx > 6) bands.push(`${s}-${y - 1}(${mx})`); s = -1; } }
      return { pct: (100 * tot / (W * H)).toFixed(2), bands, ph: B.height, png: c.toDataURL('image/png').split(',')[1] };
    }, [fb.toString('base64'), pb.toString('base64')]);
    fs.writeFileSync(path.join(Q, 'out', code + '.cmp.png'), Buffer.from(r.png, 'base64'));
    console.log(`${code}: ${r.pct}% differ; figma h ${FH}, proto h ${r.ph}; bands ${r.bands.join(' ')}`);
  }
  await br.close();
})();

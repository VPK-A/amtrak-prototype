// computed styles: node cs.cjs CODE 'selector' prop1,prop2 [pseudo]
const { chromium } = require('playwright'); const path = require('path'); const SET = require('./setups.cjs');
(async () => { const [code, sel, props, pseudo] = process.argv.slice(2);
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1400, height: 2600 }, reducedMotion: 'reduce' });
  await p.goto(require('url').pathToFileURL('/home/user/amtrak-prototype/prototypes/sprint4/index.html').href);
  await p.waitForFunction(() => typeof TB !== 'undefined' && document.querySelector('#device .app'));
  await SET.S[code](SET.helpers(p));
  console.log(JSON.stringify(await p.evaluate(([sel, props, pseudo]) => [...document.querySelectorAll('#device ' + sel)].map(e => { const c = getComputedStyle(e, pseudo || null); return props.split(',').map(k => k + ':' + c.getPropertyValue(k)).join('; ') + ' | ' + e.className; }), [sel, props, pseudo]), null, 1));
  await br.close(); })();

// Assistance follow-up questions: NMA-29 (mobility needs and device type, on their own page, Profile and booking) and
// NMA-628 (large service animal page). Which questions appear, the fill-on-finish / unfilled-on-abandon rule, saving.
// Fourth gallery pass: the Profile form follows Figma PA.2 (no Mobility needs card, no Service animal details, only
// About service animals); the pages follow Figma AS.15 and AS.16 (Save, phone links, skill or task and size).
const { chromium } = require('playwright');
const AXE = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL = require('url').pathToFileURL(require('path').resolve(__dirname, '../../prototypes/sprint4/index.html')).href;
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1300 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.addScriptTag({ content: AXE });
  const ev = (f, a) => p.evaluate(f, a), w = (ms = 300) => p.waitForTimeout(ms), D_ = '#device ';
  const txt = () => ev(() => document.querySelector('#device').innerText);
  const open = async (d, sc = 'returning') => { await ev(([d, sc]) => { TB.v = 1; TB.dev = 'iphone'; TB.theme = 'light'; VS[1] = makeVS(sc); goLoc('assist-profile'); if (d) { const r = sheet().stack.at(-1); r.u.d = Object.assign({ cat: '', dis: [], wc: '', needs: [], for: '' }, d); render(); } }, [d, sc]); await w(); };
  const pick = async (name, v) => { await p.click(`${D_}label:has(input[name$="-${name}"][value="${v}"])`); await w(250); };
  const has = f => p.locator(`${D_}[data-f="${f}"]`).count().then(n => n > 0);
  const row = () => p.locator(D_ + '.assist-mobrow').count().then(n => n > 0);
  const top = () => ev(() => sheet().stack.at(-1).s), par = () => ev(() => sheet().stack.at(-2).u.d);
  const card = async v => { await p.click(`${D_}.mobq__card label:has(input[value="${v}"])`); await w(200); };
  const next = async () => { await p.click(D_ + '[data-a="mob-next"]'); await w(500); };
  const qs = async () => ({ mob: await row(), dev: await has('dev'), sa: await has('sa'), task: await has('saTask'), size: await has('saSize') });
  const save = async () => { await p.click(D_ + '[data-a="assist-save"]'); await w(900); };
  const axe = async n => { const v = await ev(async () => (await axe.run('#device', { resultTypes: ['violations'] })).violations.filter(x => x.nodes.some(n => !n.target.join(' ').includes('dev-status'))).map(x => x.id)); ok(!v.length, `axe ${n} ${v.join(',')}`); };

  // ---- Figma AS.2 / PA.2 design ----
  await open({ cat: 'disability' });
  ok(await ev(() => [...document.querySelectorAll('#device input[data-f="needs"]')].every(i => !i.disabled)), 'AS.2: other needs selectable before a disability is chosen');
  ok(await ev(() => [...document.querySelectorAll('#device .assist-about')].map(a => a.innerText.trim()).join()) === 'About accessible seats,About station assistance,About service animals', 'NMA-621: the same About links in Profile as in booking');
  ok(/Do you have other needs\?/.test(await txt()) && await ev(() => [...document.querySelectorAll('#device input[data-f="needs"]')].map(i => i.value).join()) === 'seat,station,sa,animal' && /A small or medium trained service animal\./.test(await txt()) && /A trained service animal that needs more space\./.test(await txt()) && !/Traveler information/.test(await txt()) && !(await has('animal')), 'Profile: Service animal sits above Large service animal (back 2026-12-31), no size radios on the form');
  await pick('dis', 'mobility'); ok(/About wheelchair space/.test(await txt()) && await ev(() => { const q = document.querySelector('#device .wcq legend'); return /Will you bring a wheelchair( \(need wheelchair space\))?\?/.test(q.textContent) && !!q.querySelector('.ads-field__marker--required'); }), 'wheelchair question with its asterisk and the About wheelchair space link (NMA-621)');
  await open({ cat: 'disability', dis: ['mobility'], wc: 'yes', dev: 'manual' });
  ok(await row() && !(await p.locator(D_ + '.assist-details').count()) && await ev(() => { const h = document.querySelector('#pa-needs-why'), n = document.querySelector('#device .pane__body .ads-alert'); return h && h.classList.contains('ads-sr-only') && (!n || !!n.closest('.ads-sr-only')); }), 'PA.2/PA.11: the finished Mobility needs answer shows as a cell; no Service animal details, no visible helper line or discount note');
  await open({ cat: 'disability' });
  await save(); ok(/Choose at least one disability|disability/.test(await txt()) && await ev(() => sheet().stack.at(-1).s) === 'assist-profile', 'a disability is still required to save');

  // ---- NMA-29: the questions open on their own page ----
  await open({ cat: 'station', needs: ['station'] }); let q = await qs();
  ok(!q.mob && !q.dev && !q.sa, 'NMA-29 AC1 / NMA-628 AC2: station assistance alone asks nothing');
  await open({ cat: 'station' }); await pick('needs', 'seat');
  ok(await top() === 'assist-mob' && !(await par()).needs.includes('seat'), 'NMA-29 AC2: checking Accessible seat opens the mobility questions; the box isn’t filled yet');
  ok(await ev(() => [...document.querySelectorAll('#device input[data-f="mob"]')].map(i => i.type + i.value).join()) === 'radioamtrak,radioown,radioaid' && /Step 1 of 2/.test(await txt()) && /Amtrak trains accommodate most standard-sized wheeled mobility devices/.test(await txt()), 'NMA-29 AC2, BR2.1: Amtrak wheelchair, own collapsible or mobility aid, one only; Amtrak.com layout');
  await next();
  ok(await top() === 'assist-mob' && await ev(() => !!document.querySelector('#device #mobq-err') && document.querySelector('#device [data-a="mob-next"]').getAttribute('aria-describedby') === 'mobq-err' && !!document.querySelector('#device [data-a="mob-clear"]')), 'Next with nothing chosen stays on the page and shows the error; Clear is offered');
  await axe('mobility questions');
  await p.click(D_ + '[data-a="back"]'); await w(500);
  ok(await top() === 'assist-profile' && !(await ev(() => sheet().stack.at(-1).u.d.needs.includes('seat'))) && !(await row()), 'abandoning returns with Accessible seat unfilled');
  ok(await ev(() => document.activeElement.matches('input[data-f="needs"][value="seat"]')), 'focus returns to Accessible seat');
  await pick('needs', 'seat'); await card('amtrak'); await next();
  ok(/Step 2 of 2/.test(await txt()) && await has('mobHelp') && !(await has('mobType')), 'NMA-29 BR2.2: Amtrak wheelchair asks whether help is needed (step 2)');
  await p.click(D_ + '[data-a="back"]'); await w(400);
  ok(await top() === 'assist-mob' && /Step 1 of 2/.test(await txt()) && await ev(() => document.querySelector('#device input[value="amtrak"]').checked), 'Back from step 2 returns to step 1 with the answer kept');
  await next(); await card('yes'); await next();
  ok(await top() === 'assist-profile' && await ev(() => { const d = sheet().stack.at(-1).u.d; return d.needs.includes('seat') && d.mob === 'amtrak' && d.mobHelp === 'yes'; }) && await row(), 'finishing returns with Accessible seat filled, the answers kept and a Mobility needs cell (PA.11)');
  ok(/Accessible seat selected\. Mobility needs answered\./.test(await txt()), 'the change is announced');
  await pick('needs', 'seat'); await pick('needs', 'seat'); // Profile has no Change button: checking the need again reopens its questions, prefilled
  ok(await top() === 'assist-mob' && await ev(() => document.querySelector('#device input[value="amtrak"]').checked), 'checking Accessible seat again reopens the questions with the earlier answer');
  await card('own'); await next();
  ok(await has('mobType') && !(await has('mobHelp')), 'NMA-29 BR2.2: own collapsible wheelchair asks its type');
  await card('power'); await next();
  ok(await ev(() => { const d = sheet().stack.at(-1).u.d; return d.mob === 'own' && d.mobType === 'power' && d.mobHelp === ''; }), 'answering again updates the answers; the help answer is cleared');
  await open({ cat: 'station' }); await pick('needs', 'seat'); await card('aid');
  ok(!/Step 1 of/.test(await txt()) && await ev(() => document.querySelector('#device [data-a="mob-next"]').textContent) === 'Save', 'mobility aid: no follow-up, one step, Save');
  await next(); ok(await ev(() => sheet().stack.at(-1).u.d.mob) === 'aid', 'mobility aid saved to the form');
  await open({ cat: 'disability', dis: ['mobility'] }); await pick('wc', 'no');
  ok(await top() === 'assist-mob' && await has('mob'), 'NMA-29 AC2: reduced mobility with no wheelchair space opens the mobility questions');
  await p.click(D_ + '[data-a="back"]'); await w(500); ok((await ev(() => sheet().stack.at(-1).u.d.wc)) === '', 'abandoning leaves the wheelchair answer unfilled');
  await open({ cat: 'disability', dis: ['mobility', 'vision'] }); await pick('wc', 'yes');
  ok(await ev(() => { const l = document.querySelector('#mobq-legend'), b = document.querySelector('#device [data-a="mob-next"]'), tel = [...document.querySelectorAll('#device .mobq a[href="tel:18008727245"]')]; return !!l.querySelector('.ads-field__marker--required') && /\(required\)/.test(l.textContent) && b.textContent === 'Save' && !b.hasAttribute('aria-disabled') && tel.length === 2 && tel.every(a => a.textContent === '1-800-USA-RAIL') && /contact us at 1-800-USA-RAIL\./.test(document.querySelector('#device .mobq__intro').textContent) && /Call 1-800-USA-RAIL to share additional information or discuss specific assistance requests\./.test(document.querySelector('#device .mobq__call').textContent); }), 'Figma AS.15: required question, phone number links, Save available');
  ok(await has('dev') && /What mobility device will you travel with\?/.test(await txt()) && /I travel with a scooter and I will sit in it during travel\./.test(await txt()), 'NMA-29 AC3, BR3.1: wheelchair space, no seat: device you’ll sit in (other disabilities don’t matter)');
  ok(await ev(() => [...document.querySelectorAll('#device input[data-f="dev"]')].every(i => i.type === 'radio')), 'NMA-29 BR3.2: one device only');
  await card('manual'); await next(); ok(await ev(() => { const d = sheet().stack.at(-1).u.d; return d.wc === 'yes' && d.dev === 'manual'; }) && await top() === 'assist-profile', 'finishing fills wheelchair space Yes');
  await p.click(`${D_}label:has(input[name$="-wc"][value="yes"])`); await w(500);
  ok(await top() === 'assist-mob' && await ev(() => document.querySelector('#device input[value="manual"]').checked), 'Profile: choosing the selected wheelchair answer again reopens the device question to change it');
  await card('power'); await next(); ok(await ev(() => sheet().stack.at(-1).u.d.dev) === 'power' && await ev(() => document.activeElement.matches('input[data-f="wc"][value="yes"]')), 'the changed device is kept; focus returns to Yes');
  await pick('needs', 'seat');
  ok(await top() === 'assist-mob' && /What mobility device will you travel with\?/.test(await txt()) && /I travel with a power wheelchair\./.test(await txt()) && await ev(() => document.querySelector('#device input[value="power"]').checked), 'NMA-29 AC4, BR4.2: adding a seat asks which device you’ll bring, prefilled');
  await next(); ok((await ev(() => sheet().stack.at(-1).u.d.needs)).includes('seat'), 'finishing fills Accessible seat');
  await open({ cat: 'station', needs: ['seat'] }); ok(!(await row()), 'Profile: an unanswered set shows no card on the form');
  await save(); ok(await top() === 'assist-mob' && await has('mob') && await ev(() => !D().assist.cat), 'Profile: saving with the mobility questions unanswered opens them; nothing is saved yet');
  await card('aid'); await next(); ok(await top() === 'assist-profile', 'answering returns to the form');
  await save(); ok(await ev(() => D().assist.cat === 'station' && D().assist.mob === 'aid'), 'saving then stores the answers');

  // ---- Fare Finder / booking: no follow-up questions (NMA-27, 28, 29, 628; asked later in Traveler information, NMA-618/619/616) ----
  await ev(() => { TB.v = 1; VS[1] = makeVS('returning'); goLoc('travelers'); }); await w(600);
  await p.click(D_ + '#ask-adult-1', { force: true }); await w(900);
  await pick('cat', 'disability'); await pick('dis', 'mobility'); await pick('wc', 'yes');
  ok(await top() === 'assist' && (await ev(() => sheet().stack.at(-1).u.d.wc)) === 'yes', 'booking: wheelchair space is filled right away; no device questions');
  await pick('needs', 'seat'); ok(await top() === 'assist' && (await ev(() => sheet().stack.at(-1).u.d.needs)).includes('seat'), 'booking: Accessible seat opens no follow-up page');
  ok(!(await row()) && await ev(() => !document.querySelector('#device [data-a="assist-mob-open"]')), 'booking: the form has no Mobility needs or service animal rows');
  await pick('needs', 'seat'); await pick('dis', 'vision'); await pick('needs', 'animal');
  ok(await top() === 'assist' && (await ev(() => sheet().stack.at(-1).u.d.needs)).includes('animal'), 'booking: Large service animal opens no follow-up page');
  await p.click(D_ + '[data-a="assist-confirm"]'); await w(600);
  ok(await ev(() => { const m = assistRec(D().booking, 'adult-1').m; return m && m.animal === 'large' && m.wc === true && !m.dev && !m.saTask; }), 'booking: saves without the follow-up answers');

  // ---- NMA-628 ----
  await open({ cat: 'disability', dis: ['hearing'] }); q = await qs();
  ok(!q.sa && !q.task && !q.size, 'Figma PA.2: the Profile form no longer asks the service animal details');
  await save(); ok(await ev(() => D().assist.cat === 'disability' && D().assist.dis.join() === 'hearing' && !D().assist.sa), 'a disability saves without a service animal answer');
  await open({ cat: 'disability', dis: [] }); await save();
  ok(/Choose at least one disability\./.test(await txt()) && await ev(() => document.activeElement.matches('input[data-f="dis"]')) && await ev(() => { const r = document.activeElement.closest('label').getBoundingClientRect(), v = [...document.querySelectorAll('#device section.pane')].pop().querySelector('.pane__scroll').getBoundingClientRect(); return r.top >= v.top && r.bottom <= v.bottom; }), 'a blocked save says what’s missing and takes focus to the question, in view');
  await axe('profile form errors');
  await open({ cat: 'station', needs: ['station', 'seat'], mob: 'aid' }); q = await qs();
  ok(!q.sa && q.mob, 'station assistance with an accessible seat: no service animal questions, the finished Mobility needs answer shows as a cell (PA.11)');
  // NMA-628 AC3: checking Large service animal opens its one question (skill or task) on its own page
  await open({ cat: 'disability', dis: ['vision'] }); await pick('needs', 'animal');
  ok(await top() === 'assist-mob' && !(await par()).needs.includes('animal') && /What skill or task does your animal provide\?/.test(await txt()) && !(await has('saSize')) && !/Step \d of/.test(await txt()) && await ev(() => document.querySelector('#device .pane:last-child .pane__title, #device .pane:last-child h2') ? /Large service animal/.test(document.querySelector('#device').innerText) : true), 'NMA-628 AC3: Large service animal asks the skill or task only, one step, no size');
  ok(await ev(() => document.querySelector('#mobq-satask').placeholder) === 'Enter skill' && await ev(() => document.querySelector('#mobq-satask').getAttribute('aria-required') === 'true'), 'AC3.1: the skill or task is required');
  await axe('large animal question');
  await next();
  ok(await top() === 'assist-mob' && /Enter the skill or task your service animal provides\./.test(await txt()), 'Save with the skill or task missing shows why');
  await p.click(D_ + '[data-a="back"]'); await w(500);
  ok(await top() === 'assist-profile' && !(await ev(() => sheet().stack.at(-1).u.d.needs.includes('animal'))) && await ev(() => document.activeElement.matches('input[data-f="needs"][value="animal"]')), 'abandoning leaves Large service animal unchecked, focus back on it');
  await pick('needs', 'animal'); await p.fill(D_ + '#mobq-satask', 'Guiding dog'); await w(250);
  ok(await ev(() => document.activeElement.id) === 'mobq-satask' && await ev(() => document.querySelector('#mobq-satask').value) === 'Guiding dog', 'typing keeps focus');
  await p.fill(D_ + '#mobq-satask', 'Guiding'); await w(250); await next();
  ok(await top() === 'assist-profile' && await ev(() => { const d = sheet().stack.at(-1).u.d; return d.needs.includes('animal') && d.saTask === 'Guiding'; }), 'finishing returns with Large service animal checked and the answer kept');
  await save();
  ok(await ev(() => { const a = D().assist; return a.animal === 'large' && a.saTask === 'Guiding' && !a.sa && assistSummaryItems(a).includes('Large service animal trained to: Guiding'); }), 'NMA-628 AC3: saved with its skill or task');
  await open({ cat: 'disability', dis: ['vision'], needs: ['animal'] }); await save();
  ok(await top() === 'assist-mob' && await has('saTask') && !(await has('saSize')), 'Profile: saving with the large service animal page unanswered opens it');
  await p.click(D_ + '[data-a="back"]'); await w(500);
  // Service animal check box (2026-12-31, Figma PA.32 to PA.37): small or medium, with the story's yes or no answer (BR1.1), skill or task and size (BR1.2)
  const need = v => ev(v => sheet().stack.at(-1).u.d.needs.includes(v), v), boxes = () => ev(() => [...document.querySelectorAll('#device .pane:last-child input[data-f="needs"]')].map(i => i.value).join());
  const radio = async v => { await p.click(`${D_}.pane:last-child label:has(input[value="${v}"])`); await w(250); };
  await open({ cat: 'disability', dis: ['hearing'] }); await pick('needs', 'sa');
  ok(await top() === 'assist-mob' && /Do you travel with a service animal\?/.test(await txt()) && await ev(() => document.querySelector('#device input[data-f="saHave"][value="yes"]').checked && [...document.querySelectorAll('#device input[data-f="saSize"]')].map(i => i.value).join() === 'small,medium'), 'NMA-628 BR1.1, BR1.2: Service animal opens the question with Yes chosen, then the skill or task and Small or Medium');
  await axe('service animal question');
  await next(); ok(await top() === 'assist-mob' && /Enter the skill or task your service animal provides\./.test(await txt()) && /Choose the size of your service animal\./.test(await txt()), 'Save with both missing shows both errors');
  await axe('service animal errors');
  await p.fill(D_ + '#mobq-satask', 'Alerts me to sounds'); await w(250); await next();
  ok(await top() === 'assist-mob' && !/Enter the skill or task your service/.test(await txt()) && /Choose the size of your service animal\./.test(await txt()), 'the skill or task alone doesn’t save');
  await radio('small'); await next();
  ok(await top() === 'assist-profile' && await need('sa') && await ev(() => document.querySelector('#device #pa-sasm .assist-mobrow__val').innerText) === 'Alerts me to sounds, small', 'finishing checks the box and shows a Service animal row: skill or task, size');
  ok(await ev(() => document.activeElement.matches('input[data-f="needs"][value="sa"]')), 'focus returns to Service animal');
  await save(); ok(await ev(() => { const a = D().assist; return a.sa === 'yes' && a.saSize === 'small' && a.saTask === 'Alerts me to sounds' && a.needs.join() === 'sa' && !a.animal; }), 'saved with its skill or task and size');
  await ev(() => goLoc('assist-profile')); await w(400);
  ok(await need('sa') && await p.locator(D_ + '#pa-sasm').count() === 1, 'reopening Profile keeps the saved service animal');
  await p.click(D_ + '#pa-sasm .assist-mobrow__btn'); await w(500);
  ok(await ev(() => document.querySelector('#mobq-satask').value === 'Alerts me to sounds' && document.querySelector('#device input[value="small"]').checked), 'the row reopens the page with the answers');
  await radio('no'); ok(!(await has('saTask')) && !(await has('saSize')), '“I don’t have a service animal.” hides the other questions'); await next();
  ok(await top() === 'assist-profile' && !(await need('sa')) && await p.locator(D_ + '#pa-sasm').count() === 0 && await ev(() => { const d = sheet().stack.at(-1).u.d; return !d.sa && !d.saTask && !d.saSize; }), 'and saving it clears the check box and its answers');
  await save(); ok(await ev(() => { const a = D().assist; return !a.sa && !a.saTask && !a.needs.length; }), 'then nothing about an animal is saved');
  await open({ cat: 'disability', dis: ['vision'], needs: ['animal'], animal: 'large', saTask: 'Guiding' }); await pick('needs', 'sa'); await p.click(D_ + '[data-a="back"]'); await w(500);
  ok(await need('animal') && !(await need('sa')), 'going back keeps Large service animal');
  await pick('needs', 'sa'); await radio('no'); await next(); ok(await need('animal') && !(await need('sa')) && await ev(() => sheet().stack.at(-1).u.d.saTask) === 'Guiding', 'so does answering no');
  await pick('needs', 'sa'); await p.fill(D_ + '#mobq-satask', 'Alerts'); await radio('medium'); await next(); ok(await need('sa') && !(await need('animal')), 'choosing Service animal replaces Large service animal');
  await pick('dis', 'mobility'); await pick('wc', 'yes'); if (await top() === 'assist-mob') { await card('power'); await next(); }
  ok(await ev(() => !document.querySelector('#device input[data-f="needs"][value="seat"]').disabled), 'NMA-27 AC8, AC9: a small or medium service animal doesn’t block Accessible seat with wheelchair space');
  // No disability: Accessible seat is the option; the service animal question applies only with it (NMA-28, NMA-628 AC1, AC2)
  await open({ cat: 'station' }); ok(await boxes() === 'seat' && /Do you have other needs\?/.test(await txt()), 'NMA-28, NMA-628 AC2: no disability shows Accessible seat only');
  await pick('needs', 'seat'); await card('aid'); await next(); ok(await boxes() === 'seat,sa', 'NMA-628 AC1: with Accessible seat, Service animal is offered');
  await pick('needs', 'sa'); await p.fill(D_ + '#mobq-satask', 'Alerts'); await radio('medium'); await next();
  ok(await need('sa') && await p.locator(D_ + '#pa-mob').count() === 1 && await p.locator(D_ + '#pa-sasm').count() === 1, 'no disability: both rows show'); await axe('no disability with a service animal');
  await save(); ok(await ev(() => { const a = D().assist; return a.cat === 'station' && a.needs.join() === 'seat,sa' && a.sa === 'yes' && a.saSize === 'medium' && a.mob === 'aid' && D().discount.type !== 'pwd'; }), 'no disability: saved with the seat and the service animal, no disability discount');
  await ev(() => goLoc('assist-profile')); await w(400); await pick('needs', 'seat');
  ok(await boxes() === 'seat' && !(await need('sa')) && /Service animal was removed because it needs Accessible seat\./.test(await txt()) && await p.locator(D_ + '.assist-mobrow').count() === 0, 'clearing Accessible seat removes the service animal and says so');
  await open({ cat: 'station', needs: ['seat', 'sa'], mob: 'aid' }); await save(); ok(await top() === 'assist-mob' && await has('saTask'), 'saving with the service animal page unanswered opens it'); await p.click(D_ + '[data-a="back"]'); await w(500);
  await ev(() => { TB.v = 1; VS[1] = makeVS('returning'); Object.assign(D().assist, { cat: 'disability', dis: ['vision'], needs: ['sa'], saTask: 'Alerting', saSize: 'medium' }); goLoc('assist-profile'); }); await w();
  ok(await ev(() => document.querySelector('#device input[data-f="needs"][value="sa"]').checked && document.querySelector('#device #pa-sasm .assist-mobrow__val').innerText === 'Alerting, medium'), 'Profile: a small or medium animal saved earlier shows on the form');
  await ev(() => { D().booking.assist = clone(D().assist); D().booking.assistDone = true; goLoc('assist'); }); await w(400);
  ok(await ev(() => !document.querySelector('#device input[data-f="needs"][value="sa"]')), 'booking: Fare Finder still asks only about a large service animal');
  await open({ cat: 'disability', dis: ['mobility'], wc: 'yes', needs: ['animal'], animal: 'large', saTask: 'Guiding', dev: 'power' });
  ok(await ev(() => document.querySelector('#device input[data-f="needs"][value="seat"]').disabled), 'a large service animal still blocks Accessible seat with wheelchair space');
  await axe('large animal');

  // ---- combined, cleanup and summary ----
  await open({ cat: 'disability', dis: ['mobility'], wc: 'yes', needs: ['seat'], dev: 'power', sa: 'yes', saTask: 'Retrieves items', saSize: 'small' }); await save();
  ok(await ev(() => { const a = D().assist; return a.dev === 'power' && a.sa === 'yes' && a.saSize === 'small' && !a.mob; }), 'both stories in one questionnaire save together');
  await open({ cat: 'station', needs: ['station'], mob: 'aid', sa: 'yes', saTask: 'x', saSize: 'small' }); await save();
  ok(await ev(() => { const a = D().assist; return !a.mob && !a.sa && !a.saTask && !a.saSize; }), 'answers to questions that no longer apply aren’t saved');
  await ev(() => { TB.v = 1; VS[1] = makeVS('assist'); goLoc('profile'); }); await w();
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  console.log('pass', pass, 'fail', fail); await b.close();
})();

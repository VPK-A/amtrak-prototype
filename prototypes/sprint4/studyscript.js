/* =====================================================================
   Testing script (branch figma-make/sprint6-user-testing): the moderator's page, at this prototype's link + #script.
   - The session script from the Search Results User Testing Plan, task by task, with the lines to read.
   - The rider's QR code: it opens this prototype full screen with the scenario set here (rider number, wording,
     price drawer, Sprint 6 flow, savings format, amenities, savings repeat), so any phone opens the right scenario.
   - A control panel. Where the rider's phone can join this artifact's live room (a phone signed in to claude.ai
     with access to the prototype), changes and the script's action buttons reach it at once, and the phone reports
     back what the rider sees: the screen, the train they picked, the total and saving on screen and their ranking.
     A phone opened from a public link can't join, so each action also says what to do on the phone instead.
   Room topics: "scenario" (the settings) and "go" (start, Sprint 6 flow, open or close a study screen), both carry the
   rider number; a phone acts only on its own rider number. Presence: role "console" or "rider", with the readouts.
   ===================================================================== */
const SC = { open: false, base: null, room: null, rider: null, sent: {}, perm: true, conn: false, fail: false, tok: 0 };
const scRoomName = n => `station-${n}`;
const scHashRoom = () => { const m = location.hash.match(/^#script(?:-k(\d+))?$/); if (!m) return null; const n = +(m[1] || 0); return n >= 1 && n <= ST_ROOMS.length ? n : 0; };
const scStore = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
const scRoomApi = () => (window.claude && typeof window.claude.use === 'function') ? window.claude.use('room').catch(() => null) : Promise.resolve(null);
const scScenario = () => ({ r: STUDY.r, w: STUDY.w, p: STUDY.p, m: STUDY.m, fmt: STUDY.fmt, am: STUDY.am, rep: STUDY.rep });
const ST_PAGES = { rank: 'Amenity ranking', words: '4 discount wordings', amen: '3 amenity cards', fmts: '4 savings formats', drw: '2 price drawers' };
const ST_SCREEN = { ff: 'Search', handoff: 'Results', s5trip: 'Trip details', s5fare: 'Accommodations', s5sum: 'Trip summary' };

// ---------- The rider's phone: report what it shows, and take the console's changes ----------
const scNum = el => { if (!el) return ''; const c = el.cloneNode(true); $$('s, .ads-sr-only', c).forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
function scRiderState() {
  const st = nav().sheet && nav().sheet.stack, top = st && st[st.length - 1], dev = $('#device');
  let screen = STUDY.page ? ST_PAGES[STUDY.page] : V().nav && V().nav.cover ? 'Sign in' : top ? (top.s === 'handoff' && top.p && top.p.leg === 'ret' ? 'Return results' : ST_SCREEN[top.s] || 'Booking') : 'Home';
  const pane = dev && $$('.pane', dev).pop();
  const now = pane && scNum($('.s5-ffoot__amt', pane)), was = pane && scNum($('.s5-was', pane));
  if (now) { STUDY.total = now; STUDY.was = was || ''; }
  let trip = '';
  if (STUDY.trip) { try { const t = s5Trips(D().booking, 'dep').list.find(x => x.id === STUDY.trip); if (t) trip = `${t.num || ''} ${t.name}`.trim() + (STUDY.cls ? `, ${STUDY.cls === 'Rooms' ? 'Private room' : STUDY.cls}` : ''); } catch (e) {} }
  const card = dev && ($(`.pane:last-child .s5-trip[data-trip="${STUDY.trip}"] .s5k__callout`, dev) || $('.pane:last-child .s5-trip .s5k__callout', dev));
  const rank = STUDY.rank.map(k => k === 'other' ? `Other${STUDY.other ? ` (${STUDY.other.slice(0, 40)})` : ''}` : (ST_RANK.find(x => x[0] === k) || [, k])[1]);
  return { role: 'rider', r: STUDY.r, screen, trip, total: STUDY.total || '', was: STUDY.was || '', word: card ? scNum(card).slice(0, 80) : '', rank, pts: D().booking.pay === 'points' };
}
let scLastPresence = '';
function scPresence() {
  if (!SC.room || !document.body.classList.contains('st-rider-phone')) return;
  const p = scRiderState(), j = JSON.stringify(p); if (j === scLastPresence) return;
  scLastPresence = j; SC.room.presence(p).catch(() => {});
}
function scApplyScenario(d) {
  if (!d || +d.r !== STUDY.r) return;
  if (/^[ABCD]$/.test(d.w)) STUDY.w = d.w;
  if (['static', 'cart'].includes(d.p)) STUDY.p = TB.s5d = d.p;
  if (/^[ABC]$/.test(d.m)) STUDY.m = d.m;
  if (ST_FMTS.some(x => x[0] === d.fmt)) STUDY.fmt = d.fmt;
  if (ST_AMS.some(x => x[0] === d.am)) STUDY.am = d.am;
  if (['results', 'every'].includes(d.rep)) STUDY.rep = d.rep;
  render();
}
function scGo(d) {
  if (!d || +d.r !== STUDY.r) return;
  if (d.cmd === 'start') return stDoStep(0);
  if (d.cmd === 'module') return stDoStep(ST_STEPS.length - 1);
  if (d.cmd === 'page' && ST_PAGES[d.v]) return stDoStep(ST_STEPS.findIndex(x => x.page === d.v));
  if (d.cmd === 'close') { STUDY.page = null; return render(); }
}
async function scRiderJoin() {
  const base = await scRoomApi(); if (!base) return;
  SC.base = base;
  let room = base;
  if (!STUDY.live) return;
  try { room = await base.join(scRoomName(STUDY.room)); } catch (e) { return; }
  SC.room = room;
  room.on('scenario', m => { if (!m.isMe) scApplyScenario(m.data); });
  room.on('go', m => { if (!m.isMe) scGo(m.data); });
  scLastPresence = ''; scPresence();
}

// ---------- The console (moderator) ----------
const scAct = (cmd, v, label, how) => `<div class="sc-act"><button class="ads-btn ads-btn--sm" type="button" data-sc="${cmd}" data-v="${v || ''}">${label}</button><span class="sc-act__how" data-how="${cmd}:${v || ''}">${how}</span></div>`;
const scQ = s => `<p class="sc-q">“${s}”</p>`;
const scN = s => `<p class="sc-n">${s}</p>`;
const scLive = (k, label) => `<div class="sc-live" data-live="${k}"><span class="sc-live__k">${label}</span><span class="sc-live__v">Not connected. Check the rider’s screen.</span></div>`;
// The on-phone step: the same words the phone's Study steps menu shows
const scHow = n => `On the phone: press and hold the top of the screen until Study steps opens, then tap Next: ${n}.`;
const DONE = 'On the phone: tap Done at the bottom of the screen.';
function scScriptHtml() {
  const rot = stRot(STUDY.r), mods = { A: 'Rooms', B: 'Round trip', C: 'Points' };
  const rows = Array.from({ length: 20 }, (_, i) => { const n = i + 1, x = stRot(n); return `<tr${n === STUDY.r ? ' class="is-cur" aria-current="true"' : ''}><td>${n}</td><td>${x.w}</td><td>${x.p === 'static' ? 'Default' : 'Expandable'}</td><td>${x.m}: ${mods[x.m]}</td></tr>`; }).join('');
  const flow = k => `class="sc-flow${STUDY.m === k ? ' is-cur' : ''}"`;
  return `
  <header class="sc-head"><p class="sc-head__room">Room: ${esc(ST_ROOMS[STUDY.room - 1])}</p><h1>Search results user testing script</h1>
    <p>About 35 minutes per rider. Read the lines in quotation marks as written. ${STUDY.live ? 'Live control is on: the buttons send each step to the rider’s phone when it’s connected; when it isn’t, do the step shown beside the button on the phone.' : 'The rider’s phone isn’t signed in, so the steps marked “On the phone” are done on the phone. Ask for it back for a moment each time.'}</p></header>

  <section class="sc-sec"><h2>Before each rider</h2>
    <ol class="sc-steps"><li>Ask the rider’s boarding time. Continue only if they have at least 40 minutes.</li>
    <li>Set the rider number in the panel. It sets their discount wording, price drawer and Sprint 6 flow from the rotation below.</li>
    <li>Write the rider number, rotation and the rider’s usual class on the notes sheet.</li></ol></section>

  <section class="sc-sec"><h2>Introduction and consent <span>1 min</span></h2>
    ${scQ('Thanks for helping while you wait. This is an early version of the app, so some buttons won’t work. We’re testing the design, not you, so please think out loud. When is your train?')}
    ${scN('Confirm there is time before boarding.')}
    ${scQ('Is it OK if I record audio? You can ask me to stop at any time.')}
    ${scN('Start recording only after a yes. Then show the QR code in the panel.')}
    ${scQ('Please scan this code with your phone’s camera. Don’t tap anything yet; I’ll tell you when.')}
    ${scN('The phone opens full screen on a filled-in search: New York to Washington, today, 1 adult and 1 senior.')}
    ${scLive('screen', 'Rider’s phone')}</section>

  <section class="sc-sec"><h2>Task 1: Scan and compare <span>5 min</span></h2>
    ${scQ('You and your mother, who is 68, are going to Washington today.')}
    ${scQ('When I say go, tap Find trains. Look for 5 seconds, then turn the phone face down.')}
    ${scQ('What do you remember? How do the first two trains differ?')}
    ${scQ('Now turn it back over and tell me what you’re seeing. Please think out loud as you go.')}
    ${scN('For about a minute, watch and listen. Don’t prompt or answer. Log what they mention, in order, the controls they use, and whether they mention the discount line.')}
    ${scQ('Which train gets you there fastest? How can you tell?')}
    ${scQ('Which trains need a change of train?')}
    ${scN('Point at Delayed or a struck-through time on the first card:')}
    ${scQ('What does this mean?')}
    <div class="sc-scroll"><table class="sc-table"><thead><tr><th>Question</th><th>Correct answer on screen</th></tr></thead><tbody>
      <tr><td>First two trains</td><td>93 Northeast Regional is delayed 25 minutes (9:50am, arrives 12:36pm). 125 Northeast Regional leaves 10:35am, arrives 1:15pm, Business sold out. Both $41 in Coach.</td></tr>
      <tr><td>Fastest</td><td>2165 Acela, 2hr 6min, but sold out. Fastest you can book: 125 Northeast Regional, 2hr 40min. Either, with that reasoning.</td></tr>
      <tr><td>Needs a change</td><td>141 Northeast Regional (1 transfer), 8012 Thruway Bus (bus, self-transfer), 449 Lake Shore Limited (2 transfers, overnight)</td></tr>
      <tr><td>Delay</td><td>93 was scheduled 9:25am and now leaves 9:50am. Struck-through times are the old schedule.</td></tr>
    </tbody></table></div></section>

  <section class="sc-sec"><h2>Task 2: Choose <span>3 min</span></h2>
    ${scQ('Pick the train you’d book and tell me why.')}
    ${scN('Skip if running long:')}
    ${scQ('What caught your eye first? Was that the most useful thing?')}
    ${scQ('Is there anything here you’d ignore? Anything missing before you’d choose?')}
    ${scN('If not raised, probe how long the transfer on 141 is, and which discount applies.')}</section>

  <section class="sc-sec"><h2>Task 3: Amenities <span>5 min</span></h2>
    ${scQ('Does your train have Wi-Fi? And a café? Show me where you’d look.')}
    ${scN('Time it (signal: 20 seconds). The path is the train’s name on its card, then Trip details, then the Amenities tab.')}
    ${scLive('screen', 'Rider’s phone')}
    ${scAct('page', 'rank', 'Open the ranking on the phone', scHow('Amenity ranking'))}
    ${scQ('Pick the three that would change which train you book.')}
    ${scLive('rank', 'Their top 3')}
    ${scAct('page', 'amen', 'Show the 3 amenity cards', scHow('3 amenity cards'))}
    ${scQ('Which helps you choose? Which feels too busy?')}
    ${scAct('close', '', 'Close the study screen', DONE)}
    ${scN('Skip if running long: in Trip details, Amenities tab, point to Pet.')}
    ${scQ('What would you expect to do with this?')}</section>

  <section class="sc-sec"><h2>Task 4: The discount wording <span>4 min</span></h2>
    ${scN(`On the results, before any fare is opened. This rider’s cards say wording <b>${STUDY.w}</b>: “${esc(ST_WORD_MENU[STUDY.w])}”. Note whether they’ve mentioned it yet. If not, point to it on their train:`)}
    ${scLive('word', 'On their card')}
    ${scQ('What does this tell you?')}
    ${scQ('Who is the discount for? How much is it?')}
    ${scN('Let the rider answer from the card alone; don’t send them to fare selection yet. Correct: the senior traveler, 10% off the senior’s seat (5% off a room). Wordings C and D show the amount and the percent; A and B don’t.')}
    ${scQ('Do you need to do anything to get it?')}
    ${scQ('What would happen if you tapped it?')}
    ${scN('Let them tap it: it opens Your discounts. Correct: nothing to do, it’s applied automatically. Have them close it and stay on the results.')}
    ${scAct('page', 'words', 'Show the 4 wordings', scHow('4 discount wordings'))}
    ${scN('The 4 versions show the train the rider last tapped a price on (or 125 Northeast Regional), in this rider’s order. Note which version they pick.')}
    ${scQ('Which tells you the most at a glance? Which would you trust?')}
    ${scAct('close', '', 'Close the study screen', DONE)}</section>

  <section class="sc-sec"><h2>Task 5: The price drawer and savings <span>7 min</span></h2>
    ${scN(`Now the saving itself: results show full prices for everyone, and the saving shows at fare selection, in the price drawer beside Continue. This rider has the <b>${ST_DRAWERS[STUDY.p].toLowerCase()}</b>: ${ST_DRAWER_NOTE[STUDY.p].replace(/^F/, 'f')}.`)}
    ${scQ('Go to the point where you’d pay. What will you pay in total, and how sure are you, from 1 to 5?')}
    ${scN('The rider taps a price on their train, which opens Accommodations. Don’t point to the drawer.')}
    ${scLive('total', 'On their screen')}
    ${scN('Record the total they say and whether it matches the screen.')}
    ${scQ('Are you saving anything on this trip? Show me where you see it.')}
    ${scN(STUDY.p === 'cart' ? 'Expandable drawer: note whether they open “Savings applied” without being asked, and what they read inside. If they don’t open it, ask: “What do you think is in here?” Then let them tap it.' : 'Default drawer: note whether they read the struck-through price as the saving, and whether they work out the amount.')}
    ${scQ('How much are you saving? Who is the discount for?')}
    ${scN('Correct: the senior traveler, 10% off the senior’s seat (5% off a room). The saving is the struck-through price minus the price beside Continue. Compare with their screen.')}
    <div class="sc-scroll"><table class="sc-table"><thead><tr><th>Fare</th><th>Full price</th><th>To pay</th><th>Saved</th></tr></thead><tbody>
      <tr><td>Coach on 93 or 125 Northeast Regional</td><td>$82.00</td><td>$77.90</td><td>$4.10</td></tr>
      <tr><td>Business on 93 Northeast Regional</td><td>$158.00</td><td>$150.10</td><td>$7.90</td></tr>
    </tbody></table></div>
    ${scQ('Do you need to do anything to get it?')}
    ${scN('Correct: nothing; it’s applied automatically.')}
    ${scAct('page', 'drw', 'Show the 2 price drawers', scHow('2 price drawers'))}
    ${scN('Both versions show the rider’s own train, class and fare, so both lead to the total above. The order follows the rider number. The version with “Savings applied” opens when tapped.')}
    ${scQ('Which one shows you more clearly what you’re saving? Which would you trust?')}
    ${scQ('Before you tap it: what do you expect to find under ‘Savings applied’?')}
    ${scN('Then let them tap it. Note what they expected and whether the breakdown matched.')}
    ${scAct('close', '', 'Close the study screen', DONE)}
    ${scQ('Would you want to see the saving anywhere else before you pay?')}
    ${scN('If they mention the card’s discount line from Task 4, note whether the drawer’s amount matched what they expected from it.')}</section>

  <section class="sc-sec"><h2>Sprint 6 flow <span>5 min</span></h2>
    ${scAct('module', '', `Start flow ${STUDY.m}: ${mods[STUDY.m]} on the phone`, scHow(`Flow ${STUDY.m}: ${mods[STUDY.m]}`))}
    ${scN('Record whether they complete it and the total they state.')}
    <div ${flow('A')}><h3>A: Rooms</h3>${scQ('You want a private room for 2. Choose a fare and tell me what you’d pay.')}
      ${scN('Rooms are on 19 Crescent (2:15pm, from $345) and 449 Lake Shore Limited (from $573). On the Crescent: Roomette $345, Bedroom $897, Accessible Bedroom $897; Family Room is sold out. A Roomette comes to $327.75 for 2 travelers, 1 room (5% senior saving).')}
      ${scQ('What do you get with this room?')}</div>
    <div ${flow('B')}><h3>B: Round trip</h3>${scQ('You’re coming back on Sunday. Pick a return train.')}
      ${scN('After a departure fare and Continue, the return results open for Sunday, 11/01, with the trip total so far.')}
      ${scQ('What’s the total for both ways?')}${scN('Correct: the total on the Trip summary.')}</div>
    <div ${flow('C')}><h3>C: Points</h3>${scQ('You have Guest Rewards points. Use them for this trip.')}
      ${scN('Pay with points, then Sign in, Sign in, Send code. At Enter code, say: “The code is 1 2 3 4 5 6.” Then Verify and Continue. Results show 12,450 points available.')}
      ${scQ('What happens to your discount if you pay with points?')}${scN('Correct: it still applies; the price shows was and now in points.')}</div>
    ${scLive('total', 'On their screen')}</section>

  <section class="sc-sec"><h2>Wrap-up <span>2 min</span></h2>
    ${scQ('From 1 to 5, how confident are you that you picked the right train? What’s one thing you’d change?')}
    ${scN('Stop the recording and thank the rider.')}
    ${scQ('You can close the page now. The link stops working after the study.')}
    <div class="sc-act sc-act--keep"><button class="ads-btn ads-btn--sm ads-btn--secondary" type="button" data-sc="rider" data-v="1">Next rider</button></div>
    <h3>If the session runs long</h3>
    <ol class="sc-steps"><li>Skip Pet in Task 3.</li><li>Skip the two follow-ups in Task 2.</li><li>Skip “What would happen if you tapped it?” in Task 4.</li><li>Skip the last question in Task 5.</li></ol>
    ${scN('Lower that question’s count when a probe is skipped.')}</section>

  <section class="sc-sec"><h2>Rider rotation</h2>
    ${scN('Each wording is seen by 5 riders, each price drawer by 10 (each wording with both drawers), each flow by 6 or 7. If a session is abandoned, give the next rider the same number.')}
    <div class="sc-scroll"><table class="sc-table sc-rot"><thead><tr><th>Rider</th><th>Wording</th><th>Price drawer</th><th>Sprint 6 flow</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}
function scPickHtml() {
  const busy = n => SC.base ? SC.base.peers().some(p => !p.isMe && p.presence && p.presence.role === 'console' && +p.presence.room === n) : false;
  return `<div class="sc-pick"><h1>Choose your room</h1>
    <p>Each moderator runs riders in their own room, and it remembers your rider number on this computer. With live control on, the link to the rider’s phone stays inside the room, so stations running at the same time don’t affect each other.</p>
    <div class="sc-pick__grid">${ST_ROOMS.map((name, i) => `<a class="sc-pick__room" href="#script-k${i + 1}"><b>${esc(name)}</b>${busy(i + 1) ? '<span>In use</span>' : ''}</a>`).join('')}</div></div>`;
}
function scPanelHtml() {
  const link = stLink(), rot = stRot(STUDY.r);
  const off = ['w', 'p', 'm'].filter(k => STUDY[k] !== rot[k]);
  const seg = (key, opts, label) => `<div class="sc-row"><span id="sc-l-${key}">${label}</span><div class="ads-segmented" role="group" aria-labelledby="sc-l-${key}">${opts.map(([v, l]) => `<button type="button" data-sc="set" data-key="${key}" data-v="${v}" aria-pressed="${STUDY[key] === v}">${l}</button>`).join('')}</div></div>`;
  return `<div class="sc-card"><div class="sc-roomhd"><span>Room</span><b>${esc(ST_ROOMS[STUDY.room - 1])}</b><a href="#script">Change room</a></div><div class="sc-rider"><span>Rider</span><button class="ads-icon-btn" type="button" data-sc="rider" data-v="-1" aria-label="Previous rider">${ic('minus')}</button><b aria-live="polite">${STUDY.r}</b><button class="ads-icon-btn" type="button" data-sc="rider" data-v="1" aria-label="Next rider">${ic('plus')}</button></div>
      <div class="sc-qr" role="img" aria-label="QR code that opens the prototype for rider ${STUDY.r}">${stQrSvg(link)}</div>
      <p class="sc-url">${esc(link)}</p>
      <div class="sc-btns"><button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-sc="copy">Copy link</button><a class="ads-btn ads-btn--secondary ads-btn--sm" href="#">Prototype view</a></div>
      <label class="sc-toggle"><span class="sc-toggle__t"><b>Live control</b><span>Only for a phone signed in to claude.ai with access to the prototype. Off: the rider isn’t signed in.</span></span><span class="ads-switch"><input type="checkbox" role="switch" data-sc="live"${STUDY.live ? ' checked' : ''}><span class="ads-switch__track"></span></span></label>
      ${STUDY.live ? '<p class="sc-conn" id="scConn" role="status"></p>' : ''}</div>
    <div class="sc-card"><h2>Scenario</h2>
      <p class="sc-note">${STUDY.live ? 'Changes go into the QR code, and to the rider’s phone at once when it’s connected.' : 'Changes go into the QR code for the next scan. For a rider already in the prototype, change it on their phone: press and hold the top of the screen, then Rider and scenario settings.'}${off.length ? ` <b>Changed from rider ${STUDY.r}’s rotation.</b>` : ''}</p>
      ${seg('w', ['A', 'B', 'C', 'D'].map(k => [k, k]), `Discount wording on the card (Task 4): “${esc(ST_WORD_MENU[STUDY.w])}”`)}
      ${seg('p', [['static', 'Default'], ['cart', 'Expandable']], 'Price drawer at fare selection (Task 5)')}
      ${seg('m', [['A', 'A: Rooms'], ['B', 'B: Round trip'], ['C', 'C: Points']], 'Sprint 6 flow')}
      <details class="sc-more"${STUDY.fmt !== 'off' || STUDY.am !== 'none' || STUDY.rep !== 'results' ? ' open' : ''}><summary>Other settings, not part of the study</summary>
      <p class="sc-note">Leave these as they are: every rider sees the card as designed, no amenities on the card and the saving in the drawer only.</p>
      ${seg('fmt', ST_FMTS, 'Savings format on the card')}
      ${seg('am', ST_AMS, 'Amenities on the card')}
      ${seg('rep', [['results', 'Drawer only'], ['every', 'Every step']], 'Savings repeat')}</details>
      <div class="sc-btns">${STUDY.live ? '<button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-sc="start">Restart the search</button>' : ''}${off.length ? `<button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-sc="rot">Back to the rotation</button>` : ''}</div></div>`;
}
function scLiveSync() {
  const c = $('#stConsole'); if (!c) return;
  const p = SC.rider && SC.rider.presence;
  const conn = $('#scConn', c);
  if (conn) conn.textContent = SC.fail ? 'This room’s live channel didn’t open. Reload the page to try again; until then, do each step on the phone.' : !SC.room ? 'Live control is off in this view. Riders still get the scenario from the QR code; do each step on the phone.'
    : p ? `Rider ${STUDY.r}’s phone is connected: ${p.screen || 'open'}.` : `Rider ${STUDY.r}’s phone isn’t connected. A phone signed in to claude.ai connects when it opens the code; a public link can’t, so do each step on the phone.`;
  if (conn) conn.classList.toggle('is-on', !!p);
  c.classList.toggle('sc--live', !!p);
  $$('.sc-live', c).forEach(el => {
    const v = $('.sc-live__v', el), k = el.dataset.live; if (!v) return;
    if (!p) { v.textContent = 'Not connected. Check the rider’s screen.'; return; }
    const s = x => typeof x === 'string' ? x : '';
    if (k === 'screen') v.textContent = s(p.screen) + (s(p.trip) ? ` · picked ${s(p.trip)}` : '');
    if (k === 'rank') v.textContent = Array.isArray(p.rank) && p.rank.length ? p.rank.map((x, i) => `${i + 1}. ${s(x)}`).join('  ') : 'Nothing picked yet.';
    if (k === 'word') v.textContent = s(p.word) || 'No card on screen.';
    if (k === 'total') {
      const now = s(p.total), was = s(p.was), n = parseFloat(now.replace(/[^\d.]/g, '')), w = parseFloat(was.replace(/[^\d.]/g, ''));
      const unit = /pts/.test(now) ? ' pts' : '', save = w > n ? (unit ? `${Math.round(w - n).toLocaleString('en-US')} pts` : stMoney(w - n)) : '';
      v.textContent = now ? `Total ${now}${was ? ` (was ${was})` : ''}${save ? ` · saving ${save}` : ''}${s(p.trip) ? ` · ${s(p.trip)}` : ''}` : 'No price on screen yet.';
    }
  });
}
function scRender(full) {
  let c = $('#stConsole');
  if (!c) { c = document.createElement('div'); c.id = 'stConsole'; document.body.appendChild(c); }
  if (!STUDY.room) { c.className = 'sc sc--pick ads-root'; c.innerHTML = scPickHtml(); return; }
  if (!$('.sc-script', c)) { c.className = 'sc ads-root'; c.innerHTML = '<main class="sc-script"></main><aside class="sc-panel" aria-label="QR code and scenario controls"></aside>'; full = true; }
  const fo = document.activeElement && c.contains(document.activeElement) && document.activeElement.dataset.sc ? `${document.activeElement.dataset.sc}|${document.activeElement.dataset.key || ''}|${document.activeElement.dataset.v || ''}` : null;
  c.classList.toggle('sc--off', !STUDY.live);
  if (full) $('.sc-script', c).innerHTML = scScriptHtml();
  $('.sc-panel', c).innerHTML = scPanelHtml();
  if (fo) { const b = $$('[data-sc]', c).find(e => `${e.dataset.sc}|${e.dataset.key || ''}|${e.dataset.v || ''}` === fo); if (b) b.focus(); }
  scLiveSync();
}
function scFindRider() {
  if (!SC.room) { SC.rider = null; return; }
  SC.rider = SC.room.peers().find(p => !p.isMe && p.presence && p.presence.role === 'rider' && +p.presence.r === STUDY.r) || null;
}
async function scSend(topic, data, el) {
  const how = el && el.closest('.sc-act') && $('.sc-act__how', el.closest('.sc-act'));
  if (!SC.room) return false;
  try { await SC.room.emit(topic, data); } catch (e) { if (e && e.code === 'not_permitted') { SC.perm = false; if (how) how.textContent = 'Your access to the prototype can’t send to phones. Do it on the phone.'; } return false; }
  if (how && SC.rider) { how.dataset.sent = '1'; how.textContent = `Sent to rider ${STUDY.r}’s phone.`; }
  return true;
}
const scSendScenario = el => scSend('scenario', scScenario(), el);
async function scConsoleJoin() {
  const tok = ++SC.tok, n = STUDY.room;
  if (!SC.base) {
    SC.base = await scRoomApi();
    if (SC.base) SC.base.onPeers(() => { if (SC.open && !STUDY.room) scRender(); });
  }
  if (tok !== SC.tok) return;
  if (SC.room && SC.room !== SC.base) SC.room.leave().catch(() => {});
  SC.room = null; SC.rider = null; SC.fail = false;
  if (!SC.base) { if (SC.open) scRender(); return; }
  SC.base.presence({ role: 'console', room: n || null }).catch(() => {});
  if (!n || !SC.open || !STUDY.live) { scRender(); return; }
  let room;
  try { room = await SC.base.join(scRoomName(n)); } catch (e) { if (tok === SC.tok) { SC.fail = true; scLiveSync(); } return; }
  if (tok !== SC.tok) return;
  SC.room = room;
  room.presence({ role: 'console', r: STUDY.r }).catch(() => {});
  room.onPeers(ch => {
    if (SC.room !== room) return;
    scFindRider();
    if (ch.joined.some(p => !p.isMe && p.presence && p.presence.role === 'rider' && +p.presence.r === STUDY.r)) scSendScenario();
    scLiveSync();
  });
  scFindRider(); scLiveSync();
}
// Switch to room n (0 = the room picker). Each room remembers its own rider number on this computer.
function scSetRoom(n) {
  if (n === STUDY.room && (SC.room || SC.fail || !n)) return scRender(true);
  STUDY.room = n;
  if (n) { STUDY.live = scStore(`st-live-${n}`) === '1'; stApplyRider(+scStore(`st-room-${n}`) || 1); STUDY.fmt = 'off'; STUDY.am = 'none'; STUDY.rep = 'results'; STUDY.rank = []; STUDY.other = ''; STUDY.trip = null; STUDY.cls = null; }
  scRender(true); scrollTo(0, 0);
  scConsoleJoin();
}
function scOpen() {
  if (SC.open) return;
  SC.open = true; TB.full = false; STUDY.menu = false;
  document.body.classList.remove('view-full', 'st-rider-phone'); document.body.classList.add('st-console');
  SC.room = null; STUDY.room = -1;
  scSetRoom(scHashRoom() || 0);
}
function scClose() { if (!SC.open) return; SC.open = false; SC.tok++; if (SC.room && SC.room !== SC.base) SC.room.leave().catch(() => {}); SC.room = null; SC.rider = null; if (SC.base) SC.base.presence({ role: null, room: null }).catch(() => {}); document.body.classList.remove('st-console'); const c = $('#stConsole'); if (c) c.remove(); render(); }

document.addEventListener('click', e => {
  const el = e.target.closest('#stConsole [data-sc], #stConsole a[href="#"]'); if (!el) return;
  if (el.tagName === 'A') { e.preventDefault(); location.hash = ''; return scClose(); }
  const a = el.dataset.sc, v = el.dataset.v;
  if (a === 'rider') {
    stApplyRider(STUDY.r + +v); STUDY.fmt = 'off'; STUDY.am = 'none'; STUDY.rep = 'results'; STUDY.rank = []; STUDY.other = ''; STUDY.trip = null; STUDY.cls = null;
    scStore(`st-room-${STUDY.room}`, String(STUDY.r));
    if (SC.room) SC.room.presence({ role: 'console', r: STUDY.r }).catch(() => {});
    scFindRider(); scRender(true); if (el.closest('.sc-script')) scrollTo(0, 0); return scSendScenario();
  }
  if (a === 'set') { STUDY[el.dataset.key] = v; if (el.dataset.key === 'p') TB.s5d = v; scRender(['w', 'p', 'm'].includes(el.dataset.key)); return scSendScenario(); }
  if (a === 'rot') { Object.assign(STUDY, stRot(STUDY.r)); TB.s5d = STUDY.p; scRender(true); return scSendScenario(); }
  if (a === 'copy') { const l = stLink(); (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => { el.textContent = 'Copied'; }, () => { el.textContent = 'Select the link to copy'; }); return; }
  if (a === 'start') return scSend('go', { r: STUDY.r, cmd: 'start' }, el);
  if (a === 'module') return scSend('go', { r: STUDY.r, cmd: 'module' }, el);
  if (a === 'page') return scSend('go', { r: STUDY.r, cmd: 'page', v }, el);
  if (a === 'close') return scSend('go', { r: STUDY.r, cmd: 'close' }, el);
  if (a === 'every') { STUDY.rep = v === 'on' ? 'every' : 'results'; scRender(false); scSendScenario().then(() => { if (v === 'on') scSend('go', { r: STUDY.r, cmd: 'start' }, el); else scSend('go', { r: STUDY.r, cmd: 'noop' }, el); }); }
});

// Live control on or off (off by default: the rider's phone isn't signed in). Each room remembers it on this computer.
document.addEventListener('change', e => {
  const el = e.target.closest('#stConsole input[data-sc="live"]'); if (!el) return;
  STUDY.live = el.checked; scStore(`st-live-${STUDY.room}`, STUDY.live ? '1' : '0');
  scRender(true); const t = $('#stConsole input[data-sc="live"]'); if (t) t.focus();
  scConsoleJoin();
});

// After every render: the rider's phone reports what it shows
{
  const _r = render;
  render = function () { _r.apply(this, arguments); if (document.body.classList.contains('st-rider-phone')) setTimeout(scPresence, 0); };
}
// Start-up: #script opens the console; a rider's phone joins the room
window.addEventListener('hashchange', () => { const n = scHashRoom(); if (n === null) { if (SC.open) scClose(); } else if (!SC.open) scOpen(); else scSetRoom(n); });
setTimeout(() => {
  if (scHashRoom() !== null) return scOpen();
  if (document.body.classList.contains('st-rider-phone')) scRiderJoin();
}, 0);

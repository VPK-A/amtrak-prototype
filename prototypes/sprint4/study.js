/* =====================================================================
   Study layer (branch figma-make/sprint6-user-testing): the prototype changes the Search Results User Testing Plan
   asks for, on top of the Sprint 6 prototype. Nothing here changes a business rule: it changes what the trip card says
   about a discount, adds study screens, and sets up the session. See HANDOFF.md, "User testing build".
   - Study settings: discount indicator wording A to D, price drawer at fare selection (default or expandable),
     savings format, savings repeat, amenities on the card. The between-rider settings (wording, price drawer,
     Sprint 6 flow) rotate by rider number.
   - Study screens: amenity ranking, all 4 wordings side by side, the 4 savings formats, the 3 amenity card versions.
   - Session: one search for everyone (New York to Washington, today, 1 adult and 1 senior), signed out.
   - Tester's phone: a QR code that opens the prototype full screen on the rider's phone, with that rider's settings.
   - Study steps (the moderator's menu): press and hold the top of the screen for 1 second (Shift+S on a keyboard), then tap Next.
   ===================================================================== */
// The published prototype's link. The QR code opens this link plus the rider's settings (#full&r=…).
const STUDY_URL = 'https://claude.ai/artifact/XxHvzLSE82ekU3hLWGZX3q';
// The plan's 4 wordings (with its example amounts). On a card, C and D use that card's saving and percent.
const ST_WORDS = { A: 'Discount will be applied to cart', B: 'Senior discount applies', C: 'You save $7.90 with Senior', D: 'Senior: 10% off seats' };
const ST_WORD_NOTE = { A: 'A neutral flag (control)', B: 'The discount named', C: 'The saving in dollars', D: 'The rule in brief' };
// How the menu names each wording: C and D take each train's own amounts
const ST_WORD_MENU = { A: ST_WORDS.A, B: ST_WORDS.B, C: 'You save $[amount] with Senior', D: 'Senior: [percent]% off seats' };
const ST_FMTS = [['off', 'As designed'], ['badge', 'Badge only'], ['wasnow', 'Was/now price'], ['save', 'You save $'], ['pct', '% off']];
const ST_AMS = [['none', 'No amenities'], ['icons', '3 icons'], ['labels', 'Icons with labels']];
const ST_MODS = { A: ['Rooms', 'You want a private room for 2. Choose a fare and tell me what you’d pay.'], B: ['Round trip', 'You’re coming back on Sunday. Pick a return train. What’s the total for both ways?'], C: ['Points', 'You have Guest Rewards points. Use them for this trip. What happens to your discount if you pay with points?'] };
// Amenities, in the order the ranking screen offers them (shuffled per rider) and the order the card shows them
const ST_RANK = [['seat', 'Reserved seats'], ['luggage', 'Checked bags'], ['cafe', 'Café car'], ['lounge', 'Lounge access'], ['wifi', 'Free Wi-Fi'], ['pet', 'Pets allowed'], ['speaker-off', 'Quiet car']];
// The card's top three: the likely top three until the rankings say otherwise (edit here after the first sessions)
const ST_CARD_ORDER = ['wifi', 'cafe', 'speaker-off', 'luggage', 'seat', 'pet', 'lounge'];
const ST_SHORT = { wifi: 'Wi-Fi', cafe: 'Café', 'speaker-off': 'Quiet car', luggage: 'Checked bags', seat: 'Reserved seat', pet: 'Pets', lounge: 'Lounge' };
const ST_SUNDAY = '2026-11-01'; // the Sunday after the prototype's today (Wed, Oct 28)

// Moderator rooms: each station's script page and its riders' phones share one live channel, apart from the others.
// The link carries only the number (-k3), so riders never see a name.
const ST_ROOMS = ['Van', 'Carmee', 'Ginger', 'Kayvan', 'Haig', 'James', 'Amtrak 1', 'Amtrak 2', 'Amtrak 3', 'Amtrak 4'];
const STUDY = { room: 0, live: false, step: 0, r: 1, w: 'A', p: 'static', m: 'A', fmt: 'off', rep: 'results', am: 'none', page: null, rank: [], other: '', menu: false, qr: false, trip: null, cls: null };
// The discount pricing test happens at fare selection (Accommodations), in the price drawer beside Continue. Results
// cards show full prices for everyone. 'static': the default drawer (full price struck through, then the price with
// savings; nothing opens). 'cart': the expandable drawer ("Savings applied" opens to the breakdown by traveler).
const ST_DRAWERS = { static: 'Default drawer', cart: 'Expandable drawer' };
const ST_DRAWER_NOTE = { static: 'Full price struck through beside Continue; nothing opens', cart: '“Savings applied” opens to the breakdown by traveler' };
// The Prototype controls name them the same way
S5_DISC_MODES.forEach(m => { if (ST_DRAWERS[m[0]]) m[1] = `${ST_DRAWERS[m[0]]} at fare selection: ${ST_DRAWER_NOTE[m[0]].replace(/^F/, 'f')}`; });
// Rider n's rotation. The card's discount wording (Task 4) cycles A-D and the Sprint 6 flow A-C. The price drawer
// (Task 5) alternates, and flips every 4 riders, so each wording is seen with both drawers (riders 1-20: 10 default,
// 10 expandable).
const stRot = n => ({ w: 'ABCD'[(n - 1) % 4], p: ((n - 1) + Math.floor((n - 1) / 4)) % 2 ? 'cart' : 'static', m: 'ABC'[(n - 1) % 3] });
const stRotate = (arr, n) => arr.map((_, i) => arr[(i + n - 1) % arr.length]);
const stShuffle = (arr, seed) => { const a = [...arr]; let s = seed * 9301 + 49297; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// The study steps, in the order of the testing script. Whoever holds the phone opens Study steps and taps the
// big Next button; every step is also listed, so one can be repeated or skipped.
const ST_STEPS = [
  { task: 'Task 1', label: () => 'Search ready', go: () => stSession() },
  { task: 'Task 3', label: () => 'Amenity ranking', page: 'rank' },
  { task: 'Task 3', label: () => '3 amenity cards', page: 'amen' },
  { task: 'Task 4', label: () => '4 discount wordings', page: 'words' },
  { task: 'Task 5', label: () => '2 price drawers', page: 'drw' },
  { task: 'Sprint 6', label: () => `Flow ${STUDY.m}: ${ST_MODS[STUDY.m][0]}`, go: () => { STUDY.rep = 'results'; stSession(STUDY.m); } },
];
const stNext = () => STUDY.step + 1 < ST_STEPS.length ? STUDY.step + 1 : -1;
function stDoStep(i) {
  const st = ST_STEPS[i]; if (!st) return;
  STUDY.step = i; STUDY.menu = false; STUDY.qr = false;
  if (st.page) { STUDY.page = st.page; render(); const c = $('#device .st-page [data-st="close-page"]'); if (c) c.focus(); return; }
  st.go();
}
function stApplyRider(n) { STUDY.r = Math.max(1, Math.min(99, n)); Object.assign(STUDY, stRot(STUDY.r)); TB.s5d = STUDY.p; }
// Settings from the link the QR code opens: #full-r3-wC-pcart-mB (each part optional). The published page keeps
// only a plain #name (letters, digits and hyphens), so the parts are joined with hyphens. #full&r=3&w=C… also works.
function stFromHash() {
  const h = location.hash.replace(/^#/, ''); if (!h) return false;
  const q = {}; h.split(/[-&]/).slice(1).forEach(part => { const m = part.match(/^([rwpmfask])=?(.+)$/); if (m) q[m[1]] = m[2]; });
  const n = +q.r;
  if (n) stApplyRider(n);
  if (/^[ABCD]$/.test(q.w || '')) STUDY.w = q.w;
  if (['static', 'cart'].includes(q.p)) STUDY.p = TB.s5d = q.p;
  if (/^[ABC]$/.test(q.m || '')) STUDY.m = q.m;
  if (ST_FMTS.some(x => x[0] === q.f)) STUDY.fmt = q.f;
  if (ST_AMS.some(x => x[0] === q.a)) STUDY.am = q.a;
  if (['results', 'every'].includes(q.s)) STUDY.rep = q.s;
  if (+q.k >= 1 && +q.k <= ST_ROOMS.length) { STUDY.room = +q.k; STUDY.live = true; }
  return /^full\b/.test(h);
}
const stLink = () => `${STUDY_URL || location.href.split('#')[0]}#full-r${STUDY.r}-w${STUDY.w}-p${STUDY.p}-m${STUDY.m}${STUDY.fmt !== 'off' ? `-f${STUDY.fmt}` : ''}${STUDY.am !== 'none' ? `-a${STUDY.am}` : ''}${STUDY.rep !== 'results' ? `-s${STUDY.rep}` : ''}${STUDY.room && STUDY.live ? `-k${STUDY.room}` : ''}`;

// ---------- Session set-up: one search for every rider ----------
function stSession(mod) {
  TB.v = 1; TB.dev = 'iphone'; TB.orient = 'portrait'; TB.s5v = 'f1'; TB.s5c = 'c1'; TB.s5d = STUDY.p; TB.s6bal = 'ok'; TB.s6lvl = 'both'; TB.s6ff = 'later';
  VS[1] = makeVS('guest'); V().toast = null; V().net = 'online';
  STUDY.page = null;
  goLoc('ff');
  const b = D().booking;
  b.from = 'NYP'; b.to = 'WAS'; b.dep = TODAY_S; b.trip = 'ow'; b.ret = null;
  b.pax = { adult: 1, senior: 1, ya: 0, youth: 0, child: 0, infant: 0 };
  if (mod === 'B') { b.trip = 'rt'; b.ret = ST_SUNDAY; }
  render();
}

// ---------- The trip card: discount wording, savings format, amenities ----------
const stMoney = v => `$${(Math.round(v * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
function stTripOf(card) {
  const pane = card.closest('.pane'), ri = pane && pane.dataset.ri, st = nav().sheet && nav().sheet.stack, r = st && ri != null && st[+ri];
  const leg = r && (r.p && r.p.leg === 'ret' || /ret/.test(r.s)) ? 'ret' : 'dep', b = D().booking;
  try { return s5Trips(b, leg).list.find(t => t.id === card.dataset.trip) || null; } catch (e) { return null; }
}
// The discount at the card's lowest class: who it's for, the percent, the party's saving, and the party's total
// The saving at the card's lowest open class, or at `want` (the class the rider picked) when it's open
function stSaving(t, want) {
  const b = D().booking; if (!t || !b.pax) return null;
  const open = Object.entries(t.cls || {}).filter(([, p]) => p != null && p !== Infinity).sort((a, z) => a[1] - z[1]);
  if (!open.length) return null;
  const [cls, price] = open.find(([k]) => k === want) || open[0], pax = paxList(b);
  let save = 0, pct = 0, name = '';
  pax.forEach(x => { const r = s5RuleOf(b, x, cls, t); if (r.pct) { save += (cls === 'Rooms' ? price : price) * r.pct / 100; pct = Math.max(pct, r.pct); name = name || r.label; } });
  const full = cls === 'Rooms' ? price : price * pax.length;
  return save ? { cls, price, name, pct, save, full, net: full - save, n: pax.length } : null;
}
function stWord(w, s) {
  if (w === 'A' || !s) return ST_WORDS.A;
  if (w === 'B') return `${s.name} discount applies`;
  if (w === 'C') return `You save ${stMoney(s.save)} with ${s.name}`;
  return `${s.name}: ${s.pct}% off ${s.cls === 'Rooms' ? 'rooms' : 'seats'}`;
}
function stCallout(el, t, o) {
  const s = stSaving(t, o.cls), fmt = o.fmt || STUDY.fmt, w = o.w || STUDY.w;
  let html, label;
  if (fmt !== 'off' && s) {
    const seats = s.cls === 'Rooms' ? 'room' : `${s.n} traveler${s.n > 1 ? 's' : ''}`;
    if (fmt === 'badge') { html = `<span class="st-badge">${esc(s.name)} discount</span>`; label = `${s.name} discount`; }
    else if (fmt === 'wasnow') { html = `<span class="st-save">${seats}: <s><span class="ads-sr-only">Was </span>${stMoney(s.full)}</s> <b><span class="ads-sr-only">Now </span>${stMoney(s.net)}</b></span>`; label = `${seats}: was ${stMoney(s.full)}, now ${stMoney(s.net)}`; }
    else if (fmt === 'save') { html = `<span class="st-save">You save <b>${stMoney(s.save)}</b></span>`; label = `You save ${stMoney(s.save)}`; }
    else { html = `<span class="st-save"><b>${s.pct}% off</b></span>`; label = `${s.pct}% off`; }
  } else {
    // The plan's wordings, word for word. C and D carry the amounts for this card ($7.90 and 10% are the plan's
    // example), so the saving a rider reads always matches the total they're asked to state.
    label = stWord(w, s); html = `<span>${esc(label)}</span>`;
  }
  el.innerHTML = `${ic('discount', 'ads-icon--sm')}${html}`;
  el.setAttribute('aria-label', `${label}. About your discounts`);
  el.dataset.stWord = fmt !== 'off' && s ? fmt : w;
}
function stAmenOf(t) {
  const has = new Set(['seat', 'luggage', 'wifi', 'pet']);
  if (t.unreserved) has.delete('seat');
  if (t.svc === 'bus') return ['luggage'];
  if (!/Thruway|bus/i.test(t.name)) has.add('cafe');
  if ('Rooms' in (t.cls || {})) has.add('lounge');
  if (/Northeast Regional|Acela/.test(t.name)) has.add('speaker-off');
  return ST_CARD_ORDER.filter(k => has.has(k)).slice(0, 3);
}
function stAmen(card, t, am) {
  $$('.st-amen', card).forEach(e => e.remove());
  if (am === 'none' || !t || card.classList.contains('is-canceled')) return;
  const list = stAmenOf(t), trip = $('.s5k__trip', card); if (!list.length || !trip) return;
  const ul = document.createElement('ul'); ul.className = `st-amen st-amen--${am}`; ul.setAttribute('aria-label', 'Amenities');
  ul.innerHTML = list.map(k => `<li>${ic(k, 'ads-icon--sm')}${am === 'labels' ? `<span>${ST_SHORT[k]}</span>` : `<span class="ads-sr-only">${ST_SHORT[k]}</span>`}</li>`).join('');
  trip.after(ul);
}
function stDecorate(card, o = {}) {
  const t = o.trip || stTripOf(card); if (!t) return;
  const call = $('.s5k__callout', card); if (call) stCallout(call, t, o);
  stAmen(card, t, o.am || STUDY.am);
}
// Savings on every step (setting "Savings repeat"): a line at the top of Accommodations and the Trip summary
function stStepSave(dev) {
  $$('.st-step-save', dev).forEach(e => e.remove());
  if (STUDY.rep !== 'every') return;
  $$('.pane', dev).forEach(p => {
    const ri = p.dataset.ri, st = nav().sheet && nav().sheet.stack, r = st && st[+ri]; if (!r || !/^s5(fare|sum)/.test(r.s)) return;
    const was = $('.s5-ffoot .s5-was, .s5-was', p), body = $('.pane__body', p); if (!body) return;
    const b = D().booking, name = (s5DiscList(b, b.pay === 'points')[0] || [''])[0]; if (!name) return;
    const num = el => { if (!el) return NaN; const c = el.cloneNode(true); $$('s, .ads-sr-only', c).forEach(x => x.remove()); return parseFloat(c.textContent.replace(/[^\d.]/g, '')); };
    const amt = was ? parseFloat(was.textContent.replace(/[^\d.]/g, '')) - num($('.s5-ffoot__amt', p)) : NaN;
    const txt = amt > 0 ? `You save <b>${stMoney(amt)}</b> with ${esc(name)} on this trip.` : `Your ${esc(name)} discount is included in your total.`;
    const d = document.createElement('p'); d.className = 'st-step-save'; d.innerHTML = `${ic('discount', 'ads-icon--sm')}<span>${txt}</span>`;
    body.prepend(d);
  });
}
// The study build is unbranded: the few places the prototype names Amtrak say something neutral instead
const ST_UNBRAND = [[/Amtrak Cascades/g, 'Cascades'], [/Contact Amtrak/g, 'Contact us'], [/an Amtrak agent/g, 'an agent'], [/Amtrak employee/g, 'Employee'], [/Amtrak can’t/g, 'we can’t'], [/every class Amtrak offers/g, 'every class we offer'], [/Amtrak trains/g, 'Trains'], [/\bAmtrak\b/g, 'Rail']];
function stUnbrand(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (/Amtrak/.test(n.nodeValue)) n.nodeValue = ST_UNBRAND.reduce((s, [re, to]) => s.replace(re, to), n.nodeValue);
  $$('[aria-label*="Amtrak"], [title*="Amtrak"], [alt*="Amtrak"]', root).forEach(e => ['aria-label', 'title', 'alt'].forEach(a => { const v = e.getAttribute(a); if (v && /Amtrak/.test(v)) e.setAttribute(a, ST_UNBRAND.reduce((s, [re, to]) => s.replace(re, to), v)); }));
}

// ---------- Study screens ----------
function stSampleCard(o) {
  const b = D().booking, res = s5Trips(b, 'dep'), all = s5Sorted(res.list), ctx = s5Ctx(b, all);
  // The rider's own train (the last departure they opened a fare on), so the savings match what they saw.
  // Before they choose, or if it has no saving to show, 125 Northeast Regional ($41 Coach).
  const mine = STUDY.trip && all.find(x => x.id === STUDY.trip);
  const t = (mine && stSaving(mine) ? mine : null) || all.find(x => x.id === 't4') || all.find(x => !x.status || x.status === 'ok');
  return { html: s5FigCard(t, res, b, ctx), t };
}
function stPageHtml() {
  const pg = STUDY.page, close = `<button class="ads-icon-btn" type="button" data-st="close-page" aria-label="Close">${ic('close')}</button>`;
  const shell = (title, lede, body) => `<section class="st-page" role="dialog" aria-modal="true" aria-labelledby="st-page-t"><div class="st-page__bar"><span class="st-page__spacer"></span><h2 id="st-page-t">${title}</h2>${close}</div><div class="st-page__body">${lede ? `<p class="st-page__lede">${lede}</p>` : ''}${body}</div><div class="st-page__foot"><button class="ads-btn ads-btn--block st-page__done" type="button" data-st="close-page">Done</button></div></section>`;
  if (pg === 'rank') {
    const items = stShuffle(ST_RANK, STUDY.r), sel = STUDY.rank;
    const done = sel.length === 3 ? `<div class="st-rank__done" role="status"><b>Rider ${STUDY.r}:</b> ${sel.map((k, i) => `${i + 1}. ${k === 'other' ? `Other${STUDY.other ? ` (${esc(STUDY.other)})` : ''}` : ST_RANK.find(x => x[0] === k)[1]}`).join(' · ')}</div>` : '';
    return shell('What matters to you?', 'Pick the three that would change which train you book. Tap them in order of importance.',
      `<ul class="st-rank">${items.concat([['other', 'Other']]).map(([k, l]) => { const i = sel.indexOf(k); return `<li><button type="button" data-st="rank" data-k="${k}" aria-pressed="${i >= 0}">${k === 'other' ? ic('plus', 'ads-icon--sm') : ic(k)}<span>${l}</span>${i >= 0 ? `<span class="st-rank__n" aria-label="choice ${i + 1}">${i + 1}</span>` : ''}</button></li>`; }).join('')}</ul>${sel.includes('other') ? `<div class="ads-field st-rank__other"><label class="ads-field__label" for="st-other">Other</label><div class="ads-control"><input id="st-other" data-st="other" value="${esc(STUDY.other)}" autocomplete="off"></div></div>` : ''}${done}`);
  }
  const { html, t } = stSampleCard();
  const card = (label, attrs) => `<li><span class="st-cmp__label">${label}</span><ul class="s5-list s5-list--fig" ${attrs}>${html}</ul></li>`;
  if (pg === 'drw') return shell('Price drawers', 'Your fare, shown 2 ways at the bottom of the screen.', `<ul class="st-cmp st-drws">${stRotate(['static', 'cart'], STUDY.r).map((p, i) => `<li><span class="st-cmp__label">Version ${i + 1}</span>${stDrawer(p)}</li>`).join('')}</ul>`);
  if (pg === 'words') return shell('Discount messages', 'The same train, with 4 ways to say a discount applies.', `<ul class="st-cmp">${stRotate(['A', 'B', 'C', 'D'], STUDY.r).map((w, i) => card(`Version ${i + 1}`, `data-st-o='{"w":"${w}","fmt":"off","am":"none"}'`)).join('')}</ul>`);
  if (pg === 'fmts') return shell('Ways to show savings', 'The same fare, shown 4 ways.', `<ul class="st-cmp">${stRotate(['badge', 'wasnow', 'save', 'pct'], STUDY.r).map((f, i) => card(`Version ${i + 1}`, `data-st-o='{"fmt":"${f}","am":"none"}'`)).join('')}</ul>`);
  if (pg === 'amen') return shell('Trip card versions', 'The same train, with 3 levels of amenity detail.', `<ul class="st-cmp">${stRotate(['none', 'icons', 'labels'], STUDY.r).map((a, i) => card(`Version ${i + 1}`, `data-st-o='{"am":"${a}","fmt":"off"}'`)).join('')}</ul>`);
  return '';
}
// Task 5's comparison: the rider's own fare (the last departure fare they opened, or 125 Northeast Regional in Coach)
// drawn by the real Accommodations screen in each drawer, so both versions add up to the total they just saw.
// Only the drawer and price row are shown; Continue is inert and the expandable drawer opens on tap.
function stFareRoute() {
  const st = nav().sheet && nav().sheet.stack, mine = st && [...st].reverse().find(r => r.s === 's5fare' && r.p && r.p.leg !== 'ret');
  if (mine) return mine;
  const { t } = stSampleCard(), cls = t.id === STUDY.trip && STUDY.cls && t.cls[STUDY.cls] != null ? STUDY.cls : Object.entries(t.cls).filter(([, p]) => p != null && p !== Infinity).sort((a, z) => a[1] - z[1])[0][0];
  return { s: 's5fare', p: { leg: 'dep', trip: t.id, cls }, u: {} };
}
function stDrawer(mode) {
  const keep = TB.s5d, open = s5().savOpen; let foot = '';
  try { TB.s5d = mode; s5().savOpen = false; foot = (SCR.s5fare(stFareRoute(), 0) || {}).foot || ''; } catch (e) { foot = ''; } finally { TB.s5d = keep; s5().savOpen = open; }
  foot = foot.replace(/ data-a="[^"]*"/g, '').replace(/<button class="ads-btn([^"]*)" type="button"/g, '<button class="ads-btn$1" type="button" tabindex="-1" aria-disabled="true"');
  return `<div class="pane--s5 pane--s6acc st-drw" data-mode="${mode}"><div class="pane__foot ads-actionfooter">${foot}</div></div>`;
}
// Opening a comparison drawer must not open the rider's real one
window.addEventListener('toggle', e => { if (e.target.closest && e.target.closest('.st-page')) e.stopImmediatePropagation(); }, true);
function stPage(dev) {
  $$('.st-page', dev).forEach(e => e.remove());
  if (!STUDY.page) return;
  // On the device itself, above every sheet and dialog layer, so nothing underneath can take a tap
  dev.insertAdjacentHTML('beforeend', stPageHtml());
  const pg = $('.st-page', dev), { t } = STUDY.page === 'rank' ? {} : stSampleCard();
  $$('[data-st-o]', pg).forEach(ul => { const o = JSON.parse(ul.dataset.stO); $$('.s5-trip', ul).forEach(c => stDecorate(c, Object.assign({ trip: t, cls: t.id === STUDY.trip ? STUDY.cls : null }, o))); });
  $$('.s5-trip button, .s5-trip a', pg).forEach(e => e.setAttribute('tabindex', '-1'));
}

// ---------- Render: decorate after every render ----------
const _stRender = render;
render = function () {
  _stRender.apply(this, arguments);
  const dev = $('#device'); if (!dev) return;
  dev.classList.toggle('is-full', !!TB.full);
  $$('.s5-trip[data-trip]', dev).forEach(c => { if (!c.closest('.st-page')) stDecorate(c); });
  stStepSave(dev);
  stPage(dev);
  stUnbrand(dev);
  stMenuSync();
};

// ---------- The study menu (note-taker) and the tester's phone QR code ----------
function stSeg(key, opts, label) {
  return `<div class="st-menu__row"><span id="st-l-${key}">${label}</span><div class="ads-segmented" role="group" aria-labelledby="st-l-${key}">${opts.map(([v, l]) => `<button type="button" data-st="set" data-key="${key}" data-v="${v}" aria-pressed="${STUDY[key] === v}">${l}</button>`).join('')}</div></div>`;
}
function stQrSvg(text) {
  try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; }
}
function stMenuHtml() {
  const rot = stRot(STUDY.r), mod = ST_MODS[STUDY.m];
  if (STUDY.qr) {
    const link = stLink();
    return `<div class="st-menu__head"><h2 id="st-menu-t">Tester’s phone</h2><button class="ads-icon-btn" type="button" data-st="close" aria-label="Close">${ic('close')}</button></div>
      <p class="st-menu__note">The rider scans this code with their phone’s camera. It opens the prototype full screen with rider ${STUDY.r}’s settings.</p>
      <div class="st-menu__row"><span>Rider</span><div class="st-rider"><button class="ads-icon-btn" type="button" data-st="rider" data-d="-1" aria-label="Previous rider">${ic('minus')}</button><b aria-live="polite">${STUDY.r}</b><button class="ads-icon-btn" type="button" data-st="rider" data-d="1" aria-label="Next rider">${ic('plus')}</button></div></div>
      <p class="st-rot">Discount wording <b>${STUDY.w}</b> (“${esc(ST_WORD_MENU[STUDY.w])}”) · Price drawer <b>${ST_DRAWERS[STUDY.p].replace(' drawer', '').toLowerCase()}</b> · Sprint 6 flow <b>${STUDY.m}: ${mod[0]}</b></p>
      <div class="st-qr"><div class="st-qr__code" role="img" aria-label="QR code for rider ${STUDY.r}">${stQrSvg(link)}</div><p class="st-qr__url">${esc(link)}</p>
      ${STUDY_URL ? '' : '<p class="st-qr__warn">This copy isn’t the published prototype, so the code opens this page’s own address.</p>'}
      <div class="st-menu__btns" style="width:100%"><button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-st="copy">Copy link</button><button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-st="to-menu">Study steps</button></div></div>`;
  }
  const nx = stNext(), done = i => i <= STUDY.step;
  return `<div class="st-menu__head"><h2 id="st-menu-t">Study steps</h2><button class="ads-icon-btn" type="button" data-st="close" aria-label="Close">${ic('close')}</button></div>
    <p class="st-menu__note">Rider ${STUDY.r}. For the moderator: riders don’t see this.</p>
    ${nx >= 0 ? `<button class="st-next" type="button" data-st="step" data-i="${nx}"><span class="st-next__k">Next · ${ST_STEPS[nx].task}</span><span class="st-next__l">${esc(ST_STEPS[nx].label())}</span>${ST_STEPS[nx].note ? `<span class="st-next__n">${ST_STEPS[nx].note}</span>` : ''}${ic('chevron-right', 'st-next__i')}</button>` : `<p class="st-next st-next--done" role="status">All steps done for rider ${STUDY.r}.</p>`}
    <h3>All steps</h3>
    <ol class="st-steps">${ST_STEPS.map((st, i) => `<li><button type="button" data-st="step" data-i="${i}"${i === nx ? ' aria-current="step"' : ''}><span class="st-steps__n" aria-hidden="true">${done(i) ? ic('check', 'ads-icon--sm') : i + 1}</span><span class="st-steps__t"><small>${st.task}${done(i) ? ' · done' : ''}</small>${esc(st.label())}</span></button></li>`).join('')}</ol>
    <div class="st-menu__btns" style="margin-top:12px"><button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-st="show-qr">${ic('qr-code', 'ads-icon--sm')} Rider’s QR code</button></div>
    <details class="st-more"><summary>Rider and scenario settings</summary>
    <div class="st-menu__row"><span>Rider</span><div class="st-rider"><button class="ads-icon-btn" type="button" data-st="rider" data-d="-1" aria-label="Previous rider">${ic('minus')}</button><b aria-live="polite">${STUDY.r}</b><button class="ads-icon-btn" type="button" data-st="rider" data-d="1" aria-label="Next rider">${ic('plus')}</button></div></div>
    <p class="st-rot">Rider ${STUDY.r}’s rotation: wording <b>${rot.w}</b>, price drawer <b>${ST_DRAWERS[rot.p].replace(' drawer', '').toLowerCase()}</b>, Sprint 6 flow <b>${rot.m}</b>. Changing the rider applies it and starts the steps again.</p>
    ${stSeg('w', ['A', 'B', 'C', 'D'].map(k => [k, k]), `Discount wording: “${esc(ST_WORD_MENU[STUDY.w])}”`)}
    ${stSeg('p', [['static', ST_DRAWERS.static], ['cart', ST_DRAWERS.cart]], 'Price drawer at fare selection')}
    ${stSeg('m', [['A', 'A: Rooms'], ['B', 'B: Round trip'], ['C', 'C: Points']], 'Sprint 6 flow')}
    ${stSeg('fmt', ST_FMTS, 'Savings format on the card')}
    ${stSeg('am', ST_AMS, 'Amenities on the card')}
    ${stSeg('rep', [['results', 'On results only'], ['every', 'On every step']], 'Savings repeat')}
    <p class="st-menu__note">Flow ${STUDY.m} script: “${esc(mod[1])}”</p></details>`;
}
function stMenuSync() {
  let m = $('#stMenu');
  if (!STUDY.menu) { if (m) m.hidden = true; return; }
  if (!m) { m = document.createElement('div'); m.id = 'stMenu'; m.className = 'st-menu ads-root'; document.body.appendChild(m); }
  const focus = document.activeElement && m.contains(document.activeElement) ? document.activeElement.dataset.st + '|' + (document.activeElement.dataset.v || document.activeElement.dataset.d || '') : null;
  m.dataset.theme = TB.theme; m.hidden = false;
  const more = $('.st-more', m), wasOpen = more ? more.open : false;
  m.innerHTML = `<div class="st-menu__panel" role="dialog" aria-modal="true" aria-labelledby="st-menu-t">${stMenuHtml()}</div>`;
  if (wasOpen && $('.st-more', m)) $('.st-more', m).open = true;
  const back = focus && $$('[data-st]', m).find(e => e.dataset.st + '|' + (e.dataset.v || e.dataset.d || '') === focus);
  (back || $('.st-next', m) || $('[data-st="close"]', m)).focus();
}
function stOpenMenu(qr) { STUDY.menu = true; STUDY.qr = !!qr; stMenuSync(); }
function stCloseMenu() { STUDY.menu = false; STUDY.qr = false; stMenuSync(); const f = $('#stFab'); if (f && !document.body.classList.contains('view-full')) f.focus(); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-st]'); if (!el) return;
  const a = el.dataset.st;
  if (a === 'close') return stCloseMenu();
  if (a === 'to-menu') { STUDY.qr = false; return stMenuSync(); }
  if (a === 'show-qr') { STUDY.qr = true; return stMenuSync(); }
  if (a === 'rider') { stApplyRider(STUDY.r + +el.dataset.d); STUDY.rank = []; STUDY.other = ''; STUDY.step = 0; STUDY.trip = null; STUDY.cls = null; return render(); }
  if (a === 'step') return stDoStep(+el.dataset.i);
  if (a === 'set') { STUDY[el.dataset.key] = el.dataset.v; if (el.dataset.key === 'p') TB.s5d = el.dataset.v; return render(); }
  if (a === 'page') { STUDY.page = el.dataset.v; STUDY.menu = false; render(); const c = $('#device .st-page [data-st="close-page"]'); if (c) c.focus(); return; }
  if (a === 'close-page') { STUDY.page = null; return render(); }
  if (a === 'start') { STUDY.menu = false; return stSession(); }
  if (a === 'module') { STUDY.menu = false; return stSession(STUDY.m); }
  if (a === 'rank') { const k = el.dataset.k, s = STUDY.rank, i = s.indexOf(k); if (i >= 0) s.splice(i, 1); else if (s.length < 3) s.push(k); render(); const btn = $(`#device .st-page [data-st="rank"][data-k="${k}"]`); if (btn) btn.focus(); return; }
  if (a === 'copy') { const l = stLink(); (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => { el.textContent = 'Copied'; }, () => { el.textContent = 'Select the link to copy'; }); return; }
});
// Remember the departure train the rider picks a fare on; the comparison screens show that train
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#device [data-a="s5-fare"][data-trip]'); if (!b) return;
  const pane = b.closest('.pane'), ri = pane && pane.dataset.ri, st = nav().sheet && nav().sheet.stack, r = st && ri != null && st[+ri];
  if (!(r && (r.p && r.p.leg === 'ret' || /ret/.test(r.s)))) { STUDY.trip = b.dataset.trip; STUDY.cls = b.dataset.cls || null; }
}, true);
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.st === 'other') STUDY.other = e.target.value; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && STUDY.menu) { e.preventDefault(); return stCloseMenu(); }
  if (e.key === 'Escape' && STUDY.page && !STUDY.menu) { e.preventDefault(); STUDY.page = null; return render(); }
  if (e.shiftKey && (e.key === 'S' || e.key === 's') && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) { e.preventDefault(); stOpenMenu(false); }
});
// Press and hold the screen title (or the study page title) for 1 second
{
  // A bar fills across the top while holding, so it's clear something is happening and how long to keep holding
  let t = null, t2 = null, x0 = 0, y0 = 0;
  const bar = document.createElement('div'); bar.id = 'stHold'; bar.className = 'st-hold'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<span class="st-hold__fill"></span><span class="st-hold__t">Keep holding for study steps</span>'; document.body.appendChild(bar);
  const cancel = () => { clearTimeout(t); clearTimeout(t2); t = t2 = null; bar.classList.remove('is-on'); };
  document.addEventListener('pointerdown', e => {
    // The top of the screen: the title bar on any screen, or anywhere in the top band of the device
    const dev = $('#device'); if (STUDY.menu || !dev || !dev.contains(e.target)) return;
    const top = e.clientY - dev.getBoundingClientRect().top, band = TB.full ? 72 : 110;
    if (top > band && !e.target.closest('#device .ads-navbar, #device .ads-sheet-header, #device .app-home__hi, #device .st-page__bar, #device .navbar, #device header, #device .s5-hdr')) return;
    x0 = e.clientX; y0 = e.clientY; cancel();
    t2 = setTimeout(() => bar.classList.add('is-on'), 200);
    t = setTimeout(() => { cancel(); if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) {} stOpenMenu(false); }, 1000);
  });
  document.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
  // Not on scroll: the results list can scroll by itself while a finger is held still. A drag moves the pointer (or cancels it on touch).
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, cancel, true));
  document.addEventListener('contextmenu', e => { if (e.target.closest('#device .ads-navbar, #device .ads-sheet-header, #device .st-page__bar')) e.preventDefault(); });
}
// The moderator's switcher: a button that surfaces the QR code, and the same in the prototype controls
{
  const fab = document.createElement('button');
  fab.type = 'button'; fab.id = 'stFab'; fab.className = 'st-fab'; fab.innerHTML = `${ic('menu')}Study steps`;
  fab.addEventListener('click', () => stOpenMenu(false));
  document.body.appendChild(fab);
  const ctl = $('#protoCtl .ctl__title');
  if (ctl) ctl.insertAdjacentHTML('afterend', `<div class="st-ctl"><p><b>User testing.</b> Rider settings, study screens and the QR code for the rider’s phone.</p><button class="ads-btn ads-btn--sm ads-btn--block" type="button" id="stCtlQr">Show QR code for the tester’s phone</button><button class="ads-btn ads-btn--secondary ads-btn--sm ads-btn--block" type="button" id="stCtlMenu">Study steps</button><a class="ads-btn ads-btn--secondary ads-btn--sm ads-btn--block" href="#script">Testing script and control panel</a></div>`);
  if ($('#stCtlQr')) $('#stCtlQr').addEventListener('click', () => stOpenMenu(true));
  if ($('#stCtlMenu')) $('#stCtlMenu').addEventListener('click', () => stOpenMenu(false));
}
// Light only: the study doesn't follow the phone's dark setting and has no Appearance control (boot.js would
// otherwise start from prefers-color-scheme)
Object.defineProperty(TB, 'theme', { get: () => 'light', set() {}, enumerable: true });
{ const seg = $('#tbTheme'), grp = seg && seg.closest('.ctl__group'); if (grp) grp.hidden = true; } // hidden, not removed: boot.js still wires it

// The end of a trip: the Trip summary is the last screen. It thanks the rider, shows the trip they chose and leads
// nowhere else (no Back, no handoff note); the moderator moves on from the Study steps menu.
{
  const sum = SCR.s5sum;
  SCR.s5sum = (r, ri) => {
    V().toast = null; // the screen itself says the trip is done; the cart toast would cover the trip cards
    const o = sum(r, ri), t = document.createElement('template');
    t.innerHTML = o.body;
    t.content.querySelectorAll('.handoff, .ads-alert, .s5-s6tag, .s6-tag').forEach(el => el.remove());
    t.content.querySelectorAll('[data-a="info"]').forEach(el => el.remove()); // the Details links would open another screen
    o.body = `<div class="st-thanks" role="status">${ic('check-circle')}<h3 class="st-thanks__t">Thank you for testing</h3><p class="st-thanks__p">That’s the end of this trip. Here’s what you chose. Please hand the phone back to your moderator.</p></div>${t.innerHTML}`;
    o.cls = `${o.cls || ''} pane--stdone`; o.trail = ''; o.noClose = true;
    return o;
  };
}

// Start-up: a rider's phone (a small touch screen, or a link from the QR code) opens full screen on the session search
{
  const viaLink = stFromHash();
  const phone = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
  if (viaLink || phone) document.body.classList.add('st-rider-phone');
  // Full screen by default everywhere; on the laptop the exit button leads back to the reviewer view
  if (!/^#script/.test(location.hash)) TB.full = true;
  setTimeout(() => stSession(), 0); // after boot.js wires the toolbar and the device
}

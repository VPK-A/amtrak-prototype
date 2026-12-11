/* Sprint 4 prototype: shared interaction system (all versions).
   Navigation levels:
     1. Tabs switch between top-level destinations (no transition).
     2. Inside a flow, a detail screen is pushed; Back returns one level.
     3. A contained task (booking, Account, Inbox) is a modal sheet: Close at its root; Back on deeper
        screens, plus Close, which ends the whole flow.
     4. Supporting information (explanations, policies, help) is a secondary sheet over the task. The task
        stays visible, dimmed and inactive. A further level opens inside the same sheet with Back; sheets
        never stack. Closing restores the exact step, selections and scroll position.
   Focused input: on iPhone, station search grows out of the field that was tapped. The search field leads,
   with Back inside it; results follow. Choosing a station returns it to the task. */

// ---------- Supporting information content ----------
const INFO = {
  codes: {
    title: 'About coupon and promotion codes',
    body: () => `<p>Promo codes have 4 letters or numbers. Coupon codes have 14 and can give a percentage or dollar amount off, or a free companion.</p><p>Each code has a type, benefit, expiry date and its own restrictions, and most can’t be combined with other discounts. We check the code against your train, dates and travelers when you find trains.</p><p>Codes can’t be used when you pay with points, for TripLink Corporate bookings or for Pass Rider travel.</p><p class="info-draft">Prototype: promo codes to try are ${PROMO_CODES.map(c => `${c.code} (${c.benefit})`).join(', ')}.</p>`
  },
  'youth-alone': {
    title: 'Traveling alone?',
    body: () => `<p>A youth needs an adult or senior on the same booking in the app.</p><p class="info-draft">The Unaccompanied Minors policy will be added here from AEM.</p>${q(10)}`
  },
  // Accessible travel information (NMA-621) has no defined content: placeholders only, no invented copy
  'accessible-seats': { title: 'Accessible seats', body: () => `<div class="info-pending"><b>About accessible seats</b><span>Content pending</span></div>${snote('Content will come from AEM (NMA-621).')}<p>${infoLink('accessible-travel', 'About accessible travel', 'push')}</p>` },
  'station-assistance': { title: 'Station assistance', body: () => `<div class="info-pending"><b>About station assistance</b><span>Content pending</span></div>${snote('Content will come from AEM (NMA-621).')}<p>${infoLink('accessible-travel', 'About accessible travel', 'push')}</p>` },
  'wheelchair-space': { title: 'Wheelchair space', body: () => `<div class="info-pending"><b>About wheelchair space</b><span>Content pending</span></div>${snote('Content will come from AEM (NMA-621).')}<p>${infoLink('accessible-travel', 'About accessible travel', 'push')}</p>` },
  'service-animals': {
    title: 'Service animals',
    body: () => `<div class="info-art" aria-hidden="true">${ic('service-dog')}</div><div class="info-pending"><b>Service animal information</b><span>Content pending</span></div>${snote('Service animal information content will come from AEM (NMA-621). The service animal questions themselves are NMA-628, in Profile.')}<p>${infoLink('accessible-travel', 'About accessible travel', 'push')}</p>`
  },
  'accessible-travel': {
    title: 'Accessible travel',
    body: () => `<div class="info-pending"><b>Accessible travel with Amtrak</b><span>Content pending</span></div>${snote('Accessible travel content will come from AEM.')}`
  },
  rules: { title: 'Discount rules', body: () => SCR.rules().body }
};
// Topics with a parameter: coupon details (NMA-697) and station details (NMA-600 S4)
function infoTopic(topic) {
  const [k, arg] = topic.split(':');
  if (k === 'coupon') return couponInfo(arg);
  if (k === 'station') return stationInfo(arg);
  return INFO[topic];
}
// Station details (NMA-600 S4): a separate control, because tapping a station chooses it (S2). The details
// page itself is NMA-604, outside Sprint 4, so only the data the app already has is shown (Q3).
function stationInfo(code) {
  const s = ST[code]; if (!s) return { title: 'Station', body: () => '' };
  return { title: `${s.city}, ${s.st}`, body: () => { const g = typeof geoOf === 'function' ? geoOf(code) : null; /* Facility, Street address, Parking: sample data kept with the map (Figma ST.21) */ return `<dl class="cpn-dl stinfo-dl"><dt>Station</dt><dd>${esc(s.name)}</dd>${g ? `<dt>Facility</dt><dd>${esc(STATION_TYPES[g.type].label)}</dd>` : ''}<dt>Code</dt><dd>${s.code}</dd>${g && g.address ? `<dt>Street address</dt><dd>${esc(g.address.split(',')[0])}</dd>` : ''}<dt>City</dt><dd>${esc(s.city)}, ${esc(s.state)}</dd><dt>ZIP code</dt><dd>${s.zip}</dd>${s.aliases.length ? `<dt>Also known as</dt><dd>${esc(s.aliases.join(', '))}</dd>` : ''}${s.tag ? `<dt>Service</dt><dd>${esc(s.tag)} only</dd>` : ''}${g && g.parking ? `<dt>Parking</dt><dd>${esc(g.parking)}</dd>` : ''}</dl>${snote('The station details page isn’t part of Sprint 4. Hours, accessibility and amenities content is pending; facility, street address and parking are sample data.')}${q(3)}`; } };
}
// A link that opens supporting information (or, inside the sheet, goes one level deeper)
function infoLink(topic, label, mode = 'open') {
  return `<button class="ads-link ads-link--sm linkbtn" type="button" data-a="${mode === 'push' ? 'info-push' : 'info'}" data-topic="${topic}">${label}</button>`;
}

// ---------- The sheet ----------
function openInfo(topic, returnFocus, silent) {
  nav().info = { stack: [topic], returnFocus: returnFocus || `[data-topic="${topic}"]` };
  pendingFocus = 'title'; if (!silent) render();
}
function renderInfo(o, covered) {
  const topic = o.stack[o.stack.length - 1], t = infoTopic(topic), depth = o.stack.length;
  const full = v1() && topic === 'rules', dlg = v1() && !IPAD() && (!!t.dlg || topic.startsWith('station:') || topic.startsWith('coupon:') || ['youth-alone', 'accessible-seats', 'station-assistance', 'wheelchair-space', 'service-animals', 'accessible-travel'].includes(topic)); // also TR.3, AS.6 // master gallery ST.5: station details are a centered dialog
   // master gallery RL.1: Discount rules is a full-height sheet with Back and Close
  const back = full && depth <= 1 ? `<button class="ads-icon-btn ads-icon-btn--sm ads-icon-btn--round" type="button" data-a="info-close" aria-label="Back">${ic('chevron-left', 'ads-icon--sm')}</button>` : depth > 1 ? `<button class="ads-navbar__btn" type="button" data-a="info-back" aria-label="Back to ${esc(infoTopic(o.stack[depth - 2]).title)}">${ic('chevron-left')}<span>Back</span></button>` : '';
  return `<div class="info-layer" ${covered ? 'inert' : ''}><div class="info-scrim" data-a="info-close" aria-hidden="true"></div><div class="info-sheet${full ? ' info-sheet--full' : ''}${dlg ? ' info-sheet--dlg' : ''}${t.cls ? ' ' + t.cls : ''}" role="dialog" aria-modal="true" aria-labelledby="info-t">${IPAD() ? '' : '<span class="ads-sheet__grabber" aria-hidden="true"></span>'}<div class="info-head"><div class="info-head__lead">${back}</div><h2 class="info-title" id="info-t" tabindex="-1" data-title>${esc(t.title)}</h2><div class="info-head__trail"><button class="ads-icon-btn ads-icon-btn--sm ads-icon-btn--round" type="button" data-a="info-close" aria-label="Close ${esc(t.title)}">${ic('close', 'ads-icon--sm')}</button></div></div><div class="info-body" tabindex="0" role="region" aria-labelledby="info-t" data-scroll="info-${topic.replace(':', '-')}" data-info-depth="${depth}">${t.body()}</div></div></div>`;
}
A.info = t => openInfo(t.dataset.topic, t.dataset.k ? `[data-k="${t.dataset.k}"]` : `[data-a="${t.dataset.a}"][data-topic="${t.dataset.topic}"]`);
A['info-push'] = t => { nav().info.stack.push(t.dataset.topic); pendingFocus = 'title'; render(); };
A['info-back'] = () => { const i = nav().info, from = i.stack.pop(); pendingFocus = `.info-body [data-topic="${from}"]`; render(); };
A['info-close'] = () => { const i = nav().info; if (!i) return; nav().info = null; pendingFocus = i.returnFocus; render(); };

// Explanations that used to be alert dialogs are supporting information
A['code-info'] = t => openInfo('codes', `[data-a="code-info"]`);
A['youth-alone'] = () => openInfo('youth-alone', '[data-a="youth-alone"]');

// ---------- Focused station search: remember the field it grows out of ----------
const pickStationBeforeFocus = A['pick-station'];
A['pick-station'] = (t, ri) => {
  if (stationFocus() && t && t.getBoundingClientRect) MOTION.field = { rect: rectIn(t), at: performance.now() };
  pickStationBeforeFocus(t, ri);
};

// ---------- Toast position (Figma ST.9, ST.12, FF.8, PF.2) ----------
// 24px above the bottom edge of the screen, or 24px above the sticky footer or tab bar when one is showing there.
function placeToast() {
  const dev = $('#device'), wrap = dev && $('.toast-wrap', dev); if (!wrap) return;
  let gap = 24;
  if (wrap.firstElementChild) {
    const d = dev.getBoundingClientRect(), z = d.height / dev.offsetHeight || 1; // the device can be scaled to fit the window
    // the footer of the screen on top (not one sliding away underneath), else the tab bar
    const panes = $$('.psheet .pane', dev).filter(e => !e.closest('.navstage__under')), top = panes[panes.length - 1];
    const cands = top ? $$('.pane__foot, .ads-actionfooter', top) : nav().sheet ? [] : $$('.ads-tabbar', dev);
    const foot = cands.filter(e => { const b = e.getBoundingClientRect(); return b.height > 0 && b.bottom > d.bottom - 8 * z && b.top > d.top + d.height / 2; })[0];
    if (foot && !nav().info) gap = Math.round((d.bottom - foot.getBoundingClientRect().top) / z) + 24;
    // a bottom sheet with its own action footer (Sort and filter): the toast sits 24px above that footer
    const sfoot = nav().info && $('.info-layer .info-sheet:not(.info-sheet--dlg) .s5-sf__actions', dev);
    if (sfoot) { const b = sfoot.getBoundingClientRect(); if (b.height > 0) gap = Math.round((d.bottom - b.top) / z) + 24; }
  }
  wrap.style.bottom = gap + 'px';
}
const renderBeforeToastPlace = render;
render = function () { renderBeforeToastPlace.apply(this, arguments); placeToast(); };

// ---------- Alert banners can always be closed (Figma Alert "Show close" on every banner) ----------
// Every in-app alert banner gets a close X unless it already has its own. The web view verification pages (the
// cover) are excluded: they're web content with their own messages. Toasts aren't alerts and aren't touched.
// Closing hides that message on this screen; it comes back if the screen is opened again or the message changes.
const alertScreenKey = () => { const n = nav(); return [n.tab, n.sheet ? n.sheet.id + ':' + n.sheet.stack.map(r => r.s).join('>') : '', n.info ? n.info.stack.join('>') : ''].join('|'); };
const alertKey = el => (el.querySelector('.ads-alert__content') || el).textContent.replace(/\s+/g, ' ').trim().slice(0, 160);
function alertCloses() {
  const dev = $('#device'); if (!dev) return; const v = V(), sk = alertScreenKey();
  if (v.alertScreen !== sk) { v.alertScreen = sk; v.alertOff = new Set(); }
  $$('.ads-alert', dev).forEach(el => {
    if (el.closest('.cover-layer, .mo-ghost')) return;
    const k = alertKey(el); if (!k) return;
    if (v.alertOff.has(k)) { el.remove(); return; }
    if ([...el.children].some(c => c.matches('button, .ads-icon-btn') && (/^(Dismiss|Close)/i.test(c.getAttribute('aria-label') || '') || /close|dismiss/i.test((c.dataset.a || '') + ' ' + c.className)))) return; // has its own close
    const title = el.querySelector('.ads-alert__title'), what = (title ? title.textContent : k).trim().replace(/\s+/g, ' ').slice(0, 60);
    el.insertAdjacentHTML('beforeend', `<button class="ads-icon-btn ads-icon-btn--sm ads-alert__close" type="button" data-a="alert-x" aria-label="Dismiss: ${esc(what)}">${ic('close')}</button>`);
    el.lastElementChild.dataset.k = k;
  });
}
A['alert-x'] = t => { V().alertOff.add(t.dataset.k); track('alert_dismissed', {}); pendingFocus = 'title'; render(); };
const renderBeforeAlertCloses = render;
render = function () { renderBeforeAlertCloses.apply(this, arguments); alertCloses(); };

// ---------- Required fields: leaving one without meeting its requirements shows its inline error ----------
// A field is checked when the user entered it (tapped, clicked or tabbed in) and then left it. Focus the prototype
// moves itself (a screen opening, Clear, a redraw) doesn't count, so after Clear the fields look normal until the
// user tries to save or enters a field and leaves it incomplete. Each form uses the same rules its Save runs.
// Leaving a field that now meets its requirements removes its error. Server checks (a wrong password, pass details
// that belong to someone else) still wait for Save.
const BLUR_CHECKS = {
  // Optional fields (Apt, Home, Business, Extension, Date of birth) are checked only once something is typed in them
  address: { fields: ['street', 'apt', 'city', 'state', 'zip'], err: r => addressErrors(r.u.d) },
  phone: { fields: ['mobile', 'intl', 'home', 'business', 'ext'], err: r => phoneErrors(r.u.d) },
  dob: { fields: ['dob'], err: r => { const x = (r.u.d.dob || '').trim(); return { dob: x && !validDob(x) ? 'Enter a valid date as MM/DD/YYYY' : '' }; } },
  employee: { fields: ['pass', 'index'], err: r => employeeErrors(r.u.d) },
  discounts: { fields: ['rpa'], err: r => ({ rpa: rpaError(r.u.d) }) },
  cover: { fields: ['email', 'password', 'newEmail'], err: (r, f) => {
    const x = r.u.d || {}, step = r.steps && r.steps[r.i], id = (x.email || '').trim(), pw = x.password || '';
    if (f === 'newEmail') return { newEmail: newEmailError((x.newEmail || '').trim(), D().profile.email) };
    if (f === 'email') return { email: !id ? 'Enter your email or Guest Rewards number.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(id) && !/^\d{6,12}$/.test(id.replace(/\s/g, '')) ? 'Enter a valid email or Guest Rewards number.' : '' };
    if (f === 'password' && step === 'reauth') return { password: !pw ? 'Enter your password.' : pw.length < 8 && pw !== 'wrong' ? 'Passwords have at least 8 characters.' : '' };
    return {};
  } },
  // Fare Finder discount code (optional, NMA-613): format only. Leaving the field isn't a try; only Add counts toward the two tries.
  code: { fields: ['code'], err: r => { const c = (r.u.d.code || '').trim(); return { code: c && !CODE_FORMAT.test(c) ? 'Please enter a valid discount code' : '' }; },
    set: (r, f, msg) => { r.u.err = msg ? r.u.err || msg : ''; } },
  // New booking › Apply code and Profile › My coupons (both optional): the format only, as Apply and Save check it
  dcode: { fields: ['add'], err: r => { const c = (r.u.d.add || '').trim(); return { add: c && !CODE_FORMAT.test(c) ? 'This code isn’t valid. Check it and try again.' : '' }; },
    set: (r, f, msg) => { r.u.err = msg ? r.u.err || msg : ''; } },
  coupons: { fields: ['add'], err: r => { const c = (r.u.d.add || '').trim(); return { add: c && !/^[A-Za-z0-9]{14}$/.test(c) ? 'This code isn’t valid. Coupon codes should be 14 characters long.' : '' }; },
    set: (r, f, msg) => { r.u.err = msg ? r.u.err || msg : ''; } },
  // Service animal skill or task (NMA-628): its error is shown from a flag rather than r.u.err
  'assist-mob': { fields: ['saTask'], err: r => ({ saTask: (r.u.d.saTask || '').trim() ? '' : 'x' }), set: (r, f, msg) => { r.u.taskLeft = !!msg; } },
};
const blurCheckOf = r => !r ? null : r === nav().cover ? BLUR_CHECKS.cover : r.p && r.p.field && EDITORS[r.p.field] ? BLUR_CHECKS[r.p.field] : BLUR_CHECKS[r.s];
let LAST_USER_INPUT = 0, IN_RENDER = 0, FIELD_ENTRY = null;
const markUser = () => { LAST_USER_INPUT = Date.now(); };
document.addEventListener('pointerdown', markUser, true);
document.addEventListener('keydown', markUser, true);
const fieldOf = t => t && t.dataset && t.dataset.f && t.matches('input:not([type=radio]):not([type=checkbox]), select, textarea') && t.closest('#device') ? t : null;
document.addEventListener('focusin', e => {
  const t = fieldOf(e.target); if (!t) return;
  const r = inputRoute(t), f = t.dataset.f;
  if (IN_RENDER && FIELD_ENTRY && FIELD_ENTRY.r === r && FIELD_ENTRY.f === f) return; // the same field, redrawn
  FIELD_ENTRY = { r, f, user: !IN_RENDER && Date.now() - LAST_USER_INPUT < 800 };
}, true);
document.addEventListener('focusout', e => {
  if (IN_RENDER) return; // a redraw replaces the field; the user didn't leave it
  const t = fieldOf(e.target); if (!t) return;
  const r = inputRoute(t), f = t.dataset.f, entry = FIELD_ENTRY;
  if (!entry || entry.r !== r || entry.f !== f) return;
  FIELD_ENTRY = null; if (!entry.user || !r || !r.u) return;
  const chk = blurCheckOf(r); if (!chk || !chk.fields.includes(f)) return;
  r.u.d = r.u.d || {};
  const msg = (chk.err(r, f) || {})[f] || '';
  if (chk.set) chk.set(r, f, msg);
  else { const cur = r.u.err && typeof r.u.err === 'object' ? r.u.err : {}; if (!msg && !cur[f]) return; const next = Object.assign({}, cur); if (msg) next[f] = msg; else delete next[f]; r.u.err = next; }
  renderSoon();
}, true);
const renderBeforeBlurChecks = render;
render = function () { IN_RENDER++; try { return renderBeforeBlurChecks.apply(this, arguments); } finally { IN_RENDER--; } };

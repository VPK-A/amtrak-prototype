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

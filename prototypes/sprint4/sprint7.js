// =====================================================================
// Sprint 7 (stories assigned to VK, read 28 Dec 2026). Built only from components and patterns already in the
// prototype; nothing here is an approved design yet. After Continue on Accommodations the flow is
// Traveler information → Add-ons → Seats → Payment (not built). The trip summary is on every one of them.
// - NMA-774: trip summary on each step after Accommodations
// - NMA-618 / NMA-619 / NMA-616 / NMA-1051: assistance on Traveler information (summary, follow-up questions,
//   information links, Save to profile)
// - NMA-1937: policies for add-ons (Auto Train and standalone add-ons)
// - NMA-778 / NMA-779: seat map, assigned seats and seat selection
// - NMA-1281: booking inactivity timeout      - NMA-757: provisional booking (fare and inventory hold)
// - NMA-1092: add-ons on Trip details (s5TripAmenities in results.js)
// Seat maps, assignments, eligibility, policies and hold results are mock data standing in for CORE/S3P, the back end and AEM.
// Sprint 5 review mode turns all of it off.
// =====================================================================
const s7On = () => !s5rev();
// Configurable values (NMA-1281 BR#1.4, BR#3.4, BR#4.1; NMA-757 AC#2). The hold itself is timed by the back end.
const S7_CFG = { idleMin: 14, graceSec: 60, maxExtends: 3, holdMin: 30 };
const S7_PB = [['ok', 'Trip and price are held'], ['fail', 'Hold can’t be created'], ['expired', 'Hold runs out before you finish']];
const S7_SC = [['no', 'Seat Choice not purchased'], ['yes', 'Seat Choice purchased']];
const S7_CHG = [['ok', 'Seat change succeeds'], ['fail', 'Seat change fails']];
(function s7Controls() {
  if (typeof document === 'undefined') return;
  const wire = (id, opts, key) => { const el = document.getElementById(id); if (!el) return; el.innerHTML = opts.map(([k, l]) => `<option value="${k}">${l}</option>`).join(''); el.value = TB[key] || opts[0][0]; el.addEventListener('change', e => { TB[key] = e.target.value; render(); }); };
  wire('tbS6bun', S6_BUN, 's6bun'); wire('tbS7pb', S7_PB, 's7pb'); wire('tbS7sc', S7_SC, 's7sc'); wire('tbS7chg', S7_CHG, 's7chg');
  const btn = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  // The travelers in the Figma minicart screens: an adult with the military discount, a senior, and a 10% promo code
  btn('tbSvEx', () => { const b = D().booking; b.pax = { adult: 1, senior: 1, ya: 0, youth: 0, child: 0, infant: 0 }; b.disc = 'military'; b.pay = 'cash'; b.code = clone(PROMO_CODES.find(c => c.code === 'T100')); b.codeText = 'T100'; b.codeState = 'applied'; render(); }); // no toast: the mini cart shows the discounts (user, 2026-12-29)
  btn('tbS7idle', () => { if (!s7InJourney()) { toast('Find trains first: the timeout only applies while booking.', 'info'); return; } s7Warn(); });
  btn('tbS7gone', () => { if (!s7InJourney()) { toast('Find trains first: the timeout only applies while booking.', 'info'); return; } s7Expire(); });
})();
const S7_STEPS = ['s7trav', 's7addons', 's7seats', 's7map'];

// ---------- NMA-757: provisional booking ----------
// Created when the customer continues from Accommodations with a fare in the cart (AC#1), never before. No timer is
// shown (AC#12). The back end holds the fare and seats and decides when the hold ends; the app only reacts.
function s7HoldCreate(leg, changedOut) {
  if (!s7On()) return true;
  snote('NMA-757: continuing from Accommodations asks the back end to hold the trip and price (30 minutes, reset by each change to the booking). No timer is shown. Revise search, leaving the booking and an expired session release the hold. Round trip: the hold starts with the departure and is extended when the return is added; changing the departure fare cancels it and makes a new one.');
  if (TB.s7pb === 'fail') { dialog({ title: 'We couldn’t hold this trip', body: 'Something went wrong while we were holding your trip and price, so you can’t continue with this fare right now. Try again in a moment or choose another fare.', returnFocus: '.pane:last-child [data-a="cart-add"]', actions: [['OK', 'primary', null]] }); return false; }
  const d = D(); d.s7hold = !d.s7hold || changedOut ? { made: (d.s7hold ? d.s7hold.made : 0) + 1, updates: 0 } : Object.assign(d.s7hold, { updates: d.s7hold.updates + 1 });
  if (leg === 'ret') d.s7hold.ret = true;
  return true;
}
const s7HoldTouch = () => { const h = D().s7hold; if (h) h.updates++; }; // AC#8: a change to the booking resets the 30 minutes
const s7HoldDrop = () => { D().s7hold = null; D().s7seats = null; s5().sumOpen = false; };
// AC#11: the hold ran out while the session was still active. The back end returns an error and the search starts again.
function s7HoldGone() {
  if (!s7On() || !(TB.s7pb === 'expired' || s5().outcome === 'hold')) return false;
  dialog({ title: 'Your trip is no longer held', body: 'We held your trip and price for a limited time, and that time has run out. Start a new search to see current trains and prices. Your search details are kept.', must: true, actions: [['Start a new search', 'primary', s7Restart]] });
  return true;
}
// Back to Fare Finder with the search criteria kept; choices from the results on are gone (NMA-1281 BR#4.4 to BR#4.6)
function s7Restart() {
  const d = D(), sh = sheet(), i = sh ? sh.stack.findIndex(r => r.s === 'ff') : -1;
  d.s5sel = {}; d.cart = []; s7HoldDrop(); nav().info = null; S7T.extends = 0; s7Clear();
  if (i < 0) { render(); return; }
  popTo(i); pendingFocus = '[data-a="find-trains"]'; render();
}

// ---------- NMA-1281: booking inactivity timeout ----------
// The timer runs from Find trains to the end of the booking, restarts on any interaction, and is separate from the hold.
const S7T = { idle: null, grace: null, warn: false, extends: 0 };
const s7InJourney = () => { const sh = typeof sheet === 'function' && typeof TB !== 'undefined' && VS[TB.v] ? sheet() : null; return !!(sh && sh.stack.some(r => r.s === 'handoff')); };
function s7Clear() { clearTimeout(S7T.idle); clearTimeout(S7T.grace); S7T.idle = S7T.grace = null; S7T.warn = false; }
function s7Arm() {
  if (S7T.warn) return;
  clearTimeout(S7T.idle); S7T.idle = null;
  if (!s7On() || !s7InJourney()) return;
  S7T.idle = setTimeout(s7Warn, S7_CFG.idleMin * 60000);
}
function s7Warn() {
  if (!s7On() || !s7InJourney() || S7T.warn) return;
  if (S7T.extends >= S7_CFG.maxExtends) return s7Expire(); // BR#3.4: the number of extensions is configurable
  S7T.warn = true; clearTimeout(S7T.idle);
  snote(`NMA-1281: after ${S7_CFG.idleMin} minutes without interaction this warning shows. Continue booking restarts the inactivity timer and the hold on the trip; with no answer in ${S7_CFG.graceSec} seconds the session ends. Times, the message and the number of extensions (${S7_CFG.maxExtends}) are configurable.`);
  dialog({ title: 'Are you still booking?', body: 'Your booking is about to expire because there’s been no activity. Choose Continue booking within 1 minute to keep your trip and everything you’ve entered.', must: true, actions: [['Continue booking', 'primary', s7Extend]] });
  S7T.grace = setTimeout(s7Expire, S7_CFG.graceSec * 1000);
}
function s7Extend() {
  clearTimeout(S7T.grace); S7T.grace = null; S7T.warn = false; S7T.extends++;
  s7HoldTouch(); s7Arm(); toast('Your booking is still active.');
}
function s7Expire() {
  s7Clear(); if (!s7InJourney()) return;
  s7HoldDrop(); // NMA-757 AC#10: an expired session releases the hold
  dialog({ title: 'Your booking session has expired', body: 'The trains and prices you were looking at are no longer available. Start a new search to see current options. Your search details are kept.', must: true, actions: [['Start a new search', 'primary', s7Restart]] });
}
if (typeof document !== 'undefined') ['pointerdown', 'keydown', 'input', 'scroll'].forEach(ev => document.addEventListener(ev, () => setTimeout(s7Arm, 0), true));

// ---------- NMA-618 / NMA-619 / NMA-616 / NMA-1051: assistance on Traveler information ----------
// Which follow-up questions a traveler gets, from their Fare Finder answers (NMA-618 BR#1.1, BR#2.2, BR#3.1 to BR#3.3).
const s7MobQ = m => { const x = { cat: m.cat, dis: m.dis || [], wc: m.wc === true ? 'yes' : m.wc === false ? 'no' : '', needs: m.needs || [] }; return mobQ(x) || (m.cat === 'companion' && x.needs.includes('seat') ? 'needs' : null); };
// Service animal: 'large' (skill or task, required), 'sa' required when a small or medium animal came from the profile,
// otherwise 'sa' offered and optional. A companion with station assistance alone is asked nothing.
function s7SaQ(m) {
  const needs = m.needs || [];
  if (m.cat === 'disability' && needs.includes('animal')) return { q: 'large', req: true };
  if (m.animalLater || needs.includes('sa')) return { q: 'sa', req: true };
  if (m.cat === 'disability' || ((m.cat === 'station' || m.cat === 'companion') && needs.includes('seat'))) return { q: 'sa', req: false };
  return null;
}
const s7MobDone = (m, q) => mobAnswered({ mob: m.mob, mobHelp: m.mobHelp, mobType: m.mobType, dev: m.dev }, q);
const s7SaDone = (m, q) => q === 'large' ? !!(m.saTask || '').trim() : m.sa === 'yes' && !!(m.saTask || '').trim() && ['small', 'medium'].includes(m.saSize);
const s7Asked = b => travelerList(b).filter(t => assistCat(b, t.key));
function s7Missing(b) {
  const out = [];
  s7Asked(b).forEach(t => { const m = assistRec(b, t.key).m, mq = s7MobQ(m), sq = s7SaQ(m); if (mq && !s7MobDone(m, mq)) out.push([t.key, 'mob']); if (sq && sq.req && !s7SaDone(m, sq.q)) out.push([t.key, 'sa']); });
  return out;
}
// NMA-1051 AC#5: Save to profile is for the signed-in account holder (matched on Guest Rewards number, first and last
// name) who has a disability or needs assistance; never a personal companion, another traveler or a guest.
const s7CanSave = (b, key) => !!D().signedIn && key === holderKey(b) && ['standard', 'personal'].includes(intentOf(b)) && ['disability', 'station'].includes(assistCat(b, key));
const s7Same = (a, c) => JSON.stringify(a) === JSON.stringify(c);
function s7ProfileCopy(m) { const p = clone(m); if (p.sa === 'yes' && p.saSize && !(p.needs || []).includes('sa') && !(p.needs || []).includes('animal')) p.needs = [...p.needs, 'sa']; p.animalLater = null; return p; }
function s7QRow(t, kind, o) {
  const id = `s7q-${t.key}-${kind}`;
  return `<div class="assist-mobrow${o.err ? ' is-error' : ''}" id="${id}"><div class="assist-mobrow__top"><p class="ads-field-label" id="${id}-l">${o.label}${o.req ? ' <span class="ads-field__marker ads-field__marker--required" aria-hidden="true">*</span><span class="ads-sr-only"> (required)</span>' : ''}</p>${o.tag ? '<span class="ads-tag assist-mobrow__tag">From profile</span>' : ''}</div><button class="assist-mobrow__btn" type="button" data-a="s7-q" data-t="${t.key}" data-q="${o.q}" aria-labelledby="${id}-l ${id}-v" ${o.err ? `aria-describedby="${id}-err"` : ''}>${ic(o.icon)}<span class="assist-mobrow__val${o.done ? '' : ' is-empty'}" id="${id}-v">${o.done ? o.value : o.req ? 'Not answered yet' : 'Not added'}</span>${ic('chevron-right', 'ads-icon--sm assist-mobrow__chev')}</button>${o.err ? `<p class="ads-helper ads-helper--error" id="${id}-err">${ic('alert-diamond')}<span>${o.err}</span></p>` : ''}${o.remove ? `<button class="ads-link ads-link--sm linkbtn s7tv__rm" type="button" data-a="s7-sa-remove" data-t="${t.key}" aria-label="Remove service animal for ${esc(t.label)}">Remove</button>` : ''}</div>`;
}
SCR.s7trav = (r, ri) => {
  const b = D().booking, list = travelerList(b), asked = s7Asked(b), holder = holderKey(b);
  ref('618', '619', '616', '1051');
  // An answer saved on the questions page comes back as a draft on this route (the Profile pattern); commit it to that traveler
  if (r.u.dirty && r.u.d && r.u.key) { const m = assistRec(b, r.u.key).m, x = r.u.d; Object.assign(m, { mob: x.mob || null, mobHelp: x.mob === 'amtrak' ? x.mobHelp || null : null, mobType: x.mob === 'own' ? x.mobType || null : null, dev: x.dev || null, saTask: (x.saTask || '').trim() || null, saSize: x.saSize || null }); if (r.u.q === 'sa' && m.saTask) { m.sa = 'yes'; m.animalLater = null; } s7HoldTouch(); r.u.dirty = false; r.u.d = null; r.u.saved = null; }
  const miss = r.u.err ? s7Missing(b) : [], bad = (k, q) => miss.some(([a, c]) => a === k && c === q);
  snote('Sprint 7, not yet designed: Traveler information is built from the Assistance summary card, the follow-up question rows and their pages (Profile), and the accessible travel information links. Names and contact details belong to other stories. NMA-618 AC#6: the answers given in Fare Finder can’t be edited here, because they change which trips are offered; the link goes back to Fare Finder for a new search. NMA-1051: Save to profile is offered only to the signed-in account holder with a disability or an assistance need.');
  const card = t => {
    const a = assistRec(b, t.key), on = !!assistCat(b, t.key), m = a.m;
    const head = `<h3 class="assist-who s7tv__who" id="s7tv-${t.key}">${esc(t.label)}</h3>`;
    if (!on) return `<section class="s7tv" aria-labelledby="s7tv-${t.key}">${head}<p class="ads-body-small ads-text-secondary">No assistance requested.</p></section>`;
    const mq = s7MobQ(m), sq = s7SaQ(m), prof = t.key === holder && D().signedIn ? D().assist : null;
    const mobDone = mq && s7MobDone(m, mq), saDone = sq && s7SaDone(m, sq.q);
    const rows = (mq ? s7QRow(t, 'mob', { label: AC.mobTitle, icon: 'wheelchair-space', q: mq, req: true, done: mobDone, value: mobDone ? esc(mq === 'sit' ? AC.devShort[m.dev] : mobSummary(m, mq)) : '', err: bad(t.key, 'mob') ? AC.err.mob : '', tag: mobDone && prof && a.fromProfile && s7MobDone(prof, mq) && mobSummary(prof, mq) === mobSummary(m, mq) }) : '')
      + (sq ? s7QRow(t, 'sa', { label: sq.q === 'large' ? AC.largeAnimal : AC.saSmTitle, icon: 'service-dog', q: sq.q, req: sq.req, done: saDone, value: saDone ? esc(sq.q === 'large' ? m.saTask : `${sizeLabel(m.saSize) || m.saSize}: ${m.saTask}`) : '', err: bad(t.key, 'sa') ? (sq.q === 'large' ? AC.err.saLarge : AC.err.saSm) : '', tag: saDone && prof && a.fromProfile && (prof.saTask || '').trim() === m.saTask, remove: saDone && !sq.req }) : '');
    const links = [mq ? infoLink('wheelchair-space', 'About wheelchair space') : '', (m.needs || []).includes('seat') ? infoLink('accessible-seats', 'About accessible seats') : '', sq ? infoLink('service-animals', 'About service animals') : '', infoLink('accessible-travel', 'About accessible travel')].filter(Boolean).map(x => `<li>${x}</li>`).join('');
    const save = s7CanSave(b, t.key) ? (() => { const same = s7Same(s7ProfileCopy(m), D().assist), off = V().net === 'offline';
      return `<div class="s7tv__save">${r.u.saving ? loadGroup('Saving to your profile', 'cancel-busy', { cls: 'busyrow', role: 'secondary' }) : `<button class="ads-btn ads-btn--secondary ads-btn--block" type="button" data-a="s7-save-profile" ${same || off ? 'disabled' : ''} aria-describedby="s7tv-savehint">Save to profile</button>`}<p class="ads-body-small ads-text-secondary" id="s7tv-savehint">${off ? 'You’re offline. Connect to save to your profile.' : same ? 'These answers match your profile.' : 'Saves all of your assistance answers to your profile for next time. Your booking doesn’t change.'}</p></div>`; })() : '';
    return `<section class="s7tv" aria-labelledby="s7tv-${t.key}">${head}${assistSummaryCard(m, { title: 'Assistance', fromProfile: a.fromProfile, booking: true })}<p class="s7tv__ff">${ic('info-circle', 'ads-icon--sm')}<span>Set in Fare Finder. <button class="ads-link ads-link--sm linkbtn" type="button" data-a="s7-ff" data-t="${t.key}" aria-label="Change assistance for ${esc(t.label)} in Fare Finder">Change in Fare Finder</button></span></p>${rows ? `<div class="s7tv__qs" role="group" aria-label="More about ${esc(t.label)}’s assistance">${rows}</div>` : ''}<ul class="s7tv__links">${links}</ul>${save}</section>`;
  };
  const errTop = miss.length ? `<div id="s7tv-err" tabindex="-1">${alertBox('error', miss.length === 1 ? '1 answer is missing' : `${miss.length} answers are missing`, `Answer the ${miss.length === 1 ? 'question' : 'questions'} marked below to continue.`)}</div>` : '';
  const intro = asked.length ? `<p class="ads-body-small s7tv__intro">${list.length > 1 ? 'Check each traveler’s assistance and answer any questions that are left.' : 'Check your assistance and answer any questions that are left.'}</p>` : '';
  return { title: 'Traveler information', kind: 'push', backIcon: true, cls: 'pane--s5 pane--s7', offlineText: 'You can review and answer offline. Continuing needs a connection.',
    body: `${s7SumBand(b)}${errTop}${intro}<div class="s7tvs">${list.map(card).join('')}</div><div class="handoff"><span class="handoff__tag">Prototype handoff</span><p class="ads-body-small">Names, contact details and the rest of Traveler information come from other stories.</p></div>`,
    foot: `<button class="ads-btn ads-btn--block" type="button" data-a="s7-next" data-to="s7addons">Continue</button>`, footCls: 'ads-actionfooter' };
};
A['s7-q'] = (t, ri) => {
  const r = routeAt(ri), b = D().booking, key = t.dataset.t, m = assistRec(b, key).m, q = t.dataset.q;
  r.p.t = key; r.u.key = key; r.u.q = q;
  r.u.d = { mob: m.mob || '', mobHelp: m.mobHelp || '', mobType: m.mobType || '', dev: m.dev || '', saTask: m.saTask || '', saSize: m.saSize || (q === 'sa' && ['small', 'medium'].includes(m.animalLater) ? m.animalLater : '') };
  push('assist-mob', { pri: +ri, q, edit: true }, +ri);
  sheet().stack[sheet().stack.length - 1].opener = `#s7q-${key}-${q === 'large' || q === 'sa' ? 'sa' : 'mob'} .assist-mobrow__btn`;
};
A['s7-sa-remove'] = (t, ri) => { const m = assistRec(D().booking, t.dataset.t).m; Object.assign(m, { sa: null, saTask: null, saSize: null }); s7HoldTouch(); pendingFocus = `#s7q-${t.dataset.t}-sa .assist-mobrow__btn`; toast('Service animal removed.'); };
// NMA-618 AC#6: accessible seats, wheelchair space and the other Fare Finder answers can change which trips are offered
A['s7-ff'] = t => dialog({ title: 'Change this in Fare Finder?', body: 'These answers are part of your search because they can change which trips and seats are available. You’ll go back to Fare Finder and search again. The trips, fares and seats you chose aren’t kept.', returnFocus: `[data-a="s7-ff"][data-t="${t.dataset.t}"]`, actions: [['Go to Fare Finder', 'primary', s7Restart], ['Stay here', 'secondary', null]] });
A['s7-save-profile'] = (t, ri) => {
  const r = routeAt(ri), b = D().booking, key = holderKey(b);
  if (V().net === 'offline') { toast('You’re offline. Connect to save to your profile.', 'error'); return; }
  if (s7Missing(b).some(([k]) => k === key)) { r.u.err = true; pendingFocus = '#s7tv-err'; render(); return; }
  r.u.saving = true; r.u.busy = true; render();
  setTimeout(() => { if (!r.u.busy) { r.u.saving = false; render(); return; } r.u.busy = null; r.u.saving = false; D().assist = s7ProfileCopy(assistRec(b, key).m); pendingFocus = '[data-a="s7-save-profile"]'; toast('Your assistance is saved to your profile.'); }, 900);
};
// Continue between the Sprint 7 steps: answers first, then a connection, then the hold
A['s7-next'] = (t, ri) => {
  const r = routeAt(ri), b = D().booking, to = t.dataset.to;
  if (r.s === 's7trav' && s7Missing(b).length) { r.u.err = true; pendingFocus = '#s7tv-err'; render(); return; }
  if (V().net === 'offline') { toast('You’re offline. Connect to continue.', 'error'); return; }
  if (s7HoldGone()) return;
  r.u.err = false;
  push(to === 's7seats' && !s7SeatStep(b) ? 's5sum' : to, {}, +ri);
};
// NMA-1051 AC#2: changing answers that came from the profile in Fare Finder resets that traveler's follow-up answers
// for this booking; the profile itself is untouched.
{ const confirm = A['assist-confirm'];
  A['assist-confirm'] = (t, ri) => {
    const r = routeAt(ri), b = D().booking, key = (r && r.p.t) || firstKey(b), inv = m => JSON.stringify([m.cat, m.dis, m.wc, m.needs, m.animal]);
    const was = assistRec(b, key), before = was.fromProfile && was.done ? inv(was.m) : null;
    const out = confirm(t, ri);
    if (s7On() && before) { const now = assistRec(D().booking, key); if (!now.fromProfile && now.done && inv(now.m) !== before) Object.assign(now.m, { mob: null, mobHelp: null, mobType: null, dev: null, sa: null, saTask: null, saSize: null, animalLater: null }); }
    return out;
  }; }

// ---------- NMA-1937: policies for add-ons ----------
// Choosing add-ons is NMA-782 (standalone) and NMA-1936 (Auto Train); this story is the policies. Each add-on has a
// Policy link that opens the supporting information sheet. Policy text comes from AEM: placeholders only.
const S7_ADDONS = [
  ['seat', 'seat', 'Seat selection', ['Seat selection rules', 'Restrictions', 'Policies']],
  ['bag', 'luggage', 'Baggage', ['Baggage rules', 'Restrictions', 'Policies']],
  ['pet', 'pet', 'Pets', ['Pet rules', 'Restrictions', 'Policies']],
  ['golf', 'backpack', 'Golf bags', ['Golf bag rules', 'Restrictions', 'Policies']]
];
const S7_AUTO = [
  ['vehicle', 'car', 'Vehicle and check-in', ['Standard vehicles', 'Oversized vehicles', 'Motorcycles', 'Special and prohibited vehicles', 'Tips and other guidelines']],
  ['offload', 'vehicle-extended', 'Priority offloading', ['Priority offloading guidelines', 'Rules and policy']],
  ['atbag', 'luggage', 'Baggage and packing for Auto Train', ['Baggage check-in guidelines', 'What to pack', 'Rules and policy']]
];
[...S7_ADDONS, ...S7_AUTO].forEach(([k, , name, parts]) => {
  INFO[`s7-pol-${k}`] = { title: `${name} policy`, body: () => `${snote('NMA-1937: policy content comes from AEM and can be read offline. Placeholders only; no policy wording is invented here.')}<div class="s7pol">${parts.map(p => `<details class="ads-accordion ads-accordion--sm"><summary>${p}${ic('chevron-down')}</summary><div class="ads-accordion__panel"><div class="info-pending"><b>${p}</b><span>Content pending</span></div></div></details>`).join('')}</div>` };
});
const s7IsAuto = b => AUTO_TRAIN[b.from] === b.to;
SCR.s7addons = (r, ri) => {
  const b = D().booking; ref('1937');
  snote('Sprint 7, not yet designed: Add-ons reuses the Trip details amenities card. Each add-on has a Policy link (NMA-1937). Choosing and paying for add-ons is NMA-782 and NMA-1936. Auto Train policies show only for a trip between Lorton and Sanford.');
  const group = (id, title, icon, items) => `<section class="s5am-svc s7ad" aria-labelledby="s7ad-${id}"><h3 class="s5am-svc__h" id="s7ad-${id}">${ic(icon, 'ads-icon--sm')}<b>${title}</b></h3><ul class="s5am">${items.map(([k, i, n]) => `<li class="s5am__row s7ad__row"><span class="s5am__t">${ic(i, 'ads-icon--sm')}<b>${n}</b></span><button class="ads-link ads-link--sm linkbtn" type="button" data-a="info" data-topic="s7-pol-${k}" aria-label="${n} policy">Policy</button></li>`).join('')}</ul></section>`;
  return { title: 'Add-ons', kind: 'push', backIcon: true, cls: 'pane--s5 pane--s7', offlineText: 'Policies can be read offline. Continuing needs a connection.',
    body: `${s7SumBand(b)}<p class="ads-body-small s7tv__intro">Read the policy for an add-on before you choose it.</p><div class="s5fa s5fa--list s5fa--svcs s7ads">${s7IsAuto(b) ? group('auto', 'Auto Train', 'car', S7_AUTO) : ''}${group('more', 'Add-ons', 'plus-circle', S7_ADDONS)}</div><div class="handoff"><span class="handoff__tag">Prototype handoff</span><p class="ads-body-small">Choosing add-ons and their prices come from other stories.</p></div>`,
    foot: `<button class="ads-btn ads-btn--block" type="button" data-a="s7-next" data-to="s7seats">Continue</button>`, footCls: 'ads-actionfooter' };
};

// ---------- NMA-778 / NMA-779: seats ----------
// Everything below the "mock CORE/S3P" line is data the back end would send: which segments have assigned seats, the cars
// in the chosen class, each car's layout, direction and orientation, availability, assignments and who may choose.
const s7Hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// The segments of the chosen trips, each with its class of service and fare
function s7Segs(b) {
  const sel = D().s5sel || {}, out = [];
  ['dep', 'ret'].forEach(leg => { const s = sel[leg]; if (!s) return; const res = s5Trips(b, leg), tr = res.list.find(x => x.id === s.trip); if (!tr) return;
    const combo = s.combo != null ? s5Combos(tr, res, s.cls, b, s.rtype)[s.combo] : null, segs = tr.segs > 1 ? (combo ? combo.segs : s5Segs(tr, res).map(q => ({ ...q, cls: q.offers.includes(s.cls) ? s.cls : 'Coach' }))) : [{ i: 0, name: tr.name, num: tr.num, svc: tr.svc === 'bus' ? 'bus' : 'train', from: ST[res.from], to: ST[res.to], cls: s.cls, rt: s.rtype, dep: tr.dep + tr.delay, arr: tr.arr + tr.delay, layover: 0 }];
    segs.forEach(q => out.push({ id: `${leg}-${q.i}`, leg, i: q.i, name: q.name, num: q.num, svc: q.svc, from: q.from, to: q.to, cls: q.cls, rt: q.rt, dep: q.dep, arr: q.arr, layover: q.layover, fare: s.fare, n: segs.length })); });
  return out;
}
// --- mock CORE/S3P ---
// Assigned seating: all of Next Gen Acela (First is Car 1, Business is Cars 2 to 9, Car 9 is the Quiet Car), and Business
// on the other Northeast Corridor trains (one car, so no car number). Coach has none; rooms are assigned, never chosen.
function s7Cfg(seg) {
  if (seg.svc === 'bus' || !['Business', 'First'].includes(seg.cls)) return null;
  const acela = /Acela/.test(seg.name), seed = s7Hash(seg.id + seg.num);
  if (acela) return seg.cls === 'First' ? { acela, cars: [1], rows: 11, left: ['A'], right: ['C', 'D'], seed, cafe: 'The Café Car is 2 cars toward the rear.' } : { acela, cars: [2, 3, 4, 5, 6, 7, 8, 9], quiet: 9, rows: 16, left: ['A', 'B'], right: ['C', 'D'], seed, cafe: 'The Café Car is Car 6.' };
  return { cars: [0], single: true, rows: 15, left: ['A', 'C'], right: ['D', 'F'], seed, cafe: 'The Café Car is the next car toward the rear.' };
}
// One car: rows numbered from its A end. A car coupled A-end-forward is drawn row 1 first; coupled the other way it is
// drawn last row first with its sides swapped, so the front of the train is always at the top (NMA-778 BR#1.3).
function s7Car(cfg, car) {
  const seed = cfg.seed + car * 7919, aFront = seed % 3 !== 0, tableAt = 6 + (seed % 3), acc = cfg.rows;
  const rows = Array.from({ length: cfg.rows }, (_, i) => { const n = i + 1;
    const mk = L => { const id = `${n}${L}`, h = s7Hash(`${seed}-${id}`); return { id, row: n, L, taken: h % 100 < 38, rear: false, table: n === tableAt || n === tableAt + 1, acc: n === acc, win: L === cfg.left[0] || L === cfg.right[cfg.right.length - 1] }; };
    return { n, left: cfg.left.map(mk), right: cfg.right.map(mk), tableStart: n === tableAt }; });
  const draw = aFront ? rows : rows.slice().reverse().map(x => ({ ...x, left: x.right.slice().reverse(), right: x.left.slice().reverse(), tableStart: x.n === tableAt + 1 }));
  // Facing comes from the consist, not from seat numbers: in a reversed car the table rows swap which one faces backward
  draw.forEach(x => [...x.left, ...x.right].forEach(s => { s.rear = aFront ? s.row === tableAt : s.row === tableAt + 1; }));
  return { car, aFront, rows: draw, quiet: cfg.quiet === car, wc: { id: 'WC1', taken: seed % 5 === 0 } };
}
const s7Seated = b => travelerList(b).filter(t => !(t.type === 'infant' && t.i <= lapCap(b.pax))); // a lap infant has no seat
const s7NeedsAcc = (b, key) => { const c = assistCat(b, key), m = c ? assistRec(b, key).m : null; return !!m && ((m.needs || []).includes('seat') || m.wc === true); };
// Who may choose (NMA-779 AC#2, AC#7): Flex+ included, Value and Flex with Seat Choice, Pass Rider complimentary, Sale never.
// Accessible seating never needs Seat Choice.
function s7Eligible(b, seg, key) {
  if (!s7Cfg(seg)) return false;
  if (s7NeedsAcc(b, key)) return 'accessible';
  if (intentOf(b) === 'pr') return 'pass';
  if (seg.fare === 'Flex+') return 'included';
  if (['Value', 'Flex'].includes(seg.fare) && TB.s7sc === 'yes') return 'choice';
  return false;
}
const s7Why = (b, seg) => seg.fare === 'Sale' ? 'Seats can’t be chosen with a Sale fare.' : ['Value', 'Flex'].includes(seg.fare) ? 'Add Seat Choice to choose your seats.' : 'Seats can’t be chosen for this fare.';
// The automatic assignment (NMA-779 AC#1): the party sits together in the first car with room; a traveler who needs an
// accessible seat gets one, and one who brings a wheelchair gets the wheelchair space.
function s7Assign(b, seg) {
  const cfg = s7Cfg(seg); if (!cfg) return null;
  const st = D().s7seats = D().s7seats || {}; if (st[seg.id]) return st[seg.id];
  const out = {}, used = new Set(), pax = s7Seated(b);
  const car = s7Car(cfg, cfg.cars[cfg.seed % cfg.cars.length]), flat = car.rows.slice().sort((a, c) => a.n - c.n).flatMap(x => [...x.left, ...x.right].sort((a, c) => a.L.localeCompare(c.L)));
  pax.forEach(t => { const m = assistCat(b, t.key) ? assistRec(b, t.key).m : null;
    if (m && m.wc === true && !(m.needs || []).includes('seat') && !used.has('WC1')) { used.add('WC1'); out[t.key] = { car: car.car, seat: 'WC1', by: 'auto' }; return; }
    const pool = flat.filter(s => !s.taken && !used.has(s.id) && (s7NeedsAcc(b, t.key) ? s.acc : !s.acc)), s = pool[0] || flat.find(x => !used.has(x.id));
    used.add(s.id); out[t.key] = { car: car.car, seat: s.id, by: 'auto' }; });
  return (st[seg.id] = out);
}
const s7SeatText = (cfg, a) => !a ? 'No seat' : `${cfg.single ? '' : `Car ${a.car}, `}${a.seat === 'WC1' ? 'Wheelchair space' : `Seat ${a.seat}`}`;
const s7SegTitle = seg => `${seg.leg === 'ret' ? 'Return' : 'Departure'} · ${seg.num} ${seg.name}`;
// The seat step shows only when someone may choose a seat on some segment (NMA-779 AC#8). Assigned seats are also in the trip summary.
const s7SeatStep = b => s7On() && s7Segs(b).some(seg => s7Seated(b).some(t => s7Eligible(b, seg, t.key)));
const s7NoSeats = seg => seg.cls === 'Rooms' ? 'Room numbers are assigned for you.' : seg.svc === 'bus' ? 'This bus doesn’t have assigned seats.' : 'This train doesn’t have assigned seats in Coach. Sit in any open seat.';
const s7SeatRows = (b, cfg, as) => s7Seated(b).map(t => `<li>${ic(as[t.key].seat === 'WC1' ? 'wheelchair-space' : 'seat')}<span><b>${esc(t.label)}</b>: ${s7SeatText(cfg, as[t.key])}${as[t.key].by === 'you' ? ' <span class="ads-lock">You chose</span>' : ''}</span></li>`).join('');
function s7SeatCards(b, change) {
  return s7Segs(b).map(seg => {
    const cfg = s7Cfg(seg), route = `${esc(seg.from.city)} → ${esc(seg.to.city)} · ${seg.cls === 'Rooms' ? 'Private Room' : seg.cls}`;
    if (!cfg) return `<div class="ads-summary s5-fsum s7st"><div class="ads-summary__head"><div><p class="ads-summary__title">${esc(s7SegTitle(seg))}</p><p class="s5-fsum__route">${route}</p></div></div><p class="ads-body-small">${s7NoSeats(seg)}</p></div>`;
    const as = s7Assign(b, seg), pax = s7Seated(b), can = pax.some(t => s7Eligible(b, seg, t.key));
    const rows = s7SeatRows(b, cfg, as);
    return `<div class="ads-summary s5-fsum s7st"><div class="ads-summary__head"><div><p class="ads-summary__title">${esc(s7SegTitle(seg))}</p><p class="s5-fsum__route">${route}${cfg.quiet && pax.some(t => as[t.key].car === cfg.quiet) ? ' · Quiet Car' : ''}</p></div>${change && can ? `<button class="ads-link ads-link--sm linkbtn s7st__chg" type="button" data-a="s7-map" data-seg="${seg.id}" aria-label="Change seats, ${esc(s7SegTitle(seg))}">Change seats</button>` : ''}</div><ul class="ads-summary__list">${rows}</ul>${change && !can ? `<p class="ads-body-small ads-text-secondary">Seats are assigned for you. ${s7Why(b, seg)}</p>` : ''}</div>`;
  }).join('');
}
SCR.s7seats = (r, ri) => {
  const b = D().booking; ref('778', '779');
  snote('Sprint 7, not yet designed: Seats shows each train’s assigned seats in the Summary card, by traveler and by train (NMA-779 AC#1, NMA-778 BR#3.6). Change seats shows only where someone may choose (Flex+, Seat Choice with Value or Flex, Pass Rider, or an accessibility need). Seat Choice is bought with add-ons (NMA-782); the Sprint 7 control stands in for it.');
  return { title: 'Seats', kind: 'push', backIcon: true, cls: 'pane--s5 pane--s7', offlineText: 'You can look at your seats offline. Changing a seat needs a connection.',
    body: `${s7SumBand(b, { noSeats: true })}<p class="ads-body-small s7tv__intro">Seats are assigned for you. You can change them where your fare allows.</p><div class="s7sts">${s7SeatCards(b, true)}</div>`,
    foot: `<button class="ads-btn ads-btn--block" type="button" data-a="s7-next" data-to="s5sum">Continue</button>`, footCls: 'ads-actionfooter' };
};
A['s7-map'] = (t, ri) => push('s7map', { seg: t.dataset.seg }, +ri);
// The seat map: who is choosing (tabs), which car (the pager from Compare classes), the car with the front of the train at
// the top, a key, and everyone's seats. Selecting changes nothing until Confirm seats comes back from the back end.
SCR.s7map = (r, ri) => {
  const b = D().booking, seg = s7Segs(b).find(x => x.id === r.p.seg), cfg = seg && s7Cfg(seg); ref('778', '779');
  if (!cfg) return { title: 'Choose seats', kind: 'push', backIcon: true, body: '<p class="ads-body-small">Seats can’t be chosen for this train.</p>' };
  const as = s7Assign(b, seg), pax = s7Seated(b).filter(t => s7Eligible(b, seg, t.key)), off = V().net === 'offline';
  const pick = r.u.pick = r.u.pick || {}, who = pax.find(t => t.key === r.u.who) || pax[0], now = k => pick[k] || as[k];
  const carNo = r.u.car != null ? r.u.car : now(who.key).car, car = s7Car(cfg, carNo), ci = cfg.cars.indexOf(carNo), accOnly = s7Eligible(b, seg, who.key) === 'accessible' && !(['Flex+'].includes(seg.fare) || intentOf(b) === 'pr' || (TB.s7sc === 'yes' && seg.fare !== 'Sale'));
  snote('Sprint 7, not yet designed, and the one new arrangement here: the seat map has no existing component, so it is drawn with the class-button styles (available, unavailable, selected), the tabs, the photo pager and the Summary card. Layout, direction of travel and car orientation come from the consist (mock CORE/S3P), never from seat numbers. A traveler who qualifies only through an accessibility need chooses among accessible seats and the wheelchair space.');
  const others = k => Object.keys(as).filter(o => o !== k).map(o => ({ key: o, a: pick[o] || as[o] }));
  const seat = s => { const mine = now(who.key), orig = as[who.key], isPick = pick[who.key] && mine.car === carNo && mine.seat === s.id, isOrig = orig.car === carNo && orig.seat === s.id, party = others(who.key).find(o => o.a.car === carNo && o.a.seat === s.id);
    const accNo = s.acc && !s7NeedsAcc(b, who.key), blocked = s.taken || !!party || off || (accOnly && !s.acc) || accNo, st = isPick ? 'is-picked' : isOrig ? 'is-yours' : party ? 'is-party' : s.taken ? 'is-taken' : '';
    const pl = party ? travelerList(b).find(t => t.key === party.key) : null;
    const label = `Seat ${s.id}, ${s.win ? 'window' : 'aisle'}${s.rear ? ', faces backward' : ', faces forward'}${s.table ? ', at a table' : ''}${s.acc ? ', accessible' : ''}. ${isPick ? 'Selected' : isOrig ? (pick[who.key] ? 'Your current seat' : 'Your seat') : party ? `${pl ? pl.label : 'Another traveler'}’s seat` : s.taken ? 'Unavailable' : accNo ? 'For a traveler who needs an accessible seat' : accOnly && !s.acc ? 'Not an accessible seat' : 'Available'}`;
    return `<button class="s7seat ${st}${s.acc ? ' is-acc' : ''}" type="button" data-a="s7-pick" data-seat="${s.id}" aria-label="${esc(label)}" aria-pressed="${!!(isPick || (isOrig && !pick[who.key]))}" ${blocked && !isOrig && !isPick ? 'disabled' : ''}><span class="s7seat__id">${s.id}</span>${s.rear ? `<span class="s7seat__dir" aria-hidden="true">${ic('arrow-down', 'ads-icon--sm')}</span>` : ''}${s.acc ? ic('wheelchair', 'ads-icon--sm') : ''}${party && pl ? `<span class="s7seat__who" aria-hidden="true">T${pl.n}</span>` : ''}</button>`; };
  const rows = car.rows.map(x => `${x.tableStart ? '<li class="s7map__note" role="presentation"><span>Table</span></li>' : ''}<li class="s7map__row"><span class="s7map__side">${x.left.map(seat).join('')}</span><span class="s7map__n" aria-hidden="true">${x.n}</span><span class="s7map__side">${x.right.map(seat).join('')}</span></li>`).join('');
  const wcMine = now(who.key).car === carNo && now(who.key).seat === 'WC1', wcParty = others(who.key).find(o => o.a.car === carNo && o.a.seat === 'WC1'), wcOk = s7NeedsAcc(b, who.key) && !car.wc.taken && !wcParty && !off;
  const wc = `<li class="s7map__row s7map__row--wc"><button class="s7seat s7seat--wc${wcMine ? (pick[who.key] ? ' is-picked' : ' is-yours') : car.wc.taken || wcParty ? ' is-taken' : ''}" type="button" data-a="s7-pick" data-seat="WC1" aria-pressed="${wcMine}" aria-label="Wheelchair space. ${wcMine ? 'Your space' : car.wc.taken || wcParty ? 'Unavailable' : s7NeedsAcc(b, who.key) ? 'Available' : 'For a traveler who brings a wheelchair'}" ${wcOk || wcMine ? '' : 'disabled'}>${ic('wheelchair-space', 'ads-icon--sm')}<span>Wheelchair space</span></button></li>`;
  const end = (items, id) => `<li class="s7map__end" id="${id}">${items.map(([i, l]) => `<span>${ic(i, 'ads-icon--sm')}${l}</span>`).join('')}</li>`;
  const tabs = pax.length > 1 ? `<div class="ads-tabs s7map__tabs" role="tablist" aria-label="Traveler choosing a seat">${pax.map(t => `<button class="ads-tab" type="button" role="tab" id="s7w-${t.key}" aria-selected="${t.key === who.key}" aria-controls="s7map-panel" tabindex="${t.key === who.key ? 0 : -1}" data-a="s7-who" data-v="${t.key}"><span>Traveler ${t.n}</span><span class="s7map__tabseat">${now(t.key).seat === 'WC1' ? 'Wheelchair space' : now(t.key).seat}</span></button>`).join('')}</div>` : '';
  const open = car.rows.reduce((a, x) => a + [...x.left, ...x.right].filter(s => !s.taken && !(accOnly && !s.acc) && !(s.acc && !s7NeedsAcc(b, who.key))).length, 0);
  const step = (d, l, i) => `<button class="s5-cx__step" type="button" data-a="s7-car" data-v="${cfg.cars[ci + d]}" aria-label="${l}"${ci + d < 0 || ci + d >= cfg.cars.length ? ' disabled' : ''}>${ic(i)}</button>`;
  const pager = cfg.single ? '' : `<div class="s7map__car"><p class="s7map__carname"><b>Car ${carNo}</b>${car.quiet ? ' · Quiet Car' : ''}<span>${open} open seat${open === 1 ? '' : 's'}${cfg.cars.length > 1 ? ` · ${seg.cls} is Cars ${cfg.cars[0]} to ${cfg.cars[cfg.cars.length - 1]}` : ''}</span></p>${cfg.cars.length > 1 ? `<div class="s5-cx__pager" role="group" aria-label="Cars">${step(-1, 'Previous car', 'chevron-left')}<span class="s5-cx__n" aria-live="polite"><span class="ads-sr-only">Car </span>${ci + 1}/${cfg.cars.length}</span>${step(1, 'Next car', 'chevron-right')}</div>` : ''}</div>`;
  const key = `<ul class="s7key" aria-label="Seat map key"><li><span class="s7seat s7seat--key" aria-hidden="true"></span>Available</li><li><span class="s7seat s7seat--key is-taken" aria-hidden="true"></span>Unavailable</li><li><span class="s7seat s7seat--key is-yours" aria-hidden="true"></span>Your seat</li><li><span class="s7seat s7seat--key is-picked" aria-hidden="true"></span>New choice</li><li>${ic('arrow-down', 'ads-icon--sm')}Faces backward</li><li>${ic('wheelchair', 'ads-icon--sm')}Accessible</li></ul>`;
  const changed = Object.keys(pick).length > 0;
  const party = `<div class="ads-summary s5-fsum s7st"><div class="ads-summary__head"><div><p class="ads-summary__title">Your seats on this train</p></div></div><ul class="ads-summary__list">${s7Seated(b).map(t => `<li>${ic(now(t.key).seat === 'WC1' ? 'wheelchair-space' : 'seat')}<span><b>${esc(t.label)}</b>: ${s7SeatText(cfg, now(t.key))}${pick[t.key] ? ` <span class="ads-lock">Was ${as[t.key].seat === 'WC1' ? 'wheelchair space' : as[t.key].seat}</span>` : ''}</span></li>`).join('')}</ul></div>`;
  return { title: 'Choose seats', kind: 'push', backIcon: true, noClose: true, cls: 'pane--s5 pane--s7 pane--s7map', offlineText: 'You can look at the seat map offline. Choosing a seat needs a connection.',
    body: `<p class="s7map__seg"><b>${esc(s7SegTitle(seg))}</b><span>${esc(seg.from.city)} → ${esc(seg.to.city)} · ${seg.cls}</span></p>${off ? alertBox('warning', 'You’re offline', 'You can look at the seat map. Connect to choose or change a seat.') : ''}${tabs}<div id="s7map-panel" ${pax.length > 1 ? `role="tabpanel" aria-labelledby="s7w-${who.key}"` : ''} class="s7map__panel"><p class="s7map__who">Choosing for <b>${esc(who.label)}</b>${accOnly ? ' · accessible seats and wheelchair space' : ''}</p>${pager}<p class="s7map__cafe">${ic('cafe', 'ads-icon--sm')}${cfg.cafe}</p>
      <ol class="s7map" aria-label="${cfg.single ? 'Seats' : `Car ${carNo} seats`}, front of the train first">${end([['arrow-up', 'Front of train'], ['gate', 'Exit']], 's7map-front')}${rows}${wc}${end([['toilet', 'Restroom'], ['luggage', 'Luggage'], ['gate', 'Exit']], 's7map-rear')}</ol>${key}</div>${party}`,
    foot: busyBtn(r, 'Confirm seats', 'Confirming your seats', `data-a="s7-seat-save" ${changed && !off ? '' : 'disabled'}`), footCls: 'ads-actionfooter' };
};
A['s7-who'] = (t, ri) => { const r = routeAt(ri); r.u.who = t.dataset.v; r.u.car = null; pendingFocus = `#s7w-${t.dataset.v}`; render(); };
A['s7-car'] = (t, ri) => { const r = routeAt(ri); r.u.car = +t.dataset.v; pendingFocus = '[data-a="s7-car"]:not([disabled])'; render(); };
A['s7-pick'] = (t, ri) => {
  const r = routeAt(ri), b = D().booking, seg = s7Segs(b).find(x => x.id === r.p.seg), cfg = s7Cfg(seg), as = s7Assign(b, seg), pax = s7Seated(b).filter(x => s7Eligible(b, seg, x.key)), who = pax.find(x => x.key === r.u.who) || pax[0];
  const carNo = r.u.car != null ? r.u.car : (r.u.pick[who.key] || as[who.key]).car, id = t.dataset.seat, orig = as[who.key];
  if (orig.car === carNo && orig.seat === id) delete r.u.pick[who.key]; else r.u.pick[who.key] = { car: carNo, seat: id, by: 'you' };
  r.u.car = carNo; pendingFocus = `[data-a="s7-pick"][data-seat="${id}"]`; render();
};
// NMA-779 AC#4: the change is confirmed only when the back end says so. If it fails, the last confirmed seats stay.
A['s7-seat-save'] = (t, ri) => {
  const r = routeAt(ri), b = D().booking, seg = s7Segs(b).find(x => x.id === r.p.seg), as = s7Assign(b, seg);
  if (V().net === 'offline') { toast('You’re offline. Connect to change your seat.', 'error'); return; }
  if (s7HoldGone()) return;
  r.u.busy = true; render();
  setTimeout(() => { if (!r.u.busy) return; r.u.busy = null;
    if (TB.s7chg === 'fail') { r.u.pick = {}; r.u.car = null; pendingFocus = '.s7seat.is-yours'; toast('We couldn’t change your seats. You still have the seats you had before.', 'error'); return; }
    Object.assign(as, r.u.pick); s7HoldTouch(); toast(Object.keys(r.u.pick).length > 1 ? 'Your seats are confirmed.' : 'Your seat is confirmed.'); popTo(+ri - 1);
  }, 900);
};

// ---------- NMA-774: trip summary ----------
// It is not a page of its own (NMA-774 comment, 29 Dec 2026: design decides where it shows). It sits at the top of every step
// after Accommodations as the "Trip total so far" accordion, closed until the customer opens it, and is open on the
// payment step. Everything in it is already on the device, so it works offline; only Trip details can need a call.
const s7Leg = l => l === 'ret' ? 'Return' : 'Departure';
function s7SumLeg(b, leg, o) {
  const s = (D().s5sel || {})[leg]; if (!s) return '';
  const res = s5Trips(b, leg), tr = res.list.find(x => x.id === s.trip); if (!tr) return '';
  const segs = s7Segs(b).filter(q => q.leg === leg), multi = segs.length > 1, n = travelerCount(b), pr = intentOf(b) === 'pr', combo = s.combo != null ? s5Combos(tr, res, s.cls, b, s.rtype || undefined)[s.combo] : null, fs = s5FareSet(b, tr, res, s.cls, combo, s.rtype), base = (fs.fares.find(x => x[0] === s.fare) || fs.fares[0])[1];
  const total = pr ? fs.total(s6PrUnit(b, tr, s.cls, combo, s.rtype)) : s5SelTotal(b, tr, res, s), note = pr ? '' : s5CodeNote(b, tr, s.cls, combo ? null : base, fs.rooms);
  // AC2: the results card for this trip; its header opens Trip details (Route details and Amenities)
  const card = s6TripCard(b, tr, res).replace(/data-a="(?:s5-trip-open|info" data-topic="s5-trip:[^"]*)"/, `data-a="s7-sum-trip" data-leg="${leg}"`).replace('aria-label="Your trip"', `aria-label="${s7Leg(leg)} trip"`);
  const at = m => `${s5tpDate(addDays(res.date, Math.floor(m / 1440)))}, ${s5kTime(m)}`, stn = q => `${esc(q.name)}, ${esc(q.city)}, ${q.st} (${q.code})`;
  // AC1, AC4: one Summary card for each train or bus: stations and times (on a single train the trip card has them), class, seats
  // A single train has one card: its class and seats join the fare. Seats aren't repeated on the Seats step.
  const row = (icon, x) => `<li>${ic(icon)}<span>${x}</span></li>`;
  const inside = q => { const cfg = s7Cfg(q), lvl = s.lvl && q.cls !== 'Rooms' && (!multi || tr.levels === `${q.name} ${q.num}`) ? ` · ${s.lvl === 'lower' ? 'Lower' : 'Upper'} level` : '';
    return row(q.cls === 'Rooms' ? 'bedroom' : 'seat', `${s5SegQty(b, q.cls, q.rt)}${lvl}`) + (o.noSeats ? '' : cfg ? s7SeatRows(b, cfg, s7Assign(b, q)) : row('info-circle', s7NoSeats(q))); };
  const svc = !multi ? '' : segs.map((q, i) => {
    const op = s5Op(tr, q);
    return `<div class="ads-summary s5-fsum s7st" role="group" aria-label="Service ${i + 1}: ${q.num} ${esc(q.name)}"><div class="ads-summary__head"><div><p class="ads-summary__title">${q.num} ${esc(q.name)}</p><p class="s5-fsum__route">${esc(q.from.city)} → ${esc(q.to.city)} · ${s5kDur(q.arr - q.dep)}${op ? `<br>${esc(op)}` : ''}</p></div><span class="s5am-svc__n">Service ${i + 1}</span></div><ul class="ads-summary__list">${row('clock', `<b>Departs</b> ${at(q.dep)}<br>${stn(q.from)}`)}${row('clock', `<b>Arrives</b> ${at(q.arr)}<br>${stn(q.to)}`)}${inside(q)}</ul></div>${s5Lay(tr, q, i, true)}`; // AC5, AC6: the layover or self-transfer, as in Route details
  }).join('');
  const sub = [multi && combo ? esc(combo.title) : '', total == null ? '' : `total for ${s5Plural(n, 'traveler')}`].filter(Boolean).join(' · ');
  const op1 = multi ? '' : s5Op(tr, segs[0]);
  const fare = `<div class="ads-summary s5-fsum s7st" role="group" aria-label="Fare"><div class="ads-summary__head"><div><p class="ads-summary__title">${/fare$/i.test(s.fare) ? esc(s.fare) : `${esc(s.fare)} fare`}</p>${sub ? `<p class="s5-fsum__route">${sub.charAt(0).toUpperCase()}${sub.slice(1)}</p>` : ''}</div>${total == null ? '' : `<b class="s7sum__amt">${s5Price(b, total)}</b>`}</div>${multi && !pr ? '' : `<ul class="ads-summary__list">${multi ? '' : (op1 ? row('info-circle', esc(op1)) : '') + inside(segs[0])}${pr ? row('info-circle', 'Pass Rider travel rules apply') : ''}</ul>`}${pr ? '' : `<p class="s7f__bag">${ic('luggage', 'ads-icon--sm')}Baggage allowance</p><ul class="ads-summary__list" aria-label="Baggage allowance">${s6Bags(s.fare).map(x => row('check', x)).join('')}</ul>`}${note}</div>`;
  const H = o.page ? 'h4' : 'h3';
  return `<section class="s7sum__leg" aria-label="${s7Leg(leg)}">${b.trip === 'rt' ? `<${H} class="s5-dsec s7sum__h${o.page ? ' s7sum__h--sm' : ''}">${s7Leg(leg)}</${H}>` : ''}${card}${svc}${fare}</section>`;
}
// AC3: each direction on its own, then the trip total as the Return step shows it
function s7Sum(b, o = {}) {
  const rt = b.trip === 'rt', dep = s5LegCost(b, 'dep'), ret = rt ? s5LegCost(b, 'ret') : null;
  return `<div class="s7sum">${s7SumLeg(b, 'dep', o)}${rt ? s7SumLeg(b, 'ret', o) : ''}${rt && intentOf(b) !== 'pr' && dep != null && ret != null ? `<p class="s5-rttot"><span>Trip total</span><b>${s5Money(b, dep + ret)}</b></p>` : ''}</div>`;
}
function s7SumBand(b, o) {
  if (!(D().s5sel || {}).dep) return '';
  ref('774');
  snote('NMA-774, not yet designed: the trip summary isn’t its own page. It is the same accordion on Traveler information, Add-ons and Seats, closed at first, and it stays open or closed as you move on. Every traveler gets it, Pass Riders and corporate travelers too. It is built from the trip card, the Summary card, the transfer rows from Route details and the baggage lines from the fare cards. Where it shows is for design to confirm; analytics (NMA-774 comment) waits on that.');
  return `<details class="ads-accordion ads-accordion--sm s5-totacc s7sumacc"${s5().sumOpen ? ' open' : ''}><summary><span class="s5-totacc__sum"><span>Trip summary</span><b>${b.from} <span aria-hidden="true">→</span><span class="ads-sr-only">to</span> ${b.to}${b.trip === 'rt' ? '<span class="ads-sr-only">, round trip</span>' : ''}</b></span>${ic('chevron-down')}</summary><div class="ads-accordion__panel">${s7Sum(b, o)}</div></details>`;
}
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('s7sumacc')) s5().sumOpen = e.target.open; }, true);
// AC2 and the network rules: Trip details to read, without classes to choose. A trip that was opened before shows what was last
// received, also offline. One that wasn't needs a call: offline it isn't opened, a slow one times out after 120 seconds.
A['s7-sum-trip'] = t => {
  const sh = sheet(), leg = t.dataset.leg === 'ret' ? 'ret' : 'dep', key = `${leg}:${t.dataset.trip}`, seen = sh.s5Opened = sh.s5Opened || [], once = seen.includes(key);
  if (!once && V().net === 'offline') { toast('You’re offline. Connect to see trip details.', 'error'); return; }
  s5().dtab = 'route'; s5().fsvc = 0;
  push('s5trip', { leg, trip: t.dataset.trip, once, view: true }, sh.stack.length - 1);
  sheet().stack[sheet().stack.length - 1].opener = `[data-a="s7-sum-trip"][data-leg="${leg}"]`;
  if (!once) s7TripLoad(sheet().stack[sheet().stack.length - 1], seen, key);
};
function s7TripLoad(r, seen, key) {
  const net = V().net, slow = net === 'slow' || net === 'slow6', here = () => nav().sheet && nav().sheet.stack.includes(r);
  r.u.alert = null; r.u.retry = () => { if (V().net === 'offline') { toast('You’re offline. Connect to see trip details.', 'error'); return; } s7TripLoad(r, seen, key); pendingFocus = 'title'; render(); };
  setTimeout(() => { if (!here()) return;
    if (V().net === 'offline') r.u.alert = { kind: 'custom', tone: 'warning', title: 'You’re offline', text: 'Connect to see trip details.', action: alertLink('retry', 'Try again') };
    else if (slow) r.u.alert = { kind: 'custom', tone: 'warning', title: 'This is taking longer than usual', text: 'Check your connection and try again.', action: alertLink('retry', 'Try again') }; // no Dismiss: there is nothing behind it to read
    else if (net === 'error') r.u.alert = { kind: 'custom', tone: 'error', title: 'We couldn’t load trip details', text: 'Something went wrong on our side. Try again in a moment.', action: alertLink('retry', 'Try again') };
    else { r.u.ready = true; seen.push(key); }
    pendingFocus = r.u.alert ? '[data-a="retry"]' : 'title'; render(); }, slow ? (net === 'slow' ? NET_TIMEOUT_MS : 6000) : S5_TRIP_LOAD);
}
// The last step before the customer confirms and pays (AC1). Payment is other stories; this step holds its place and shows the summary open.
SCR.s5sum = (r, ri) => {
  const b = D().booking; ref('774');
  snote('NMA-774 AC1: the trip summary can be read before the customer confirms and pays, so it is open on the payment step. Payment itself isn’t part of Sprint 7.');
  return { title: 'Payment', kind: 'push', backIcon: true, cls: 'pane--s5 pane--s7', offlineText: 'You can review your trip offline. Paying needs a connection.',
    body: `${alertBox('success', 'In your cart', 'Your trip is held in your cart while you finish booking.')}<h3 class="s5-dsec s7sum__h">Trip summary</h3>${s7Sum(b, { page: true })}<div class="handoff"><span class="handoff__tag">Prototype handoff</span><p class="ads-body-small">Payment and checkout come next. They aren’t part of Sprint 7.</p></div>` };
};

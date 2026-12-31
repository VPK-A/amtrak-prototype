/* Sprint 4 prototype: shared traveler model and per-traveler assistance (all four concepts).
   - travelerList(b) lists everyone on the booking, for every booking mode: standard (passenger types,
     NMA-611), TripLink Corporate (1 traveler, NMA-622) and Pass Rider (you, spouse or employee, dependents,
     Companion Pass travelers; NMA-1017, 1018).
   - Assistance is traveler-specific (NMA-615 AC1, NMA-1019). Traveler 1 keeps b.assist, the record the
     Profile prefills (NMA-614 BR5.1); everyone else has a record in b.ta[key].
   - A personal companion needs another traveler with a disability, one companion each (NMA-615 BR2.1, 2.2).
     Their passenger discount becomes Companion; the earlier choice returns if they change type (NMA-43 BR8).
   - Three different "companions" are kept apart: the personal companion (assistance type, Companion
     discount), the Companion Pass (Pass Rider employees, 8 a year, NMA-1018) and the companion coupon (a code
     that needs two travelers, NMA-613 scenario 13). */

function travelerList(b) {
  const d = D(), it = intentOf(b), out = [];
  if (it === 'corporate') out.push({ key: 'adult-1', type: 'adult', short: 'Adult' }); // Figma TR.21: "Traveler 1: adult"
  else if (it === 'pr' && d.passrider) {
    if (prMe(b)) out.push({ key: 'pr-you', type: 'pr', short: prMeName(d) });
    if (b.prType !== 'business') {
      const f = b.prPax;
      prPeople(d).filter(p => prPicked(b)[p.id]).forEach(p => out.push({ key: `pr-${p.id}`, type: 'pr', short: p.name }));
      for (let i = 1; i <= f.comp; i++) out.push({ key: `pr-comp-${i}`, type: 'pr', short: `Companion Pass ${i}` });
    }
  } else paxList(b).forEach(t => out.push({ key: t.key, type: t.type, i: t.i, short: PAX_LABEL[t.type] }));
  return out.map((t, n) => Object.assign(t, { n: n + 1, label: `Traveler ${n + 1} · ${t.short}` }));
}
const firstKey = b => (travelerList(b)[0] || {}).key;
// Whose record b.assist is. Concepts 1 and 3 tie it to the account holder ('adult-1', or 'pr-you' for Pass
// Rider), so it can't move to someone else when travelers are removed or the booker leaves themselves off.
// The archived concepts keep their original rule (whoever is first).
const holderKey = b => v1() ? (intentOf(b) === 'pr' ? 'pr-you' : 'adult-1') : firstKey(b);
const travelerLabel = (b, key) => (travelerList(b).find(t => t.key === key) || { label: 'a traveler no longer on this booking' }).label;
// The assistance record for one traveler: { m, done, fromProfile }
function assistRec(b, key) {
  b.ta = b.ta || {};
  if (!key || key === holderKey(b)) return { m: b.assist, done: b.assistDone, fromProfile: b.assistFromProfile };
  return b.ta[key] || { m: blankAssist(), done: false };
}
function clearAssistRec(b, key) {
  b.ta = b.ta || {};
  if (!key || key === holderKey(b)) { b.assist = blankAssist(); b.assistDone = false; b.assistFromProfile = false; }
  else delete b.ta[key];
}
function setAssistRec(b, key, m) {
  b.ta = b.ta || {};
  if (!key || key === holderKey(b)) { b.assist = m; b.assistDone = true; b.assistFromProfile = false; }
  else b.ta[key] = { m, done: true };
  if (perTraveler()) setAsk(b, key || holderKey(b), true);
}
// Concepts 1 and 3: each traveler has their own "Traveler with disability or need help?" checkbox in Traveler
// details (b.ask). b.assistOn is derived from it (any traveler checked), so shared summaries keep working.
// The archived concepts keep one booking-level indication (b.assistOn).
const perTraveler = () => v1();
const asks = (b, key) => perTraveler() ? !!(b.ask && b.ask[key]) : !!b.assistOn;
function setAsk(b, key, on) { b.ask = b.ask || {}; if (on) b.ask[key] = true; else delete b.ask[key]; syncAsk(b); }
function syncAsk(b) { if (perTraveler()) b.assistOn = travelerList(b).some(t => asks(b, t.key)); }
// The assistance type that counts for a traveler: only once answered, and only while that traveler asks for help
function assistCat(b, key) { const a = assistRec(b, key); return asks(b, key) && a.done && a.m.cat !== 'none' ? a.m.cat || null : null; }
const catCount = (b, cat, except) => travelerList(b).filter(t => t.key !== except && assistCat(b, t.key) === cat).length;
// NMA-615 BR2.1–2.2: each traveler with a disability may bring one personal companion. Proposal awaiting team
// confirmation: assistance doesn't pair a companion with a specific traveler. It only checks the count (no more
// companions than travelers with a disability); who accompanies whom is collected in Traveler information.
const companionOf = () => null; // no pairing any more (kept for the archived concepts)
// Who can choose Personal companion depends on the number of travelers, not on who has already answered (design
// update 14 Dec 2026). With one traveler it is off. With two or more it is open to every traveler, Traveler 1
// included, even before anyone has chosen "I have a disability", so a parent can say they are their child's
// companion before answering for the child. It closes only when choosing it would leave fewer travelers who could
// have a disability than companions. Whether every companion has a traveler with a disability is checked when the
// travelers are saved (and at Find trains), not while answering.
const companionOpen = (b, key) => { const n = travelerList(b).length, c = catCount(b, 'companion', key) + 1; return n >= 2 && c <= n - c; };
// Companion errors show on the travelers screen once the travelers have been saved (or Find trains tapped), or
// when removing or changing a traveler with a disability leaves a companion without one. Until then a companion
// chosen first isn't marked as an error.
const compCheckOn = b => !!b.compCheck;
const shownTravelerError = (b, t) => compCheckOn(b) ? travelerError(b, t) : '';
const shownAssistProblems = b => compCheckOn(b) ? assistProblems(b) : [];
// The companions over the allowance, in traveler order (the first ones within it are fine)
function extraCompanions(b) {
  const list = travelerList(b), allow = catCount(b, 'disability');
  return list.filter(t => assistCat(b, t.key) === 'companion').slice(allow);
}
// Problems that stop the search: more personal companions than travelers with a disability
function assistProblems(b) {
  if (!b.assistOn) return [];
  return extraCompanions(b).map(t => `${t.label} is a personal companion, but there are more personal companions than travelers with a disability. Each traveler with a disability may bring one. Edit ${t.label}’s assistance.`);
}
// Errors that belong to one traveler (from the shared rules)
function travelerError(b, t) {
  if (!extraCompanions(b).some(x => x.key === t.key)) return '';
  return catCount(b, 'disability') ? 'There are more personal companions than travelers with a disability. Each traveler with a disability may bring one. Edit this traveler’s assistance, or remove it.' : 'A personal companion needs a traveler with a disability on this booking.';
}
// Passenger discount from assistance (standard and TripLink Personal bookings only): PWD or Companion
function assistDiscount(b, key) {
  if (!['standard', 'personal'].includes(intentOf(b))) return null;
  const c = assistCat(b, key);
  return c === 'disability' ? 'pwd' : c === 'companion' && !travelerError(b, travelerList(b).find(t => t.key === key) || { key }) ? 'companion' : null; // only a companion within the allowance gets Companion
}
function assistLine(b, key) {
  const a = assistRec(b, key);
  if (!asks(b, key)) return 'Not requested';
  if (!a.done) return 'Not answered';
  return !a.m.cat || a.m.cat === 'none' ? ASSIST_COPY.noneSummary : CATS[a.m.cat];
}
// One line for compact hosts (Compact rows, Guided summaries)
function assistSummaryLine(b) {
  if (!b.assistOn) return 'Not requested';
  const list = travelerList(b), asked = list.filter(t => assistRec(b, t.key).done && assistRec(b, t.key).m.cat && assistRec(b, t.key).m.cat !== 'none');
  if (!asked.length) return list.some(t => assistRec(b, t.key).done) ? ASSIST_COPY.noneSummary : 'Questions not answered yet';
  if (list.length === 1) return CATS[asked[0] && assistRec(b, asked[0].key).m.cat] || 'Not answered';
  return `${asked.length} of ${list.length} travelers`;
}

// Concise traveler summary for the Fare Finder: only selections that were made (no "None chosen" labels)
function travelerChoices(b) {
  const it = intentOf(b), parts = [];
  if (['standard', 'personal'].includes(it)) { const d = discSummary(b); if (d !== 'None chosen') parts.push(d); }
  if (it === 'pr' && b.prType !== 'business') { const kids = travelerList(b).filter(t => prKind(b, t.key) === 'child').length; if (kids) parts.push(`${kids} child${kids > 1 ? 'ren' : ''}`); }
  const n = travelerList(b).filter(t => { const a = assistRec(b, t.key); return asks(b, t.key) && a.done && a.m.cat && a.m.cat !== 'none'; }).length;
  const asked = travelerList(b).filter(t => asks(b, t.key)).length, miss = assistMissing(b).length;
  if (miss) parts.push(`Assistance answered for ${asked - miss} of ${asked}`);
  else if (n) parts.push(`Assistance for ${n} traveler${n > 1 ? 's' : ''}`);
  if (assistProblems(b).length) parts.push('Assistance needs a change');
  return parts.join(' · ');
}
// Short form for summaries: "Assistance for 2 travelers"
function assistShort(b) {
  if (!b.assistOn) return '';
  const n = travelerList(b).filter(t => { const a = assistRec(b, t.key); return asks(b, t.key) && a.done && a.m.cat && a.m.cat !== 'none'; }).length;
  return n ? `Assistance for ${n} traveler${n > 1 ? 's' : ''}` : 'Assistance not answered yet';
}
// ---------- Shared component: every traveler's assistance, with Add or Edit ----------
function assistTravelerList(b) {
  const list = travelerList(b), prob = shownAssistProblems(b);
  const rows = list.map(t => {
    const a = assistRec(b, t.key), items = a.done ? assistSummaryItems(a.m) : [], disc = assistDiscount(b, t.key);
    const tag = a.done && t.n === 1 && a.fromProfile ? '<span class="ads-lock">From your profile</span>' : '';
    const c = a.done ? a.m.cat : null;
    const sub = (a.done ? items.slice(1).filter(x => x !== 'No other needs') : []).join(' · ');
    const pair = c === 'disability' ? '<span class="atl__sub">May bring one personal companion</span>' : '';
    const discNote = disc ? `<span class="atl__disc">${TDISC_LABEL[disc]} discount applies</span>` : '';
    const state = !a.done || !c || c === 'none' ? 'No assistance requested' : items[0];
    const acts = `<button class="ads-btn ads-btn--tertiary ads-btn--sm" type="button" data-a="assist-edit" data-t="${t.key}" aria-label="${a.done ? 'Edit' : 'Add'} assistance for ${esc(t.label)}">${a.done ? 'Edit' : 'Add'}</button>${a.done ? `<button class="ads-btn ads-btn--tertiary ads-btn--sm" type="button" data-a="assist-remove" data-t="${t.key}" aria-label="Remove assistance for ${esc(t.label)}">Remove</button>` : ''}`;
    const terr = shownTravelerError(b, t);
    return `<li class="atl__row${a.done && c && c !== 'none' ? ' is-requested' : ''}${terr ? ' has-error' : ''}"><div class="atl__text"><span class="atl__who">${esc(t.label)} ${tag}${a.done && c && c !== 'none' ? '<span class="atl__badge">Requested</span>' : ''}</span><span class="atl__val">${esc(state)}</span>${sub ? `<span class="atl__sub">${esc(sub)}</span>` : ''}${pair}${discNote}${terr ? `<span class="ads-helper ads-helper--error">${ic('alert-diamond')}<span>${esc(terr)}</span></span>` : ''}</div><div class="atl__acts">${acts}</div></li>`;
  }).join('');
  const err = prob.length ? `<p class="ads-helper ads-helper--error" id="atl-err" role="alert" tabindex="-1">${ic('alert-diamond')}<span>${prob.length > 1 ? `${prob.length} travelers need changes to their assistance.` : 'A traveler needs a change to their assistance.'} See below.</span></p>` : '';
  return `<div class="atl"><p class="atl__head">${list.length > 1 ? 'Answer for each traveler who needs help. Others can stay without answers.' : 'Answer the questions for this traveler.'}</p>${err}<ul class="atl__list" aria-label="Assistance by traveler">${rows}</ul></div>`;
}

// ---------- Pass Rider eligibility (NMA-623, 1016, 1017) ----------
// Employees, retirees, spouses and dependents 16 or older can book on their own (NMA-1017 table). A dependent
// 15 or younger can open Pass Rider travel too (Figma TR.26, TR.27, owner decision 30 Nov 2026) but travels as a
// Child and needs an adult on the booking (prProblems). The pass file has no dependent age or date of birth, so
// the prototype takes it from the reviewer fixture (Scenario › Pass Rider dependent 15 or younger). How the app
// learns relationship and age is open (Q16).
function prCanStart(d) {
  const p = d.passrider;
  if (!p) return { ok: false, text: 'Add your Amtrak employee pass details in profile to book Pass Rider travel.' };
  return { ok: true };
}

// Demo state (Flow › J): two adults, Traveler 1 with a disability, Traveler 2 as their personal companion
V3_PLACES.companion = () => {
  const b = D().booking; b.from = b.from || 'NYP'; b.to = b.to || 'WAS'; b.pax.adult = 2; b.assistOn = true;
  setAssistRec(b, 'adult-1', { cat: 'disability', dis: ['mobility'], wc: false, needs: ['station'] });
  b.ta['adult-2'] = { m: { cat: 'companion', dis: [], wc: null, needs: ['station', 'seat'] }, done: true }; setAsk(b, 'adult-2', true);
  if (v2()) sheet().stack[0].u.open = 'who';
  render();
};

// ---------- Actions ----------
// Remove one traveler's assistance; the others keep theirs
A['assist-remove'] = t => {
  const b = D().booking, key = t.dataset.t, label = travelerLabel(b, key), before = extraCompanions(b).length;
  clearAssistRec(b, key); if (perTraveler()) setAsk(b, key, false);
  const comp = extraCompanions(b).length > before; if (comp) b.compCheck = true; // removing a traveler with a disability: show the companion error now
  pendingFocus = `[data-a="assist-answer"][data-t="${key}"], [data-a="assist-edit"][data-t="${key}"]`;
  toast(comp ? `Assistance removed for ${label}. There are now more personal companions than travelers with a disability.` : `Assistance removed for ${label}`, 'info');
};
// Opening the questionnaire needs a connection (NMA-973); once open it can be finished offline (NMA-995–997)
// Three cases (NMA-973, 995–997): turning assistance on or off works offline; opening a traveler's questions
// for the first time needs a connection; questions already opened in this booking can be finished or
// reviewed offline. b.taSeen remembers which travelers' questions were opened.
const assistSeen = (b, key) => !!(b.taSeen && b.taSeen[key]);
function assistOffline(returnFocus, key) {
  const b = D().booking; key = key || firstKey(b);
  if (V().net !== 'offline') { b.taSeen = b.taSeen || {}; b.taSeen[key] = true; b.formLoaded = true; b.assistOffline = null; return false; }
  if (assistSeen(b, key)) return false; // once this traveler's questions have been opened, they work offline (NMA-996, 997)
  toast('You’re offline. Connect to the internet to continue.', 'error'); // Figma TR.28: the error toast, the questions don't open
  return true;
}
A['assist-edit'] = (t, ri) => {
  const key = (t && t.dataset && t.dataset.t) || firstKey(D().booking);
  if (assistOffline(`[data-a="assist-edit"][data-t="${key}"], [data-a="assist-edit"]`, key)) return;
  push('assist', { t: key }, +ri);
};
A['assist-offline-ok'] = () => { D().booking.assistOffline = null; pendingFocus = '[data-a="fl-assist-off"], [data-a="fl-assist-on"]'; render(); };
A['assist-toggle'] = (t, ri) => {
  const b = D().booking; b.assistOn = t.checked;
  if (b.assistOn && !b.assistDone) { /* as before: checking it starts with Traveler 1's questions */ if (assistOffline(`#${t.id}`, firstKey(b))) { render(); return; } push('assist', { t: firstKey(b) }, +ri); return; }
  pendingFocus = `#${t.id}`; render();
};
A['fl-assist-on'] = (t, ri) => {
  const b = D().booking; b.assistOn = true;
  if (!b.assistDone) { if (assistOffline('[data-a="fl-assist-on"]', firstKey(b))) { render(); return; } push('assist', { t: firstKey(b) }, +ri); return; }
  pendingFocus = '[data-a="assist-edit"]'; render();
};
A['assist-confirm'] = (t, ri) => {
  const r = routeAt(ri), x = r.u.d, b = D().booking, key = r.p.t || firstKey(b), who = (travelerList(b).find(z => z.key === key) || { label: 'Traveler 1' }).label;
  const e = assistErrors(x, 'booking', who);
  if (x.cat === 'companion' && !companionOpen(b, key)) e.cat = companionWhy(b, key).replace(/^Not available: /, '');
  if (Object.keys(e).length) { r.u.err = e; if (v2()) r.u.step = e.cat ? 'cat' : e.dis ? 'dis' : 'wc'; render(); focusFirstError(); return; }
  // Replacing a different discount with Traveler with disability asks first (design review). Only when a discount is
  // actually replaced: not when none was selected, when PWD already applies, or for station help without a disability.
  // Existing eligibility and precedence rules are unchanged (assistDiscount decides what applies).
  const trav = travelerList(b).find(z => z.key === key) || { key, type: 'adult', n: 1 };
  const willPwd = x.cat === 'disability' && ['standard', 'personal'].includes(intentOf(b)), saved = fromDraft(x);
  const before = willPwd ? tdiscOf(b, trav) : null; // discounts apply only to a regular booking (Pass Rider and TripLink travelers have none)
  const replacing = willPwd && before && !['none', 'pwd'].includes(before);
  if (replacing && !r.u.replaceOk) {
    return dialog({ title: 'Replace your discount?', returnFocus: '[data-a="assist-confirm"]',
      body: `The Traveler with disability discount will replace your ${esc(TDISC_LABEL[before] || before)} discount. Only one discount can be applied per traveler.`,
      actions: [['Replace discount', 'primary', () => { r.u.replaceOk = true; A['assist-confirm'](t, ri); }], ['Keep editing', 'secondary', null]] });
  }
  r.u.replaceOk = false;
  // Proposal awaiting team confirmation: nothing selected means no assistance is requested (no "I do not need
  // assistance" option). Clearing everything removes this traveler's request and updates the summary.
  if (!x.cat) {
    clearAssistRec(b, key); if (perTraveler()) setAsk(b, key, false);
    if (b.discReplaced && b.discReplaced[key]) { const o = Object.assign({}, b.discReplaced); delete o[key]; b.discReplaced = o; }
    r.u.dirty = false; popTo(+ri - 1); pendingFocus = `[data-a="assist-answer"][data-t="${key}"], [data-a="assist-edit"]`; render(); return;
  }
  if (replacing) { b.discReplaced = Object.assign({}, b.discReplaced, { [key]: before }); }
  else if (b.discReplaced && b.discReplaced[key] && !willPwd) { const o = Object.assign({}, b.discReplaced); delete o[key]; b.discReplaced = o; }
  setAssistRec(b, key, saved); b.assistOn = true;
  r.u.dirty = false; popTo(+ri - 1); pendingFocus = `[data-a="assist-edit"][data-t="${key}"], [data-a="assist-edit"]`;
  const back = routeAt(+ri - 1); // opened from the Travelers screen: go on to the next unanswered traveler
  const next = perTraveler() && back && back.s === 'travelers' && assistMissing(b)[0]; if (next) pendingFocus = `[data-a="assist-answer"][data-t="${next.key}"]`; // the next traveler still to answer
  render();
};

// ---------- "Traveler with disability or need help?" for each traveler, in Traveler details (NMA-973) ----------
// Direction: the indication sits inside each traveler's details, not as one checkbox for the whole Travelers
// section. Checking it asks for that traveler's answers (Answer opens their questions: the first time needs a
// connection, NMA-973; once loaded they work offline, NMA-996, 997). Unchecking keeps the answers for this
// trip but stops them counting. The Fare Finder's Travelers summary shows the state.
const ASSIST_TEXT = ASSIST_COPY.entryHelp; // placeholder for AEM text (NMA-973 BR1)
const assistMissing = b => travelerList(b).filter(t => asks(b, t.key) && !assistRec(b, t.key).done);
function assistAsk(b, t, r, summary = '', card = null) {
  ref('973', '615', '614'); q(7);
  const C = ASSIST_COPY, a = assistRec(b, t.key), saved = asks(b, t.key) && a.done, id = `ask-${t.key}`;
  const busy = r && r.u.busyWhat === 'assist' && r.u.busyKey === t.key && r.u.busy;
  // One call to action: Add assistance opens this traveler's questionnaire; once answers are confirmed it becomes
  // Edit assistance, with Remove beside it
  const btn = (act, label, kind, icon) => `<button class="ads-btn ads-btn--${kind} ads-btn--sm" type="button" data-a="${act}" data-t="${t.key}"${act === 'assist-answer' ? ` id="${id}"` : ''} aria-describedby="${id}-h">${icon ? ic(icon, 'ads-icon--sm') : ''}${label}<span class="ads-sr-only"> for ${esc(t.label)}</span></button>`;
  const acts = busy ? loadGroup('Loading', 'cancel-busy', { status: true, cls: 'ffassist__busygroup' })
    : saved ? btn('assist-edit', C.editCta, 'secondary', 'edit') + btn('assist-remove', C.removeCta, 'tertiary') : btn('assist-answer', C.addCta, 'secondary', 'plus');
  // Content above traveler details (comparison setting): the copy is shown once above the section, not in each card
  if (assistAbove()) return `<div class="tassist tassist--bare">${saved ? summary : ''}<div class="tassist__acts">${acts.replace(/aria-describedby="[^"]*"/g, 'aria-describedby="tassist-intro"')}</div></div>`;
  // Figma TR.17–TR.20 (regular and TripLink): the question and its help stay above the saved card; Figma TR.8 (Pass
  // Rider) starts at the "Assistance" label. The traveler's error sits under the card, the extra details under that.
  const ask = intentOf(b) === 'pr' ? '' : `<p class="tassist__label">${C.entryLabel}</p><p class="tassist__help" id="${id}-h">${C.entryHelp}</p>`;
  if (saved && card && !busy) return `<div class="tassist tassist--saved"><div class="tassist__head"><p class="tassist__field">Assistance</p>${card.tag}</div>${card.html}${card.err || ''}${card.more || ''}<div class="tassist__acts"><button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-a="assist-remove" data-t="${t.key}">${ic('minus', 'ads-icon--sm')}Remove assistance<span class="ads-sr-only"> for ${esc(t.label)}</span></button></div></div>`;
  return `<div class="tassist"><p class="tassist__field" aria-hidden="true">Assistance</p><p class="tassist__label">${C.entryLabel}</p><p class="tassist__help" id="${id}-h">${C.entryHelp}</p>${saved ? summary : ''}<div class="tassist__acts">${acts}</div></div>`;
}
// Network problems opening a traveler's questions show once, above the travelers
const assistNetAlert = r => r && r.u.busyWhat === 'assist' ? netAlert(r) : '';
// Checking the box goes straight to that traveler's questions (same connection handling as Add). If they're
// abandoned, the box stays checked and the traveler shows Add. Answers already kept for this trip come back
// without reopening the questions.
A['assist-ask'] = (t, ri) => {
  const b = D().booking, r = routeAt(ri), key = t.dataset.t; setAsk(b, key, t.checked); if (r) { r.u.busyWhat = null; r.u.alert = null; }
  pendingFocus = `#ask-${key}`;
  if (t.checked && !assistRec(b, key).done) return A['assist-answer']({ dataset: { t: key } }, ri);
  render();
};
// Answer: opens one traveler's questions (needs a connection the first time)
A['assist-answer'] = (t, ri) => {
  const r = routeAt(ri), b = D().booking, key = t.dataset.t;
  r.u.busyWhat = 'assist'; r.u.busyKey = key;
  const go = () => { r.u.busyWhat = null; b.formLoaded = true; b.taSeen = b.taSeen || {}; b.taSeen[key] = true; push('assist', { t: key }, +ri); };
  if (assistSeen(b, key)) return go(); // already opened for this traveler: no request, works offline (NMA-996, 997)
  runNet(r, () => null, go, { what: 'open the assistance questions' });
};

// =====================================================================
// NMA-29 mobility questions on their own page (Amtrak.com "Assistance Requests" pattern). Opened by checking
// Accessible seat or answering wheelchair space (r.p.q: needs, sit or bring), or by Answer/Change on the form.
// Finishing fills the control that opened it; Back from the first step returns with it unfilled.
// =====================================================================
const mobParent = r => sheet().stack[+r.p.pri];
SCR['assist-mob'] = (r, ri) => {
  const par = mobParent(r), q = r.p.q, src = r.p.edit || !par.u.mobPending ? par.u.d : par.u.mobPending.after;
  if (!r.u.d) r.u.d = { mob: src.mob || '', mobHelp: src.mobHelp || '', mobType: src.mobType || '', dev: src.dev || '', saTask: src.saTask || '', saSize: src.saSize || '', saHave: 'yes' };
  r.u.guard = false; // leaving is abandoning: nothing to discard
  const who0 = par.s === 'assist' || par.s === 's7trav' ? assistWho(par) : null, whoRow = `<div class="mobq__who"><span class="ads-body-emphasis">${esc(who0 ? assistHeading(who0) : prMeName(D()))}</span><span class="ads-body-small">${esc(who0 ? PAX_LABEL[who0.type] || '' : 'Adult')}</span></div>`;
  if (q === 'large' || q === 'sa') { // NMA-628: a large service animal asks the skill or task only (AC3); a service animal asks it and the size, Small or Medium (AC1, BR1.2)
    ref('628'); const sm = q === 'sa', task = (r.u.d.saTask || '').trim(), sizeOk = !sm || ['small', 'medium'].includes(r.u.d.saSize), ok_ = !!task && sizeOk, showErr = r.u.saErr;
    const field = fieldHtml({ id: 'mobq-satask', f: 'saTask', label: sm ? AC.saSmQ : AC.saLargeQ, value: r.u.d.saTask || '', req: true, max: 200, placeholder: AC.saLargePh, live: true, err: (showErr || r.u.taskLeft) && !task ? AC.err.saTaskReq : '' }); // r.u.taskLeft: the field was left empty (interact.js)
    const sizes = sm ? AC.saSizes.map(([v, l]) => `<div class="mobq__card${r.u.d.saSize === v ? ' is-selected' : ''}">${choice('radio', 'mobq-saSize', 'saSize', v, r.u.d.saSize === v, l)}</div>`).join('') : '';
    const sizeSet = sm ? `<fieldset class="ads-fieldset mobq__set" ${showErr && !sizeOk ? 'aria-describedby="mobq-size-err"' : ''}><legend class="ads-field-label" tabindex="-1" id="mobq-legend">${AC.saLargeSizeQ} <span class="ads-field__marker ads-field__marker--required" aria-hidden="true">*</span><span class="ads-sr-only"> (required)</span></legend><div class="mobq__opts">${sizes}</div>${showErr && !sizeOk ? `<p class="ads-helper ads-helper--error" id="mobq-size-err">${ic('alert-diamond')}<span>${AC.err.saSize}</span></p>` : ''}</fieldset>` : '';
    // Profile, small or medium: the yes or no answer first (Yes is chosen, because the check box opened this page), with the questions under Yes
    if (sm && paFigma(par)) {
      const have = r.u.d.saHave, sizeP = `<fieldset class="ads-fieldset" ${showErr && !sizeOk ? 'aria-describedby="mobq-size-err"' : ''}><legend class="ads-field-label" tabindex="-1" id="mobq-legend">${AC.saSizeProfile} <span class="ads-field__marker ads-field__marker--required" aria-hidden="true">*</span><span class="ads-sr-only"> (required)</span></legend><div class="ads-fieldset__options">${AC.saSizesProfile.map(([v, l]) => choice('radio', 'mobq-saSize', 'saSize', v, r.u.d.saSize === v, l)).join('')}</div>${showErr && !sizeOk ? `<p class="ads-helper ads-helper--error" id="mobq-size-err">${ic('alert-diamond')}<span>${AC.err.saSize}</span></p>` : ''}</fieldset>`;
      const taskP = fieldHtml({ id: 'mobq-satask', f: 'saTask', label: AC.saLargeQ, value: r.u.d.saTask || '', req: true, max: 200, placeholder: 'Enter the skill or task your animal provides', live: true, err: (showErr || r.u.taskLeft) && !task ? AC.err.saTaskReq : '' });
      const opts = AC.saHaveOpts.map(([v, l]) => `<div class="assist-opt${have === v ? ' is-selected' : ''}">${choice('radio', 'mobq-saHave', 'saHave', v, have === v, l)}${v === 'yes' && have === 'yes' ? `<div class="assist-branch">${taskP}${sizeP}</div>` : ''}</div>`).join('');
      return { title: AC.saSmTitle, kind: 'push', backIcon: true, noClose: true, cls: 'pane--ed pane--mobq', footCls: 'ads-actionfooter', banner: false,
        body: `<div class="mobq mobq--large mobq--have">${whoRow}<div class="assistform"><fieldset class="ads-fieldset"><legend class="ads-field-label">${AC.saHaveLegend} <span class="ads-field__marker ads-field__marker--required" aria-hidden="true">*</span><span class="ads-sr-only"> (required)</span></legend><div class="ads-fieldset__options">${opts}</div></fieldset></div><p class="ads-body-small mobq__call">${AC.mobCall}</p></div>`,
        foot: `<p class="ads-sr-only" id="mobq-hint">${have === 'no' || ok_ ? '' : AC.saSmPick}</p><button class="ads-btn ads-btn--block" type="button" data-a="mob-next" ${have === 'no' || ok_ ? '' : 'aria-describedby="mobq-hint"'}>Save</button><button class="ads-link linkbtn trav-clearlink" type="button" data-a="mob-clear">Clear</button>` };
    }
    const body = `<div class="mobq mobq--large">${whoRow}${field}${sizeSet}<p class="ads-body-small mobq__call">${AC.mobCall}</p></div>`;
    const foot = `<p class="ads-sr-only" id="mobq-hint">${ok_ ? '' : sm ? AC.saSmPick : AC.saLargePick}</p><button class="ads-btn ads-btn--block" type="button" data-a="mob-next" ${ok_ ? '' : 'aria-describedby="mobq-hint"'}>Save</button>${v1() ? '<button class="ads-link linkbtn trav-clearlink" type="button" data-a="mob-clear">Clear</button>' : ''}`; // master gallery PA.10: Save stays available with Clear under it; a missing answer shows its error
    return { title: sm ? AC.saSmTitle : AC.saLargeTitle, kind: 'push', backIcon: true, noClose: true, cls: 'pane--ed pane--mobq', body, foot, footCls: 'ads-actionfooter', banner: false };
  }
  ref('29');
  const a = r.u.d, step = r.u.step || 1, needs = q === 'needs', total = needs && a.mob !== 'aid' ? 2 : 1;
  const set = needs ? (step === 1 ? ['mob', AC.mobLegend, AC.mobOpts] : a.mob === 'amtrak' ? ['mobHelp', AC.mobHelpLegend, AC.mobHelpOpts] : ['mobType', AC.mobTypeLegend, AC.mobTypes]) : ['dev', q === 'sit' ? AC.devSitLegend : AC.devBringLegend, q === 'sit' ? AC.devSitOpts : AC.devBringOpts];
  const [f, legend, opts] = set, chosen = !!a[f], last = step === total;
  const who = par.s === 'assist' || par.s === 's7trav' ? assistWho(par) : null, name = who ? assistHeading(who) : prMeName(D()), type = who ? PAX_LABEL[who.type] || '' : 'Adult';
  const cards = opts.map(([v, l, s]) => `<div class="mobq__card${a[f] === v ? ' is-selected' : ''}${l.length > 36 ? ' mobq__card--two' : ''}">${choice('radio', 'mobq-' + f, f, v, a[f] === v, l, s || '')}</div>`).join('');
  const count = total > 1 ? `<div class="mobq__steps"><span class="ads-body-small">Step ${step} of ${total}</span><div class="mobq__bar" aria-hidden="true">${[1, 2].map(i => `<i class="${i <= step ? 'is-done' : ''}"></i>`).join('')}</div></div>` : '';
  if (q !== 'needs') snote('Open question: the Amtrak.com device screen says “Step 1 of 2”, but the story doesn’t say what step 2 is, so this ends after the device type.');
  const body = `<div class="mobq"><div class="mobq__who"><span class="ads-body-emphasis">${esc(name)}</span><span class="ads-body-small">${esc(type)}</span></div>${count}<p class="ads-body-small mobq__intro">${AC.mobIntro}</p><fieldset class="ads-fieldset mobq__set"><legend class="ads-field-label" tabindex="-1" id="mobq-legend">${legend} <span class="ads-field__marker ads-field__marker--required" aria-hidden="true">*</span><span class="ads-sr-only"> (required)</span></legend><div class="mobq__opts">${cards}</div>${r.u.mobErr && !chosen ? `<p class="ads-helper ads-helper--error" id="mobq-err" role="alert">${ic('alert-diamond')}<span>${AC.mobPick}</span></p>` : ''}</fieldset><p class="ads-body-small mobq__call">${AC.mobCall}</p></div>`;
  // Master AS.0 Mobility needs: Save stays available and a Clear link sits under it. Saving with nothing chosen shows the error.
  const foot = `<button class="ads-btn ads-btn--block" type="button" data-a="mob-next" ${r.u.mobErr && !chosen ? 'aria-describedby="mobq-err"' : ''}>${last ? 'Save' : 'Next'}</button><button class="ads-link linkbtn trav-clearlink" type="button" data-a="mob-clear">Clear</button>`; // Figma AS.15: the last step saves
  return { title: AC.mobTitle, kind: 'push', backIcon: true, noClose: true, cls: 'pane--ed pane--mobq', body, foot, footCls: 'ads-actionfooter', banner: false };
};
A['mob-next'] = (t, ri) => {
  const r = routeAt(ri), a = r.u.d, q = r.p.q;
  // "I don’t have a service animal": the check box that opened this page is cleared, with its answers
  if (q === 'sa' && a.saHave === 'no') {
    const par = mobParent(r), had = r.p.edit && par.u.d.needs.includes('sa');
    if (had) { Object.assign(par.u.d, { needs: par.u.d.needs.filter(n => n !== 'sa'), sa: '', saTask: '', saSize: '' }); par.u.dirty = true; par.u.assistNote = 'Service animal cleared.'; par.u.assistNoteQuiet = true; }
    par.u.mobPending = null; if (par.u.err) par.u.err = assistErrors(par.u.d, par.u.mode, assistWho(par).label);
    popTo(+r.p.pri); return;
  }
  if (q !== 'large' && q !== 'sa') { const f = q !== 'needs' ? 'dev' : (r.u.step || 1) === 1 ? 'mob' : a.mob === 'amtrak' ? 'mobHelp' : 'mobType'; if (!a[f]) { r.u.mobErr = true; pendingFocus = '#mobq-legend'; render(); return; } r.u.mobErr = false; }
  if ((q === 'large' || q === 'sa') && !((a.saTask || '').trim() && (q === 'large' || ['small', 'medium'].includes(a.saSize)))) { r.u.saErr = true; pendingFocus = (a.saTask || '').trim() ? '#mobq-legend' : '#mobq-satask'; render(); return; } // nothing is saved until every answer is in; each missing one shows its error
  if (q === 'needs' && (r.u.step || 1) === 1 && (a.mob === 'amtrak' || a.mob === 'own')) { r.u.step = 2; pendingFocus = '#mobq-legend'; render(); return; }
  const par = mobParent(r), base = r.p.edit || !par.u.mobPending ? par.u.d : par.u.mobPending.after, label = par.u.mobPending && !r.p.edit ? par.u.mobPending.label : null, removed = par.u.mobPending && !r.p.edit ? par.u.mobPending.removed : null;
  if (q === 'needs') Object.assign(base, { mob: a.mob, mobHelp: a.mob === 'amtrak' ? a.mobHelp : '', mobType: a.mob === 'own' ? a.mobType : '' });
  else if (q === 'large') { base.saTask = (a.saTask || '').trim(); base.saSize = ''; }
  else if (q === 'sa') { base.saTask = (a.saTask || '').trim(); base.saSize = a.saSize; if (paFigma(par)) base.sa = 'yes'; }
  else base.dev = a.dev;
  par.u.d = base; par.u.mobPending = null; par.u.dirty = true;
  par.u.assistNote = q === 'large' || q === 'sa' ? (label ? `${label} selected.` : 'Service animal details updated.') : label ? `${label} selected. Mobility needs answered.${removed ? ` ${removed}` : ''}` : 'Mobility needs updated.';
  par.u.assistNoteQuiet = paFigma(par); // Figma PA.2: in Profile the confirmation is announced, not shown
  if (par.u.err) par.u.err = assistErrors(base, par.u.mode, assistWho(par).label);
  popTo(+r.p.pri);
};
// Clear on the mobility page resets its answers to nothing chosen; the Assistance form changes only on Save
A['mob-clear'] = (t, ri) => { const r = routeAt(ri); Object.assign(r.u.d, r.p.q === 'needs' ? { mob: '', mobHelp: '', mobType: '' } : r.p.q === 'large' || r.p.q === 'sa' ? { saTask: '', saSize: '' } : { dev: '' }); r.u.step = 1; r.u.mobErr = false; r.u.saErr = false; r.u.taskLeft = false; pendingFocus = '[data-a="mob-clear"]'; render(); };
A['assist-mob-open'] = (t, ri) => { const r = routeAt(ri), q = t.dataset.q || mobQ(r.u.d); if (!q) return; const row = t.closest('.assist-mobrow'); push('assist-mob', { pri: +ri, q, edit: true }, +ri); if (row && row.id) sheet().stack[sheet().stack.length - 1].opener = `#${row.id} .assist-mobrow__btn`; };
// Back from step 2 returns to step 1; from step 1 it abandons (the opening control stays unfilled)
const backBeforeMob = A.back;
A.back = (t, ri) => { const r = routeAt(ri); if (r && r.s === 'assist-mob' && (r.u.step || 1) === 2) { r.u.step = 1; pendingFocus = '#mobq-legend'; render(); return; } if (r && r.s === 'assist-mob') { const par = mobParent(r); if (par) par.u.mobPending = null; } return backBeforeMob(t, ri); };

// Design update 14 Dec 2026: when a traveler with a disability stops being one (their assistance changes to another
// type, or they are taken off the booking) and that leaves a personal companion without a traveler with a
// disability, the companion error shows right away instead of waiting for Save. The toast on Remove is in
// A['assist-remove'] above.
function watchCompanionLoss(name) {
  const run = A[name]; if (!run) return;
  A[name] = (...args) => {
    const b = D().booking, dis = catCount(b, 'disability'), extra = extraCompanions(b).length;
    const out = run(...args);
    const nb = D().booking; if (catCount(nb, 'disability') < dis && extraCompanions(nb).length > extra && !nb.compCheck) { nb.compCheck = true; render(); }
    return out;
  };
}
['assist-confirm', 'pax'].forEach(watchCompanionLoss);

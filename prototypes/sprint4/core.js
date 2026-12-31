/* Sprint 4 prototype: state, routing, rendering shell, network mock, toolbar. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<span class="ads-icon ads-icon--${n}${cls ? ' ' + cls : ''}" aria-hidden="true"></span>`;
const clone = o => JSON.parse(JSON.stringify(o));
// Motion tokens (Amtrak mobile motion system). Starting values inside the proposed ranges; tune on devices.
const MT = { tap: 100, control: 200, panel: 280, shared: 360, close: 260, stagger: 35, fade: 120, nav: 380, present: 420, dismiss: 300, tab: 280 };
const EASE = { glide: 'cubic-bezier(0.3, 0.1, 0.1, 1)', leave: 'cubic-bezier(0.4, 0, 0.8, 0.5)', standard: 'cubic-bezier(0.2, 0, 0, 1)', settle: 'cubic-bezier(0.22, 1, 0.36, 1)', exit: 'cubic-bezier(0.4, 0, 1, 1)' };
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
// Pass Rider default travel type: Leisure always starts selected, also for Business Pass holders (owner decision, Figma FF.29),
// so a Pass Rider booking is never without a travel type and Find trains is never held back for one.

// ---------- Dates (stored as YYYY-MM-DD) ----------
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
// Fare Finder summaries show day name, month, day and year (NMA-1060 AC8)
const fmtShortY = s => parse(s).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const fmtShort = s => parse(s).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const fmtDate = s => parse(s).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const fmtWeekday = s => parse(s).toLocaleDateString('en-US', { weekday: 'long' });
const TODAY_S = iso(TODAY);

// ---------- Toolbar state (shared) and per-version state ----------
const TB = { s5rev: store.get('s4-s5rev') === '1', v: 1, dev: 'iphone', orient: 'portrait', text: 100, notes: false, theme: 'light', tab: 'proto', cpn: 'current' };
const blankAssist = () => ({ cat: null, dis: [], wc: null, needs: [] });
const PR_ROLE = { 'passrider-spouse': 'spouse', 'passrider-dependent': 'dependent', 'passrider-minor': 'dependent', 'passrider-retiree': 'retiree' };
function seed(sc) {
  const intl = sc === 'intl';
  const d = {
    signedIn: sc !== 'guest', verified: sc !== 'unverified',
    profile: {
      first: prSelf(sc).first, last: 'Rivera', mi: sc === 'mi' ? 'J' : '', agr: '7012345678', email: `${prSelf(sc).id}.rivera@example.com`,
      phone: intl ? { region: 'intl', mobile: '', home: '', business: '', ext: '', cc: 'GB', intl: '7700900123' } : { region: 'us', mobile: '2155550147', home: '', business: '', ext: '', cc: 'GB', intl: '' },
      address: intl ? { country: 'GB', street: '221 Baker Street', apt: 'Flat B', city: 'London', state: '', zip: 'NW1 6XE' } : { country: 'US', street: '1500 Market Street', apt: 'Apt 4B', city: 'Philadelphia', state: 'Pennsylvania', zip: '19102' },
      dob: sc === 'passrider-dependent' ? '03/12/2009' : sc === 'passrider-minor' ? '06/02/2012' : ''
    },
    discount: sc === 'assist' ? { type: 'pwd', rpa: '' } : sc === 'rpa' ? { type: 'rpa', rpa: '4815162' } : { type: 'none', rpa: '' },
    assist: sc === 'assist' ? { cat: 'disability', dis: ['mobility'], wc: true, needs: ['station', 'seat'], dev: 'manual', sa: 'no' } : blankAssist(),
    fav: sc === 'new' ? [] : ['NYP'],
    // Fare Finder variants (all versions): TripLink (NMA-622), Pass Rider (NMA-623, 1016–1019), profile codes (NMA-613, 697)
    triplink: sc === 'triplink',
    passrider: (sc.startsWith('passrider') && sc !== 'passrider-removed') ? { role: PR_ROLE[sc] || 'employee', business: sc === 'passrider', compLeft: sc === 'passrider' ? 5 : 0, renews: PASS_RENEWS, minor: sc === 'passrider-minor', people: prRoster(prSelf(sc).id, PR_ROLE[sc] || 'employee') } : null,
    coupons: ['guest', 'new'].includes(sc) ? [] : clone(PROFILE_CODES),
    couponsPast: ['guest', 'new'].includes(sc) ? [] : clone(PAST_CODES),
    // Amtrak employee pass details in profile (NMA-20). Pass Rider scenarios start with them saved.
    empRemoved: sc === 'passrider-removed',
    employee: (sc.startsWith('passrider') && sc !== 'passrider-removed') ? { rel: PR_ROLE[sc] || 'employee', pass: '418200774', index: { 'passrider-spouse': '002', 'passrider-dependent': '003', 'passrider-minor': '004' }[sc] || '001' } : null,
    rec: sc === 'new' ? [] : [{ c: 'WAS', d: 2 }, { c: 'PHL', d: 5 }, { c: 'BOS', d: 9 }, { c: 'BAL', d: 12 }],
    // Past trips for Book again on the Book landing (mock; none for new members or guests)
    // NMA-600 scenario 9: the most recent search on this device pre-fills From and To on the Fare Finder. In the app it
    // lasts until 6 hours have passed or midnight; the prototype has no clock, so it lasts for the session.
    last: ['new', 'guest'].includes(sc) ? null : { from: 'NYP', to: 'WAS' },
    history: ['new', 'guest'].includes(sc) ? [] : [{ from: 'NYP', to: 'WAS', date: '2026-10-12', train: 'Northeast Regional 171' }, { from: 'CHI', to: 'EMY', date: '2026-08-30', train: 'California Zephyr 5' }]
  };
  d.booking = freshBooking(d);
  if (ASSIST_DEMO[sc]) ASSIST_DEMO[sc](d, d.booking);
  return d;
}
// Profile carry-over at the start of a booking: assistance for Traveler 1 (NMA-614), the disability discount
// (NMA-612 BR6) and other profile discounts.
const profilePwd = () => { const d = D(); return d.signedIn && (d.discount.type === 'pwd' || d.assist.cat === 'disability'); };
function freshBooking(d) {
  return {
    trip: 'ow', from: d.last ? d.last.from : null, to: d.last ? d.last.to : null, dep: TODAY_S, ret: null,
    disc: d.signedIn && ['military', 'rpa'].includes(d.discount.type) ? d.discount.type : 'none',
    // NMA-614: Traveler 1 (the account holder) starts with the saved assistance; the indication is on when saved
    // requests or a disability discount exist. Edits here never write back to Profile.
    assistOn: d.signedIn && (!!d.assist.cat || d.discount.type === 'pwd'),
    // Concepts 1 and 3: who asked for help, per traveler (the account holder starts checked when the indication is on)
    ask: d.signedIn && (!!d.assist.cat || d.discount.type === 'pwd') ? { 'adult-1': true, 'pr-you': true } : {},
    assist: d.signedIn && d.assist.cat ? clone(d.assist) : blankAssist(), assistDone: d.signedIn && !!d.assist.cat, assistFromProfile: d.signedIn && !!d.assist.cat, notice: null,
    // Version 3 Fare Finder fields
    pax: { adult: 1, senior: 0, ya: 0, youth: 0, child: 0, infant: 0 }, tdisc: {}, pay: 'cash',
    // The special booking type is selected by default for its eligible members (NMA-622 AC2, NMA-623 AC2). A member
    // is never both a TripLink traveler and a Pass Rider.
    intent: d.signedIn && d.triplink ? 'corporate' : d.signedIn && d.passrider && prCanStart(d).ok ? 'pr' : 'standard',
    // Leisure is preselected for every Pass Rider (owner decision, Figma FF.29; differs from NMA-1016 AC2). Business Pass holders can switch in Travelers.
    prType: d.passrider ? 'leisure' : null, prPax: { me: true, people: {}, comp: 0 }, prKinds: {},
    code: null, codeText: '', codeState: '', codeSig: '', codeTries: 0, codeErr: '', modeNote: null
  };
}
const makeVS = (sc = 'new') => ({ sc, outbox: [], net: 'online', entry: 'ff', token: 'valid', data: seed(sc), nav: { tab: 'book', sheet: null, cover: null, dialog: null }, toast: null });
let VS = { 1: makeVS(), 2: makeVS(), 3: makeVS(), 4: makeVS() };
const V = () => VS[TB.v];
const D = () => V().data;
const nav = () => V().nav;
const R = (s, p = {}) => ({ s, p, u: {} });
const IPAD = () => TB.dev === 'ipad';
const WIDE = () => IPAD() && TB.orient === 'landscape';
const PAGE_MODE = () => TB.v === 1 && !(TB.dev === 'iphone' && TB.orient === 'portrait');

// ---------- Notes collected while rendering (shown in the side panel) ----------
let NOTES;
const resetNotes = () => { NOTES = { refs: new Set(), qs: new Set(), prov: new Set(), tips: new Set(), scope: new Set() }; };
const ref = (...ids) => ids.forEach(i => NOTES.refs.add(i));
const prov = t => NOTES.prov.add(t);
const tip = t => NOTES.tips.add(t);
// A reviewer-only screen note from inside markup (renders nothing in the app)
const snote = t => { NOTES.scope.add(t); return ''; };
// Question markers are never shown in the prototype; the question is still recorded for this screen
function q(n) { NOTES.qs.add(n); return ''; }

// ---------- Navigation ----------
let pendingFocus = null;
const sheet = () => nav().sheet;
const topR = () => { const s = sheet(); return s && s.stack[s.stack.length - 1]; };
function openSheet(id, stack, opener) { nav().sheet = { id, stack: stack.map(x => typeof x === 'string' ? R(x) : x), opener }; pendingFocus = 'title'; render(); }
// Child screens remember what opened them: closing one returns focus to that control, and its parent's
// scroll position is kept (SCROLL_MEM), so Back never jumps to the top of the parent
let LAST_TRIGGER = null;
const SCROLL_MEM = {};
// Scroll rule: arriving on a screen by going forward (opening it, Save, Done, choosing a value, Find trains) starts it at
// the top; arriving by Back, Close, Cancel or Escape keeps the position it had. Choosing Discard in "Discard changes?"
// counts as going forward. NAV_BACK holds which kind the last user
// action was, so it also covers saves that finish after a delay and choices made in a confirmation dialog.
let NAV_BACK = false, LAST_SCREEN, LAST_ALERT = null;
const isBackAction = a => a === 'back' || a === 'close' || a === 'scrim' || /cancel/.test(a || '');
function openerSel(el) {
  if (!el || !el.isConnected || !el.closest('#device')) return null;
  if (el.id) return '#' + CSS.escape(el.id);
  if (el.dataset.k) return `[data-k="${el.dataset.k}"]`;
  if (el.dataset.f && (el.type === 'radio' || el.type === 'checkbox') && el.name) return `input[name="${CSS.escape(el.name)}"][value="${CSS.escape(el.value)}"]`; // choices keep focus across redraws
  if (!el.dataset.a) return null;
  return `[data-a="${el.dataset.a}"]` + ['s', 't', 'field', 'topic', 'code', 'leg'].filter(k => el.dataset[k]).map(k => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join('');
}
const forgetScroll = (r, i) => { delete SCROLL_MEM[`p${i}-${r.s}`]; };
function push(s, p = {}, fromIdx) { const sh = sheet(); if (fromIdx != null && fromIdx >= 0) sh.stack.slice(fromIdx + 1).forEach((r, j) => forgetScroll(r, fromIdx + 1 + j)), sh.stack = sh.stack.slice(0, fromIdx + 1); const r = R(s, p); r.opener = openerSel(LAST_TRIGGER); forgetScroll(r, sh.stack.length); sh.stack.push(r); pendingFocus = 'title'; render(); }
function replaceTop(s, p = {}) { const sh = sheet(), old = sh.stack[sh.stack.length - 1], r = R(s, p); r.opener = old && old.opener; forgetScroll(old, sh.stack.length - 1); sh.stack[sh.stack.length - 1] = r; pendingFocus = 'title'; render(); }
function popTo(i) { const sh = sheet(); if (i < 0) return closeSheet(); const gone = sh.stack.slice(i + 1); gone.forEach((r, j) => forgetScroll(r, i + 1 + j)); sh.stack = sh.stack.slice(0, i + 1); pendingFocus = (gone[0] && gone[0].opener) || 'title'; render(); }
function pop() { popTo(sheet().stack.length - 2); }
function closeSheet(force) {
  const sh = sheet(); if (!sh) return;
  if (!force && sh.stack.some(r => r.u.dirty || (r.u.edit && r.u.edit.u.dirty))) return confirmDiscard(() => closeSheet(true));
  nav().sheet = null; pendingFocus = sh.opener || null; render();
}
function confirmDiscard(go) {
  dialog({ title: 'Discard changes?', body: 'Your changes haven’t been saved.', actions: [['Keep editing', 'secondary', null], ['Discard', 'destructive', () => { NAV_BACK = false; go(); }]] }); // Discard is a decision that moves on: the screen it lands on starts at the top
}
function dialog(o) { o.back = NAV_BACK; nav().dialog = o; pendingFocus = '.pdialog [data-dlg]'; render(); }
function closeDialog(then) { const o = nav().dialog; nav().dialog = null; pendingFocus = o && o.returnFocus || 'title'; render(); if (then) then(); }
let toastT;
// Toast dwell: about 4 s, plus 1 s per 10 words, up to 8 s. Touching, hovering or focusing the toast pauses it.
const toastDwell = msg => Math.min(8000, 4000 + Math.round(String(msg).split(/\s+/).length / 10) * 1000);
const TOASTT = { left: 0, at: 0, v: null };
function toastArm(ms) { clearTimeout(toastT); TOASTT.left = ms; TOASTT.at = performance.now(); const v = TOASTT.v; toastT = setTimeout(() => { if (v.toast) { v.toast = null; render(); } }, ms); }
function toastPause() { if (!TOASTT.v || !TOASTT.v.toast) return; clearTimeout(toastT); TOASTT.left = Math.max(1200, TOASTT.left - (performance.now() - TOASTT.at)); }
function toastResume() { if (TOASTT.v && TOASTT.v.toast) toastArm(TOASTT.left); }
function toast(msg, kind = 'success') { V().toast = { msg, kind }; TOASTT.v = V(); render(); toastArm(toastDwell(msg)); }

// ---------- Location: lets the toolbar keep the same place across versions and devices ----------
function locOf() {
  const n = nav();
  if (n.info) { const i = n.info; n.info = null; const base = locOf(); n.info = i; return base + '|info:' + i.stack.join('>'); }
  if (n.cover) return 'verify:' + n.cover.trigger;
  if (n.dialog && n.dialog.id === 'clear') return 'clear-recents';
  const sh = n.sheet; if (!sh) return 'tab:' + n.tab;
  const t = sh.stack[sh.stack.length - 1], b = D().booking;
  switch (t.s) {
    case 'ff': return b.assistDone && b.assistOn && t.u.reviewFocus ? 'assist-review' : (b.trip === 'rt' ? 'ff-rt' : 'ff');
    case 'code': return 'code';
    case 'stations': return 'stations:' + t.p.field;
    case 'calendar': return 'calendar:' + t.p.field;
    case 'travelers': return 'travelers';
    case 'assist': return t.u.step === 'review' ? 'assist-review' : 'assist-booking';
    case 'handoff': return 'handoff';
    case 'profile': return t.u.inline ? 'edit:' + t.u.inline : 'profile';
    case 'edit': return 'edit:' + t.p.field;
    case 'discounts': return 'discounts';
    case 'coupons': return 'coupons';
    case 'rules': return 'rules';
    case 'assist-profile': return 'assist-profile';
    case 'inbox': return 'tab:' + n.tab;
    default: return 'account';
  }
}
function goLoc(loc) {
  if (loc.includes('|info:')) { const [base, path] = loc.split('|info:'); goLoc(base); const [first, ...more] = path.split('>'); openInfo(first, null, true); nav().info.stack.push(...more); render(); return; }
  const v = V(), d = v.data, b = d.booking, v3 = TB.v === 3; // V3 edits Profile in place; its booking uses sheets like V1
  v.nav.cover = null; v.nav.dialog = null; v.nav.sheet = null; v.nav.info = null; v.toast = null;
  const [k, arg] = loc.split(':');
  const booking = extra => { v.nav.tab = 'book'; v.nav.sheet = { id: 'booking', stack: [R('ff'), ...extra], opener: '[data-a="open-booking"]' }; };
  const account = extra => { v.nav.sheet = { id: 'account', stack: [R('account'), ...extra], opener: '[data-a="open-account"]' }; };
  // Guests have no Profile: those locations land on the guest Account sheet instead of signing in silently
  const guestBlocked = () => { if (d.signedIn) return false; account([]); return true; };
  const sampleRoute = () => { if (!b.from) b.from = 'NYP'; if (!b.to || b.to === b.from) b.to = 'WAS'; };
  const sampleAssist = () => { if (!b.assistDone) { b.assist = { cat: 'disability', dis: ['mobility'], wc: true, needs: ['station'] }; b.assistDone = true; } b.assistOn = true; setAsk(b, holderKey(b), true); };
  switch (k) {
    case 'tab': v.nav.tab = arg; break;
    case 'ff': b.trip = 'ow'; booking([]); break;
    case 'ff-rt': b.trip = 'rt'; if (!b.ret || b.ret < b.dep) b.ret = b.dep; booking([]); break;
    case 'stations': booking([R('stations', { field: arg })]); break;
    // Version 2 answers dates and travelers inside its guided sections
    case 'calendar': if (TB.v === 2) { if (arg === 'ret' && b.trip === 'ow') { b.trip = 'rt'; b.ret = b.dep; } booking([]); Object.assign(v.nav.sheet.stack[0].u, { open: 'when', picking: arg }); break; } booking([R('calendar', { field: arg })]); break;
    case 'travelers': if (TB.v === 2) { booking([]); v.nav.sheet.stack[0].u.open = 'who'; break; } booking([R('travelers')]); break;
    case 'code': booking([R('code')]); break;
    case 'handoff': sampleRoute(); booking([R('handoff')]); break;
    case 'assist-booking': case 'assist-review': {
      if (k === 'assist-review') sampleAssist(); else { b.assistOn = true; setAsk(b, firstKey(b), true); }
      const viaT = v.entry === 'travelers';
      if (TB.v !== 2) {
        if (k === 'assist-review') { booking(viaT ? [R('travelers')] : []); const st = v.nav.sheet.stack; st[st.length - 1].u.reviewFocus = true; }
        else booking(viaT ? [R('travelers'), R('assist')] : [R('assist')]);
      } else { const a = R('assist'); if (k === 'assist-review') a.u.step = 'review'; booking([a]); v.nav.sheet.stack[0].u.open = 'who'; }
      break;
    }
    case 'clear-recents': account([]); v.nav.dialog = clearDialog(); break;
    case 'account': account([]); break;
    case 'profile': if (guestBlocked()) break; account([R('profile')]); break;
    case 'edit': if (guestBlocked()) break; if (v3) { account([R('profile')]); v.nav.sheet.stack[1].u.inline = arg; } else account([R('profile'), R('edit', { field: arg })]); break;
    case 'discounts': if (guestBlocked()) break; account([R('profile'), R('discounts')]); break;
    case 'coupons': if (guestBlocked()) break; account([R('profile'), R('coupons')]); break;
    case 'rules': if (guestBlocked()) break; account([R('profile'), R('discounts'), R('rules')]); break; // Figma RL.1: a pushed screen
    case 'assist-profile': if (guestBlocked()) break; account([R('assist-profile')]); break;
    case 'v1': case 'v2': case 'v4': {
      // Demo entries (New booking, archived Concepts 2 and 4): "v4:<scenario>:<place>"
      const [, sc, place] = loc.split(':'), n = +k[1];
      TB.v = n; store.set('s4-v', String(n));
      const keep = { net: 'online', entry: VS[n].entry, token: VS[n].token };
      VS[n] = Object.assign(makeVS(sc), keep);
      goLoc('ff'); (V3_PLACES[place] || V3_PLACES.ff)();
      return;
    }
    case 'verify':
      if (arg === 'sign-in') { d.signedIn = false; account([]); startVerify('sign-in', {}, true); }
      else if (arg === 'change-email') { if (guestBlocked()) break; account([R('profile')]); startVerify('change-email', {}, true); }
      else { if (guestBlocked()) break; d.verified = false; if (v3) { account([R('profile')]); v.nav.sheet.stack[1].u.inline = 'phone'; } else account([R('profile'), R('edit', { field: 'phone' })]); }
      break;
  }
  pendingFocus = k === 'assist-review' && TB.v !== 2 ? '[data-a="assist-edit"]' : 'title';
  // V3 edits Profile in place: move focus (and the scroll) into the open panel
  if (v3 && k === 'edit') pendingFocus = '.edpane input, .edpane select, .edpane button';
  render();
}

// ---------- Network mock ----------
const NET_TIMEOUT_MS = 120000; // Mobile App Global Standard: a request times out after 120 seconds (Network › Slow connection)
// online: 700 ms then success. offline: blocked at once. slow: spinner with Cancel, timeout at 6 s
// (stands in for the 120 s Mobile App Global Standard). error: technical failure with Retry.
function runNet(r, work, done, opts = {}) {
  const v = V(), net = v.net;
  r.u.alert = null; r.u.retry = () => runNet(r, work, done, opts);
  if (net === 'offline') { // offline is said with the error toast (Figma FF.0, TR.28, PF.11); only the web view verification pages keep their own in-page message (NMA-21)
    if (r === nav().cover) { r.u.alert = { kind: 'offline', what: opts.what || 'save your changes' }; render(); return; }
    toast(opts.offlineToast || OFFLINE_TOAST || 'You’re offline. Connect to the internet to continue.', 'error'); return; } // the screen's own offline message (ED.7, DS.4), else the Figma copy (FF.0, TR.28)
  const token = r.u.busy = Math.random(); render();
  if (net === 'slow' || net === 'slow6') { setTimeout(() => { if (r.u.busy !== token) return; r.u.busy = null; r.u.alert = { kind: 'timeout' }; render(); }, net === 'slow' ? NET_TIMEOUT_MS : 6000); return; }
  setTimeout(() => {
    if (r.u.busy !== token) return; r.u.busy = null;
    if (net === 'error') { if (opts.onError && opts.onError()) { render(); return; } r.u.alert = { kind: 'error', what: opts.what || 'save your changes' }; render(); return; }
    const out = work(); done(out);
  }, 700);
}
function runSave(r, work, done) {
  const d = D();
  if (d.signedIn && !d.verified) { startVerify('unverified', { resume: () => runSave(r, work, done) }); return; }
  runNet(r, work, done);
}
function netAlert(r) {
  const a = r.u.alert; if (!a) return '';
  if (a.kind === 'offline') return alertBox('warning', 'You’re offline', `Connect to the internet to ${a.what}. Everything you entered is kept.`);
  if (a.kind === 'timeout') return alertBox('warning', 'This is taking longer than usual', 'Check your connection and try again.', alertLink('retry', 'Try again'), true);
  if (a.kind === 'error') return alertBox('error', a.what === 'find trains' ? 'We couldn’t search right now' : 'We couldn’t save your changes', 'Something went wrong on our side. Everything you entered is kept.', alertLink('retry', 'Try again'), true).replace('class="ads-alert ', 'class="ads-alert net-alert '); // NMA-759 AC#3/AC#4: retry or dismiss
  if (a.kind === 'custom') return alertBox(a.tone, a.title, a.text, a.action || '');
  return '';
}
const alertBox = (tone, title, text, action = '', close = false) => `<div class="ads-alert ads-alert--${tone}" role="${tone === 'error' ? 'alert' : 'status'}">${ic(tone === 'error' ? 'alert-diamond' : tone === 'warning' ? 'alert-triangle' : tone === 'success' ? 'check-circle' : 'info-circle', 'ads-alert__icon')}<div class="ads-alert__content">${title ? `<p class="ads-alert__title">${title}</p>` : ''}<p class="ads-alert__description">${text}</p>${action ? `<div class="ads-alert__actions">${action}</div>` : ''}</div>${close ? `<button class="ads-icon-btn ads-icon-btn--sm ads-alert__close" type="button" data-a="alert-close" aria-label="Dismiss">${ic('close')}</button>` : ''}</div>`;
const alertLink = (a, label, attrs = '') => `<button class="ads-link ads-link--sm linkbtn ads-alert__link" type="button" data-a="${a}" ${attrs}>${label}</button>`;
// Loading Button Group (Figma 9539:115771, "Loading Button Group"): the loading button fills the row and the cancel is a
// 44px square secondary icon button with a close X, 12px apart. Every loading + cancel pair uses this.
// The loading button is Primary, the component's default, and the cancel is always secondary. role: 'secondary' keeps a
// secondary button secondary while it waits. status: a role="status" span
// instead of a busy button.
const loadGroup = (busyLabel, cancelAct, o = {}) => `<div class="ads-loadgroup ${o.cls || ''}">${o.status
  ? `<span class="ads-btn${o.role ? ` ads-btn--${o.role}` : ''} ads-loadgroup__load" role="status">${ic('spinner-static')}${busyLabel}</span>`
  : `<button class="ads-btn${o.role ? ` ads-btn--${o.role}` : ''} ads-loadgroup__load" type="button" aria-busy="true">${ic('spinner-static')}${busyLabel}</button>`}<button class="ads-btn ads-btn--secondary ads-loadgroup__cancel busy-cancel" type="button" data-a="${cancelAct}" aria-label="Cancel">${ic('close')}</button></div>`;
function busyBtn(r, label, busyLabel, attrs = '') {
  return r.u.busy ? loadGroup(busyLabel, 'cancel-busy', { cls: 'busyrow' })
    : `<button class="ads-btn ads-btn--block" type="button" ${attrs}>${label}</button>`;
}

// ---------- Verification cover (reusable for every trigger) ----------
function startVerify(trigger, opts = {}, silent) {
  const v = V(), d = v.data;
  const steps = trigger === 'change-email' ? [...(v.token === 'expired' ? ['reauth'] : []), 'newemail', 'code'] : trigger === 'sign-in' ? ['signin', 'channel', 'code'] : ['channel', 'code'];
  v.nav.cover = { trigger, steps, i: 0, u: { d: { code: '', channel: 'email', email: d.profile.email, password: '', newEmail: '' }, err: {} }, status: 'idle', resume: opts.resume || null, cooldown: 0, sends: 0 };
  if (!silent) { pendingFocus = 'title'; render(); }
}
function endVerify(ok) {
  const v = V(), c = v.nav.cover, d = v.data; v.nav.cover = null; clearInterval(cooldownT);
  if (!ok) { pendingFocus = 'title'; render(); if (c.trigger === 'change-email') toast('Email not changed', 'info'); return; }
  if (c.trigger === 'change-email') { // NMA-21 BR10: both the old and the new address are notified (mock emails)
    const old = d.profile.email; d.profile.email = c.u.d.newEmail;
    mockEmail('email-changed-old', { to: old, newEmail: c.u.d.newEmail, first: d.profile.first }); mockEmail('email-changed-new', { to: c.u.d.newEmail, first: d.profile.first });
    pendingFocus = 'title'; toast('Your email has been updated. We let your old and new addresses know.'); }
  else if (c.trigger === 'sign-in') { d.signedIn = true; d.verified = true; /* NMA-975 AC3: signing in keeps the in-app context. With a booking open, the search, travelers and selections stay; otherwise the search fields carry into a member booking. */ if (!v.nav.sheet) d.booking = Object.assign(freshBooking(d), { from: d.booking.from, to: d.booking.to, trip: d.booking.trip, dep: d.booking.dep, ret: d.booking.ret }); pendingFocus = v.nav.sheet ? '[data-k="s5-signin"], title' : 'title'; toast(`Signed in as ${d.profile.first} ${d.profile.last}`); }
  else { d.verified = true; pendingFocus = 'title'; render(); if (c.resume) c.resume(); }
}
let cooldownT;
function startCooldown() {
  const c = nav().cover; c.cooldown = 10; clearInterval(cooldownT);
  cooldownT = setInterval(() => {
    const cc = nav().cover; if (!cc) return clearInterval(cooldownT);
    cc.cooldown = Math.max(0, cc.cooldown - 1);
    const b = $('#resendBtn'); if (b) { if (cc.cooldown) b.textContent = `Resend code in 0:${String(cc.cooldown).padStart(2, '0')}`; else { render(); } }
    if (!cc.cooldown) clearInterval(cooldownT);
  }, 1000);
}

// ---------- Clear recent stations (NMA-1004) ----------
function clearDialog() {
  return { id: 'clear', title: 'Clear recent stations?', body: `All recent stations will be removed from this device. Your ${v1() ? 'saved stations' : 'favorites'} stay.`, returnFocus: '[data-a="clear-recents"]',
    actions: [['Cancel', 'secondary', null], ['Clear recents', 'destructive', () => { D().rec = []; toast('Recent stations cleared'); }]] };
}

// ---------- Rendering shell ----------
var render = function () {
  const dev = $('#device'); if (!dev) return;
  if (VS[TB.v] && D().booking) syncAsk(D().booking);
  resetNotes();
  const ae = document.activeElement, keep = ae && dev.contains(ae) ? openerSel(ae) : null; // any control, so focus survives redraws
  const keepTitle = !!(ae && dev.contains(ae) && ae.matches('[data-title], .ads-navbar__title, .info-title'));
  const sel = ae && ae.id && 'selectionStart' in ae ? [ae.selectionStart, ae.selectionEnd] : null;
  $$('[data-scroll]', dev).forEach(e => { if (!e.closest('.navstage__under')) SCROLL_MEM[e.dataset.scroll] = e.scrollTop; });
  dev.className = `device device--${TB.dev} device--${TB.orient} ver-${TB.v}${TB.v === 1 ? ' device--m' : ''}${TB.text > 100 ? ' text-large' : ''} ds-next notes-off`; // ADS Next is this branch's only design system
  dev.dataset.theme = TB.theme;
  if (TB.dev === 'iphone') dev.dataset.platform = 'ios'; else delete dev.dataset.platform; // Figma's iPhone screens use the iOS type scale throughout
  // Booking is a modal flow: the app's bottom navigation is hidden while it's open
  if (nav().sheet && nav().sheet.id === 'booking') dev.classList.add('has-booking');
  dev.innerHTML = renderDevice();
  dev.style.setProperty('--text-zoom', TB.text / 100);
  // Toast (master gallery): 24px above the open screen's Button Group, or above the bottom edge when it has none
  { const panes = $$('.psheet .pane', dev).filter(e => !e.closest('.navstage__under, [inert]')), top = panes[panes.length - 1], foot = top && [...top.children].find(c => c.classList.contains('pane__foot'));
    dev.style.setProperty('--toast-foot', nav().info ? '0px' : top ? (foot ? foot.offsetHeight : 0) + 'px' : '133px'); } // over an information sheet the toast sits above the bottom edge (RL.3)
  // Closed layers start fresh next time; open ones get their scroll back, even after a child screen
  const n0 = nav(); for (const k of Object.keys(SCROLL_MEM)) if ((!n0.sheet && /^p\d/.test(k)) || (!n0.info && k.startsWith('info-'))) delete SCROLL_MEM[k];
  $$('[data-scroll]', dev).forEach(e => { const t = SCROLL_MEM[e.dataset.scroll]; if (t != null) e.scrollTop = t; });
  let target = null;
  if (!pendingFocus && keepTitle) pendingFocus = 'title'; // focus was on a screen title: keep it on the (new) title
  if (pendingFocus === 'title') target = $$('[data-title]', dev).filter(e => !e.closest('[inert]')).pop() ; // a screen starts on its title (station search isn't made active)
  else if (pendingFocus) target = $(pendingFocus, dev);
  else if (keep) target = $(keep, dev);
  if (target) { const reveal = pendingFocus !== null && pendingFocus !== 'title'; target.focus({ preventScroll: true }); if (reveal) revealInScroller(target); if (sel && target.id && '#' + CSS.escape(target.id) === keep && target.setSelectionRange) try { target.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
  pendingFocus = null;
  // A screen reached by going forward starts at the top (after focus, which may have scrolled its control into view)
  const alertNow = n0.sheet && topR() ? topR().u.alert || null : null;
  if (alertNow && alertNow !== LAST_ALERT && TB.v === 1) { const sc = $$('.psheet [data-scroll]', dev).filter(e => !e.closest('.navstage__under')).pop(); if (sc && sc.querySelector('.ads-alert')) { sc.scrollTop = 0; delete SCROLL_MEM[sc.dataset.scroll]; } }
  LAST_ALERT = alertNow;
  const screenNow = n0.sheet ? topR() : 'tab:' + n0.tab;
  if (screenNow !== LAST_SCREEN) {
    if (LAST_SCREEN !== undefined && !NAV_BACK && !n0.cover) {
      const sc = n0.sheet ? $$('.psheet [data-scroll]', dev).filter(e => !e.closest('.navstage__under')).pop() : $('[data-scroll="main"]', dev);
      if (sc) { sc.scrollTop = 0; delete SCROLL_MEM[sc.dataset.scroll]; sc.dispatchEvent(new Event('scroll')); }
    }
    LAST_SCREEN = screenNow;
  }
  renderChrome();
}
function renderDevice() {
  OFFLINE_TOAST = null;
  const n = nav(), overlay = !!(n.sheet || n.cover || n.dialog || n.info || n.native);
  let h = `<div class="dev-status" aria-hidden="true"><span>9:41</span><span class="dev-status__right"><svg class="dev-cell" width="19" height="12" viewBox="0 0 19 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5.3" y="5.5" width="3" height="6.5" rx="1"/><rect x="10.7" y="3" width="3" height="9" rx="1"/><rect x="16" y="0" width="3" height="12" rx="1"/></svg><svg class="dev-wifi" width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.3 4.3a10.4 10.4 0 0 1 14.4 0"/><path d="M4.2 7.3a6.3 6.3 0 0 1 8.6 0"/><path d="M8.5 11.6 6.7 9.8a2.6 2.6 0 0 1 3.6 0z" fill="currentColor" stroke="none"/></svg><svg class="dev-batt" width="27" height="12" viewBox="0 0 27 12" fill="currentColor"><rect x="0" y="0" width="25" height="12" rx="3.8"/><rect x="26" y="4" width="1.2" height="4" rx=".6" opacity=".45"/></svg></span></div>`;
  h += `<div class="app app--${n.tab}" ${overlay ? 'inert' : ''}>${IPAD() ? ipadNav() : appHeader()}<main class="app-main" data-scroll="main" aria-label="${esc(tabLabel(n.tab))}">${TABS[n.tab]()}</main>${IPAD() ? '' : tabBar()}</div>`;
  if (n.sheet) h += renderSheet(n.sheet, !!(n.cover || n.dialog || n.info || n.native));
  if (n.cover) h += renderCover(n.cover, !!(n.dialog || n.info));
  if (n.info) h += renderInfo(n.info, !!n.dialog);
  if (n.dialog) h += renderDialog(n.dialog);
  if (n.native) h += renderNative(n.native); // simulated OS permission prompt or Settings (stationmap.js)
  // Toast (Figma ST.9, ST.10, ST.12, FF.8, PF.2): a message, or a "busy" toast with a spinner while something is in progress
  const t = V().toast || (typeof busyToast === 'function' ? busyToast() : null) || (V().net === 'offline' && nav().info && nav().info.stack[nav().info.stack.length - 1] === 'rules' ? { msg: `You’re offline. ${SCR.rules().offlineText}`, kind: 'error' } : V().net === 'offline' && OFFLINE_TOAST && (nav().sheet || nav().info) && !webviewOpen() ? { msg: OFFLINE_TOAST, kind: 'error' } : null);
  h += `<div class="toast-wrap" role="status" aria-live="${t && t.kind === 'error' ? 'assertive' : 'polite'}">${t ? `<div class="ads-toast ads-toast--${t.kind}">${ic({ success: 'check-circle', warning: 'alert-triangle', error: 'alert-diamond', busy: 'spinner-static' }[t.kind] || 'info-circle')}<span>${esc(t.msg)}</span></div>` : ''}</div>`;
  return h;
}
const tabLabel = t => ({ book: 'Book', trips: 'Trips', 'train-status': 'Train status', support: 'Support' }[t]);
const TAB_ICONS = { book: 'search', trips: 'payment-voucher', 'train-status': 'train', support: 'question-circle' };
function appHeader() {
  const d = D();
  const who = d.signedIn ? `<span class="ads-avatar" aria-hidden="true">${esc(d.profile.first[0] + d.profile.last[0])}</span><span><span class="ads-appheader__name">Hi, ${esc(d.profile.first)}</span><span class="ads-appheader__meta">Select Plus · 12,450 pts</span></span>` : `<span class="ads-avatar" style="background:var(--ads-background-surface-sunken);color:var(--ads-content-icon-primary)">${ic('person')}</span><span><span class="ads-appheader__name">Sign in</span><span class="ads-appheader__meta">Guest</span></span>`;
  return `<header class="ads-appheader"><button class="ads-appheader__account" type="button" data-a="open-account" ><span class="ads-sr-only">Account${d.signedIn ? `: ${esc(prMeName(d))}. ` : ', signed out. '}</span>${who}</button><button class="ads-icon-btn ads-icon-btn--round" type="button" data-a="open-inbox" aria-label="Notification inbox, 2 unread">${ic('email')}<span class="ads-icon-btn__dot"></span></button></header>`;
}
function tabBar() {
  const n = nav();
  return `<nav class="ads-tabbar app-tabbar" aria-label="App"><div class="ads-tabbar__tabs ads-glass">${Object.keys(TAB_ICONS).map(t => `<a class="ads-tabbar__tab" href="#" data-a="tab" data-tab="${t}" ${n.tab === t ? 'aria-current="page"' : ''}>${ic(TAB_ICONS[t])}<span>${tabLabel(t)}</span></a>`).join('')}</div></nav>`;
}
function ipadNav() {
  const n = nav(), d = D();
  return `<header class="ads-ipad-nav app-ipadnav"><span class="ipad-logo" role="img" aria-label="Amtrak">__LOGO_H__</span>
    <nav class="ads-tabbar-ipad ads-glass" aria-label="App"><div class="ads-tabbar-ipad__tabs">${Object.keys(TAB_ICONS).map(t => `<a class="ads-tabbar-ipad__tab" href="#" data-a="tab" data-tab="${t}" ${n.tab === t ? 'aria-current="page"' : ''}>${tabLabel(t)}</a>`).join('')}</div></nav>
    <div class="ads-row" style="--ads-row-gap:8px;flex-wrap:nowrap"><button class="ads-icon-btn ads-icon-btn--round" type="button" data-a="open-inbox" aria-label="Notification inbox, 2 unread">${ic('email')}<span class="ads-icon-btn__dot"></span></button><button class="ads-appheader__account" style="flex:none" type="button" data-a="open-account" ><span class="ads-sr-only">Account${d.signedIn ? `: ${esc(d.profile.first)} ${esc(d.profile.last)}` : ', signed out. '}</span>${d.signedIn ? `<span class="ads-avatar" aria-hidden="true">${esc(d.profile.first[0] + d.profile.last[0])}</span>` : `<span class="ads-avatar" style="background:var(--ads-background-surface-sunken);color:var(--ads-content-icon-primary)">${ic('person')}</span><span class="ipad-signin">Sign in</span>`}</button></div></header>`;
}

// A pane = nav bar + optional offline banner + scrolling body + optional pinned footer.
// Screens return { title, body, foot, kind: 'root'|'push'|'editor', save, wide, noBack }.
function navbar(o, ri, ctx) {
  if (o.header === 'brand') return sheetHeader({ id: `t-${ri}`, title: o.title, closeAttrs: 'data-a="close"', closeLabel: 'Close New booking' }); // New booking: navy brand header
  if (o.kind === 'focus' && o.headInBody) return ''; // the screen renders its own visible heading (id t-ri)
  if (o.kind === 'focus') return `<div class="ads-navbar ads-navbar--focus"><h2 class="ads-sr-only" tabindex="-1" id="t-${ri}">${esc(o.title)}</h2></div>`;
  let lead = '', trail = '';
  // New booking: only Fare Finder has the X that leaves the booking. Every screen under it goes Back one level.
  const noX = o.noClose || (ri !== 'c' && +ri > 0 && sheet() && sheet().id === 'booking' && TB.v === 1);
  const close = `<button class="ads-icon-btn ads-icon-btn--sm ads-icon-btn--round" type="button" data-a="${ctx.cover ? 'cover-cancel' : ctx.nested ? 'back' : 'close'}" aria-label="Close${ctx.nested ? ' ' + esc(o.title) : ''}">${ic('close', 'ads-icon--sm')}</button>`;
  if (o.kind === 'editor') {
    lead = `<button class="ads-navbar__btn" type="button" data-a="${o.cancelA || 'back'}">Cancel</button>`;
    if (o.close && !o.save && ctx.showClose && !noX) trail = close; // an editor step inside a flow: Cancel undoes it, X still closes the flow
    else if (o.save) trail = o.save.busy ? `<button class="ads-navbar__btn ads-navbar__btn--strong" type="button" aria-busy="true" disabled>${ic('spinner-static', 'ads-icon--sm')}Saving</button>` : `<button class="ads-navbar__btn ads-navbar__btn--strong" type="button" data-a="${o.save.a}" ${o.save.disabled ? 'disabled aria-describedby="nosave-' + ri + '"' : ''}>${o.save.label || 'Save'}</button>`;
  } else {
    if (ri > 0 && !ctx.hideBack) lead = `<button class="ads-icon-btn ads-navbar__iconback" type="button" data-a="back" aria-label="Back to ${esc(ctx.parentTitle || 'previous screen')}">${ic('chevron-left')}</button>`; // icon-only Back everywhere (Figma .sheetHeader: Icon Button, chevron-left, 44px)
    if (ctx.showClose && !noX) trail = close;
    if (o.trail) trail = o.trail; // a screen's own header action (search results: options menu or Filter)
  }
  if (ctx.cover && o.kind !== 'editor') lead = `<button class="ads-navbar__btn" type="button" data-a="cover-cancel">Cancel</button>`;
  return `<div class="ads-navbar"><div class="ads-navbar__lead">${lead}</div><h2 class="ads-navbar__title${o.srTitle ? ' ads-sr-only' : ''}" tabindex="-1" ${o.srTitle ? '' : 'data-title'} id="t-${ri}">${o.titleBtn ? `<button class="ads-navbar__pill" type="button" data-a="${o.titleBtn.a}"><span class="ads-navbar__pillt">${esc(o.title)}${ic('edit', 'ads-icon--sm')}</span>` : esc(o.title)}${o.titleSub ? `<span class="ads-navbar__sub">${o.titleSub}</span>` : ''}${o.titleBtn ? `<span class="ads-sr-only">. ${esc(o.titleBtn.label)}</span></button>` : ''}</h2><div class="ads-navbar__trail">${trail}</div></div>`;
}
// NMA-21: the verification pages (sign-in, verify, Change email) are web view pages, so offline shows only their own in-page error, not the app's toast
const webviewOpen = () => !!nav().cover;
let OFFLINE_TOAST = null; // set by the top screen while offline; shown as the toast
const offlineAlert = what => { if (V().net === 'offline') OFFLINE_TOAST = `You’re offline. ${what}`; return ''; };
function paneHtml(r, ri, ctx) {
  OFFLINE_TOAST = null; // a screen can name its own offline message (offlineAlert in its body); otherwise its offlineText is used
  const o = SCR[r.s](r, ri), own = OFFLINE_TOAST;
  const body = typeof o.body === 'string' ? o.body : '';
  return `<section class="pane${o.wide ? ' pane--wide' : ''}${o.cls ? ' ' + o.cls : ''}" data-ri="${ri}" aria-labelledby="t-${ri}">${navbar(o, ri, ctx)}<div class="pane__scroll" data-scroll="p${ri}-${r.s}"><div class="pane__body">${own || o.banner === false ? '' : offlineAlert(o.offlineText || 'You can view everything here. Saving needs a connection.')}${body}</div></div>${o.foot ? `<div class="pane__foot${o.footCls ? ' ' + o.footCls : ''}">${o.foot}</div>` : ''}</section>`;
}
// Second-level screens are pushed inside the same sheet (iOS navigation): the new screen slides in from
// the right and Back slides it out. While the slide runs, the screen it replaces stays underneath (inert).
const NAV_MS = MT.nav;
let navAnimT;
function renderSheet(sh, covered) {
  const st = sh.stack, n = st.length, ipad = IPAD();
  const splitOK = ipad && n >= 2 && SPLIT_PARENT(st[n - 2], st[n - 1]);
  const top = st[n - 1], selfSplit = ipad && SPLIT_SELF(top);
  let cls = 'psheet' + (TB.v === 4 && sh.id === 'booking' ? ' psheet--fl' : '');
  const brand = sh.id === 'booking' && n === 1 && st[0].s === 'ff' && TB.v === 1; // New booking root: navy header, no grabber
  if (brand) cls += ' psheet--brand';
  if (n > 1) cls += ' psheet--pushed';
  // Master Screens: outside iPhone portrait every sheet is a full-screen page with a centered content column
  const page = PAGE_MODE();
  if (page) cls += ' psheet--page';
  // Sprint 5: search results and the steps after them open as a full-screen modal, not a drawer
  if (sh.id === 'booking' && ['handoff', 's5fare', 's5combo', 's5sum', 's5trip', 's7trav', 's7addons', 's7seats', 's7map'].includes(top.s)) cls += ' psheet--full';
  // Which way to slide: compare with the depth and top screen at the last render
  const replaced = sh._n === n && sh._top && sh._top !== top;
  if (sh._n != null && (sh._n !== n || replaced) && !splitOK && !selfSplit && !sh._split) {
    sh._anim = { dir: n >= sh._n ? 'fwd' : 'back', under: replaced ? [sh._top, n - 1] : n > sh._n ? [st[n - 2], n - 2] : [sh._top, sh._n - 1], start: Date.now(), until: Date.now() + NAV_MS + 80 };
    clearTimeout(navAnimT); navAnimT = setTimeout(() => { if (sh._anim && Date.now() >= sh._anim.until - 5) { sh._anim = null; render(); } }, NAV_MS + 90);
  }
  if (sh._anim && Date.now() >= sh._anim.until) sh._anim = null;
  sh._n = n; sh._top = top; sh._split = splitOK || selfSplit;
  let panes;
  if (splitOK) {
    cls += ' psheet--split';
    panes = paneHtml(st[n - 2], n - 2, { showClose: true, hideBack: n - 2 === 0, parentTitle: n > 2 ? titleOf(st[n - 3], n - 3) : '' }) + paneHtml(st[n - 1], n - 1, { hideBack: true, parentTitle: titleOf(st[n - 2], n - 2) });
  } else {
    if (selfSplit) cls += ' psheet--split';
    const a = sh._anim;
    const current = paneHtml(top, n - 1, { showClose: true, parentTitle: n > 1 ? titleOf(st[n - 2], n - 2) : '' });
    if (a && a.under[0]) {
      const [ur, uri] = a.under;
      const keepToast = OFFLINE_TOAST; // the screen sliding out mustn't replace the current screen's offline message
      const under = `<div class="navstage__under nav-${a.dir}" inert aria-hidden="true">${paneHtml(ur, uri, { showClose: true, parentTitle: uri > 0 ? titleOf(st[uri - 1] || ur, uri - 1) : '' }).replace(/ (id|for|aria-labelledby|aria-describedby|aria-controls)="[^"]*"/g, '').replace(/data-title/g, '')}</div>`; // no duplicate ids while the copy is underneath
      OFFLINE_TOAST = keepToast;
      panes = `<div class="navstage navstage--${a.dir}">${a.dir === 'fwd' ? under : ''}<div class="navstage__top nav-${a.dir}">${current}</div>${a.dir === 'back' ? under : ''}</div>`;
    } else panes = current;
  }
  const label = sh.id === 'booking' ? 'New booking' : sh.id === 'inbox' ? 'Notification inbox' : 'Account';
  return `<div class="sheet-layer" ${covered ? 'inert' : ''}><div class="sheet-scrim" data-a="scrim" aria-hidden="true"></div><div class="${cls}" role="dialog" aria-modal="true" aria-label="${label}"${page || brand || (sh.id === 'booking' && top.s === 'dcode') || (top.s === 'stations' && !ipad) ? ' data-platform="ios"' : ''}>${ipad || brand || top.s === 'dcode' || top.s === 'stations' || ['profile', 'edit', 'discounts', 'assist-profile', 'coupons', 'assist', 'calendar'].includes(top.s) ? '' : '<span class="ads-sheet__grabber" aria-hidden="true"></span>'}<div class="psheet__panes">${panes}</div></div></div>`;
}
function titleOf(r, ri) { const save = NOTES; resetNotes(); const t = SCR[r.s](r, ri).title; NOTES = save; return t; }
function renderCover(c, covered) {
  return `<div class="cover-layer" ${covered ? 'inert' : ''}><div class="pcover" role="dialog" aria-modal="true" aria-labelledby="t-c">${paneHtml({ s: 'verify', p: {}, u: c.u }, 'c', { cover: true })}</div></div>`;
}
function renderDialog(o) {
  return `<div class="dialog-layer"><div class="pdialog ads-modal" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-b"><div class="pdialog__text"><div class="pdialog__head"><h2 class="ads-h4" id="dlg-t">${esc(o.title)}</h2>${(i => i < 0 && !o.x ? '' : `<button class="ads-icon-btn pdialog__close" type="button" data-dlgx="${i}" aria-label="Close">${ic('close')}</button>`)(o.actions.findIndex(([l, k, f]) => !f))}</div><p class="ads-body-small" id="dlg-b">${o.body}</p></div><div class="pdialog__actions">${o.actions.map(([l, k], i) => `<button class="ads-btn ads-btn--${k === 'primary' ? '' : k} ads-btn--block" type="button" data-dlg="${i}">${esc(l)}</button>`).join('')}</div></div></div>`;
}

// ---------- Events ----------
const A = {};
const SCR = {};
function routeAt(ri) { if (ri === 'c') return nav().cover; const sh = sheet(); return sh ? sh.stack[+ri] : null; }
function riOf(el) { const p = el.closest('[data-ri]'); return p ? p.dataset.ri : null; }
function wireDevice() {
  const dev = $('#device');
  dev.addEventListener('click', e => {
    const dx = e.target.closest('[data-dlgx]'); if (dx) { NAV_BACK = !!nav().dialog.back; closeDialog((nav().dialog.actions[+dx.dataset.dlgx] || [])[2]); return; } // the Modal's close button cancels
    const dl = e.target.closest('[data-dlg]');
    if (dl) { const o = nav().dialog, act = o.actions[+dl.dataset.dlg][2]; NAV_BACK = !!o.back; closeDialog(act); return; }
    const t = e.target.closest('[data-a]'); if (!t) return;
    if (t.tagName === 'A') e.preventDefault();
    if (t.disabled || t.getAttribute('aria-disabled') === 'true') return;
    LAST_TRIGGER = t; NAV_BACK = isBackAction(t.dataset.a);
    const fn = A[t.dataset.a]; if (fn) fn(t, riOf(t), e);
  });
  dev.addEventListener('input', e => {
    const t = e.target; if (!t.dataset.f) return;
    const r = inputRoute(t); if (!r) return;
    setDraft(r, t); if (t.dataset.live != null) render();
  });
  dev.addEventListener('change', e => {
    const t = e.target; if (!t.dataset.f) return;
    const r = inputRoute(t); if (!r) return;
    setDraft(r, t);
    const hook = t.dataset.hook && HOOKS[t.dataset.hook]; if (hook) hook(r, t);
    if (t.type === 'text' || t.type === 'tel' || t.type === 'email' || t.type === 'search' || t.type === 'password' || t.tagName === 'TEXTAREA') { if (r.u.touched) r.u.touched[t.dataset.f] = true; renderSoon(); }
    else render();
  });
  // ADS tabs: Left/Right/Home/End move between tabs and select (automatic activation)
  dev.addEventListener('keydown', e => {
    const tab = e.target.closest && e.target.closest('.ads-tabs [role="tab"]'); if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]:not([disabled])')], i = tabs.indexOf(tab);
    const next = tabs[e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    e.preventDefault(); if (next === tab) return;
    if (next.dataset.a) next.click(); else { tabs.forEach(x => { x.setAttribute('aria-selected', String(x === next)); x.tabIndex = x === next ? 0 : -1; }); next.focus(); }
  });
  dev.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const n = nav();
    if (n.native && (n.native.kind === 'web' || n.native.kind === 'browser')) { e.preventDefault(); A['native-web'](); return; }
    if (n.native) { e.preventDefault(); return; } // OS prompts can't be dismissed with Escape
    if (n.dialog) { e.preventDefault(); if (n.dialog.must) return; NAV_BACK = !!n.dialog.back; closeDialog(); return; } // a dialog that needs an answer (Sprint 7 timeout, expired hold) stays
    NAV_BACK = true;
    if (n.info) { A[n.info.stack.length > 1 ? 'info-back' : 'info-close'](); e.preventDefault(); }
    else if (n.cover) { A['cover-cancel'](); e.preventDefault(); }
    else if (n.sheet) { const top = topR(), i = String(n.sheet.stack.length - 1), cancel = cancelActionFor(top); if (n.sheet.stack.length > 1) (cancel ? A[cancel] : A.back)(null, i); else A.close(null, i); e.preventDefault(); }
  });
}
// Inputs inside V3's inline Profile editor write to that editor, not to the profile route
// Redraw after the current event. While a pointer is pressed it waits for the release: a redraw in between would
// replace the button being pressed (leaving a field by tapping Save, Back or Clear) and the tap would be lost.
let POINTER_IS_DOWN = false, RENDER_AFTER_POINTER = false;
function renderSoon() { if (POINTER_IS_DOWN) RENDER_AFTER_POINTER = true; else setTimeout(render, 0); }
document.addEventListener('pointerdown', () => { POINTER_IS_DOWN = true; }, true);
{ const done = () => { POINTER_IS_DOWN = false; if (RENDER_AFTER_POINTER) { RENDER_AFTER_POINTER = false; setTimeout(render, 0); } }; document.addEventListener('pointerup', done, true); document.addEventListener('pointercancel', done, true); }
function inputRoute(t) { const ri = riOf(t); const r = routeAt(ri); return t.closest('[data-ri-edit]') && r && r.u.edit ? r.u.edit : r; }
function setDraft(r, t) {
  r.u.d = r.u.d || {};
  const f = t.dataset.f;
  let val = t.type === 'checkbox' ? (t.dataset.multi != null ? toggleIn(r.u.d[f] || [], t.value, t.checked) : t.checked) : t.value;
  if (t.dataset.digits != null) { const clean = String(val).replace(/\D/g, '').slice(0, +t.dataset.digits || 99); if (clean !== t.value && t.type !== 'checkbox') { t.value = clean; } val = clean; }
  if (t.dataset.alpha != null) { const clean = String(val).replace(/[^a-zA-Z]/g, '').slice(0, 1).toUpperCase(); if (clean !== t.value) t.value = clean; val = clean; }
  r.u.d[f] = val; if (t.dataset.nodirty == null) r.u.dirty = true;
}
const toggleIn = (arr, v, on) => on ? [...new Set([...arr, v])] : arr.filter(x => x !== v);
const HOOKS = {};

A.noop = () => {};
A.tab = t => { nav().tab = t.dataset.tab; pendingFocus = `[data-a="tab"][data-tab="${t.dataset.tab}"]`; render(); };
A['open-booking'] = () => openSheet('booking', ['ff'], '[data-a="open-booking"]');
A['open-account'] = () => openSheet('account', ['account'], '[data-a="open-account"]');
A['open-inbox'] = () => openSheet('inbox', ['inbox'], '[data-a="open-inbox"]');
A.close = () => closeSheet();
A.scrim = () => closeSheet();
A.back = (t, ri) => {
  const sh = sheet(), i = +ri;
  const r = sh.stack[i];
  if (r && r.u.dirty && r.u.guard !== false) return confirmDiscard(() => popTo(i - 1));
  popTo(i - 1);
};
A.push = (t, ri) => { const p = t.dataset.p ? JSON.parse(t.dataset.p) : {}; push(t.dataset.s, p, ri == null || ri === 'c' ? null : +ri); };
A['emp-match-close'] = (t, ri) => { let r = routeAt(ri); if (r && r.s === 'profile' && r.u.edit) r = r.u.edit; if (r && r.u.err) { delete r.u.err.match; pendingFocus = 'title'; render(); } };
A['addr-undo-close'] = (t, ri) => { let r = routeAt(ri); if (r && r.s === 'profile' && r.u.edit) r = r.u.edit; if (r) { r.u.undo = null; pendingFocus = 'title'; render(); } };
A['alert-close'] = (t, ri) => { let r = routeAt(ri); if (r && r.s === 'profile' && r.u.edit && t.closest('[data-ri-edit]')) r = r.u.edit; if (r) { r.u.alert = null; pendingFocus = 'title'; render(); } };
A.retry = (t, ri) => { let r = routeAt(ri); if (r && r.s === 'profile' && r.u.edit && t.closest('[data-ri-edit]')) r = r.u.edit; if (r && r.u.retry) r.u.retry(); };
A['cancel-busy'] = (t, ri) => { const r = routeAt(ri); if (r) { r.u.busy = null; r.u.alert = null; toast('Nothing was sent. Your entries are kept.', 'warning'); } };
A['cover-cancel'] = () => endVerify(false);
A['clear-recents'] = t => dialog(Object.assign(clearDialog(), t && t.dataset && t.dataset.ret ? { returnFocus: t.dataset.ret } : {})); // from station search, focus returns to the search field

// ---------- Toolbar, notes panel, scaling (outside the device) ----------
function renderChrome() {
  setSeg('#tbDevice', TB.dev); setSeg('#tbOrient', TB.orient); if ($('#tbView')) setSeg('#tbView', TB.full ? 'full' : 'frame'); setSeg('#tbTheme', TB.theme);
  if ($('#tbS5rev')) $('#tbS5rev').checked = !!TB.s5rev;
  $('#tbScenario').value = V().sc; $('#tbNet').value = V().net; if ($('#tbS5')) $('#tbS5').value = s5().outcome; if ($('#tbS5c')) $('#tbS5c').value = s5c(); if ($('#tbS5v')) $('#tbS5v').value = s5v(); if ($('#tbS5d')) $('#tbS5d').value = s5dm(); if ($('#tbSsv')) $('#tbSsv').value = TB.ssv === 'inset-card' ? 'inset-card' : 'inset'; if ($('#tbSsp')) $('#tbSsp').value = ssWay(); $('#tbToken').value = V().token; if ($('#tbCpn')) $('#tbCpn').value = TB.cpn;
  { const k = (V().outbox || []).length + ':' + TB.v; if (typeof renderEmails === 'function' && k !== window.__mailKey) { window.__mailKey = k; renderEmails(); } }
  // Reviewer notes (outside the device): stories on this screen, open questions and things to try
  const qs = [...NOTES.qs].sort((a, b) => a - b), notes = $('#notes');
  if (notes) notes.innerHTML = `<p class="nsmall">${esc(SCENARIOS.find(s => s[0] === V().sc)[2])}</p>
    ${NOTES.refs.size ? `<p class="nlabel">Stories on this screen</p><p class="nsmall">${[...NOTES.refs].map(r => 'NMA-' + r).join(' · ')}</p>` : ''}
    ${qs.length ? `<p class="nlabel">Open questions</p><ul class="nlist">${qs.map(n => `<li><b>Q${n} · ${esc(QUESTIONS[n][0])}.</b> ${esc(QUESTIONS[n][1])}</li>`).join('')}</ul>` : ''}
    ${NOTES.prov.size ? `<p class="nlabel">Provisional</p><ul class="nlist">${[...NOTES.prov].map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${NOTES.scope.size ? `<p class="nlabel">Not in Sprint 4</p><ul class="nlist">${[...NOTES.scope].map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${NOTES.tips.size ? `<p class="nlabel">Try</p><ul class="nlist">${[...NOTES.tips].map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`;
  scaleDevice();
}
function locLabel() { const l = locOf(); for (const [g, items] of FLOWS) for (const [k, label] of items) if (k === l) return `${g} › ${label}`; return l; }
// One New booking design (Figma Sprint 4 node 3295:51258). The Familiar / Brand forward switch was removed;
// Concepts 2 and 4 stay archived (reachable only through their demo entries).
const VERSION_NAMES = { 1: 'New booking', 2: 'Guided', 4: 'Compact' };
const REVIEWED = [1], ARCHIVED = [2, 4];
const VERSION_LINES = { 1: 'Follows Core Flow. Lists open focused editors with Cancel and Save. On iPad the parent stays on the left and the editor opens on the right.', 2: 'Shows one decision at a time, explains dependencies before they cause errors, and skips steps that don’t apply. On iPad a step rail sits beside the question.', 3: 'Fare Finder: a navy header with the booking-mode controls over a rounded light surface; stations, dates and travelers open in rounded sheets over it; the discount code sits on the surface. It also carries the Sprint 4 Fare Finder variants: traveler types, discount codes, Use points, TripLink and Pass Rider. Profile: summaries you edit in place.', 4: 'Fare Finder: a white rounded sheet with a large “Find a train” heading, compact station and date controls, and aligned rows for travelers, assistance, discounts and codes, each with its own Edit action. Booking modes sit in context under the heading. Stations, dates and traveler details open in focused sheets. Profile and Account work as in Version 1.' };
function setSeg(sel, v) { $$(sel + ' button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); }
// Focus never scrolls on its own. Safari scrolls every ancestor to reveal a focused element, including the clipped device
// frame, and it does so while a sheet is still below the screen: the sheet then rises inside a shifted frame, overshoots
// and snaps back. So focus is set without scrolling, and a focused control is revealed only inside its own list.
function revealInScroller(el) {
  const dev = $('#device'); if (!dev || !el) return;
  let sc = el.parentElement;
  while (sc && sc !== dev && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight + 1)) sc = sc.parentElement;
  if (!sc || sc === dev) return;
  const z = dev.getBoundingClientRect().height / dev.offsetHeight || 1, t = el.getBoundingClientRect(), v = sc.getBoundingClientRect(), pad = 12 * z;
  if (t.top < v.top + pad) sc.scrollTop -= (v.top + pad - t.top) / z; else if (t.bottom > v.bottom - pad) sc.scrollTop += (t.bottom - (v.bottom - pad)) / z;
}
// Safety net: anything that isn't a list (the device frame, a sheet, a screen in a push) can never stay scrolled
document.addEventListener('scroll', e => {
  const t = e.target, dev = $('#device');
  if (t === document || t === document.documentElement || t === document.body) { if (TB.full && (window.scrollX || window.scrollY)) window.scrollTo(0, 0); return; }
  if (!dev || !(t instanceof Element) || !dev.contains(t) || (!t.scrollTop && !t.scrollLeft)) return;
  const cs = getComputedStyle(t);
  if (t.scrollTop && !/(auto|scroll)/.test(cs.overflowY)) t.scrollTop = 0;
  if (t.scrollLeft && !/(auto|scroll)/.test(cs.overflowX)) t.scrollLeft = 0;
}, true);
function scaleDevice() {
  const dev = $('#device'), stage = $('#stage'); if (!dev || !stage) return;
  // Full screen view: no mockup frame, no status bar; the app fills the window (phone width is capped on wide screens)
  document.body.classList.toggle('view-full', !!TB.full);
  if (TB.full) {
    // Phone: the app is laid out at the Figma width (390) and scaled to the window, so it runs edge to edge on any
    // phone with the Figma proportions intact. Wide windows (a desktop browser) keep a phone-width column.
    const iw = window.innerWidth, fh = window.innerHeight, phone = TB.dev !== 'ipad';
    const fw = phone ? (iw <= 500 ? iw : 430) : iw, s = phone ? fw / 390 : 1;
    dev.style.width = (fw / s) + 'px'; dev.style.height = (fh / s) + 'px'; dev.style.transform = s === 1 ? 'none' : `scale(${s})`; dev.style.setProperty('--full-scale', s);
    $('#deviceBox').style.width = fw + 'px'; $('#deviceBox').style.height = fh + 'px';
    // A phone with a notch or Dynamic Island: the Exit pill moves into the status area so it never covers a screen title
    const app = $('.app', dev); document.body.classList.toggle('has-notch', !!app && app.offsetTop * s >= 24);
    return;
  }
  const dims = { iphone: [390, 844], ipad: [834, 1194] }[TB.dev];
  const [w, h] = TB.orient === 'portrait' ? dims : [dims[1], dims[0]];
  dev.style.width = w + 'px'; dev.style.height = h + 'px';
  const availW = stage.clientWidth - 16, availH = Math.max(420, window.innerHeight - stage.getBoundingClientRect().top - 24);
  const s = Math.min(1, availW / w, availH / h);
  dev.style.transform = `scale(${s})`;
  $('#deviceBox').style.width = (w * s) + 'px'; $('#deviceBox').style.height = (h * s) + 'px';
}
function wireToolbar() {
  const seg = (sel, fn) => $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b.dataset.v); });
  seg('#tbDevice', v => { TB.dev = v; store.set('s4-dev', v); render(); });
  seg('#tbOrient', v => { TB.orient = v; render(); });
  const setFull = (on, viaUser) => { TB.full = on; if (on && typeof setChrome === 'function') setChrome(false, false); render(); if (viaUser) { const el = on ? $('#fullExit') : $('#chromeToggle'); if (el) el.focus(); } };
  if ($('#tbView')) seg('#tbView', v => setFull(v === 'full', true));
  if ($('#fullExit')) $('#fullExit').addEventListener('click', () => setFull(false, true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && TB.full && !e.defaultPrevented && !nav().dialog && !nav().info && !nav().sheet) setFull(false, true); });
  window.addEventListener('hashchange', () => { if (location.hash === '#full' && !TB.full) setFull(true); });
  if (location.hash === '#full') TB.full = true; // a link ending in #full opens straight into the full screen view
  seg('#tbTheme', v => { TB.theme = v; render(); });
  // Sprint 5 review: limits the prototype to Sprint 5 scope (see s5rev() in results.js). Kept across reloads.
  if ($('#tbS5rev')) $('#tbS5rev').addEventListener('change', e => { TB.s5rev = e.target.checked; store.set('s4-s5rev', TB.s5rev ? '1' : '0'); if (typeof s5RevApply === 'function') s5RevApply(); render(); });
  $('#tbScenario').addEventListener('change', e => { const loc = locOf(); const v = V(); const keep = { net: v.net, entry: v.entry, token: v.token }; VS[TB.v] = Object.assign(makeVS(e.target.value), keep); goLoc(loc.startsWith('verify') ? 'tab:book' : loc); });
  $('#tbReset').addEventListener('click', () => { VS = { 1: makeVS(), 2: makeVS(), 3: makeVS(), 4: makeVS() }; goLoc('tab:book'); toast('Demo reset: all four versions are back to the default scenario', 'info'); });
  window.addEventListener('resize', scaleDevice);
  $('#tbNet').innerHTML = NETWORKS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('');
  $('#tbNet').addEventListener('change', e => { V().net = e.target.value; render(); });
  $('#tbS5').innerHTML = S5_OUTCOMES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('');
  $('#tbS5').addEventListener('change', e => {
    s5().outcome = e.target.value;
    // The new outcome can leave out the trip that Fare selection or a later step was opened for: go back to the results
    const sh = nav().sheet, i = sh ? sh.stack.findIndex(r => r.p && r.p.trip && !s5Trips(D().booking, r.p.leg === 'ret' ? 'ret' : 'dep').list.some(t => t.id === r.p.trip)) : -1;
    if (i > 0) { sh.stack.length = i; sh._n = i; sh._top = sh.stack[i - 1]; } // no slide back: the closed step can't be drawn any more
    if (sh) sh._anim = null;
    render();
  });
  if ($('#tbS5v') && S5_VIEWS.length < 2) $('#tbS5v').closest('.ctl__group').hidden = true; // one search results design: no switcher
  if ($('#tbS5v')) { $('#tbS5v').innerHTML = S5_VIEWS.map(([k, l]) => `<option value="${k}">${l}</option>`).join(''); $('#tbS5v').addEventListener('change', e => { TB.s5v = e.target.value; render(); }); }
  $('#tbS5c').innerHTML = S5_CONCEPTS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('');
  $('#tbS5c').addEventListener('change', e => { TB.s5c = e.target.value; render(); });
  $('#tbS5d').innerHTML = S5_DISC_MODES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('');
  $('#tbS5d').addEventListener('change', e => { TB.s5d = e.target.value; render(); });
  if ($('#tbSsv')) { $('#tbSsv').innerHTML = SS_DESIGNS.map(([k, l]) => `<option value="${k}">${l}</option>`).join(''); $('#tbSsv').addEventListener('change', e => { TB.ssv = e.target.value; render(); }); }
  if ($('#tbSsp')) { $('#tbSsp').innerHTML = SS_PLACE_WAYS.map(([k, l]) => `<option value="${k}">${l}</option>`).join(''); $('#tbSsp').addEventListener('change', e => { TB.ssp = e.target.value; render(); }); }
  $('#tbToken').addEventListener('change', e => { V().token = e.target.value; render(); });
  if ($('#tbCpn')) $('#tbCpn').addEventListener('change', e => { TB.cpn = e.target.value; render(); });
  $('#tbScenario').innerHTML = SCENARIOS.filter(([k]) => !['mi', 'intl', 'unverified'].includes(k)).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
  if (typeof s5RevMenus === 'function') s5RevMenus(); // Sprint 5 review kept from the last visit: limit the menus
}

// ---------- Select menu ----------
// Every Select in the device opens the ADS List under its trigger instead of the OS picker. The native
// <select> stays in the page as the form control: choosing a row sets its value and fires `change`.
let SELMENU = null;
const selOf = el => { const w = el && el.closest && el.closest('#device .ads-control--select, #device .fl-pill__ctl'); const s = w && w.querySelector('select'); return s && !s.disabled ? s : null; };
function closeSelMenu(refocus) {
  const m = SELMENU; if (!m) return; SELMENU = null;
  m.el.remove();
  if (m.wrap.isConnected) m.wrap.classList.remove('is-open');
  if (m.sel.isConnected) { m.sel.setAttribute('aria-expanded', 'false'); m.sel.removeAttribute('aria-controls'); if (refocus) m.sel.focus(); }
}
function openSelMenu(sel) {
  if (SELMENU && SELMENU.sel === sel) { closeSelMenu(true); return; }
  closeSelMenu();
  const dev = $('#device'), wrap = sel.parentElement;
  const opts = [...sel.options].filter(o => !o.hidden);
  if (!opts.length) return;
  const el = document.createElement('div');
  el.className = 'ads-selmenu'; el.id = 'ads-selmenu'; el.setAttribute('role', 'listbox');
  const lab = sel.getAttribute('aria-label') || (sel.labels && sel.labels[0] && sel.labels[0].textContent.trim()) || 'Options';
  el.setAttribute('aria-label', lab);
  opts.forEach(o => {
    const r = document.createElement('div');
    r.className = 'ads-selmenu__row'; r.setAttribute('role', 'option'); r.tabIndex = -1; r.dataset.v = o.value;
    r.setAttribute('aria-selected', String(o.selected));
    if (o.disabled) r.setAttribute('aria-disabled', 'true');
    const s = document.createElement('span'); s.textContent = o.textContent; r.appendChild(s);
    el.appendChild(r);
  });
  dev.appendChild(el);
  // place it under the trigger, in the device's own (unscaled) coordinates; flip above when there is no room
  const k = dev.getBoundingClientRect().width / dev.offsetWidth || 1, d = dev.getBoundingClientRect(), w = wrap.getBoundingClientRect();
  const W = dev.offsetWidth, H = dev.offsetHeight, gap = 8, edge = 12;
  const top = (w.bottom - d.top) / k, above = (w.top - d.top) / k;
  el.style.minWidth = Math.min(w.width / k, W - edge * 2) + 'px';
  el.style.maxWidth = (W - edge * 2) + 'px';
  const below = H - top - gap - edge, up = above - gap - edge;
  const flip = below < Math.min(el.scrollHeight, 132) && up > below;
  el.style.maxHeight = Math.max(88, Math.min(flip ? up : below, 320)) + 'px';
  el.style.left = Math.max(edge, Math.min((w.left - d.left) / k, W - edge - el.offsetWidth)) + 'px';
  el.style.top = (flip ? above - gap - el.offsetHeight : top + gap) + 'px';
  wrap.classList.add('is-open'); sel.setAttribute('aria-expanded', 'true'); sel.setAttribute('aria-controls', el.id);
  SELMENU = { el, sel, wrap };
  const rows = () => [...el.querySelectorAll('.ads-selmenu__row:not([aria-disabled="true"])')];
  const pick = r => {
    const v = r.dataset.v, id = sel.id, changed = sel.value !== v;
    closeSelMenu(true);
    if (changed) { sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); const n = id && document.getElementById(id); if (n && n !== document.activeElement) n.focus(); }
  };
  el.addEventListener('click', e => { const r = e.target.closest('.ads-selmenu__row'); e.stopPropagation(); if (r && r.getAttribute('aria-disabled') !== 'true') pick(r); });
  el.addEventListener('keydown', e => {
    const rs = rows(), i = rs.indexOf(document.activeElement);
    const go = n => { e.preventDefault(); e.stopPropagation(); if (rs[n]) rs[n].focus(); };
    if (e.key === 'ArrowDown') go(Math.min(i + 1, rs.length - 1));
    else if (e.key === 'ArrowUp') go(Math.max(i - 1, 0));
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(rs.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (rs[i]) pick(rs[i]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSelMenu(true); }
    else if (e.key === 'Tab') { e.preventDefault(); closeSelMenu(true); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { const c = e.key.toLowerCase(), n = rs.find((r, j) => j > i && r.textContent.trim().toLowerCase().startsWith(c)) || rs.find(r => r.textContent.trim().toLowerCase().startsWith(c)); if (n) n.focus(); }
  });
  const rs = rows(); (rs.find(r => r.getAttribute('aria-selected') === 'true') || rs[0] || el).focus({ preventScroll: false });
}
document.addEventListener('click', e => {
  if (SELMENU && SELMENU.el.contains(e.target)) return;
  const s = selOf(e.target);
  if (s) { e.preventDefault(); openSelMenu(s); return; }
  closeSelMenu();
}, true);
document.addEventListener('keydown', e => {
  const s = e.target.tagName === 'SELECT' && selOf(e.target); if (!s) return;
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openSelMenu(s); }
}, true);
document.addEventListener('scroll', e => { if (SELMENU && !SELMENU.el.contains(e.target)) closeSelMenu(); }, true);
window.addEventListener('resize', () => closeSelMenu());

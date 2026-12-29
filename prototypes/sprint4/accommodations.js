// =====================================================================
// Sprint 6 · Accommodations (stories assigned to VK, approved 2026-12-04). The screen itself is SCR.s5fare in
// results.js; this file holds its parts and the Sprint 6 behavior around it:
// - NMA-1772 a class on the results opens Accommodations with that class and its lowest fare selected
// - NMA-1712 the trip card (as on the results), Trip details, and the number of travelers
// - NMA-1713 / NMA-1819 classes of service and bundles, as on the results; Pass Rider prices
// - NMA-1714 fares per class or bundle, compare fare types, unreserved Coach, partner services
// - NMA-1715 room types, low inventory, Accessible Bedroom, rooms needed (set by the back end)
// - NMA-1716 upper or lower level on a double-decker (Superliner) train
// - NMA-1717 what each price means, the same words as the results
// - NMA-773 / NMA-1091 the mini cart beside Continue
// - NMA-705 Pay with points on Accommodations and the 100-point minimum
// - NMA-691 signing in when a guest turns on points
// - NMA-1815 Back and Revise search
// Classes, bundles, fares, prices, balances and content are mock data standing in for the back end and AEM.
// =====================================================================

// ---------- Prototype controls (Sprint 6) ----------
const S6_BAL = [['ok', '12,450 points (enough to book)'], ['low', '60 points (fewer than 100)']];
const S6_LVL = [['both', 'Upper and lower available'], ['nolower', 'Lower level sold out'], ['noupper', 'Upper level sold out']];
// Design recommendation, 24 Dec 2026: a guest sees prices in points without signing in (NMA-761 AC#5) and is asked to sign in
// when they choose a class of service. NMA-691 as written asks as soon as points are turned on; that stays as the second option.
const S6_FFPTS = [['view', 'See points without signing in; sign in when a class is chosen (recommended)'], ['prompt', 'Ask to sign in when points are turned on (NMA-691 as written)']];
const s6Bal = () => (typeof TB !== 'undefined' && TB.s6bal === 'low') ? 60 : 12450;
const s6LvlAvail = () => { const v = typeof TB !== 'undefined' && TB.s6lvl; return { upper: v !== 'noupper', lower: v !== 'nolower' }; };
const s6FfPrompt = () => typeof TB !== 'undefined' && TB.s6ff === 'prompt';
(function s6Controls() {
  if (typeof document === 'undefined') return;
  const wire = (id, opts, key) => { const el = document.getElementById(id); if (!el) return; el.innerHTML = opts.map(([k, l]) => `<option value="${k}">${l}</option>`).join(''); el.value = TB[key] || opts[0][0]; el.addEventListener('change', e => { TB[key] = e.target.value; render(); }); };
  wire('tbS6bal', S6_BAL, 's6bal'); wire('tbS6lvl', S6_LVL, 's6lvl'); wire('tbS6ff', S6_FFPTS, 's6ff');
})();

// A traveler with a disability in the assistance answers (not a senior, not an assistance request alone)
function s6Pwd(b) {
  if (!b || !b.assistOn || typeof travelerList !== 'function') return false;
  return travelerList(b).some(t => { const a = assistRec(b, t.key); return !!(a && a.m && a.m.cat === 'disability'); });
}

// ---------- NMA-1712: trip card and travelers ----------
// The results card for this trip (Concept 1 card, NMA-1094 rules) without its classes. Its header opens Trip details.
function s6TripCard(b, tr, res) {
  const all = s5Sorted(res.list), card = s5C2Card(tr, res, b, s5Ctx(b, all), s5Parts(tr, res, b, s5Ctx(b, all)))
    .replace(/<div class="s5k__cos">[\s\S]*<\/div><\/div><\/li>$/, '</div></li>')
    // The header's name starts with what it shows (axe label-content-name-mismatch); the rest is read after it
    .replace(/(<button class="s5k__head[^"]*"[^>]*?) aria-label="([^"]*)"([^>]*>)([\s\S]*?)<\/button>/, (m, a, lab, c, inner) => `${a}${c}${inner}<span class="ads-sr-only">. ${lab}</span></button>`);
  const n = travelerCount(b), it = intentOf(b);
  const who = it === 'standard' || it === 'personal' ? s5Travelers(b) : `${n} traveler${n === 1 ? '' : 's'}`;
  return `<ul class="s5-list s6-trip" aria-label="Your trip">${card}</ul><p class="s6-who">${ic('person', 'ads-icon--sm')}<span><span class="ads-sr-only">Travelers: </span>${esc(who)}</span></p>`;
}
// Trip details from Accommodations need a connection (NMA-1712 network rules); from the results they don't (NMA-1093)
{ const open = A['s5-trip-open'];
  A['s5-trip-open'] = (t, ri) => {
    const sh = sheet(), top = sh && sh.stack[sh.stack.length - 1];
    if (top && top.s === 's5fare' && V().net === 'offline') { toast('You’re offline. Connect to see trip details.', 'error'); return; }
    open(t, ri);
  }; }

// ---------- NMA-1713 / NMA-1819: classes of service ----------
// Same buttons as the results (NMA-1096 order, from-price, Sale, low inventory, Sold out disabled; classes the back end
// doesn't offer aren't shown). The one chosen on the results is selected (NMA-1772 AC#3).
function s6ClassBtns(b, tr, res, cls, pr) {
  const ctx = s5Ctx(b, res.list);
  const btn = k => {
    const p = tr.cls[k], off = p == null, sel = k === cls, name = s5ClsName(k), left = !off && tr.left[k], sale = !off && ctx.sale && tr.sale.includes(k);
    // On the Figma results layout the buttons read exactly as they do on the cards: "from" over the amount, "N left at this price"
    const fig = s5v() === 'f1', amt = v => fig ? `<span class="s5-class__amt">${v}</span>` : v;
    const price = off ? 'Sold out' : pr ? amt(b.prType === 'business' ? '$0' : s5Cents(p).replace(/\.00$/, '')) : fig ? `<span class="s5-class__from">from </span>${amt(s5CardShow(b, tr, res, k))}` : `from ${s5CardShow(b, tr, res, k)}`;
    const leftTxt = left ? (fig ? `${left} left at this price` : s5Left(k, left)) : '';
    return `<button class="ads-btn ads-btn--secondary s5-class s6-class${sel ? ' is-selected' : ''}" type="button" data-a="s6-cls" data-v="${k}" aria-pressed="${sel}" ${off ? 'disabled' : ''}><span class="s5-class__name">${fig && k === 'Rooms' ? 'Private room' : name}</span><span class="s5-class__price">${price}</span>${sale ? '<span class="s5-class__sale">Sale</span>' : ''}${left ? `<span class="s5-class__left">${leftTxt}</span>` : ''}</button>`;
  };
  return `<div class="s5k s6-cos"><div class="s5-classes s6-classes" role="group" aria-label="Class of service">${S5_CLASS_ORDER.filter(k => k in tr.cls).map(btn).join('')}</div></div>`;
}
A['s6-cls'] = (t, ri) => { const r = sheet().stack[+ri]; r.p.cls = t.dataset.v; r.u.fare = null; r.u.bk = null; r.u.rtype = null; pendingFocus = `.pane:last-child [data-a="s6-cls"][data-v="${t.dataset.v}"]`; render(); };

// ---------- NMA-1717: what a price means (the same words as the results, NMA-1098) ----------
function s6PriceNote(b, tr, bundle, trains) {
  const it = intentOf(b), pts = b.pay === 'points' && s5PtsOk(b), pr = it === 'pr';
  const txt = pr ? (b.prType === 'business' ? 'Pass Rider business travel' : tr.prLate ? 'Pass Rider fares, discounted within 1 hour of departure' : 'Retail fares, before your Pass Rider discount')
    : bundle === 'rooms' ? `${s5Plural(travelerCount(b), 'traveler')}, ${trains}${pts ? ', in points' : ''}${s5Strikes(b) ? '' : ', before discounts'}.`
    : bundle === 'seats' ? `One-way price${pts ? ' in points' : ''} per traveler.`
    : `${pts ? 'Prices in points' : 'Seat prices are'} per traveler, one way. Room prices are for the rooms your travelers need.`;
  if (s5v() === 'f1') return `<p class="s5n s6-note"><span class="s5n__t"><span>${txt}</span><button class="ads-icon-btn ads-icon-btn--sm s5n__i" type="button" data-a="info" data-topic="${pr ? 's5-prpolicy' : 's5-pricing'}" aria-label="${pr ? 'Pass Rider pricing' : 'How prices are shown'}">${ic('info-circle', 'ads-icon--sm')}</button></span></p>`;
  return `<p class="s5-tools__note s6-note">${txt} <button class="ads-icon-btn ads-icon-btn--sm" type="button" data-a="info" data-topic="${pr ? 's5-prpolicy' : 's5-pricing'}" aria-label="${pr ? 'Pass Rider pricing' : 'How prices are shown'}">${ic('info-circle', 'ads-icon--sm')}</button></p>`;
}

// ---------- NMA-1714 AC#5 and AC#6: unreserved Coach, partner services ----------
function s6Notices(b, tr, res, cls, bun) {
  const out = [];
  if (cls === 'Coach' && tr.unreserved) out.push(alertBox('info', 'Coach is unreserved on this train', 'Your seat isn’t assigned or guaranteed. Sit in any open Coach seat.'));
  const bus = tr.segs > 1 ? s5Segs(tr, res).filter(s => s.svc === 'bus') : tr.svc === 'bus' ? [{ from: ST[res.from], to: ST[res.to] }] : [];
  if (bus.length) out.push(alertBox('info', 'Part of this trip is run by a partner', `The bus from ${esc(bus[0].from.city)} to ${esc(bus[0].to.city)} is operated by a partner company, so Amtrak can’t guarantee its service level.`));
  return out.length ? `<div class="s6-notices">${out.join('')}</div>` : '';
}

// ---------- NMA-1713 AC#4 and AC#5, NMA-1819 AC#4 and AC#5: bundles on multi-segment trips ----------
// The back end defines the bundles (this mock builds them from the segments). A bundle with rooms names its room type
// (NMA-1715 AC#6), so each room type is its own bundle. Sold-out bundles aren't returned; no low-inventory signal.
// Ordered from the lowest price, which is selected (NMA-1772 AC#3).
// Seats: the class chosen on every train; Coach fills in on a train where it's sold out. Rooms: one bundle for each room
// type that's left on every train. Only when no type is left on all of them, bundles mix two room types.
function s6Bundles(tr, res, cls, b) {
  if (cls !== 'Rooms') return s5Combos(tr, res, cls, b).map(c => Object.assign({}, c, { key: `c${c.id}`, rtype: null }));
  const types = s5RoomTypesOf(tr).filter(x => !x.sold).map(x => x.k), left = i => s6BunState() !== 'mix' ? types : types.filter(k => (i === 0) === (k === 'bedroom' || k === 'accessible'));
  const first = left(0), rest = left(1), same = first.filter(k => rest.includes(k));
  const sets = same.length ? same : first.flatMap(x => rest.map(y => `${x}+${y}`));
  return sets.flatMap(rt => s5Combos(tr, res, cls, b, rt).map(c => Object.assign({}, c, { key: `${rt.replace('+', '_')}-${c.id}`, rtype: rt, mixed: /\+/.test(rt) }))).sort((x, y) => x.total - y.total);
}
// What the chosen class includes, on trips with bundles (Figma "classInfo"; content comes from the back end)
const S6_CLASS_INFO = { Coach: ['No middle seat and plenty of legroom', 'At-seat power', 'Café car, for purchase', 'Earn 2 Guest Rewards points per $1'], Business: ['Extra legroom and a reserved seat', 'Complimentary non-alcoholic drinks', 'At-seat power', 'Café car, for purchase'], First: ['Wide leather seats in a 1-2 layout', 'At-seat meal service', 'Lounge access before you board', 'At-seat power'] };
const s6ClassInfo = cls => S6_CLASS_INFO[cls] ? `<ul class="s7info" aria-label="Included in ${s5ClsName(cls)}">${S6_CLASS_INFO[cls].map(x => `<li class="s7f__li">${ic('check', 'ads-icon--sm')}<span>${x}</span></li>`).join('')}</ul>` : '';
// Seat bundles (Figma 3677:33029): each train's seat, and a note when a train doesn't have the class. Room bundles
// (Figma 3677:34211): each train's room, who fits, the restroom, and the fares inside the selected bundle.
function s6BundlePicker(b, tr, res, cls, bundles, bun, pr, inner = '') {
  if (!bundles.length) return alertBox('info', 'No bundles available', 'Choose another class of service.');
  const n = travelerCount(b), li = (i, x) => `<span class="ads-choice__supporting s7f__li">${ic(i, 'ads-icon--sm')}<span>${x}</span></span>`;
  const card = c => {
    const sel = c.key === bun.key, id = `s6b-${c.key}`, unit = c.rooms ? `total ${s5PartyLine(b, c.rooms)}` : 'per traveler';
    const amt = pr ? (b.prType === 'business' ? '$0' : s5Cents(c.total).replace(/\.00$/, '')) : s5Price(b, c.rooms ? c.total : c.perTraveler);
    const price = `<span class="ads-sr-only">From </span>${amt} <span class="s5-fopt__unit${n === 1 || c.rooms || !pr ? ' s5-fopt__unit--pt' : ''}">${pr && !c.rooms ? `total ${s5PartyLine(b, 0)}` : unit}</span>`;
    const head = cap => `<span class="s5-fopt__head"><span>${esc(c.title)}${cap ? `<span class="s6-bun__cap">${cap}</span>` : ''}</span><span class="s5-fopt__price">${price}</span></span>`;
    const radio = `<input type="radio" name="s6bundle" id="${id}" data-a="s6-bundle" data-v="${c.key}" ${sel ? 'checked' : ''}><span class="ads-choice__control"></span>`;
    if (c.rooms) {
      const qty = s => c.rooms > 1 ? s5RoomName(s.rt, c.rooms) : S5_ROOM_TYPES[s.rt].name, tp = [...new Set(c.segs.map(s => s.rt))];
      const seg = s => li('bedroom', `${qty(s)} from ${esc(s.from.city)} to ${esc(s.to.city)}`);
      const rows = c.mixed && sel ? c.segs.map((s, i) => seg(s) + ((c.segs[i + 1] || {}).rt === s.rt ? '' : li('shower', S5_ROOM_BUN[s.rt].bath))).join('') : c.segs.map(seg).join('') + li('people', (c.mixed ? 'Fits 2 adults' : S5_ROOM_BUN[tp[0]].fits).replace('Fits', c.rooms > 1 ? 'Each room fits' : 'Fits')) + (sel ? li('shower', S5_ROOM_BUN[tp[0]].bath) : '');
      const cap = !sel ? '' : c.mixed ? 'Same room not available' : `${s5Plural(c.rooms, 'room')} on each train`;
      return `<div class="s7room${sel ? ' is-selected' : ''}"><label class="ads-choice ads-radio s5-fopt s7f s6-bun${sel ? ' is-selected' : ''}" for="${id}">${radio}<span class="ads-choice__label">${head(cap)}<span class="s7f__rules">${rows}</span></span></label>${sel && inner ? `<div class="s7room__fares">${inner}</div>` : ''}</div>`;
    }
    const miss = c.segs.filter(s => s.cls !== cls), note = miss.map(s => li('info-circle', `${s5ClsName(cls)} ${s.sold.includes(cls) ? 'is sold out' : 'isn’t available'} on train ${s.num}`)).join('');
    const rows = c.segs.map(s => li('seat', `${s.from.code} <span aria-hidden="true">→</span><span class="ads-sr-only">to</span> ${s.to.code}: ${n === 1 ? `${s5ClsName(s.cls)} seat` : s5SegQty(b, s.cls)}`)).join('');
    return `<label class="ads-choice ads-radio s5-fopt s7f s6-bun${sel ? ' is-selected' : ''}" for="${id}">${radio}<span class="ads-choice__label">${head('')}<span class="s7f__rules">${rows}${note}</span><span class="s7f__btn${sel ? ' is-on' : ''}" aria-hidden="true">${sel ? `${ic('check-circle', 'ads-icon--sm')}Selected` : 'Select'}</span></span></label>`;
  };
  const rooms = bundles.some(c => c.rooms);
  return `<div class="s7hd"><h3 class="s7hd__t" id="s6bun-h">Choose a bundle</h3>${rooms ? infoLink('s5-classes', 'Compare room types') : ''}</div><fieldset class="ads-fieldset s5-fset s6-buns" aria-labelledby="s6bun-h">${bundles.map(card).join('')}</fieldset>${rooms ? `<p class="s7all">${ic('cafe', 'ads-icon--sm')}<span><b class="s5-roomall">Included in all rooms:</b> ${S5_ROOMS_ALL.join('; ')}.</span></p>` : ''}`;
}
A['s6-bundle'] = s7Hold((t, ri) => { const r = sheet().stack[+ri]; r.u.bk = t.dataset.v; r.u.fare = null; pendingFocus = `#s6b-${t.dataset.v}`; render(); });

// ---------- NMA-1715: room types ----------
// Low inventory for a room type, as the back end sends it (here: the results' class-level count on the cheapest open type)
function s6RoomLeft(tr, k) {
  if (tr.roomLeft) return tr.roomLeft[k] ? `Only ${tr.roomLeft[k]} ${S5_ROOM_TYPES[k].name}${tr.roomLeft[k] === 1 ? '' : 's'} left at this price` : '';
  const first = s5RoomTypesOf(tr).find(x => !x.sold);
  return tr.left.Rooms && first && first.k === k ? `Only ${tr.left.Rooms} ${S5_ROOM_TYPES[k].name}${tr.left.Rooms === 1 ? '' : 's'} left at this price` : '';
}
// AC#8: an Accessible Bedroom is assigned to a party with a disability when the back end offers one
function s6RoomDefault(b, rtypes) {
  const acc = rtypes.find(x => x.k === 'accessible' && !x.sold);
  return (s6Pwd(b) && acc) || rtypes.find(x => !x.sold) || rtypes[0];
}
// NMA-1819 AC#3 and AC#5: the one Pass Rider fare, per traveler, per room or for the bundle (business travel is $0)
function s6PrUnit(b, tr, cls, combo, rtype) {
  if (b.prType === 'business') return 0;
  return combo ? combo.total : cls === 'Rooms' ? s5RoomUnit(tr, rtype) : tr.cls[cls];
}

// ---------- NMA-1716: level on a double-decker (Superliner) train ----------
// Offered when the back end returns levels for the train. Upper is preselected (configurable); a party with a disability
// gets the lower level (it can change to upper). A level that isn't available isn't offered. Works offline.
function s6Level(b, tr, r) {
  if (!tr.levels) return { html: '', v: null };
  const av = s6LvlAvail(), pwd = s6Pwd(b), opts = ['upper', 'lower'].filter(k => av[k]);
  if (!opts.length) return { html: '', v: null };
  const v = opts.includes(r.u.lvl) ? r.u.lvl : pwd && av.lower ? 'lower' : opts[0];
  const L = { upper: ['Upper Level', 'Better views; the dining and lounge cars connect on this level'], lower: ['Lower Level', 'Fewer stairs, closer to the restrooms and the doors'] };
  const note = pwd && av.lower ? `<p class="ads-helper">${ic('info-circle', 'ads-icon--sm')}<span>We chose the lower level because a traveler has a disability. You can change it.</span></p>`
    : pwd ? alertBox('warning', 'The lower level isn’t available', 'There’s no lower-level space left on this train. You can continue on the upper level.') : '';
  const radio = k => `<label class="ads-choice ads-radio s6-lvl" for="s6l-${k}"><input type="radio" name="s6lvl" id="s6l-${k}" data-a="s6-lvl" data-v="${k}" ${k === v ? 'checked' : ''}><span class="ads-choice__control"></span><span class="ads-choice__label"><span>${L[k][0]}</span><span class="ads-choice__supporting">${L[k][1]}</span></span></label>`;
  return { v, html: `<fieldset class="ads-fieldset s6-lvls"><legend class="s6-lvls__t">Seating level</legend><p class="s6-lvls__sub">On the ${esc(tr.levels)}, a double-decker train. Your whole party travels on the level you choose.</p>${note}${opts.map(radio).join('')}${infoLink('s6-levels', 'Upper or lower level?')}</fieldset>` };
}
A['s6-lvl'] = (t, ri) => { const r = sheet().stack[+ri]; r.u.lvl = t.dataset.v; pendingFocus = `#s6l-${t.dataset.v}`; render(); };
INFO['s6-levels'] = { title: 'Upper or lower level?', body: () => `<p><b>Upper level</b>: most seats and rooms, with the best views. The dining car and the Sightseer Lounge connect on this level.</p><p><b>Lower level</b>: fewer stairs to climb, closer to the restrooms and the train’s doors. Accessible seats and rooms are here.</p><p>Your whole party travels on the same level.</p><p class="info-draft">Sample content. Level details come from the back end.</p>${snote('NMA-1716: level content comes from the back end. Upper is preselected (configurable, approved 2026-12-04); a party with a disability gets the lower level automatically, and can change it.')}` };

// ---------- NMA-705: Pay with points on Accommodations (signed in only) ----------
function s6PointsRow(b) {
  if (!D().signedIn || !s5PtsOk(b)) return '';
  return `<div class="s5-drawer s6-pts">${pointsRow({ id: 's6-points', title: 'Pay with points', sub: b.code && b.pay !== 'points' ? 'Promo codes and coupons don’t apply to points.' : `${s6Bal().toLocaleString('en-US')} points available`, checked: b.pay === 'points', attrs: 'data-a="s6-points"' })}</div>`;
}
A['s6-points'] = t => {
  const b = D().booking, on = t.checked;
  b.pay = on ? 'points' : 'cash'; pendingFocus = '#s6-points';
  if (on && b.code) toast('Prices are in points. Your promo code isn’t used with points.', 'info'); else render();
};
// AC#2: fewer than 100 points can't continue with points. The back end decides; the app acts on its answer.
{ const add = A['cart-add'];
  A['cart-add'] = (t, ri) => {
    const sh = sheet(), top = sh && sh.stack[sh.stack.length - 1], b = D().booking;
    if (t.dataset.trip && top && top.s === 's5fare' && V().net !== 'offline' && b.pay === 'points' && s5PtsOk(b) && D().signedIn && s6Bal() < 100) { s6LowPoints(); return; }
    const leg = top && top.p && top.p.leg === 'ret' ? 'ret' : 'dep';
    add(t, ri);
    const sel = (D().s5sel || {})[leg]; if (t.dataset.trip && sel && sel.trip === t.dataset.trip) sel.lvl = t.dataset.lvl || null;
  }; }
function s6LowPoints() {
  const back = '.pane:last-child [data-a="cart-add"]';
  dialog({ title: 'Not enough points', body: `You have ${s6Bal().toLocaleString('en-US')} points. You need at least 100 points to book with points. Switch to cash to keep this booking, or buy more points.`, returnFocus: back,
    actions: [['Switch to cash', 'primary', () => { D().booking.pay = 'cash'; pendingFocus = back; render(); toast('Prices are in dollars.', 'info'); }],
      ['Buy points', 'secondary', () => dialog({ title: 'Leave this booking?', body: 'Points are bought in your Guest Rewards account, outside the app’s booking. This booking won’t be kept.', returnFocus: back,
        actions: [['Stay', 'primary', null], ['Leave and buy points', 'secondary', () => { D().s5sel = {}; D().cart = []; closeSheet(true); toast('Opening Buy points in your Guest Rewards account', 'info'); }]] })]] });
}

// ---------- NMA-691: a guest who turns on points is asked to sign in ----------
// By default nothing asks when points are turned on: prices show in points, and the prompt comes when a class is chosen.
// With the prototype control on "NMA-691 as written", Fare Finder and the results ask as soon as points are turned on.
function s6SignInForPoints(where, focus, fare) {
  const b = D().booking, from = where === 'ff' ? 'Fare Finder' : 'your results';
  dialog({ title: fare ? 'Sign in to book with points' : 'Sign in to use points', body: fare ? 'Sign in to your Guest Rewards account to book this trip with points. Your search and your choice stay as they are.' : `Sign in to your Guest Rewards account to see prices in points and book with them. Your search stays as it is${where === 'ff' ? '' : ', and you come back to ' + from}.`, returnFocus: focus,
    actions: [['Sign in', 'primary', () => {
      if (V().net === 'offline') { toast('You’re offline. Connect to sign in.', 'error'); return; }
      startVerify('sign-in'); nav().cover.s6pts = where; nav().cover.s6fare = fare || null;
    }], ['Not now', 'secondary', () => { b.pay = 'cash'; pendingFocus = focus; render(); }]] });
}
{ const done = endVerify;
  endVerify = function (ok) {
    const c = nav().cover, want = c && c.trigger === 'sign-in' && c.s6pts, fare = want && c.s6fare;
    done(ok);
    if (!want) return;
    const b = D().booking;
    // Signed in: points on and the balance from the back end. Abandoned: points stay off, prices in dollars.
    if (ok && s5PtsOk(b)) { b.pay = 'points'; pendingFocus = want === 'ff' ? '#ff-points' : '#s5-points'; render(); if (fare) A['s5-fare']({ dataset: fare }, fare.ri); }
    else { b.pay = 'cash'; render(); }
  }; }
{ const pts = A['s5-points'];
  A['s5-points'] = t => {
    if (s6FfPrompt() && t.checked && !D().signedIn) { t.checked = false; s6SignInForPoints('results', '#s5-points'); return; }
    pts(t);
  }; }
// A guest browsing in points is asked to sign in when they choose a class of service. Not now, or leaving sign-in, keeps them
// on the results with points off and prices in dollars.
{ const fare = A['s5-fare'];
  A['s5-fare'] = (t, ri) => {
    const b = D().booking;
    if (!s5rev() && V().net !== 'offline' && !D().signedIn && b.pay === 'points' && s5PtsOk(b)) { s6SignInForPoints('results', `[data-a="s5-fare"][data-trip="${t.dataset.trip}"][data-cls="${t.dataset.cls}"]`, { trip: t.dataset.trip, cls: t.dataset.cls, ri }); return; }
    return fare(t, ri);
  }; }
{ const pts = A['pay-points'];
  if (pts) A['pay-points'] = (t, ri) => {
    if (s6FfPrompt() && t.checked && !D().signedIn) { t.checked = false; s6SignInForPoints('ff', '#ff-points'); return; }
    return pts(t, ri);
  }; }

// ---------- NMA-1815: Back and close ----------
// Back (header) returns to this leg's results, where the header's pill revises the search. X closes the booking (design
// decision, 2026-12-28): the same as every other X in the booking, so it asks first only when the cart has an item.

// Sprint 4 modal pattern: Sprint 5 and 6 supporting information opens as a centered dialog (master ST.5), not a bottom sheet
// Sort and filter and Compare classes stay bottom sheets (with the Options menu).
for (const k of Object.keys(INFO)) if (/^s[56]-/.test(k) && !['s5-menu', 's5-sort', 's5-filters', 's5-sortby', 's5-classes', 's5-refund'].includes(k)) INFO[k].dlg = true;

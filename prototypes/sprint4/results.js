// =====================================================================
// Sprint 5 · Fare search results (replaces the Sprint 4 "handoff" placeholder; the route name stays 'handoff')
// Sprint 5 stories Ready for Design (Jira, 2026-11-19): NMA-748 one-way results, NMA-1094 trip card info,
//   NMA-1096 classes of service (regular and TripLink/corporate), NMA-759 unsuccessful searches, NMA-1098 pricing
//   explanation (not Pass Rider), NMA-1095 border crossing, NMA-755 trip tags (with New train), NMA-761 cash or
//   points, NMA-758 sort and filter, NMA-762 low inventory, NMA-760 service and station alerts, NMA-1093 route
//   details, NMA-1140 Pass Rider classes and policy.
// Moved to Sprint 6 (shown with a "Sprint 6" tag): NMA-1097 fare comparison table, NMA-1109 round-trip,
//   NMA-1092 available services, NMA-757 fare hold. NMA-705 points balance is built with Accommodations
//   (Sprint 6, accommodations.js), as are NMA-691 and the Accommodations stories.
// Still in grooming ("Proposed" tag): NMA-764 discounts and coupons. Cancelled: NMA-1105 (Sale is in NMA-755),
//   NMA-1138 (in NMA-1096), NMA-1141 (TripLink is in NMA-1096), NMA-1169 class comparison.
// NMA-759's "assistance not available" case moved to NMA-620 (Sprint 7), so it isn't a Sprint 5 outcome.
// Built from existing components only: Card, Badge, Alert, Button, Link, Accordion, Radio, Info sheet, Dialog.
// All trips, fares and content are mock data standing in for the back end (S3P) and AEM.
// =====================================================================
const S5_OUTCOMES = [['results', 'Trains found'], ['border', 'Trip crosses the U.S.–Canada border'], ['soldout', 'Every train sold out'], ['single', 'Only one train'], ['newsale', 'Only one train: new, with a Sale fare'],
  ['nodate', 'No trains on the departure date'], ['nodate-ret', 'No trains on the return date (round-trip)'], ['nodate-both', 'No trains on either date (round-trip)'], ['noroute', 'Route not served'], ['alerts', 'Trains found, with service and station alerts'], ['hold', 'Fare hold expired after 30 minutes (Sprint 6)']];
const s5 = () => (V().s5 = V().s5 || { outcome: 'results', sort: 'dep', filt: s5NoFilt() });
const s5NoFilt = () => ({ tod: [], route: [], cls: [], add: [] });
// Results concepts (Sprint 5 exploration, from design feedback): compare the experience of each class of service
// (seat type, amenities) on results, instead of leading with fare types.
// Moving forward with Concept Updates 1, 3 and 4 (decided 2026-11-20); Current and Concept Update 2 are retired.
const S5_CONCEPTS = [['c1', 'Concept Update 1: compare classes'], ['c3', 'Concept Update 3: rails by type of trip'], ['c4', 'Concept Update 4: departure board']];
// Search results designs from Figma (Sprint 5 file): three concepts to explore, plus the earlier prototype card.
// They restyle the list of trips only; every rule from the stories (badges, status, discounts, urgency, classes) is kept.
// Concept 1 is the search results design going forward (1 Dec 2026). Concept 2 and the earlier explorations are no
// longer offered in the prototype; their code stays only for the tests that cover their rules.
const S5_VIEWS = [['f1', 'Concept 1: filters in the header, cards that expand']];
const S5_VIEWS_OLD = ['f2', 'f3', 'legacy'];
const s5v = () => { const v = typeof TB !== 'undefined' && TB.s5v; return S5_VIEWS.some(c => c[0] === v) || S5_VIEWS_OLD.includes(v) ? v : 'f1'; };
const s5c = () => { const v = typeof TB !== 'undefined' && TB.s5c; return S5_CONCEPTS.some(c => c[0] === v) ? v : 'c1'; };
// Discount pricing concept (Sprint 5 exploration): for a single traveler, seat prices show the discounted price with
// the full price struck through. The discount is the applied promo code or coupon (not in points, NMA-761 AC#3) or,
// failing that, the traveler's discount type. More than one traveler keeps the current pattern. Percentages are
// sample values; the back end prices discounts. Rooms are already priced with discounts (NMA-1098), so they don't change.
const S5_DISC_MODES = [['v1', 'V1: Trip total drawer, price breakdown (default)'], ['v2', 'V2: Total savings drawer, savings only'], ['static', 'No drawer: strikethrough by the price']];
const s5dm = () => (typeof TB !== 'undefined' && TB.s5d) || 'v1'; // 'cart' (the first drawer) and earlier explorations (current, strike, rules, rooms, summary) stay in code for the tests that cover their rules
const S5_TDISC_PCT = { military: 10, rpa: 10, senior: 10, pwd: 10, companion: 10, childfare: 50 };
// NMA-764 (Ready for Design): the discounts that apply to this search, by name. Promo codes and coupons show their
// description, not a general term; traveler discounts show each type once; several can apply together (AC7).
// Codes don't apply to points (NMA-761 AC#3). TripLink shows the corporate fare. Each entry: [label, rule].
const S5_DISC_RULES = { military: 'For active-duty U.S. military personnel, their spouses and dependents. Bring a valid military ID.', rpa: 'For Rail Passenger Association members. Bring your membership card.', childfare: 'Children ages 2 to 12 save 50% with a paying adult.', senior: 'Travelers 65 and over save on most trains.', infant: 'One infant under 2 rides free on the lap of each adult.', infantchild: 'An infant in their own seat pays the child fare.', pwd: 'For travelers with a disability. Bring documentation of your disability.', companion: 'For one personal companion traveling with a traveler with a disability.' };
// Rates by class in the traveler-type discount modes (passenger type matrix)
const S5_RULE_TEXT = { childfare: 'Ages 2 to 12, traveling with an adult. 50% off Coach and Acela Business, 10% off Business and Acela First, and 5% off the price of one private room.', infantchild: 'An infant in their own seat pays the child fare: 50% off Coach and Acela Business, 10% off Business and Acela First, and 5% off the price of one private room.', senior: 'Ages 65 and over. 10% off Coach, Business and Acela First, and 5% off the price of one private room.', infant: 'Under 2, on the lap of an adult: free in Coach, Business and First. A room’s price doesn’t change.', military: 'For active-duty U.S. military personnel, their spouses and dependents. 10% off seats (sample rate). Not applied to private rooms. Bring a valid military ID.', rpa: 'For Rail Passenger Association members. 10% off seats (sample rate). Not applied to private rooms.', pwd: 'For travelers with a disability. 10% off seats (sample rate). Not applied to private rooms.', companion: 'For one companion of a traveler with a disability. 10% off seats (sample rate). Not applied to private rooms.' };
function s5DiscList(b, pts) {
  if (s5rev()) return []; // Sprint 5 review: discounts and codes on results are Sprint 6
  const it = intentOf(b);
  if (it === 'corporate') return [['Corporate fare', 'Your company’s negotiated fare is applied to every class on this trip. Other discounts and codes aren’t used.']];
  if (!['standard', 'personal'].includes(it)) return []; // Pass Rider: NMA-1140 shows retail fares; NMA-764 AC3 is an open conflict
  const out = [];
  if (b.code && b.codeState !== 'ineligible' && !pts) out.push(b.code.name ? [`${b.code.name}: ${b.code.benefit}`, `${b.code.kind || 'Code'} ${b.code.code}. Valid for travel that meets the offer’s terms. One code per booking.`] : [`Code ${b.code.code || b.codeText}`, 'Checked when you find trains. One code per booking.']);
  const byType = typeof s5Rules === 'function' && s5Rules(b) ? S5_RULE_TEXT : {};
  [...new Set(paxList(b).map(t => tdiscOf(b, t)).filter(k => k && k !== 'none'))].forEach(k => out.push([TDISC_LABEL[k], byType[k] || S5_DISC_RULES[k] || 'Applied to eligible travelers.']));
  return out;
}
INFO['s5-disc'] = { title: 'Your discounts', body: () => {
  const b = D().booking, list = s5DiscList(b, b.pay === 'points');
  if (V().net === 'offline') return offlineAlert('Connect to see the details of your discounts.') + '<p>Your discount details show here when you’re back online.</p>';
  return `${list.length ? `<dl class="cpn-dl">${list.map(([l, r]) => `<dt>${esc(l)}</dt><dd>${esc(r)}</dd>`).join('')}</dl>` : '<p>No discounts apply to this search.</p>'}<p class="ads-body-small">Discounts apply to eligible travelers, trains and classes. Canceled and sold-out trips don’t show a discount. Each discount is rounded up to a whole dollar.</p><p class="info-draft">Sample rules. Eligibility and descriptions come from the back end.</p>${snote('NMA-764 (Ready for Design): the trip card names each discount that applies, including more than one at a time, on every segment. Open conflict: NMA-1098 says seat prices are shown before discounts, and NMA-1140 says Pass Rider leisure shows retail fares while NMA-764 AC3 asks to show the Pass Rider discount as applied.')}`;
} };
const s5R2 = v => Math.round(v * 100) / 100;
// Each discount rounds up to a whole dollar, traveler by traveler, before it's taken off (Amtrak, December 2026).
// A code or coupon comes after the traveler discounts and rounds up on its own.
const s5Up = v => Math.ceil(v - 1e-6);
function s5Disc(b) {
  if (s5rev()) return null;
  if (s5dm() !== 'strike' || !['standard', 'personal'].includes(intentOf(b)) || travelerCount(b) !== 1) return null;
  const pts = b.pay === 'points';
  if (b.code && b.codeState !== 'ineligible' && !pts) {
    const ben = (b.code.benefit || ''), pc = ben.match(/(\d+)%/), off = ben.match(/\$(\d+)/);
    return { label: `Code ${b.code.code || b.codeText}`, net: p => Math.max(0, pc ? p - s5Up(p * +pc[1] / 100) : off ? p - +off[1] : p - s5Up(p * 0.1)) };
  }
  const t = paxList(b)[0], k = t && tdiscOf(b, t), pct = S5_TDISC_PCT[k];
  return pct ? { label: TDISC_LABEL[k], net: p => p - s5Up(p * pct / 100) } : null;
}
// Price after the concept's discount (seats only); unchanged in the current design
const s5Net = (b, p, cls) => { const d = s5Disc(b); return d && p != null && cls !== 'Rooms' ? d.net(p) : p; };
// Struck-through full price + discounted price, for display
const s5Strike = (b, p, cls) => { const n = s5Net(b, p, cls); return n !== p ? `<s class="s5-was s5-strike"><span class="ads-sr-only">Was </span>${s5Price(b, p)}</s> <span class="s5-netp"><span class="ads-sr-only">Now </span>${s5Price(b, n)}</span>` : s5Price(b, p); };
// Discount pricing by traveler type (prototype control “Strikethrough by traveler type”). Rates by class, from the
// passenger type matrix: lap infants ride free in a seat class; Child 2–12 (and an infant in their own seat, at the child
// fare) 50% Coach and Acela Business, 10% non-Acela Business and Acela First, 5% Private Rooms, 100% Coach on Amtrak
// Cascades; Youth 13–15 100% Coach on Cascades only; Senior 10% seats (50% Coach on the Downeaster), 5% Private Rooms;
// Adult and Young adult none. Military, RPA, PWD and Companion aren't in the matrix: the prototype's sample 10% on
// seats and nothing on rooms (to confirm). Rooms: each eligible traveler takes their rate off ONE room's price, not the
// party total (1 adult + 1 child in a $1,794 Bedroom: 5% rounds up to $90 off; 2 adults + 2 children in a $1,794 Family Room:
// 2 × $90 = $180 off). Lap infants don't change a room's price. Promo codes and coupons aren't part of this mode.
const s5Rules = b => !s5rev() && ['rules', 'rooms', 'summary'].includes(s5dm()) && ['standard', 'personal'].includes(intentOf(b)) && !!b.pax;
// The discount one traveler gets in a class: their traveler-type rate (Child, Senior, lap infant, Youth on Cascades) or
// the discount chosen for them (Military, RPA, PWD, Companion), whichever is higher. They don't add together.
function s5RuleOf(b, t, cls, tr) {
  const k = tdiscOf(b, t), nm = (tr && tr.name) || '', acela = /Acela/.test(nm), casc = /Cascades/.test(nm), down = /Downeaster/.test(nm), room = cls === 'Rooms';
  let type = { pct: 0, label: '' };
  if (k === 'infant') type = { pct: room ? 0 : 100, label: 'Infant on lap' };
  else if (t.type === 'child' || t.type === 'infant') type = { pct: room ? 5 : cls === 'Coach' ? (casc ? 100 : 50) : cls === 'Business' && acela ? 50 : 10, label: 'Child' };
  else if (t.type === 'senior') type = { pct: room ? 5 : cls === 'Coach' && down ? 50 : 10, label: 'Senior' };
  else if (t.type === 'youth' && casc && cls === 'Coach') type = { pct: 100, label: 'Youth' };
  const chosen = ['military', 'rpa', 'pwd', 'companion'].includes(k) ? { pct: room ? 0 : 10, label: TDISC_LABEL[k] } : { pct: 0, label: '' };
  return chosen.pct > type.pct ? chosen : type;
}
// Price breakdown variant (prototype control “Full price, price breakdown at fare selection”): the same discounts, but
// nothing is struck through. Results and fare options show full prices; Choose a fare adds a price breakdown per
// traveler type, and the price footer is the breakdown’s total.
const s5Strikes = b => s5Rules(b) && s5dm() !== 'summary';
const s5RulePct = (b, t, cls, tr) => s5RuleOf(b, t, cls, tr).pct;
// The lines behind a discounted price, for the breakdown on Choose a fare: [label, amount]
function s5RuleLines(b, tr, cls, unit, rooms, rtype) {
  const pax = paxList(b), paxName = t => PAX.find(x => x[0] === t.type)[1], out = [];
  if (cls === 'Rooms') {
    out.push([s5RoomName(rtype, rooms), unit * rooms]);
    const g = {}; pax.forEach(t => { const r = s5RuleOf(b, t, cls, tr); if (r.pct) { const key = `${r.label}|${r.pct}`; g[key] = (g[key] || 0) + 1; } });
    Object.entries(g).forEach(([key, c]) => { const [l, pc] = key.split('|'); out.push([`${l} discount: ${c > 1 ? `${c} × ` : ''}${pc}% of ${rooms > 1 ? 'one room' : 'the room'}`, -c * s5Up(unit * pc / 100)]); });
    const cd = s5RuleTotal(b, tr, cls, unit, rooms).code; if (cd && cd.amt) out.push([cd.label, -cd.amt]);
    return out;
  }
  const g = {}; pax.forEach(t => { const r = s5RuleOf(b, t, cls, tr), key = `${paxName(t)}|${r.pct ? r.label : ''}|${r.pct}`; g[key] = (g[key] || 0) + 1; });
  Object.entries(g).forEach(([key, c]) => { const [nm, l, pc] = key.split('|'); out.push([`${c} ${(c > 1 ? PAX_PLURAL[PAX.find(x => x[1] === nm)[0]] : nm).toLowerCase()}${+pc ? ` · ${l === nm ? '' : `${l}, `}${+pc === 100 ? 'free' : `${pc}% off`}` : ''}`, s5R2(c * (unit - s5Up(unit * pc / 100))), +pc ? s5R2(c * unit) : null]); });
  const cd = s5RuleTotal(b, tr, cls, unit, rooms).code; if (cd && cd.amt) out.push([cd.label, -cd.amt]);
  return out;
}
// Full-price variant (prototype control “Full price on cards, savings in the price drawer”): search results and Choose a fare show
// full prices with no strikethrough; an indicator says savings are applied in the cart wherever a traveler discount or
// a code applies to that class. No discounted amounts are shown before the cart.
const s5DrawerV = () => ['v1', 'v2'].includes(s5dm()) ? s5dm() : '';
const s5CartMode = b => ['cart', 'static', 'v1', 'v2'].includes(s5dm()) && ['standard', 'personal'].includes(intentOf(b)) && !!b.pax;
const s5Saves = (b, tr, cls) => s5CartMode(b) && ((x => !!x && !x.na)(s5CodeFor(b, tr, cls, 1, [1, 1])) || paxList(b).some(t => s5RulePct(b, t, cls, tr) > 0));
// “Discounts applied later.” shows on search results only, and only when a traveler discount or a code lowers a price on this list
const s5LaterNote = (b, trips, pts) => !s5rev() && (s5CartMode(b) ? trips.some(t => Object.keys(t.cls).some(k => t.cls[k] != null && s5Saves(b, t, k))) : intentOf(b) !== 'corporate' && s5DiscList(b, pts).length > 0);

// A coupon or promo code, taken after the traveler discounts (it stacks on top of them): a percentage of the
// discounted price, dollars off the trip, or the lowest-priced paying traveler free. A code limited to a class or train
// gives nothing elsewhere; a code the mock back end has no rule for is “applied in your cart”. Never in points.
function s5CodeFor(b, tr, cls, net, paxNets) {
  const c = b.code; if (!c || s5rev() || b.codeState === 'ineligible' || b.pay === 'points') return null;
  const nm = c.name || `Code ${c.code || b.codeText}`;
  if (c.pct == null && c.off == null && !c.companion) return { amt: 0, note: `${nm} is applied in your cart. It isn’t included here.` };
  const badCls = c.cls && !c.cls.includes(cls), badTrain = c.train && !new RegExp(c.train).test((tr && tr.name) || '');
  if (badCls || badTrain) return { amt: 0, na: true, note: `${nm} (${c.benefit}) doesn’t apply to this ${badCls ? 'class' : 'train'}.` };
  const paying = (paxNets || []).filter(v => v > 0).sort((x, y) => x - y);
  if (c.companion && paying.length < 2) return { amt: 0, na: true, note: `${nm} needs two paying travelers.` };
  const amt = c.pct ? Math.min(net, s5Up(net * c.pct / 100)) : c.off ? Math.min(c.off, net) : paying[0];
  return { amt: s5R2(amt), label: `${nm}: ${c.benefit}` };
}
const s5CodeNote = (b, tr, cls, unit, rooms) => { const c = b.code; if (!c || s5rev() || b.codeState === 'ineligible' || b.pay === 'points') return ''; const note = unit == null ? `${c.name || `Code ${c.code || b.codeText}`} is applied in your cart. It isn’t included here.` : (s5RuleTotal(b, tr, cls, unit, rooms).code || {}).note; return note ? `<p class="s5-brk__note">${esc(note)}</p>` : ''; };
// One fare for the whole party: unit is one seat's or one room's price. Full and discounted totals; the code comes last.
function s5RuleTotal(b, tr, cls, unit, rooms) {
  const pax = paxList(b), room = cls === 'Rooms', full = room ? unit * rooms : unit * pax.length;
  const offs = pax.map(t => s5Up(unit * s5RulePct(b, t, cls, tr) / 100)), pre = Math.max(0, full - offs.reduce((a, x) => a + x, 0));
  const code = s5CodeFor(b, tr, cls, pre, room ? [] : offs.map(x => unit - x));
  return { full: s5R2(full), net: s5R2(Math.max(0, pre - (code ? code.amt : 0))), code };
}
const s5StrikeV = (b, full, net) => net < full ? `<s class="s5-was s5-strike"><span class="ads-sr-only">Was </span>${s5Price(b, full)}</s> <span class="s5-netp"><span class="ads-sr-only">Now </span>${s5Price(b, net)}</span>` : s5Price(b, full);
// Class tab on Choose a fare: struck through in the traveler-type mode where one price stands for the party's discount
// (a seat for one traveler, a room when the party needs one room); otherwise the full price, as before
function s5TabPrice(b, tr, k, p) {
  if (!s5Strikes(b) || (k !== 'Rooms' && s5dm() !== 'rules')) return s5Price(b, k === 'Rooms' ? p : s5Net(b, p, k));
  if (k === 'Rooms' ? s5RoomsFor(b, 'roomette') !== 1 : travelerCount(b) !== 1) return s5Price(b, p);
  const x = s5RuleTotal(b, tr, k, p, 1); return x.net < x.full ? `<s class="s5-was s5-ctab__was"><span class="ads-sr-only">Was </span>${s5Price(b, x.full)}</s><span class="s5-netp"><span class="ads-sr-only">Now </span>${s5Price(b, x.net)}</span>` : s5Price(b, x.full);
}
// Cheapest open room type for the party, after traveler discounts
function s5RoomBest(b, t) {
  const open = s5RoomTypesOf(t).filter(x => !x.sold).map(x => s5RuleTotal(b, t, 'Rooms', s5RoomUnit(t, x.k), s5RoomsFor(b, x.k)));
  return open.length ? open.reduce((a, x) => x.net < a.net ? x : a) : null;
}
// A class price on the results card. Traveler-type mode: only rooms show the party total struck through; seats are
// never struck through on results (per traveler, before discounts). Fare selection strikes through seats and rooms.
function s5CardShow(b, t, r, k) {
  const v = s5CardPrice(b, t, r, k);
  if (s5Strikes(b) && v != null && t.segs > 1 && r) { const c = s5BestBundle(t, r, k, b); return c && c.rooms ? s5StrikeV(b, c.total, c.net) : s5Price(b, v); }
  if (!s5Strikes(b) || v == null) return s5Strike(b, v, k);
  if (k === 'Rooms') { const x = s5RoomBest(b, t); return x ? s5StrikeV(b, x.full, x.net) : s5Price(b, v); }
  return s5Price(b, v);
}
// Product-level features by class (sample content; it would come from the content source)
const S5_EXP = {
  Coach: { seat: 'Reclining seat, no middle seat', short: 'Reclining seat', legroom: 'Generous legroom', food: 'Café car, for purchase', lounge: 'Not included', bags: '2 carry-on and 2 checked bags', board: 'Standard boarding', points: '2 points per $1', icons: ['seat', 'wifi', 'cafe'] },
  Business: { seat: 'Wider leather seat, reserved', short: 'Leather seat', legroom: 'Extra legroom', food: 'Free non-alcoholic drinks', lounge: 'Not included', bags: '2 carry-on and 2 checked bags', board: 'Standard boarding', points: '3 points per $1', icons: ['seat', 'wifi', 'cafe'] },
  First: { seat: 'Wide leather seat, 1-2 layout', short: 'Wide seat, 1-2 layout', legroom: 'Most legroom', food: 'At-seat meal service', lounge: 'Club lounge before you board', bags: '2 carry-on and 2 checked bags', board: 'Priority boarding', points: '3 points per $1', icons: ['seat', 'cafe', 'lounge'] },
  Rooms: { seat: 'Private Room; seats become beds', short: 'Private Room, beds', legroom: 'Private space', food: 'Meals in the dining car included', lounge: 'Lounge access and an attendant', bags: '2 carry-on and 2 checked bags', board: 'Priority boarding at select stations', points: '3 points per $1', icons: ['bedroom', 'lounge', 'cafe'] }
};
// Only features that differ by class are compared; Wi-Fi and bags are the same in every class, so they're a footnote.
const S5_EXP_ROWS = [['seat', 'seat', 'Seat'], ['legroom', 'person', 'Legroom'], ['food', 'cafe', 'Food and drink'], ['lounge', 'lounge', 'Lounge'], ['board', 'gate', 'Boarding'], ['points', 'star', 'Guest Rewards']];
// NMA-756 (approved 2026-12-03, Sprint 6): class of service comparison, reachable from results for every traveler type,
// in dollars or points, and offline. Content is static and comes from the content source; classes on these trains are marked.
// Layout: Figma "Compare classes" drawer (1322:304876): one tab per class, a photo, a short description, a bordered list of
// what the class offers, and the refund policy link. Private Room adds a room type select above the photo.
const S5_CMP_IMG = { Coach: '__IMG_CLS_COACH__', roomette: '__IMG_CLS_ROOMETTE__' };
const S5_CMP_COPY = {
  Coach: 'Coach class offers wide, reclining seats with no middle seat and plenty of legroom, along with at-seat lighting, tray tables, and power outlets. Available on all Amtrak trains, it also includes onboard restrooms, with some routes featuring fixed forward and backward seating.',
  Business: 'Business class offers a wider, reserved leather seat with extra legroom and free non-alcoholic drinks. It earns more Guest Rewards points than Coach and is available on most corridor trains.',
  First: 'First class on Acela offers the widest seats in a 1-2 layout, at-seat meal service, priority boarding and access to the Club lounge before you board.',
  roomette: 'Roomettes offer a private First Class experience with two seats by day that convert into upper and lower beds at night.',
  bedroom: 'Bedrooms offer twice the space of a Roomette, with a sofa and chair by day, upper and lower beds at night, and a private sink, restroom and shower in the room.',
  family: 'Family Rooms span the width of the car, with windows on both sides and beds for two adults and two children.',
  accessible: 'Accessible Bedrooms are on the lower level, with room to turn a wheelchair and a private restroom and shower designed for wheelchair access.'
};
const S5_CMP_ROOM_ALL = [['lounge', 'Lounge access available at select stations'], ['bedroom', 'Upgraded bedding, pillows, towels & linens'], ['cafe', 'Complimentary meals'], ['attendant', 'First Class attendant on board']]; // the four in the Sprint 5 gallery (CC.4)
const S5_CMP_CAPT = { Coach: 'Coach seats on Northeast Regional trains.', Business: 'Business seats on Northeast Regional trains.', First: 'First class seats on Acela trains.', roomette: 'Roomette on California Zephyr trains.' };
const S5_CMP_TABS = [['Coach', 'Coach'], ['Business', 'Business'], ['First', 'First'], ['Rooms', 'Private Room']];
A['s5-cmp-tab'] = t => { s5().cmpTab = t.dataset.v; pendingFocus = `#s5cmp-${t.dataset.v}`; render(); };
A['s5-cmp-step'] = t => { s5().cmpAt = [t.dataset.k, +t.dataset.i]; pendingFocus = `[data-a="s5-cmp-step"]:not([disabled])`; render(); };
A['s5-cmp-room'] = t => { s5().cmpRoom = t.value; pendingFocus = '#s5cmp-room'; render(); };
A['s5-cmp-rtab'] = t => { s5().cmpRoom = t.dataset.v; pendingFocus = `#s5rmt-${t.dataset.v}`; render(); };
const s5Cmp = byRoom => {
  const sh = sheet(), top = sh && sh.stack[sh.stack.length - 1], leg = top && top.p && top.p.leg === 'ret' ? 'ret' : 'dep';
  const here = new Set(S5_CLASS_ORDER.filter(k => s5Trips(D().booking, leg).list.some(t => k in t.cls)));
  const st = s5(), tab = byRoom ? 'Rooms' : S5_CMP_TABS.some(([k]) => k === st.cmpTab) ? st.cmpTab : (S5_CMP_TABS.find(([k]) => here.has(k)) || S5_CMP_TABS[0])[0];
  const rk = S5_ROOM_TYPES[st.cmpRoom] ? st.cmpRoom : 'roomette', room = S5_ROOM_TYPES[rk], e = S5_EXP[tab];
  const li = ([i, l]) => `<li class="s5-cx__li">${ic(i)}<span>${l}</span></li>`;
  // Sprint 5 gallery CC.1 to CC.4 (853:66081, 895:43224, 895:44137, 853:66126): a photo carousel with its caption and a
  // 1/3 stepper, the description, then the bordered list. Private Room: the carousel first, then one card with the room
  // type select, its description, what the room has, and what every private room includes.
  const mk = tab === 'Rooms' ? rk : tab, N = 3, slide = st.cmpAt && st.cmpAt[0] === mk ? Math.min(N - 1, Math.max(0, st.cmpAt[1])) : 0;
  const alt = `${tab === 'Rooms' ? room.name : s5ClsName(tab) + ' class'} interior`;
  const frame = i => i === 0 && S5_CMP_IMG[mk] ? `<div class="s5-cx__media"><img src="${S5_CMP_IMG[mk]}" alt="${alt}"></div>` : `<div class="s5-cx__media s5-cx__media--ph"${i === slide ? '' : ' aria-hidden="true"'}>${ic('seat')}<span>Photo from the content source</span></div>`;
  const step = (d, label, icon) => `<button class="s5-cx__step" type="button" data-a="s5-cmp-step" data-k="${mk}" data-i="${slide + d}" aria-label="${label}"${slide + d < 0 || slide + d >= N ? ' disabled' : ''}>${ic(icon)}</button>`;
  const media = `<div class="s5-cx__car"><div class="s5-cx__strip" style="transform:translateX(calc(${-slide} * (100% + 12px)))">${[0, 1, 2].map(frame).join('')}</div><div class="s5-cx__ctl"><p class="s5-cx__capt">${S5_CMP_CAPT[mk] || `${room.name} on long-distance trains.`}</p><div class="s5-cx__pager" role="group" aria-label="Photos">${step(-1, 'Previous photo', 'chevron-left')}<span class="s5-cx__n" aria-live="polite"><span class="ads-sr-only">Photo </span>${slide + 1}/${N}</span>${step(1, 'Next photo', 'chevron-right')}</div></div></div>`;
  const tabs = byRoom ? `<div class="ads-tabs s5-cx__tabs s5-cx__tabs--rooms" role="tablist" aria-label="Room type">${['roomette', 'bedroom', 'accessible', 'family'].map(k => `<button class="ads-tab" type="button" role="tab" id="s5rmt-${k}" aria-selected="${rk === k}" aria-controls="s5cmp-panel" tabindex="${rk === k ? 0 : -1}" data-a="s5-cmp-rtab" data-v="${k}">${S5_ROOM_TYPES[k].name}</button>`).join('')}</div>` : `<div class="ads-tabs ads-tabs--fill s5-cx__tabs" role="tablist" aria-label="Class of service">${S5_CMP_TABS.map(([k, l]) => `<button class="ads-tab" type="button" role="tab" id="s5cmp-${k}" aria-selected="${tab === k}" aria-controls="s5cmp-panel" tabindex="${tab === k ? 0 : -1}" data-a="s5-cmp-tab" data-v="${k}">${l}</button>`).join('')}</div>`;
  const clsRows = tab === 'Coach' ? [['seat', 'No middle seat and plenty of legroom'], ['shower', 'Shared restroom & shower facilities'], ['agr-rewards', '2 points per dollar']] : tab === 'Rooms' ? [] : [['seat', `${e.seat}; ${e.legroom.toLowerCase()}`], ['cafe', e.food], ...(e.lounge === 'Not included' ? [] : [['lounge', e.lounge]]), ['gate', e.board], ['agr-rewards', e.points.replace('per $1', 'per dollar')]];
  const rinfo = `<ul class="s5-cx__list">${li(['people', room.cap])}${room.feats.map(li).join('')}</ul><div class="s5-cx__grp"><p class="s5-cx__cap">All Private Room amenities</p><ul class="s5-cx__list">${S5_CMP_ROOM_ALL.map(li).join('')}</ul></div>`;
  const body = byRoom ? `${media}<p class="s5-cx__copy">${S5_CMP_COPY[rk]}</p><div class="s5-cx__card s5-cx__card--cls"><div class="s5-cx__rinfo">${rinfo}</div></div>` : tab === 'Rooms'
    ? `${media}<div class="s5-cx__card s5-cx__card--room"><div class="s5-cx__sel"><label class="s5-cx__lab" for="s5cmp-room">Room type</label><span class="s5-cx__field"><select id="s5cmp-room" data-ch="s5-cmp-room">${Object.entries(S5_ROOM_TYPES).map(([k, x]) => `<option value="${k}"${k === rk ? ' selected' : ''}>${x.name}</option>`).join('')}</select>${ic('chevron-down')}</span></div><p class="s5-cx__copy">${S5_CMP_COPY[rk]}</p><div class="s5-cx__rinfo">${rinfo}</div></div>`
    : `${media}<p class="s5-cx__copy">${S5_CMP_COPY[tab]}</p><div class="s5-cx__card s5-cx__card--cls"><ul class="s5-cx__list">${clsRows.map(li).join('')}</ul><dl class="s5-cx__data"><dt>What’s included</dt><dd>${tab === 'Coach' ? 'At-seat lighting, tray table and outlet' : 'Free Wi-Fi, 2 carry-on and 2 checked bags'}</dd></dl></div>`;
  return `<div class="s5-cx">${tabs}<div class="s5-cx__panel" id="s5cmp-panel" role="tabpanel" aria-labelledby="${byRoom ? `s5rmt-${rk}` : `s5cmp-${tab}`}">${body}<button class="ads-link linkbtn s5-cx__link" type="button" data-a="info-push" data-topic="s5-refund">Refund policy</button></div></div>${snote('NMA-756 Service class comparison (approved 2026-12-03, Sprint 6) replaces the cancelled NMA-1169. Reached from results in every concept (Compare classes), for every traveler type, in dollars or points; works offline. Layout follows the Figma drawer (1322:304876): a tab per class instead of the earlier table. Content is static: every class Amtrak offers has a tab, and a class that isn’t on these trains says so. Photos exist for Coach and Roomette only; the others show a placeholder until the content source supplies them. Open: where Bundles fit (the story says they combine classes and aren’t a class).')}`; };
INFO['s5-classes'] = { title: 'Compare classes', body: () => s5Cmp(false) };
INFO['s5-rooms'] = { title: 'Compare room types', body: () => s5Cmp(true) };
document.addEventListener('change', e => { if (e.target && e.target.id === 's5cmp-room') A['s5-cmp-room'](e.target); });
INFO['s5-refund'] = { title: 'Refund policy', body: () => `<div class="s5-cx s5-cx--text"><p class="s5-cx__copy">Refunds depend on the fare type you choose, not on the class of service. Fare types and their change and refund rules are compared when you choose a fare.</p><p class="info-draft">Sample content. The policy text comes from the content source.</p></div>` };
const s5tag = id => `<span class="ads-lock s5-tag" title="Proposed design, story not yet approved">Proposed · ${id}</span>`;
const s5s6 = id => `<span class="ads-lock s5-tag s5-tag--s6" title="Planned for Sprint 6">Sprint 6 · ${id}</span>`;
const s5hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const s5time = m => { const d = ((m % 1440) + 1440) % 1440, h = Math.floor(d / 60), mm = d % 60; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const s5dur = m => m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
const S5_NOW = 9 * 60 + 41; // the device clock (9:41 AM): trains that already left today aren't returned
const S5_CLASS_ORDER = ['Coach', 'Business', 'First', 'Rooms']; // NMA-1096 BR#1.5
const S5_SVC = { train: ['train', 'Train'], trains: ['trip-multiple-train', 'Multiple trains'], mixed: ['trip-multiple-mixed', 'Train and bus'], bus: ['bus', 'Bus'] };

const S5_NEW_TRAIN_ON = true; // NMA-755 AC8: showing the New train badge is configurable
const S5_RT_BUFFER = 45; // NMA-1109 BR#3.2: minutes between a same-day departure's arrival and the earliest return (AEM)
const S5_UNRESERVED = ['SAC', 'EMY', 'OKJ']; // Capitol Corridor stations in the mock: unreserved Coach
// Mock back end: the same search always returns the same trips. Times, durations and fares come "from the back end".
// Sprint 5 review (prototype control): Sprint 6 designs are held back so a review sees Sprint 5 scope only
const s5rev = () => !!TB.s5rev;
// Sprint 5 review follows the Sprint 5 page of the approval file (RQjEESMngqw2Uxodb979dD, node 814:88680): what its
// screen gallery shows is on; what it hides is off. On since 23 December 2026: Trip details, Compare classes, alerts
// on results, and the no-match filter state. Off as prototype controls: Pass Rider and TripLink travelers
// (NMA-1140, NMA-1096, NMA-761 AC4), border crossing (NMA-1095), every train sold out (NMA-748 AC5), service and
// station alerts (NMA-760) and the fare hold. The Sprint 6 and moved-design controls are hidden with them.
const S5REV_SC_OUT = k => k === 'triplink' || k.startsWith('passrider');
const S5REV_OUTCOME_OUT = ['border', 'hold'];
const S5REV_CTL_OUT = ['tbS5c', 'tbS5d', 'tbSvEx', 'tbS6bal', 'tbS6lvl', 'tbS6bun', 'tbS6ff', 'tbS7pb', 'tbS7sc', 'tbS7chg', 'tbS7idle'];
// Review settings only: limits the menus in the prototype controls; no business rule changes
function s5RevMenus() {
  const on = s5rev(), opt = (id, out) => { const s = $('#' + id); if (s) [...s.options].forEach(o => { o.hidden = o.disabled = on && out(o.value); }); };
  opt('tbScenario', S5REV_SC_OUT); opt('tbS5', k => S5REV_OUTCOME_OUT.includes(k));
  S5REV_CTL_OUT.forEach(id => { const g = $('#' + id) && $('#' + id).closest('.ctl__group'); if (g) g.hidden = on; });
}
// Turning it on returns to the results if Accommodations is open, and moves any version that is on a Sprint 6
// scenario or search outcome to the default member and "Trains found"
function s5RevApply() {
  s5RevMenus(); if (!s5rev()) return;
  let moved = false;
  Object.keys(VS).forEach(n => { const v = VS[n]; if (!v) return;
    if (S5REV_SC_OUT(v.sc)) { VS[n] = Object.assign(makeVS('new'), { net: v.net, entry: v.entry, token: v.token }); if (+n === +TB.v) moved = true; }
    else if (v.s5 && S5REV_OUTCOME_OUT.includes(v.s5.outcome)) v.s5.outcome = 'results'; });
  if (moved) { goLoc('tab:book'); return; }
  const sh = sheet(); if (!sh) return; const i = sh.stack.findIndex(x => ['s5fare', 's5combo', 's5sum', 's7trav', 's7addons', 's7seats', 's7map'].includes(x.s)); if (i > 0) sh.stack.length = i;
}
function s5Trips(b, leg) {
  const from = leg === 'ret' ? b.to : b.from, to = leg === 'ret' ? b.from : b.to, date = leg === 'ret' ? b.ret : b.dep;
  const h = s5hash([from, to].sort().join('')), base = 150 + h % 180, fare = 29 + h % 60, out = s5().outcome, via = ST[['PHL', 'NYP', 'WAS', 'CHI', 'ALB'].find(c => c !== from && c !== to && ST[c])];
  // sale (NMA-755) and left (NMA-762) come from the back end per class of service, never from train capacity
  const T = (o) => Object.assign({ svc: 'train', segs: 1, status: 'ok', delay: 0, sale: [], left: {}, add: [], isNew: false }, o);
  let list = [
    T({ id: 't1', num: '171', name: 'Northeast Regional', dep: 6 * 60 + 10, dur: base, cls: { Coach: fare, Business: fare + 38 }, left: { Coach: 2, Business: 4 }, add: ['Bike', 'Pet'] }),
    T({ id: 't2', num: '2151', name: 'Acela', dep: 7 * 60, dur: Math.round(base * 0.82), cls: { Business: fare + 86, First: fare + 210 } }),
    T({ id: 't3', num: '93', name: 'Northeast Regional', dep: 9 * 60 + 25, dur: base + 12, status: 'delayed', delay: 25, cls: { Coach: fare + 8, Business: fare + 46 }, sale: ['Business'], add: ['Pet'] }),
    T({ id: 't4', num: '125', name: 'Northeast Regional', dep: 10 * 60 + 35, dur: base + 6, cls: { Coach: fare + 8, Business: null }, sale: ['Coach'], add: ['Bike', 'Pet'] }),
    T({ id: 't5', num: '79', name: 'Carolinian', dep: 11 * 60 + 15, dur: base + 20, status: 'canceled', cls: { Coach: fare + 4, Business: fare + 40 } }),
    T({ id: 't6', num: '2165', name: 'Acela', dep: 13 * 60, dur: Math.round(base * 0.82), cls: { Business: null, First: null }, isNew: true }),
    T({ id: 't7', num: '19', name: 'Crescent', dep: 14 * 60 + 15, dur: base + 28, cls: { Coach: fare - 6, Business: fare + 34, Rooms: fare + 312 }, roomSold: ['family'], roomSale: ['roomette'], left: { Rooms: 1 }, roomLeft: { roomette: 1 }, add: ['Bike', 'Pet', 'Golf'] }),
    T({ id: 't8', num: '67', name: 'Northeast Regional', dep: 21 * 60 + 40, dur: base + 190, cls: { Coach: fare - 10, Business: fare + 30, Rooms: fare + 181 }, sale: ['Coach'], roomSale: ['roomette'], roomLeft: { roomette: 2 }, access: true, add: ['Pet'] }),
    T({ id: 't9', svc: 'trains', segs: 2, num: '141 + 195', name: 'Northeast Regional, 2 trains', dep: 9 * 60 + 50, dur: base + 95, layover: 45, via, segNames: ['Northeast Regional', 'Northeast Regional'], cls: { Coach: fare + 14, Business: fare + 61 }, sale: ['Coach'], add: ['Bike'] }),
    T({ id: 't10', svc: 'mixed', segs: 2, num: '8012 + 181', name: 'Thruway Bus and Northeast Regional', dep: 12 * 60 + 20, dur: base + 140, layover: 70, via, self: true, walk: 20, segNames: ['Thruway Bus', 'Northeast Regional'], segSvc: ['bus', 'train'], cls: { Coach: fare + 2 } }),
    T({ id: 't11', svc: 'trains', segs: 3, num: '449 + 29 + 50', name: 'Lake Shore Limited and Capitol Limited, 3 trains', dep: 15 * 60 + 40, dur: base + 1210, layover: 185, via, segNames: ['Lake Shore Limited', 'Capitol Limited', 'Cardinal'], cls: { Coach: fare + 72, Rooms: s6BunState() === 'rooms' ? null : fare + 540 }, roomSale: ['roomette'], add: ['Bike', 'Pet'], levels: 'Capitol Limited 29' })
  ];
  const xb = s5Border(from, to); if (xb) list = s5BorderTrips(from, to, h, fare);
  // Unreserved Coach (Capitol Corridor): Coach only, no private rooms; Sale and Flex fares only
  if (S5_UNRESERVED.includes(from) && S5_UNRESERVED.includes(to)) list = [
    T({ id: 't1', num: '524', name: 'Capitol Corridor', dep: 6 * 60 + 50, dur: 170, unreserved: true, cls: { Coach: 36 } }),
    T({ id: 't2', num: '528', name: 'Capitol Corridor', dep: 9 * 60 + 53, dur: 171, unreserved: true, cls: { Coach: 31 }, sale: ['Coach'] }),
    T({ id: 't3', num: '530', name: 'Capitol Corridor', dep: 11 * 60 + 8, dur: 157, unreserved: true, cls: { Coach: 36 } })
  ];
  // California Zephyr: one direct Superliner train each way between Chicago and Denver (seat level, Figma 1238:56979). tz: Denver is an hour behind Chicago
  if ([from, to].sort().join() === 'CHI,DEN') { const west = from === 'CHI', n = west ? '5' : '6'; list = [T({ id: 't1', num: n, name: 'California Zephyr', dep: west ? 14 * 60 : 19 * 60 + 10, dur: 18 * 60 + 15, tz: west ? -60 : 60, cls: { Coach: 79, Rooms: 463 }, sale: ['Coach'], add: ['Bike', 'Pet'], levels: `California Zephyr ${n}` })]; }
  if (date === TODAY_S) list = list.filter(t => t.status === 'canceled' ? t.dep > S5_NOW : t.dep + t.delay > S5_NOW); // NMA-748 AC#4: delayed trains stay until they actually leave; canceled stay by schedule
  if (out === 'soldout') list.forEach(t => Object.keys(t.cls).forEach(k => t.cls[k] = null));
  // NMA-755 AC2: badges are worked out for each leg on its own, so the return's Sale fares are not the departure's
  if (leg === 'ret') list.forEach(t => { if (t.num === '2151') t.sale = ['Business']; if (t.num === '93' && t.id === 't3') t.sale = []; });
  // One train, a new one. 'newsale' also has a Sale fare, so the card carries both badges (NMA-755 AC4)
  if (out === 'single' || out === 'newsale') list = list.filter(t => t.id === 't4').map(t => Object.assign(t, { cls: { Coach: fare + 8, Business: fare + 52 }, sale: out === 'newsale' ? ['Coach'] : [], isNew: true }));
  if (!S5_NEW_TRAIN_ON) list.forEach(t => { t.isNew = false; });
  // NMA-1140 AC#1: classes a Pass Rider can't book aren't returned (no Acela First on business travel)
  if (intentOf(b) === 'pr' && b.prType === 'business') list.forEach(t => { if (/Acela/.test(t.name)) delete t.cls.First; });
  // NMA-1140 AC#4: within 1 hour of departure a leisure Pass Rider sees the discounted fare the back end returns, not retail
  if (intentOf(b) === 'pr' && b.prType !== 'business' && date === TODAY_S) list.forEach(t => { if (t.status !== 'canceled' && t.dep + t.delay - S5_NOW <= 60) { t.prLate = true; Object.keys(t.cls).forEach(k => { if (t.cls[k] != null) t.cls[k] = k in S5_PR_LATE ? S5_PR_LATE[k] : Math.round(t.cls[k] * 0.8); }); } });
  // NMA-748 AC#2: the search carries the assistance request, so inventory reflects wheelchair spaces (mock: one class on one train has none left)
  const wc = b.assistOn && !b.s5NoAssist && travelerList(b).some(t => { const a = assistRec(b, t.key); return a && a.m && a.m.wc === true; });
  if (wc) { const t = list.find(x => x.id === 't8'); if (t && t.cls.Business != null) { t.cls.Business = null; t.noWc = 'Business'; } }
  list.forEach(t => { t.routes = [...new Set(t.segNames || [t.name])]; });
  // NMA-1715 AC#8: the back end returns an Accessible Bedroom for a party with a disability, or to anyone within 24 hours of departure
  const pwd = s6Pwd(b), soon = t => date === TODAY_S || (date === addDays(TODAY_S, 1) && t.dep <= S5_NOW);
  list.forEach(t => { if (t.cls.Rooms != null && t.status !== 'canceled' && (pwd || soon(t))) t.access = true; });
  list.forEach(t => { t.arr = t.dep + t.dur + (t.tz || 0); t.days = Math.floor((t.arr + t.delay) / 1440); t.first = (k => k ? t.cls[k] : Infinity)(S5_CLASS_ORDER.find(k => t.cls[k] != null)); t.low = Math.min(...Object.values(t.cls).filter(x => x != null).concat(Infinity)); t.border = out === 'border' || xb; });
  // NMA-1109 AC#3: same-day round trip. The back end returns every return trip; the app keeps only those that leave
  // at least the buffer (45 min, configurable in AEM) after the chosen departure arrives. No new call to the back end.
  let sameDay = null;
  if (leg === 'ret' && b.trip === 'rt' && b.ret === b.dep) {
    const s = (D().s5sel || {}).dep, o = s && s5Trips(b, 'dep').list.find(x => x.id === s.trip);
    if (o) { const arr = o.arr + o.delay, ready = arr + S5_RT_BUFFER; sameDay = { arr, ready, total: list.length, out: o }; list = list.filter(t => t.dep >= ready); }
  }
  // Sprint 5 review keeps canceled and sold-out trips: the Sprint 5 page shows them since 23 December (SR.28, SR.30, SR.31)
  return { from, to, date, list, border: out === 'border' || xb, sameDay };
}
// Cross-border trips (Sprint 5): real Amtrak corridors into Canada. Montreal: Adirondack from New York via Albany.
// Toronto: Maple Leaf from New York via Albany and Niagara Falls. Vancouver: Cascades from Seattle and Portland, plus Thruway buses.
const s5Border = (a, b) => ST[a] && ST[b] && ST[a].country !== ST[b].country;
function s5BorderTrips(from, to, h, fare) {
  const T = o => Object.assign({ svc: 'train', segs: 1, status: 'ok', delay: 0, sale: [], left: {}, add: [], isNew: false }, o), ca = ST[from].country === 'CA' ? from : to, us = ca === from ? to : from, out = ca === to;
  const near = { MTR: ['NYP', 'ALB'], TWO: ['NYP', 'ALB'], VAC: ['SEA', 'PDX'] }[ca], hub = near[0], direct = near.includes(us);
  const viaHub = ST[us === hub ? near[1] : hub];
  const base = { MTR: { NYP: 660, ALB: 520 }, TWO: { NYP: 750, ALB: 600 }, VAC: { SEA: 245, PDX: 470 } }[ca], d = direct ? base[us] : base[hub] + 150 + h % 300;
  const legName = { MTR: ['Adirondack', out ? '69' : '68'], TWO: ['Maple Leaf', out ? '63' : '64'], VAC: ['Amtrak Cascades', out ? '517' : '516'] }[ca];
  if (ca === 'VAC') return [
    T({ id: 't1', num: out ? '517' : '516', name: 'Amtrak Cascades', dep: 7 * 60 + 40, dur: direct ? d : d, segs: direct ? 1 : 2, svc: direct ? 'train' : 'trains', layover: direct ? 0 : 50, via: direct ? null : viaHub, cls: { Coach: fare + 12, Business: fare + 41 } }),
    T({ id: 't2', num: out ? '8501' : '8502', name: 'Thruway Bus', svc: direct ? 'bus' : 'mixed', segs: direct ? 1 : 2, layover: direct ? 0 : 65, via: direct ? null : viaHub, dep: 11 * 60 + 5, dur: d + 25, cls: { Coach: fare - 4 } }),
    T({ id: 't3', num: out ? '519' : '518', name: 'Amtrak Cascades', dep: 17 * 60 + 50, dur: d + 10, segs: direct ? 1 : 2, svc: direct ? 'train' : 'trains', layover: direct ? 0 : 55, via: direct ? null : viaHub, cls: { Coach: fare + 6, Business: null } })
  ];
  return [
    T({ id: 't1', op: ca === 'TWO' ? 'Operated by VIA Rail Canada between Niagara Falls and Toronto' : '', num: legName[1], name: legName[0], dep: (direct ? (us === 'ALB' ? 10 * 60 + 40 : 7 * 60 + 15) : 6 * 60 + 5) + (out ? 0 : 200), dur: d, segs: direct ? 1 : 2, svc: direct ? 'train' : 'trains', layover: direct ? 0 : 60, via: direct ? null : viaHub, cls: { Coach: fare + 48, Business: fare + 96 } }),
    T({ id: 't2', num: `${legName[1]} + 8721`, name: `${legName[0]} and Thruway Bus`, svc: 'mixed', segs: 2, layover: 40, via: viaHub, self: false, dep: 9 * 60 + 50, dur: d + 140, cls: { Coach: fare + 30 } })
  ];
}
// NMA-748 AC#6: most direct, then earliest scheduled departure, then shortest, then lowest fare. Status and inventory never move a trip.
const S5_SORTS = { direct: ['Most direct', (a, b) => a.segs - b.segs || a.dep - b.dep || a.dur - b.dur || a.low - b.low], dep: ['Departure time', (a, b) => a.dep - b.dep || a.arr - b.arr], dur: ['Fastest trip', (a, b) => a.dur - b.dur || a.dep - b.dep], fare: ['Lowest fare', (a, b) => a.first - b.first || a.dep - b.dep || a.arr - b.arr] };
// Design decision (Sprint 5 page SR.31, Figma 973:76492; built 23 December 2026): trips that can be booked come first in the
// chosen sort, then trips with every class sold out, then canceled trips. This differs from NMA-748 BR#6.1 (canceled trips
// are not moved to the bottom) and is flagged in HANDOFF and the coverage doc. One place to undo it: S5_UNBOOKABLE_LAST.
const S5_UNBOOKABLE_LAST = true;
const s5Rank = t => !S5_UNBOOKABLE_LAST ? 0 : t.status === 'canceled' ? 2 : t.low === Infinity ? 1 : 0;
const s5Sorted = (list) => [...list].sort((a, b) => s5Rank(a) - s5Rank(b) || S5_SORTS[s5().sort][1](a, b));
const s5Travelers = b => { const it = intentOf(b), n = travelerCount(b); return it === 'standard' || it === 'personal' ? paxSummary(b) : `${n} traveler${n === 1 ? '' : 's'}`; };
// NMA-761 (approved): the back end returns points prices; the app never converts. This mock shows 1 point as about 2.9 cents.
const s5Price = (b, usd) => b.pay === 'points' && ['standard', 'personal'].includes(intentOf(b)) ? `${(Math.round(usd / 0.029 / 10) * 10).toLocaleString('en-US')} pts` : `$${usd.toLocaleString('en-US', Number.isInteger(usd) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// Amtrak shows whole dollars. Fares are whole and discounts round up (s5Up), so cents only ever show if a back-end price has them
const s5Cents = v => `$${v.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`;

// ---------- Supporting content (configurable: comes from AEM, never hard-coded in the app) ----------
const S5_PRICE_GUIDE = `<div class="s5-pg"><p><b>Seats · per traveler</b><br>Coach, Business and First show the lowest one-way fare for one traveler. Eligible discounts apply in your cart.</p><p><b>Rooms · per room</b><br>The price covers everyone in the room for one way. Eligible discounts are already included.</p></div>`; // Figma Sprint 5 gallery SR.6 (872:42779)
INFO['s5-pricing'] = { title: 'How prices are shown', body: () => s5rev() ? S5_PRICE_GUIDE : s5CartMode(D().booking) ? `<p><b>Seats</b> (Coach, Business, First): the price is per traveler, one way, at full price.</p><p><b>Rooms:</b> the price is the total for the rooms your travelers need, at full price.</p><p>Where you see “Discount will be applied to cart”, your traveler discounts or code lower the price. The prices on this list and on each fare don’t include them. When you choose a fare, “Savings applied” above the price shows each discount and your total.</p><p>Each price is the lowest fare still available in that class.</p>${snote('NMA-1098: pricing explanation, reworded for the “Full price on cards, savings in the price drawer” control.')}` : s5dm() === 'summary' && s5Rules(D().booking) ? `<p><b>Seats</b> (Coach, Business, First): the price is per traveler, one way, at full price.</p><p><b>Rooms:</b> the price is the total for the rooms your travelers need, at full price.</p><p>When you choose a fare, a price breakdown lists each traveler type with its discount, and the total you pay. One discount applies per traveler: the highest they qualify for. Discounts also apply to Sale fares.</p><p>Each price is the lowest fare still available in that class.</p>${snote('NMA-1098: pricing explanation, reworded for the “Full price, price breakdown at fare selection” control.')}` : s5Rules(D().booking) ? `<p><b>Seats</b> (Coach, Business, First): on this list the price is per traveler, one way, before discounts. ${s5dm() === 'rules' ? 'When you choose a fare, you see the total for your travelers with each traveler’s discount applied, and the full price struck through.' : 'Discounts you chose are applied in your cart.'}</p><p><b>Rooms:</b> the price is the total for the rooms your travelers need, with their discounts applied. The full price is struck through. Each eligible traveler’s discount is taken from the price of one room.</p><p>One discount applies per traveler: the highest they qualify for. Discounts also apply to Sale fares.</p><p>Each price is the lowest fare still available in that class.</p>${snote('NMA-1098: pricing explanation, reworded for the traveler-type discount pricing control. Content is configurable (AEM) and available offline.')}` : S5_PRICE_GUIDE };
// Compare fares (Figma 1171:154050): a tab for each fare, what it includes and doesn't, and links to the two policies.
const S5_CF_SEAT = { Sale: null, Value: 'Seat choice for a fee in Business and Cascades Coach', Flex: 'Seat choice for a lower fee in Business and Cascades Coach', 'Flex+': 'Seat choice included in Business and Cascades Coach' };
A['s5-cf-tab'] = t => { s5().cfTab = t.dataset.v; pendingFocus = `#s5cf-${s5Fid(t.dataset.v)}`; render(); };
INFO['s5-fares'] = { title: 'Compare fares', body: () => {
  const F = Object.keys(S5_FT), n = F.includes(s5().cfTab) ? s5().cfTab : F[0], f = S5_FT[n], fee = { Sale: '50%', Value: '30%' }[n];
  const yes = x => `<li class="s5-cx__li">${ic('check')}<span>${x}</span></li>`, no = x => `<li class="s5-cx__li s5-cf__no">${ic('close')}<span>${x}</span></li>`, pl = (k, x) => `${k} free ${x}${k === 1 ? '' : 's'}`;
  const top = [fee ? no('No changes permitted') : yes('Changes permitted'), S5_CF_SEAT[n] ? yes(S5_CF_SEAT[n]) : no('No seat choice'), yes(fee ? `${fee} cancellation fee applies` : 'No cancellation fee'), yes('100% AGR points earned')];
  const bags = [yes('1 free personal item'), yes(`${pl(f.carry, 'carry-on bag')}, $20/<wbr>additional bag`), f.checked ? yes(`${pl(f.checked, 'checked bag')}, $20/<wbr>additional bag`) : no('No free checked bags')];
  const tabs = `<div class="ads-tabs ads-tabs--fill s5-cx__tabs" role="tablist" aria-label="Fare">${F.map(k => `<button class="ads-tab" type="button" role="tab" id="s5cf-${s5Fid(k)}" aria-selected="${n === k}" aria-controls="s5cf-panel" tabindex="${n === k ? 0 : -1}" data-a="s5-cf-tab" data-v="${k}">${k}</button>`).join('')}</div>`;
  const link = (t, l) => `<button class="ads-link linkbtn s5-cf__link" type="button" data-a="info-push" data-topic="${t}">${l}</button>`;
  return `<div class="s5-cx s5-cf">${tabs}<div class="s5-cx__panel" id="s5cf-panel" role="tabpanel" aria-labelledby="s5cf-${s5Fid(n)}"><div class="s5-cf__card"><ul class="s5-cx__list s5-cx__list--fare">${top.join('')}</ul><p class="s5-cf__bag">${ic('luggage')}Baggage allowance</p><ul class="s5-cx__list s5-cx__list--fare">${bags.join('')}</ul></div><div class="s5-cf__links">${link('s5-refund-fares', 'Refund policy')}${link('s5-cancel-fares', 'Cancellation policy')}</div></div></div>${snote('NMA-1097 Fare types awareness (Sprint 6, updated 2026-12-03): the entry point is now Choose a fare (the Accommodations screen), not search results, so results no longer link here. Regular and corporate travelers only: Pass Rider fares are unique, so Pass Riders don’t see it. Content comes from the back end, is static (the same for every route, as on the website) and works offline. Fare types follow the definitions for Coach Reserved (all routes and Cascades), Business and Coach Unreserved; First and private rooms aren’t in them yet. Open (2026-12-02 comment): whether fare comparison changes with the new Bundles approach.')}`; } };
const s5CfPolicy = rows => `<div class="s5-cx s5-cx--text">${Object.keys(S5_FT).map(n => `<p class="s5-cx__copy"><b>${n}</b><br>${rows(S5_FT[n]).map(x => x.replace(/\.?$/, '.')).join(' ')}</p>`).join('')}<p class="info-draft">Sample content. The policy text comes from the content source.</p></div>`;
INFO['s5-refund-fares'] = { title: 'Refund policy', body: () => s5CfPolicy(f => [f.desc, f.refund, f.restrict]) };
INFO['s5-cancel-fares'] = { title: 'Cancellation policy', body: () => s5CfPolicy(f => [f.cancel, f.changes]) };
// NMA-1140 AC#2: Employee Leisure Pass fare rules (content comes from AEM; these are the rules in the story)
const S5_PR_RULES = [['Coach', '20% discount; fully refundable', 'Fully refundable'], ['Business (non-Acela)', '20% discount; refundable with a $10 cancellation fee', '$10 fee; non-refundable'], ['Private Rooms', '20% discount; refundable with a $25 cancellation fee', '$25 fee; non-refundable'], ['Acela Business', '20% discount; refundable with a $10 cancellation fee', '$10 fee; non-refundable'], ['Acela First', '20% discount; refundable with a $40 cancellation fee', '$40 fee; non-refundable']];
const S5_PR_LATE = { Business: 10, Rooms: 25, First: 40 };
INFO['s5-prpolicy'] = { title: 'Pass Rider pricing', body: () => `<h3 class="s5-prh">Leisure travel</h3><p class="s5-prp">Prices shown are retail fares. Your Pass Rider discount is applied when you choose a fare. Within 1 hour of departure, the discounted Pass Rider fare is shown instead.</p><p class="s5-prp">Child and disability discounts are applied on top of your Pass Rider discount.</p><div class="s5-prt" role="table" aria-label="Leisure pass fare rules"><div role="row" class="s5-prt__r s5-prt__r--h"><span role="columnheader">Class</span><span role="columnheader">More than 1 hour before departure</span><span role="columnheader">1 hour or less before departure</span></div>${S5_PR_RULES.map(([c, a, z]) => `<div role="row" class="s5-prt__r"><span role="rowheader">${c}</span><span role="cell">${a}</span><span role="cell">${z}</span></div>`).join('')}</div><h3 class="s5-prh">Business travel</h3><p class="s5-prp">Every class you can book shows $0. On Acela, Business class is available, First class isn’t.</p><p class="info-draft">Sample policy. The policy text comes from the content source (AEM).</p>${snote('NMA-1140 (Ready for Design): classes offered and Pass Rider prices come from the back end; the app shows what’s returned. Auto Train restrictions are NMA-1016. Leisure discount details on results are NMA-764 (grooming). Testing can’t finish before Jan 18; design and build are in Sprint 5.')}` };
INFO['s5-border'] = { title: 'Crossing the U.S.–Canada border', body: () => `<p class="s5-ih"><b>Before you book</b></p><p>Every traveler needs a valid passport or other approved travel document. Enter each traveler’s name exactly as it appears on that document.</p><p class="s5-ih"><b>At the border</b></p><p>Customs and immigration officers board the train or meet it at the station. Inspections can add time to your trip.</p><p class="s5-ih"><b>Who can cross</b></p><p>Entry rules depend on your citizenship and travel history. Check that every traveler is eligible to enter before you book.</p><p class="s5-ih"><b>When you arrive</b></p><p>Stay in your seat with your documents ready until officers clear the train. Some travelers are asked for a second, more detailed screening, which can take longer.</p><p class="s5-ih"><b>Good to know</b></p><p>Arrive at least 60 minutes before departure. Children traveling without both parents may need a consent letter.</p><p class="info-draft">Sample content. Requirements come from the content source.</p>${snote('NMA-1095: shown only when the trip crosses the U.S.–Canada border. Content is configurable and available offline.')}` };
// NMA-758 (Ready for Design): Sort (one option; Departure time by default since the 15 Dec 2026 design update, the story says Most direct) and Filters (time of day, route, class of
// service, add-ons; any number, OR within a group). Routes, classes and add-ons come from the trips returned.
// Exit discards changes; Show trains saves them; Clear all resets to the default. Works offline.
const S5_TOD = [['night', '12am - 6am', 0, 360], ['morning', '6am - 12pm', 360, 720], ['afternoon', '12pm - 6pm', 720, 1080], ['evening', '6pm - 12am', 1080, 1440]];
const S5_ADDONS = ['Bike', 'Pet', 'Golf'];
const s5FiltCount = f => f.tod.length + f.route.length + f.cls.length + f.add.length;
const s5Filtered = (list, f) => list.filter(t => (!f.tod.length || f.tod.some(k => { const x = S5_TOD.find(y => y[0] === k), m = t.dep % 1440; return m >= x[2] && m < x[3]; }))
  && (!f.route.length || t.routes.some(r => f.route.includes(r))) && (!f.cls.length || f.cls.some(k => k in t.cls)) && (!f.add.length || f.add.some(a => t.add.includes(a))));
const s5Leg = () => { const sh = sheet(), top = sh && sh.stack[sh.stack.length - 1]; return top && top.p && top.p.leg === 'ret' ? 'ret' : 'dep'; };
INFO['s5-sort'] = { title: 'Sort & Filter', body: () => {
  const st = s5(), d = st.draft = st.draft || { sort: st.sort, f: JSON.parse(JSON.stringify(st.filt)), open: { route: st.filt.route.length > 0 } };
  const all = s5Trips(D().booking, s5Leg()).list;
  const routes = [...new Set(all.flatMap(t => t.routes))], clss = S5_CLASS_ORDER.filter(k => all.some(t => k in t.cls)), adds = S5_ADDONS.filter(a => all.some(t => t.add.includes(a)));
  const box = (g, v, l) => { const id = `s5sf-${g}-${v.replace(/\W+/g, '')}`; return `<label class="ads-choice ads-checkbox" for="${id}"><input type="checkbox" id="${id}" data-a="s5-sf" data-g="${g}" data-v="${esc(v)}" ${d.f[g].includes(v) ? 'checked' : ''}><span class="ads-choice__control"></span><span class="ads-choice__label"><span>${esc(l)}</span></span></label>`; };
  // Figma Master Screens "Sort & filter" (1092:56052): two labeled list containers on the page background. "Sort by" is a
  // card of radio rows; "Filters" is a card of accordions (60px headers, a count badge when something is chosen,
  // 44px checkbox rows). Save and Clear sit in the white footer.
  const openG = d.open = d.open || { route: false };
  const set = (g, legend, items) => { if (!items.length) return ''; const o = openG[g] !== false, n = d.f[g].length;
    return `<section class="s5-sfg${o ? ' is-open' : ''}"><h4 class="s5-sfg__h"><button class="s5-sfg__btn" type="button" id="s5sfg-${g}" data-a="s5-sf-grp" data-g="${g}" aria-expanded="${o}" aria-controls="s5sfp-${g}"><span class="s5-sfg__l"><span class="s5-sfg__t">${legend}</span>${n ? `<span class="s5-sfg__badge">${n}<span class="ads-sr-only"> selected</span></span>` : ''}</span>${ic(o ? 'chevron-up' : 'chevron-down')}</button></h4><div class="s5-sfg__p s5-sortset" id="s5sfp-${g}" role="group" aria-labelledby="s5sfg-${g}"${o ? '' : ' hidden'}>${items.join('')}</div></section>`; };
  const sortL = { dep: 'Departure time', direct: 'Most direct', dur: 'Fastest trip', fare: 'Lowest fare' };
  return `<div class="s5-sf s5-sf--m"><section class="s5-sfl"><h3 class="s5-sfl__h" id="s5sfl-sort">Sort by</h3><div class="s5-sfl__card"><div class="s5-sfl__in s5-sortset" role="radiogroup" aria-labelledby="s5sfl-sort">${S5_SORT_ORDER.map(k => `<label class="ads-choice ads-radio" for="s5s-${k}"><input type="radio" name="s5sort" id="s5s-${k}" data-a="s5-sf" data-g="sort" data-v="${k}" ${d.sort === k ? 'checked' : ''}><span class="ads-choice__control"></span><span class="ads-choice__label"><span>${sortL[k]}</span></span></label>`).join('')}</div></div></section>
    <section class="s5-sfl"><h3 class="s5-sfl__h">Filters</h3><div class="s5-sfl__card">${set('tod', 'Time of day', S5_TOD.map(([k, l]) => box('tod', k, l)))}${set('route', 'Route', routes.map(r => box('route', r, r)))}${set('cls', 'Class of service', clss.map(k => box('cls', k, k === 'First' ? 'First class' : s5ClsName(k))))}${set('add', 'Add-ons for your trip', adds.map(a => box('add', a, a === 'Pet' ? 'Pets' : a)))}</div></section></div>
    <div class="s5-sf__actions s5-sf__actions--stack s5-sf__actions--m"><button class="ads-btn s5-sf__save" type="button" data-a="s5-sf-save">Save</button><button class="ads-link linkbtn s5-sf__clearlink s5-sf__clear" type="button" data-a="s5-sf-clear">Clear</button></div>${snote('NMA-758 (Ready for Design): Departure time is the default sort (design update 15 Dec 2026; the story says Most direct). Filters can be combined; within a group a trip matches any choice. The count of filters shows next to “Sort and filter” on results. Sort and filter is hidden when there’s only one trip. Closing without Save keeps the current results. Add-ons beyond Bike, Pet and Golf are NMA-1172 (future).')}`;
} };
// Figma "Filter options": Filters and Sort by are separate sheets. Filters keeps a draft until Save; Sort applies on choice.
INFO['s5-filters'] = { title: 'Filters', body: () => {
  const st = s5(), d = st.draft = st.draft || { sort: st.sort, f: JSON.parse(JSON.stringify(st.filt)), open: { tod: true, route: false, cls: true, add: false } };
  const all = s5Trips(D().booking, s5Leg()).list;
  const routes = [...new Set(all.flatMap(t => t.routes))], clss = S5_CLASS_ORDER.filter(k => all.some(t => k in t.cls)), adds = S5_ADDONS.filter(a => all.some(t => t.add.includes(a)));
  const box = (g, v, l) => { const id = `s5sf-${g}-${v.replace(/\W+/g, '')}`; return `<label class="ads-choice ads-checkbox" for="${id}"><input type="checkbox" id="${id}" data-a="s5-sf" data-g="${g}" data-v="${esc(v)}" ${d.f[g].includes(v) ? 'checked' : ''}><span class="ads-choice__control"></span><span class="ads-choice__label"><span>${esc(l)}</span></span></label>`; };
  const set = (g, legend, items) => { if (!items.length) return ''; const o = !!d.open[g], n = d.f[g].length;
    return `<section class="s5-sfg${o ? ' is-open' : ''}"><h3 class="s5-sfg__h"><button class="s5-sfg__btn" type="button" id="s5sfg-${g}" data-a="s5-sf-grp" data-g="${g}" aria-expanded="${o}" aria-controls="s5sfp-${g}"><span>${legend}${!o && n ? `<span class="s5-sfg__n"> (${n}<span class="ads-sr-only"> selected</span>)</span>` : ''}</span>${ic(o ? 'chevron-up' : 'chevron-down', 'ads-icon--sm')}</button></h3><div class="s5-sfg__p s5-sortset" id="s5sfp-${g}" role="group" aria-labelledby="s5sfg-${g}"${o ? '' : ' hidden'}>${items.join('')}</div></section>`; };
  return `<div class="s5-sf s5-sf--filters">${set('tod', 'Time of day', S5_TOD.map(([k, l]) => box('tod', k, l)))}${set('route', 'Route', routes.map(r => box('route', r, r)))}${set('cls', 'Class of service', clss.map(k => box('cls', k, k === 'First' ? 'First class' : s5ClsName(k))))}${set('add', 'Add-ons', adds.map(a => box('add', a, a)))}</div>
    <div class="s5-sf__actions s5-sf__actions--stack"><button class="ads-btn s5-sf__save" type="button" data-a="s5-filt-save">Save</button>${s5FiltCount(d.f) ? '<button class="ads-link linkbtn s5-sf__clearlink" type="button" data-a="s5-filt-clear">Clear all</button>' : ''}</div>${snote('NMA-758: filters can be combined; within a group a trip matches any choice. Closing without Save keeps the current results. Figma shows Save only; Clear all is kept from the story and shows once a filter is chosen.')}`;
} };
INFO['s5-sortby'] = { title: 'Sort by', body: () => `<div class="s5-sf s5-sf--sort"><div class="s5-sortset" role="radiogroup" aria-label="Sort by">${S5_SORT_ORDER.map(k => `<label class="ads-choice ads-radio" for="s5so-${k}"><input type="radio" name="s5sortby" id="s5so-${k}" data-a="s5-sortpick" data-v="${k}" ${s5().sort === k ? 'checked' : ''}><span class="ads-choice__control"></span><span class="ads-choice__label"><span>${S5_SORT_LABEL[k]}</span></span></label>`).join('')}</div></div>${snote('NMA-758: one sort at a time; Departure time is the default (design update; the story says Most direct). Choosing an option applies it and closes the sheet.')}` };
const S5_SORT_ORDER = ['dep', 'direct', 'dur', 'fare'], S5_SORT_LABEL = { dep: 'Departure time', direct: 'Most direct', dur: 'Fastest trip', fare: 'Lowest fare' }, S5_SORT_SHORT = { dep: 'Departure', direct: 'Most direct', dur: 'Fastest', fare: 'Lowest fare' };
A['s5-filt-open'] = () => { s5().draft = null; openInfo('s5-filters', '[data-a="s5-filt-open"]'); };
A['s5-filt-save'] = () => { const st = s5(); st.filt = st.draft.f; st.draft = null; nav().info = null; pendingFocus = '[data-a="s5-filt-open"]'; render(); };
A['s5-filt-clear'] = () => { const d = s5().draft; d.f = s5NoFilt(); pendingFocus = '[data-a="s5-filt-save"]'; render(); };
A['s5-sortby-open'] = () => openInfo('s5-sortby', '[data-a="s5-sortby-open"]');
A['s5-sortpick'] = t => { s5().sort = t.dataset.v; nav().info = null; pendingFocus = '[data-a="s5-sortby-open"]'; render(); };
A['s5-chip'] = t => { const f = s5().filt, g = t.dataset.g; f[g] = f[g].filter(x => x !== t.dataset.v); pendingFocus = '[data-a="s5-filt-open"]'; render(); };
// Pay with: Cash or Points (Figma segmented control; replaces the footer switch on the two concepts)
A['s5-pay'] = t => { const b = D().booking, on = t.dataset.v === 'points'; if ((b.pay === 'points') === on) return; b.pay = on ? 'points' : 'cash'; if (on && b.code && !s5rev()) toast('Prices are in points. Your promo code isn’t used with points.', 'info'); pendingFocus = `[data-a="s5-pay"][data-v="${t.dataset.v}"]`; render(); };
A['s5-sf-open'] = () => { s5().draft = null; openInfo('s5-sort', '[data-a="s5-sf-open"]'); };
A['s5-sf'] = t => { const d = s5().draft, g = t.dataset.g, v = t.dataset.v; if (g === 'sort') d.sort = v; else d.f[g] = d.f[g].includes(v) ? d.f[g].filter(x => x !== v) : [...d.f[g], v]; pendingFocus = `#${t.id}`; render(); };
A['s5-sf-save'] = () => { const st = s5(), d = st.draft; st.sort = d.sort; st.filt = d.f; st.draft = null; nav().info = null; pendingFocus = '[data-a="s5-sf-open"]'; render(); };
A['s5-sf-grp'] = t => { const d = s5().draft, g = t.dataset.g; d.open = d.open || {}; d.open[g] = d.open[g] === false; pendingFocus = `#s5sfg-${g}`; render(); };
A['s5-sf-clear'] = () => { s5().draft = { sort: 'dep', f: s5NoFilt(), open: Object.assign({ route: false }, (s5().draft || {}).open) }; pendingFocus = '#s5s-dep'; render(); };
A['s5-sf-reset'] = () => { s5().filt = s5NoFilt(); pendingFocus = '[data-a="s5-sf-open"]'; render(); };

// Trip details: Route (NMA-1093, Ready for Design) and Services (NMA-1092, Sprint 6), as in the current app
const S5_AMENITIES = [['luggage', 'Checked baggage', 'Check up to 2 bags at staffed stations on this train. Carry-on bags are always free.'], ['cafe', 'Café car', 'Snacks, light meals and drinks for purchase.'], ['lounge', 'Lounge access', 'Station lounges for private room travelers before you board.', true], ['wifi', 'Free Wi-Fi', 'Basic Wi-Fi for browsing and email.'], ['pet', 'Pet', 'Small dogs and cats up to 20 lb in a carrier. A fee applies.']];
// Northeast Corridor stops in order (sample); a segment lists the ones between its two ends. Other routes: ends only.
const S5_NEC = [['New York'], ['Newark', 'Newark, NJ · Newark Penn Station'], ['Metropark', 'Metropark, NJ · Metropark Station'], ['Trenton', 'Trenton, NJ · Trenton Transit Center'], ['Philadelphia'], ['Wilmington', 'Wilmington, DE · Joseph R. Biden, Jr. Railroad Station'], ['Baltimore', 'Baltimore, MD · Penn Station'], ['Washington']];
const s5Between = (a, z) => { const i = S5_NEC.findIndex(x => x[0] === a), j = S5_NEC.findIndex(x => x[0] === z); if (i < 0 || j < 0) return []; const seg = i < j ? S5_NEC.slice(i + 1, j) : S5_NEC.slice(j + 1, i).reverse(); return seg.filter(x => x[1]).map(x => x[1]); };
A['s5-dtab'] = t => { s5().dtab = t.dataset.v; pendingFocus = `#s5d-${t.dataset.v}`; render(); };
A['s5-stops'] = t => { const o = s5().stops = s5().stops || {}; o[t.dataset.k] = !o[t.dataset.k]; pendingFocus = `[data-a="s5-stops"][data-k="${t.dataset.k}"]`; render(); };
function s5Details(id) {
  const b = D().booking, leg = s5Leg(), r = s5Trips(b, leg), t = r.list.find(x => x.id === id); if (!t) return { title: 'Trip details', body: () => '' };
  const tab = s5().dtab || 'route', tb = (k, l) => `<button class="ads-tab" type="button" role="tab" id="s5d-${k}" aria-selected="${tab === k}" aria-controls="s5d-panel" tabindex="${tab === k ? 0 : -1}" data-a="s5-dtab" data-v="${k}">${l}</button>`;
  const am = S5_AMENITIES.filter(([, , , rooms]) => !rooms || 'Rooms' in t.cls);
  const services = `<p>${s5s6('NMA-1092')}</p><div class="ads-summary s5-dsum"><p class="ads-summary__title s5-dsum__name">${ic(S5_SVC[t.svc][0])}${esc(t.name)} ${t.num}</p><p class="s5-dsum__icons" aria-hidden="true">${am.map(([i]) => ic(i)).join('')}</p><p class="s5-dsum__cls">${S5_CLASS_ORDER.filter(k => k in t.cls).map(k => k === 'Rooms' ? 'Private Rooms' : k).join(', ')}</p></div>
    <h3 class="ads-group__title s5-dsec">Amenities and add-ons</h3><div class="s5-amen">${am.map(([i, n, d]) => `<details class="ads-accordion ads-accordion--sm"><summary><span class="s5-amen__label">${ic(i)}${n}</span>${ic('chevron-down')}</summary><div class="ads-accordion__panel"><p>${d}</p></div></details>`).join('')}</div>`;
  // NMA-1093: collapsed by default (first and last stop of each segment); expand to every stop. Nonstop trains say so.
  // Multi-segment trips list each segment, with the connection between them; self-transfers explain the change of station.
  const day = m => fmtShort(addDays(r.date, Math.floor(m / 1440))), stn = s => `${esc(s.city)}, ${s.st} · ${esc(s.name)}`;
  // Segments come from the same source as "Choose your classes" (s5Segs), so times, stations and layovers agree
  const base = t.segs === 1 ? [{ name: t.name, num: t.num, svc: t.svc, from: ST[r.from], to: ST[r.to], dep: t.dep, arr: t.arr, layover: 0 }] : s5Segs(t, r).map(x => Object.assign({}, x, { dep: x.dep - t.delay, arr: x.arr - t.delay }));
  const segs = base.map(x => ({ name: `${x.name} ${x.num || ''}`.trim(), svc: x.svc, a: [x.dep, stn(x.from)], z: [x.arr, stn(x.to)], ac: x.from.city, zc: x.to.city, layover: x.layover }));
  const nonstop = t.segs === 1 && /Acela/.test(t.name) && t.id === 't2', delayed = t.status === 'delayed';
  // Delayed trains: the scheduled time is struck through with the updated time beside it, as on the trip card
  const tmr = m => delayed ? `<s class="s5-was"><span class="ads-sr-only">Scheduled </span>${s5time(m)}</s> <b class="s5-now"><span class="ads-sr-only">Now </span>${s5time(m + t.delay)}</b>` : s5time(m);
  let stopsN = 0;
  const segHtml = segs.map((s, i) => {
    const k = `${t.id}-${i}`, openStops = (s5().stops || {})[k], mids = nonstop || s.svc === 'bus' ? [] : s5Between(s.ac, s.zc).filter((x, j) => /Acela/.test(s.name) ? j % 2 === 0 : true), span = s.z[0] - s.a[0];
    stopsN += mids.length + 1;
    // Each stop: arrival, then departure after a short dwell; the date shows when it differs from the segment's first day
    const mid = mids.map((x, j) => { const m = s.a[0] + Math.round(span * (j + 1) / (mids.length + 1)); return `<li class="s5-stop s5-stop--mid"><span class="s5-stop__t">${tmr(m)}<br><span class="ads-text-secondary"><span class="ads-sr-only">Departs </span>${s5time(m + 2 + t.delay)}${day(m) !== day(s.a[0]) ? ` · ${day(m)}` : ''}</span></span><span class="s5-stop__n">${esc(x)}</span></li>`; }).join('');
    const conn = i < segs.length - 1 ? `<p class="s5-conn">${ic(t.self ? 'walk' : 'clock', 'ads-icon--sm')}<span><b>Connection in ${esc(s.zc)} · ${s5dur(s.layover)}</b>${t.self ? '<br>Self-transfer: you make this connection on your own. Allow time to collect your bags and reach your next departure.' : ''}</span></p>` : '';
    const op = s.svc === 'bus' ? 'Operated by a partner bus company' : i === segs.length - 1 && t.op ? t.op : '';
    return `<section class="s5-seg" aria-label="Segment ${i + 1}: ${esc(s.name)}"><p class="s5-seg__h">${ic(s.svc === 'bus' ? 'bus' : 'train', 'ads-icon--sm')}<b>${esc(s.name)}</b>${op ? `<span class="s5-seg__op">${esc(op)}</span>` : ''}</p>
      <ol class="s5-stops"><li class="s5-stop"><span class="s5-stop__t">${tmr(s.a[0])}<br><span class="ads-text-secondary">${day(s.a[0])}</span></span><span class="s5-stop__n">${s.a[1]}</span></li>${openStops ? mid : ''}<li class="s5-stop"><span class="s5-stop__t">${tmr(s.z[0])}<br><span class="ads-text-secondary">${day(s.z[0] + t.delay)}</span></span><span class="s5-stop__n">${s.z[1]}</span></li></ol>
      ${nonstop ? `<p class="s5-seg__ns">Nonstop · ${s5dur(t.dur)}</p>` : mids.length ? `<button class="ads-link ads-link--sm linkbtn" type="button" data-a="s5-stops" data-k="${k}" aria-expanded="${!!openStops}">${openStops ? 'Hide stops' : `Show all ${mids.length + 2} stops`}</button>` : ''}</section>${conn}`;
  }).join('');
  const note = V().net === 'offline' ? `<p class="ads-helper">${ic('info-circle', 'ads-icon--sm')}<span>These are the last times we received. They might not be up to date.</span></p>` : `<p class="ads-helper">${ic('info-circle', 'ads-icon--sm')}<span>Times can change before your trip. ${delayed ? `This train is running ${t.delay} minutes late.` : ''}</span></p>`;
  // NMA-1093 BR2 AC5: cross-border trips say what to expect at inspection, with the full content one level deeper
  const xb = t.border ? alertBox('info', 'This trip crosses the U.S.–Canada border', 'Customs and immigration inspection happens on the way and can add time. Every traveler needs a valid travel document.', infoLink('s5-border', 'What to expect', 'push')) : '';
  const route = `${note}${xb}${segHtml}<p class="s5-seg__tot">Total trip time: ${s5dur(t.dur)} · ${stopsN} stop${stopsN === 1 ? '' : 's'}${t.segs > 1 ? ` · ${t.segs} segments` : ''}</p>`;
  return { title: 'Trip details', body: () => `<div class="ads-tabs ads-tabs--fill" role="tablist" aria-label="Trip details">${tb('route', 'Route')}${tb('services', 'Services')}</div><div id="s5d-panel" role="tabpanel" aria-labelledby="s5d-${tab}" class="s5-dpanel">${tab === 'services' ? services : route}</div><p class="info-draft">Sample stops and times. Route details come from the back end (travel services); self-transfer and inspection details from AEM.</p>${snote('NMA-1093 (Ready for Design): route details for every trip, including delayed, canceled and sold-out ones. Open: the label for the time between segments (“Connection” here; today “Layover”). Services is NMA-1092, moved to Sprint 6.')}` };
}

// ---------- Trip card (NMA-1094 trip info, NMA-1096 classes of service) ----------
// Card parts, shared by the card, the rails and the departure board (same rules, different layouts)
function s5Parts(t, r, b, ctx) {
  const svc = S5_SVC[t.svc], canceled = t.status === 'canceled', delayed = t.status === 'delayed', it = intentOf(b);
  const badge = canceled ? `<span class="ads-badge ads-badge--error">Canceled</span>` : delayed ? `<span class="ads-badge ads-badge--warning">Delayed ${t.delay} min</span>` : '';
  // NMA-755: every tied option gets the badge; none on canceled or fully sold-out trips; Sale when any open class has a sale fare
  const onSale = !canceled && ctx.sale && t.sale.some(k => t.cls[k] != null);
  const tags = !canceled && t.low !== Infinity ? [ctx.tags && ctx.low != null && t.low === ctx.low ? ['Lowest fare', 'success'] : null, ctx.tags && t.dur === ctx.fast ? ['Fastest trip', 'success'] : null, onSale ? ['Sale', 'info'] : null, t.isNew ? ['New train', 'neutral'] : null].filter(Boolean).map(([x, k]) => `<span class="ads-badge${k === 'neutral' ? '' : ` ads-badge--${k}`}">${x}</span>`).join('') : '';
  // Delayed: the scheduled time is struck through, with the updated time beside it (NMA-1094)
  const tm = (m) => delayed ? `<span class="s5-t"><s class="s5-was"><span class="ads-sr-only">Scheduled </span>${s5time(m)}</s> <b class="s5-now"><span class="ads-sr-only">Now </span>${s5time(m + t.delay)}</b></span>` : `<span class="s5-t"><b>${s5time(m)}</b></span>`;
  const day = t.days ? ` <span class="s5-day">${fmtShort(addDays(r.date, t.days))} <span class="s5-day__n">+${t.days} day${t.days > 1 ? 's' : ''}</span></span>` : '';
  const times = `<span class="s5-trip__times">${tm(t.dep)}<span class="s5-arrow" aria-hidden="true">→</span><span class="ads-sr-only">to</span>${tm(t.arr)}${day}</span>`;
  const meta = [s5dur(t.dur), t.segs === 1 ? 'Direct' : `${t.segs} segments`, ...(t.segs > 1 ? s5Segs(t, r).filter(x => x.layover).map(x => `${s5dur(x.layover)} layover in ${esc(x.to.city)}`) : [])].filter(Boolean).join(' · ');
  const flags = [t.days ? `<span class="s5-flag">${ic('overnight', 'ads-icon--sm')}Overnight</span>` : '', t.self && !s5rev() ? `<span class="s5-flag">${ic('walk', 'ads-icon--sm')}Self-transfer: change stations in ${esc(t.via.city)}</span>` : '', t.border ? `<span class="s5-flag">${ic('passport-check', 'ads-icon--sm')}Crosses the border</span>` : '', t.noWc ? `<span class="s5-flag">${ic('wheelchair-space', 'ads-icon--sm')}No wheelchair space left in ${t.noWc}</span>` : ''].join('');
  const disc = !canceled && ctx.disc && t.low !== Infinity ? `<p class="ads-helper ads-helper--success s5-disc">${ic('discount', 'ads-icon--sm')}<span>${s5Disc(b) && t.segs >= 1 ? `Price includes ${esc(s5Disc(b).label)} ${s5tag('Discount pricing')}` : `${esc(ctx.disc)} ${ctx.discN > 1 ? 'apply' : 'applies'}`}</span> <button class="ads-icon-btn ads-icon-btn--sm s5-disc__i" type="button" data-a="info" data-topic="s5-disc" data-k="s5disc-${t.id}" aria-label="About your discounts">${ic('info-circle', 'ads-icon--sm')}</button></p>` : '';
  const name = `<span class="s5-trip__svc"><span><b>${esc(t.name)}</b> ${t.num}<span class="ads-sr-only">, ${svc[1]}</span></span></span>`;
  const details = `<button class="ads-link ads-link--sm linkbtn s5-details" type="button" data-a="info" data-topic="s5-trip:${t.id}" data-k="s5t-${t.id}" aria-label="Details for ${esc(t.name)} ${t.num}">Details${ic('info-circle', 'ads-icon--sm')}</button>`;
  // The lowest price on the trip leads the card: the cheapest open seat class per traveler, or a room total
  const open = S5_CLASS_ORDER.filter(k => k in t.cls && t.cls[k] != null);
  let from;
  if (canceled) from = '<span class="s5-from__na">Canceled</span>';
  else if (!open.length) from = '<span class="s5-from__na">Sold out</span>';
  else if (it === 'pr') { // NMA-1140: Business travel shows $0 on every class offered; Leisure shows the retail fare (discount info: NMA-764)
    const k0 = open.filter(k => k !== 'Rooms')[0] || open[0];
    from = b.prType === 'business' ? `<b class="s5-from__amt">$0</b><span class="s5-from__unit">Business travel</span>` : `<span class="s5-from__lab">From</span><b class="s5-from__amt">${s5Cents(t.cls[k0])}</b><span class="s5-from__unit">${t.prLate ? 'Pass Rider fare' : k0 === 'Rooms' ? 'per room' : 'retail, per traveler'}</span>`;
  }
  else {
    const seats = open.filter(k => k !== 'Rooms'), pool = seats.length ? seats : ['Rooms'];
    const k0 = pool.reduce((a, k) => s5CardPrice(b, t, r, k) < s5CardPrice(b, t, r, a) ? k : a, pool[0]), v = s5CardPrice(b, t, r, k0);
    from = `<span class="s5-from__lab">From</span><b class="s5-from__amt">${s5CardShow(b, t, r, k0)}</b><span class="s5-from__unit">${k0 === 'Rooms' ? `for ${s5Plural(s5RoomsFor(b, 'roomette'), 'room')}` : 'per traveler'}</span>`;
  }
  const cls = S5_CLASS_ORDER.filter(k => k in t.cls).map(k => {
    const p = t.cls[k], name = k === 'Rooms' ? 'Private Rooms' : k, off = p == null || canceled;
    const price = canceled ? 'Not available' : p == null ? 'Sold out' : it === 'pr' ? (b.prType === 'business' ? '$0' : s5Cents(p)) : `${k === 'Rooms' ? 'from ' : ''}${s5CardShow(b, t, r, k)}`; // NMA-1138 → NMA-1096: multi-segment priced like single-segment
    const sale = !off && ctx.sale && t.sale.includes(k), left = !off && t.left[k];
    return s5ClassNames(`<button class="ads-btn ads-btn--secondary s5-class" type="button" data-a="s5-fare" data-trip="${t.id}" data-cls="${k}" ${off ? 'disabled' : ''} aria-label="${name}, ${price.replace(/<[^>]+>/g, '')}${s5Net(b, p, k) !== p ? ` with ${s5Disc(b).label}` : ''}${sale ? ', sale fare available' : ''}${left ? `, ${s5Left(k, left).toLowerCase()}` : ''}${off ? '' : `. See ${name} fares on ${esc(t.name)} ${t.num}`}"><span class="s5-class__name">${name}</span><span class="s5-class__price">${price}</span>${sale ? '<span class="s5-class__sale">Sale fare available</span>' : ''}${left ? `<span class="s5-class__left">${s5Left(k, left)}</span>` : ''}</button>`);
  }).join('');
  const classes = `<div class="s5-classes" role="group" aria-label="Classes of service on ${esc(t.name)} ${t.num}">${cls}</div>`;
  return { canceled, tags, badge, times, meta, flags, disc, name, details, from, classes };
}
// Figma trip card (Concepts 1 to 3). One markup, three looks: Concept 1 is condensed with a tinted service header and
// opens in place to the service summary, amenities and route; Concepts 2 and 3 add the trip attributes box.
const s5t = m => s5time(m).replace(' AM', 'am').replace(' PM', 'pm');
// Options menu behind the header's ⋮ button (Concept 1): everything the row of links offered on results
INFO['s5-menu'] = { title: 'Options', body: () => { const b = D().booking, pr = intentOf(b) === 'pr', many = s5Trips(b, s5Leg()).list.length > 1, nf = s5FiltCount(s5().filt);
  const row = (attrs, icon, label, sub) => `<li><button class="s5-menu__row" type="button" ${attrs}>${ic(icon)}<span class="s5-menu__l"><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</span>${ic('chevron-right', 'ads-icon--sm')}</button></li>`;
  return `<ul class="s5-menu">${many ? row('data-a="s5-sf-open"', 'trip-swap-vertical', 'Sort and filter', `Sorted by ${S5_SORTS[s5().sort][0].toLowerCase()}${nf ? ` · ${nf} filter${nf === 1 ? '' : 's'} on` : ''}`) : ''}${row('data-a="info-push" data-topic="s5-classes"', 'seat', 'Compare classes', 'Seats, space and what’s included')}${row(`data-a="info-push" data-topic="${pr ? 's5-prpolicy' : 's5-pricing'}"`, 'info-circle', pr ? 'Pass Rider pricing' : 'How prices are shown', '')}</ul>`; } };
A['s5-menu'] = () => openInfo('s5-menu', '[data-a="s5-menu"]');
A['s5f-open'] = t => { const st = s5(); st.fopen = st.fopen === t.dataset.trip ? null : t.dataset.trip; if (st.fopen) { st.dtab = 'route'; st.fsvc = 0; } pendingFocus = `[data-a="s5f-open"][data-trip="${t.dataset.trip}"]`; render(); };
HOOKS.s5fsvc = (r, t) => { s5().fsvc = +t.value; pendingFocus = `#${t.id}`; render(); };
// Concept 2 trip card (Figma "Trip Card Component", 312:17679): service header, times row, one button per class.
// The header opens the trip details; flags the Figma card has no room for stay available to screen readers.
const s5kDate = d => `${parse(d).toLocaleDateString('en-US', { weekday: 'long' })}, ${parse(d).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}`;
const s5kDur = m => m < 60 ? `${m}min` : `${Math.floor(m / 60)}hr${m % 60 ? ` ${m % 60}min` : ''}`;
const s5kTime = m => s5time(m).replace(' AM', 'am').replace(' PM', 'pm');
// A card opened in place: the service summary, then amenities and route details in tabs (Figma 271:15789 and 479:10671)
function s5FigMore(t, r) {
  const multi = t.segs > 1, delayed = t.status === 'delayed';
  const segs = multi ? s5Segs(t, r).map(q => Object.assign({}, q, { dep: q.dep - t.delay, arr: q.arr - t.delay })) : [{ name: t.name, num: t.num, svc: t.svc === 'bus' ? 'bus' : 'train', from: ST[r.from], to: ST[r.to], dep: t.dep, arr: t.arr, layover: 0 }];
  const sum = segs.map((q, i) => `<li>${ic(q.svc === 'bus' ? 'bus' : 'train', 'ads-icon--sm')}<span>${q.num} ${esc(q.name)}</span><span class="s5f__sumr">Service ${i + 1}</span></li>${q.layover ? `<li>${ic('trip-interruption', 'ads-icon--sm')}<span>${esc(q.to.city)}, ${q.to.st}</span><span class="s5f__sumr">Layover</span></li>` : ''}`).join('');
  const tab = s5().dtab === 'route' ? 'route' : 'services', tb = (k, l) => `<button class="ads-tab" type="button" role="tab" id="s5d-${k}" aria-selected="${tab === k}" aria-controls="s5d-panel" tabindex="${tab === k ? 0 : -1}" data-a="s5-dtab" data-v="${k}">${l}</button>`;
  let panel;
  if (tab === 'services') {
    // Amenities: choose a service, then its amenities as an accordion (Figma 271:15789, frame 2)
    const si = Math.min(s5().fsvc || 0, segs.length - 1), cur = segs[si], bus = cur.svc === 'bus';
    const items = bus ? [['luggage', 'Checked baggage', 'Bags travel under the bus. Carry-on bags are always free.']] : [...(t.unreserved ? [] : [['seat', 'Reserved seats', 'View and select your seats before traveling. Seat choices may be changed after your booking is complete.']]), ...S5_AMENITIES.filter(([, , , rooms]) => !rooms || 'Rooms' in t.cls).map(([i, n, d]) => [i, n, d]), ...(/Northeast Regional|Acela/.test(cur.name) ? [['speaker-off', 'Quiet car', 'A car for quiet travel. Keep calls and conversations to a minimum.']] : [])];
    const pick = segs.length > 1 ? `<div class="ads-control ads-control--select s5fa__sel"><select id="s5fa-svc-${t.id}" data-hook="s5fsvc" aria-label="Service">${segs.map((q, i) => `<option value="${i}" ${i === si ? 'selected' : ''}>${q.num} ${esc(q.name)}</option>`).join('')}</select>${ic('chevron-down')}</div>` : `<p class="s5fa__one">${cur.num} ${esc(cur.name)}</p>`;
    panel = `<div class="s5fa"><h4 class="s5fa__h">Service</h4>${pick}${items.map(([i, n, d], j) => `<details class="ads-accordion ads-accordion--sm s5fa__item"${j === 0 ? ' open' : ''}><summary><span class="s5-amen__label">${ic(i, 'ads-icon--sm')}${n}</span>${ic('chevron-down')}</summary><div class="ads-accordion__panel"><p>${d}</p></div></details>`).join('')}</div>`;
  } else {
    // Route Details: each service as a timeline (Departs, stops, Arrives), with the layover between services
    const dt = m => `${fmtShort(addDays(r.date, Math.floor(m / 1440))).replace(/^\w+, /, '')}, `, tm = m => delayed ? `${dt(m + t.delay)}<s class="s5f__was"><span class="ads-sr-only">Scheduled </span>${s5t(m)}</s> <b><span class="ads-sr-only">Now </span>${s5t(m + t.delay)}</b>` : `${dt(m)}${s5t(m)}`;
    const stn = q => `${esc(q.city)}, ${q.st} - ${esc(q.name)} (${q.code})`;
    const nonstop = !multi && /Acela/.test(t.name) && t.id === 't2';
    const rows = segs.map((q, i) => {
      const k = `${t.id}-${i}`, openStops = (s5().stops || {})[k], mids = nonstop || q.svc === 'bus' ? [] : s5Between(q.from.city, q.to.city).filter((x0, j) => /Acela/.test(q.name) ? j % 2 === 0 : true), span = q.arr - q.dep - (t.tz || 0);
      const mid = openStops ? mids.map((x0, j) => { const m = q.dep + Math.round(span * (j + 1) / (mids.length + 1)); return `<li class="s5fr__stop s5fr__stop--mid"><span class="s5fr__n">${esc(x0)}</span><span class="s5fr__t">${tm(m)}</span></li>`; }).join('') : '';
      const between = `<li class="s5fr__gap"><span>${mids.length ? `${mids.length} stop${mids.length === 1 ? '' : 's'} (${s5dur(span)})` : `${nonstop ? 'Nonstop' : 'Direct'} (${s5dur(span)})`}</span>${mids.length ? `<button class="ads-link ads-link--sm linkbtn" type="button" data-a="s5-stops" data-k="${k}" aria-expanded="${!!openStops}">${openStops ? 'Collapse' : 'Expand'}</button>` : ''}</li>`;
      const op = q.svc === 'bus' ? 'Operated by a partner bus company' : i === segs.length - 1 && t.op ? t.op : '';
      const lay = q.layover ? `<p class="s5fr__lay"><span class="s5fr__lab">Layover</span><span class="s5fr__n">${esc(q.to.city)}, ${q.to.st}</span><span class="s5fr__t">${s5dur(q.layover)}</span>${t.self ? '<span class="s5fr__self">Self-transfer: you make this connection on your own. Allow time to collect your bags and reach your next departure.</span>' : ''}</p>` : '';
      return `<section class="s5fr" aria-label="Service ${i + 1}: ${esc(q.name)}"><p class="s5fr__svc">${ic(q.svc === 'bus' ? 'bus' : 'train', 'ads-icon--sm')}<b>${q.num} ${esc(q.name)}</b>${op ? `<span class="s5-seg__op">${esc(op)}</span>` : ''}</p><ol class="s5fr__tl"><li class="s5fr__stop"><span class="s5fr__lab">Departs</span><span class="s5fr__n">${stn(q.from)}</span><span class="s5fr__t">${tm(q.dep)}</span></li>${between}${mid}<li class="s5fr__stop"><span class="s5fr__lab">Arrives</span><span class="s5fr__n">${stn(q.to)}</span><span class="s5fr__t">${tm(q.arr)}</span></li></ol></section>${lay}`;
    }).join('');
    const xb = t.border ? alertBox('info', 'This trip crosses the U.S.–Canada border', 'Customs and immigration inspection happens on the way and can add time. Every traveler needs a valid travel document.', infoLink('s5-border', 'What to expect')) : '';
    const note = V().net === 'offline' ? `<p class="ads-helper">${ic('info-circle', 'ads-icon--sm')}<span>These are the last times we received. They might not be up to date.</span></p>` : delayed ? `<p class="ads-helper">${ic('info-circle', 'ads-icon--sm')}<span>This train is running ${t.delay} minutes late.</span></p>` : '';
    panel = `<div class="s5fr-wrap">${note}${xb}${rows}<p class="s5fr__tot">Total trip time: ${s5dur(t.dur)}</p></div>`;
  }
  return `<div class="s5f__more" id="s5f-more-${t.id}"><h4 class="s5f__sumh">Service summary</h4><ul class="s5f__sum">${sum}</ul><div class="ads-tabs ads-tabs--fill" role="tablist" aria-label="Trip details">${tb('route', 'Route details')}${tb('services', 'Amenities')}</div><div id="s5d-panel" role="tabpanel" aria-labelledby="s5d-${tab}" class="s5f__panel">${panel}</div></div>`;
}
// Class buttons as the Figma card draws them: "from" before each price, the Sale tag in the corner, seats left as sent
// Each class button is named by its visible text; the discount and what the button does follow as hidden text
// (WCAG 2.5.3: the name contains the label a voice-control user sees)
const s5ClassNames = html => html.replace(/(<button class="[^"]*\bs5-class\b[^"]*"[^>]*?) aria-label="([^"]*)"([^>]*>)([\s\S]*?)(<\/button>)/g, (m, a, old, c, inner, z) => {
  const disc = (old.match(/ with [^,.]+/) || [''])[0], does = (old.match(/\. See .*$/) || [''])[0];
  return `${a}${c}${inner}${disc || does ? `<span class="ads-sr-only">${disc}${does}</span>` : ''}${z}`;
});
function s5kClasses(x) {
  return s5ClassNames(x.classes.replace(/<span class="s5-class__price">([\s\S]*?)<\/span>(?=<span class="s5-class__sale"|<span class="s5-class__left"|<\/button>)/g, (m, inner) => { if (/^(Sold out|Not available)$/.test(inner)) return m; const v = inner.replace(/^from /, ''), was = (v.match(/^<s [\s\S]*?<\/s> /) || [''])[0]; return `<span class="s5-class__price${was ? ' s5-class__price--disc' : ''}"><span class="s5-class__from">from </span>${was ? was.replace('<s class="s5-was', '<s class="s5-was s5-class__was') : ''}<span class="s5-class__amt">${v.slice(was.length)}</span></span>`; })
    .replace(/>Sale fare available</g, '>Sale<').replace(/>Only (\d+) (?:seat|room)s? left at this price</g, '>$1 left at this price<').replace(/(<span class="s5-class__name">)Private Rooms</g, '$1Private Room<'));
}
// What every card on a results list shares (badges, sale, discounts)
function s5Ctx(b, all) {
  const it = intentOf(b), open = all.filter(t => t.status !== 'canceled' && t.low !== Infinity), tagsOn = all.length > 1, prBiz = it === 'pr' && b.prType === 'business', pts = b.pay === 'points' && ['standard', 'personal'].includes(it);
  return { tags: tagsOn, low: tagsOn && !prBiz ? Math.min(...open.map(t => t.low)) : null, fast: tagsOn ? Math.min(...open.map(t => t.dur)) : null, sale: it !== 'pr', disc: s5DiscList(b, pts).map(x => x[0]).join(', '), discN: s5DiscList(b, pts).length };
}
// ---------------------------------------------------------------------
// Trip Details: a second-level page opened from a card's header (Figma 723:33638), after a 1.7 second loading
// skeleton (Figma 1202:137256). Service header, times, Route Details and Amenities in tabs, and the classes at the foot.
// ---------------------------------------------------------------------
const S5_TRIP_LOAD = 1700;
A['s5-trip-open'] = t => {
  const sh = sheet(), top = sh.stack[sh.stack.length - 1], leg = top.p.leg === 'ret' ? 'ret' : 'dep';
  s5().dtab = 'route'; s5().fsvc = 0;
  // Each trip loads once for a search (Figma flow: loading screens show once, until the flow is reset)
  const key = `${leg}:${t.dataset.trip}`, seen = sh.s5Opened = sh.s5Opened || [], once = seen.includes(key);
  push('s5trip', { leg, trip: t.dataset.trip, once }, sh.stack.length - 1);
  if (once) return;
  const r = sheet().stack[sheet().stack.length - 1];
  setTimeout(() => { r.u.ready = true; seen.push(key); if (nav().sheet && nav().sheet.stack.includes(r)) { pendingFocus = null; render(); } }, S5_TRIP_LOAD);
};
const s5tpDate = d => `${parse(d).toLocaleDateString('en-US', { weekday: 'short' })}, ${parse(d).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}`;
function s5TripRoute(t, r) {
  const multi = t.segs > 1, delayed = t.status === 'delayed';
  const segs = multi ? s5Segs(t, r).map(q => Object.assign({}, q, { dep: q.dep - t.delay, arr: q.arr - t.delay })) : [{ name: t.name, num: t.num, svc: t.svc === 'bus' ? 'bus' : 'train', from: ST[r.from], to: ST[r.to], dep: t.dep, arr: t.arr, layover: 0 }];
  const dt = m => `${parse(addDays(r.date, Math.floor(m / 1440))).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}, `;
  const tm = m => delayed ? `${dt(m + t.delay)}${s5kTime(m + t.delay)}<span class="ads-sr-only"> (scheduled ${s5kTime(m)})</span>` : `${dt(m)}${s5kTime(m)}`;
  const stn = q => `<span class="s5tr__stn"><span>${esc(q.city)}, ${q.st}</span><span>${esc(q.name)}</span><span>${q.code}</span></span>`;
  const nonstop = !multi && /Acela/.test(t.name) && t.id === 't2';
  const rows = segs.map((q, i) => {
    const k = `${t.id}-${i}`, openStops = (s5().stops || {})[k], mids = nonstop || q.svc === 'bus' ? [] : s5Between(q.from.city, q.to.city).filter((x0, j) => /Acela/.test(q.name) ? j % 2 === 0 : true), span = q.arr - q.dep - (t.tz || 0);
    const op = q.svc === 'bus' ? 'Operated by a partner bus company' : i === segs.length - 1 && t.op ? t.op : '';
    const mid = openStops ? mids.map((x0, j) => { const m = q.dep + Math.round(span * (j + 1) / (mids.length + 1)); return `<li class="s5tr__row s5tr__row--stop"><span class="s5tr__track" aria-hidden="true"></span><span class="s5tr__val"><span class="s5tr__stn"><span>${esc(x0)}</span></span><span class="s5tr__t">${tm(m)}</span></span></li>`; }).join('') : '';
    // A self-transfer (Figma 1207:167281): a dashed line with the change-stations icon, how far the walk is, and what to arrange
    const lay = !q.layover ? '' : t.self ? `<section class="s5tr__lay s5tr__lay--self" aria-label="Transfer ${i + 1}: self-transfer"><span class="s5tr__track" aria-hidden="true">${ic('trip-interruption', 'ads-icon--sm')}</span><span class="s5tr__body"><span class="s5tr__xh">${ic('walk', 'ads-icon--sm')}<span class="s5tr__xt"><b>Transfer</b><span>Change stations</span></span></span><span class="s5tr__val"><span class="s5tr__stn"><span>${esc(q.to.city)}, ${q.to.st}</span></span><span class="s5tr__t">${t.walk || 20} min walk</span></span><span class="s5tr__sf">Self-transfer</span><span class="s5tr__sfn">You will need to arrange your own transportation between stations</span><span class="ads-sr-only">${s5kDur(q.layover)} between trains</span></span></section>` : `<p class="s5tr__lay"><span class="s5tr__track" aria-hidden="true"></span><span class="s5tr__body"><span class="s5tr__lab">Transfer</span><span class="s5tr__val"><span class="s5tr__stn"><span>${esc(q.to.city)}, ${q.to.st}</span></span><span class="s5tr__t">${s5kDur(q.layover)} layover</span></span></span></p>`;
    return `<section class="s5tr${multi ? ' s5tr--multi' : ''}" aria-label="Service ${i + 1}: ${esc(q.name)}"><ol class="s5tr__tl">
      <li class="s5tr__row s5tr__row--start"><span class="s5tr__track" aria-hidden="true"></span><span class="s5tr__body"><span class="s5tr__svc">${ic(q.svc === 'bus' ? 'bus' : 'train', 'ads-icon--sm')}<b>${q.num} ${esc(q.name)}</b></span>${op ? `<span class="s5tr__op">${esc(op)}</span>` : ''}<span class="s5tr__lab">Departs</span><span class="s5tr__val">${stn(q.from)}<span class="s5tr__t">${tm(q.dep)}</span></span></span></li>
      <li class="s5tr__row s5tr__row--gap"><span class="s5tr__track" aria-hidden="true"></span><span class="s5tr__body"><span class="s5tr__val"><span class="s5tr__stops"><b>${mids.length ? `${mids.length} stop${mids.length === 1 ? '' : 's'}` : nonstop ? 'Nonstop' : 'Direct'}</b>${mids.length ? `<button class="ads-link ads-link--sm linkbtn" type="button" data-a="s5-stops" data-k="${k}" aria-expanded="${!!openStops}">${openStops ? 'Collapse' : 'Expand'}</button>` : ''}</span><span class="s5tr__t">${s5kDur(span)}</span></span></span></li>${mid}
      <li class="s5tr__row s5tr__row--end"><span class="s5tr__track" aria-hidden="true"></span><span class="s5tr__body"><span class="s5tr__lab">Arrives</span><span class="s5tr__val">${stn(q.to)}<span class="s5tr__t">${tm(q.arr)}</span></span></span></li></ol></section>${lay}`;
  }).join('');
  const xb = t.border ? alertBox('info', 'This trip crosses the U.S.–Canada border', 'Customs and immigration inspection happens on the way and can add time. Every traveler needs a valid travel document.', infoLink('s5-border', 'What to expect')) : '';
  const note = delayed ? `<p class="ads-sr-only">This train is running ${t.delay} minutes late.</p>` : '';
  // Figma gallery TD.3: more than one service starts with a Service summary (each service, and each transfer between them)
  const sum = multi ? `<section class="s5ss" aria-labelledby="s5ss-h"><p class="s5ss__h" id="s5ss-h">Service summary</p><ul class="s5ss__list">${segs.map((q, i) => `<li>${ic(q.svc === 'bus' ? 'bus' : 'train', 'ads-icon--sm')}<b>${q.num} ${esc(q.name)}</b><span class="s5ss__n">Service ${i + 1}</span></li>${q.layover ? `<li>${t.self ? ic('trip-interruption', 'ads-icon--sm s5ss__x') : ic('trip-multisegment', 'ads-icon--sm')}<span class="s5ss__c"><b>${esc(q.to.city)}, ${q.to.st}</b>${t.self ? '<span class="s5ss__self">Change stations</span>' : ''}</span><span class="s5ss__n">Transfer ${i + 1}</span></li>` : ''}`).join('')}</ul></section>` : '';
  return `${note}${xb}${sum}${rows}${multi ? `<p class="s5tr__tot ads-sr-only">Total trip time: ${s5kDur(t.dur)}</p>` : ''}`;
}
// Trip details, Amenities tab. Sprint 5 gallery TD.2 (883:42267): a list, each amenity with its icon, name and one line.
// The four amenities and their wording are the gallery's sample content; the real list comes per train from the content source.
const S5_TD_AMEN = [['wifi', 'Wi-Fi', 'Check email and browse the web with free Wi-Fi.'], ['cafe-menu', 'Traditional dining', 'Enjoy chef-prepared meals in the Dining Car.'], ['cafe', 'Café service', 'Stop by the Café to buy a meal, snack or drink.'], ['luggage', 'Checked baggage', 'Check up to two bags for free at select stations.']];
function s5TripAmenities(t, r) {
  const multi = t.segs > 1;
  const segs = multi ? s5Segs(t, r) : [{ name: t.name, num: t.num, svc: t.svc === 'bus' ? 'bus' : 'train' }];
  const rows = items => `<ul class="s5am">${items.map(([i, n, d]) => `<li class="s5am__row"><span class="s5am__t">${ic(i, 'ads-icon--sm')}<b>${n}</b></span><span class="s5am__d">${d}</span></li>`).join('')}</ul>`;
  const forSeg = q => q.svc === 'bus' ? [['luggage', 'Checked baggage', 'Bags travel under the bus. Carry-on bags are always free.']] : S5_TD_AMEN;
  // NMA-1092 (Sprint 7): each service also lists the add-ons it offers, under the same card, and a service with nothing
  // listed says so. Which add-ons a train offers comes from the back end; the names follow the S3P list, the lines are sample content.
  const s7 = typeof s7On === 'function' && s7On(), acelaQ = q => /Acela/.test(q.name);
  const addOns = q => q.svc === 'bus' ? [] : acelaQ(q) ? [['pet', 'Small pets in carriers', 'Bring a small cat or dog in a carrier.'], ['backpack', 'Carry-on golf bags', 'Bring golf clubs as a carry-on.']] : [['pet', 'Small pets in carriers', 'Bring a small cat or dog in a carrier.'], ['luggage-cart', 'Carry-on bicycle', 'Reserve a space for your bike.'], ['backpack', 'Carry-on golf bags', 'Bring golf clubs as a carry-on.']];
  const grp = (l, items) => items.length ? `<p class="s5ss__h s7am__g">${l}</p>${rows(items)}` : '';
  const svcBody = q => { if (!s7) return rows(forSeg(q)); const am = ['van', 'taxi', 'ferry'].includes(q.svc) ? [] : forSeg(q), ad = addOns(q); return am.length || ad.length ? grp('Amenities', am) + grp('Add-ons', ad) : '<p class="s7am__none">No amenities or add-ons are listed for this service.</p>'; };
  // Sprint 5 gallery TD.2 and TD.11 (982:51520, 993:48119): each service has its own bordered card: icon, number and name,
  // "Service n" when the trip has more than one, then its amenities.
  return `<div class="s5fa s5fa--list s5fa--svcs">${segs.map((q, i) => `<section class="s5am-svc" aria-labelledby="s5am-${t.id}-${i}"><h4 class="s5am-svc__h" id="s5am-${t.id}-${i}">${ic(q.svc === 'bus' ? 'bus' : 'train', 'ads-icon--sm')}<b>${q.num} ${esc(q.name)}</b>${multi ? `<span class="s5am-svc__n">Service ${i + 1}</span>` : ''}</h4>${svcBody(q)}</section>`).join('')}</div>`;
}
// ---------- Loading skeletons (Figma 1202:137319 results, 1202:137256 trip details) ----------
// One block: width, height, top, then its side (l, r or c for centered) and inset. Positions are the Figma ones.
const s5Bk = (w, h, top, side = 'l', x = 16, rad = 4) => `<span class="s5sk s5sk--at" style="width:${typeof w === 'number' ? w + 'px' : w};height:${h}px;top:${top}px;border-radius:${rad}px;${side === 'c' ? 'left:0;right:0;margin-inline:auto' : `${side === 'r' ? 'right' : 'left'}:${x}px`}"></span>`;
const s5SkCard = late => { const d = late ? 38 : 0; return `<div class="s5skc" style="height:${230 + d}px"><span class="s5skc__head"></span>${s5Bk(16, 16, 12)}${s5Bk(146, 10, 15, 'l', 36)}${s5Bk(62, 10, 15, 'r')}${s5Bk(58, 9, 56)}${s5Bk(66, 14, 75)}${late ? s5Bk(47, 9, 99) + s5Bk(50, 9, 118) : ''}${s5Bk(94, 9, 99 + d)}${s5Bk(58, 9, 56, 'c')}${s5Bk('calc((100% - 32px) / 3)', 2, 81, 'c', 0, 1)}${s5Bk(58, 9, 56, 'r')}${s5Bk(66, 14, 75, 'r')}${late ? s5Bk(47, 9, 99, 'r') + s5Bk(50, 9, 118, 'r') : ''}${s5Bk(76, 9, 99 + d, 'r')}${s5Bk('calc(50% - 20px)', 88, 124 + d)}${s5Bk('calc(50% - 20px)', 88, 124 + d, 'r')}</div>`; };
const s5ResSkeleton = pay => `<div class="s5skw" role="status" aria-busy="true"><span class="ads-sr-only">Loading trains</span></div>${pay ? `<div class="s5c s5c--pay s5skp" aria-hidden="true">${s5Bk(94, 10, 14.5, 'l', 12)}${s5Bk(130, 10, 31.5, 'l', 12)}${s5Bk(44, 24, 16, 'r', 12, 12)}</div>` : ''}<div class="s5n s5skn" aria-hidden="true">${s5Bk(154, 10, 4, 'l', 0)}${s5Bk(16, 16, 1, 'l', 158, 8)}${s5Bk(56, 8, 29, 'l', 0)}</div><div class="s5v s5v--f1 s5skl" aria-hidden="true">${s5SkCard(true)}${s5SkCard()}${s5SkCard()}</div>`;
SCR.s5trip = (r, ri) => {
  const b = D().booking, leg = r.p.leg === 'ret' ? 'ret' : 'dep', res = s5Trips(b, leg), t = res.list.find(x => x.id === r.p.trip), it = intentOf(b);
  const base = { title: 'Trip details', kind: 'push', backIcon: true, noClose: true, cls: 'pane--s5 pane--s5trip', footCls: 's5tp__foot', offlineText: 'Times might not be up to date. Choosing a fare needs a connection.' };
  snote('Trip Details (Figma 723:33638): opened from the header of a search results card. A loading skeleton (Figma 1202:137256) shows for 1.7 seconds first, once per trip. Route details and amenities come from the back end; sample content.');
  const skel = band => Object.assign(base, { body: `<div class="s5tp s5tp--loading" role="status" aria-busy="true"><span class="ads-sr-only">Loading trip details</span>${band}<div class="s5tp__sktimes" aria-hidden="true">${s5Bk(58, 9, 16, 'l', 20)}${s5Bk(66, 14, 35, 'l', 20)}${s5Bk(110, 9, 59, 'l', 20)}${s5Bk(58, 9, 16, 'c')}${s5Bk(110, 2, 41, 'c', 0, 1)}${s5Bk(58, 9, 16, 'r', 20)}${s5Bk(66, 14, 35, 'r', 20)}${s5Bk(76, 9, 59, 'r', 20)}</div><div class="s5tp__wrap" aria-hidden="true"><span class="s5sk s5sk--card"></span></div></div>`,
    foot: `<span class="s5sk s5sk--cap" aria-hidden="true"></span><span class="s5tp__skbtns" aria-hidden="true"><span class="s5sk s5sk--btn"></span><span class="s5sk s5sk--btn"></span></span>` });
  if (!t) return skel('');
  const all = s5Sorted(res.list), ctx = s5Ctx(b, all), x = s5Parts(t, res, b, ctx);
  const svc = S5_SVC[t.svc], multi = t.segs > 1, delayed = t.status === 'delayed', acela = /Acela/.test(t.name), soldOut = !x.canceled && t.low === Infinity;
  const n0 = String(t.num).split(' + ')[0], nm0 = (t.segNames || [t.name.replace(/, \d trains$/, '')])[0];
  const icon = acela && t.svc !== 'bus' && t.svc !== 'mixed' ? (multi ? 'trip-multiple-acela' : 'route-acela') : svc[0];
  // The train is known from the card that was tapped, so its name shows while the rest loads
  const band = `<p class="s5k__head s5tp__band">${ic(icon)}<span class="s5k__name">${n0} ${esc(nm0)}</span>${multi ? `<span class="s5k__plus">+ ${t.segs - 1} service${t.segs > 2 ? 's' : ''}</span>` : ''}<span class="ads-sr-only">, ${svc[1]}</span></p>`;
  if (!r.u.ready && !r.p.once) return skel(`<div class="s5k${acela ? ' is-acela' : ''} s5tp__head">${band}</div>`);
  const statusTxt = x.canceled ? '<span class="s5k__status s5k__status--error">Canceled</span>' : soldOut ? '<span class="s5k__status s5k__status--info">Sold out</span>' : '';
  const col = (m, st, side) => `<span class="s5k__col s5k__col--${side}"><span class="s5k__date">${s5tpDate(addDays(res.date, Math.floor((m + t.delay) / 1440)))}</span><b class="s5k__time"><span class="ads-sr-only">${side === 'a' ? 'Departs' : 'Arrives'} </span>${s5kTime(m + t.delay)}</b>${delayed ? `<span class="s5k__late"><s class="s5k__was"><span class="ads-sr-only">Scheduled </span>${s5kTime(m)}</s><span class="s5k__delayed">Delayed<span class="ads-sr-only"> by ${t.delay} minutes</span></span></span>` : ''}<span class="s5k__stn">${esc(st.name)}</span></span>`;
  const mid = `<span class="s5k__mid"><span class="s5k__dur">${s5kDur(t.dur)}</span><span class="s5k__arrow" aria-hidden="true">${t.days ? `<span class="s5k__moon">${ic('overnight', 'ads-icon--sm')}</span>` : ''}</span>${multi ? `<span class="s5k__type">${t.segs - 1} transfer${t.segs > 2 ? 's' : ''}</span>` : ''}${t.self ? '<span class="s5k__self">Change stations</span>' : ''}</span>`;
  const tab = s5().dtab === 'services' ? 'services' : 'route', tb = (k, l) => `<button class="ads-tab" type="button" role="tab" id="s5d-${k}" aria-selected="${tab === k}" aria-controls="s5d-panel" tabindex="${tab === k ? 0 : -1}" data-a="s5-dtab" data-v="${k}">${l}</button>`;
  const noteTxt = it === 'pr' ? (b.prType === 'business' ? 'Pass Rider business travel' : 'Retail fares, before your Pass Rider discount') : b.pay === 'points' && ['standard', 'personal'].includes(it) ? 'Prices in points, per traveler, one way' : 'Seat prices are per traveler, one way';
  const disc = x.disc ? `<button class="s5k__callout" type="button" data-a="info" data-topic="s5-disc" data-k="s5disc-${t.id}" aria-label="Discount applicable. About your discounts">${ic('discount', 'ads-icon--sm')}<span>Discount applicable</span></button>` : '';
  const foot = x.canceled || soldOut ? '' : `<p class="s5tp__cap">${noteTxt}</p><div class="s5k s5tp__cos" data-trip="${t.id}">${s5kClasses(x)}</div>${disc}`;
  return Object.assign(base, { foot,
    body: `<div class="s5tp"><div class="s5k${acela ? ' is-acela' : ''} s5tp__head">${band}<div class="s5tp__times">${statusTxt ? `<p class="s5k__tags">${statusTxt}</p>` : ''}<div class="s5k__trip">${col(t.dep, ST[res.from], 'a')}${mid}${col(t.arr, ST[res.to], 'z')}</div></div></div>
      <div class="s5tp__wrap"><div class="s5tp__card"><div class="ads-tabs ads-tabs--fill s5tp__tabs" role="tablist" aria-label="Trip details">${tb('route', 'Route details')}${tb('services', 'Amenities')}</div><div id="s5d-panel" role="tabpanel" aria-labelledby="s5d-${tab}" class="s5tp__panel" tabindex="0">${tab === 'route' ? s5TripRoute(t, res) : s5TripAmenities(t, res)}</div></div></div></div>` });
};
function s5C2Card(t, r, b, ctx, x) {
  const svc = S5_SVC[t.svc], multi = t.segs > 1, delayed = t.status === 'delayed', acela = /Acela/.test(t.name), soldOut = !x.canceled && t.low === Infinity, exp = s5v() === 'f1', open = false;
  const n0 = String(t.num).split(' + ')[0], nm0 = (t.segNames || [t.name.replace(/, \d trains$/, '')])[0];
  const icon = acela && t.svc !== 'bus' && t.svc !== 'mixed' ? (multi ? 'trip-multiple-acela' : 'route-acela') : svc[0];
  // Figma Sprint 5 379:14010 (Trip Card - Final): New train is a flag in the card's top corner, more services read "+ 1 service",
  // and the header ends with a Details link. The whole header is the button, so the link is its visible label.
  const plusTxt = exp ? `+ ${t.segs - 1} service${t.segs > 2 ? 's' : ''}` : '+ additional service';
  // NMA-755 business rules: canceled and fully sold-out trips show no badge, even a new train. A trip with one class sold out keeps it.
  const newOk = t.isNew && !soldOut && !x.canceled;
  const names = `${exp && newOk ? '<span class="s5k__new">New train</span>' : ''}${ic(icon)}<span class="s5k__name">${n0} ${esc(nm0)}</span>${multi ? `<span class="s5k__plus">${plusTxt}</span>` : ''}${!exp && newOk ? '<span class="s5k__new">New train</span>' : ''}`, sr = `${n0} ${esc(nm0)}${multi ? (exp ? ` and ${t.segs - 1} more service${t.segs > 2 ? 's' : ''}` : ` ${plusTxt}`) : ''}, ${svc[1]}`;
  // Concept 1: the header opens the trip details page. Concept 2: it opens the trip details sheet.
  // Design decision (Sprint 5 page SR.30, SR.31; 23 December 2026): a canceled trip, or one with every class sold out, shows its
  // status in the header where the Details link sits, and does not open Trip details. NMA-1093 BR2 needs the matching rewrite.
  const off = exp && (x.canceled || soldOut);
  const head = off ? `<div class="s5k__head s5k__head--page s5k__head--off">${names}<span class="ads-sr-only">, ${svc[1]}. </span><span class="s5k__hstatus s5k__status--${x.canceled ? 'error' : 'info'}">${x.canceled ? 'Canceled' : 'Sold out'}</span></div>`
    : exp ? `<button class="s5k__head s5k__head--page" type="button" data-a="s5-trip-open" data-trip="${t.id}">${names}<span class="ads-sr-only">, ${svc[1]}. </span><span class="s5k__details"><span class="s5k__dt"><span class="ads-sr-only">Trip </span>Details</span>${ic('chevron-right', 'ads-icon--sm')}</span></button>`
    : `<button class="s5k__head s5-details" type="button" data-a="info" data-topic="s5-trip:${t.id}" data-k="s5t-${t.id}" aria-label="${sr}. Trip details">${names}</button>`;
  // Master screen (Figma 538:27680): the badges read as one line (Lowest fare • Fastest • New train) with the status at its end
  // Figma 836:30665 (2 Dec 2026): no Lowest fare, Fastest or New train line on the card; the status stays
  const badges = exp ? [] : [...x.tags.matchAll(/>([^<]+)<\/span>/g)].map(m => m[1]).filter(l => l !== 'Sale').map(l => l === 'Fastest trip' ? 'Fastest' : l);
  const statusTxt = off ? '' : x.canceled ? '<span class="s5k__status s5k__status--error">Canceled</span>' : soldOut ? '<span class="s5k__status s5k__status--info">Sold out</span>' : '';
  const discRow = exp && x.disc && !x.canceled && !soldOut ? `<button class="s5k__callout" type="button" data-a="info" data-topic="s5-disc" data-k="s5disc-${t.id}" aria-label="Discount will be applied to cart: ${esc(x.disc.replace(/<button[\s\S]*$/, '').replace(/<[^>]+>/g, ' ').replace(/Discount pricing/, '').replace(/\s+/g, ' ').trim())}. About your discounts">${ic('discount', 'ads-icon--sm')}<span>Discount will be applied to cart</span></button>` : '';
  const status = discRow ? `<div class="s5k__tags">${discRow}${statusTxt}</div>` : badges.length || statusTxt ? `<p class="s5k__tags">${badges.length ? `<span class="s5k__badges">${badges.map((l, i) => `<span>${i ? '<span aria-hidden="true">• </span>' : ''}${l}${l === 'Fastest' ? '<span class="ads-sr-only"> trip</span>' : ''}</span>`).join('')}</span>` : ''}${statusTxt}</p>` : '';
  const col = (m, st, side) => `<span class="s5k__col s5k__col--${side}"><span class="s5k__date">${(exp ? s5tpDate : s5kDate)(addDays(r.date, Math.floor((m + t.delay) / 1440)))}</span><b class="s5k__time"><span class="ads-sr-only">${side === 'a' ? 'Departs' : 'Arrives'} </span>${s5kTime(m + t.delay)}</b>${delayed ? `<span class="s5k__late"><s class="s5k__was"><span class="ads-sr-only">Scheduled </span>${s5kTime(m)}</s><span class="s5k__delayed">Delayed<span class="ads-sr-only"> by ${t.delay} minutes</span></span></span>` : ''}<span class="s5k__stn">${esc(st.name)}</span></span>`;
  const mid = `<span class="s5k__mid"><span class="s5k__dur">${s5kDur(t.dur)}</span><span class="s5k__arrow${multi && !exp ? ' s5k__arrow--dash' : ''}" aria-hidden="true">${t.days ? `<span class="s5k__moon">${ic('overnight', 'ads-icon--sm')}</span>` : ''}</span>${multi || !exp ? `<span class="s5k__type">${multi ? `${t.segs - 1} transfer${t.segs > 2 ? 's' : ''}` : 'Direct trip'}${t.days ? '<span class="ads-sr-only">, overnight</span>' : ''}</span>` : `<span class="ads-sr-only">Direct trip${t.days ? ', overnight' : ''}</span>`}${exp && t.self && !s5rev() ? '<span class="s5k__self">Change stations</span>' : ''}</span>`;
  const extra = x.flags.replace(/<[^>]+>/g, '|').split('|').filter(l => l && l !== 'Overnight');
  // Class buttons: "from" before each price, the Sale tag in the corner, and the seats left as the back end sends them
  const classes = s5kClasses(x);
  const classes0 = s5ClassNames(x.classes.replace(/<span class="s5-class__price">([\s\S]*?)<\/span>(?=<span class="s5-class__sale"|<span class="s5-class__left"|<\/button>)/g, (m, inner) => { if (/^(Sold out|Not available)$/.test(inner)) return m; const v = inner.replace(/^from /, ''), was = (v.match(/^<s [\s\S]*?<\/s> /) || [''])[0]; return `<span class="s5-class__price${was ? ' s5-class__price--disc' : ''}"><span class="s5-class__from">from </span>${was ? was.replace('<s class="s5-was', '<s class="s5-was s5-class__was') : ''}<span class="s5-class__amt">${v.slice(was.length)}</span></span>`; })
    .replace(/>Sale fare available</g, '>Sale<').replace(/>Only (\d+ (?:seat|room)s? left) at this price</g, '>$1<'));
  const disc = x.disc ? `<button class="s5k__callout" type="button" data-a="info" data-topic="s5-disc" data-k="s5disc-${t.id}" aria-label="Discount applicable: ${esc(x.disc.replace(/<button[\s\S]*$/, '').replace(/<[^>]+>/g, ' ').replace(/Discount pricing/, '').replace(/\s+/g, ' ').trim())}. About your discounts">${ic('discount', 'ads-icon--sm')}<span>Discount applicable</span></button>` : '';
  const cos = x.canceled || soldOut ? '' : `<div class="s5k__cos">${open ? '<p class="s5k__cap">Starting fares, per traveler</p>' : ''}${exp ? '' : disc}${classes}</div>`;

  return `<li class="ads-card s5-trip s5k${x.canceled ? ' is-canceled' : ''}${acela ? ' is-acela' : ''}${open ? ' is-open' : ''}" data-trip="${t.id}">${head}<div class="s5k__main">${status}<div class="s5k__trip">${col(t.dep, ST[r.from], 'a')}${mid}${col(t.arr, ST[r.to], 'z')}</div>${extra.length ? `<p class="ads-sr-only">${extra.filter(l => !(exp && /^Self-transfer/.test(l))).map(esc).join('. ')}</p>` : ''}${open ? s5FigMore(t, r) : ''}${cos}</div></li>`;
}
function s5FigCard(t, r, b, ctx) {
  const x = s5Parts(t, r, b, ctx), v = s5v();
  if (v === 'f1' || v === 'f2') return s5C2Card(t, r, b, ctx, x);
  const svc = S5_SVC[t.svc], multi = t.segs > 1, delayed = t.status === 'delayed', open = v === 'f1' && s5().fopen === t.id;
  const n0 = String(t.num).split(' + ')[0], nm0 = (t.segNames || [t.name.replace(/, \d trains$/, '')])[0];
  const label = v === 'f1' ? `<b>${n0} ${esc(nm0)}</b>${multi ? ' <span class="s5f__plus">+ additional service</span>' : ''}` : `<b>${esc(nm0)} ${n0}${multi ? ' +' : ''}</b>`;
  const sr = `<span class="ads-sr-only">, ${svc[1]}${multi ? `, ${esc(t.name)} ${t.num}` : ''}</span>`;
  const info = `<button class="ads-icon-btn ads-icon-btn--sm s5-details s5f__info" type="button" data-a="info" data-topic="s5-trip:${t.id}" data-k="s5t-${t.id}" aria-label="Details for ${esc(t.name)} ${t.num}">${ic('info-circle', 'ads-icon--sm')}</button>`;
  const status = x.canceled ? '<span class="s5f__canceled">Canceled</span>' : '';
  const head = v === 'f1'
    ? `<button class="s5f__head s5f__head--btn" type="button" data-a="s5f-open" data-trip="${t.id}" aria-expanded="${open}" aria-controls="s5f-more-${t.id}">${ic(svc[0])}<span class="s5f__name">${label}${sr}</span>${ic(open ? 'chevron-up' : 'chevron-down', 'ads-icon--sm s5f__chev')}</button>`
    : `<div class="s5f__head">${v === 'f2' ? ic(/Northeast Regional/.test(nm0) ? 'route-northeast-regional' : svc[0], 'ads-icon--sm') : ''}<span class="s5f__name">${label}${sr}</span>${info}${status}</div>`;
  const attrs = v === 'f1' ? '' : `<p class="s5f__attrs"><span>${ic(svc[0], 'ads-icon--sm')}${t.svc === 'bus' ? 'Bus service' : t.svc === 'mixed' ? 'Train &amp; bus service' : 'Train service'}</span><span>${ic(multi ? 'trip-multisegment' : 'trip-one-way', 'ads-icon--sm')}${multi ? 'Multi-segment trip' : 'Direct trip'}</span>${x.disc ? x.disc.replace(/^<p class="[^"]*">/, '<span class="s5-disc s5f__attrd">').replace(/<\/p>$/, '</span>') : ''}</p>`;
  const tcol = (m, st, side) => `<span class="s5f__col s5f__col--${side}"><span class="s5f__date">${fmtShort(addDays(r.date, Math.floor((m + t.delay) / 1440)))}</span><b class="s5f__time"><span class="ads-sr-only">${side === 'a' ? 'Departs' : 'Arrives'} </span>${s5t(m + t.delay)}</b>${delayed ? `<s class="s5f__was"><span class="ads-sr-only">Scheduled </span>${s5t(m)}</s>` : ''}<span class="s5f__stn">${esc(st.name.length > 22 ? st.city + ', ' + st.st : st.name)}</span></span>`;
  const inds = [...x.tags.matchAll(/>([^<]+)<\/span>/g)].map(m => m[1]).filter(l => l !== 'Sale'), tags = '';
  const classes = s5ClassNames(x.classes.replace(/>Sale fare available</g, '>Sale<').replace(/>Only \d+ (seat|room)s? left at this price</g, '>Few $1s left<'));
  const lay = multi ? s5Segs(t, r).filter(s => s.layover).length : 0;
  const flags = x.flags.replace(/<span class="s5-flag"><span class="ads-icon[^>]*overnight[^>]*><\/span>Overnight<\/span>/, ''); // the moon on the arrow says overnight (Figma)
  const mid = `<span class="s5f__mid"><span class="s5f__arrow" aria-hidden="true">${t.days ? `<span class="s5f__moon">${ic('overnight', 'ads-icon--sm')}</span>` : ''}</span><span class="s5f__dur">${s5dur(t.dur)}</span><span class="s5f__lay">${multi ? `${lay} layover${lay === 1 ? '' : 's'}` : 'Direct'}${t.days ? '<span class="ads-sr-only">, overnight</span>' : ''}</span>${inds.map(l => `<span class="s5f__ind">${l}</span>`).join('')}</span>`;
  const times = `<div class="s5f__times">${tcol(t.dep, ST[r.from], 'a')}${mid}${tcol(t.arr, ST[r.to], 'z')}</div>`;
  // Concepts 2 and 3: a canceled trip is a compact card (name, Canceled, one line of times), as in Figma card options
  const cx = x.canceled && v !== 'f1' ? `<p class="s5f__cx"><span class="s5f__cxt"><span class="ads-sr-only">Scheduled </span>${s5t(t.dep)} – ${s5t(t.arr)}</span><span class="s5f__cxm">${s5dur(t.dur)} · ${multi ? `${t.segs} segments` : 'Direct'}</span></p>` : '';
  const bar = x.canceled ? (v === 'f1' ? '<p class="s5f__bar s5f__bar--error">Canceled</p>' : '') : delayed ? (v === 'f1' ? `<p class="s5f__bar s5f__bar--warn">Delayed ${t.delay} min</p>` : `<p class="s5f__delay">Delayed by ${t.delay} min</p>`) : '';
  // Concept 1 opened: the service summary, then amenities and route details in tabs, with the fares last (Figma 271:15789)
  const more = open ? s5FigMore(t, r) : '';
  const cap = (v === 'f2' || open) && !x.canceled ? `<p class="s5f__cap">Starting fares, per traveler</p>` : '';
  return `<li class="ads-card s5-trip s5f s5f--${v}${x.canceled ? ' is-canceled' : ''}${/Acela/.test(t.name) ? ' is-acela' : ''}${open ? ' is-open' : ''}" data-trip="${t.id}">
    ${head}<div class="s5f__body">${tags}${cx ? cx : `${attrs}${times}`}${flags ? `<span class="s5-trip__flags">${flags}</span>` : ''}${bar}${v === 'f1' ? x.disc : ''}</div>${more}${x.canceled ? '' : `${cap}${classes}`}</li>`;
}
// Trip card. Hierarchy: the price leads (top right, largest), then the times, then trip facts, then the classes.
function s5Card(t, r, b, ctx) {
  const x = s5Parts(t, r, b, ctx);
  return `<li class="ads-card s5-trip${x.canceled ? ' is-canceled' : ''}" data-trip="${t.id}">
    <div class="s5-trip__main">
      ${x.tags || x.badge ? `<span class="s5-trip__badges">${x.tags}${x.badge}</span>` : ''}
      <div class="s5-hero">${x.times}<p class="s5-from">${x.from}</p></div>
      <div class="s5-trip__line"><span class="s5-trip__meta">${x.meta}</span>${x.name}${x.details}</div>
      ${x.flags ? `<span class="s5-trip__flags">${x.flags}</span>` : ''}
    </div>${x.disc}
    ${s5c() === 'c1x' ? '' : x.classes}</li>`;
}
// Concept Update 4: a departure-board row (dense, scannable), expanding in place to the classes
function s5Row(t, r, b, ctx) {
  const x = s5Parts(t, r, b, ctx), open = !!(s5().rows || {})[t.id];
  return `<li class="ads-card s5-row${x.canceled ? ' is-canceled' : ''}${open ? ' is-open' : ''}" data-trip="${t.id}">
    <button class="s5-row__head" type="button" data-a="s5-row" data-trip="${t.id}" id="s5row-${t.id}" aria-expanded="${open}" aria-controls="s5rowb-${t.id}">
      <span class="s5-row__l">${x.times}<span class="s5-row__meta">${x.meta} · ${esc(t.name)} ${t.num}</span>${x.tags || x.badge ? `<span class="s5-trip__badges">${x.tags}${x.badge}</span>` : ''}</span>
      <span class="s5-row__r"><span class="s5-from">${x.from}</span>${ic('chevron-down', 'ads-icon--sm s5-row__chev')}</span>
    </button>
    ${open ? `<div class="s5-row__body" id="s5rowb-${t.id}">${x.flags ? `<span class="s5-trip__flags">${x.flags}</span>` : ''}${x.disc}${x.classes}<div class="s5-row__more">${x.details}</div></div>` : ''}</li>`;
}
A['s5-row'] = t => { const o = s5().rows = s5().rows || {}; o[t.dataset.trip] = !o[t.dataset.trip]; pendingFocus = `#s5row-${t.dataset.trip}`; render(); };
A['s5-jump'] = t => { const o = s5().rows = s5().rows || {}; o[t.dataset.trip] = true; pendingFocus = `#s5row-${t.dataset.trip}`; render(); };
// Concept Update 3: rails by type of trip (direct, multiple trains, with a bus). Each rail keeps the default order.
const S5_RAILS = [['Direct trains', t => t.segs === 1 && t.svc !== 'bus'], ['Multiple trains', t => t.svc === 'trains'], ['Trips with a bus', t => t.svc === 'mixed' || t.svc === 'bus']];

// NMA-760: alerts the back end (AEM) returns for this search. Order: service alerts, then station alerts, then
// passenger service notices, each most recent first. All alerts are listed (no swiping between them), stay while
// they're valid, never block choosing a trip, and open their full text in the app.
// Copy and layout follow Figma "Service & Station Alerts" (1142:91603): the card has the reason and its effective date;
// Read more opens the full notice. Sample content, adapted to the searched route.
const s5AlDate = d => `Effective ${fmtDate(d)}`;
const s5AlSt = c => c === 'PHL' ? '30th Street Station' : ST[c].name;
const s5AlC = c => `${esc(ST[c].city)} (${c})`;
const S5_AL_ABOUT = { PHL: 'William H. Gray III 30th Street Station opened in 1933 on the west bank of the Schuylkill River. Its main concourse has a 95-foot ceiling and tall windows at each end.' };
// A simple drawing of the streets around the station (no map service). Street names only where they're known.
const s5AlMap = c => `<div class="s5-ad__map" role="img" aria-label="Map showing ${esc(ST[c].name)}"><svg viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="m-w" d="M212 -4C206 40 222 84 216 164H262C268 100 250 48 258 -4Z"/><path class="m-b" d="M8 44H98V102H8ZM8 124H98V160H8ZM8 0H98V22H8ZM272 -4H300V22H270ZM271 44H300V102H272Z"/><path class="m-r" d="M-4 33H304M-4 113H304M108 -4V164M54 33V164"/><path class="m-h" d="M190 -4C184 44 202 86 196 164"/><path class="m-t" d="M178 -4C174 44 186 86 182 164"/><rect class="m-s" x="121" y="46" width="48" height="54" rx="2"/>${c === 'PHL' ? '<text x="12" y="38">Arch St</text><text x="12" y="118">Market St</text>' : ''}</svg><span class="s5-ad__pin">${ic('map-pin')}</span></div>`;
const s5AlHead = (h, d) => `<div class="s5-ad__top"><h3 class="s5-ad__h">${h}</h3><p>${s5AlDate(d)}</p></div>`;
function s5AlStation(c, d) {
  const g = geoOf(c), n = esc(s5AlSt(c));
  return `${s5AlHead('Parking garage elevator access unavailable', d)}<p>Due to station renovations, the parking garage elevator at ${n} (${c}) will be out of service for approximately two months beginning October 27.</p><p>During this time, there will be no elevator access between the parking garage and ${n} (${c}). Customers requiring elevator access should use other parking garages in the downtown area until construction is complete.</p><p class="s5-ad__psn">PSN 1026-97</p>`
    + `<div class="s5-ad__top s5-ad__st"><h3 class="s5-ad__h">Arrive in ${esc(ST[c].city)}</h3><p>${S5_AL_ABOUT[c] || esc(`${ST[c].name}${g && g.address ? ` is at ${g.address}.` : ` serves ${ST[c].city}, ${ST[c].st}.`}`)}</p></div>${s5AlMap(c)}<button class="ads-link linkbtn s5-ad__maps" type="button" role="link" data-a="s5-al-maps" data-code="${c}">Open in Maps<span class="ads-sr-only">, opens another app</span>${ic('external', 'ads-icon--sm')}</button>`;
}
function s5AlNotice(o, z, mid, train, d) {
  // Only Northeast Corridor routes have this section: odd train numbers run south, even numbers north
  const A = geoOf(o), B = geoOf(z), sw = !A || !B || B.lat < A.lat, odd = +train.num % 2 ? +train.num : +train.num - 1, no = down => down ? odd : odd + 1, dir = down => down ? 'Southbound' : 'Northbound';
  const dates = '<ul role="list"><li>December 14–16, 20–23 and 27–30</li><li>January 3–6 and 10–13</li></ul>';
  // The part of the route without trains is always between the transfer station and the destination of this search
  const bus = (t, f, to) => `<li><p>Alternate bus transportation will be provided between ${s5AlC(f)} and ${s5AlC(to)}.</p><ul role="list"><li>Local <b>Bus ${3100 + t}</b> will provide service from ${s5AlC(f)} to ${s5AlC(to)}, making all scheduled station stops.</li><li>Express <b>Bus ${3000 + t}</b> will provide direct service from ${s5AlC(f)} to ${s5AlC(to)}.</li></ul></li>`;
  const out = no(sw), back = no(!sw);
  const body = mid ? `<section class="s5-ad__dir"><h4>${dir(sw)}</h4><ul class="s5-ad__l" role="list"><li><p><b>Train ${out}</b> departing ${s5AlC(o)} on the following dates will end its trip in ${s5AlC(mid)} rather than ${s5AlC(z)}:</p>${dates}</li>${bus(out, mid, z)}</ul></section>`
    + `<section class="s5-ad__dir"><h4>${dir(!sw)}</h4><ul class="s5-ad__l" role="list"><li><p><b>Train ${back}</b>, normally operating from ${s5AlC(z)} to ${s5AlC(o)}, will originate at ${s5AlC(mid)} on the following dates:</p>${dates}</li>${bus(back, z, mid)}</ul></section>` : '';
  return `${s5AlHead('Train schedule changes', d)}<p>Due to planned infrastructure improvements, ${esc(train.name)} service between ${s5AlC(o)} and ${s5AlC(z)} will be modified on select dates.</p>${body}<p>Customers are encouraged to consider alternate travel dates to avoid disruptions. Those traveling on affected dates should review their itineraries and visit Amtrak.com for specific ${mid ? 'bus ' : ''}departure and arrival information.</p><p class="s5-ad__psn">PSN 1226-114</p>`;
}
function s5Alerts(res) {
  const o = ST[res.from], d = ST[res.to], via = (res.list.find(t => t.segs > 1 && t.via) || {}).via, at = c => S5_NEC.findIndex(x => x[0] === c), nec = [o, d].every(s => at(s.city) >= 0 || ['BOS', 'PVD', 'NHV', 'STM'].includes(s.code));
  const st = via ? via.code : d.code, mid = via && at(o.city) >= 0 && at(d.city) >= 0 && at(via.city) > Math.min(at(o.city), at(d.city)) && at(via.city) < Math.max(at(o.city), at(d.city)) ? via.code : '';
  const train = res.list.find(t => t.num === '93') || res.list.find(t => t.segs === 1 && /^\d+$/.test(t.num)) || { num: '93', name: 'Train' };
  const where = nec ? 'on the Northeast Corridor' : `between ${o.city} and ${d.city}`, rank = { service: 0, station: 1, notice: 2 };
  // [kind, tone, label, reason, effective date, full text]
  return [
    ['service', 'warning', 'Service alert', `Weather delays ${where}`, '2026-10-28', dt => `${s5AlHead(esc(`Weather delays ${where}`), dt)}<p>Please be advised that ${nec ? 'Northeast Corridor service' : esc(`service ${where}`)} may experience unplanned disruptions caused by high winds or other weather-related conditions.</p><p>If you have already booked travel and your trip is affected, please watch for calls, texts, or emails from Amtrak with important updates regarding your reservation.</p><p class="s5-ad__psn">PSN 1026-91</p>`],
    ['station', 'info', `Station alert · ${st}`, 'Parking garage elevator access unavailable', '2026-10-27', dt => s5AlStation(st, dt)],
    ['notice', 'info', 'Passenger service notice', 'Train schedule changes', '2026-12-14', dt => s5AlNotice(o.code, d.code, mid, train, dt)]
  ].sort((a, b) => rank[a[0]] - rank[b[0]] || (a[4] < b[4] ? 1 : -1));
}
A['s5-al-more'] = () => { s5().alOpen = s5().alOpen === false; pendingFocus = '[data-a="s5-al-more"]'; render(); };
A['s5-al-x'] = t => { (s5().alx || (s5().alx = {}))[t.dataset.k] = 1; pendingFocus = '[data-a="s5-al-x"], [data-a="s5-sf-open"]'; render(); };
A['s5-nof-x'] = () => { s5().nofX = JSON.stringify(s5().filt); pendingFocus = '[data-a="s5-sf-open"]'; render(); };
A['s5-alert'] = t => s5rev() ? toast('Alert details are part of Sprint 6', 'info') : openInfo(`s5-alert:${t.dataset.i}`, `[data-a="s5-alert"][data-i="${t.dataset.i}"]`);
{ const base = infoTopic; infoTopic = function (topic) { if (!topic.startsWith('s5-alert:')) return base(topic); const a = s5Alerts(s5Trips(D().booking, s5Leg()))[+topic.split(':')[1]]; return { title: a[2], dlg: true, cls: 'info-sheet--alert', body: () => { snote('NMA-760: sample alerts. Alerts, their full text and when they expire come from the back end (AEM).'); return `<div class="s5-ad">${a[5](a[4])}</div>`; } }; }; }
A['s5-al-maps'] = t => { nav().native = { kind: 'web', title: `Opens ${ST[t.dataset.code].name} in your maps app`, note: 'In the app, this link opens the device’s maps app at the station.', back: '[data-a="s5-al-maps"]' }; pendingFocus = '.native [data-native]'; render(); };

// ---------- Results screen ----------
SCR.handoff = (r, ri) => {
  if (s5rev() && !D().signedIn && D().booking.pay === 'points') D().booking.pay = 'cash'; // Sprint 5 review: a guest's results are in dollars
  const b = D().booking, leg = r.p.leg === 'ret' ? 'ret' : 'dep', res = s5Trips(b, leg), all = s5Sorted(res.list), list = s5Filtered(all, s5().filt), nf = s5FiltCount(s5().filt), it = intentOf(b), rt = b.trip === 'rt';
  ref('748', '1094', '1096', '759', '1098', '1095', '755', '761', '758', '762', '760', '1093', '1140', '764', '975', '1109', '756');
  const open = all.filter(t => t.status !== 'canceled' && t.low !== Infinity);
  const tagsOn = all.length > 1; // NMA-755 AC5: one result shows no Lowest fare or Fastest trip
  const prBiz = it === 'pr' && b.prType === 'business', pts = b.pay === 'points' && ['standard', 'personal'].includes(it);
  const ctx = { tags: tagsOn, low: tagsOn && !prBiz ? Math.min(...open.map(t => t.low)) : null, fast: tagsOn ? Math.min(...open.map(t => t.dur)) : null, sale: it !== 'pr', // NMA-755: no Lowest fare on Pass Rider business; no Sale for Pass Rider
    // NMA-761 AC#3 / NMA-764: promo codes and coupons don't apply to points; passenger discounts do
    disc: s5DiscList(b, pts).map(x => x[0]).join(', '), discN: s5DiscList(b, pts).length };
  const cart = D().cart || [], inCart = cart.some(x => x.label === `${stLabel(b.from)} → ${stLabel(b.to)}, ${fmtShort(b.dep)}`);
  snote('Sprint 5 and Sprint 6 search results, updated to the Jira stories as of 2026-12-04. Sprint 6 is in scope. Ready for Design and built: NMA-748, 1094, 1096 (also TripLink/corporate), 759, 1098 (not Pass Rider), 1095, 755 (with New train), 761, 758 (sort and filter), 762 (low inventory), 760 (alerts), 1093 (route details), 1140 (Pass Rider), 764 (discounts named on the card). Sprint 6, assigned to VK and approved: NMA-1109 round trip (approved 2026-11-30: Departure then Return, and a same-day return leaves at least 45 minutes after the departure arrives), NMA-756 class comparison (approved 2026-12-03: Compare classes on results), NMA-1097 fare types (entry point now Choose a fare; not for Pass Rider) and NMA-975 (sign in from results, keeping the search; offline shows a message). Sprint 6 Accommodations, approved 2026-12-04 and built: NMA-1772 (a class opens Accommodations), 1712, 1713, 1819, 1714, 1715, 1716, 1717, 773, 1091, 705 (points balance), 691 (sign in to use points), 1815 and 1836. Still tagged Sprint 6, not yet designed: 1092 services, 757 fare hold, 1281, 1449. Cancelled: NMA-1105, 1138, 1141 and 1169.');
  snote('Open points: NMA-755 Sale badge placement (trip and class here) and who flags badges (the back end, per the story). NMA-1093 label for the time between segments (“Connection” here). NMA-759 “assistance not available” moved to NMA-620 (Sprint 7). Buy Points (NMA-705, Sprint 6): 100-point Points + Cash and 400-point full-redemption minimums; nothing designed yet.');
  snote('NMA-748 AC#4: canceled trains come back today only for the agent channel, so showing them needs a back-end change request. The prototype shows one. Choosing a fare is the exit of this sprint: “Add to cart” stays simulated.');
  if (s5dm() === 'static' && s5CartMode(b)) snote('Full price on cards, strikethrough by the price, no drawer (prototype control): the same as the price drawer concept, but nothing opens. The price beside Continue shows the full price struck through and the price with savings; nothing sits above it. On a round trip, the return’s results show one “Trip total so far” line, and Choose a fare for the return shows the trip total once beside Continue, with no expanding totals. There is no itemized breakdown in this concept.');
  else if (s5CartMode(b)) snote('Full price on cards, savings in the price drawer (director’s direction, prototype control): search results and the fare and room options show full prices with no strikethrough, and keep the “Discount will be applied to cart” line where a traveler discount or code applies. On Choose a fare, a “Savings applied” drawer above the price opens a breakdown: each traveler type with its discount, any code, and the Total with the full price struck through. The price beside Continue is that total, and the cart holds it. Conflict to resolve: NMA-1098 says room prices already include discounts; here rooms are full price on cards.');
  if (s5dm() === 'summary' && s5Rules(b)) snote('Full price with a price breakdown (prototype control): nothing is struck through. Search results and the fare options show full prices. Choose a fare adds a price breakdown for the selected fare, one line per traveler type with its discount (or the rooms and each room discount), and the price footer is the breakdown’s total. The discount rules are the same as the strikethrough option. Conflict to resolve: NMA-1098 says room prices already include discounts.');
  else if (s5Rules(b)) snote(`Discount pricing by traveler type (design exploration, prototype control${s5dm() === 'rooms' ? ', rooms only: seat prices are unchanged' : ''}): `+'prices show the full price struck through and the price after each traveler’s discount, by class, from the passenger type matrix. Seats: Child 50% Coach and Acela Business, 10% non-Acela Business and Acela First; Senior 10%; lap infants free; Adult, Young adult and Youth none (Cascades and Downeaster exceptions). Rooms: each eligible traveler takes 5% (Child or Senior) off one room’s price, so 2 children in a Family Room is 10% off one room. Military, RPA, PWD and Companion use a sample 10% on seats and nothing on rooms: not in the matrix, to confirm. One discount per traveler: the higher of their traveler-type rate and the discount chosen for them. Sale fares are discounted too. Multi-segment trips are discounted segment by segment, at each segment’s class and train. Choose a fare shows a price breakdown. A coupon or promo code is taken after the traveler discounts, on top of them: a percentage of the discounted price, dollars off, or the lowest-priced paying traveler free; a code limited to a class or train gives nothing elsewhere. Not included: codes on multi-segment trips. Conflict to resolve: NMA-1098 says seat prices are shown before discounts and room prices with discounts included. Amounts come from the back end.');
  if (s5DrawerV() && s5CartMode(b)) snote('Minicart user test (prototype control “Savings drawer”): cards show full prices. On Fare selection, V1 opens from the trip total and shows each traveler’s price with their discounts; V2 opens from the total savings and shows only the savings. With no discount, neither has a drawer. Each discount is rounded up to a whole dollar.');
  if (s5dm() === 'strike') snote('Discount pricing concept (design exploration): with one traveler, seat prices show the full price struck through and the price with the applied promo code or coupon, or the traveler’s discount type. Codes don’t apply in points, so points show only a traveler discount. More than one traveler keeps the current pattern (“applies” on the card, prices before discounts). Rooms already include discounts (NMA-1098). Conflict to resolve: NMA-1098 says seat prices are shown before discounts. Discount amounts are sample values from the back end.');
  if (s5c() === 'c1') snote('Concept Update 1 (selected direction, 2026-11-20): “Compare classes” on results compares seat, legroom, food and drink, lounge, boarding and points for each class, plus the private room types. It is now NMA-756 (approved 2026-12-03), which replaces the cancelled NMA-1169. Fare types are compared on Choose a fare, which matches NMA-1097’s new entry point (the Accommodations screen). Concepts 3 and 4 use the same Compare classes link.');
  if (it === 'pr') snote('NMA-1140 (Ready for Design): Business travel shows $0 for every class offered; Leisure shows retail fares, with the Pass Rider policy behind the info button. Within 1 hour of departure the back end returns the discounted fare. Classes offered (for example no Acela First on business travel) come from the back end.');
  if (it === 'corporate') snote('NMA-1096 now covers TripLink (NMA-1141 cancelled): the back end returns the corporate fare for each class; the card is the same as for regular travelers.');
  // The route, date, travelers and number of trains sit in the header (NMA-748 AC1); the body starts with the trips
  const navTitle = `${ST[res.from].code} ${ST[res.from].city} → ${ST[res.to].code} ${ST[res.to].city}`;
  const navSub = `${leg === 'ret' ? 'Return' : 'Departure'} · ${fmtShort(res.date)} · ${esc(s5Travelers(b))} · <span id="s5-count">${all.length} ${all.some(t => t.svc !== 'train' && t.svc !== 'trains') ? 'trip' : 'train'}${all.length === 1 ? '' : 's'}</span>`;
  const sd = leg === 'ret' && res.sameDay, sdArr = sd && s5time(sd.arr), sdOut = sd && `${esc(sd.out.name)} ${sd.out.num}`;
  const sdNote = sd && all.length ? `<p class="ads-body-small s5-sameday" role="note">${ic('clock', 'ads-icon--sm')}<span>Same-day return: showing trains that leave at least ${S5_RT_BUFFER} minutes after your departure arrives at ${sdArr}.${all.length < sd.total ? ` ${sd.total - all.length} earlier ${sd.total - all.length === 1 ? 'train isn’t' : 'trains aren’t'} shown.` : ''}</span></p>` : '';
  const head = rt ? `<div class="s5-head"><p class="s5-head__step">Step ${leg === 'ret' ? 2 : 1} of 2: choose your ${leg === 'ret' ? 'return' : 'departure'} ${s5s6('NMA-1109')}</p>${sdNote}</div>` : '';
  const tools = `<div class="s5-tools"><p class="s5-tools__note">${pts ? `Prices in points, per traveler, one way${s5Disc(b) ? `, with ${esc(s5Disc(b).label)}` : ''}` : s5Disc(b) ? `Seat prices include ${esc(s5Disc(b).label)}, one way` : it === 'pr' ? (b.prType === 'business' ? 'Pass Rider business travel' : 'Retail fares, before your Pass Rider discount') : 'Seat prices are per traveler, one way'} ${it === 'pr' ? `<button class="ads-icon-btn ads-icon-btn--sm" type="button" data-a="info" data-topic="s5-prpolicy" aria-label="Pass Rider pricing">${ic('info-circle', 'ads-icon--sm')}</button>` : `<button class="ads-icon-btn ads-icon-btn--sm" type="button" data-a="info" data-topic="s5-pricing" aria-label="How prices are shown">${ic('info-circle', 'ads-icon--sm')}</button>`}</p>
    <div class="s5-tools__links">${infoLink('s5-classes', 'Compare classes')}${all.length > 1 ? `<button class="ads-link ads-link--sm linkbtn" type="button" data-a="s5-sf-open" aria-label="Sort and filter${nf ? ` ${nf}` : ''}. Sorted by ${S5_SORTS[s5().sort][0]}${nf ? `, ${nf} filter${nf === 1 ? '' : 's'} on` : ''}">Sort and filter${nf ? ` <span class="ads-badge ads-badge--info s5-sf__n">${nf}</span>` : ''}</button>` : ''}</div>
    ${nf && list.length ? `<p class="s5-sf__shown" role="status">Showing ${list.length} of ${all.length} trains · sorted by ${S5_SORTS[s5().sort][0].toLowerCase()}</p>` : ''}
    <p class="s5-proposed">${[s5Disc(b) ? ['Discount pricing', 'strikethrough'] : null, s5c() === 'c1' ? (s5v() === 'legacy' ? ['Concept Update 1', 'compare classes'] : null) : s5c() === 'c3' ? ['Concept Update 3', 'rails'] : s5c() === 'c4' ? ['Concept Update 4', 'departure board'] : null].filter(Boolean).map(([id, l]) => `<span class="ads-lock s5-tag">Proposed · ${id} ${l}</span>`).join('')}</p></div>`;
  const border = res.border ? alertBox('info', 'This trip crosses the U.S.–<br class="s5-br">Canada border', 'Customs and immigration inspection happens on the way and can add time. Every traveler needs a valid travel document.', infoLink('s5-border', 'What to expect')).replace('<div class="ads-alert ', '<div data-noclose class="ads-alert ') : '';
  const ptsCode = pts && b.code && b.codeState !== 'ineligible' ? alertBox('info', '', 'Promo codes and coupons don’t apply to points. Passenger discounts still apply.') : '';
  const noAssist = b.s5NoAssist ? alertBox('warning', 'Searching without your assistance request', `The assistance you asked for isn’t available at ${esc(ST[b.from].name)}. You chose to continue without it.`) : '';
  const allSold = all.length && !all.some(t => t.low !== Infinity && t.status !== 'canceled') ? alertBox('info', 'Every train is sold out', 'You can still see the full schedule. Go back to try another date.') : '';
  // Figma Master Screens (Service and Station Alerts): each alert is an ADS Alert banner with its type, the reason, the effective date and Read more.
  // Closing one hides it for this search (session only); the alert itself still comes from the back end.
  const s5Al = (tone, title, text, link, x) => `<li class="s5-al s5-al--${tone}"><span class="s5-al__ic">${ic(tone === 'warning' ? 'alert-triangle' : 'info-circle')}</span><span class="s5-al__c"><b class="s5-al__t">${title}</b><span class="s5-al__b">${text}</span>${link}</span>${x}</li>`;
  const alX = s5().alx || (s5().alx = {});
  // Sprint 5 gallery SR.7 (872:43010): a white panel under the header. The first alert shows; the rest sit under a
  // "More trip alerts (n)" row that opens and closes (open by default, as drawn). Alerts are not dismissible here.
  const alRow = ([[, tone, type, title, date], i]) => s5Al(tone, `<span class="s5-alert__type">${esc(type)}</span>`, `${esc(title)}<br>${s5AlDate(date)}`, `<button class="ads-link linkbtn s5-al__l" type="button" data-a="s5-alert" data-i="${i}" aria-label="Read more about ${esc(title)}">Read more</button>`, '');
  let alerts = s5().outcome === 'alerts' ? (() => { const al = s5Alerts(res).map((a, i) => [a, i]); if (!al.length) return ''; const open = s5().alOpen !== false, rest = al.slice(1);
    return `<section class="s5-alerts s5-alerts--panel" aria-labelledby="s5-alerts-h"><h3 class="ads-sr-only" id="s5-alerts-h">${al.length} alert${al.length === 1 ? '' : 's'} for this trip</h3><ul class="s5-alerts__list">${alRow(al[0])}</ul>${rest.length ? `<button class="s5-almore" type="button" data-a="s5-al-more" aria-expanded="${open}" aria-controls="s5-al-rest"><span>More trip alerts (${rest.length})</span>${ic(open ? 'chevron-up' : 'chevron-down', 'ads-icon--sm')}</button>${open ? `<ul class="s5-alerts__list s5-alerts__rest" id="s5-al-rest">${rest.map(alRow).join('')}</ul>` : ''}` : ''}</section>`; })() : '';
  const added = inCart ? `<p class="ads-helper ads-helper--success cartdemo" role="status">${ic('check-circle', 'ads-icon--sm')}<span>In your cart</span></p>` : '';
  const details = `<details class="ads-accordion ads-accordion--sm s5-search" open><summary>Search details${ic('chevron-down')}</summary><div class="ads-accordion__panel"><dl class="handoff__list"><dt>Route</dt><dd>${stLabel(b.from)} → ${stLabel(b.to)}</dd><dt>Trip</dt><dd>${rt ? 'Round-trip' : 'One-way'}</dd><dt>Depart</dt><dd>${fmtWeekday(b.dep)}, ${fmtDate(b.dep)}</dd>${rt ? `<dt>Return</dt><dd>${fmtWeekday(b.ret)}, ${fmtDate(b.ret)}</dd>` : ''}${handoffExtra(b)}<dt>Assistance</dt><dd>${b.s5NoAssist ? 'Not included in this search' : b.assistOn && travelerList(b).some(t => assistCat(b, t.key)) ? travelerList(b).filter(t => assistCat(b, t.key)).map(t => `${esc(t.label)}: ${esc(assistSummaryItems(assistRec(b, t.key).m).join(' · '))}`).join('<br>') : 'None requested'}</dd></dl></div></details>`;
  const figV = s5c() === 'c1' && (s5v() === 'f1' || s5v() === 'f2') ? s5v() : '';
  const foot = s5rev() ? '' : s5Drawer(b, leg, null, !!figV);
  let trips;
  if (s5c() === 'c3') {
    snote('Concept Update 3 (selected direction, 2026-11-20): the trips are grouped into rails by type of trip: direct trains, then multiple trains, then trips with a bus. Each rail scrolls sideways and keeps the default order (NMA-748 AC#6), so the most direct trips still come first. Every trip is still shown, with the same card, badges and classes.');
    trips = S5_RAILS.map(([h, f], i) => { const ts = list.filter(f); return ts.length ? `<section class="s5-rail" aria-labelledby="s5rail-${i}"><h3 class="s5-rail__h" id="s5rail-${i}">${h} <span class="s5-rail__n">${ts.length}</span></h3><ul class="s5-rail__list" tabindex="0" aria-label="${h}, ${ts.length} trip${ts.length === 1 ? '' : 's'}. Scroll sideways for more.">${ts.map(t => s5Card(t, res, b, ctx)).join('')}</ul></section>` : ''; }).join('');
  } else if (s5c() === 'c4') {
    snote('Concept Update 4 (selected direction, 2026-11-20): a departure board. Each trip is one dense row (times, duration, train and its lowest price, with its badges) that opens in place to the classes. “Jump to” chips open the lowest-fare, fastest and earliest trip without reordering the list, so the default order (NMA-748 AC#6) holds.');
    const shown = open.filter(t => list.includes(t)), earliest = shown.length ? [...shown].sort((a, c) => (a.dep + a.delay) - (c.dep + c.delay))[0] : null, lowT = ctx.low != null ? shown.find(t => t.low === ctx.low) : null, fastT = ctx.fast != null ? shown.find(t => t.dur === ctx.fast) : null;
    const chip = (t, l) => t ? `<button class="ads-btn ads-btn--secondary ads-btn--sm s5-jump" type="button" data-a="s5-jump" data-trip="${t.id}">${l} · ${s5time(t.dep + t.delay)}</button>` : '';
    const chips = [chip(lowT, 'Lowest fare'), chip(fastT, 'Fastest trip'), chip(earliest, 'Earliest')].join('');
    trips = `${chips ? `<div class="s5-jumps" role="group" aria-label="Jump to a trip"><span class="s5-jumps__l">Jump to</span>${chips}</div>` : ''}<ul class="s5-list s5-board" aria-labelledby="s5-count">${list.map(t => s5Row(t, res, b, ctx)).join('')}</ul>`;
  } else if (s5v() !== 'legacy') {
    snote('Search results design from Figma (Sprint 5 file), Concept 1: condensed cards with a tinted service header; a card opens in place to its service summary, amenities and route, with Filter in the header and Compare classes, Sort and Pay with points above the list. Concept 1 is the design going forward; Concept 2 is no longer offered. Kept from the stories where Figma is silent or differs: Lowest fare, Fastest trip, Sale and New train badges (NMA-755), the urgency signal per class (NMA-762, as Figma’s “Few seats left”; the count stays in the button’s accessible name), named discounts (NMA-764), self-transfer and border flags (NMA-1094, 1095), and prices per traveler (NMA-1098).');
    trips = `<div class="s5v s5v--${s5v()}"><ul class="s5-list" aria-labelledby="s5-count">${list.map(t => s5FigCard(t, res, b, ctx)).join('')}</ul></div>`;
  } else trips = `<ul class="s5-list" aria-labelledby="s5-count">${list.map(t => s5Card(t, res, b, ctx)).join('')}</ul>`;
  // NMA-758: filters that match nothing say so, with a way back
  // NMA-1109 AC#3: the chosen departure leaves no same-day return. Say why and offer the two ways out.
  if (sd && !all.length) trips = `<div class="s5-nofilt s5-noret" role="status"><p class="ads-body"><b>No return trains after your departure arrives</b></p><p class="ads-body-small">${sdOut} arrives in ${esc(ST[res.to].city)} at ${sdArr}${sd.out.days ? ' the next day' : ''}. A same-day return has to leave at least ${S5_RT_BUFFER} minutes later, and no train on ${fmtShort(res.date)} does.</p><div class="s5-noret__acts"><button class="ads-btn ads-btn--primary ads-btn--sm" type="button" data-a="s5-outagain">Choose another departure</button><button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-a="s5-edit">Change return date</button></div></div>`;
  if (!list.length && all.length) {
    const fk = JSON.stringify(s5().filt);
    if (figV === 'f1') trips = `<div class="s5-empty" role="status"><p class="s5-empty__t">No trains match your filters</p><p class="s5-empty__b">Try fewer filters to see more trains.</p><button class="ads-link ads-link--sm linkbtn s5-empty__l" type="button" data-a="s5-sf-reset">Clear filters</button></div>`;
    else trips = `<div class="s5-nofilt" role="status"><p class="ads-body"><b>No trains match your filters</b></p><p class="ads-body-small">Try fewer filters to see more trains.</p><button class="ads-btn ads-btn--secondary ads-btn--sm" type="button" data-a="s5-sf-reset">Clear filters</button></div>`;
  }
  // Figma header action: Concept 1 has an options menu (sort, filter, compare, pricing); Concept 2 has Filter with its count
  // Figma "Filter options". Concept 1 (Option 1): Filter in the header; Compare classes, Sort by and Pay with in a card.
  // Concept 2 (Option 2): Filters and Sort in a bar that stays in view, removable filter chips, then Pay with and Compare classes.
  let trail = '', figTools = '';
  if (figV) {
    const many = all.length > 1, f = s5().filt, sortK = s5().sort;
    const noteTxt = pts ? `Prices in points, per traveler, one way${s5Disc(b) ? `, with ${esc(s5Disc(b).label)}` : ''}` : s5Disc(b) ? `Seat prices include ${esc(s5Disc(b).label)}, one way` : it === 'pr' ? (b.prType === 'business' ? 'Pass Rider business travel' : 'Retail fares, before your Pass Rider discount') : figV === 'f1' ? `One-way price per traveler.${s5LaterNote(b, all, pts) ? ' Discounts applied later.' : ''}` : 'Seat prices are per traveler, one way';
    const noteBtn = `<button class="ads-icon-btn ads-icon-btn--sm s5n__i" type="button" data-a="info" data-topic="${it === 'pr' ? 's5-prpolicy' : 's5-pricing'}" aria-label="${it === 'pr' ? 'Pass Rider pricing' : 'How prices are shown'}">${ic('info-circle', 'ads-icon--sm')}</button>`;
    const note = `<p class="s5n"><span class="s5n__t">${noteTxt}${noteBtn}</span><span class="s5n__n" role="status">${list.length} result${list.length === 1 ? '' : 's'}</span></p>`;
    const member = D().signedIn, paySub = b.code && b.pay !== 'points' ? 'Promo codes and coupons don’t apply to points.' : member ? `${s6Bal().toLocaleString('en-US')} points available` : `${S5_PTS_SIGNIN} after you choose a fare to use points.`;
    const pay = s5PtsOk(b) ? `<div class="s5pw"><span class="s5pw__t"><span class="s5pw__l" id="s5pw-l">Pay with points</span><span class="s5pw__s" id="s5pw-s">${paySub}</span></span><label class="ads-switch s5pw__sw"><input type="checkbox" id="s5-points" data-a="s5-points" aria-label="Pay with points" aria-describedby="s5pw-s" ${b.pay === 'points' ? 'checked' : ''}><span class="ads-switch__track"></span></label></div>` : '';
    const cmp = `<button class="ads-link ads-link--sm linkbtn s5c__link" type="button" data-a="info" data-topic="s5-classes" data-k="s5-classes">Compare classes</button>`;
    const sortL = l => many ? `<button class="ads-link ads-link--sm linkbtn s5c__link" type="button" data-a="s5-sortby-open" aria-haspopup="dialog">${l}</button>` : '';
    if (figV === 'f1') {
      // Edit goes back to the completed Fare Finder; Compare classes and Sort & filter sit in a band under the header
      trail = S5_CLOSE_BTN;
      const sf = many ? `<button class="ads-link linkbtn s5fh__link" type="button" data-a="s5-sf-open" aria-haspopup="dialog" aria-label="Sort and filter${nf ? ` (${nf}), ${nf} filter${nf === 1 ? '' : 's'} on` : ''}">Sort and filter${nf ? ` (${nf})` : ''}</button>` : '';
      figTools = `<div class="s5fh"><button class="ads-link linkbtn s5fh__link" type="button" data-a="info" data-topic="s5-classes" data-k="s5-classes">Compare classes</button>${sf}</div>${pay ? `<div class="s5c s5c--pay">${pay}</div>` : ''}${note}`;
    } else {
      const chips = [...f.tod.map(v => ['tod', v, S5_TOD.find(y => y[0] === v)[1]]), ...f.route.map(v => ['route', v, v]), ...f.cls.map(v => ['cls', v, s5ClsName(v)]), ...f.add.map(v => ['add', v, v])];
      const bar = many ? `<div class="s5b"><button class="ads-link ads-link--sm linkbtn s5c__link" type="button" data-a="s5-filt-open" aria-haspopup="dialog">Filters${nf ? ` (${nf} selected)` : ''}</button>${sortL(`Sort: ${S5_SORT_SHORT[sortK]}`)}</div>` : '';
      figTools = `${bar}${chips.length ? `<ul class="s5chips" aria-label="Filters on">${chips.map(([g, v, l]) => `<li><button class="s5chip" type="button" data-a="s5-chip" data-g="${g}" data-v="${esc(v)}" aria-label="Remove filter: ${esc(l)}"><span>${esc(l)}</span>${ic('close-circle', 'ads-icon--sm')}</button></li>`).join('')}</ul>` : ''}${pay}<p class="s5c__alone">${cmp}</p>${note}`;
    }
  }
  // Concept 1 header (Figma): station codes only beside the Filter button; the count of trains moves to the results line
  const figTitle = figV === 'f1' ? `${ST[res.from].code} → ${ST[res.to].code}` : navTitle, figSub = figV === 'f1' ? `${leg === 'ret' ? 'Return' : 'Departure'} · ${s5tpDate(res.date)} · ${s5Plural(travelerList(b).length, 'traveler')}<span class="ads-sr-only" id="s5-count"> · ${all.length} ${all.some(t => t.svc !== 'train' && t.svc !== 'trains') ? 'trip' : 'train'}${all.length === 1 ? '' : 's'}</span>` : figV ? navSub.replace(/ · <span id="s5-count">/, '<span class="ads-sr-only" id="s5-count"> · ') : navSub;
  // Figma 1202:137319: after Find trains the header and links are live and the list is a skeleton until the trains arrive
  if (r.p.load && !r.u.ready && figV === 'f1') return { title: figTitle, titleSub: figSub, trail, titleBtn: S5_PILL, kind: 'push', backIcon: true, cls: 'pane--s5 pane--s5res pane--s5pill', offlineText: 'You can view these trains. Choosing a fare needs a connection.', foot: '', footCls: '', body: `${figTools.slice(0, figTools.indexOf('</div>') + 6).replace('<div class="s5fh"', '<div inert class="s5fh"')}${s5ResSkeleton(figTools.includes('s5c--pay'))}` };
  return { title: figTitle, titleSub: figSub, trail, titleBtn: figV === 'f1' ? S5_PILL : null, kind: 'push', backIcon: true, cls: figV === 'f1' ? 'pane--s5 pane--s5res pane--s5pill' : 'pane--s5', offlineText: 'You can view these trains. Choosing a fare needs a connection.', foot, footCls: foot ? 'ads-actionfooter' : '',
    body: `<h3 class="ads-sr-only">Search results</h3>${figV === 'f2' ? figTools : ''}${figV === 'f1' ? figTools.slice(0, figTools.indexOf('</div>') + 6) : ''}${head}${added}${alerts}${ptsCode}${noAssist}${border}${allSold}${figV === 'f1' ? figTools.slice(figTools.indexOf('</div>') + 6) : figV ? '' : tools}${trips}${figV === 'f1' ? '' : details}` };
};
// Trip details open in the info sheet: route the "s5-trip:<id>" topic
{ const base = infoTopic; infoTopic = function (topic) { return topic.startsWith('s5-trip:') ? s5Details(topic.split(':')[1]) : base(topic); }; }

// Choosing a class: offline can't continue (NMA-748); round-trip goes on to the return (proposed); otherwise the simulated cart
{ const add = A['cart-add'];
  A['cart-add'] = (t, ri) => {
    if (!t.dataset.trip) return add(t, ri);
    if (V().net === 'offline') { toast('You’re offline. Connect to choose a fare.', 'error'); return; }
    // NMA-757 (proposed): fares are held for 30 minutes with no visible timer; the hold resets when the booking changes.
    // When it has run out, Continue refreshes prices and seats before anything goes in the cart.
    // NMA-757: the hold is created here, when the customer continues with a fare in the cart, and not before (sprint7.js).
    // An expired hold (the “Fare hold expired” outcome) is reported at the next step that needs it.
    const b = D().booking, sh = sheet(), top = sh.stack[sh.stack.length - 1];
    const leg = top.p.leg === 'ret' ? 'ret' : 'dep', sel = D().s5sel = D().s5sel || {};
    const next = { trip: t.dataset.trip, cls: t.dataset.cls, fare: t.dataset.fare, combo: t.dataset.combo != null ? +t.dataset.combo : null, rtype: t.dataset.rtype || null };
    if (typeof s7HoldCreate === 'function' && !s7HoldCreate(leg, leg === 'dep' && !!sel.dep && JSON.stringify(sel.dep) !== JSON.stringify(next))) return;
    if (leg === 'dep' && sel.dep && JSON.stringify(sel.dep) !== JSON.stringify(next)) D().s7seats = null;
    sel[leg] = next;
    if (b.trip === 'rt' && leg !== 'ret') { push('handoff', { leg: 'ret', out: t.dataset.trip }, sh.stack.length - 1); return; }
    add(t, ri); push(typeof s7On === 'function' && s7On() ? 's7trav' : 's5sum', {}, sh.stack.length - 1);
  }; }

// ---------- Find trains: unsuccessful outcomes (NMA-759) ----------
// "Wed, Oct. 28": the short date with a period after an abbreviated month (Figma SE.1)
const s5DotDate = d => fmtShort(d).replace(/^(\w+, )(Jan|Feb|Aug|Sep|Oct|Nov|Dec) /, '$1$2. ');
function s5Go(ri) {
  const b = D().booking, o = s5().outcome, back = '[data-a="find-trains"]', rt = b.trip === 'rt';
  b.s5NoAssist = false; s5().sort = 'dep'; s5().filt = s5NoFilt(); s5().draft = null; s5().holdDone = false;
  // The results skeleton shows once for a search. Going back and tapping Find trains with nothing changed skips it; changing
  // the search or closing the booking brings it back.
  const go = () => {
    D().s5sel = {}; const sh = sheet(), k = JSON.stringify([b, o]), first = sh.s5Loaded !== k;
    push('handoff', first ? { load: true } : {}, +ri); if (!first) return;
    sh.s5Opened = []; const r = sh.stack[sh.stack.length - 1];
    setTimeout(() => { r.u.ready = true; sh.s5Loaded = k; if (nav().sheet === sh && sh.stack.includes(r)) { pendingFocus = null; render(); } }, S5_TRIP_LOAD);
  };
  const caOnly = ST[b.from] && ST[b.to] && ST[b.from].country === 'CA' && ST[b.to].country === 'CA';
  if (o === 'noroute' || caOnly) { ref('759'); dialog({ title: 'No trains between these stations', body: `We don’t have service from ${esc(ST[b.from].city)} to ${esc(ST[b.to].city)}.${caOnly ? ' Amtrak trains to Canada start or end in the U.S.' : ''} Try a different station nearby.`, returnFocus: back, actions: [['Change stations', 'primary', null]] }); return; }
  if (o === 'nodate-both' && rt) {
    ref('759'); const nd = addDays(b.dep, 2), nr = addDays(b.ret < nd ? nd : b.ret, 2);
    dialog({ title: 'No trains on your dates', body: `This route doesn’t run on ${fmtShort(b.dep)} or ${fmtShort(b.ret)}. The next trains leave on ${fmtShort(nd)} and return on ${fmtShort(nr)}.`, returnFocus: back,
      actions: [['See next available trains', 'primary', () => { b.dep = nd; b.ret = nr; go(); }], ['Change my search', 'secondary', null]] });
    return;
  }
  if (o === 'nodate' || o === 'nodate-both' || (o === 'nodate-ret' && rt)) {
    // Figma Master Screens SE.1: "No available trains on this route on Wed, Oct. 28", the next date as the primary action, then Change my search
    ref('759'); const ret = o === 'nodate-ret', cur = ret ? b.ret : b.dep, next = addDays(cur, 2);
    dialog({ title: `No available trains on this route on ${s5DotDate(cur)}`, body: `This route doesn’t run on your ${ret ? 'return' : 'departure'} date. The next trains are on ${s5DotDate(next)}.${!ret && rt && next > b.ret ? ' Your return date will move to match.' : ''}`, returnFocus: back,
      actions: [[`See trains on ${s5DotDate(next)}`, 'primary', () => { if (ret) b.ret = next; else { b.dep = next; if (rt && b.ret < next) b.ret = next; } go(); }], ['Change my search', 'secondary', null]] });
    return;
  }
  // NMA-759 AC (assistance not available at the station) moved to NMA-620, Sprint 7: no Sprint 5 dialog
  go();
}

// =====================================================================
// Choose a fare (proposed pattern, follows the current app: class, fare options with their rules, price, Continue)
// Fare types and their rules are sample content; they come from the back end (see NMA-1097).
// =====================================================================
const S5_CLASS_INFO = { Coach: ['No middle seat and plenty of legroom', 'At-seat power', 'Earn 2 Guest Rewards points per $1'], Business: ['Extra legroom and a reserved seat', 'Complimentary non-alcoholic drinks', 'Earn 3 Guest Rewards points per $1'], First: ['Wide leather seats in a 1-2 layout', 'At-seat meal service', 'Lounge access before you board'], Rooms: ['A private room for up to 2 travelers', 'Meals in the dining car included', 'Lounge access and a dedicated attendant'] };
// Fare types (fare-type definitions, Coach Reserved / Cascades / Business / Coach Unreserved). Every fare earns 100%
// Guest Rewards points and includes 1 personal item. Bag prices are the published sample ($20 per extra bag).
const S5_FT = {
  Sale: { desc: 'Our lowest price, in limited numbers on selected trains.', refund: 'Refund of 50% of the fare, as an eVoucher or to your original payment', restrict: 'Limited seats. Passenger type discounts apply.', changes: 'No changes permitted', cancel: '50% cancellation fee if canceled before departure', carry: 1, checked: 0 },
  Value: { desc: 'A low everyday fare for plans that are unlikely to change.', refund: 'Refund of 70% of the fare', restrict: 'Fare difference applies if you rebook after canceling.', changes: 'No changes permitted', cancel: '30% cancellation fee if canceled before departure', carry: 1, checked: 0 },
  Flex: { desc: 'Change or cancel without a fee.', refund: 'Fully refundable before departure', restrict: 'A fare difference can apply when you change trains.', changes: 'Changes permitted with no change fee', cancel: 'Full refund if canceled before departure', carry: 1, checked: 1 },
  'Flex+': { desc: 'The most flexibility, with extra bags and seat choice included.', refund: 'Fully refundable before departure', restrict: 'A fare difference can apply when you change trains.', changes: 'Changes permitted with no change fee', cancel: 'Full refund if canceled before departure', carry: 2, checked: 2 }
};
// Seat choice: none on most Coach routes and unreserved Coach; on Cascades Coach and in Business it depends on the fare
const S5_SEAT = { cascades: { Sale: 'Seat auto-assigned', Value: 'Choose a seat for a fee', Flex: 'Choose a seat for a lower fee', 'Flex+': 'Seat choice included' }, business: { Value: 'Choose a seat for a fee', Flex: 'Choose a seat for a lower fee', 'Flex+': 'Seat choice included' } };
const s5Kind = tr => tr && tr.unreserved ? 'unreserved' : tr && /Cascades/.test(tr.name) ? 'cascades' : 'reserved';
// NMA-755: Sale is a fare type, not a label on Value. When a class has a sale, the back end returns a Sale fare: the
// class's lowest price (so it's the price on the card), with its own rules, offered alongside Value and Flex.
// The Sale badge on a trip or class means a Sale fare is one of the choices there.
// Which fare types a class offers: reserved Coach (all routes, Cascades included) and Business offer Value, Flex and
// Flex+, plus Sale when there's a sale. Unreserved Coach offers Flex only, plus Sale when there's a sale. The first
// fare is the class's lowest price (the price on the card); the others sit above it. Private Rooms have the same fares as
// seats (Figma 1142:86696; NMA-1715 AC#4). First isn't in the fare-type definitions, so it keeps Flex for now.
function s5Fares(cls, base, sale, kind) {
  const step = cls === 'Rooms' ? 60 : cls === 'Business' ? 18 : 10, up = Math.round(base * 0.15) + 5;
  let names;
  if (cls === 'First') names = sale ? ['Sale', 'Flex'] : ['Flex'];
  else if (cls === 'Coach' && kind === 'unreserved') names = sale ? ['Sale', 'Flex'] : ['Flex'];
  else names = sale ? ['Sale', 'Value', 'Flex', 'Flex+'] : ['Value', 'Flex', 'Flex+'];
  return names.map((n, i) => [n, i === 0 ? base : base + (names[0] === 'Sale' ? up : 0) + (i - (names[0] === 'Sale' ? 1 : 0)) * step + (n === 'Flex+' ? step : 0)]);
}
const s5Fid = n => n.replace(/\+/g, 'Plus').replace(/\s/g, '');
// A room's Sale fare comes back for its room type (roomSale), so the tag sits on that room and not on the class
const s5SaleOn = (b, tr, cls, rtype) => intentOf(b) !== 'pr' && tr.cls[cls] != null && (cls === 'Rooms' ? String(rtype || 'roomette').split('+').every(k => (tr.roomSale || []).includes(k)) : tr.sale.includes(cls));
const s5ClsName = k => k === 'Rooms' ? 'Private Rooms' : k;
// NMA-762: the urgency message and count come from the back end, for one class at its displayed fare (seats or rooms)
const s5Left = (k, n) => `Only ${n} ${k === 'Rooms' ? 'room' : 'seat'}${n === 1 ? '' : 's'} left at this price`;
A['s5-fare'] = (t, ri) => {
  // Sprint 5 review: the class buttons stay, the fare selection page does not open. On a round trip the departure goes
  // straight on to the return results, which are approved (NMA-1814, NMA-755 AC2).
  if (s5rev()) {
    const sh = sheet(), top = sh.stack[sh.stack.length - 1], b = D().booking;
    if (b.trip === 'rt' && top.s === 'handoff' && top.p.leg !== 'ret') { D().s5sel = { dep: { trip: t.dataset.trip, cls: t.dataset.cls, fare: s5Fares(t.dataset.cls, 0, false)[0][0], combo: null, rtype: null } }; push('handoff', { leg: 'ret', out: t.dataset.trip }, sh.stack.length - 1); toast('Fare selection is part of Sprint 6. These are the return trips.', 'info'); }
    else toast('Fare selection is part of Sprint 6', 'info');
    return;
  }
  if (V().net === 'offline') { toast('You’re offline. Connect to choose a fare.', 'error'); return; }
  const sh = sheet(), top = sh.stack[sh.stack.length - 1];
  const leg = top.p.leg === 'ret' ? 'ret' : 'dep', tr = (top.s === 'handoff' || top.s === 's5trip') && s5Trips(D().booking, leg).list.find(x => x.id === t.dataset.trip);
  // NMA-1772 AC#3: a class opens Accommodations with that class selected. Multi-segment trips choose their bundle there
  // (NMA-1713 AC#4), so the separate combinations screen is no longer used.
  push('s5fare', { leg, trip: t.dataset.trip, cls: t.dataset.cls }, sh.stack.length - 1);
};
// =====================================================================
// Multi-segment trips (NMA-1096; NMA-1138 is consolidated into it): the card and its prices stay the same as a
// single-segment trip. Choosing a class opens the trip's segments (route information) and the class combinations
// for that class; a combination then goes on to the fare types. Combinations come from the back end; these are mock.
// =====================================================================
function s5Segs(t, res) {
  const n = t.segs, names = t.segNames || (t.name.includes(' and ') ? t.name.replace(/, \d trains$/, '').split(' and ') : Array(n).fill(t.name.replace(/, \d trains$/, '')));
  const nums = String(t.num).split(' + '), share = n === 2 ? [0.55, 0.45] : [0.45, 0.4, 0.15];
  const via2 = n === 3 ? ST[['CHI', 'PGH', 'WAS', 'PHL', 'NYP'].find(c => ![res.from, res.to, t.via && t.via.code].includes(c))] : null;
  const stops = [ST[res.from], t.via, via2, ST[res.to]].filter(Boolean), lay = [t.layover, 60];
  const ride = t.dur - lay.slice(0, n - 1).reduce((a, x) => a + x, 0); let clock = t.dep + t.delay;
  return Array.from({ length: n }, (_, i) => { const d = Math.round(ride * share[i]), s = { i, name: names[Math.min(i, names.length - 1)], num: nums[i] || nums[0], svc: (t.segSvc || [])[i] || 'train', from: stops[i], to: stops[i + 1], dep: clock, arr: clock + d, layover: i < n - 1 ? lay[i] : 0, offers: (t.segOffers || [])[i] || Object.keys(t.cls), sold: [] }; if (s6BunState() === 'seat' && i === n - 1 && s.offers.includes('Business') && s.offers.includes('Coach')) { s.sold = ['Business']; s.offers = s.offers.filter(k => k !== 'Business'); } clock += d + s.layover; return s; });
}
// Party size rules (NMA-611, NMA-1096, NMA-1098): seats are priced per traveler; a private room holds up to 2
// travelers, so a party needs one room for every 2 travelers who take a seat (lap infants share). A room's price is
// for the room, so a party's room total is the room price times the rooms it needs.
// Private Room types (current site): choose the room first, then the fare type. Prices are per room; a Bedroom and a
// Family Room cost more than a Roomette (sample multipliers; the back end prices each type).
const S5_ROOM_TYPES = {
  roomette: { name: 'Roomette', mult: 1, cap: 'Fits 2 adults', feats: [['shower', 'Shared restroom & shower facilities']] },
  bedroom: { name: 'Bedroom', mult: 2.6, cap: 'Fits 2 adults', feats: [['bedroom', 'Twice the space of a Roomette'], ['shower', 'Private in-room sink, restroom & shower']] },
  // NMA-1715 AC#8: returned only when it can be offered (a traveler with a disability, or within 24 hours of departure)
  accessible: { name: 'Accessible Bedroom', mult: 2.6, cap: 'Fits 2 adults', feats: [['wheelchair-space', 'Ample space for a wheelchair'], ['toilet', 'Accessible in-room sink and restroom']] },
  family: { name: 'Family Room', mult: 1.9, cap: 'Fits 2 adults, 2 children', feats: [['bedroom', 'Spans the width of the car'], ['shower', 'Shared restroom & shower facilities']] }
};
// Rooms a party needs: Roomettes and Bedrooms hold up to 2 travelers who take a seat (lap infants share); a Family Room
// holds up to 2 adults and 2 children.
function s5RoomsFor(b, type) {
  if (/\+/.test(type || '')) return Math.max(...type.split('+').map(k => s5RoomsFor(b, k))); // a bundle with two room types
  const n = travelerCount(b), std = ['standard', 'personal'].includes(intentOf(b)) && b.pax, occ = std ? paxOccupied(b.pax) : n;
  if (type !== 'family') return Math.max(1, Math.ceil(occ / 2));
  const p = b.pax || {}, adults = std ? p.adult + p.senior + p.ya : n, kids = std ? p.youth + p.child + Math.max(0, p.infant - lapCap(p)) : 0;
  return Math.max(1, Math.ceil(adults / 2), Math.ceil(kids / 2));
}
const s5Party = (b, type) => ({ n: travelerCount(b), rooms: s5RoomsFor(b, type || 'roomette') });
const s5RoomUnit = (tr, type) => Math.round(tr.cls.Rooms * S5_ROOM_TYPES[type || 'roomette'].mult);
const s5RoomTypesOf = tr => Object.keys(S5_ROOM_TYPES).filter(k => k !== 'accessible' || tr.access).map(k => ({ k, sold: (tr.roomSold || []).includes(k) }));
// A bundle's room types: 'roomette' on every train, or 'bedroom+roomette' (the first train, then the rest)
const s5RtAt = (rtype, i) => { const a = String(rtype || 'roomette').split('+'); return a[i] || a[a.length - 1]; };
// Prototype control "Bundles": what the back end has left on a trip with more than one train
const S6_BUN = [['ok', 'Same class or room on every train'], ['seat', 'Business sold out on one train'], ['mix', 'No same room left'], ['rooms', 'Rooms sold out on one train']];
function s6BunState() { return s5rev() ? 'ok' : TB.s6bun || 'ok'; }
const s5RoomName = (type, x) => { const nm = S5_ROOM_TYPES[type || 'roomette'].name; return `${x} ${nm}${x === 1 ? '' : 's'}`; };
// Combinations for the class tapped on the card, priced for the whole party: each segment costs its share of the
// trip at that segment's class (seats × travelers, rooms × rooms needed). The cheapest one is the card's price.
// Sentence case (user, December 29, 2026): "Coach bundle", "Accessible bedroom bundle", "Roomette & bedroom bundle"
const s5BunTitle = c => { const x = `${[...new Set(c.segs.map(s => s.cls === 'Rooms' ? S5_ROOM_TYPES[s.rt].name : s5ClsName(s.cls)))].join(' & ')} bundle`; return x; }; // room names are Amtrak product names, so they keep their capitals (amtrak.com/bedrooms; user, 2026-12-30)
function s5Combos(t, res, k, b, rtype) {
  b = b || D().booking; rtype = rtype || 'roomette';
  const segs = s5Segs(t, res), on = segs.filter(s => s.offers.includes(k));
  if (t.cls[k] == null || !on.length) return [];
  const { n, rooms } = s5Party(b, rtype), ride = segs.reduce((a, s) => a + s.arr - s.dep, 0);
  const segCost = (s, c) => { const share = (s.arr - s.dep) / ride, u = c === 'Rooms' ? s5RoomUnit(t, s5RtAt(rtype, s.i)) : t.cls[c] != null ? t.cls[c] : t.cls.Coach; return share * u * (c === 'Rooms' ? rooms : n); };
  // Traveler-type discounts, segment by segment: a seat segment takes each traveler's rate for that class and train
  // (seats and rooms mode only); a room segment takes each eligible traveler's rate off one room's share
  const rules = s5Rules(b) || s5CartMode(b), pax = rules ? paxList(b) : [];
  const segOff = (s, c, x) => { if (c !== 'Rooms' && s5dm() === 'rooms') return 0; const share = (s.arr - s.dep) / ride, cc = c === 'Rooms' || t.cls[c] != null ? c : 'Coach', u = c === 'Rooms' ? s5RoomUnit(t, s5RtAt(rtype, s.i)) : t.cls[cc]; return share * u * s5RulePct(b, x, cc, { name: s.name }) / 100; };
  const mk = pick => { const ss = segs.map(s => { const c = pick(s); return { ...s, cls: c, rt: c === 'Rooms' ? s5RtAt(rtype, s.i) : null }; }), total = Math.round(ss.reduce((a, s) => a + segCost(s, s.cls), 0)), rates = total ? pax.map(x => ss.reduce((a, s) => a + segOff(s, s.cls, x), 0) / total) : [], netOf = v => Math.max(0, v - rates.reduce((a, q) => a + s5Up(v * q), 0)); return { segs: ss, total, net: netOf(total), netOf, offsOf: v => rates.map(q => s5Up(v * q)), rooms: ss.some(s => s.cls === 'Rooms') ? rooms : 0 }; };
  // Design decision (December 28, 2026): a bundle keeps the class chosen on every train. Another seat class fills in only
  // on a train where that class is sold out or not offered. Rooms and seats are never mixed (every train on the sample trip has rooms).
  const full = mk(s => s.offers.includes(k) ? k : 'Coach');
  return [full].map((c, i) => ({ ...c, id: i, perTraveler: c.rooms ? null : Math.round(c.total / n), title: s5BunTitle(c) }));
}
const s5BestBundle = (t, res, k, b) => (k === 'Rooms' ? s6Bundles(t, res, k, b) : s5Combos(t, res, k, b))[0];
// What the results card shows for a class: a seat price per traveler, or a room total for the rooms the party needs.
// On a multi-segment trip it's the cheapest combination, so the card and the next step agree.
function s5CardPrice(b, t, res, k) {
  if (t.cls[k] == null) return null;
  if (t.segs > 1 && res) { const c = s5BestBundle(t, res, k, b); if (c) return c.rooms ? c.total : c.perTraveler; }
  if (k === 'Rooms' && s5Strikes(b)) { const x = s5RoomBest(b, t); return x ? x.net : null; }
  if (k === 'Rooms') { const open = s5RoomTypesOf(t).filter(x => !x.sold).map(x => s5RoomUnit(t, x.k) * s5RoomsFor(b, x.k)); return open.length ? Math.min(...open) : null; }
  return t.cls[k];
}
// Fare options for a choice, and what they cost the party: unit is 'traveler', 'room' or 'party' (a combination)
function s5FareSet(b, tr, res, cls, combo, rtype) {
  const { n, rooms } = s5Party(b, rtype);
  if (combo) { const d = s5Fares(cls, 0, s5SaleOn(b, tr, cls, rtype) && combo.segs.some(s => s.cls === cls), 'reserved'), cut = s5Rules(b) && combo.net < combo.total, fares = d.map(([nm, x]) => [nm, combo.total + (cls === 'First' ? 0 : x * (combo.rooms ? combo.rooms : n))]);
    return cut ? { unit: 'party', rule: true, combo: true, rooms: combo.rooms, fares: fares.map(([nm, v]) => [nm, v, combo.netOf(v)]), total: v => v } : { unit: 'party', rooms: combo.rooms, fares, total: v => v }; }
  const room = cls === 'Rooms';
  if (s5Rules(b) && (room || s5dm() !== 'rooms')) { const u = room ? s5RoomUnit(tr, rtype) : tr.cls[cls]; return { unit: 'party', rule: true, rooms: room ? rooms : 0, fares: s5Fares(cls, u, s5SaleOn(b, tr, cls, rtype), s5Kind(tr)).map(([nm, x]) => { const v = s5RuleTotal(b, tr, cls, x, rooms); return [nm, v.full, v.net]; }), total: v => v }; }
  return { unit: room ? 'room' : 'traveler', rooms: room ? rooms : 0, fares: s5Fares(cls, room ? s5RoomUnit(tr, rtype) : tr.cls[cls], s5SaleOn(b, tr, cls, rtype), s5Kind(tr)), total: v => v * (room ? rooms : n) };
}
A['s5-combo'] = (t, ri) => {
  if (V().net === 'offline') { toast('You’re offline. Connect to choose a fare.', 'error'); return; }
  const r = sheet().stack[+ri]; push('s5fare', { leg: r.p.leg, trip: r.p.trip, cls: r.p.cls, combo: +t.dataset.v }, +ri);
};
const s5Plural = (x, w) => `${x} ${w}${x === 1 ? '' : 's'}`;
const s5SegQty = (b, cls, rtype) => { const { n, rooms } = s5Party(b, rtype); return cls === 'Rooms' ? `${rtype ? s5RoomName(rtype, rooms) : s5Plural(rooms, 'room')} for ${s5Plural(n, 'traveler')}` : s5Plural(n, `${s5ClsName(cls)} seat`); };
const s5PartyLine = (b, rooms) => { const { n } = s5Party(b); return `for ${s5Plural(n, 'traveler')}${rooms ? `, ${s5Plural(rooms, 'room')}` : ''}`; };
SCR.s5combo = (r, ri) => {
  const b = D().booking, leg = r.p.leg, res = s5Trips(b, leg), tr = res.list.find(x => x.id === r.p.trip), it = intentOf(b), pr = it === 'pr';
  const segs = s5Segs(tr, res), combos = s5Combos(tr, res, r.p.cls), room = r.p.cls === 'Rooms';
  snote('Multi-segment trips (NMA-1096, with NMA-1138 consolidated into it): the results card and its prices are the same as for a direct trip. Choosing a class shows the trip’s segments and layovers, then the class combinations for that class, each priced “from” its lowest fare for the whole party: seats per traveler, and a private room (up to 2 travelers each) for every 2 travelers who take a seat, so 3 travelers need 2 rooms. A combination with rooms shows its total for the party. “Select a fare type” goes on to Choose a fare. Proposed: the combination step itself isn’t in a story. Combinations, prices and amenities are sample content from the back end.');
  const code = s => `<span class="s5-seg__codes"><b>${s.from.code}</b> <span aria-hidden="true">→</span><span class="ads-sr-only">to</span> <b>${s.to.code}</b></span>`;
  const segCard = s => `<li class="ads-card s5-seg"><div class="s5-seg__top"><span class="s5-seg__n">Segment ${s.i + 1} of ${segs.length}</span>${code(s)}</div>
      <div class="s5-seg__train">${ic(s.svc === 'bus' ? 'bus' : 'train', 'ads-icon--sm')}<b>${s.num} ${esc(s.name)}</b></div>
      <p class="s5-seg__route"><span><b>${s5time(s.dep)}</b><br>${esc(s.from.city)}, ${s.from.st}</span><span aria-hidden="true">→</span><span class="ads-sr-only">to</span><span><b>${s5time(s.arr)}</b><br>${esc(s.to.city)}, ${s.to.st}</span></p></li>
    ${s.layover ? `<li class="s5-lay">${ic('clock', 'ads-icon--sm')}<span>Layover in ${esc(s.to.city)}, ${s.to.st} · ${s5dur(s.layover)}${tr.self && s.i === 0 ? ' · Self-transfer: change stations' : ''}</span></li>` : ''}`;
  const comboCard = c => `<li class="ads-card s5-combo">
      <p class="s5-combo__price">${pr ? 'Pass Rider fare' : c.rooms ? `From <b>${s5Strikes(b) ? s5StrikeV(b, c.total, c.net) : s5Price(b, c.total)}</b> total ${s5PartyLine(b, c.rooms)}` : `From <b>${s5Price(b, s5Net(b, c.perTraveler, r.p.cls))}</b> per traveler`}</p>
      <h4 class="s5-combo__title">${c.title}</h4>
      <ul class="s5-combo__segs">${c.segs.map(s => `<li>${s.from.code} <span aria-hidden="true">→</span><span class="ads-sr-only">to</span> ${s.to.code}: ${s5SegQty(b, s.cls)}</li>`).join('')}</ul>
      <details class="ads-accordion ads-accordion--sm s5-combo__amen"><summary>Amenities by segment${ic('chevron-down')}</summary><div class="ads-accordion__panel">${c.segs.map(s => `<p><b>${s.from.code} → ${s.to.code}, ${s5ClsName(s.cls)}:</b> ${S5_EXP[s.cls].short}</p>`).join('')}</div></details>
      ${group('', [grow({ a: 's5-combo', data: `data-v="${c.id}" aria-label="Select a fare type for ${c.title}"`, label: 'Select a fare type' })])}</li>`;
  return s5Hdr({ title: 'Choose your classes', kind: 'push', backIcon: true, cls: 'pane--s5', offlineText: 'You can view these combinations. Choosing a fare needs a connection.',
    body: `<p class="s5-head__meta">${s5v() === 'f1' ? '' : `${leg === 'ret' ? 'Return' : 'Departure'} · ${fmtShort(res.date)} · ${esc(s5Travelers(b))} `}${s5tag('Class combinations')}</p>
      <h3 class="ads-group__title s5-dsec">Your trip segments</h3><ol class="s5-segs">${segs.map(segCard).join('')}</ol>
      <h3 class="ads-group__title s5-dsec">Choose a ${room ? 'room' : s5ClsName(r.p.cls)} combination</h3>
      ${combos.length ? `<ul class="s5-combos">${combos.map(comboCard).join('')}</ul>` : alertBox('info', 'No combinations available', 'Go back to choose another class.')}` }, b, res, leg, 'Choose your classes');
};
A['s5-cls'] = (t, ri) => { const r = sheet().stack[+ri]; r.p.cls = t.dataset.v; r.u.fare = null; r.u.fareErr = false; pendingFocus = `#s5c-${t.dataset.v}`; render(); };
A['s5-pick'] = (t, ri) => { const r = sheet().stack[+ri]; r.u.fare = t.dataset.v; r.u.fareErr = false; render(); };
// Continue with no fare chosen (NMA-1772): the message shows above the fares and takes the focus. The next choice clears it.
A['s5-needfare'] = (t, ri) => { const r = sheet().stack[+ri]; r.u.fareErr = true; pendingFocus = '#s5-fareerr'; render(); };
A['s5-rtype'] = (t, ri) => { const r = sheet().stack[+ri]; r.u.rtype = t.dataset.v; r.u.fare = null; r.u.fareErr = false; pendingFocus = `#s5r-${t.dataset.v}`; render(); };
// Concept 1 header, shared by search results and fare selection: route codes, leg, date and travelers, with Back and Edit.
// Edit always returns to the filled Fare Finder (not one step back), so from the return leg or Choose a fare it skips the
// screens in between. Find trains there starts a new search: sort, filters and the trips chosen so far are reset.
// ADS Modal Header (ADS_NextGen 3241:39587): Back, a pill with the route and trip line that edits the search, and Close
// A Sign in link inside the Pay with points supporting text, at the same size as that text
const S5_PTS_SIGNIN = `<button class="ads-link linkbtn s5-ptsin" type="button" data-a="sign-in" data-k="s5-ptsin">Sign in</button>`;
const S5_CLOSE_BTN = `<button class="ads-icon-btn s5-nbtn s5-nbtn--close" type="button" data-a="close" aria-label="Close booking">${ic('close')}</button>`;
const S5_PILL = { a: 's5-edit', label: 'Edit search' };
const S5_EDIT_BTN = `<button class="ads-icon-btn s5-nbtn s5-nbtn--edit" type="button" data-a="s5-edit" aria-label="Edit search">${ic('edit')}</button>`;
const s5HdrSub = (b, leg, date) => `${leg === 'ret' ? 'Return' : 'Departure'} · ${s5tpDate(date)} · ${s5Plural(travelerList(b).length, 'traveler')}`;
function s5Hdr(base, b, res, leg, screen) {
  if (s5v() !== 'f1') return base;
  return Object.assign(base, { title: `${ST[res.from].code} → ${ST[res.to].code}`, titleSub: `<span class="ads-sr-only">${screen}: </span>${s5HdrSub(b, leg, res.date)}`, trail: S5_CLOSE_BTN, titleBtn: S5_PILL, cls: `${base.cls} pane--s5res pane--s5hdr pane--s5pill` });
}
// NMA-1109: back to the departure list of this round trip (keeps the search, sort and filters)
A['s5-outagain'] = (t, ri) => { const sh = sheet(), i = sh ? sh.stack.findIndex(r => r.s === 'handoff' && r.p.leg !== 'ret') : -1; if (i < 0) return A.back(t, ri); popTo(i); };
A['s5-edit'] = (t, ri) => {
  const sh = sheet(), i = sh ? sh.stack.findIndex(r => r.s === 'ff') : -1;
  if (i < 0) return A.back(t, ri);
  popTo(i); pendingFocus = '[data-a="find-trains"]'; render();
};
// Accommodations (Sprint 6: NMA-1772, 1712, 1713, 1819, 1714, 1715, 1716, 1717, 773, 1091, 705, 1815; round trip NMA-1836).
// Reached from a class on the results. The trip card and travelers, the classes (the one chosen on the results is
// selected), bundles on a multi-segment trip, room types, the level on a double-decker train, the fares (the lowest is
// selected) and the mini cart beside Continue. Helpers are in accommodations.js.
// ---------- Minicart user test (Figma 1088:123184): two ways to show savings on Fare selection ----------
// V1 opens from the trip total and lists every traveler's price with their discounts under it. V2 opens from the total
// savings and lists only the savings, which add up to that total. With no savings, neither has a drawer.
// Each row: [label, amount, 'price' or 'off'].
function s7SavRows(b, o) {
  const pax = paxList(b), name = t => PAX.find(x => x[0] === t.type)[1].toLowerCase(), room = o.cls === 'Rooms', rows = [];
  const offs = o.combo ? o.combo.offsOf(o.unit) : pax.map(t => s5Up(o.unit * s5RulePct(b, t, o.cls, o.tr) / 100));
  const offName = t => { const segs = o.combo ? o.combo.segs.map(x => s5RuleOf(b, t, x.cls, { name: x.name })) : [s5RuleOf(b, t, o.cls, o.tr)], r = segs.find(x => x.pct) || segs[0], same = segs.every(x => x.pct === r.pct); return r.pct === 100 && same ? `${r.label}, free` : `${r.label} discount${same ? `, ${r.pct}% off` : ''}`; };
  if (room) rows.push([o.combo ? o.combo.title : s5RoomName(o.rtype, o.rooms), o.combo ? o.unit : o.unit * o.rooms, 'price']);
  pax.forEach((t, i) => {
    const each = o.combo ? Math.floor(o.unit / pax.length) + (i < o.unit % pax.length ? 1 : 0) : o.unit;
    if (!room) rows.push([`Traveler ${i + 1}, ${name(t)}`, each, 'price']);
    if (offs[i]) rows.push([offName(t), offs[i], 'off']);
  });
  const cd = o.combo ? null : s5RuleTotal(b, o.tr, o.cls, o.unit, o.rooms).code;
  if (cd && cd.amt) rows.push([`${b.code.name || 'Promo code'}, ${b.code.benefit}`, cd.amt, 'off']);
  return rows;
}
function s7Minicart(b, o) {
  const v = s5DrawerV(), ret = b.trip === 'rt' && o.leg === 'ret', dNet = ret ? s5LegCost(b, 'dep') || 0 : 0, dFull = ret ? s5LegCost(b, 'dep', null, true) || 0 : 0;
  const full = s5R2(o.full + dFull), net = s5R2(o.net + dNet), save = s5R2(full - net), m = o.money;
  const lab = b.trip === 'rt' && !ret ? 'Departure' : 'Trip total', party = `${ret ? 'round trip, ' : ''}${s5PartyLine(b, o.rooms)}`;
  const was = `<s class="s5-was"><span class="ads-sr-only">Was </span>${m(full)}</s>`, note = o.note || '';
  const info = `<span class="sv__info"><span class="s5-ffoot__label">${lab}</span><b class="s5-ffoot__amt">${m(net)}</b><span class="s5-ffoot__sub">${save ? `${was} ` : ''}${party}</span></span>`;
  const head = `<span class="sv__lab">${lab}</span><span class="sv__amt"><span class="sv__line">${save ? `${was} <span class="ads-sr-only">Now </span>` : ''}<b>${m(net)}</b>${save ? ic('discount', 'ads-icon--sm') : ''}</span><span class="sv__sub">${party}</span></span>`;
  if (!save) return `<div class="sv sv--${v} sv--none">${note}${v === 'v1' ? `<div class="sv__sum">${head}</div>` : ''}<div class="calfoot s5-ffoot sv__foot">${info}${o.btn}</div></div>`;
  let rows = s7SavRows(b, o);
  if (ret) rows = [['Departure', dFull, 'price'], ...(dFull > dNet ? [['Departure savings', dFull - dNet, 'off']] : []), ...rows.map(x => x[2] === 'price' ? [`Return: ${x[0].charAt(0).toLowerCase()}${x[0].slice(1)}`, x[1], x[2]] : x)];
  if (v === 'v2') rows = rows.filter(x => x[2] === 'off');
  const list = `<dl class="sv__list" aria-label="${v === 'v1' ? 'Price breakdown' : 'Savings'}"${rows.length > 10 ? ' tabindex="0"' : ''}>${rows.map(([l, a, k]) => `<div class="sv__row sv__row--${k}"><dt>${esc(l)}</dt><dd>${v === 'v1' && k === 'off' ? '−' : ''}${m(a)}</dd></div>`).join('')}</dl>`;
  const sum = v === 'v1' ? head : `<span class="sv__lab">${ic('discount', 'ads-icon--sm')}Total savings</span><b class="sv__save">${m(save)}</b>`;
  return `<div class="sv sv--${v}"><details class="sv__d"${s5().savOpen ? ' open' : ''}><summary class="sv__sum">${sum}${ic('chevron-down', 'ads-icon--sm sv__chev')}</summary>${list}${note}</details><div class="calfoot s5-ffoot sv__foot">${info}${o.btn}</div></div>`;
}
SCR.s5fare = (r, ri) => {
  const b = D().booking, leg = r.p.leg, res = s5Trips(b, leg), tr = res.list.find(x => x.id === r.p.trip), it = intentOf(b), pr = it === 'pr';
  ref('1772', '1712', '1713', '1714', '1715', '1717', '773', '1091', '1097', '1109');
  if (tr.cls[r.p.cls] == null) { const open = S5_CLASS_ORDER.find(k => tr.cls[k] != null); if (open) { r.p.cls = open; r.u.bk = r.u.fare = r.u.rtype = null; r.u.fareErr = false; } } // the class sold out while the screen was open
  const cls = r.p.cls, multi = tr.segs > 1;
  // Bundles (multi-segment, NMA-1713 AC#4): the back end defines them; a bundle with rooms names its room type (NMA-1715 AC#6)
  const bundles = multi ? s6Bundles(tr, res, cls, b) : [], bunOn = multi && bundles.find(x => x.key === r.u.bk), bun = multi ? (bunOn || bundles[0]) : null;
  const hasRooms = !multi && cls === 'Rooms';
  const rtypes = hasRooms ? s5RoomTypesOf(tr) : [], roomOn = hasRooms ? rtypes.find(x => x.k === r.u.rtype && !x.sold) || s6RoomDefault(b, rtypes) : null, rtype = bun ? bun.rtype : hasRooms ? (roomOn || rtypes.find(x => !x.sold) || rtypes[0]).k : null;
  // A room or a room bundle comes before the fares, and none is chosen at first (Figma 1142:86696). Until then rtype is only the lowest price.
  const needRoom = cls === 'Rooms' && !(multi ? bunOn : roomOn);
  const combo = bun ? s5Combos(tr, res, cls, b, rtype || undefined)[bun.id] : null, fs = s5FareSet(b, tr, res, cls, combo, rtype);
  const noDisc = fs.rooms > 0; // room prices already include discounts (NMA-1098)
  // Pass Rider (NMA-1819, NMA-1140): one fare, chosen with the class. Business travel is $0; Leisure is the fare the back end returns.
  const fares = pr ? [['Pass Rider fare', s6PrUnit(b, tr, cls, combo, rtype)]] : fs.rule ? fs.fares : fs.fares.map(([n, p]) => [n, p, noDisc ? p : s5Net(b, p, cls)]), pick = needRoom ? null : r.u.fare && fares.some(f => f[0] === r.u.fare) ? r.u.fare : pr ? fares[0][0] : null, pf = fares.find(f => f[0] === pick) || fares[0], price = pf[2] != null ? pf[2] : pf[1], disc = s5Disc(b);
  const seats = travelerCount(b), room = fs.rooms > 0, total = price == null ? null : fs.total(price);
  const dollars = s5Cents;
  const unitLabel = fs.unit === 'party' ? `total ${s5PartyLine(b, fs.rooms)}` : fs.unit === 'room' ? 'a room' : 'per traveler';
  const label = `${stLabel(b.from)} → ${stLabel(b.to)}, ${fmtShort(b.dep)}`;
  snote('Accommodations (Sprint 6, approved 2026-12-04): NMA-1772 opens it from a class on the results with that class selected. No fare is selected for regular and corporate travelers, so they choose one (changed 2026-12-24); a Pass Rider’s one fare is selected. NMA-1712: the trip card from the results and the number of travelers; the card opens Trip details (route and amenities), which needs a connection. NMA-1713 and NMA-1819: the classes look and behave as on the results (from-price, Sale, low inventory, Sold out can’t be chosen; classes not offered aren’t shown). NMA-1815: Back returns to the results of this leg; X closes the booking; the search is revised from the results. Offline: everything can be viewed and changed, but Continue and Trip details need a connection.');
  if (pr) snote('NMA-1819 (Pass Rider): one fare, selected with the class, bundle or room type, so there are no fare types. Business travel is $0; Leisure shows the retail fare, or the discounted fare within 1 hour of departure (NMA-1140). Never in points.');
  const saves = !pr && s5Saves(b, tr, cls); // no tag on this screen: the mini cart shows the savings (user, December 29, 2026)
  const sumMode = fs.rule && s5dm() === 'summary', sumDiv = fs.combo ? 1 : (fs.rooms || seats), sumLab = fs.combo ? unitLabel : fs.rooms ? 'a room' : 'per traveler';
  // Figma Sprint 6 (1025:73038, 744:111753): each fare is a card with its name and price, its rules as a checklist, the
  // baggage allowance as its own group, and a Select button. The card is still one radio in a group; the button is its visible state.
  const okLi = x => s6Row('check', x), pts = b.pay === 'points' && s5PtsOk(b), selBtn = s6SelBtn;
  const rules = n => {
    const f = S5_FT[n]; if (!f) return okLi('Pass Rider travel rules apply');
    const seat = cls === 'Business' ? S5_SEAT.business[n] : cls === 'Coach' && s5Kind(tr) === 'cascades' ? S5_SEAT.cascades[n] : '', fee = { Sale: '50%', Value: '30%' }[n], extra = '$20/<wbr>additional bag';
    const top = [...(fee ? [`${fee} cancellation fee applies`] : ['Changes permitted', 'No cancellation fee']), seat, pts ? '' : '100% AGR points earned'].filter(Boolean);
    const bags = ['1 free personal item', ...(n === 'Flex+' ? ['2 free carry-on bags', `2 free checked bags, ${extra}`] : [`1 free carry-on bag, ${extra}`])];
    return `${top.map(okLi).join('')}<span class="ads-choice__supporting s7f__bag">${ic('luggage', 'ads-icon--sm')}Baggage allowance</span>${bags.map(okLi).join('')}`;
  };
  const opts = fares.map(([n, p, np]) => `<label class="ads-choice ads-radio s5-fopt s7f${n === pick ? ' is-selected' : ''}" for="s5f-${s5Fid(n)}"><input type="radio" name="s5fare" id="s5f-${s5Fid(n)}" data-a="s5-pick" data-v="${n}" ${n === pick ? 'checked' : ''}><span class="ads-choice__control"></span><span class="ads-choice__label"><span class="s5-fopt__head"><span>${n}</span>${p == null ? '' : `<span class="s5-fopt__price">${sumMode ? s5Price(b, p / sumDiv) : fs.rule ? s5StrikeV(b, p, np) : noDisc ? s5Price(b, p) : s5Strike(b, p, cls)} <span class="s5-fopt__unit${(sumMode ? sumLab : unitLabel) === 'per traveler' || (multi && seats === 1) || (!multi && fs.rooms === 1) ? ' s5-fopt__unit--pt' : ''}">${sumMode ? sumLab : unitLabel}</span></span>`}</span><span class="s7f__rules">${rules(n)}</span>${selBtn(n === pick)}</span></label>`).join('');
  const ptsAmt = b.pay === 'points' && ['standard', 'personal'].includes(it), was = fs.rule && !sumMode && pf[2] < pf[1] ? `<s class="s5-was s5-ffoot__was"><span class="ads-sr-only">Was </span>${ptsAmt ? s5Price(b, pf[1]) : dollars(pf[1])}</s> <span class="ads-sr-only">Now </span>` : '';
  const money = v => ptsAmt ? s5Price(b, Math.abs(v)) : dollars(Math.abs(v)), brow = ([l, v], c = '') => `<div class="s5-tot__row${c}"><dt>${esc(l)}</dt><dd>${v < 0 ? '−' : ''}${money(v)}</dd></div>`;
  const blines = pr || !pick || !fs.rule || (!sumMode && !was) ? [] : fs.combo ? [[combo.title, pf[1]], ['Traveler discounts, by segment and class', -s5R2(pf[1] - pf[2])]] : s5RuleLines(b, tr, cls, fs.rooms ? fs.fares.find(f => f[0] === pick)[1] / fs.rooms : fs.fares.find(f => f[0] === pick)[1] / seats, fs.rooms, rtype);
  const brk = pick && blines.length ? `<div class="ads-summary s5-brk"><p class="ads-summary__title">Price breakdown · ${esc(pick)}</p><dl class="s5-tot">${blines.map(x => brow(x)).join('')}${brow(['Total', pf[2]], ' s5-tot__row--total')}</dl>${s5CodeNote(b, tr, cls, fs.combo ? null : pf[1] / (fs.rooms || seats), fs.rooms)}</div>` : '';
  // Mini cart (NMA-773, NMA-1091): beside Continue, drawn on the device from the choices on this screen and updated with
  // every change. The two cart options are the "Discount pricing" control: "Savings applied" opens a breakdown
  // (expandable); "no drawer" shows the full price struck through and the total (non-expandable).
  let sv = pr || !saves || pf[1] == null ? null : combo ? (() => { const net = combo.netOf(pf[1]); return { full: pf[1], net, lines: net < pf[1] ? [[combo.title, pf[1]], ['Traveler discounts, by segment and class', -s5R2(pf[1] - net)]] : [[combo.title, pf[1]]] }; })() : { full: fs.total(pf[1]), net: s5RuleTotal(b, tr, cls, pf[1], fs.rooms).net, lines: s5RuleLines(b, tr, cls, pf[1], fs.rooms, rtype) };
  // Round trip, on the return: the drawer covers the whole trip (the departure as one line, then this leg's lines), so it
  // matches the trip total beside Continue
  if (sv && s5dm() === 'cart' && b.trip === 'rt' && leg === 'ret') {
    const dNet = s5LegCost(b, 'dep') || 0, dFull = s5LegCost(b, 'dep', null, true) || 0;
    sv = { full: s5R2(dFull + sv.full), net: s5R2(dNet + sv.net), lines: [['Departure', dNet, dFull > dNet ? dFull : null], ...sv.lines.map(x => [`Return · ${x[0]}`, x[1], x[2]])] };
  }
  const svCode = s5CodeNote(b, tr, cls, combo ? null : pf[1], fs.rooms);
  const svWas = sv && sv.net < sv.full ? `<s class="s5-was"><span class="ads-sr-only">Was </span>${money(sv.full)}</s> <span class="ads-sr-only">Now </span>` : '';
  const savBar = sv && svWas && s5dm() === 'static';
  const savAcc = s5dm() === 'static' || s5DrawerV() ? '' : sv ? `<div class="s5-drawer"><details class="ads-accordion ads-accordion--sm s5-totacc s5-savacc"${s5().savOpen ? ' open' : ''}><summary><span class="s5-totacc__sum"><span class="s5-savacc__lab">${ic('discount', 'ads-icon--sm')}<span class="s5-sav--closed">Savings applied</span><span class="s5-sav--open">Total savings</span></span>${svWas ? `<b class="s5-sav--closed">${svWas}${money(sv.net)}</b><b class="s5-sav--open">${money(s5R2(sv.full - sv.net))}</b>` : ''}</span>${ic('chevron-down')}</summary><div class="ads-accordion__panel"><dl class="s5-tot" aria-label="Price breakdown for ${esc(pick)}">${sv.lines.map(x => x[2] != null && x[2] > x[1] ? `<div class="s5-tot__row"><dt>${esc(x[0])}</dt><dd><s class="s5-was"><span class="ads-sr-only">Was </span>${money(x[2])}</s> <span class="ads-sr-only">Now </span>${money(x[1])}</dd></div>` : brow(x)).join('')}<div class="s5-tot__row s5-tot__row--total"><dt>Total</dt><dd>${money(sv.net)}</dd></div></dl>${svCode}</div></details></div>` : '';
  const amount = total == null ? 'Pass Rider fare' : ptsAmt ? s5Price(b, total) : dollars(total);
  const noDrawer = s5CartMode(b); // both pricing options: a round trip shows its total once, with no expanding totals
  const tot = b.trip === 'rt' && leg === 'ret' && !noDrawer ? s5Drawer(b, 'ret', { cost: total }).replace(/(\$[\d,]+)\.00(?!\d)/g, '$1') : ''; // whole dollars, like the rest of the footer
  const lvl = s6Level(b, tr, r);
  let foot = `${tot}${savAcc}<div class="calfoot s5-ffoot s7foot"><span><span class="s5-ffoot__label">${b.trip === 'rt' ? (leg === 'ret' ? 'Return' : 'Departure') : 'Trip total'}</span><b class="s5-ffoot__amt">${was}${savBar ? `<s class="s5-was s5-ffoot__was"><span class="ads-sr-only">Was </span>${money(sv.full)}</s> <span class="ads-sr-only">Now </span>${ic('discount', 'ads-icon--sm s5-ffoot__ic')}` : ''}${sv && sv.net < sv.full ? money(sv.net) : amount}</b><span class="s5-ffoot__sub">${s5PartyLine(b, fs.rooms)}${pr ? (b.prType === 'business' ? ', Pass Rider business travel' : ', Pass Rider fare') : saves ? (sv && sv.net < sv.full ? ', savings applied' : ', full price') : fs.rule ? (pf[2] < pf[1] ? ', discounts applied' : '') : total != null && !room && disc && np0(fares, cls) ? `, with ${esc(disc.label)}` : ''}</span></span><button class="ads-btn" type="button" data-a="cart-add" data-label="${esc(label)}" data-trip="${tr.id}" data-cls="${cls}" data-fare="${pick}"${combo ? ` data-combo="${combo.id}"` : ''}${rtype ? ` data-rtype="${rtype}"` : ''}${lvl.v ? ` data-lvl="${lvl.v}"` : ''}>Continue</button></div>`;
  if (noDrawer && b.trip === 'rt' && leg === 'ret' && total != null) {
    const tripSv = s5dm() === 'cart' && sv, legNet = sv && sv.net < sv.full ? sv.net : total, legFull = sv ? sv.full : total, net = tripSv ? sv.net : s5R2((s5LegCost(b, 'dep') || 0) + legNet), fullT = tripSv ? sv.full : s5R2((s5LegCost(b, 'dep', null, true) || 0) + legFull), strike = s5dm() === 'static' && fullT > net;
    foot = foot.replace(/<span class="s5-ffoot__label">[\s\S]*?<\/span><b class="s5-ffoot__amt">[\s\S]*?<\/b><span class="s5-ffoot__sub">[\s\S]*?<\/span>/, `<span class="s5-ffoot__label">Trip total</span><b class="s5-ffoot__amt">${strike ? `<s class="s5-was s5-ffoot__was"><span class="ads-sr-only">Was </span>${money(fullT)}</s> <span class="ads-sr-only">Now </span>${ic('discount', 'ads-icon--sm s5-ffoot__ic')}` : ''}${money(net)}</b><span class="s5-ffoot__sub">round trip, ${s5PartyLine(b, 0)}${fullT > net ? ', savings applied' : ''}</span>`);
  }
  if (s5DrawerV() && noDrawer && total != null) foot = s7Minicart(b, { tr, cls, combo, rtype, unit: pf[1], rooms: fs.rooms, seats, leg, full: sv ? sv.full : total, net: sv ? sv.net : total, money, note: svCode, btn: foot.match(/<button class="ads-btn" type="button" data-a="cart-add"[\s\S]*?<\/button>/)[0] });
  // No fare chosen yet: the footer has no amount, and Continue asks for a fare
  if (!pick) {
    const fl = b.trip === 'rt' && leg !== 'ret' ? 'Departure' : 'Trip total', v = s5DrawerV(), fs1 = v === 'v2' && noDrawer ? 'Choose a fare' : 'Choose a fare to see your total', btn = '<button class="ads-btn" type="button" data-a="s5-needfare">Continue</button>';
    foot = v && noDrawer ? `<div class="sv sv--${v} sv--none">${v === 'v1' ? `<div class="sv__sum"><span class="sv__lab">${fl}</span><span class="sv__amt"><span class="sv__sub">${fs1}</span></span></div>` : ''}<div class="calfoot s5-ffoot sv__foot"><span class="sv__info"><span class="s5-ffoot__label">${fl}</span><span class="s5-ffoot__sub">${fs1}</span></span>${btn}</div></div>`
      : `<div class="calfoot s5-ffoot s7foot"><span><span class="s5-ffoot__label">${fl}</span><span class="s5-ffoot__sub">${fs1}</span></span>${btn}</div>`;
  }
  // Seats: the fares stack in one column. Rooms: each room type is a card, and the selected one opens to its fares,
  // side by side with Previous and Next (Figma 744:111753).
  const roomBun = !!(bun && bun.rooms), trains = tr.segs === 2 ? 'both trains' : `all ${tr.segs} trains`;
  const needErr = x => alertBox('error', '', `Choose ${x} before you continue.`).replace('class="ads-alert ', 'id="s5-fareerr" tabindex="-1" class="s7ferr ads-alert ');
  const roomErr = needRoom && r.u.fareErr ? needErr(multi ? 'a bundle' : 'a room type') : '';
  const fhead = `<div class="s7hd"><h3 class="s7hd__t" id="s7fare-h">Choose a fare</h3>${infoLink('s5-fares', 'Compare fares')}</div>${!pick && r.u.fareErr ? needErr('a fare') : ''}`;
  const prFare = `<div class="ads-summary s6-prfare"><p class="ads-summary__title">Pass Rider fare</p><p class="s5-fsum__route">${b.prType === 'business' ? 'Business travel: $0 for every class' : tr.prLate ? 'The discounted fare, within 1 hour of departure' : 'Retail fare'}. It’s your only fare, so it’s selected with your ${multi ? 'bundle' : cls === 'Rooms' ? 'room type' : 'class'}.</p>${infoLink('s5-prpolicy', 'Pass Rider pricing')}</div>`;
  const fset = cl => `<fieldset class="ads-fieldset s5-fset s7fares${cl}" aria-labelledby="s7fare-h">${opts}</fieldset>`;
  const fareSec = pr ? `<div class="s7hd"><h3 class="s7hd__t">Fare</h3></div>${prFare}` : `${fhead}${fset('')}${brk}`;
  const car = pr ? prFare : `${fhead}<div class="s7car">${fset(' s7car__track')}<div class="s7car__ctl"><div class="s5-cx__pager s7pg" role="group" aria-label="Fares"><button class="s5-cx__step s7car__btn" type="button" data-a="s7-fstep" data-d="-1" aria-label="Previous fare">${ic('chevron-left')}</button><span class="s5-cx__n" aria-live="polite"><span class="ads-sr-only">Fare </span><span class="s7pg__n">1</span>/${fares.length}</span><button class="s5-cx__step s7car__btn" type="button" data-a="s7-fstep" data-d="1" aria-label="Next fare">${ic('chevron-right')}</button></div></div></div>${brk}`;
  const about = hasRooms ? s5RoomPicker(b, tr, res, cls, null, rtypes, needRoom ? null : rtype, pr, car, roomErr) : '';
  const base = { title: 'Fare selection', titleSub: '<span class="ads-sr-only">Accommodations</span>', kind: 'push', backIcon: true, cls: 'pane--s5 pane--s5res pane--s5hdr pane--s6acc', offlineText: 'You can view and change these options. Continuing needs a connection.', foot, footCls: 'ads-actionfooter',
    // X closes the booking; the search is revised from the results (NMA-1815)
    trail: S5_CLOSE_BTN,
    body: `<h3 class="ads-sr-only">Accommodations: ${leg === 'ret' ? 'Return' : 'Departure'}, ${fmtShort(res.date)}</h3>
      <div class="s7band">${s6TripCard(b, tr, res)}</div>
      ${s6PointsRow(b)}${s6PriceNote(b, tr, cls === 'Rooms', multi ? trains : '')}
      <div class="s7card"><div class="s7card__sec"><div class="s7hd"><h3 class="s7hd__t">Choose a class of service</h3>${infoLink('s5-classes', 'Compare classes')}</div>${s6ClassBtns(b, tr, res, cls, pr)}<div class="s7inc">${multi && cls !== 'Rooms' ? s6SeatBundle(b, cls, bun) : ''}${s6ClassInfo(b, cls, multi && cls !== 'Rooms')}</div>${lvl.html}</div>
      ${s6Notices(b, tr, res, cls, bun) ? `<div class="s7card__sec">${s6Notices(b, tr, res, cls, bun)}</div>` : ''}
      <div class="s7card__sec s5-cpanel">${multi && cls === 'Rooms' ? s6BundlePicker(b, tr, res, cls, bundles, bunOn, pr, car, roomErr) : about}${hasRooms || roomBun ? '' : fareSec}</div></div>` };
  return base;
};

// Room type choice: each type's total for the party (rooms needed × room price, or the combination total), how many are
// left when the back end returns a count for that type (NMA-1715 AC#2, Figma 1142:86885 and 1142:86988, 2026-12-30), its
// capacity and features; sold-out types can't be chosen. What's included in every room follows.
function s5RoomPicker(b, tr, res, cls, comboId, rtypes, rtype, pr, inner = '', err = '') {
  const { n } = s5Party(b);
  const li = (i, x, c = '') => `<span class="ads-choice__supporting s7f__li${c}">${ic(i, 'ads-icon--sm')}<span>${x}</span></span>`;
  const card = ({ k, sold }) => { const t = S5_ROOM_TYPES[k], rooms = s5RoomsFor(b, k), tot = comboId != null ? (s5Combos(tr, res, cls, b, k)[comboId] || {}).total : s5RoomUnit(tr, k) * rooms, cb = comboId != null ? s5Combos(tr, res, cls, b, k)[comboId] : null, rr = !s5Strikes(b) ? null : cb ? { full: cb.total, net: cb.net } : s5RuleTotal(b, tr, 'Rooms', s5RoomUnit(tr, k), rooms), sel = k === rtype, left = !sold && (tr.roomLeft || {})[k];
    return `<div class="s7room${sel ? ' is-selected' : ''}${sold ? ' is-sold' : ''}"><label class="ads-choice ads-radio s5-fopt s5-room s7f${sel ? ' is-selected' : ''}${sold ? ' is-sold' : ''}" for="s5r-${k}"><input type="radio" name="s5rtype" id="s5r-${k}" data-a="s5-rtype" data-v="${k}" ${sel ? 'checked' : ''} ${sold ? 'disabled' : ''}><span class="ads-choice__control"></span><span class="ads-choice__label"><span class="s5-fopt__head"><span>${t.name}${left ? ` <span class="s5-fopt__left">${left} left<span class="ads-sr-only"> at this price</span></span>` : ''}</span><span class="s5-fopt__price">${sold ? 'Sold out' : pr ? `${b.prType === 'business' ? '$0' : s5Cents(s5RoomUnit(tr, k) * rooms)} <span class="s5-fopt__unit${rooms === 1 && comboId == null ? ' s5-fopt__unit--pt' : ''}">for ${s5Plural(rooms, 'room')}</span>` : `${rr ? s5StrikeV(b, rr.full, rr.net) : s5Price(b, tot)} <span class="s5-fopt__unit${rooms === 1 && comboId == null ? ' s5-fopt__unit--pt' : ''}">${comboId != null ? 'trip total, ' : ''}for ${s5Plural(rooms, 'room')}</span>`}</span></span>${k === 'accessible' && s6Pwd(b) ? '<span class="ads-choice__supporting s6-room__auto">Selected for you because a traveler has a disability</span>' : ''}<span class="s7f__rules">${li('people', t.cap)}${t.feats.map(([i, x]) => li(i, x)).join('')}${rooms > 1 && !sold ? li('bedroom', `${s5Plural(n, 'traveler')} need ${rooms} ${t.name}s`, ' s5-room__need') : ''}</span>${sel || sold ? '' : s6SelBtn(false)}</span></label>${sel && inner ? `<div class="s7room__fares">${inner}</div>` : ''}</div>`; };
  return `<div class="s7hd"><h3 class="s7hd__t" id="s7room-h">Choose a room type</h3>${infoLink('s5-rooms', 'Compare room types')}</div>${err}<fieldset class="ads-fieldset s5-fset s7rooms" aria-labelledby="s7room-h">${rtypes.map(card).join('')}</fieldset>`;
}
// Choosing a room type or a room bundle closes one card and opens another. The tapped card stays under the finger, then
// the list glides so the card and the start of its fares can be seen.
function s7Hold(act) {
  return (t, ri) => {
    const lab = t.closest('label'), id = t.id, y = lab ? lab.getBoundingClientRect().top : null; act(t, ri); if (y == null) return;
    const el = document.querySelector(`#device label[for="${id}"]`), sc = el && el.closest('.pane__scroll'); if (!sc) return;
    const z = sc.getBoundingClientRect().height / sc.offsetHeight || 1; sc.scrollTop += (el.getBoundingClientRect().top - y) / z;
    const v = sc.getBoundingClientRect(), box = (el.closest('.s7room') || el).getBoundingClientRect(), top = (box.top - v.top) / z, over = (box.bottom - v.bottom) / z + 16;
    const by = top < 16 ? top - 16 : over > 0 ? Math.min(over, top - 16) : 0;
    if (Math.abs(by) > 1) sc.scrollBy({ top: by, behavior: motionOff() ? 'auto' : 'smooth' });
  };
}
const s7Ends = tr => { const w = tr.closest('.s7car'), [a, b] = w ? w.querySelectorAll('.s7car__btn') : []; if (!a) return; a.setAttribute('aria-disabled', tr.scrollLeft < 2); b.setAttribute('aria-disabled', tr.scrollLeft > tr.scrollWidth - tr.clientWidth - 2); w.classList.toggle('is-all', tr.scrollWidth <= tr.clientWidth + 2);
  const n = w.querySelector('.s7pg__n'), c = tr.children, end = tr.scrollLeft > tr.scrollWidth - tr.clientWidth - 2, at = end ? c.length : Math.min(c.length, Math.round(tr.scrollLeft / (c[0].offsetWidth + 16)) + 1); if (n && n.textContent !== String(at)) n.textContent = at; };
document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('s7car__track')) s7Ends(e.target); }, true);
{ const before = render; render = function () { before(); document.querySelectorAll('#device .s7car__track').forEach(s7Ends); }; }
A['s5-rtype'] = s7Hold(A['s5-rtype']);
// Fares inside a room card sit side by side: Previous and Next move one card, and the place is kept when a fare is chosen
A['s7-fstep'] = t => { const tr = t.closest('.s7car').querySelector('.s7car__track'), c = tr.querySelector('.s7f'); tr.scrollBy({ left: +t.dataset.d * (c.offsetWidth + 16), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
{ const pick = A['s5-pick'];
  if (pick) A['s5-pick'] = (t, ri) => { const tk = t.closest('.s7car__track'), x = tk ? tk.scrollLeft : null; const out = pick(t, ri); if (x != null) { const n = document.querySelector('#device .pane:last-child .s7car__track'); if (n) n.scrollLeft = x; } return out; }; }
// Sprint 6: choosing classes, room types and fare types, and the trip summary, are out of scope for Sprint 5
const s5S6 = () => `<div class="s5-s6">${alertBox('warning', 'Sprint 6 · Out of scope for Sprint 5', 'Classes, room types and fare types are now chosen on Accommodations (Sprint 6). This trip summary isn’t designed yet; it’s shown here to complete the flow.')}</div>`;
const np0 = (fares, cls) => cls !== 'Rooms' && fares.some(f => f[2] != null && f[2] !== f[1]);
// Trip summary after Continue (the cart and add-ons are outside Sprint 5)
SCR.s5sum = (r, ri) => {
  const b = D().booking, sel = D().s5sel || {}, it = intentOf(b);
  const legCard = leg => { const s = sel[leg]; if (!s) return ''; const res = s5Trips(b, leg), tr = res.list.find(x => x.id === s.trip); if (!tr) return ''; const room = s.cls === 'Rooms', total = it === 'pr' ? null : s5SelTotal(b, tr, res, s), n = travelerCount(b), combo = s.combo != null ? s5Combos(tr, res, s.cls, b, s.rtype || undefined)[s.combo] : null;
    return `<div class="ads-summary s5-fsum"><div class="ads-summary__head"><div><p class="ads-summary__title">${leg === 'ret' ? 'Return' : 'Departure'} · ${fmtShort(res.date)}</p><p class="s5-fsum__route">${esc(ST[res.from].city)} → ${esc(ST[res.to].city)}</p></div>${infoLink(`s5-trip:${tr.id}`, 'Details')}</div><p class="s5-fsum__times">${ic(S5_SVC[tr.svc][0], 'ads-icon--sm')} ${esc(tr.name)} ${tr.num} · <b>${s5time(tr.dep + tr.delay)}</b> → <b>${s5time(tr.arr + tr.delay)}</b></p><p class="s5-fsum__route">${combo ? combo.title : room ? `${s5RoomName(s.rtype, s5RoomsFor(b, s.rtype || 'roomette'))} for ${s5Plural(n, 'traveler')}` : `${n} ${s5ClsName(s.cls)} seat${n === 1 ? '' : 's'}`} · ${esc(s.fare)}${s.lvl ? ` · ${s.lvl === 'lower' ? 'Lower' : 'Upper'} level` : ''}${total == null ? '' : ` · ${s5Price(b, total)}`}</p></div>`; };
  snote('Trip summary after Continue: the trip is in the (simulated) cart. Add-ons, seats, traveler details and checkout aren’t part of Sprint 5.');
  return { title: 'Trip summary', kind: 'push', backIcon: true, cls: 'pane--s5',
    body: `${s5S6()}${alertBox('success', 'In your cart', 'Your trip is held in your cart while you finish booking.')}${legCard('dep')}${legCard('ret')}${typeof s7On === 'function' && s7On() ? `<h3 class="s5-dsec s7sum__h">Seats</h3><div class="s7sts">${s7SeatCards(b, false)}</div><div class="handoff"><span class="handoff__tag">Prototype handoff</span><p class="ads-body-small">Payment and checkout come next. They aren’t part of Sprint 7.</p></div>` : `<div class="handoff"><span class="handoff__tag">Prototype handoff</span><p class="ads-body-small">Add-ons (bags, bikes, pets), seats, traveler details and checkout come next. They aren’t part of Sprint 5.</p></div>`}` };
};

// =====================================================================
// Results drawer (proposed, NMA-761 and NMA-1109): Pay with points on Departure and Return, and on a round trip the
// cost of each leg and the trip total as it builds. Built from the existing Pay with points row and Summary list.
// =====================================================================
const s5PtsOk = b => ['standard', 'personal'].includes(intentOf(b)) && !(s5rev() && !D().signedIn); // Sprint 5 review: guests and points are Sprint 6
function s5LegCost(b, leg, s, full) {
  s = s || (D().s5sel || {})[leg]; if (!s) return null;
  const res = s5Trips(b, leg), tr = res.list.find(x => x.id === s.trip); if (!tr || tr.cls[s.cls] == null) return null;
  return s5SelTotal(b, tr, res, s, full);
}
// The chosen class's base price: a multi-segment combination's own price, or the class price
function s5SelTotal(b, tr, res, s, full) {
  const combo = s.combo != null ? s5Combos(tr, res, s.cls, b, s.rtype)[s.combo] : null, fs = s5FareSet(b, tr, res, s.cls, combo, s.rtype);
  const f = fs.fares.find(x => x[0] === s.fare) || fs.fares[0], v = fs.rule ? f[2] : fs.rooms ? f[1] : s5Net(b, f[1], s.cls);
  if (full) return fs.total(f[1]);
  if (s5CartMode(b) && combo && !fs.rule) return combo.netOf(f[1]);
  if (s5CartMode(b) && !fs.rule) return s5RuleTotal(b, tr, s.cls, f[1], fs.rooms).net; // the cart holds the price with savings
  return fs.total(v);
}
const s5Money = (b, v) => intentOf(b) === 'pr' ? 'Pass Rider fare' : v == null ? '—' : b.pay === 'points' && s5PtsOk(b) ? s5Price(b, v) : s5Cents(v);
// pending: the fare being chosen on the Choose a fare screen (its leg and cost), so the total shows before Continue
function s5Drawer(b, leg, pending, noToggle) {
  const rt = b.trip === 'rt', pts = s5PtsOk(b), member = D().signedIn;
  const toggle = pts && !pending && !noToggle ? pointsRow({ id: 's5-points', title: 'Pay with points', sub: b.code && b.pay !== 'points' && !s5rev() ? 'Promo codes and coupons don’t apply to points.' : member ? `${s6Bal().toLocaleString('en-US')} points available` : 'Sign in after you choose a fare to use points.', subHtml: !member && !(b.code && b.pay !== 'points' && !s5rev()) ? `${S5_PTS_SIGNIN} after you choose a fare to use points.` : '', checked: b.pay === 'points', attrs: 'data-a="s5-points"' }) : '';
  // Results show no sign-in prompt for guests (design call, Dec 8, 2026). This sets aside NMA-975 AC1 (sign in from results);
  // the sign-in flow itself is unchanged and still reachable from the rest of the app.
  const signin = '';
  let totals = '';
  if (rt && leg === 'ret') {
    const dep = s5LegCost(b, 'dep'), ret = pending ? pending.cost : null, pr = intentOf(b) === 'pr';
    const row = (l, v, cls = '') => `<div class="s5-tot__row${cls}"><dt>${l}</dt><dd>${v}</dd></div>`;
    const sum = pr ? 'Pass Rider fare' : s5Money(b, (dep || 0) + (ret || 0));
    // Collapsed by default: the summary shows the total; opening it shows each leg. Open or closed is kept while you browse.
    totals = s5CartMode(b) ? `<p class="s5-rttot"><span>${pending ? 'Trip total' : 'Trip total so far'}</span><b>${!pr && (s5LegCost(b, 'dep', null, true) || 0) > (dep || 0) ? `<span class="ads-sr-only">Discount applied. </span>${ic('discount', 'ads-icon--sm s5-ffoot__ic')}` : ''}${sum}</b></p>` : `<details class="ads-accordion ads-accordion--sm s5-totacc"${s5().totOpen ? ' open' : ''}><summary><span class="s5-totacc__sum"><span>${pending ? 'Trip total' : 'Trip total so far'}</span><b>${sum}</b></span>${ic('chevron-down')}</summary><div class="ads-accordion__panel"><dl class="s5-tot" aria-label="Cost of each leg">${row('Departure', s5Money(b, dep))}${row('Return', pending ? s5Money(b, ret) : 'Choose a fare')}</dl></div></details>`;
  }
  return toggle || totals || signin ? `<div class="s5-drawer">${totals}${toggle}${signin}</div>` : '';
}
A['s5-points'] = t => {
  const b = D().booking, on = t.checked;
  const done = () => { b.pay = on ? 'points' : 'cash'; pendingFocus = '#s5-points'; render(); };
  // NMA-761 AC#3: switching to points keeps the code but doesn't use it; the results say so (no dialog, no data lost)
  if (on && b.code) { toast('Prices are in points. Your promo code isn’t used with points.', 'info'); done(); return; }
  done();
};
document.addEventListener('toggle', e => { if (e.target.classList && (e.target.classList.contains('s5-savacc') || e.target.classList.contains('sv__d'))) s5().savOpen = e.target.open; else if (e.target.classList && e.target.classList.contains('s5-totacc')) s5().totOpen = e.target.open; }, true);

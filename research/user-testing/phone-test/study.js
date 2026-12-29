/* Test layer for the round that started December 29: Sale fares, self-transfer wording and the two mini carts.
   It runs on the current prototype, so fares, rules, discounts and rounding all come from the prototype itself.
   It adds only: the sample trains in the Figma frames, the three self-transfer wordings (Figma 1088:137027) and the choice of
   mini cart (Figma 1088:123184, prototype setting TB.s5d). Screens and content follow the Figma section “User Testing” (1110:40203). The earlier rounds' layers (figlayer*.js) are no longer built in.
     STUDY.sx   self | between | change    the self-transfer wording: V1, V2, V3
     STUDY.mc   v1 | v2                    trip total drawer, total savings drawer */
(function () {
  if (window.parent === window && !/study/.test(location.hash)) return;
  var STUDY = window.STUDY = { sx: 'self', mc: 'v1' };
  document.documentElement.classList.add('study');
  window.figSet = function (o) { STUDY.sx = o.sx || 'self'; STUDY.mc = o.mc || 'v1'; TB.s5d = STUDY.mc; studyReset(); };

  /* ---------- Sample trains ---------- */
  var H = function (h, m) { return h * 60 + m; };
  var LISTS = {
    /* Sale and mini cart. Coach at $35 on the 125 is the Figma sample; the 19 has its own amounts so one mini cart does not answer the other. */
    'NYP-BOS': function (by, mk) { return [
      mk(by.t1, { num: '93', name: 'Northeast Regional', dep: H(8, 5), dur: 278, cls: { Coach: 43, Business: 80 } }),
      mk(by.t4, { num: '125', name: 'Northeast Regional', dep: H(10, 35), dur: 281, cls: { Coach: 35, Business: 76, Rooms: 1015 }, sale: ['Coach', 'Rooms'] }),
      mk(by.t3, { num: '137', name: 'Northeast Regional', dep: H(12, 30), dur: 285, cls: { Coach: 46, Business: 84 } }),
      mk(by.t7, { num: '19', name: 'Crescent', dep: H(14, 15), dur: 303, cls: { Coach: 48, Business: 92, Rooms: 1120 }, sale: ['Coach', 'Rooms'] }),
      mk(by.t2, { num: '2168', name: 'Acela', dep: H(16, 0), dur: 222, cls: { Business: 148, First: 261 } })
    ]; },
    /* Self-transfer: the three trips in the Figma results frames. Both trips with a transfer change stations and carry the label, as in the frames. */
    'NYP-WAS': function (by, mk) { return [
      mk(by.t8, { num: '67', name: 'Northeast Regional', dep: H(21, 40), dur: 344, cls: { Coach: 23, Business: 63 } }),
      mk(by.t9, { num: '141 + 195', name: 'Northeast Regional, 2 trains', dep: H(9, 50), dur: 249, layover: 60, self: true, cls: { Coach: 47, Business: 73 }, sale: ['Coach'] }),
      mk(by.t10, { num: '8012 + 2159', name: 'Thruway Bus and Acela', segNames: ['Thruway Bus', 'Acela'], segSvc: ['bus', 'train'], dep: H(12, 20), dur: 294, layover: 70, self: true, cls: { Coach: 35, Business: 71 } })
    ]; }
  };
  var baseTrips = s5Trips;
  s5Trips = function (b, leg) {
    var res = baseTrips(b, leg), make = LISTS[res.from + '-' + res.to]; if (!make) return res;
    var by = {}; res.list.forEach(function (t) { by[t.id] = t; });
    res.list = make(by, function (src, o) { return Object.assign({}, src, { status: 'ok', delay: 0, left: {}, sale: [], add: [], isNew: false, roomSold: [], access: false }, o); });
    res.list.forEach(function (t) {
      var open = Object.keys(t.cls).filter(function (k) { return t.cls[k] != null; });
      t.routes = Array.from(new Set(t.segNames || [t.name])); t.arr = t.dep + t.dur; t.days = Math.floor(t.arr / 1440); t.border = false;
      t.first = t.cls[S5_CLASS_ORDER.find(function (k) { return t.cls[k] != null; })];
      t.low = Math.min.apply(null, open.map(function (k) { return t.cls[k]; }));
    });
    return res;
  };
  /* Each first service arrives at North Philadelphia; the train leaves from 30th Street. 12:20 pm: 2:26 pm, then 3:36 pm. 9:50 am: 11:08 am, then 12:08 pm */
  var baseSegs = s5Segs, FIRST = { '8012 + 2159': 126, '141 + 195': 78 };
  s5Segs = function (t, res) {
    var s = baseSegs(t, res), ride = FIRST[t.num]; if (!t.self || s.length !== 2 || !ride) return s;
    s[0].to = ST.PHN; s[0].arr = s[0].dep + ride; s[1].from = ST.PHL; s[1].dep = s[0].arr + t.layover; s[1].arr = t.arr; return s;
  };
  /* Fares: Coach on the 125 as in the frames; the 19 keeps the same steps. A private room on sale has a Sale fare, like the other classes. */
  var baseFares = s5Fares, LADDER = { 35: [35, 125, 145, 160], 48: [48, 138, 158, 173] };
  s5Fares = function (cls, base, sale, kind) {
    if (cls === 'Coach' && sale && LADDER[base]) return ['Sale', 'Value', 'Flex', 'Flex+'].map(function (n, i) { return [n, LADDER[base][i]]; });
    if (cls === 'Rooms' && sale) return [['Sale', base]].concat(baseFares(cls, base + 90, false, kind));
    return baseFares.apply(this, arguments);
  };

  /* ---------- Self-transfer wording ---------- */
  var NAMED = 'North Philadelphia to 30th Street Station', NAMED_L = 'North Philadelphia Station to 30th Street Station', CITY = 'Philadelphia, PA';
  /* sum: the row in the service summary (bold, dark, gray). line: under the city in the Transfer step (dark, gray), and what follows the time. */
  var SX = {
    self: { card: 'Self-transfer', sum: ['Transfer', 'Self-transfer required', NAMED], line: ['Self-transfer required', NAMED_L], time: '' },
    between: { card: 'Between stations', sum: [CITY, 'Transfer between stations', ''], line: ['Transfer between stations', 'You will need to arrange your own transportation between stations'], time: ' walk' },
    change: { card: 'Change stations', sum: [NAMED, 'Change stations', ''], line: ['Change stations', NAMED_L], time: ' walk' }
  };
  var XI = '<span class="ads-icon ads-icon--sm st-xi" aria-hidden="true"></span>';
  var tpl = function (h) { var d = document.createElement('template'); d.innerHTML = h; return d; };
  var baseRoute = s5TripRoute;
  s5TripRoute = function (t, r) {
    var h = baseRoute(t, r); if (!t.self) return h;
    var w = SX[STUDY.sx], d = tpl(h), q = function (s) { return d.content.querySelector(s); };
    /* The frames show each service from departure to arrival, without its stops */
    d.content.querySelectorAll('.s5tr__row--gap, .s5tr__row--stop').forEach(function (e) { e.remove(); });
    var c = q('.s5ss__c'); if (c) { c.parentElement.classList.add('st-x'); c.previousElementSibling.outerHTML = XI; c.innerHTML = '<b>' + w.sum[0] + '</b><span class="s5ss__self">' + w.sum[1] + '</span>' + (w.sum[2] ? '<span class="st-more">' + w.sum[2] + '</span>' : ''); }
    var y = q('.s5tr__lay .s5tr__body'); if (y) { var time = q('.s5tr__lay .s5tr__t').textContent.replace(/ layover$/, '') + w.time;
      y.innerHTML = '<span class="s5tr__svc">' + XI + '<b>Transfer</b></span><span class="s5tr__val"><span class="s5tr__stn"><span>' + CITY + '</span><span class="s5tr__self">' + w.line[0] + '</span><span class="st-more">' + w.line[1] + '</span></span><span class="s5tr__t">' + time + '</span></span>'; }
    return d.innerHTML;
  };
  ['handoff', 's5trip', 's5fare'].forEach(function (k) {
    var base = SCR[k];
    SCR[k] = function () { var o = base.apply(this, arguments); if (o && typeof o.body === 'string') o.body = o.body.replace(/(<span class="s5k__self">)[^<]*/g, '$1' + SX[STUDY.sx].card); return o; };
  });

  /* ---------- Fare selection, as in the mini cart frames ---------- */
  var FEE = { Sale: '50%', Value: '30%' };
  var INCL = { Coach: [['seat', 'No middle seat and plenty of legroom'], ['shower', 'Shared restroom & shower facilities'], ['agr-rewards', '2 points per dollar']], Business: [['seat', 'Extra legroom and a reserved seat'], ['cafe', 'Complimentary non-alcoholic drinks'], ['agr-rewards', '3 points per dollar']] };
  var li = function (i, x) { return '<span class="ads-choice__supporting s7f__li">' + ic(i, 'ads-icon--sm') + '<span>' + x + '</span></span>'; };
  var rules = function (n, pts) {
    var plus = n === 'Flex+', top = FEE[n] ? [FEE[n] + ' cancellation fee applies'] : ['Changes permitted', 'No cancellation fee'];
    if (!pts) top.push('100% AGR points earned');
    var bags = ['1 free personal item'].concat(plus ? ['2 free carry-on bags', '2 free checked bags, $20/additional bag'] : ['1 free carry-on bag, $20/additional bag']);
    var row = function (x) { return li('check', x); };
    return top.map(row).join('') + '<span class="ads-choice__supporting s7f__bag">' + ic('luggage', 'ads-icon--sm') + 'Baggage allowance</span>' + bags.map(row).join('');
  };
  var baseFare = SCR.s5fare;
  SCR.s5fare = function (r) {
    var o = baseFare.apply(this, arguments), d = tpl(o.body), first = d.content.querySelector('input[name="s5fare"]');
    /* The frames open with the lowest fare selected */
    if (first && !d.content.querySelector('input[name="s5fare"]:checked')) { r.u.fare = first.dataset.v; o = baseFare.apply(this, arguments); d = tpl(o.body); }
    var q = function (s) { return d.content.querySelector(s); }, b = D().booking, cls = r.p.cls, pts = b.pay === 'points', disc = !!(b.disc || b.code || (b.pax && (b.pax.senior || b.pax.child)));
    d.content.querySelectorAll('label.s7f').forEach(function (l) { var i = l.querySelector('input[name="s5fare"]'), u = l.querySelector('.s7f__rules'); if (i && u && (FEE[i.dataset.v] || /^Flex/.test(i.dataset.v))) u.innerHTML = rules(i.dataset.v, pts); });
    var ch = q('.s7card .s7hd__t'); if (ch && /class of service/.test(ch.textContent)) ch.textContent = 'Choose class of service';
    var sub = q('.s6-pts .ads-pointsrow__sub'); if (sub) sub.textContent = s6Bal().toLocaleString('en-US') + ' points available';
    var note = q('.s6-note'); if (note) { if (disc) note.remove(); else if (cls !== 'Rooms') note.querySelector('.s5n__t > span').textContent = pts ? 'One-way price in points per traveler.' : 'One-way price per traveler.'; if (disc) q('.s7card').classList.add('st-nonote'); }
    var on = q('input[name="s5fare"]:checked'), hd = q('#s7fare-h');
    if (INCL[cls] && on && hd) {
      var head = on.closest('label').querySelector('.s5-fopt__head').outerHTML, sec = q('.s7card__sec');
      sec.insertAdjacentHTML('beforeend', '<div class="s7f is-selected st-cls" role="group" aria-label="Your choice"><div class="ads-choice__label">' + head + '<span class="s7f__rules">' + INCL[cls].map(function (x) { return li(x[0], x[1]); }).join('') + '</span><span class="s7f__btn is-on">' + ic('check-circle', 'ads-icon--sm') + 'Selected</span></div></div>');
      var row = hd.parentElement; row.classList.add('st-fh'); var wrap = document.createElement('div'); hd.replaceWith(wrap); wrap.appendChild(hd); wrap.insertAdjacentHTML('beforeend', '<p class="st-fn">' + (pts ? 'One-way price in points per traveler.' : 'One-way price per traveler.') + '</p>');
    }
    o.body = d.innerHTML; return o;
  };

  addEventListener('keydown', function (e) { if (e.key === 'Tab') document.documentElement.classList.add('kbd'); }, true);
  var baseRender = render;
  render = function () { document.documentElement.dataset.to = D().booking.to || ''; return baseRender.apply(this, arguments); };

  /* ---------- What the test page needs to know about the screen ---------- */
  var saw = {}; window.studyReset = function () { saw = {}; };
  window.studyState = function () {
    var pane = document.querySelectorAll('#device section.pane'), p = pane[pane.length - 1], f = p && p.querySelector('input[name="s5fare"]:checked'), s = p && p.querySelector('details.sv__d');
    /* Has the tester had the answer on screen? Half of the line must be inside the scrolling area, or in an open pop-up. */
    var inView = function (e) {
      var sc = e.closest('.pane__scroll'), r = e.getBoundingClientRect(), v = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }, mid = (r.top + r.bottom) / 2; if (!r.height || mid < v.top || mid > v.bottom) return false;
      var top = document.elementFromPoint(Math.min(innerWidth - 2, r.left + 6), Math.min(innerHeight - 1, mid)); return !!top && (e.contains(top) || top.contains(e));
    };
    var some = function (sel, re) { return [].some.call(document.querySelectorAll('#device ' + sel), function (e) { return (!re || re.test(e.textContent)) && inView(e); }); };
    if (!saw.cancel && some('.s7f__li, .cpn-dl dd', /50% cancellation fee|Refund of 50%/)) saw.cancel = true;
    if (!saw.xfer && some('.s5ss__self, .s5tr__self')) saw.xfer = true;
    return { fare: f ? f.dataset.v : '', sav: !!(s && s.open), cancel: !!saw.cancel, xfer: !!saw.xfer };
  };
})();

/* Test layer for the round that started December 29: Sale fares, self-transfer wording and the two mini carts.
   It runs on the current prototype, so fares, rules, discounts and rounding all come from the prototype itself.
   It adds only: the sample trains in the Figma frames, the three self-transfer wordings (Figma 1088:137027) and the choice of
   mini cart (Figma 1088:123184, prototype setting TB.s5d). The earlier rounds' layers (figlayer*.js) are no longer built in.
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
      mk(by.t4, { num: '125', name: 'Northeast Regional', dep: H(10, 35), dur: 281, cls: { Coach: 35, Business: 76 }, sale: ['Coach'] }),
      mk(by.t3, { num: '137', name: 'Northeast Regional', dep: H(12, 30), dur: 285, cls: { Coach: 46, Business: 84 } }),
      mk(by.t7, { num: '19', name: 'Crescent', dep: H(14, 15), dur: 303, cls: { Coach: 48, Business: 92 }, sale: ['Coach'] }),
      mk(by.t2, { num: '2168', name: 'Acela', dep: H(16, 0), dur: 222, cls: { Business: 148, First: 261 } })
    ]; },
    /* Self-transfer: the three trips in the Figma results frames. Only the 12:20 pm trip changes stations, so a tester can tell it from a normal transfer. */
    'NYP-WAS': function (by, mk) { return [
      mk(by.t8, { num: '67', name: 'Northeast Regional', dep: H(21, 40), dur: 344, cls: { Coach: 23, Business: 63 } }),
      mk(by.t9, { num: '141 + 195', name: 'Northeast Regional, 2 trains', dep: H(9, 50), dur: 249, cls: { Coach: 47, Business: 73 }, sale: ['Coach'] }),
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
  /* The bus arrives at North Philadelphia at 2:26 pm; the train leaves 30th Street at 3:36 pm */
  var baseSegs = s5Segs;
  s5Segs = function (t, res) {
    var s = baseSegs(t, res); if (!t.self || s.length !== 2 || t.num !== '8012 + 2159') return s;
    s[0].to = ST.PHN; s[0].arr = s[0].dep + 126; s[1].from = ST.PHL; s[1].dep = s[0].arr + 70; s[1].arr = t.arr; return s;
  };

  /* ---------- Self-transfer wording ---------- */
  var NAMED = 'North Philadelphia to 30th Street Station', NAMED_L = 'North Philadelphia Station to 30th Street Station', CITY = 'Philadelphia, PA';
  var SX = {
    self: { card: 'Self-transfer', sum: [NAMED, 'Self-transfer required'], line: [NAMED_L, 'Self-transfer required'] },
    between: { card: 'Between stations', sum: [CITY, 'Transfer between stations'], line: [CITY, 'You will need to arrange your own transportation between stations'] },
    change: { card: 'Change stations', sum: [NAMED, 'Change stations'], line: [NAMED_L, 'Change stations'] }
  };
  var baseRoute = s5TripRoute;
  s5TripRoute = function (t, r) {
    var h = baseRoute(t, r); if (!t.self) return h;
    var w = SX[STUDY.sx], d = document.createElement('template'); d.innerHTML = h;
    var q = function (s) { return d.content.querySelector(s); }, set = function (s, x) { var e = q(s); if (e) e.textContent = x; };
    set('.s5ss__c b', w.sum[0]); set('.s5ss__self', w.sum[1]);
    set('.s5tr__lay .s5tr__stn > span', w.line[0]); set('.s5tr__self', w.line[1]);
    var lt = q('.s5tr__lay .s5tr__t'); if (lt) lt.textContent = lt.textContent.replace(/ layover$/, '');
    return d.innerHTML;
  };
  ['handoff', 's5trip', 's5fare'].forEach(function (k) {
    var base = SCR[k];
    SCR[k] = function () { var o = base.apply(this, arguments); if (o && typeof o.body === 'string') o.body = o.body.replace(/(<span class="s5k__self">)[^<]*/g, '$1' + SX[STUDY.sx].card); return o; };
  });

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

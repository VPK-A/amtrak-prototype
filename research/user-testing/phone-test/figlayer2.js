/* Figma layer, part 2 (user test only): the design options added to the Figma section “User testing screens”.
   Each option is switched on by a FIG setting; with no setting the screen is the first design in its group.
     FIG.price  guide | inline               Prices explained · A (price guide popup) · B (inline pricing details)
     FIG.nf     clear                        No trains match your filters · A (Clear all filters button)
     FIG.pr     type | time                  Pass Rider pricing · A (by travel type) · B (by departure time)
     FIG.cc     benefits | bybenefit         Compare classes · A (benefits first) · B (compare by benefit)
     FIG.td     tabs | expand | glance | connect | preview   Trip details · A to E
   FIG.ui holds what the tester has opened (tabs and accordions); the bridge reports it to the test page.
   Wording comes from the Figma frames. Prices, trains and times still come from the prototype. */
(function () {
  if (!window.FIG) return;
  var FIG = window.FIG; FIG.ui = FIG.ui || {};
  var $h = function (html) { var t = document.createElement('template'); t.innerHTML = html; return t; };
  var chev = function (up) { return ic(up ? 'chevron-up' : 'chevron-down', 'ads-icon--sm'); };
  A['fig-ui'] = function (t) {
    var k = t.dataset.k, v = t.dataset.v;
    FIG.ui[k] = v == null ? !FIG.ui[k] : (t.dataset.tog != null && FIG.ui[k] === v ? '' : v);
    pendingFocus = '[data-a="fig-ui"][data-k="' + k + '"]' + (v != null ? '[data-v="' + v + '"]' : ''); render();
  };
  var accRow = function (k, label, open, cls, v) { return '<button class="fg2-row' + (cls ? ' ' + cls : '') + '" type="button" data-a="fig-ui" data-k="' + k + '"' + (v != null ? ' data-v="' + v + '" data-tog' : '') + ' aria-expanded="' + !!open + '"><span class="fg2-row__l">' + label + '</span>' + chev(open) + '</button>'; };
  var tabs = function (k, items, cur, label) { return '<div class="ads-tabs ads-tabs--fill fg2-tabs" role="tablist" aria-label="' + label + '">' + items.map(function (it) { return '<button class="ads-tab" type="button" role="tab" aria-selected="' + (it[0] === cur) + '" data-a="fig-ui" data-k="' + k + '" data-v="' + it[0] + '">' + it[1] + '</button>'; }).join('') + '</div>'; };
  var li = function (icn, t) { return '<li class="s5-cx__li">' + ic(icn) + '<span>' + t + '</span></li>'; };
  window.fig2 = { accRow: accRow, tabs: tabs, chev: chev, li: li };

  /* The stops between New York and Boston, as in the Figma trip details (sample route data; the prototype lists none for this route) */
  if (!S5_NEC.some(function (x) { return x[0] === 'Boston'; })) S5_NEC.unshift(['Boston'], ['Back Bay', 'Boston, MA · Back Bay'], ['Providence', 'Providence, RI · Providence'], ['New London', 'New London, CT · Union Station'], ['New Haven', 'New Haven, CT · Union Station'], ['Stamford', 'Stamford, CT · Stamford']);

  /* ---------- Results: prices explained, no trains match ---------- */
  var baseRes = SCR.handoff;
  SCR.handoff = function (r, ri) {
    var o = baseRes(r, ri); if (!o || typeof o.body !== 'string' || !(FIG.price || FIG.nf)) return o;
    var t = $h(o.body), c = t.content, n = c.querySelector('.s5n'), tx = n && n.querySelector('.s5n__t');
    if (tx && FIG.price === 'guide') { Array.prototype.slice.call(tx.childNodes).forEach(function (x) { if (x.nodeType === 3) x.remove(); }); tx.insertAdjacentText('afterbegin', 'One-way prices before seat discounts'); }
    if (n && FIG.price === 'inline') {
      if (tx) tx.remove(); var op = !!FIG.ui.price;
      n.classList.add('fg2-s5n'); n.insertAdjacentHTML('afterend', '<div class="fg2-acc fg2-acc--price">' + accRow('price', 'How seat and room prices work', op)
        + (op ? '<div class="fg2-acc__p"><p class="fg2-k">Seats · per traveler</p><p class="fg2-v">Lowest one-way fare before discounts. Eligible discounts apply in your cart.</p><p class="fg2-k">Rooms · per room</p><p class="fg2-v">One-way total for everyone in the room, including eligible discounts.</p></div>' : '') + '</div>');
    }
    var e = c.querySelector('.s5-empty');
    if (e && FIG.nf === 'clear') { e.classList.add('fg2-nf'); e.innerHTML = '<p class="fg2-nf__t">No trains match your filters</p><p class="fg2-nf__b">Try fewer filters to see more trains.</p><button class="ads-btn fg2-nf__btn" type="button" data-a="s5-sf-reset">Clear all filters</button>'; }
    o.body = t.innerHTML; return o;
  };
  var pb = INFO['s5-pricing'].body;
  INFO['s5-pricing'].body = function () {
    return FIG.price === 'guide' ? '<div class="fg2-info"><p class="fg2-info__h">Seats · per traveler</p><p>Coach, Business and First show the lowest one-way fare for one traveler. Eligible discounts apply in your cart.</p><p class="fg2-info__h">Rooms · per room</p><p>The price covers everyone in the room for one way. Eligible discounts are already included.</p></div>' : pb.apply(this, arguments);
  };

  /* ---------- All trip alerts in one popup (Service or station alerts · B) ---------- */
  var ST_NAME = { NYP: 'New York Penn Station (NYP)', BOS: 'Boston South Station (BOS)', PHL: 'Philadelphia 30th Street Station (PHL)' };
  window.figAlName = function (type) { var m = /^Station alert · (\w+)$/.exec(type); return m ? (ST_NAME[m[1]] || type) : type; };
  INFO['fig-alerts'] = { get title() { return 'Trip alerts (' + s5Alerts(s5Trips(D().booking, 'dep')).length + ')'; }, dlg: true, body: function () {
    return '<div class="fg2-info">' + s5Alerts(s5Trips(D().booking, 'dep')).map(function (a) { return '<p class="fg2-info__h">' + esc(figAlName(a[2])) + '</p><p>' + esc(a[3]) + '. ' + esc(a[4]) + '</p>'; }).join('') + '</div>';
  } };

  /* ---------- Pass Rider pricing · A (by travel type) · B (by departure time) ---------- */
  var PR = [['Coach', '20% off, fully refundable', '$0', '20% off · Fully refundable', '$0'], ['Business', '20% off, $10 to cancel', '$10, nonrefundable', '20% off · $10 cancellation fee', '$10 fare · Nonrefundable'],
    ['Private rooms', '20% off, $25 to cancel', '$25, nonrefundable', '20% off · $25 cancellation fee', '$25 fare · Nonrefundable'], ['Acela Business', '20% off, $10 to cancel', '$10, nonrefundable', '20% off · $10 cancellation fee', '$10 fare · Nonrefundable'],
    ['Acela First', '20% off, $40 to cancel', '$40, nonrefundable', '20% off · $40 cancellation fee', '$40 fare · Nonrefundable']];
  var prb = INFO['s5-prpolicy'].body;
  INFO['s5-prpolicy'].body = function () {
    if (FIG.pr === 'type') {
      var k = FIG.ui.pr === 'business' ? 'business' : 'leisure';
      return '<div class="fg2-pr">' + tabs('pr', [['leisure', 'Leisure travel'], ['business', 'Business travel']], k, 'Travel type') + (k === 'leisure'
        ? '<p class="fg2-pr__h">Leisure fares</p><p class="fg2-pr__p">Over 1 hour before departure, you’ll see retail fares. The 20% discount applies when you select a fare. With 1 hour or less to go, you’ll see the discounted fare.</p><table class="fg2-pr__tb"><thead><tr><th scope="col">Class</th><th scope="col">Over 1 hour</th><th scope="col">1 hour or less</th></tr></thead><tbody>'
          + PR.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td><td>' + x[2] + '</td></tr>'; }).join('') + '</tbody></table><p class="fg2-pr__h">Other discounts</p><p class="fg2-pr__p">Eligible child and disability discounts also apply.</p>'
        : '<p class="fg2-pr__h">Eligible fares are $0</p><p class="fg2-pr__p">Every eligible class shows $0 when you travel on employee business.</p><p class="fg2-pr__h">On Acela</p><p class="fg2-pr__p">You can book Acela Business. Acela First is unavailable for employee business travel.</p>') + '</div>';
    }
    if (FIG.pr === 'time') {
      var late = FIG.ui.pr === 'late';
      return '<div class="fg2-pr">' + tabs('pr', [['early', 'Over 1 hour'], ['late', '1 hour or less']], late ? 'late' : 'early', 'Time before departure')
        + '<p class="fg2-pr__h">' + (late ? '1 hour or less before departure' : 'More than 1 hour before departure') + '</p><p class="fg2-pr__p">' + (late ? 'Search results show your discounted leisure fare.' : 'Search results show retail prices. Your 20% leisure discount applies at fare selection.') + '</p><dl class="fg2-pr__dl">'
        + PR.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[late ? 4 : 3] + '</dd>'; }).join('') + '</dl><p class="fg2-pr__h">Other discounts and business travel</p><p class="fg2-pr__p">Eligible child and disability discounts also apply. Employee business fares are $0. Acela First is unavailable for business travel.</p></div>';
    }
    return prb.apply(this, arguments);
  };

  /* ---------- Compare classes · A (benefits first) · B (compare by benefit) ---------- */
  var BEN = [['seat', 'Seating and sleeping', ['Wide, reclining seats with no middle seat', 'Wider reserved seat with extra legroom', 'Single seats on one side, pairs on the other', 'Roomette seats convert to upper and lower beds']],
    ['food', 'Meals and drinks', ['Food and drinks for purchase in the café', 'Free non-alcoholic drinks', 'Meals served at your seat', 'Complimentary meals in the dining car']],
    ['board', 'Boarding', ['Standard boarding', 'Standard boarding', 'Priority boarding', 'Priority boarding at select stations']],
    ['lounge', 'Lounge access', ['Not included', 'Not included', 'Club lounge before you board', 'Lounge access at select stations and a dedicated First Class attendant']],
    ['points', 'Guest Rewards points', ['2 points per dollar', '3 points per dollar', '3 points per dollar', '3 points per dollar']]];
  var BEN_WHO = ['Coach · Northeast Regional', 'Business · Northeast Regional', 'First · Acela', 'Private room · California Zephyr'];
  var cb = INFO['s5-classes'].body;
  INFO['s5-classes'].body = function () {
    var html = cb.apply(this, arguments);
    if (!FIG.cc || html.indexOf('s5-cx__tabs') < 0) return html;
    var t = $h(html), c = t.content, panel = c.querySelector('.s5-cx__panel'), media = c.querySelector('.s5-cx__media'), link = c.querySelector('.s5-cx__link');
    if (FIG.cc === 'benefits') {
      // the text and the list of benefits come first, the photo after them
      if (media && link) link.before(media);
      if (panel) panel.classList.add('fg2-cx--ben');
      return t.innerHTML;
    }
    var mode = FIG.ui.ccMode === 'class' ? 'class' : 'benefit', top = tabs('ccMode', [['benefit', 'By benefit'], ['class', 'By class']], mode, 'How to compare');
    if (mode === 'benefit') {
      var cur = FIG.ui.ccAcc == null ? 'seat' : FIG.ui.ccAcc;
      return '<div class="s5-cx fg2-cx">' + top + '<p class="fg2-cx__hint">Choose a benefit to see how it varies by class and train.</p><div class="fg2-acc">' + BEN.map(function (b) {
        var op = cur === b[0];
        return accRow('ccAcc', b[1], op, '', b[0]) + (op ? '<div class="fg2-acc__p">' + b[2].map(function (x, i) { return '<p class="fg2-k">' + BEN_WHO[i] + '</p><p class="fg2-v">' + x + '</p>'; }).join('') + '</div>' : '');
      }).join('') + '</div>' + (link ? link.outerHTML : '') + '</div>';
    }
    var tb = c.querySelector('.s5-cx__tabs'), st = s5(), curTab = (tb.querySelector('[aria-selected="true"]') || {}).dataset.v;
    var sel = '<div class="fg2-cx__sel"><label class="fg2-cx__f"><span>Class</span><span class="ads-control ads-control--select"><select id="fg2-cls" aria-label="Class">' + S5_CMP_TABS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === curTab ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' + ic('chevron-down') + '</span></label></div>';
    tb.remove(); var root = c.querySelector('.s5-cx'); if (root) { root.classList.add('fg2-cx'); root.insertAdjacentHTML('afterbegin', top + sel); }
    return t.innerHTML;
  };
  document.addEventListener('change', function (e) { if (e.target && e.target.id === 'fg2-cls') { s5().cmpTab = e.target.value; pendingFocus = '#fg2-cls'; render(); } });

  /* ---------- Trip details · A to E ---------- */
  var INCL = [['seat', 'Reserved seating'], ['wifi', 'Free Wi-Fi'], ['speaker-off', 'Quiet Car'], ['wheelchair', 'Accessible boarding ramp'], ['luggage', 'Carry-on baggage']];
  var BUY = [['cafe', 'Café snacks and drinks'], ['luggage', 'Bicycle space by reservation']];
  var ul = function (items) { return '<ul class="s5-cx__list fg2-ul">' + items.map(function (x) { return li(x[0], x[1]); }).join('') + '</ul>'; };
  var card = function (h, inner, cls) { return '<div class="fg2-card' + (cls ? ' ' + cls : '') + '">' + (h ? '<p class="fg2-card__h">' + h + '</p>' : '') + inner + '</div>'; };
  function stopsOf(t, res) { return t.segs > 1 ? 0 : s5Between(ST[res.from].city, ST[res.to].city).length; }
  function routeHtml(t, res, open) {
    var st = s5(), keep = st.stops; st.stops = Object.assign({}, keep);
    for (var i = 0; i < (t.segs || 1); i++) if (open) st.stops[t.id + '-' + i] = true;
    var h = s5TripRoute(t, res); st.stops = keep; return h;
  }
  function amenCount(h) { return (h.match(/<details/g) || []).length; }
  var baseTrip = SCR.s5trip;
  SCR.s5trip = function (r, ri) {
    var o = baseTrip(r, ri), v = FIG.td;
    if (!v || !r.u.ready || typeof o.body !== 'string' || o.body.indexOf('s5tp__wrap') < 0) return o;
    var b = D().booking, leg = r.p.leg === 'ret' ? 'ret' : 'dep', res = s5Trips(b, leg), t = res.list.find(function (x) { return x.id === r.p.trip; }); if (!t) return o;
    var d = $h(o.body), wrap = d.content.querySelector('.s5tp__wrap'), ui = FIG.ui, n = stopsOf(t, res), multi = t.segs > 1;
    var amen = s5TripAmenities(t, res).replace(/<h4 class="s5fa__h">[\s\S]*?<\/h4>/, '').replace(/<p class="s5fa__one">[\s\S]*?<\/p>/, '').replace(/(<details[^>]*) open/g, '$1');
    var stopsLbl = multi ? (t.segs - 1) + ' transfer' : n + ' stop' + (n === 1 ? '' : 's');
    if (v === 'tabs') {
      var tab = ui.tdTab === 'amen' ? 'amen' : 'route';
      wrap.innerHTML = '<div class="s5tp__card fg2-td">' + tabs('tdTab', [['route', 'Route · ' + stopsLbl], ['amen', 'Amenities (' + amenCount(amen) + ')']], tab, 'Trip details') + '<div class="s5tp__panel" role="tabpanel">' + (tab === 'route' ? s5TripRoute(t, res) : amen) + '</div></div>';
    } else if (v === 'expand') {
      var ro = ui.tdRoute == null ? true : !!ui.tdRoute, ao = !!ui.tdAmen;
      wrap.innerHTML = '<div class="s5tp__card fg2-td fg2-td--acc">' + accRow('tdRoute', 'Route · ' + stopsLbl, ro) + (ro ? '<div class="fg2-acc__p fg2-acc__p--route">' + s5TripRoute(t, res) + '</div>' : '')
        + accRow('tdAmen', 'Amenities and services', ao) + (ao ? '<div class="fg2-acc__p fg2-acc__p--amen">' + amen + '</div>' : '') + '</div>';
      if (ui.tdRoute == null) ui.tdRoute = true;
    } else if (v === 'glance') {
      var so = !!ui.tdStops;
      wrap.innerHTML = '<div class="fg2-stack">' + card('', '<p class="fg2-card__top"><span>' + esc(ST[res.from].city) + ' to ' + esc(ST[res.to].city) + '</span>' + (n ? '<button class="ads-link ads-link--sm linkbtn" type="button" data-a="fig-ui" data-k="tdStops" aria-expanded="' + so + '">' + (so ? 'Hide ' : 'View ') + stopsLbl + '</button>' : '') + '</p>'
        + (so ? '<p class="fg2-card__p">' + fmtWeekday(res.date).slice(0, 3) + ', ' + fmtDate(res.date).replace(/, \d+$/, '') + ' · Times may change before departure.</p><div class="fg2-route">' + routeHtml(t, res, true) + '</div>' : '<p class="fg2-card__p">' + (multi ? 'You change trains on this trip.' : 'Stay on the same train for all ' + stopsLbl + '.') + ' Times may change before departure.</p>'), 'fg2-card--route')
        + card('Included on board', ul(INCL)) + card('Available for purchase', ul(BUY)) + '</div>';
    } else if (v === 'connect') {
      var rh = $h(s5TripRoute(t, res)), secs = Array.prototype.slice.call(rh.content.querySelectorAll('section.s5tr')), segs = multi ? s5Segs(t, res) : [];
      var parts = secs.map(function (s, i) {
        var q = segs[i], nx = segs[i + 1];
        return card('', s.outerHTML, 'fg2-card--seg') + (q && nx && q.layover ? '<div class="fg2-note" role="note">' + ic('info-circle') + '<span><b>' + s5kDur(q.layover) + ' to change trains</b><span>At ' + esc(q.to.name) + ', board train ' + String(nx.num) + ' for ' + esc(nx.to.city) + ' at ' + s5kTime(nx.dep) + '.</span></span></div>' : '');
      });
      wrap.innerHTML = '<div class="fg2-stack fg2-stack--seg"><p class="fg2-card__top fg2-card__top--bare"><span>' + (multi ? t.segs + ' trains · ' + (t.segs - 1) + ' transfer' + (t.segs > 2 ? 's' : '') : '1 train · Direct') + '</span><button class="ads-link ads-link--sm linkbtn" type="button" data-a="info" data-topic="fig-svc:' + t.id + '">Services by train</button></p>' + parts.join('') + '</div>';
    } else if (v === 'preview') {
      wrap.innerHTML = '<div class="fg2-stack"><p class="fg2-card__top fg2-card__top--bare"><span>' + (multi ? (t.segs - 1) + ' transfer' : 'Direct · ' + stopsLbl) + '</span><button class="ads-link ads-link--sm linkbtn" type="button" data-a="info" data-topic="fig-route:' + t.id + '">View route and stops</button></p>'
        + '<figure class="fg2-photo"><img src="' + S5_CMP_IMG.Coach + '" alt="Coach seats"><figcaption><span>Coach seats on ' + esc((t.segNames || [t.name.replace(/, \d trains$/, '')])[0]) + ' trains.</span><span class="fg2-pg" aria-hidden="true">' + ic('chevron-left', 'ads-icon--sm') + '<u>1/3</u>' + ic('chevron-right', 'ads-icon--sm') + '</span></figcaption></figure>'
        + card('On board', ul([['wifi', 'Free Wi-Fi and power at your seat'], ['speaker-off', 'Quiet Car'], ['wheelchair', 'Accessible boarding ramp']]) + '<p class="fg2-k">Available for purchase</p><p class="fg2-v">Café food and drinks, bicycle space</p>') + '</div>';
    }
    o.body = d.innerHTML; o.cls = (o.cls || '') + ' pane--fg2td';
    return o;
  };
  var tripOf = function (id) { var res = s5Trips(D().booking, 'dep'); return [res.list.find(function (x) { return x.id === id; }), res]; };
  function svcBody(id) {
    var x = tripOf(id), t = x[0], res = x[1]; if (!t) return '';
    var segs = t.segs > 1 ? s5Segs(t, res) : [{ name: t.name, num: t.num, from: ST[res.from], to: ST[res.to], dep: t.dep, arr: t.arr }];
    return '<div class="fg2-stack fg2-stack--info">' + segs.map(function (q, i) {
      var first = i === 0;
      return card(String(q.num) + ' ' + esc(q.name), '<p class="fg2-card__p">' + esc(q.from.city) + ' to ' + esc(q.to.city) + ' · ' + s5kTime(q.dep) + ' to ' + s5kTime(q.arr) + '</p>'
        + ul([['seat', 'Coach and Business'], ['wifi', 'Free Wi-Fi']].concat(first ? [['speaker-off', 'Quiet Car'], ['wheelchair', 'Accessible boarding ramp']] : [['wheelchair', 'Accessible boarding ramp'], ['luggage', 'Checked baggage']]))
        + '<p class="fg2-k">Available for purchase</p><p class="fg2-v">' + (first ? 'Café food and drinks, bicycle space' : 'Café food and drinks') + '</p>');
    }).join('') + '</div>';
  }
  function routeBody(id) { var x = tripOf(id), t = x[0], res = x[1]; if (!t) return ''; var n = stopsOf(t, res); return '<div class="fg2-stack fg2-stack--info">' + card('', '<p class="fg2-card__p">' + fmtWeekday(res.date).slice(0, 3) + ', ' + fmtDate(res.date).replace(/, \d+$/, '') + ' · ' + n + ' stops · ' + s5kDur(t.dur) + '</p><div class="fg2-route">' + routeHtml(t, res, true) + '</div>', 'fg2-card--route') + '</div>'; }
  var baseTopic = infoTopic;
  infoTopic = function (topic) {
    if (topic.indexOf('fig-svc:') === 0) return { title: 'Services by train', body: function () { return svcBody(topic.split(':')[1]); } };
    if (topic.indexOf('fig-route:') === 0) return { title: 'Route and stops', body: function () { return routeBody(topic.split(':')[1]); } };
    return baseTopic(topic);
  };

  var baseSet = window.figSet;
  window.figSet = function (o) {
    ['price', 'nf', 'pr', 'cc', 'td'].forEach(function (k) { FIG[k] = ''; });
    FIG.ui = {}; FIG.start = 'class';
    baseSet(o);
  };
})();

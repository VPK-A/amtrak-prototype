/* Figma layer for the user test (appended to the prototype build for the test only).
   Brings the prototype in line with the Figma section under test (“User testing screens”) and adds the layout options being compared. Settings come from the test page through the bridge:
     FIG.alerts  chevron | more | accordion   (in the test: V1, V2 and the all-collapsed row; stacked, cats and modal are no longer tested)
     FIG.cx      inplace | bottom          (in the test; bottomTitle is no longer tested)
     FIG.fare    stacked | nested | aitac  (in the test: full scroll, fares side by side, and the stepped Aitac reference)
     FIG.disc    the discount wording; FIG.discMode  card (a line on each card) | banner (one message above the list)
     FIG.mark    button                    (in the test: Select and Selected buttons; bar, pill and none are no longer tested)
   The prototype's business rules are untouched: fares, room types and prices still come from its own functions. */
(function () {
  var on = window.parent !== window || /fig/.test(location.hash);
  if (!on) return;
  var FIG = window.FIG = { alerts: 'stacked', cx: 'inplace', fare: 'stacked', mark: 'bar', alOpen: false, cf: null };
  document.documentElement.classList.add('fig');
  var $h = function (html) { var t = document.createElement('template'); t.innerHTML = html; return t; };

  /* ---------- Trips: the trains in the Figma designs (New York to Boston) ---------- */
  var baseTrips = s5Trips;
  s5Trips = function (b, leg) {
    var res = baseTrips(b, leg);
    if (!(res.from === 'NYP' && res.to === 'BOS') || s5().outcome === 'soldout' || s5().outcome === 'single') return res;
    var by = {}; res.list.forEach(function (t) { by[t.id] = t; });
    var two = by.t9, mk = function (src, o) { return Object.assign({}, src, { left: {}, sale: [], add: [], isNew: false, roomSold: [], access: false }, o); };
    var H = function (h, m) { return h * 60 + m; };
    var list = [
      mk(by.t3, { num: '93', name: 'Northeast Regional', dep: H(9, 25), delay: 25, status: 'delayed', dur: 287, cls: { Coach: null, Business: 80 }, add: ['Pet'] }),
      mk(two, { id: 't9', num: '141 + 195', name: 'Northeast Regional, 2 trains', dep: H(9, 50), dur: 370, cls: { Coach: 48 }, add: ['Bike'] }),
      mk(by.t4, { num: '125', name: 'Northeast Regional', dep: H(10, 35), dur: 281, cls: { Coach: 35, Business: 76, Rooms: 346 }, sale: ['Coach'], add: ['Bike', 'Pet'] }), // Rooms is for fare selection only, so all three classes show there; the results card hides it (figlayer3.css)
      mk(by.t5, { num: '79', name: 'Carolinian', dep: H(11, 15), dur: 295, status: 'canceled', cls: { Coach: 39, Business: 75 } }),
      mk(by.t7, { num: '19', name: 'Crescent', dep: H(14, 15), dur: 303, cls: { Coach: 28, Business: 68, Rooms: 346 }, sale: ['Coach'], left: { Rooms: 1 }, access: true, add: ['Bike', 'Pet'] }),
      mk(by.t6, { num: '1440', name: 'Acela', dep: H(15, 40), dur: 222, cls: { Business: null, First: null } }),
      mk(two, { id: 't2', num: '2165 + 67', name: 'Acela and Northeast Regional, 2 trains', segNames: ['Acela', 'Northeast Regional'], dep: H(16, 5), dur: 285, cls: { Coach: 23, Business: 63 }, left: { Coach: 2, Business: 2 } }),
      mk(two, { id: 't8', num: '105 + 66', name: 'Carolinian and Northeast Regional, 2 trains', segNames: ['Carolinian', 'Northeast Regional'], dep: H(17, 40), dur: 21 * 60 + 5, layover: 600, cls: { Coach: 23, Business: 63 }, left: { Coach: 3, Business: 3 } })
    ];
    if (FIG.newTrain) list[2].isNew = true;
    if (FIG.selfT) list[6].self = true; // Trip details: Self-transfer (the 4:05 pm trip)
    list.forEach(function (t) {
      t.routes = Array.from(new Set(t.segNames || [t.name])); t.arr = t.dep + t.dur; t.days = Math.floor((t.arr + t.delay) / 1440);
      var open = Object.keys(t.cls).filter(function (k) { return t.cls[k] != null; });
      t.first = (function (k) { return k ? t.cls[k] : Infinity; })(S5_CLASS_ORDER.find(function (k) { return t.cls[k] != null; }));
      t.low = Math.min.apply(null, open.map(function (k) { return t.cls[k]; }).concat(Infinity)); t.border = false;
    });
    res.list = list; return res;
  };

  /* ---------- Results: alert layouts and where canceled and sold-out trains sit ---------- */
  A['fig-al'] = function () { FIG.alOpen = !FIG.alOpen; pendingFocus = '.pane:last-child [data-a="fig-al"]'; render(); };
  var chev = function (up) { return ic(up ? 'chevron-up' : 'chevron-down', 'ads-icon--sm'); };
  function alerts(root) {
    var sec = root.querySelector('.s5-alerts'); if (!sec) return;
    var ul = sec.querySelector('.s5-alerts__list'), items = Array.prototype.slice.call(ul.children), n = items.length, open = FIG.alOpen, v = FIG.alerts;
    sec.classList.add('fg-al', 'fg-al--' + v);
    if (v === 'stacked' || !n) return;
    var btn = function (cls, inner, label) { return '<button class="' + cls + '" type="button" data-a="fig-al" aria-expanded="' + open + '"' + (label ? ' aria-label="' + label + '"' : '') + '>' + inner + '</button>'; };
    if (v === 'accordion') {
      ul.insertAdjacentHTML('beforebegin', btn('fg-al__row', '<span class="fg-al__t">Trip alerts (' + n + ')' + ic('info-circle', 'ads-icon--sm') + '</span>' + chev(open)));
      if (!open) ul.remove();
    } else if (v === 'chevron') {
      ul.insertAdjacentHTML('beforebegin', '<p class="fg-al__h">Trip alerts (' + n + ')</p>');
      if (!open) items.slice(1).forEach(function (li) { li.remove(); });
      if (n > 1) ul.insertAdjacentHTML('afterend', btn('fg-al__chev', chev(open), open ? 'Show fewer alerts' : 'Show all ' + n + ' alerts'));
    } else if (v === 'more') {
      if (n > 1) {
        var rest = document.createElement('ul'); rest.className = 'fg-al__rest s5-alerts__list';
        items.slice(1).forEach(function (li) { rest.appendChild(li); });
        ul.insertAdjacentHTML('afterend', btn('fg-al__row fg-al__row--more', '<span class="fg-al__t">More trip alerts (' + (n - 1) + ')</span>' + chev(open)));
        if (open) sec.appendChild(rest);
      }
    } else if (v === 'cats' || v === 'modal') {
      var bk = D().booking, ty = function (li) { return li.querySelector('.s5-alert__type'); }, raw = items.map(function (li) { return (ty(li) || {}).textContent || ''; });
      items.forEach(function (li, i) { var e = ty(li); if (e) e.textContent = i === 0 && /^Service alert/.test(raw[0]) ? 'Service alert · ' + bk.from + ' to ' + bk.to : figAlName(raw[i]); });
      items.slice(1).forEach(function (li) { li.remove(); });
      if (v === 'modal') {
        var l = items[0].querySelector('.s5-al__l');
        if (l && n > 1) l.outerHTML = '<button class="ads-link linkbtn s5-al__l" type="button" data-a="info" data-topic="fig-alerts">View all ' + n + ' alerts</button>';
        return;
      }
      // the other alerts are grouped by kind; each kind is a row that opens in place
      var G = [['station', 'Station alerts', /^Station alert/], ['notice', 'Passenger service notices', /notice/i], ['service', 'Service alerts', /./]], used = {};
      G.forEach(function (g) {
        var mine = items.filter(function (li, i) { if (i === 0 || used[i] || !g[2].test(raw[i])) return false; used[i] = 1; return true; }); if (!mine.length) return;
        var op = (FIG.ui || {}).al === g[0];
        sec.insertAdjacentHTML('beforeend', '<button class="fg-al__row fg-al__row2" type="button" data-a="fig-ui" data-k="al" data-v="' + g[0] + '" data-tog aria-expanded="' + op + '"><span class="fg-al__t">' + g[1] + ' (' + mine.length + ')</span>' + chev(op) + '</button>');
        if (op) { var u = document.createElement('ul'); u.className = 'fg-al__grp s5-alerts__list'; mine.forEach(function (li) { u.appendChild(li); }); sec.appendChild(u); }
      });
    }
  }
  function offCards(root) {
    var list = root.querySelector('.s5-list'); if (!list) return;
    var off = [];
    Array.prototype.forEach.call(list.children, function (li) {
      var st = li.querySelector('.s5k__status--error, .s5k__status--info'); if (!st || li.querySelector('.s5k__cos')) return;
      var det = li.querySelector('.s5k__details'); if (det) det.replaceWith(st);
      var tags = li.querySelector('.s5k__tags'); if (tags && !tags.textContent.trim()) tags.remove();
      li.classList.add('fg-off'); off.push(li);
    });
    if (!off.length || FIG.cx === 'inplace') return;
    if (FIG.cx === 'bottom') { off.forEach(function (li) { list.appendChild(li); }); return; }
    var ul = document.createElement('ul'); ul.className = list.className + ' fg-offlist'; ul.setAttribute('aria-labelledby', 'fg-offh');
    off.forEach(function (li) { ul.appendChild(li); });
    list.insertAdjacentHTML('afterend', '<h4 class="fg-offh" id="fg-offh">Sold out and canceled trains</h4>'); list.nextElementSibling.after(ul);
  }
  var baseRes = SCR.handoff;
  SCR.handoff = function (r, ri) {
    var o = baseRes(r, ri); if (!o || typeof o.body !== 'string' || o.body.indexOf('s5-list') < 0) return o;
    var t = $h(o.body); alerts(t.content); offCards(t.content); o.body = t.innerHTML;
    if (FIG.discMode === 'banner') {
      // one message above the list in place of the line on each card
      var had = false; t.content.querySelectorAll('.s5k__callout').forEach(function (c) { had = true; var w = c.parentNode; c.remove(); if (w && w.classList.contains('s5k__tags') && !w.textContent.trim()) w.remove(); });
      var ls = t.content.querySelector('.s5-list');
      if (had && ls) ls.insertAdjacentHTML('beforebegin', '<button class="fg-disc" type="button" data-a="info" data-topic="s5-disc" data-k="fg-disc">' + ic('discount', 'ads-icon--sm') + '<span class="fg-disc__t"><b>' + (FIG.disc || 'Discount will be applied in your cart') + '</b><span>Prices on this list are before discounts.</span></span></button>');
      o.body = t.innerHTML;
    } else if (FIG.disc) o.body = o.body.split('<span>Discount will be applied to cart</span>').join('<span>' + FIG.disc + '</span>');
    return o;
  };

  /* ---------- Fare selection (Sprint 6 screens 12/15) ---------- */
  var usd = function (v) { return '$' + (Math.round(v * 100) % 100 ? v.toFixed(2) : Math.round(v).toLocaleString('en-US')); };
  function fareBullets(n) {
    var f = S5_FT[n], pct = (f.cancel.match(/(\d+)%/) || [])[1];
    var top = pct ? [pct + '% cancellation fee applies'] : ['Changes permitted', 'No cancellation fee'];
    top.push('100% AGR points earned');
    var bag = ['1 free personal item', f.carry + ' free carry-on bag' + (f.carry > 1 ? 's' : '') + (f.checked ? '' : ', $20/additional bag')];
    if (f.checked) bag.push(f.checked + ' free checked bag' + (f.checked > 1 ? 's' : '') + ', $20/additional bag');
    return { top: top, bag: bag };
  }
  var row = function (t, icn, cls) { return '<li class="fg-b' + (cls ? ' ' + cls : '') + '">' + ic(icn || 'check', 'ads-icon--sm') + '<span>' + t + '</span></li>'; };
  var bl = function (n) { if (!n || !S5_FT[n]) return ''; var x = fareBullets(n); return '<ul class="fg-bl">' + x.top.map(function (t) { return row(t); }).join('') + '</ul><ul class="fg-bl">' + row('Baggage allowance', 'luggage', 'fg-b--h') + x.bag.map(function (t) { return row(t); }).join('') + '</ul>'; };
  var head = function (label, link) { return '<div class="fg-h"><span class="fg-h__l">' + label + '</span>' + (link || '') + '</div>'; };
  var lnk = function (topic, label) { return '<button class="ads-link linkbtn fg-lnk" type="button" data-a="info" data-topic="' + topic + '">' + label + '</button>'; };
  var mark = function (pos) {
    if (FIG.mark === 'bar' && pos === 'top') return '<span class="fg-mark fg-mark--bar">Selected</span>';
    if (FIG.mark === 'pill' && pos === 'in') return '<span class="fg-mark fg-mark--pill">' + ic('check-circle', 'ads-icon--sm') + 'Selected</span>';
    return '';
  };
  var sbtn = function (s) { return FIG.mark === 'button' ? '<span class="fg-mark fg-mark--btn' + (s ? ' is-on' : '') + '">' + (s ? ic('check-circle', 'ads-icon--sm') + 'Selected' : 'Select') + '</span>' : ''; };
  var radio = function (s) { return FIG.mark === 'button' ? '' : ic(s ? 'radio-selected' : 'radio-unselected'); };
  var sel = function (on, a, v, cls, inner, label) { return '<div class="' + cls + (on ? ' is-sel' : '') + '" role="radio" tabindex="0" aria-checked="' + on + '" data-a="' + a + '" data-v="' + v + '"' + (label ? ' aria-label="' + label + '"' : '') + '>' + inner + '</div>'; };
  var note = '<p class="fg-note"><span>One-way price per traveler. Discounts applied later.</span><button class="ads-icon-btn ads-icon-btn--sm fg-note__i" type="button" data-a="info" data-topic="s5-pricing" aria-label="How prices are shown">' + ic('info-circle', 'ads-icon--sm') + '</button></p>';
  /* Fares side by side, as a carousel: one fare per step, Previous and Next with 44px targets (disabled at the ends),
     and "Fare 1 of 4" announced politely as the tester swipes, steps or arrows through. */
  var pager = function (n) { return '<div class="fg-pager" role="group" aria-label="Fare carousel controls"><button type="button" data-a="fig-car" data-d="-1" aria-label="Previous fare">' + ic('chevron-left', 'ads-icon--sm') + '</button><span class="fg-pager__n" aria-live="polite" aria-atomic="true">Fare 1 of ' + n + '</span><button type="button" data-a="fig-car" data-d="1" aria-label="Next fare">' + ic('chevron-right', 'ads-icon--sm') + '</button></div>'; };
  var carAt = function (c) { var k = c.children, max = c.scrollWidth - c.clientWidth, x = c.scrollLeft, best = 0, i; if (max > 0 && x >= max - 2) return k.length - 1; for (i = 1; i < k.length; i++) if (Math.abs(k[i].offsetLeft - k[0].offsetLeft - x) < Math.abs(k[best].offsetLeft - k[0].offsetLeft - x)) best = i; return best; };
  var carGo = function (c, i) { var k = c.children; i = Math.max(0, Math.min(k.length - 1, i)); c.scrollTo({ left: k[i].offsetLeft - k[0].offsetLeft, behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return i; };
  var carSync = function (c) { var w = c.closest('.fg-carwrap'), p = w && w.querySelector('.fg-pager'); if (!p) return; var i = carAt(c), n = c.children.length, t = 'Fare ' + (i + 1) + ' of ' + n, lab = p.querySelector('.fg-pager__n'), b = p.querySelectorAll('button'); if (lab.textContent !== t) lab.textContent = t; b[0].disabled = i === 0; b[1].disabled = i === n - 1; };
  A['fig-car'] = function (t) { var c = t.closest('.fg-carwrap').querySelector('[data-car]'); carGo(c, carAt(c) + +t.dataset.d); };
  document.addEventListener('keydown', function (e) { var k = e.target.closest && e.target.closest('.fg-car [role="radio"]'); if (!k || ['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return; var c = k.parentNode, all = [].slice.call(c.children), i = all.indexOf(k), j = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : i + (e.key === 'ArrowRight' ? 1 : -1); if (j < 0 || j >= all.length) return; e.preventDefault(); all[j].focus({ preventScroll: true }); carGo(c, j); }, true);

  function faresHtml(fares, pick, layout, room) {
    var price = function (f) { return usd(f[2] != null ? f[2] : f[1]); };
    var saleIc = function (n) { return n === 'Sale' ? '<span class="fg-sale$" aria-hidden="true">$</span>' : ''; };
    if (layout === 'stacked') return '<div class="fg-fares" role="radiogroup" aria-label="Fare">' + fares.map(function (f) {
      var s = f[0] === pick;
      return sel(s, 's5-pick', f[0], 'fg-fare', '<span class="fg-fare__top">' + radio(s) + '<b class="fg-fare__n">' + f[0] + '</b><b class="fg-fare__p">' + price(f) + '</b></span>' + (f[0] === 'Sale' && FIG.mark !== 'button' ? '<span class="fg-tag">Sale</span>' : '') + '<div class="fg-fare__b">' + bl(f[0]) + sbtn(s) + '</div>', f[0] + ', ' + price(f));
    }).join('') + '</div>';
    if (layout === 'nested') return '<div class="fg-carwrap fg-carwrap--car" role="group" aria-roledescription="carousel" aria-label="Fares"><div class="fg-car" data-car="f" role="radiogroup" aria-label="Fare">' + fares.map(function (f) {
      var s = f[0] === pick;
      return sel(s, 's5-pick', f[0], 'fg-card' + (s && !room && FIG.mark === 'bar' ? ' has-bar' : ''), (s && !room ? mark('top') : '') + '<div class="fg-card__in">' + (s && !room ? mark('in') : '') + '<span class="fg-card__top"><b class="fg-fare__n">' + f[0] + saleIc(f[0]) + '</b><b class="fg-fare__p' + (f[0] === 'Sale' ? ' is-sale' : '') + '">' + price(f) + '</b></span>' + bl(f[0]) + sbtn(s) + '</div>', f[0] + ', ' + price(f));
    }).join('') + '</div>' + pager(fares.length) + '</div>';
    return '<div class="fg-carwrap"><div class="fg-tiles" data-car="t" role="radiogroup" aria-label="Fare">' + fares.map(function (f) {
      var s = f[0] === pick;
      return sel(s, 's5-pick', f[0], 'fg-tile' + (s && FIG.mark !== 'none' ? ' has-bar' : ''), (s && FIG.mark !== 'none' ? '<span class="fg-mark fg-mark--bar">Selected</span>' : '') + '<span class="fg-tile__n">' + f[0] + '</span><span class="fg-tile__f">from</span><span class="fg-tile__p' + (f[0] === 'Sale' ? ' is-sale' : '') + '">' + price(f) + '</span>', f[0] + ', ' + price(f));
    }).join('') + '</div><div class="fg-dots" aria-hidden="true">' + fares.map(function (f) { return '<i' + (f[0] === pick ? ' class="on"' : '') + '></i>'; }).join('') + '</div><div class="fg-detail">' + bl(pick) + '</div></div>';
  }
  var ROOM_IC = { roomette: ['shower'], bedroom: ['bedroom', 'shower'], family: ['bedroom', 'shower'], accessible: ['wheelchair', 'toilet'] };
  function roomBullets(k) { var t = S5_ROOM_TYPES[k], i = ROOM_IC[k] || []; return '<ul class="fg-bl fg-bl--room">' + row(t.cap.replace(/^Up to/, 'Fits'), 'people') + t.feats.map(function (f, j) { return row(f, i[j] || 'check'); }).join('') + '</ul>'; }

  var baseFare = SCR.s5fare;
  SCR.s5fare = function (r, ri) {
    var o = baseFare(r, ri), b = D().booking, leg = r.p.leg, res = s5Trips(b, leg), tr = res.list.find(function (x) { return x.id === r.p.trip; }), cls = r.p.cls;
    if (!tr || tr.segs > 1 || intentOf(b) === 'pr') return o; // bundles and Pass Rider are not in these designs
    var room = cls === 'Rooms', rtypes = room ? s5RoomTypesOf(tr) : [];
    // FIG.start 'class': the screen opens with only the class of service chosen; no room and no fare is selected yet
    var startCls = FIG.start === 'class', rdef = room ? s6RoomDefault(b, rtypes).k : null;
    var rtype = room ? (rtypes.find(function (x) { return x.k === r.u.rtype && !x.sold; }) || { k: startCls ? null : rdef }).k : null;
    var fs = s5FareSet(b, tr, res, cls, null, rtype || rdef), fares = fs.fares, pick = r.u.fare && (!room || rtype) && fares.some(function (f) { return f[0] === r.u.fare; }) ? r.u.fare : (startCls ? null : fares[0][0]);
    FIG._fares = fares; FIG._cls = cls;
    var L = FIG.fare; if ((L === 'roomfirst' && !room) || ((L === 'expand' || L === 'compare') && room)) L = 'stacked';
    var NEW = ['guided', 'expand', 'compare', 'roomfirst', 'aitac'].indexOf(L) >= 0, inStep = false;
    var keys = S5_CLASS_ORDER.filter(function (k) { return k in tr.cls; }), ci = keys.indexOf(cls);
    var card = s6TripCard(b, tr, res).replace(/<p class="s6-who">[\s\S]*$/, '');
    var classes = '<div class="fg-sec fg-sec--cls">' + head(NEW ? 'Choose a class' : 'Choose class of service', lnk('s5-classes', 'Compare classes')) + s6ClassBtns(b, tr, res, cls, false) + '</div>';
    var fareHead = head('Choose a fare', lnk('s5-fares', 'Compare fares'));
    var body;
    if (!room) {
      body = L === 'stacked' ? '<div class="fg-sec">' + fareHead + note + faresHtml(fares, pick, L) + '</div>'
        : L === 'nested' ? '<div class="fg-sec fg-sec--car">' + fareHead + faresHtml(fares, pick, L) + '</div>'
          : '<div class="fg-sec fg-sec--box"><div class="fg-box" style="--nx:' + (ci * 109 + 50) + 'px">' + fareHead + faresHtml(fares, pick, L) + '</div></div>';
    } else {
      var rprice = function (k) { return usd(s5RoomUnit(tr, k) * s5RoomsFor(b, k)); };
      var rhead = function (k, rad, s) { var left = k === 'roomette' && tr.left.Rooms ? '<span class="fg-room__left">' + tr.left.Rooms + ' left</span>' : ''; return '<span class="fg-room__top">' + (rad ? radio(s) : '') + '<span class="fg-room__nm"><b class="fg-fare__n">' + S5_ROOM_TYPES[k].name + '</b>' + left + '</span><b class="fg-fare__p">' + rprice(k) + '</b></span>'; };
      var rooms = rtypes.map(function (x) {
        var k = x.k, s = k === rtype, nm = S5_ROOM_TYPES[k].name + ', ' + rprice(k);
        if (L === 'stacked') return sel(s, 's5-rtype', k, 'fg-fare fg-room', rhead(k, true, s) + '<div class="fg-fare__b">' + roomBullets(k) + sbtn(s) + '</div>', nm);
        if (!s) return sel(false, 's5-rtype', k, 'fg-fare fg-room fg-room--flat', rhead(k, false, false) + '<div class="fg-fare__b">' + roomBullets(k) + '</div>', nm);
        var inner = L === 'nested' ? '<div class="fg-room__fares">' + fareHead + '</div>' + faresHtml(fares, pick, 'nested', true)
          : '<div class="fg-room__box">' + fareHead + faresHtml(fares, pick, 'tiles', true) + '</div>';
        return '<div class="fg-fare fg-room fg-room--flat fg-room--open is-sel' + (L === 'nested' && FIG.mark === 'bar' ? ' has-bar' : '') + '" role="group" aria-label="' + nm + ', selected">' + (L === 'nested' ? mark('top') : '') + '<div class="fg-room__hd">' + (L === 'nested' ? mark('in') : '') + rhead(k, false, true) + '<div class="fg-fare__b">' + roomBullets(k) + '</div></div>' + inner + '</div>';
      }).join('');
      var amen = L === 'stacked' && FIG.mark !== 'button' ? '<div class="fg-sec fg-sec--amen"><div class="fg-amen"><p class="fg-amen__h">All Private room amenities</p><ul class="fg-bl fg-bl--room">' + row('Lounge access available at select stations', 'lounge') + row('Upgraded bedding, pillows, towels &amp; linens', 'bedroom') + row('Complimentary meals', 'cafe') + row('First Class attendant onboard', 'attendant') + '</ul></div></div>' : '';
      body = amen + '<div class="fg-sec">' + head('Choose a room type', '<button class="ads-link linkbtn fg-lnk" type="button" data-a="fig-rooms">Compare room types</button>') + '<div class="fg-fares" role="radiogroup" aria-label="Room type">' + rooms + '</div></div>'
        + (L === 'stacked' && rtype ? '<div class="fg-sec">' + fareHead + note + faresHtml(fares, pick, 'stacked') + '</div>' : '');
    }
    var ui = FIG.ui || {}, pax = travelerList(b).length, who = pax + (pax === 1 ? ' traveler' : ' travelers'), X = window.fig2;
    var price = function (f) { return usd(f[2] != null ? f[2] : f[1]); }, fOf = function (n) { return fares.find(function (f) { return f[0] === n; }); };
    var brief = function (n) { var f = S5_FT[n]; return '<ul class="fg-bl fg-bl--brief">' + row(/\d+%/.test(f.cancel) ? 'Cancellation fee applies' : 'Changes allowed, no cancellation fee') + row(bagTxt(n), 'luggage', 'fg-b--h') + '</ul>'; };
    var pnote = function (t) { return '<p class="fg-note"><span>' + t + '</span><button class="ads-icon-btn ads-icon-btn--sm fg-note__i" type="button" data-a="info" data-topic="s5-pricing" aria-label="How prices are shown">' + ic('info-circle', 'ads-icon--sm') + '</button></p>'; };
    var noteRow = function (t, link) { return '<div class="fg-h fg-h--note">' + pnote(t) + link + '</div>'; };
    var cmpF = lnk('s5-fares', 'Compare fares'), rname = rtype ? S5_ROOM_TYPES[rtype].name : '', cname = s5ClsName(cls);
    var total = pick ? (function (f) { var v = f[2] != null ? f[2] : f[1]; return room ? v : v * pax; })(fOf(pick)) : 0;
    var roomsLink = function (t) { return '<button class="ads-link linkbtn fg-lnk" type="button" data-a="fig-rooms">' + t + '</button>'; };
    if (L === 'aitac') {
      // Aitac reference: the class or room is a card with its amenities; "Select a fare" opens the fares as a second step, each with its fare policy
      inStep = ui.af === 'fare' && (!room || !!rtype);
      var amenOf = function (k, items) { var op = ui.am === k; return X.accRow('am', 'Amenities', op, 'fg-ac__acc', k) + (op ? '<ul class="fg-bl fg-ac__am">' + items.map(function (t) { return row(t); }).join('') + '</ul>' : ''); };
      var fbtn = function (attrs, s, off) { return '<button class="fg-ac__btn' + (s ? ' is-on' : '') + '" type="button" data-a="fig-af"' + attrs + (off ? ' disabled' : '') + '>' + (off ? 'Sold out' : (s ? pick + ' selected · Change fare' : 'Select a fare') + ic('chevron-right', 'ads-icon--sm')) + '</button>'; };
      classes = '<div class="fg-sec fg-sec--cls">' + head('Class for ' + who, lnk('s5-classes', 'Compare classes')) + s6ClassBtns(b, tr, res, cls, false) + '</div>';
      if (!inStep) {
        if (!room) body = '<div class="fg-ac' + (pick ? ' is-sel' : '') + '"><p class="fg-ac__top"><b class="fg-fare__n">' + cname + '</b><b class="fg-fare__p">' + (pick ? price(fOf(pick)) : 'From ' + price(fares[0])) + '</b></p><ul class="fg-bl fg-bl--room">' + row(pax + ' ' + cname + ' seat' + (pax > 1 ? 's' : ''), 'people') + row(tr.unreserved ? 'Unreserved seating' : 'Reserved seating') + '</ul>' + amenOf(cls, S5_CLASS_INFO[cls]) + fbtn('', !!pick) + '</div>';
        else body = rtypes.map(function (x) {
          var k = x.k, s = k === rtype && !!pick, T = S5_ROOM_TYPES[k];
          return '<div class="fg-ac' + (s ? ' is-sel' : '') + '"><p class="fg-ac__top"><b class="fg-fare__n">' + T.name + '</b><b class="fg-fare__p">' + (s ? price(fOf(pick)) : 'From ' + rprice(k)) + '</b></p><ul class="fg-bl fg-bl--room">' + row('1 ' + T.name + ' for ' + who, 'people') + row(T.cap.replace(/^Up to/, 'Sleeps') + ' · ' + T.feats[T.feats.length - 1], 'bedroom') + '</ul>' + amenOf(k, S5_CLASS_INFO.Rooms) + fbtn(' data-rt="' + k + '"', s, x.sold) + '</div>';
        }).join('');
      } else body = fares.map(function (f) {
        var n = f[0], s = n === pick, F = S5_FT[n], op = ui.fp === n, pct = (F.cancel.match(/(\d+)%/) || [])[1];
        return '<div class="fg-ac' + (s ? ' is-sel' : '') + '"><p class="fg-ac__top"><b class="fg-fare__n">' + n + '</b><b class="fg-fare__p">' + price(f) + '</b></p><ul class="fg-bl fg-bl--room">' + row(pct ? 'No changes · ' + pct + '% cancellation fee' : 'Free changes · Fully refundable') + row(bagTxt(n), 'luggage', 'fg-b--h') + '</ul>'
          + X.accRow('fp', 'Fare policy', op, 'fg-ac__acc', n) + (op ? '<div class="fg-ac__pol"><p>' + F.cancel + '. ' + F.changes + '.</p><ul class="fg-bl fg-bl--room">' + row(room ? '1 ' + rname + ' for ' + who : '1 reserved ' + cname + ' seat', 'people') + '</ul><p>Carry-on allowance applies per traveler.</p></div>' : '')
          + '<button class="fg-ac__btn' + (s ? ' is-on' : '') + '" type="button" data-a="s5-pick" data-v="' + n + '" aria-pressed="' + s + '">' + (s ? n + ' selected' : 'Select ' + n) + '</button></div>';
      }).join('');
      body = '<div class="fg-acs">' + body + '</div>';
    } else if (L === 'guided') {
      // one step open at a time: room (private rooms only), fare, then the trip total; a finished step is a row that reopens it
      var step = room ? (!rtype ? 'room' : !pick ? 'fare' : 'sum') : (!pick ? 'fare' : 'sum');
      if (ui.g === 'room' && room) step = 'room'; else if (ui.g === 'fare' && (!room || rtype)) step = 'fare';
      var openH = function (t) { return '<div class="fg-step--open"><span>' + t + '</span>' + ic('chevron-up', 'ads-icon--sm') + '</div>'; }, gbtn = function (v, label) { return X.accRow('g', label, false, 'fg-step', v); }, out = '';
      if (room) out += step === 'room'
        ? '<div class="fg-sec">' + openH('Choose a room · One-way price per room') + '<div class="fg-h fg-h--end">' + roomsLink('Compare room types') + '</div><div class="fg-fares" role="radiogroup" aria-label="Room type">' + rtypes.map(function (x) { var k = x.k, s = k === rtype; return sel(s, 's5-rtype', k, 'fg-fare fg-room', rhead(k, true, s) + '<div class="fg-fare__b">' + roomBullets(k) + sbtn(s) + '</div>', S5_ROOM_TYPES[k].name + ', ' + rprice(k)); }).join('') + '</div></div>'
        : gbtn('room', rname + ' · ' + who);
      if (!room || rtype) out += step === 'fare'
        ? '<div class="fg-sec">' + openH('Choose a ' + (room ? rname : cname) + ' fare') + noteRow(room ? 'One-way price per room' : 'One-way price per traveler', cmpF) + faresHtml(fares, pick, 'stacked') + '</div>'
        : (pick ? gbtn('fare', pick + ' fare · ' + price(fOf(pick))) : '');
      if (pick) out += step === 'sum'
        ? '<div class="fg-sec fg-sum">' + openH('Your trip total · ' + usd(total)) + '<dl class="fg-sum__dl"><dt>One-way trip</dt><dd>' + esc(ST[res.from].city) + ' to ' + esc(ST[res.to].city) + ' · ' + (room ? '1 ' + rname : who) + '</dd><dt>' + pick + ' fare</dt><dd>' + price(fOf(pick)) + (room ? ' for the room' : ' per traveler') + '</dd><dt>Baggage</dt><dd>' + bagTxt(pick) + ' per traveler</dd></dl></div>'
        : gbtn('sum', 'Your trip total · ' + usd(total));
      body = out;
    } else if (L === 'expand') {
      // each fare is a row; opening one shows what it includes and the button that chooses it
      body = '<div class="fg-sec fg-sec--tight">' + noteRow('One-way price per traveler', cmpF) + '</div><div class="fg-xp" role="group" aria-label="Fare">' + fares.map(function (f) {
        var n = f[0], s = n === pick, op = ui.fx === n;
        return '<button class="fg-xp__row' + (s ? ' is-sel' : '') + '" type="button" data-a="fig-ui" data-k="fx" data-v="' + n + '" data-tog aria-expanded="' + op + '"><span class="fg-xp__n">' + n + (s ? ' · Selected' : '') + '</span><span class="fg-xp__p">' + price(f) + '</span>' + ic(op ? 'chevron-up' : 'chevron-down', 'ads-icon--sm') + '</button>'
          + (op ? '<div class="fg-xp__panel">' + brief(n) + lnk('s5-fares', 'Full fare details') + '<button class="fg-xp__btn' + (s ? ' is-on' : '') + '" type="button" data-a="s5-pick" data-v="' + n + '" aria-pressed="' + s + '">' + (s ? 'Selected' : 'Choose ' + n) + '</button></div>' : '');
      }).join('') + '</div>';
    } else if (L === 'compare') {
      // the four fares side by side as tiles; tapping one selects it and shows what it includes underneath
      body = '<div class="fg-sec">' + noteRow('One-way price per traveler', cmpF) + '<div class="fg-tl" role="radiogroup" aria-label="Fare">' + fares.map(function (f) { var n = f[0]; return sel(n === pick, 's5-pick', n, 'fg-tl__t', '<span class="fg-tl__n">' + n + '</span><b class="fg-tl__p">' + price(f) + '</b>', n + ', ' + price(f)); }).join('') + '</div>'
        + (pick ? '<div class="fg-tl__d"><p class="fg-tl__h">' + pick + ' fare</p>' + brief(pick) + lnk('s5-fares', 'Full fare details') + '</div>' : '<p class="fg-tl__hint">Tap a fare to see what it includes.</p>') + '</div>';
    } else if (L === 'roomfirst') {
      // rooms first: compare starting prices, view a room, select it, then choose its fare
      var perRoom = function (k) { return '<p class="fg-rd__per"><span>' + (k === 'roomette' && tr.left.Rooms ? tr.left.Rooms + ' left' : 'Per room') + '</span><span>From ' + rprice(k) + '</span></p>'; }, rnote = noteRow('1 room for ' + who, roomsLink('Compare rooms'));
      if (rtype) body = '<button class="fg2-row fg-step" type="button" data-a="fig-rt-clear" aria-label="1 ' + rname + ', ' + who + '. Change room"><span class="fg2-row__l">1 ' + rname + ' · ' + who + '</span>' + ic('chevron-down', 'ads-icon--sm') + '</button><div class="fg-sec">' + noteRow('One-way price per room', cmpF) + '<div class="fg-fares" role="radiogroup" aria-label="Fare">' + fares.map(function (f) {
        var n = f[0], s = n === pick;
        return sel(s, 's5-pick', n, 'fg-fare', '<span class="fg-fare__top">' + radio(s) + '<b class="fg-fare__n">' + n + '</b><b class="fg-fare__p">' + price(f) + '</b></span><div class="fg-fare__b">' + brief(n) + '<span class="fg-mark fg-mark--btn' + (s ? ' is-on' : '') + '">' + (s ? 'Selected' : 'Select ' + n) + '</span></div>', n + ', ' + price(f));
      }).join('') + '</div></div>';
      else if (ui.dv && S5_ROOM_TYPES[ui.dv]) { var dk = ui.dv, T = S5_ROOM_TYPES[dk];
        body = '<div class="fg-sec">' + rnote + '<p class="fg-rd__n">' + T.name + '</p><figure class="fg2-photo"><img src="' + S5_CMP_IMG.roomette + '" alt="' + T.name + ' interior"><figcaption><span>' + T.name + ' · ' + esc(tr.name) + '</span><span class="fg2-pg" aria-hidden="true">' + ic('chevron-left', 'ads-icon--sm') + '<u>1/3</u>' + ic('chevron-right', 'ads-icon--sm') + '</span></figcaption></figure>' + roomBullets(dk)
          + '<p class="fg-rd__p">Meals and a dedicated attendant are included.</p>' + perRoom(dk) + '<button class="fg-xp__btn" type="button" data-a="s5-rtype" data-v="' + dk + '">Select ' + T.name + ' and view fares</button></div>'
          + '<button class="fg2-row fg-step" type="button" data-a="fig-ui" data-k="dv" data-v=""><span class="fg2-row__l">Other room types</span>' + ic('chevron-down', 'ads-icon--sm') + '</button>';
      } else body = '<div class="fg-sec">' + rnote + '<div class="fg-fares">' + rtypes.map(function (x) { var k = x.k; return '<div class="fg-rc"><p class="fg-rc__n">' + S5_ROOM_TYPES[k].name + '</p>' + roomBullets(k) + perRoom(k) + '<button class="fg-xp__btn" type="button" data-a="fig-ui" data-k="dv" data-v="' + k + '" aria-label="View room: ' + S5_ROOM_TYPES[k].name + '">View room</button></div>'; }).join('') + '</div></div>';
    }
    if (inStep) o.foot = '';
    else if (startCls || NEW) {
      // the footer names what is chosen so far
      var cont = pick ? (String(o.foot || '').match(/<button class="ads-btn" type="button" data-a="cart-add"[\s\S]*?<\/button>/) || [''])[0] : '';
      o.foot = '<div class="fg-foot"><p class="fg-foot__l">' + who + ' · ' + (room ? (rtype ? '1 ' + rname : 'Private room') : cname) + (pick ? ' · ' + pick + ' fare' : '') + '</p><p class="fg-foot__t">' + (pick ? 'One-way total<b>' + usd(total) + '</b>' : room && !rtype ? 'Choose a room to continue' : 'Choose a fare to continue') + '</p>'
        // Continue is never disabled: without a valid fare it shows an error banner under the header
        + (cont || '<button class="ads-btn" type="button" data-a="fig-err">Continue</button>') + '</div>';
    }
    o.title = inStep ? (room ? rname : cname) : 'Fare selection'; o.titleSub = ''; o.titleBtn = null; o.cls = (o.cls || '') + ' pane--fig';
    var errB = !inStep && !pick && FIG.ui && FIG.ui.err ? alertBox('error', '', room && !rtype ? 'Choose a room and a fare before you continue.' : 'Choose a fare before you continue.').replace('class="ads-alert ', 'tabindex="-1" class="fg-err ads-alert ') : '';
    o.body = '<div class="fg fg--' + L + (room ? ' fg--room' : '') + (FIG.mark === 'button' ? ' fg--btn' : '') + '">' + errB + (inStep ? '' : card) + (!room && L === 'nested' ? note : '') + '<div class="fg-details">' + classes + body + '</div></div>';
    return o;
  };
  function bagTxt(n) { var f = S5_FT[n]; return f.checked ? '1 personal item, ' + f.carry + ' carry-on' + (f.carry > 1 ? 's' : '') + ' and ' + f.checked + ' checked bag' + (f.checked > 1 ? 's' : '') : '1 personal item and ' + f.carry + ' carry-on' + (f.carry > 1 ? 's' : ''); }
  function cmpBenefit() {
    var fs = FIG._fares, names = fs.map(function (f) { return f[0]; }), join = function (a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; };
    var grp = function (fn) { var m = {}, o = []; names.forEach(function (n) { var v = fn(n); if (!m[v]) { m[v] = []; o.push(v); } m[v].push(n); }); return o.map(function (v) { return '<p class="fg2-k">' + join(m[v]) + '</p><p class="fg2-v">' + v + '</p>'; }).join(''); };
    var card = function (h, inner) { return '<div class="fg2-card"><p class="fg2-card__h">' + h + '</p>' + inner + '</div>'; };
    return '<div class="fg-cmp">' + card('One-way price per traveler', '<dl class="fg-cmp__dl">' + fs.map(function (f) { return '<dt>' + f[0] + '</dt><dd>' + usd(f[2] != null ? f[2] : f[1]) + '</dd>'; }).join('') + '</dl>')
      + card('Changes and cancellations', grp(function (n) { return /\d+%/.test(S5_FT[n].cancel) ? 'A cancellation fee applies.' : 'Changes allowed. No cancellation fee.'; }))
      + card('Baggage per traveler', grp(bagTxt)) + card('Guest Rewards', '<p class="fg2-v">Earn points with ' + (names.length === 4 ? 'all four' : 'all') + ' fares.</p>' + infoLink('s5-refund', 'View all fare policies', 'push')) + '</div>';
  }
  A['fig-rt-clear'] = function (t, ri) { var r = sheet().stack[+ri]; r.u.rtype = null; r.u.fare = null; if (FIG.ui) FIG.ui.dv = ''; pendingFocus = '[data-a="fig-ui"][data-k="dv"]'; render(); };
  ['s5-pick', 's5-rtype'].forEach(function (k) { var base = A[k]; A[k] = function () { if (FIG.ui) { FIG.ui.g = ''; FIG.ui.err = ''; if (k === 's5-pick') FIG.ui.af = ''; if (k === 's5-rtype') FIG.ui.dv = ''; } return base.apply(this, arguments); }; });
  A['fig-err'] = function () { FIG.ui.err = '1'; pendingFocus = '.pane:last-child .fg-err'; render(); var e = document.querySelector('#device .pane:last-child .fg-err'); if (e) e.scrollIntoView({ block: 'center' }); };
  (function () { var base = A['alert-close']; A['alert-close'] = function (t) { if (t.closest('.fg-err')) { FIG.ui.err = ''; pendingFocus = 'title'; return render(); } return base.apply(this, arguments); }; })();
  A['fig-af'] = function (t, ri) { var r = sheet().stack[+ri]; if (t.dataset.rt && r.u.rtype !== t.dataset.rt) { r.u.rtype = t.dataset.rt; r.u.fare = null; } FIG.ui.af = 'fare'; FIG.ui.fp = ''; pendingFocus = 'title'; render(); };
  var baseBack = A.back;
  A.back = function (t, ri) { var sh = sheet(), r = sh && sh.stack[+ri]; if (FIG.fare === 'aitac' && FIG.ui && FIG.ui.af === 'fare' && r && r.s === 's5fare') { FIG.ui.af = ''; pendingFocus = 'title'; render(); return; } return baseBack.apply(this, arguments); };
  A['fig-rooms'] = function () { s5().cmpTab = 'Rooms'; openInfo('s5-classes', '[data-a="fig-rooms"]'); };

  /* Compare fares (Figma: one fare per tab, what it includes and what it does not) */
  A['fig-cf'] = function (t) { FIG.cf = t.dataset.v; pendingFocus = '#figcf-' + t.dataset.v.replace('+', 'p'); render(); };
  INFO['s5-fares'] = { get title() { return FIG.fare === 'compare' && FIG._cls && FIG._cls !== 'Rooms' ? 'Compare ' + s5ClsName(FIG._cls) + ' fares' : 'Compare fares'; }, body: function () {
    if (FIG.fare === 'compare' && FIG._fares && FIG._cls !== 'Rooms') return cmpBenefit();
    var names = Object.keys(S5_FT), n = names.indexOf(FIG.cf) >= 0 ? FIG.cf : names[0], f = S5_FT[n], no = /^No /.test(f.changes);
    var li = function (ok, t) { return '<li class="fg-b' + (ok ? '' : ' fg-b--no') + '">' + ic(ok ? 'check' : 'close', 'ads-icon--sm') + '<span>' + t + '<span class="ads-sr-only">' + (ok ? '' : ' (not included)') + '</span></span></li>'; };
    var pct = (f.cancel.match(/(\d+)%/) || [])[1];
    return '<div class="ads-tabs ads-tabs--fill fg-cf__tabs" role="tablist" aria-label="Fare">' + names.map(function (k) { return '<button class="ads-tab" type="button" role="tab" id="figcf-' + k.replace('+', 'p') + '" aria-selected="' + (k === n) + '" data-a="fig-cf" data-v="' + k + '">' + k + '</button>'; }).join('') + '</div>'
      + '<div class="fg-cf"><ul class="fg-bl">' + li(!no, no ? 'No changes permitted' : 'Changes permitted') + li(n === 'Flex+', n === 'Flex+' ? 'Seat choice included' : 'No seat choice') + li(true, pct ? pct + '% cancellation fee applies' : 'No cancellation fee') + li(true, '100% AGR points earned') + '</ul>'
      + '<ul class="fg-bl">' + row('Baggage allowance', 'luggage', 'fg-b--h') + li(true, '1 free personal item') + li(true, f.carry + ' free carry-on bag' + (f.carry > 1 ? 's' : '') + ', $20/additional bag') + li(!!f.checked, f.checked ? f.checked + ' free checked bag' + (f.checked > 1 ? 's' : '') : '$20/checked bag') + '</ul></div>'
      + '<p class="fg-cf__links">' + infoLink('s5-refund', 'Refund policy', 'push') + infoLink('s5-refund', 'Cancellation policy', 'push') + '</p>';
  } };

  /* Keep a fare carousel where the tester left it when the screen redraws */
  var carX = {};
  document.addEventListener('scroll', function (e) { var c = e.target; if (c && c.dataset && c.dataset.car) { carX[c.dataset.car] = c.scrollLeft; carSync(c); } }, true);
  var baseRender = render;
  render = function () {
    var r = baseRender.apply(this, arguments);
    document.querySelectorAll('#device .pane:last-child [data-car]').forEach(function (c) {
      var s = c.querySelector('.is-sel'), x = carX[c.dataset.car] || 0;
      c.scrollLeft = x;
      if (s && (s.offsetLeft - c.offsetLeft < x || s.offsetLeft - c.offsetLeft + s.offsetWidth > x + c.clientWidth)) c.scrollLeft = Math.max(0, s.offsetLeft - c.offsetLeft);
      [].forEach.call(c.children, function (k, i) { k.setAttribute('aria-posinset', i + 1); k.setAttribute('aria-setsize', c.children.length); });
      carSync(c);
    });
    return r;
  };
  window.figSet = function (o) { FIG.disc = ''; FIG.discMode = 'card'; Object.keys(o || {}).forEach(function (k) { FIG[k] = o[k]; }); FIG.alOpen = false; FIG.cf = null; carX = {}; };
})();

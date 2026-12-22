/* Third test layer: the options added with the December update of “User testing screens” and “Discount Exploration”.
     FIG.toast  { msg, kind: info | error, pos: bottom | top }  a toast that stays up. bottom is its normal place, 24px above the drawer; top is 24px under the header.
     FIG.mc     inline | breakdown   the mini cart on fare selection when a traveler discount applies (Discount Exploration 01 and 02). breakdown opens and closes; FIG.mcOpen starts it open.
     FIG.td     list                 Trip details: amenities as a list with descriptions (the base is the accordion).
   Prices and discount percentages come from the prototype's own data (S5_TDISC_PCT); nothing here changes a business rule. */
(function () {
  var FIG = window.FIG; if (!FIG) return;
  var money = function (v) { return '$' + v.toFixed(2); };
  var was = function (v) { return '<s class="fg3-was"><span class="ads-sr-only">Was </span>' + money(v) + '</s><span class="ads-sr-only"> Now </span>'; };
  var tick = function () { return ic('discount', 'ads-icon--sm fg3-ic'); };

  /* ---------- Mini cart with savings ---------- */
  var baseFare = SCR.s5fare;
  SCR.s5fare = function (r, ri) {
    var o = baseFare(r, ri), m = FIG.mc;
    if (!m || !r.u.fare || !FIG._fares || FIG._cls === 'Rooms' || !o.foot) return o;
    var b = D().booking, f = FIG._fares.find(function (x) { return x[0] === r.u.fare; }); if (!f) return o;
    var list = travelerList(b), lines = list.map(function (t) { var k = tdiscOf(b, t), pct = S5_TDISC_PCT[k] || 0; return { label: '1 ' + t.short.toLowerCase() + (pct ? ' - ' + (k === 'pwd' ? 'Disability' : TDISC_LABEL[k]) + ', ' + pct + '% off' : ''), full: f[1], net: f[1] * (100 - pct) / 100 }; });
    var full = lines.reduce(function (a, x) { return a + x.full; }, 0), net = lines.reduce(function (a, x) { return a + x.net; }, 0); if (net >= full) return o;
    var btn = (String(o.foot).match(/<button class="ads-btn" type="button" data-a="cart-add"[\s\S]*?<\/button>/) || ['<button class="ads-btn" type="button" data-a="fig-ui" data-k="err" data-v="1">Continue</button>'])[0];
    var who = list.length + (list.length === 1 ? ' traveler' : ' travelers'), open = !!FIG.ui.mc;
    var price = function (strike) { return '<div class="fg3-row"><p class="fg3-price"><span class="fg3-price__l">Price</span><b class="fg3-price__v">' + (strike ? was(full) + tick() : '') + money(net) + '</b><span class="fg3-price__s">for ' + who + ', savings applied</span></p>' + btn + '</div>'; };
    var acc = '';
    if (m === 'breakdown') acc = '<button class="fg3-sav" type="button" data-a="fig-ui" data-k="mc" aria-expanded="' + open + '"><span class="fg3-sav__l">' + (open ? 'Total savings' : tick() + 'Savings applied') + '</span><span class="fg3-sav__v">' + (open ? money(full - net) : was(full) + money(net)) + '</span>' + ic(open ? 'chevron-up' : 'chevron-down', 'ads-icon--sm') + '</button>'
      + (open ? '<dl class="fg3-dl">' + lines.map(function (x) { return '<div><dt>' + x.label + '</dt><dd>' + (x.net < x.full ? was(x.full) : '') + money(x.net) + '</dd></div>'; }).join('') + '<div class="fg3-dl__t"><dt>Total</dt><dd>' + money(net) + '</dd></div></dl>' : '');
    o.foot = '<div class="fg3-foot">' + acc + price(m === 'inline') + '</div>';
    return o;
  };

  /* ---------- Trip details: amenities as a list with descriptions ---------- */
  var baseTrip = SCR.s5trip;
  SCR.s5trip = function (r, ri) {
    var o = baseTrip(r, ri);
    if (FIG.td !== 'list' || typeof o.body !== 'string') return o;
    o.body = o.body.replace(/<details(?![^>]*\bopen\b)/g, '<details open'); o.cls = (o.cls || '') + ' pane--fg3list';
    return o;
  };

  /* ---------- Toast that stays up ---------- */
  var baseSet = window.figSet;
  window.figSet = function (o) {
    FIG.mc = ''; FIG.toast = null; FIG.selfT = false;
    baseSet(o);
    if (FIG.mcOpen) FIG.ui.mc = true; FIG.mcOpen = false;
    document.documentElement.classList.toggle('fig-tt', !!(FIG.toast && FIG.toast.pos === 'top'));
  };
  window.figToast = function () { if (FIG.toast) { V().toast = { msg: FIG.toast.msg, kind: FIG.toast.kind || 'info' }; render(); } };
})();

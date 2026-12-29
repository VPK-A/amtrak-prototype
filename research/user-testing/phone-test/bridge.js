/* User-test bridge: lets a parent page set up a scenario and observe what the tester does. */
(function () {
  if (window.parent === window) return;
  var st = document.createElement('style');
  st.textContent = '#fullExit,.s5-tag,#chromeToggle{display:none!important}';
  document.head.appendChild(st);
  var last = '';
  function state() {
    var n = nav(), d = D(), b = d.booking, f = s5();
    var dlg = document.querySelector('#device .pdialog');
    return {
      stack: n.sheet ? n.sheet.stack.map(function (r) { return r.s; }) : [],
      top: n.sheet && n.sheet.stack.length ? (function (r) { return { s: r.s, leg: r.p && r.p.leg, trip: r.p && r.p.trip, cls: r.p && r.p.cls, fare: r.u && r.u.fare, rtype: r.u && r.u.rtype }; })(n.sheet.stack[n.sheet.stack.length - 1]) : null,
      info: n.info ? n.info.stack.slice() : [],
      sel: d.s5sel ? JSON.parse(JSON.stringify(d.s5sel)) : null,
      pay: b.pay, dep: b.dep, ret: b.ret,
      disc: b.disc || '', pax: JSON.parse(JSON.stringify(b.pax || {})),
      sort: f.sort, filt: JSON.parse(JSON.stringify(f.filt || {})),
      dtab: f.dtab || '', cmp: f.cmpTab || '',
      on: window.studyState ? studyState() : {}, // the fare that is selected (also when the app selected it) and whether the mini cart is open
      fig: window.FIG ? { alOpen: FIG.alOpen, cf: FIG.cf, ui: JSON.parse(JSON.stringify(FIG.ui || {})) } : null,
      dlg: dlg ? dlg.innerText.replace(/\s+/g, ' ').slice(0, 80) : ''
    };
  }
  function post() {
    var s; try { s = state(); } catch (e) { return; }
    var j = JSON.stringify(s); if (j === last) return; last = j;
    parent.postMessage({ ut: 1, type: 'state', state: s }, '*');
  }
  var timer = null;
  new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(post, 120); })
    .observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
  document.addEventListener('scroll', function () { clearTimeout(timer); timer = setTimeout(post, 120); }, true); // scrolling can bring the answer into view
  function setup(p) {
    TB.theme = 'light'; TB.s5rev = false; TB.full = true; TB.s5v = 'f1'; TB.s6bun = 'ok';
    VS[1] = makeVS(p.scenario || 'guest'); V().toast = null; V().net = 'online';
    if (window.figSet) figSet(Object.assign({ alerts: 'more', cx: 'inplace', fare: 'stacked', mark: 'button', newTrain: false, disc: '', discMode: 'card' }, p.fig || {}));
    goLoc('ff');
    var b = D().booking;
    b.from = p.from || 'NYP'; b.to = p.to || 'BOS'; b.dep = p.dep || '2033-10-12';
    if (p.ret) { b.trip = 'rt'; b.ret = p.ret; }
    if (p.senior) b.pax.senior = p.senior;
    if (p.pax) Object.assign(b.pax, p.pax);
    if (p.disc) b.disc = p.disc;
    if (p.code) { var pc = PROMO_CODES.find(function (c) { return c.code === p.code; }); if (pc) { b.code = clone(pc); b.codeText = pc.code; b.codeState = 'applied'; } }
    if (p.pay) b.pay = p.pay; // 'points': Pay with points starts switched on
    s5().outcome = p.outcome || 'results'; s5().savOpen = false;
    if (p.filt) s5().filt = Object.assign(s5NoFilt(), p.filt);
    render(); last = '';
    var done = function () { last = ''; parent.postMessage({ ut: 1, type: 'set' }, '*'); post(); };
    if (window.figToast) { if (p.toastDelay) setTimeout(figToast, p.toastDelay); else figToast(); } // a delay lets the tester see the screen before the message arrives
    if (p.auto === false) return done();
    var until = function (sel, then, n) { var el = document.querySelector(sel); if (el) return then(el); if ((n || 0) > 40) return done(); setTimeout(function () { until(sel, then, (n || 0) + 1); }, 100); };
    until('#device [data-a="find-trains"]', function (el) {
      el.click();
      if (p.filt) return until('#device .pane:last-child .s5-list', function () { s5().filt = Object.assign(s5NoFilt(), p.filt); render(); setTimeout(done, 300); });
      if (p.info) return until('#device .pane:last-child .s5-list', function () { openInfo(p.info); setTimeout(done, 300); });
      if (!p.open) return until('#device .pane:last-child .s5-list', function () { setTimeout(done, 150); });
      until('#device .pane:last-child .s5-trip[data-trip="' + p.open.trip + '"] [data-a="s5-fare"][data-cls="' + p.open.cls + '"]', function (c) { c.click(); if (!p.open.fare) return setTimeout(done, 400); until('#device .pane:last-child [data-a="s5-pick"][data-v="' + p.open.fare + '"]', function (f) { setTimeout(function () { (document.querySelector('#device .pane:last-child [data-a="s5-pick"][data-v="' + p.open.fare + '"]') || f).click(); setTimeout(done, 400); }, 300); }); });
    });
  }
  window.addEventListener('message', function (e) {
    var m = e.data; if (!m || m.ut !== 1) return;
    if (m.type === 'setup') { try { setup(m.preset || {}); } catch (err) { parent.postMessage({ ut: 1, type: 'error', msg: String(err) }, '*'); } }
  });
  function ready() { if (typeof TB === 'undefined' || typeof makeVS === 'undefined') return setTimeout(ready, 100); parent.postMessage({ ut: 1, type: 'ready' }, '*'); }
  ready();
})();

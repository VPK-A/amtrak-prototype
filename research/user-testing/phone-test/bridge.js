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
      top: n.sheet && n.sheet.stack.length ? (function (r) { return { s: r.s, leg: r.p && r.p.leg, trip: r.p && r.p.trip, cls: r.p && r.p.cls }; })(n.sheet.stack[n.sheet.stack.length - 1]) : null,
      info: n.info ? n.info.stack.slice() : [],
      sel: d.s5sel ? JSON.parse(JSON.stringify(d.s5sel)) : null,
      pay: b.pay, dep: b.dep, ret: b.ret,
      sort: f.sort, filt: JSON.parse(JSON.stringify(f.filt || {})),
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
  function setup(p) {
    TB.theme = 'light'; TB.s5rev = false; TB.full = true;
    VS[1] = makeVS(p.scenario || 'guest'); V().toast = null; V().net = 'online';
    goLoc('ff');
    var b = D().booking;
    b.from = p.from || 'NYP'; b.to = p.to || 'WAS'; b.dep = p.dep || '2026-11-05';
    if (p.ret) { b.trip = 'rt'; b.ret = p.ret; }
    if (p.senior) b.pax.senior = p.senior;
    if (p.outcome) s5().outcome = p.outcome;
    render(); last = '';
    if (p.auto !== false) setTimeout(function () {
      var el = document.querySelector('#device [data-a="find-trains"]'); if (el) el.click();
    }, 250);
  }
  window.addEventListener('message', function (e) {
    var m = e.data; if (!m || m.ut !== 1) return;
    if (m.type === 'setup') { try { setup(m.preset || {}); } catch (err) { parent.postMessage({ ut: 1, type: 'error', msg: String(err) }, '*'); } }
  });
  function ready() { if (typeof TB === 'undefined' || typeof makeVS === 'undefined') return setTimeout(ready, 100); parent.postMessage({ ut: 1, type: 'ready' }, '*'); }
  ready();
})();

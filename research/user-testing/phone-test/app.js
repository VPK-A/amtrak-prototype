(function () {
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  /* Each round has its own key, so someone who took an earlier round gets a new id and their earlier answers stay as they are. */
  var RID = 'ut_rid_r6', rid = LS.get(RID); if (!rid) { rid = Math.random().toString(36).slice(2, 8); LS.set(RID, rid); }
  var R = { v: 3, rid: rid, role: '', freq: '', pass: false, order: [], dev: '', t0: 0, t1: 0, parts: [], tasks: {}, overall: {} };
  var db = null, user = null, uid = null, canEdit = false, isOwner = false, dbP = Promise.resolve(null);
  var screens = ['gate', 'welcome', 'task', 'qs', 'partdone', 'final', 'thanks', 'results'];
  function show(id) { screens.forEach(function (s) { $(s).hidden = s !== id; }); if (id !== 'task') window.scrollTo(0, 0); var h = $(id).querySelector('h1,h2'); if (h) { h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {} } }

  /* ----- capabilities (light up when they resolve) ----- */
  if (window.claude && claude.use) {
    claude.use('user').then(function (u) { user = u; if (!u) return; u.id().then(function (i) { uid = i || null; }); if (u.isOwner) u.isOwner().then(function (o) { isOwner = !!o; }, function () {}); u.canEdit().then(function (c) { canEdit = !!c; $('resLinkA').hidden = $('resLinkB').hidden = !canEdit; }); }).catch(function () {});
    dbP = claude.use('db').then(function (d) { db = d; return d; }).catch(function () { return null; });
  }

  /* ----- question widgets ----- */
  /* The order answers and pictures are shown in, by tester. mix: every answer except a last “Not sure”. rot: the first n, to match the pictures. */
  function shuffled(n, key) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = split(key + i, i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function orderOf(q) {
    var n = q.opts.length, k = q.rot || (q.mix ? n - (/^Not sure$/.test(q.opts[n - 1]) ? 1 : 0) : 0), a = k ? shuffled(k, cur ? cur.id + (q.rot ? '' : q.id) : q.id) : [];
    for (var i = a.length; i < n; i++) a.push(i); return a;
  }
  function choice(q, ans, onChange) {
    var f = el('fieldset'); f.appendChild(el('legend', '', q.q)); f.setAttribute('role', 'radiogroup');
    var seq = orderOf(q);
    seq.forEach(function (i, at) {
      var o = q.opts[i], b = el('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
      b.appendChild(el('span', 'dot')); b.appendChild(el('span', '', o));
      b.onclick = function () { ans[q.id] = i; [].forEach.call(f.querySelectorAll('.opt'), function (x, j) { x.setAttribute('aria-checked', j === at ? 'true' : 'false'); }); onChange(); };
      f.appendChild(b);
    });
    return f;
  }
  function ease(q, ans, onChange) {
    var f = el('fieldset'); f.appendChild(el('legend', '', q.q)); f.setAttribute('role', 'radiogroup');
    var g = el('div', 'ez');
    for (var i = 1; i <= 5; i++) (function (i) {
      var b = el('button', '', String(i)); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
      b.setAttribute('aria-label', i + ' of 5');
      b.onclick = function () { ans[q.id] = i; [].forEach.call(g.children, function (x, j) { x.setAttribute('aria-checked', j === i - 1 ? 'true' : 'false'); }); onChange(); };
      g.appendChild(b);
    })(i);
    f.appendChild(g);
    var l = el('div', 'ezl'); l.appendChild(el('span', '', q.lo || 'Very hard')); l.appendChild(el('span', '', q.hi || 'Very easy')); f.appendChild(l);
    return f;
  }
  function text(q, ans) {
    var f = el('fieldset'); var id = 'tx_' + q.id; var lab = el('label', '', q.q); lab.htmlFor = id; lab.style.fontWeight = '650'; f.appendChild(lab);
    var t = el('textarea'); t.id = id; t.maxLength = 500; t.oninput = function () { ans[q.id] = t.value.trim(); }; f.appendChild(t);
    return f;
  }
  function build(host, qs, ans, btn) {
    host.textContent = '';
    var check = function () { btn.disabled = qs.some(function (q) { return q.type !== 'text' && ans[q.id] == null; }); };
    qs.forEach(function (q) { host.appendChild(q.type === 'choice' ? choice(q, ans, check) : q.type === 'ease' ? ease(q, ans, check) : text(q, ans)); });
    check();
  }

  /* ----- prototype frame ----- */
  var frame = $('proto'), ready = false, pending = null, cur = null, list = [], idx = 0, partI = 0, mem = {}, tStart = 0, vdef = null, armed = false, redo = false;
  function hash(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0; return n; }
  var LIVE = TASKS.filter(function (t) { return !t.retired; }), RUN = PARTS.filter(function (p) { return !p.retired; });
  /* Which version a tester gets. The hash is mixed so that one design's version says nothing about another's. */
  function split(key, n) { var x = hash(key + '|' + rid); x ^= x >>> 16; x = Math.imul(x, 0x45d9f3b); x ^= x >>> 16; x = Math.imul(x, 0x45d9f3b); x ^= x >>> 16; return (x >>> 0) % n; }
  function variantOf(t) { if (!t.variants) return null; var l = t.variants.filter(function (v) { return !v.retired; }); return l[split(t.vkey || t.id, l.length)]; }
  function presetOf(t, v) { var p = JSON.parse(JSON.stringify(t.preset || {})); if (v && v.fig) { p.fig = p.fig || {}; for (var k in v.fig) p.fig[k] = v.fig[k]; } return p; }
  function send(preset) { if (!frame.src) frame.src = 'proto.html#full'; if (!ready) { pending = preset; return; } armed = false; frame.contentWindow.postMessage({ ut: 1, type: 'setup', preset: preset }, '*'); }
  window.addEventListener('message', function (e) {
    if (e.source !== frame.contentWindow) return; var m = e.data; if (!m || m.ut !== 1) return;
    if (m.type === 'ready') { ready = true; if (pending) { var p = pending; pending = null; send(p); } }
    if (m.type === 'set') { armed = true; $('load').hidden = true; if (!redo) tStart = Date.now(); redo = false; }
    if (m.type === 'state' && armed && cur && (cur.kind === 'do' || cur.track) && !$('task').hidden) onState(m.state);
  });
  function onState(s) {
    var rec = R.tasks[cur.id]; if (!rec) return;
    try { if (cur.track && $('back').hidden && cur.track.on(s)) rec.a[cur.track.id] = 1; } catch (e) {}
    if (rec.ok || cur.kind !== 'do') return;
    if (location.protocol === 'file:') window.__s = s;
    var hit = false; try { hit = !!(cur.ok && cur.ok(s, mem, vdef && vdef.id)); } catch (e) {}
    if (hit) { rec.ok = true; rec.msOk = Date.now() - tStart; $('done').classList.add('hit'); $('done').textContent = 'Done, next'; $('live').textContent = cur.auto ? 'Recorded. Moving to the questions.' : 'Recorded. Tap Done when you are ready.';
      /* A task whose goal is a choice moves on by itself; the buttons stay for anyone who taps first. */
      if (cur.auto) { var t0 = cur; setTimeout(function () { if (cur === t0 && !$('task').hidden && !$('done').hidden && $('qs').hidden) endTask(false); }, 900); } }
  }

  if (location.protocol === 'file:') { window.__cur = function () { return cur && cur.id; }; window.__v = function () { return vdef && vdef.id; }; window.__R = function () { return R; }; window.__pk = function (r) { return unpack(JSON.parse(JSON.stringify(pack(r)))); }; } /* local test hooks only */
  /* ----- flow ----- */
  function partTasks(pid) {
    var l = LIVE.filter(function (t) { return t.part === pid && (!t.only || (t.only === 'pass' && R.pass)); });
    /* Versions of the same thing (same swap name, next to each other) come in one of all their possible orders, picked by the tester's id */
    for (var i = 0; i < l.length; i++) { if (!l[i].swap) continue; var n = 1; while (i + n < l.length && l[i + n].swap === l[i].swap) n++; if (n < 2) continue;
      for (var g = l.slice(i, i + n), f = 1, m = 2; m <= n; m++) f *= m; var k = split(g[0].swap, f), out = [];
      for (m = n; m > 0; m--) { f /= m; out.push(g.splice(Math.floor(k / f), 1)[0]); k %= f; }
      Array.prototype.splice.apply(l, [i, n].concat(out)); i += n - 1; }
    return l;
  }
  function startPart() { list = partTasks(R.order[partI]); idx = 0; runTask(); }
  function runTask() {
    cur = list[idx]; vdef = variantOf(cur); mem = {};
    R.tasks[cur.id] = { ok: false, gave: false, ms: 0, peeks: 0, a: {} }; if (vdef) R.tasks[cur.id].v = vdef.id; if (cur.track) R.tasks[cur.id].a[cur.track.id] = 0;
    $('meta1').textContent = 'Part ' + (partI + 1) + ' · ' + (idx + 1) + ' of ' + list.length; $('meta2').textContent = 'Test ' + rid;
    $('bar').style.width = Math.round(idx / list.length * 100) + '%';
    $('ask').textContent = (cur.swap && list.slice(0, idx).some(function (t) { return t.swap === cur.swap; }) ? 'Another design. ' : '') + ((vdef && cur.vask && cur.vask[vdef.id]) || cur.ask); $('live').textContent = '';
    var passive = cur.kind !== 'do';
    $('redo').hidden = cur.kind === 'pick'; $('skip').hidden = passive; $('done').className = 'go'; $('done').textContent = passive ? 'Answer questions' : 'Done';
    $('back').hidden = true; $('done').hidden = false;
    var opts = $('opts'), pick = cur.kind === 'pick'; opts.textContent = ''; opts.hidden = !pick; frame.hidden = pick;
    show('task');
    if (pick) { $('load').hidden = true; var pics = cur.rot ? shuffled(cur.options.length, cur.id).map(function (n) { return cur.options[n]; }) : cur.options; opts.scrollLeft = 0; opts.scrollTop = 0; pics.forEach(function (o) { var nm = cur.rot ? o[0] : 'Option ' + o[0], f = el('figure'); f.appendChild(el('figcaption', '', nm)); var i = el('img'); i.src = 'img/' + o[1]; i.alt = nm; if (!o[2]) f.appendChild(i); else { var b = el('button', 'flip'), pre = new Image(); pre.src = 'img/' + o[2]; b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', nm + '. Tap to open or close'); i.alt = ''; b.appendChild(i); b.onclick = function () { var op = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(op)); i.src = 'img/' + o[op ? 2 : 1]; }; f.appendChild(b); } opts.appendChild(f); }); }
    else { $('load').hidden = false; send(presetOf(cur, vdef)); }
    tStart = Date.now();
  }
  function endTask(gave) {
    var rec = R.tasks[cur.id]; rec.ms = Date.now() - tStart; rec.gave = !!gave;
    if (cur.kind !== 'do') rec.ok = null;
    $('qTitle').textContent = 'Task ' + (idx + 1) + ' of ' + list.length; build($('qHost'), cur.qs.filter(function (q) { return !q.only || q.only.indexOf(rec.v) >= 0; }), rec.a, $('qNext')); show('qs');
  }
  $('redo').onclick = function () { if (!armed) return; redo = true; R.tasks[cur.id].a.redo = (R.tasks[cur.id].a.redo || 0) + 1; $('load').hidden = false; send(presetOf(cur, vdef)); };
  $('done').onclick = function () { endTask(false); };
  $('skip').onclick = function () { endTask(true); };
  $('peek').onclick = function () { R.tasks[cur.id].peeks++; $('skip').hidden = true; $('done').hidden = true; $('back').hidden = false; $('qs').hidden = true; $('task').hidden = false; };
  $('back').onclick = function () { $('task').hidden = true; $('qs').hidden = false; };
  $('qNext').onclick = function () {
    idx++; if (idx < list.length) return runTask();
    R.parts.push(R.order[partI]); partI++; save();
    if (partI >= R.order.length) return toFinal();
    var left = R.order.length - partI, nx = RUN.filter(function (p) { return p.id === R.order[partI]; })[0];
    if (nx && nx.optional) { $('pdText').textContent = 'That was the main test. There is one optional part about ' + nx.name.toLowerCase() + ', about ' + nx.mins + ' minutes. It is fine to finish now.'; return show('partdone'); }
    left = R.order.slice(partI).filter(function (id) { return !RUN.some(function (p) { return p.id === id && p.optional; }); }).length;
    $('pdText').textContent = 'That was part ' + partI + ' of ' + RUN.filter(function (p) { return !p.optional; }).length + '. ' + (left === 1 ? 'There is one more part, a few minutes.' : 'There are ' + left + ' more parts, a few minutes each.') + ' Every part helps.';
    show('partdone');
  };
  $('more').onclick = startPart;
  $('stop').onclick = toFinal;
  function toFinal() {
    build($('fHost'), [
      { id: 'conf', type: 'ease', q: 'I could book a train trip with this app without help.', lo: 'Disagree', hi: 'Agree' },
      { id: 'change', type: 'text', q: 'If you could change one thing, what would it be? (optional)' }
    ], R.overall, $('fNext'));
    show('final');
  }
  $('fNext').onclick = function () { R.t1 = Date.now(); show('thanks'); $('code').textContent = encode(R); save(); };
  /* End test: for a tester who has to leave. The first tap asks to confirm in place, the second ends and saves what was answered. */
  ['endA', 'endB'].forEach(function (id) {
    var b = $(id), t = null, reset = function () { b.textContent = 'End test'; b.classList.remove('sure'); t = null; };
    b.onclick = function () {
      if (!t) { b.textContent = 'Tap again to end'; b.classList.add('sure'); t = setTimeout(reset, 4000); return; }
      clearTimeout(t); reset(); R.ended = true; $('fNext').onclick();
    };
  });

  /* ----- start ----- */
  var who = {};
  build($('wHost'), [
    { id: 'role', type: 'choice', q: 'Which best describes you?', opts: ['I ride Amtrak', 'I work for Amtrak', 'I am on the project team', 'None of these'] },
    { id: 'freq', type: 'choice', q: 'How often do you take a train trip between cities?', opts: ['A few times a month or more', 'A few times a year', 'Rarely or never'] }
  ], who, $('begin'));
  var begin = function (optOnly) {
    R.role = ['rider', 'employee', 'team', 'other'][who.role]; R.freq = ['often', 'sometimes', 'rarely'][who.freq]; R.pass = false;
    R.name = $('fName').value.trim().slice(0, 40); R.city = $('fCity').value.trim().slice(0, 60);
    R.dev = window.innerWidth < 760 ? 'phone' : 'wide'; R.t0 = Date.now();
    var ids = function (l) { return l.map(function (p) { return p.id; }); }, main = RUN.filter(function (p) { return !p.optional; }), rest = ids(main.filter(function (p) { return !p.first; })), k = split('parts', rest.length);
    R.order = ids(main.filter(function (p) { return p.first; })).concat(rest.slice(k), rest.slice(0, k), RUN.filter(function (p) { return p.optional; }).map(function (p) { return p.id; }));
    if (optOnly) { R.order = RUN.filter(function (p) { return p.optional; }).map(function (p) { return p.id; }); R.skipMain = true; }
    partI = 0; startPart();
  };
  $('begin').onclick = function () { begin(false); };
  $('beginOpt').onclick = function () { if (!$('begin').disabled) begin(true); };
  new MutationObserver(function () { $('beginOpt').disabled = $('begin').disabled; }).observe($('begin'), { attributes: true }); $('beginOpt').disabled = $('begin').disabled; $('beginOpt').hidden = !RUN.some(function (p) { return p.optional; });
  $('here').onclick = function () { show('welcome'); };
  if (window.innerWidth >= 760) show('gate'); else show('welcome');

  /* ----- saving ----- */
  function encode(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
  function decode(s) { return JSON.parse(decodeURIComponent(escape(atob(s.trim())))); }
  /* Short answer code for the QR on the last screen. The record is packed against the task list (ids and question ids are
     implied by their order in TASKS; times kept to 0.1 s), deflated, and written in base32 capitals so the QR can hold it in
     its compact capitals-and-digits mode and it can travel as the #name of the test's link: 'QA' + base32. */
  var ROLES = ['rider', 'employee', 'team', 'other'], FREQS = ['often', 'sometimes', 'rarely'];
  var sigOf = function (l) { return l.length * 1000 + l.reduce(function (n, t) { return n + t.qs.length; }, 0); };
  var SIG = sigOf(TASKS), OLD = TASKS.filter(function (t) { return !t.added; }); // OLD: the first task list
  var roundOf = function (sig) { for (var g = 0; g < 9; g++) { var l = TASKS.filter(function (t) { return (t.added || 0) <= g; }); if (sigOf(l) === sig) return l; } return null; }; // the task list an answer code was packed against
  var n36 = function (ms) { return Math.max(0, Math.round((ms || 0) / 100)).toString(36); };
  function pack(r) {
    var texts = [], extra = {};
    var rows = TASKS.map(function (t) {
      var x = r.tasks[t.id]; if (!x) return '';
      var vi = x.v == null ? '' : (t.variants || []).map(function (v) { return v.id; }).indexOf(x.v);
      var a = x.a || {}, known = {}, ans = t.qs.map(function (q) {
        known[q.id] = 1; var v = a[q.id];
        if (typeof v === 'number' && v >= 0 && v < 36 && v % 1 === 0) return v.toString(36);
        if (typeof v === 'string') { texts.push(v); return '~'; }
        return '_';
      }).join('');
      Object.keys(a).forEach(function (k) { if (!known[k]) { (extra[t.id] = extra[t.id] || {})[k] = a[k]; } });
      if (vi === -1) { (extra[t.id] = extra[t.id] || {})['~v'] = x.v; vi = ''; }
      return [(x.ok === true ? 1 : x.ok === false ? 0 : 2) + '' + (x.gave ? 1 : 0) + Math.min(35, x.peeks || 0).toString(36), n36(x.ms), vi, x.msOk == null ? '' : n36(x.msOk), ans].join('.');
    }).join(',');
    var unknown = Object.keys(r.tasks).filter(function (k) { return !TASKS.some(function (t) { return t.id === k; }); });
    if (unknown.length) return null;
    var s = function (t) { return t ? Math.round((t - r.t0) / 1000) : -1; };
    return [4, SIG, r.rid, ROLES.indexOf(r.role), FREQS.indexOf(r.freq), (r.pass ? 1 : 0) | (r.ended ? 2 : 0) | (r.skipMain ? 4 : 0) | (r.dev === 'wide' ? 8 : 0),
      (r.order || []).join(' '), (r.parts || []).join(' '), Math.round(r.t0 / 1000), s(r.t1), s(r.submitted), r.name || '', r.city || '', rows, texts, r.overall || {}, extra];
  }
  function unpack(p) {
    if (!p || p[0] !== 4) throw 0; var L = roundOf(p[1]); if (!L) throw 0;
    var t0 = p[8] * 1000, at = function (s) { return s < 0 ? 0 : t0 + s * 1000; }, f = p[5], texts = p[14].slice(), extra = p[16] || {};
    var r = { v: 3, rid: p[2], role: ROLES[p[3]] || '', freq: FREQS[p[4]] || '', pass: !!(f & 1), order: p[6] ? p[6].split(' ') : [], dev: f & 8 ? 'wide' : 'phone', t0: t0, t1: at(p[9]),
      parts: p[7] ? p[7].split(' ') : [], tasks: {}, overall: p[15] || {} };
    r.name = p[11] || ''; r.city = p[12] || ''; if (f & 2) r.ended = true; if (f & 4) r.skipMain = true; if (p[10] >= 0) r.submitted = at(p[10]);
    p[13].split(',').forEach(function (row, i) {
      if (!row) return; var t = L[i], c = row.split('.'), x = { ok: c[0][0] === '1' ? true : c[0][0] === '0' ? false : null, gave: c[0][1] === '1', ms: parseInt(c[1], 36) * 100, peeks: parseInt(c[0][2], 36), a: {} };
      if (c[2] !== '') x.v = t.variants[+c[2]].id; if (c[3] !== '') x.msOk = parseInt(c[3], 36) * 100;
      t.qs.forEach(function (q, k) { var ch = c[4][k]; if (ch === '~') x.a[q.id] = texts.shift(); else if (ch && ch !== '_') x.a[q.id] = parseInt(ch, 36); });
      var e = extra[t.id]; if (e) Object.keys(e).forEach(function (k) { if (k === '~v') x.v = e[k]; else x.a[k] = e[k]; });
      r.tasks[t.id] = x;
    });
    return r;
  }
  var B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  var b32 = function (bytes) { var s = '', bits = 0, v = 0; for (var i = 0; i < bytes.length; i++) { v = (v << 8) | bytes[i]; bits += 8; while (bits >= 5) { s += B32[(v >>> (bits - 5)) & 31]; bits -= 5; } } if (bits) s += B32[(v << (5 - bits)) & 31]; return s; };
  var unb32 = function (s) { var out = [], bits = 0, v = 0; for (var i = 0; i < s.length; i++) { var n = B32.indexOf(s[i]); if (n < 0) throw 0; v = (v << 5) | n; bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } } return new Uint8Array(out); };
  var pipe = function (bytes, S) { var st = new Blob([bytes]).stream().pipeThrough(new S('deflate-raw')); return new Response(st).arrayBuffer().then(function (b) { return new Uint8Array(b); }); };
  function encodeShort(o) {
    var p = null; try { p = pack(o); } catch (e) {}
    if (!p || typeof CompressionStream !== 'function') return Promise.resolve(null);
    return pipe(new TextEncoder().encode(JSON.stringify(p)), CompressionStream).then(function (z) { return 'QA' + b32(z); }, function () { return null; });
  }
  /* Reads one pasted item: a long answer code, a short code, or the link a scanned QR gives. Resolves the record or rejects. */
  function readCode(tok) {
    var m = /(?:^|#)QA([A-Z2-7]+)$/.exec(tok.trim());
    if (!m) return new Promise(function (ok) { ok(decode(tok)); });
    return pipe(unb32(m[1]), DecompressionStream).then(function (b) { return unpack(JSON.parse(new TextDecoder().decode(b))); });
  }
  function showQr() {
    var box = $('qrBox'); if (!box || typeof qrcode !== 'function' || typeof ART_URL !== 'string' || !ART_URL) return;
    encodeShort(R).then(function (c) {
      if (!c) return;
      var q = qrcode(0, 'L'); q.addData(ART_URL + '#', 'Byte'); q.addData(c, 'Alphanumeric');
      try { q.make(); } catch (e) { return; }
      if (q.getModuleCount() > 109) return; /* too fine to scan from a phone screen: the copy-and-send code stays */
      $('qrPic').innerHTML = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }); box.hidden = false;
    }).catch(function () {});
  }
  var saving = false, again = false;
  function save(last) {
    LS.set('ut_last', JSON.stringify(R));
    if (!db || !uid) { if (last) saved(false); return; }
    if (saving) { again = last || again; return; }
    saving = true;
    db.doc('responses/' + uid).set(JSON.parse(JSON.stringify(R))).then(function () { if (last) saved(true); }, function () { if (last) saved(false); })
      .then(function () { saving = false; if (again) { var l = again; again = false; save(l); } });
  }
  function saved(ok) {
    var s = $('saveStatus'); s.hidden = false; s.className = 'status ' + (ok ? 'ok' : 'info'); $('submit').hidden = ok; $('submit').disabled = false; $('submit').textContent = ok ? 'Submit results' : 'Try sending again'; $('submit').className = ok ? 'btn' : 'btn sec';
    s.textContent = ok ? 'Your results were sent to the feedback hub. You can close this page.' : 'One more step: show the square code below to the person running the test so they can scan it. No one with you? Copy the answer code and send it to the person who invited you.';
    $('codeBox').hidden = ok; if (ok) { if ($('qrBox')) $('qrBox').hidden = true; } else showQr();
  }
  $('copy').onclick = function () {
    var c = $('code').textContent, done = function () { $('copy').textContent = 'Copied'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(done, sel); else sel();
    function sel() { var r = document.createRange(); r.selectNodeContents($('code')); var g = getSelection(); g.removeAllRanges(); g.addRange(r); try { if (document.execCommand('copy')) done(); } catch (e) {} }
  };

  /* ----- submit: sends the finished results to the feedback hub (the results view of this artifact, #hub) ----- */
  $('submit').onclick = function () { R.submitted = Date.now(); $('code').textContent = encode(R); $('submit').disabled = true; $('submit').textContent = 'Sending…'; save(true); };
  var allLines = [];

  /* ----- results (editors) ----- */
  function median(a) { if (!a.length) return null; a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function pct(n, d) { return d ? Math.round(n / d * 100) : null; }
  function imports() { try { return JSON.parse(LS.get('ut_imports') || '[]'); } catch (e) { return []; } }
  function valid(r) { return r && typeof r === 'object' && r.v === 3 && typeof r.rid === 'string' && r.tasks && typeof r.tasks === 'object'; }
  function openResults() {
    show('results'); $('rBody').textContent = ''; $('rNote').textContent = 'Loading answers…';
    if (db) db.doc('responses/_hub').get().then(function (s) { if (s && s.exists && !(s.metadata && s.metadata.fromCache)) { metaIn(s.data()); if (lastAll) render(lastAll); } }, function () {});
    var done = function (rows) {
      var seen = {}, all = []; rows.concat(imports()).forEach(function (r) { if (valid(r) && !seen[r.rid]) { seen[r.rid] = 1; all.push(r); } });
      render(all);
    };
    if (!db) return done([]);
    var t = setTimeout(function () { t = null; done([]); }, 10000);
    db.collection('responses').get().then(function (q) { if (!t) return; clearTimeout(t); done(q.docs.map(function (d) { var r = JSON.parse(JSON.stringify(d.data())); if (r && typeof r === 'object') r._id = d.id; return r; })); }, function () { if (!t) return; clearTimeout(t); done([]); });
  }
  /* ----- hub edits: tester details, verdicts, team notes and summary. Kept in this browser, and in the shared data for editors. ----- */
  var meta = { notes: {}, verdicts: {}, summary: '' }, metaT = null, lastAll = [];
  function metaIn(m) { if (!m || typeof m !== 'object') return; ['notes', 'verdicts'].forEach(function (k) { if (m[k] && typeof m[k] === 'object') meta[k] = JSON.parse(JSON.stringify(m[k])); }); if (typeof m.summary === 'string') meta.summary = m.summary; }
  try { metaIn(JSON.parse(LS.get('ut_hub') || 'null')); } catch (e) {}
  function note(ok) { var s = $('rEdit'); s.className = 'muted' + (ok ? ' saved' : ''); s.textContent = ok ? 'Saved.' : 'Saved in this browser only. Only the owner of this page can save changes for the whole team.'; }
  function saveMeta() {
    LS.set('ut_hub', JSON.stringify(meta)); clearTimeout(metaT);
    metaT = setTimeout(function () { if (!db || !isOwner) return note(false); db.doc('responses/_hub').set(JSON.parse(JSON.stringify(meta))).then(function () { note(true); }, function () { note(false); }); }, 600);
  }
  function saveTester(r, patch) {
    Object.keys(patch).forEach(function (k) { r[k] = patch[k]; });
    var cur = imports(), hit = false; cur.forEach(function (x) { if (x.rid === r.rid) { Object.keys(patch).forEach(function (k) { x[k] = patch[k]; }); hit = true; } }); if (hit) LS.set('ut_imports', JSON.stringify(cur));
    if (db && isOwner && r._id) db.doc('responses/' + r._id).update(patch).then(function () { note(true); }, function () { note(false); }); else note(false);
  }
  function removeTester(r) {
    LS.set('ut_imports', JSON.stringify(imports().filter(function (x) { return x.rid !== r.rid; })));
    var after = function () { openResults(); };
    if (db && isOwner && r._id) db.doc('responses/' + r._id).delete().then(after, function () { note(false); after(); }); else after();
  }
  $('hSum').oninput = function () { meta.summary = $('hSum').value.slice(0, 4000); saveMeta(); };
  function verdict(n, m) {
    if (n < 5) return ['na', 'Need 5 or more'];
    var bad = false, mid = false;
    [m.succ, m.comp].forEach(function (v) { if (v == null) return; if (v < 60) bad = true; else if (v < 80) mid = true; });
    if (m.ease != null) { if (m.ease < 3) bad = true; else if (m.ease < 4) mid = true; }
    return bad ? ['bad', 'Redesign'] : mid ? ['warn', 'Revise'] : ['ok', 'Approve'];
  }
  /* The tasks a tester's round had: this round, the one that ended December 23 (retired: 2), or the first one */
  function roundTasks(r) { var had = function (f) { return TASKS.some(function (t) { return f(t) && r.tasks[t.id]; }); }; return had(function (t) { return !t.retired; }) ? LIVE : had(function (t) { return t.retired && t.retired !== 2; }) ? OLD : TASKS.filter(function (t) { return t.retired === 2; }); }
  function render(all) {
    lastAll = all; if (document.activeElement !== $('hSum')) $('hSum').value = meta.summary || '';
    var fin = all.filter(function (r) { return r.t1; }).length;
    $('rNote').textContent = all.length + (all.length === 1 ? ' tester' : ' testers') + ' so far, ' + fin + ' finished, ' + all.filter(function (r) { return r.submitted; }).length + ' submitted. Approve: success and understanding at 80% or more and ease 4 or more. Revise: 60 to 79%, or ease 3 to 3.9. Redesign: below that.';
    var body = $('rBody'), notes = $('rNotes'); body.textContent = ''; notes.textContent = '';
    allLines = ['Train booking test: user feedback hub', $('rNote').textContent];
    var who = $('rWho'); who.textContent = ''; allLines.push('', 'TESTERS');
    all.slice().sort(function (a, b) { return (b.t0 || 0) - (a.t0 || 0); }).forEach(function (r) {
      var n = Object.keys(r.tasks).filter(function (k) { return r.tasks[k] && r.tasks[k].a; }).length;
      var st = r.submitted ? (r.ended ? 'Submitted, ended early' : 'Submitted') : r.t1 ? (r.ended ? 'Ended early, not submitted' : 'Finished, not submitted') : 'In progress or left';
      var cells = [r.name || '–', r.city || '–', { rider: 'Rides Amtrak', employee: 'Works for Amtrak', team: 'Project team', other: 'None of these' }[r.role] || '–', { often: 'A few times a month or more', sometimes: 'A few times a year', rarely: 'Rarely or never' }[r.freq] || '–', n + ' of ' + roundTasks(r).length, st, r.t0 ? new Date(r.t0).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '–'];
      var tr = el('tr'); cells.forEach(function (c, i) {
        if (i > 1) return tr.appendChild(el('td', '', String(c)));
        var td = el('td'), inp = el('input'); inp.type = 'text'; inp.maxLength = i ? 60 : 40; inp.value = (i ? r.city : r.name) || ''; inp.setAttribute('aria-label', (i ? 'City' : 'First name') + ' of tester ' + r.rid);
        inp.onchange = function () { var p = {}; p[i ? 'city' : 'name'] = inp.value.trim(); saveTester(r, p); }; td.appendChild(inp); tr.appendChild(td);
      });
      var tdr = el('td'), rm = el('button', 'rm', 'Remove'), rt = null; rm.type = 'button'; rm.setAttribute('aria-label', 'Remove tester ' + (r.name || r.rid));
      rm.onclick = function () { if (!rt) { rm.textContent = 'Tap again to remove'; rt = setTimeout(function () { rm.textContent = 'Remove'; rt = null; }, 4000); return; } clearTimeout(rt); removeTester(r); };
      tdr.appendChild(rm); tr.appendChild(tdr); who.appendChild(tr); allLines.push('• ' + cells.join(' · '));
    });
    if (!all.length) { var e = el('tr'), ec = el('td', '', 'No testers yet.'); ec.colSpan = 8; e.appendChild(ec); who.appendChild(e); }
    PARTS.forEach(function (p) {
      if (p.retired && !all.some(function (r) { return TASKS.some(function (t) { return t.part === p.id && r.tasks[t.id] && r.tasks[t.id].a; }); })) return;
      var pn = p.sprint + ' · ' + p.name + (p.retired ? ' (earlier round)' : ''); allLines.push('', pn.toUpperCase());
      var hr = el('tr'); var hc = el('th', '', pn); hc.colSpan = 9; hc.style.paddingTop = '18px'; hc.style.fontSize = '13px'; hc.style.color = 'var(--fg)'; hr.appendChild(hc); body.appendChild(hr);
      TASKS.filter(function (t) { return t.part === p.id; }).forEach(function (t) {
        var allRecs = all.map(function (r) { return r.tasks[t.id]; }).filter(function (x) { return x && x.a; });
        (t.variants || [null]).forEach(function (vr) {
        var recs = vr ? allRecs.filter(function (x) { return x.v === vr.id; }) : allRecs;
        var gone = t.retired || (vr && vr.retired); if (gone && !recs.length) return; // no longer in the test: listed only for the answers it has
        var n = recs.length, m = { succ: null, comp: null, ease: null };
        if (t.kind === 'do') m.succ = pct(recs.filter(function (x) { return x.ok === true; }).length, n);
        var cq = t.qs.filter(function (q) { return q.correct != null; });
        if (cq.length) { var c = 0, d = 0; recs.forEach(function (x) { cq.forEach(function (q) { if (x.a[q.id] != null) { d++; if (x.a[q.id] === q.correct) c++; } }); }); m.comp = pct(c, d); }
        if (t.qs.some(function (q) { return q.id === 'ease'; })) m.ease = median(recs.map(function (x) { return x.a.ease; }).filter(function (v) { return typeof v === 'number'; }));
        var time = median(recs.map(function (x) { return x.msOk || x.ms; }).filter(function (v) { return typeof v === 'number' && v > 0; }));
        var v = t.kind === 'pick' ? ['na', 'Preference'] : verdict(n, m), tr = el('tr');
        var c1 = el('td'); c1.appendChild(el('div', '', t.item)); if (vr) c1.appendChild(el('div', '', 'Version: ' + vr.label)); if (gone && !p.retired) c1.appendChild(el('div', 'dist', 'No longer in the test')); c1.appendChild(el('div', 'dist', t.stories)); tr.appendChild(c1);
        tr.appendChild(el('td', '', String(n)));
        tr.appendChild(el('td', '', m.succ == null ? '–' : m.succ + '%'));
        tr.appendChild(el('td', '', m.comp == null ? '–' : m.comp + '%'));
        tr.appendChild(el('td', '', m.ease == null ? '–' : String(m.ease)));
        tr.appendChild(el('td', '', time == null ? '–' : Math.round(time / 1000) + ' s'));
        var key = t.id + (vr ? ':' + vr.id : ''), VS = { ok: 'Approve', warn: 'Revise', bad: 'Redesign' }, auto = v;
        if (t.kind !== 'pick' && VS[meta.verdicts[key]]) v = [meta.verdicts[key], VS[meta.verdicts[key]]];
        var cv = el('td'), chip = el('span', 'chip ' + v[0], v[1]); cv.appendChild(chip);
        if (t.kind !== 'pick') {
          var sl = el('select'); sl.setAttribute('aria-label', 'Team verdict for ' + t.item + (vr ? ', ' + vr.label : ''));
          [['', 'From the numbers: ' + auto[1]], ['ok', 'Team: Approve'], ['warn', 'Team: Revise'], ['bad', 'Team: Redesign']].forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; sl.appendChild(op); });
          sl.value = VS[meta.verdicts[key]] ? meta.verdicts[key] : '';
          sl.onchange = (function (key, auto, chip, sl) { return function () { if (sl.value) meta.verdicts[key] = sl.value; else delete meta.verdicts[key]; var nv = sl.value ? [sl.value, VS[sl.value]] : auto; chip.className = 'chip ' + nv[0]; chip.textContent = nv[1]; saveMeta(); }; })(key, auto, chip, sl);
          cv.appendChild(sl);
        }
        tr.appendChild(cv);
        var cd = el('td', 'dist');
        if (t.track) cd.appendChild(el('div', '', t.track.label + ': ' + recs.filter(function (x) { return x.a[t.track.id] === 1; }).length + ' of ' + n));
        var again = recs.filter(function (x) { return x.a.redo; }).length; if (again) cd.appendChild(el('div', '', 'Used Start over: ' + again + ' of ' + n));
        t.qs.forEach(function (q) {
          if (q.type === 'choice') {
            var cnt = q.opts.map(function () { return 0; }); recs.forEach(function (x) { var a = x.a[q.id]; if (typeof a === 'number' && cnt[a] != null) cnt[a]++; });
            cd.appendChild(el('div', '', q.q + ' ' + q.opts.map(function (o, i) { return (q.correct === i ? '✓ ' : '') + o + ': ' + cnt[i]; }).join(' · ')));
          } else if (q.type === 'ease' && q.id !== 'ease' && !t.retired) {
            var rate = recs.map(function (x) { return x.a[q.id]; }).filter(function (v) { return typeof v === 'number'; });
            if (rate.length) cd.appendChild(el('div', '', q.q + ' Median ' + median(rate) + ' of 5 (' + q.lo + ' to ' + q.hi.toLowerCase() + ')'));
          } else if (q.type === 'text') {
            recs.forEach(function (x) { var a = x.a[q.id]; if (typeof a === 'string' && a) notes.appendChild(el('li', '', t.item + (vr ? ' (' + vr.label + ')' : '') + ': “' + a.slice(0, 500) + '”')); });
          }
        });
        allLines.push('• ' + t.item + (vr ? ' (' + vr.label + ')' : '') + ': ' + n + (n === 1 ? ' tester' : ' testers') + (m.succ == null ? '' : ', success ' + m.succ + '%') + (m.comp == null ? '' : ', understood ' + m.comp + '%') + (m.ease == null ? '' : ', ease ' + m.ease) + (time == null ? '' : ', ' + Math.round(time / 1000) + ' s') + ' · ' + v[1]);
        if (n) [].forEach.call(cd.children, function (d) { allLines.push('   ' + d.textContent); });
        tr.appendChild(cd);
        var cn = el('td'), ta = el('textarea'); ta.maxLength = 1500; ta.value = meta.notes[key] || ''; ta.setAttribute('aria-label', 'Team notes for ' + t.item + (vr ? ', ' + vr.label : ''));
        ta.oninput = (function (key, ta) { return function () { if (ta.value) meta.notes[key] = ta.value; else delete meta.notes[key]; saveMeta(); }; })(key, ta);
        cn.appendChild(ta); tr.appendChild(cn); body.appendChild(tr);
        });
      });
    });
    var conf = median(all.map(function (r) { return r.overall && r.overall.conf; }).filter(function (v) { return typeof v === 'number'; }));
    $('rConf').textContent = conf == null ? 'No overall ratings yet.' : 'Overall: “I could book a train trip with this app without help”, median ' + conf + ' of 5.';
    all.forEach(function (r) { var a = r.overall && r.overall.change; if (typeof a === 'string' && a) notes.appendChild(el('li', '', 'One thing to change: “' + a.slice(0, 500) + '”')); });
    if (!notes.children.length) notes.appendChild(el('li', '', 'No written comments yet.'));
    allLines.push('', $('rConf').textContent, '', 'WRITTEN COMMENTS'); [].forEach.call(notes.children, function (li) { allLines.push('• ' + li.textContent); });
  }
  $('resLinkA').onclick = $('resLinkB').onclick = function () { try { location.hash = 'hub'; } catch (e) {} openResults(); };
  var hubRoute = function () { if (location.hash === '#hub') openResults(); }; window.addEventListener('hashchange', hubRoute); hubRoute();
  $('rBack').onclick = function () { try { location.hash = ''; } catch (e) {} if (window.innerWidth >= 760) show('gate'); else show('welcome'); };
  function addCodes(text) {
    var cur = imports(), add = 0, bad = 0, toks = text.split(/\s+/).filter(Boolean);
    return Promise.all(toks.map(function (tok) {
      return readCode(tok).then(function (r) { if (!valid(r)) throw 0; if (!cur.some(function (x) { return x.rid === r.rid; })) { cur.push(r); add++; if (db) db.doc('responses/imp_' + r.rid.replace(/[^a-z0-9]/gi, '')).set(r).catch(function () {}); } }).catch(function () { bad++; });
    })).then(function () { LS.set('ut_imports', JSON.stringify(cur)); return { add: add, bad: bad, n: toks.length }; });
  }
  $('imp').onclick = function () {
    addCodes($('impText').value).then(function (x) { $('impText').value = ''; openResults(); $('impMsg').textContent = x.add + ' added' + (x.bad ? ', ' + x.bad + ' could not be read' : '') + (x.n && !x.add && !x.bad ? ' (already in the hub)' : '') + '.'; });
  };
  /* A scanned QR opens this page with the answers as the link's #name: add them to the hub straight away. */
  function takeScan() {
    var scanned = /^#QA[A-Z2-7]+$/.test(location.hash) ? location.hash : ''; if (!scanned) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    Promise.race([dbP, new Promise(function (ok) { setTimeout(ok, 8000); })]).then(function () { return addCodes(scanned); }).then(function (x) {
      openResults(); $('impMsg').textContent = x.add ? 'Scanned answers added to the hub.' : x.bad ? 'The scanned code could not be read.' : 'These scanned answers are already in the hub.';
      try { $('impMsg').scrollIntoView({ block: 'center' }); } catch (e) {}
    });
  }
  window.addEventListener('hashchange', takeScan); takeScan();
})();

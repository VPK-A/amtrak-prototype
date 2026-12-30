/* Round 6 run of the phone test (December 30 script: every version tried and rated with the same question, then one preference question).
   An agent with a persona (personas6.cjs) takes the test task by task in the working prototype. This program plays the
   test page: it gives the script wording, sets up each task, shows the phone, shuffles answers the way the page does,
   and records success with the same checks as the real test (tasks.js). The agent never sees right answers or success.
   Time is modeled from what the tester does and how fast this person reads and taps, since an agent's own time means nothing.
   usage: node round6.cjs <cmd> <n> [...]   cmds: brief, begin, task, act, startover, done, giveup, peek, answer, stop, endtest, close
   SIM_OUT=<dir> sets where sessions are written. Needs out/proto.html (python3 build.py). Then: node assemble6.cjs. */
const fs = require('fs'), path = require('path');
const PT = path.resolve(__dirname, '..'), OUT = process.env.SIM_OUT || path.join(__dirname, 'results6');
const PERSONAS = require('./personas6.cjs');
const T = new Function(fs.readFileSync(path.join(PT, 'tasks.js'), 'utf8') + ';return {TASKS:TASKS,PARTS:PARTS};')();
const [cmd, nArg, ...rest] = process.argv.slice(2);
const n = +nArg; if (!cmd || !(n >= 1 && n <= PERSONAS.length)) { console.log('usage: node round6.cjs <cmd> <1-' + PERSONAS.length + '> ...'); process.exit(1); }
const P = PERSONAS[n - 1];
const dir = path.join(OUT, String(n)); fs.mkdirSync(dir, { recursive: true });
const stF = path.join(dir, 'state.json');
const load = () => fs.existsSync(stF) ? JSON.parse(fs.readFileSync(stF, 'utf8')) : { n: n, i: 0, phase: 'welcome', actions: [], tasks: {}, last: null, clock: 0, parts: [], seq: 0 };
const save = (s) => fs.writeFileSync(stF, JSON.stringify(s, null, 1));
const ME = 'ut', FULL = process.env.SIM_ME || ('node ' + path.join(__dirname, 'round6.cjs'));

/* Balanced assignment over the testers (seeded shuffle per key), in place of the page's hash of the tester id. */
function hash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function rng(seed) { let x = seed >>> 0; return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296; }
function slots(key, len, ids) { const r = rng(hash(key)), lab = ids.map((id, i) => i % len); for (let i = lab.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lab[i], lab[j]] = [lab[j], lab[i]]; } const m = {}; ids.forEach((id, i) => m[id] = lab[i]); return m; }
const ALL = PERSONAS.map((_, i) => i + 1), pickOf = (key, len) => slots(key, len, ALL)[n];
const LIVE = T.TASKS.filter(t => !t.retired);
function variantOf(t) { if (!t.variants) return null; const l = t.variants.filter(v => !v.retired); return l[pickOf(t.vkey || t.id, l.length)]; }
const order = ['S'].concat(pickOf('order', 2) ? ['M', 'X'] : ['X', 'M']);
function partTasks(pid) { const l = LIVE.filter(t => t.part === pid); // versions of one thing in every possible order, balanced over the testers
  for (let i = 0; i < l.length; i++) { if (!l[i].swap) continue; let n = 1; while (i + n < l.length && l[i + n].swap === l[i].swap) n++; if (n < 2) continue; const g = l.slice(i, i + n); let f = 1; for (let m = 2; m <= n; m++) f *= m; let k = pickOf(g[0].swap, f); const out = []; for (let m = n; m > 0; m--) { f /= m; out.push(g.splice(Math.floor(k / f), 1)[0]); k %= f; } l.splice(i, n, ...out); i += n - 1; } return l; }
const LIST = [].concat.apply([], order.map(partTasks));
const qsOf = (t, v) => t.qs.filter(q => !q.only || (v && q.only.indexOf(v.id) >= 0));
const askOf = (t, v) => (t.swap && LIST.slice(0, LIST.indexOf(t)).some(x => x.swap === t.swap) ? 'Another design. ' : '') + ((v && t.vask && t.vask[v.id]) || t.ask);
/* The order this tester sees answers and pictures in. Stored answers always use the place in tasks.js. */
function perm(k, key) { const r = rng(hash(key + '|' + n)), a = Array.from({ length: k }, (_, i) => i); for (let i = k - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function shown(t, q) { const N = q.opts.length, id = Array.from({ length: N }, (_, i) => i);
  if (q.rot) return perm(q.rot, t.id).concat(id.slice(q.rot));
  if (q.mix) { const last = q.opts[N - 1] === 'Not sure' ? 1 : 0; return perm(N - last, t.id + q.id).concat(last ? [N - 1] : []); }
  return id; }
const picsOf = t => t.rot ? perm(t.options.length, t.id).map(i => t.options[i]) : t.options;

/* Time: what a person of this pace would take. Seeded, so a session can be replayed. */
function tick(s, lo, hi) { s.seq = (s.seq || 0) + 1; const r = rng(hash(n + '|' + s.seq + '|' + s.i))(); return Math.round((lo + (hi - lo) * r) * 1000 * P.pace); }
const words = x => String(x || '').split(/\s+/).length;
const mins = ms => { const m = ms / 60000; return m < 1 ? 'under a minute' : 'about ' + Math.round(m) + (Math.round(m) === 1 ? ' minute' : ' minutes'); };

function printQs(s, t, v) {
  console.log('\nTEST PAGE: Questions about that. The app is no longer on screen. (To look at it again: ' + ME + ' peek ' + n + ')');
  qsOf(t, v).forEach(q => {
    if (q.type === 'choice') console.log('  ' + q.id + ' (choose one): ' + q.q + '\n' + shown(t, q).map((ci, k) => '      ' + (k + 1) + ' = ' + q.opts[ci]).join('\n'));
    else if (q.type === 'ease') console.log('  ' + q.id + ' (1 to 5): ' + q.q + '   1 = ' + (q.lo || 'Very hard') + ', 5 = ' + (q.hi || 'Very easy'));
    else console.log('  ' + q.id + ' (typed, optional: use "" to leave it blank): ' + q.q);
  });
  const ex = {}; qsOf(t, v).forEach(q => ex[q.id] = q.type === 'text' ? '' : 'N');
  console.log("\nAnswer with:  " + ME + ' answer ' + n + " '" + JSON.stringify(ex).replace(/"N"/g, 'N') + "'   (replace each N with the number you choose)");
}

/* ---------- browser ---------- */
async function withSlot(fn) {
  const L = path.join(OUT, '_locks'); fs.mkdirSync(L, { recursive: true }); let mine = null;
  for (let tries = 0; tries < 600 && !mine; tries++) {
    for (let k = 0; k < 6 && !mine; k++) { const d = path.join(L, 'slot' + k); try { fs.mkdirSync(d); mine = d; } catch (e) { try { if (Date.now() - fs.statSync(d).mtimeMs > 150000) fs.rmdirSync(d); } catch (e2) {} } }
    if (!mine) await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
  }
  try { return await fn(); } finally { if (mine) try { fs.rmdirSync(mine); } catch (e) {} }
}
const HOST = '<!doctype html><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{margin:0}iframe{display:block;border:0;width:390px;height:844px}</style><iframe id=proto src="proto.html#full"></iframe><script>window.__states=[];window.__ready=false;window.__set=false;addEventListener("message",function(e){var m=e.data;if(!m||m.ut!==1)return;if(m.type==="ready")__ready=true;if(m.type==="set"){__set=true;__states=[]}if(m.type==="state")__states.push(m.state);if(m.type==="error")window.__err=m.msg});function setup(p){document.getElementById("proto").contentWindow.postMessage({ut:1,type:"setup",preset:p},"*")}</script>';
function dumpInFrame() {
  var W = innerWidth, H = innerHeight, sel = 'button,a[href],[role=button],[role=radio],[role=tab],[role=switch],[data-a],select,summary';
  [].forEach.call(document.querySelectorAll('[data-utn]'), function (e) { e.removeAttribute('data-utn'); });
  var vis = function (el, r) { if (!r.width || !r.height || r.bottom < 2 || r.top > H - 2 || r.right < 2 || r.left > W - 2) return false; var cx = Math.min(W - 2, Math.max(2, (r.left + r.right) / 2)), cy = Math.min(H - 2, Math.max(2, (r.top + r.bottom) / 2)), hit = document.elementFromPoint(cx, cy); return !!hit && (el.contains(hit) || hit.contains(el)); };
  var taps = [], items = [];
  [].forEach.call(document.querySelectorAll(sel), function (el) { if (el.disabled || el.getAttribute('aria-disabled') === 'true') return; var inp = null; if (el.tagName === 'INPUT') { var lb = el.closest('label') || (el.id && document.querySelector('label[for="' + el.id + '"]')); if (lb) { inp = el; el = lb; } } /* a card that is one big radio or switch: the person taps the card */ if (el.hasAttribute('data-utn')) return; var r = el.getBoundingClientRect(); if (!vis(el, r)) return; el.setAttribute('data-utn', taps.length + 1); taps.push({ el: el, r: r, used: false, inp: inp }); });
  var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nd;
  while ((nd = tw.nextNode())) {
    var tx = nd.nodeValue.replace(/\s+/g, ' ').trim(); if (!tx) continue; var pe = nd.parentElement; if (!pe || /^(SCRIPT|STYLE|OPTION)$/.test(pe.tagName)) continue;
    var rg = document.createRange(); rg.selectNodeContents(nd); var r = rg.getBoundingClientRect(); if (!vis(pe, r)) continue;
    var cs = getComputedStyle(pe); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    var hid = false; for (var q = pe, d = 0; q && d < 4; q = q.parentElement, d++) { var c2 = getComputedStyle(q); if (c2.position === 'absolute' && ((c2.clip && c2.clip !== 'auto') || (c2.clipPath && c2.clipPath !== 'none') || q.offsetWidth <= 2 || q.offsetHeight <= 2)) { hid = true; break; } } if (hid) continue;
    var t = pe.closest('[data-utn]'), id = t ? +t.getAttribute('data-utn') : 0; if (id) taps[id - 1].used = true;
    var off = !!pe.closest('[disabled],[aria-disabled=true]'), strike = /line-through/.test(cs.textDecorationLine || cs.textDecoration || '');
    items.push({ y: r.top, x: r.left, t: (strike ? '~' + tx + '~' : tx) + (off && !id ? ' (button, off)' : ''), id: id });
  }
  taps.forEach(function (tp, i) {
    var el = tp.el, lab = el.getAttribute('aria-label') || el.getAttribute('title') || '';
    var st = (tp.inp && tp.inp.checked) ? (tp.inp.getAttribute('role') === 'switch' ? ' (on)' : ' (selected)') : (tp.inp && tp.inp.getAttribute('role') === 'switch') ? ' (off)' : el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-pressed') === 'true' ? ' (selected)' : el.getAttribute('aria-expanded') === 'true' ? ' (open)' : el.getAttribute('aria-expanded') === 'false' ? ' (closed)' : '';
    if (el.tagName === 'SELECT') { items.push({ y: tp.r.top, x: tp.r.left, t: 'dropdown, now "' + (el.options[el.selectedIndex] || {}).text + '", options: ' + [].map.call(el.options, function (o) { return o.text; }).join(' / '), id: i + 1 }); return; }
    if (!tp.used) items.push({ y: tp.r.top + tp.r.height / 2 - 6, x: tp.r.left, t: '(' + (lab || 'icon button') + ')' + st, id: i + 1 });
    else if (st) items.push({ y: tp.r.top + 1, x: tp.r.right - 1, t: '<- ' + st.trim(), id: 0 });
  });
  items.sort(function (a, b) { return Math.abs(a.y - b.y) < 6 ? a.x - b.x : a.y - b.y; });
  var lines = [], ly = -99, cur = null;
  items.forEach(function (it) { if (!cur || Math.abs(it.y - ly) >= 6) { cur = []; lines.push(cur); ly = it.y; } cur.push((it.id ? '[' + it.id + '] ' : '') + it.t); });
  var sc = document.elementFromPoint(W / 2, H * 0.55), more = { up: false, down: false };
  while (sc && sc !== document.documentElement) { var c = getComputedStyle(sc); if (/(auto|scroll)/.test(c.overflowY) && sc.scrollHeight > sc.clientHeight + 6) { more.up = sc.scrollTop > 4; more.down = sc.scrollTop + sc.clientHeight < sc.scrollHeight - 6; break; } sc = sc.parentElement; }
  return { text: lines.map(function (l) { return l.join('   '); }).join('\n'), more: more, labels: taps.map(function (tp) { return (tp.el.getAttribute('aria-label') || tp.el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60); }) };
}
function scrollInFrame(d) { var sc = document.elementFromPoint(innerWidth / 2, innerHeight * 0.55); while (sc && sc !== document.documentElement) { var c = getComputedStyle(sc); if (/(auto|scroll)/.test(c.overflowY) && sc.scrollHeight > sc.clientHeight + 6) { sc.scrollBy(0, d * 560); return true; } sc = sc.parentElement; } return false; }


async function replay(t, v, actions, shot) {
  const { chromium } = require('playwright');
  const hostF = path.join(PT, 'out', 'sim-host.html'); if (!fs.existsSync(hostF) || fs.readFileSync(hostF, 'utf8') !== HOST) fs.writeFileSync(hostF, HOST);
  const preset = JSON.parse(JSON.stringify(t.preset || {})); if (v && v.fig) { preset.fig = preset.fig || {}; for (const k in v.fig) preset.fig[k] = v.fig[k]; }
  return withSlot(async () => {
    const br = await chromium.launch(); try {
      const p = await br.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); const w = ms => p.waitForTimeout(ms);
      await p.goto('file://' + hostF); await p.waitForFunction('window.__ready', null, { timeout: 30000 });
      await p.evaluate(pr => setup(pr), preset); await p.waitForFunction('window.__set', null, { timeout: 30000 }); await w(700);
      const fr = p.frames().find(f => /proto\.html/.test(f.url())); let ok = false, okAt = -1, tracked = false, lastTop = '', sig = '', log = [], step = 0;
      const drain = async () => { const ss = await p.evaluate(() => window.__states.splice(0)); for (const s of ss) { if (t.kind === 'do' && !ok) { try { ok = !!t.ok(s, {}, v && v.id); } catch (e) {} if (ok) okAt = step; } if (t.track && !tracked) { try { tracked = !!t.track.on(s); } catch (e) {} } const tp = (s.top && s.top.s) || ''; sig = tp + '|' + (s.info || []).join(',') + '|' + (s.dlg ? 1 : 0); if (tp === 's5trip' && lastTop !== 's5trip') await w(2000); lastTop = tp; } };
      await drain();
      for (const a of actions) {
        step++; const d = await fr.evaluate(dumpInFrame);
        if (a.tap) { log.push('tap: ' + (d.labels[a.tap - 1] || '?')); try { await fr.locator('[data-utn="' + a.tap + '"]').first().click({ timeout: 3000 }); } catch (e) { try { await fr.locator('[data-utn="' + a.tap + '"]').first().click({ timeout: 2000, force: true }); } catch (e2) { log[log.length - 1] += ' (nothing happened)'; } } }
        else if (a.scroll) { log.push('scroll ' + (a.scroll > 0 ? 'down' : 'up')); await fr.evaluate(scrollInFrame, a.scroll); }
        else if (a.select) { log.push('choose "' + a.option + '" in: ' + (d.labels[a.select - 1] || 'dropdown')); try { await fr.locator('[data-utn="' + a.select + '"]').first().selectOption({ label: a.option }, { timeout: 3000 }); } catch (e) { log[log.length - 1] += ' (nothing happened)'; } }
        await w(650); await drain(); await w(150); await drain();
      }
      const d = await fr.evaluate(dumpInFrame); if (shot) await p.screenshot({ path: shot });
      return { ok: ok, okAt: okAt, tracked: tracked, sig: sig, text: d.text, more: d.more, log: log, labels: d.labels };
    } finally { await br.close(); }
  });
}

async function show(s) {
  const t = LIST[s.i], v = variantOf(t), k = s.actions.length, shot = path.join(dir, t.id + '-' + (s.redo || 0) + '-' + k + '.png');
  const r = await replay(t, v, s.actions, shot);
  const fresh = !s.last || s.last.sig !== r.sig || k === 0;
  if (r.ok && s.msOk == null) s.msOk = s.ms;                       /* the moment the answer was first on screen */
  if (r.tracked) s.tracked = true;
  s.last = { ok: r.ok, sig: r.sig, log: r.log, n: r.labels.length, shot: shot }; save(s);
  console.log('PHONE SCREEN (what is visible now; [number] marks something you can tap):\n' + r.text);
  console.log('\n' + (r.more.down ? 'There is more below: scroll down to see it. ' : 'This is the bottom of the screen. ') + (r.more.up ? 'You have scrolled down; you can scroll up.' : ''));
  console.log(fresh ? 'SCREENSHOT (look at it now, it is what you would see): ' + shot : 'Screenshot (same screen as before, look only if you need to): ' + shot);
  console.log('\nTaps and scrolls on this task so far: ' + k + '. Time in the test so far: ' + mins(s.clock + s.ms) + '.');
  console.log('Next:  ut act ' + n + ' tap <number>  |  ut act ' + n + ' scroll down  |  ut act ' + n + ' scroll up  |  ut startover ' + n + '  |  ut done ' + n + (t.kind === 'do' ? '  |  ut giveup ' + n + '  (the “I can’t find it” button)' : '') + '  |  ut endtest ' + n + '  (leave now)');
}
function openTask(s) { const t = LIST[s.i], v = variantOf(t); s.tasks[t.id] = { kind: t.kind, ok: false, gave: false, ms: 0, peeks: 0, a: {} }; if (v) s.tasks[t.id].v = v.id; if (t.track) s.tasks[t.id].a[t.track.id] = 0; s.ms = tick(s, 0.30, 0.42) * words(askOf(t, v)) / 1 | 0; s.msOk = null; s.tracked = false; s.redo = 0; s.actions = []; s.last = null; s.phase = 'task'; s.opened = true; }
function partOf(i) { return LIST[i] ? LIST[i].part : null; }
function finalQs(s) { s.phase = 'final'; save(s); console.log('TEST PAGE: Last two questions.\n  conf (1 to 5): "I could book a train trip with this app without help."  1 = Disagree, 5 = Agree\n  change (typed, optional: use "" to leave it blank): If you could change one thing, what would it be?\nAnswer with:  ' + ME + ' close ' + n + " '{\"conf\":N,\"change\":\"\"}'"); }

(async () => {
  const s = load();
  if (cmd === 'brief') {
    console.log([
      'YOU ARE TAKING PART IN A SELF-GUIDED PHONE TEST OF A TRAIN BOOKING APP. This is a role-play session: stay in character the whole time.',
      '', 'WHO YOU ARE: ' + P.who,
      '', 'HOW THE SESSION WORKS',
      '- You scanned a QR code at Moynihan Train Hall and the test opened on your own phone. Nobody is watching. This program is the test page: it shows one task at a time, puts the app on the right screen, and shows you the phone.',
      '- You see the phone two ways: a screenshot file (open it with your Read tool: that is what your eyes see) and a text list of what is on screen, where [number] marks things you can tap. Look at the screenshot whenever the program says the screen is new. Form your impressions from the screenshot, as this person would with their eyesight and attention; use the text list only to act. If something is small, gray or far down the page, this person may well not notice it.',
      '- You act with one command at a time (tap, scroll). After each one you get the new screen.',
      '- ' + LIST.length + ' short tasks in 3 parts, under 10 minutes for most people. In each part you do the same task on each version of a design, rate it, then see the versions side by side and choose. Two kinds: DO (carry out the task in the app) and PICK (compare pictures and choose).',
      '- After each task comes one question. The app is not on screen while you answer. You may look again (peek), as a real tester can, but only if this person would bother.',
      '', 'RULES, SO THE RESULT IS REALISTIC',
      '- Behave as this person would on their own phone in a train hall, not as someone trying to pass a test. Use their knowledge, eyesight, patience, language and habits. A person in a hurry skims; a careful reader does not. People misread things, assume, and get things wrong: let that happen where it would for this person.',
      '- Do not explore systematically. Tap what this person would tap next. If they would be stuck or annoyed, use giveup, or startover if they would start again. This person typically loses patience after about ' + P.patience + ' taps and scrolls on one task; never go past ' + P.patience * 2 + '.',
      '- When you believe the task is done, run done. Real people tap Done as soon as they think they know, often before they have read everything. Nothing tells you whether you got it right, and you must not try to find out.',
      '- Answer only from what this person actually saw and understood. If they did not see it or are not sure, pick “Not sure” or their honest best guess, whichever this person would do. Do not work out the answer the designers want.',
      '- Ratings: when something was easy, people tap 5 and move on; 4 is rare. They go to 3 or lower only when something really got in the way: they hunted, misread it, had to go back, or were left unsure. Rate each design for what happened to this person on it, not on a scale of polish, and do not save the 5 for something perfect. Two designs can get the same rating.',
      '- Preferences are theirs, for their reasons, and “No preference” is a real answer. People often choose on a quick look, on habit, or on one detail. A preference need not match the ratings.',
      '- Do not review the design like a consultant. Say what this person would say, in their words, or nothing.',
      '- Typed answers are optional. Type the way this person types on a phone: ' + P.typing + ' Most people leave most of these blank (""), so do that whenever this person would not bother.',
      '- Time matters. The program tells you how long the test has taken so far. ' + P.time + ' You can leave at a break between parts (stop) or in the middle (endtest), exactly as this person would. Leaving is a normal, useful result.',
      '- Do not open or search any file other than the screenshot and picture files this program names. No source code, no other folders, no web. Do not run anything except this program.',
      '- Do not add commentary between commands; just keep going until the program says the session is over.',
      '', 'TEST PAGE: "Help us test a train booking app. You will try a few short tasks in a booking app that is still being designed, and answer a question or two after each. It works like a real app, so tap, scroll and go back as you normally would. The trains and prices are samples, and nothing is booked. We are testing the design, not you."',
      '  role (choose one): Which best describes you?   1 = I ride Amtrak   2 = I work for Amtrak   3 = I am on the project team   4 = None of these',
      '  freq (choose one): How often do you take a train trip between cities?   1 = A few times a month or more   2 = A few times a year   3 = Rarely or never',
      '', 'COMMANDS: wherever the page writes  ut  type exactly:  ' + FULL,
      '', "Start with:  ut begin " + n + " '{\"role\":N,\"freq\":N}'"
    ].join('\n')); return;
  }
  if (s.closed) { console.log('The session is over. Reply with only: SESSION ' + n + ' COMPLETE'); return; }
  if (cmd === 'begin') {
    if (s.phase !== 'welcome') { console.log('Already started. Run:  ' + ME + ' task ' + n); return; }
    let a; try { a = JSON.parse(rest.join(' ')); } catch (e) { console.log('That was not valid JSON. Use single quotes around it.'); return; }
    if (!(a.role >= 1 && a.role <= 4 && a.freq >= 1 && a.freq <= 3)) { console.log('role needs 1 to 4 and freq needs 1 to 3'); return; }
    s.role = ['rider', 'employee', 'team', 'other'][a.role - 1]; s.freq = ['often', 'sometimes', 'rarely'][a.freq - 1]; s.clock = tick(s, 22, 40); s.phase = 'next'; save(s);
    console.log('Recorded. Next:  ' + ME + ' task ' + n); return;
  }
  if (s.phase === 'welcome') { console.log("Answer the two questions first:  " + ME + " begin " + n + " '{\"role\":N,\"freq\":N}'"); return; }
  if (cmd === 'endtest') {
    if (s.phase === 'final') { console.log('You are at the last two questions. Answer them with close.'); return; }
    s.ended = true; s.closed = true; s.clock += (s.phase === 'task' ? s.ms || 0 : 0) + tick(s, 3, 6); s.order = order; save(s);
    console.log('TEST PAGE: Thank you. Your answers so far are saved. Reply with only: SESSION ' + n + ' COMPLETE'); return;
  }
  if (cmd === 'stop') {
    if (s.phase !== 'break') { console.log('You can stop at a break between parts. To leave right now use:  ' + ME + ' endtest ' + n); return; }
    s.stopped = true; s.clock += tick(s, 2, 4); finalQs(s); return;
  }
  if (cmd === 'close') {
    if (s.phase !== 'final') { console.log('Not at the last questions yet. Run:  ' + ME + ' task ' + n); return; }
    let a; try { a = JSON.parse(rest.join(' ')); } catch (e) { console.log('That was not valid JSON.'); return; }
    if (!(Number.isInteger(a.conf) && a.conf >= 1 && a.conf <= 5)) { console.log('conf needs 1 to 5'); return; }
    const ch = String(a.change || '').trim().slice(0, 500);
    s.overall = { conf: a.conf }; if (ch) s.overall.change = ch; s.clock += tick(s, 5, 9) + Math.round(ch.length * 320 * P.pace) + tick(s, 2, 4); s.closed = true; s.order = order; save(s);
    console.log('TEST PAGE: Thank you, that is the end. Reply with only: SESSION ' + n + ' COMPLETE'); return;
  }
  if (s.phase === 'final') { finalQs(s); return; }
  if (s.i >= LIST.length) { finalQs(s); return; }
  const t = LIST[s.i], v = variantOf(t);
  if (cmd === 'task') {
    if (s.phase === 'qs') { printQs(s, t, v); return; }
    if (s.phase === 'break') { s.clock += tick(s, 3, 6); s.phase = 'next'; }
    if (s.phase === 'next') openTask(s);
    const pt = LIST.filter(x => x.part === t.part), pi = order.indexOf(t.part) + 1;
    console.log('TEST PAGE: Part ' + pi + ' of 3 · task ' + (pt.indexOf(t) + 1) + ' of ' + pt.length + ' (' + t.kind.toUpperCase() + ').\n"' + askOf(t, v) + '"\n');
    if (t.kind === 'pick') {
      console.log('Pictures, side by side on the phone (you swipe between them). Open each with your Read tool and compare them as this person would:');
      picsOf(t).forEach(o => { console.log('  ' + o[0] + ': ' + path.join(PT, 'img', o[1]) + (o[2] ? '\n      tapped open: ' + path.join(PT, 'img', o[2]) : '')); });
      if (!s.last) s.ms += tick(s, 6, 11) * t.options.length; s.last = { pick: true }; save(s);
      console.log('\nTime in the test so far: ' + mins(s.clock + s.ms) + '.\nWhen you have looked:  ' + ME + ' done ' + n + '   (the “Answer questions” button)  |  ' + ME + ' endtest ' + n + '  (leave now)'); return;
    }
    if (!s.last) s.ms += tick(s, 2.5, 5);
    save(s); await show(s); return;
  }
  if (cmd === 'act' || cmd === 'startover') {
    if (s.phase !== 'task' || t.kind === 'pick') { console.log('No app screen is open. Run:  ' + ME + ' task ' + n); return; }
    if (!s.last) { console.log('Look at the screen first. Run:  ' + ME + ' task ' + n); return; }
    if (cmd === 'startover') { s.redo = (s.redo || 0) + 1; s.tasks[t.id].a.redo = s.redo; s.actions = []; s.ms += tick(s, 3, 5); s.last = null; save(s); console.log('TEST PAGE: The app is back at the start of this task.\n'); await show(s); return; }
    if (s.actions.length >= P.patience * 2) { console.log('This person would not keep going. Run done, giveup or startover.'); return; }
    const [what, a1, a2] = rest; let a = null;
    if (what === 'tap' && +a1 >= 1) a = { tap: +a1 }; else if (what === 'scroll' && /^(down|up)$/.test(a1 || '')) a = { scroll: a1 === 'down' ? 1 : -1 }; else if (what === 'select' && +a1 >= 1 && a2) a = { select: +a1, option: a2 };
    if (!a) { console.log('Not understood. Use: tap <number> | scroll down | scroll up'); return; }
    if ((a.tap || a.select) && s.last && (a.tap || a.select) > s.last.n) { console.log('There is no [' + (a.tap || a.select) + '] on this screen.'); return; }
    s.actions.push(a); s.ms += a.scroll ? tick(s, 2.2, 4.5) : tick(s, 3, 7); save(s); await show(s); return;
  }
  if (cmd === 'done' || cmd === 'giveup') {
    if (s.phase !== 'task') { console.log('Run:  ' + ME + ' task ' + n); return; }
    if (!s.last) { console.log('Look at the screen first. Run:  ' + ME + ' task ' + n); return; }
    if (cmd === 'giveup' && t.kind !== 'do') { console.log('There is no “I can’t find it” button on this task. Use done.'); return; }
    const rec = s.tasks[t.id]; s.ms += tick(s, 1.5, 3);
    rec.ok = t.kind === 'do' ? !!s.last.ok : null; rec.gave = cmd === 'giveup'; rec.ms = s.ms; if (t.kind === 'do' && s.last.ok && s.msOk != null) rec.msOk = s.msOk;
    if (t.track) rec.a[t.track.id] = s.tracked ? 1 : 0;
    rec.steps = s.actions.length; rec.path = s.last.log || [];
    s.clock += s.ms; s.ms = 0; s.phase = 'qs'; save(s); printQs(s, t, v); return;
  }
  if (cmd === 'peek') {
    if (s.phase !== 'qs') { console.log('There are no questions open.'); return; }
    s.tasks[t.id].peeks++; s.clock += tick(s, 5, 10); save(s);
    if (t.kind === 'pick') { console.log('The pictures again:'); picsOf(t).forEach(o => console.log('  ' + o[0] + ': ' + path.join(PT, 'img', o[1]) + (o[2] ? '\n      tapped open: ' + path.join(PT, 'img', o[2]) : ''))); }
    else console.log('The app as you left it (you can look, not tap): ' + s.last.shot);
    printQs(s, t, v); return;
  }
  if (cmd === 'answer') {
    if (s.phase !== 'qs') { console.log('There are no questions open. Run:  ' + ME + ' task ' + n); return; }
    let a; try { a = JSON.parse(rest.join(' ')); } catch (e) { console.log('That was not valid JSON. Use single quotes around it.'); return; }
    const qs = qsOf(t, v), out = {}; let ms = 0;
    for (const q of qs) { const x = a[q.id];
      if (q.type === 'choice') { if (!(Number.isInteger(x) && x >= 1 && x <= q.opts.length)) { console.log(q.id + ' needs a number 1 to ' + q.opts.length); return; } out[q.id] = shown(t, q)[x - 1]; ms += tick(s, 4, 9) + Math.round(words(q.q + ' ' + q.opts.join(' ')) * 190 * P.pace); }
      else if (q.type === 'ease') { if (!(Number.isInteger(x) && x >= 1 && x <= 5)) { console.log(q.id + ' needs a whole number 1 to 5'); return; } out[q.id] = x; ms += tick(s, 3, 6); }
      else { if (x != null && typeof x !== 'string') { console.log(q.id + ' needs text, or ""'); return; } const tx = String(x || '').trim().slice(0, 600); if (tx) { out[q.id] = tx; ms += tick(s, 4, 8) + Math.round(tx.length * 320 * P.pace); } else ms += tick(s, 1, 2.5); } }
    Object.assign(s.tasks[t.id].a, out); s.clock += ms + tick(s, 1.5, 3);
    const part = t.part; s.i++; s.last = null; s.actions = [];
    if (s.i >= LIST.length) { s.parts.push(part); save(s); console.log('Recorded.'); finalQs(s); return; }
    if (partOf(s.i) !== part) { s.parts.push(part); s.phase = 'break'; save(s); const left = order.length - s.parts.length;
      console.log('Recorded.\nTEST PAGE: "That was part ' + s.parts.length + ' of 3. ' + (left === 1 ? 'There is one more part, a few minutes.' : 'There are ' + left + ' more parts, a few minutes each.') + ' Every part helps."  Time in the test so far: ' + mins(s.clock) + '.\nKeep going:  ' + ME + ' task ' + n + '   |   Finish now:  ' + ME + ' stop ' + n); return; }
    s.phase = 'next'; save(s); console.log('Recorded. Next:  ' + ME + ' task ' + n); return;
  }
  console.log('Unknown command.');
})().catch(e => { console.log('The app did not respond (' + String(e.message || e).split('\n')[0] + '). Run:  ' + ME + ' task ' + n + '  to see the screen again.'); process.exit(0); });

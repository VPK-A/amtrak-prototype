/* Simulated test run: lets an agent with a persona take the phone test task by task in the working prototype.
   The harness plays the moderator: it gives the script wording, sets up each task, shows the screen, and records
   success with the same checks as the real test (tasks.js). The agent never sees right answers or success.
   usage: node sim.cjs <cmd> <n> [...]   cmds: brief, task, act, done, giveup, answer, close
   SIM_OUT=<dir> sets where results are written (default sim/results). Needs out/proto.html (python3 build.py). */
const fs = require('fs'), path = require('path');
const PT = path.resolve(__dirname, '..'), OUT = process.env.SIM_OUT || path.join(__dirname, 'results');
const PERSONAS = require('./personas.cjs');
const T = new Function(fs.readFileSync(path.join(PT, 'tasks.js'), 'utf8') + ';return {TASKS:TASKS,PARTS:PARTS};')();
const [cmd, nArg, ...rest] = process.argv.slice(2);
const n = +nArg; if (!cmd || !(n >= 1 && n <= PERSONAS.length)) { console.log('usage: node sim.cjs <brief|task|act|done|giveup|answer|close> <1-' + PERSONAS.length + '> ...'); process.exit(1); }
const P = (function (p) { return { who: p[0], freq: p[1], tech: p[2], patience: p[3], pass: !!p[4] }; })(PERSONAS[n - 1]);
const dir = path.join(OUT, String(n)); fs.mkdirSync(dir, { recursive: true });
const stF = path.join(dir, 'state.json');
const load = () => fs.existsSync(stF) ? JSON.parse(fs.readFileSync(stF, 'utf8')) : { n: n, i: 0, phase: 'task', actions: [], tasks: {}, last: null };
const save = (s) => fs.writeFileSync(stF, JSON.stringify(s, null, 1));
const ME = 'ut', FULL = process.env.SIM_ME || ('node ' + path.join(__dirname, 'sim.cjs'));

/* Balanced assignment: each version of a design gets the same number of testers (seeded shuffle per design). */
function rng(seed) { let x = seed >>> 0; return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296; }
function slots(key, len, ids) { let h = 7; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; const r = rng(h), a = ids.map((id, i) => [id, i % len]); const lab = a.map(x => x[1]); for (let i = lab.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lab[i], lab[j]] = [lab[j], lab[i]]; } const m = {}; a.forEach((x, i) => m[x[0]] = lab[i]); return m; }
const ALL = PERSONAS.map((_, i) => i + 1), PASS = ALL.filter(i => PERSONAS[i - 1][4]);
function variantOf(t) { if (!t.variants) return null; const key = t.vkey || t.id; return t.variants[slots(key, t.variants.length, t.only === 'pass' ? PASS : ALL)[n]]; }
const order = n % 2 ? ['R', 'F'] : ['F', 'R'];
const LIST = [].concat.apply([], order.map(pid => T.TASKS.filter(t => t.part === pid && (!t.only || (t.only === 'pass' && P.pass)))));
const qsOf = (t, v) => t.qs.filter(q => !q.only || (v && q.only.indexOf(v.id) >= 0));
const askOf = (t, v) => (v && t.vask && t.vask[v.id]) || t.ask;

function printQs(t, v) {
  console.log('\nMODERATOR: Now a few questions about that. Answer from what you saw; the screen is no longer in front of you.');
  qsOf(t, v).forEach(q => {
    if (q.type === 'choice') console.log('  ' + q.id + ' (choice): ' + q.q + '\n' + q.opts.map((o, i) => '      ' + i + ' = ' + o).join('\n'));
    else if (q.type === 'ease') console.log('  ' + q.id + ' (rating 1 to 5): ' + q.q + '   1 = ' + (q.lo || 'Very hard') + ', 5 = ' + (q.hi || 'Very easy'));
    else console.log('  ' + q.id + ' (text, may be ""): ' + q.q);
  });
  const ex = {}; qsOf(t, v).forEach(q => ex[q.id] = q.type === 'choice' ? 'N' : q.type === 'ease' ? 'N' : '...'); ex.note = 'one or two sentences, in your own voice, on what helped or confused you';
  console.log("\nAnswer with:  " + ME + ' answer ' + n + " '" + JSON.stringify(ex).replace(/"N"/g, 'N') + "'   (replace each N with a number)");
  console.log('(choice = the option number, rating = 1 to 5, note is required.)');
}

/* ---------- browser ---------- */
async function withSlot(fn) {
  const L = path.join(OUT, '_locks'); fs.mkdirSync(L, { recursive: true }); let mine = null;
  for (let tries = 0; tries < 600 && !mine; tries++) {
    for (let k = 0; k < 4 && !mine; k++) { const d = path.join(L, 'slot' + k); try { fs.mkdirSync(d); mine = d; } catch (e) { try { if (Date.now() - fs.statSync(d).mtimeMs > 150000) fs.rmdirSync(d); } catch (e2) {} } }
    if (!mine) await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
  }
  try { return await fn(); } finally { if (mine) try { fs.rmdirSync(mine); } catch (e) {} }
}
const HOST = '<!doctype html><meta charset=utf8><style>html,body{margin:0}iframe{display:block;border:0;width:390px;height:844px}</style><iframe id=proto src="proto.html#full"></iframe><script>window.__states=[];window.__ready=false;window.__set=false;addEventListener("message",function(e){var m=e.data;if(!m||m.ut!==1)return;if(m.type==="ready")__ready=true;if(m.type==="set"){__set=true;__states=[]}if(m.type==="state")__states.push(m.state);if(m.type==="error")window.__err=m.msg});function setup(p){document.getElementById("proto").contentWindow.postMessage({ut:1,type:"setup",preset:p},"*")}</script>';
function dumpInFrame() {
  var W = innerWidth, H = innerHeight, sel = 'button,a[href],[role=button],[role=radio],[role=tab],[role=switch],[data-a],select,summary';
  [].forEach.call(document.querySelectorAll('[data-utn]'), function (e) { e.removeAttribute('data-utn'); });
  var vis = function (el, r) { if (!r.width || !r.height || r.bottom < 2 || r.top > H - 2 || r.right < 2 || r.left > W - 2) return false; var cx = Math.min(W - 2, Math.max(2, (r.left + r.right) / 2)), cy = Math.min(H - 2, Math.max(2, (r.top + r.bottom) / 2)), hit = document.elementFromPoint(cx, cy); return !!hit && (el.contains(hit) || hit.contains(el)); };
  var taps = [], items = [];
  [].forEach.call(document.querySelectorAll(sel), function (el) { if (el.disabled || el.getAttribute('aria-disabled') === 'true') return; var r = el.getBoundingClientRect(); if (!vis(el, r)) return; el.setAttribute('data-utn', taps.length + 1); taps.push({ el: el, r: r, used: false }); });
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
    var st = el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-pressed') === 'true' ? ' (selected)' : el.getAttribute('aria-expanded') === 'true' ? ' (open)' : el.getAttribute('aria-expanded') === 'false' ? ' (closed)' : '';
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
      const fr = p.frames().find(f => /proto\.html/.test(f.url())); const mem = {}; let ok = false, lastTop = '', sig = '', log = [];
      const drain = async () => { const ss = await p.evaluate(() => window.__states.splice(0)); for (const s of ss) { if (t.kind === 'do' && !ok) { try { ok = !!t.ok(s, mem, v && v.id); } catch (e) {} } const tp = (s.top && s.top.s) || ''; sig = tp + '|' + (s.info || []).join(',') + '|' + (s.dlg ? 1 : 0); if (tp === 's5trip' && lastTop !== 's5trip') await w(2000); lastTop = tp; } };
      await drain();
      for (const a of actions) {
        const d = await fr.evaluate(dumpInFrame);
        if (a.tap) { log.push('tap: ' + (d.labels[a.tap - 1] || '?')); try { await fr.locator('[data-utn="' + a.tap + '"]').first().click({ timeout: 3000 }); } catch (e) { try { await fr.locator('[data-utn="' + a.tap + '"]').first().click({ timeout: 2000, force: true }); } catch (e2) { log[log.length - 1] += ' (nothing happened)'; } } }
        else if (a.scroll) { log.push('scroll ' + (a.scroll > 0 ? 'down' : 'up')); await fr.evaluate(scrollInFrame, a.scroll); }
        else if (a.select) { log.push('choose "' + a.option + '" in: ' + (d.labels[a.select - 1] || 'dropdown')); try { await fr.locator('[data-utn="' + a.select + '"]').first().selectOption({ label: a.option }, { timeout: 3000 }); } catch (e) { log[log.length - 1] += ' (nothing happened)'; } }
        await w(650); await drain(); await w(150); await drain();
      }
      const d = await fr.evaluate(dumpInFrame); if (shot) await p.screenshot({ path: shot });
      return { ok: ok, sig: sig, text: d.text, more: d.more, log: log, labels: d.labels };
    } finally { await br.close(); }
  });
}

async function show(s) {
  const t = LIST[s.i], v = variantOf(t), k = s.actions.length, shot = path.join(dir, t.id + '-' + k + '.png');
  const r = await replay(t, v, s.actions, shot);
  const fresh = !s.last || s.last.sig !== r.sig || k === 0; s.last = { ok: r.ok, sig: r.sig, log: r.log, n: r.labels.length }; save(s);
  console.log('SCREEN (what is visible on the phone now; [number] marks something you can tap):\n' + r.text);
  console.log('\n' + (r.more.down ? 'There is more below: scroll down to see it. ' : 'This is the bottom of the screen. ') + (r.more.up ? 'You have scrolled down; you can scroll up.' : ''));
  console.log(fresh ? 'SCREENSHOT (look at it now, it is what you would see): ' + shot : 'Screenshot (same screen as before, look only if you need to): ' + shot);
  console.log('\nActions taken on this task: ' + k + ' of your limit of ' + P.patience * 2 + '.');
  console.log('Next:  ut act ' + n + ' tap <number>  |  ut act ' + n + ' scroll down  |  ut act ' + n + ' scroll up  |  ut act ' + n + " select <number> '<option>'  |  ut done " + n + (t.kind === 'do' ? '  |  ut giveup ' + n : ''));
}

(async () => {
  const s = load();
  if (cmd === 'brief') {
    console.log([
      'YOU ARE A PARTICIPANT IN A PHONE USABILITY TEST OF A TRAIN BOOKING APP. This is a simulated session: stay in character the whole time.',
      '', 'WHO YOU ARE: ' + P.who,
      'You take a train between cities ' + ({ often: 'a few times a month or more', sometimes: 'a few times a year', rarely: 'rarely' })[P.freq] + '. Comfort with phone apps: ' + P.tech + '.' + (P.pass ? ' You work for Amtrak and book employee pass travel (Pass Rider).' : ''),
      '', 'HOW THE SESSION WORKS',
      '- This program is the moderator. It reads you one task at a time from the test script, puts the app on the right screen, and shows you the phone.',
      '- You see the phone two ways: a screenshot file (open it with your Read tool: that is what your eyes see) and a text list of what is on screen, where [number] marks things you can tap. Look at the screenshot whenever the program says the screen is new. Form your impressions from the screenshot, as a person would; use the text list to act.',
      '- You act with one command at a time (tap, scroll, select). After each one you get the new screen.',
      '- ' + LIST.length + ' tasks. Three kinds: DO (carry out the task in the app), LOOK (look and scroll, then answer), PICK (compare screenshots of designs and choose).',
      '', 'RULES, SO THE RESULT IS REALISTIC',
      '- Behave as this person would on their own phone, not as a tester trying to pass. Use their knowledge, eyesight, patience and habits. A person in a hurry skims and misses small gray text; a careful reader does not.',
      '- Do not explore systematically. Tap what this person would tap next. If they would be stuck or annoyed after a few tries, run giveup. Your hard limit is ' + P.patience * 2 + ' actions per task; this person typically loses patience after about ' + P.patience + '.',
      '- When you believe the task is done, run done. Nobody tells you whether you got it right, and you must not try to find out.',
      '- Answer questions only from what you actually saw in this session. If you did not see it, choose the "Not sure" or "could not find it" option. Do not guess the answer the designers want.',
      '- Ratings are your honest experience as this person: 3 is neutral, use the whole 1 to 5 range.',
      '- Do not open or search any file other than the screenshot and image files this program names. No source code, no other folders, no web. Do not run anything except this program.',
      '- Do not add commentary between commands; just keep going until the program says the session is over.',
      '', 'MODERATOR: "Help us test a train booking app. You will try a few short tasks in a booking app that is still being designed, and answer a question or two after each. It works like a real app, so tap, scroll and go back as you normally would. The trains and prices are samples, and nothing is booked. We are testing the design, not you."',
      '', 'COMMANDS: wherever the moderator writes  ut  type exactly:  ' + FULL, 'done = you believe you finished (or, on a LOOK task, you have looked enough). giveup = the "I can\'t find it" button.',
      '', 'Start with:  ut task ' + n
    ].join('\n')); return;
  }
  if (s.i >= LIST.length && cmd !== 'close') { console.log('All tasks are done. MODERATOR: Two last questions.\n  conf (rating 1 to 5): "I could book a train trip with this app without help."  1 = Disagree, 5 = Agree\n  change (text): If you could change one thing, what would it be?\n  best (text): What worked best for you?\nAnswer with:  ' + ME + ' close ' + n + " '{\"conf\":3,\"change\":\"...\",\"best\":\"...\"}'"); return; }
  const t = LIST[s.i], v = t && variantOf(t);
  if (cmd === 'task') {
    if (s.phase === 'qs') { printQs(t, v); return; }
    console.log('MODERATOR: Task ' + (s.i + 1) + ' of ' + LIST.length + ' (' + t.kind.toUpperCase() + ').\n"' + askOf(t, v) + '"\n');
    if (t.kind === 'pick') {
      const d2 = path.join(OUT, '_pick'); console.log('Open each image with your Read tool and compare them as this person would on a phone:');
      t.options.forEach(o => console.log('  Option ' + o[0] + ': ' + path.join(fs.existsSync(path.join(d2, o[1])) ? d2 : path.join(PT, 'img'), o[1])));
      s.phase = 'qs'; s.tasks[t.id] = { kind: 'pick', ok: null, a: {} }; save(s); printQs(t, v); return;
    }
    await show(s); return;
  }
  if (cmd === 'act') {
    if (s.phase !== 'task' || t.kind === 'pick') { console.log('No screen is open. Run:  ' + ME + ' task ' + n); return; }
    if (s.actions.length >= P.patience * 2) { console.log('You have reached your limit for this task. Run done or giveup.'); return; }
    const [what, a1, a2] = rest; let a = null;
    if (what === 'tap' && +a1 >= 1) a = { tap: +a1 }; else if (what === 'scroll' && /^(down|up)$/.test(a1 || '')) a = { scroll: a1 === 'down' ? 1 : -1 }; else if (what === 'select' && +a1 >= 1 && a2) a = { select: +a1, option: a2 };
    if (!a) { console.log('Not understood. Use: tap <number> | scroll down | scroll up | select <number> \'<option>\''); return; }
    if ((a.tap || a.select) && s.last && (a.tap || a.select) > s.last.n) { console.log('There is no [' + (a.tap || a.select) + '] on this screen.'); return; }
    s.actions.push(a); save(s); await show(s); return;
  }
  if (cmd === 'done' || cmd === 'giveup') {
    if (s.phase !== 'task' || t.kind === 'pick') { console.log('Run:  ' + ME + ' task ' + n); return; }
    if (!s.last) { console.log('Look at the screen first. Run:  ' + ME + ' task ' + n); return; }
    s.tasks[t.id] = { kind: t.kind, v: v ? v.id : undefined, ok: t.kind === 'do' ? !!s.last.ok : null, gave: cmd === 'giveup', steps: s.actions.length, path: s.last.log, a: {} };
    s.phase = 'qs'; save(s); printQs(t, v); return;
  }
  if (cmd === 'answer') {
    if (s.phase !== 'qs') { console.log('There are no questions open. Run:  ' + ME + ' task ' + n); return; }
    let a; try { a = JSON.parse(rest.join(' ')); } catch (e) { console.log('That was not valid JSON. Use single quotes around it.'); return; }
    const qs = qsOf(t, v), out = {};
    for (const q of qs) { const x = a[q.id]; if (q.type === 'choice') { if (!(Number.isInteger(x) && x >= 0 && x < q.opts.length)) { console.log(q.id + ' needs an option number 0 to ' + (q.opts.length - 1)); return; } } else if (q.type === 'ease') { if (!(Number.isInteger(x) && x >= 1 && x <= 5)) { console.log(q.id + ' needs a whole number 1 to 5'); return; } } else if (x != null && typeof x !== 'string') { console.log(q.id + ' needs text'); return; } out[q.id] = x == null ? '' : x; }
    if (typeof a.note !== 'string' || a.note.trim().length < 8) { console.log('Add a note: one or two sentences in your own voice.'); return; }
    s.tasks[t.id].a = out; s.tasks[t.id].note = a.note.trim().slice(0, 500); s.i++; s.phase = 'task'; s.actions = []; s.last = null; save(s);
    console.log(s.i >= LIST.length ? 'Recorded. That was the last task. Run:  ' + ME + ' task ' + n : 'Recorded. Next:  ' + ME + ' task ' + n); return;
  }
  if (cmd === 'close') {
    if (s.i < LIST.length) { console.log('There are tasks left. Run:  ' + ME + ' task ' + n); return; }
    let a; try { a = JSON.parse(rest.join(' ')); } catch (e) { console.log('That was not valid JSON.'); return; }
    if (!(Number.isInteger(a.conf) && a.conf >= 1 && a.conf <= 5)) { console.log('conf needs 1 to 5'); return; }
    s.overall = { conf: a.conf, change: String(a.change || '').slice(0, 500), best: String(a.best || '').slice(0, 500) }; s.closed = true; s.order = order; s.persona = P; save(s);
    console.log('MODERATOR: Thank you, the session is over. Reply with only: SESSION ' + n + ' COMPLETE'); return;
  }
  console.log('Unknown command.');
})().catch(e => { console.log('The app did not respond (' + String(e.message || e).split('\n')[0] + '). Run:  ' + ME + ' task ' + n + '  to see the screen again.'); process.exit(0); });

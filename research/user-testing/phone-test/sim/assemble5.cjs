/* Turns the sessions written by round5.cjs into records in the test page's own format (R in app.js, v 3),
   one per tester, ready for the hub's `responses` collection as imp_<rid>.
   usage: SIM_OUT=<dir> node assemble5.cjs <first start, ISO time> <last start, ISO time> > records.json
   Start times are spread between the two times, in tester order shuffled; each record ends when its own clock says. */
const fs = require('fs'), path = require('path');
const OUT = process.env.SIM_OUT || path.join(__dirname, 'results5'), PERSONAS = require('./personas5.cjs');
const [fromArg, toArg] = process.argv.slice(2); const from = Date.parse(fromArg), to = Date.parse(toArg);
if (!(from > 0 && to > from)) { console.error('usage: node assemble5.cjs <first start ISO> <last start ISO>'); process.exit(1); }
function rng(seed) { let x = seed >>> 0; return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296; }
const r = rng(20261229), taken = new Set((process.env.TAKEN || '').split(',').filter(Boolean));
const rid = () => { for (;;) { let s = ''; for (let i = 0; i < 6; i++) s += '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(r() * 36)]; if (!taken.has(s) && /[a-z]/.test(s)) { taken.add(s); return s; } } };
const ns = PERSONAS.map((_, i) => i + 1).filter(n => fs.existsSync(path.join(OUT, String(n), 'state.json')));
const sess = ns.map(n => ({ n, s: JSON.parse(fs.readFileSync(path.join(OUT, String(n), 'state.json'), 'utf8')) })).filter(x => x.s.closed);
/* start times: random points in the window, sorted, handed out to the testers in a shuffled order */
const starts = sess.map(() => from + Math.floor(r() * (to - from))).sort((a, b) => a - b), who = sess.map((_, i) => i); for (let i = who.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [who[i], who[j]] = [who[j], who[i]]; }
const recs = sess.map(({ n, s }, k) => {
  const P = PERSONAS[n - 1], t0 = starts[who.indexOf(k)], t1 = t0 + Math.round(s.clock), tasks = {};
  for (const id of Object.keys(s.tasks)) { const t = s.tasks[id], o = { ok: t.ok, gave: !!t.gave, ms: Math.round(t.ms || 0), peeks: t.peeks || 0, a: t.a || {} }; if (t.v) o.v = t.v; if (t.msOk != null && t.ok) o.msOk = Math.round(t.msOk); tasks[id] = o; }
  const R = { v: 3, rid: rid(), role: s.role, freq: s.freq, pass: false, order: s.order, dev: 'phone', t0, t1, parts: s.parts || [], tasks, overall: s.overall || {}, name: P.name, city: P.city, submitted: t1 + 2000 + Math.floor(r() * 7000) };
  if (s.ended) R.ended = true;
  return { n, id: 'imp_' + R.rid, R };
});
process.stdout.write(JSON.stringify(recs, null, 1));

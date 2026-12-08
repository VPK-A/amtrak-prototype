/* Dev mode (prototype tooling, not part of the app).
   A switch in Prototype controls opens a "Sprint 4 stories" panel beside the device: every Sprint 4 user story with
   its coverage, the rationale for each design decision, and the screens that show it. "Show in prototype" replays the
   steps the coverage review used (devrecipes.js), so the live prototype lands on that state and can be explored from
   there. Data: devstories.js. Persisted in localStorage (s4-devmode); a link ending in #dev turns it on. */
(() => {
  const FIG = 'https://www.figma.com/design/fRSeCmBeUrJ4SGhVGzCP9V/NEW_NextGen-Mobile-App-Designs---SPRINT-4--Copy-?node-id=';
  const JIRA = 'https://amtrak.atlassian.net/browse/NMA-';
  const LBL = { covered: 'Covered', partly: 'Partly', gap: 'Gap', na: 'Not a design item', decision: 'Design decision' };
  const OLBL = { covered: 'Covered', decision: 'Covered with design decisions', gap: 'Has a gap' };
  const panel = $('#devPanel'), sw = $('#tbDevMode'), fab = $('#devFab'), list = $('#devList'), now = $('#devNow'), live = $('#devLive');
  if (!panel || !sw || typeof DEV_STORIES === 'undefined') return;
  const byKey = Object.fromEntries(DEV_STORIES.map(s => [s.k, s]));
  const S = { on: false, open: true, filter: 'all', q: '', cur: null, busy: false };
  const chip = (st, label) => `<span class="dv-chip dv-chip--${st}">${esc(label || LBL[st])}</span>`;
  const count = f => DEV_STORIES.filter(s => f === 'all' || s.o === f).length;

  function layout() {
    document.body.classList.toggle('dev-on', S.on);
    document.body.classList.toggle('dev-open', S.on && S.open);
    panel.hidden = !(S.on && S.open); fab.hidden = !S.on;
    fab.setAttribute('aria-expanded', String(S.on && S.open));
    sw.checked = S.on;
    if (typeof scaleDevice === 'function') scaleDevice();
  }
  function setOn(on) { S.on = on; if (on) S.open = true; store.set('s4-devmode', on ? '1' : '0'); if (on && !list.dataset.ready) build(); layout(); }
  function setOpen(open, focus) { S.open = open; layout(); if (focus) (open ? $('#devTitle') : fab).focus(); }

  // ----- Story list -----
  function build() {
    list.dataset.ready = '1';
    $('#devFilters').innerHTML = [['all', 'All'], ['covered', 'Covered'], ['decision', 'Design decisions'], ['gap', 'Gap']]
      .map(([k, l]) => `<button type="button" class="dv-filter" data-f="${k}" aria-pressed="${k === S.filter}">${l} <span class="dv-filter__n">${count(k)}</span></button>`).join('');
    let h = '', g = '';
    for (const s of DEV_STORIES) {
      if (s.g !== g) { if (g) h += '</section>'; g = s.g; h += `<section class="dv-group"><h3 class="dv-group__h">${esc(g)}</h3>`; }
      h += `<details class="dv-story" id="dv-${s.k}" data-k="${s.k}"><summary><span class="dv-story__key">NMA-${s.k}</span><span class="dv-story__t">${esc(s.t)}</span>${chip(s.o, OLBL[s.o])}</summary><div class="dv-story__body"></div></details>`;
    }
    list.innerHTML = h + '</section>';
  }
  function storyBody(s) {
    const shown = s.a.map((_, ai) => s.s.map((sc, si) => sc.n.some(n => n[0] === ai) ? si : -1).filter(i => i >= 0));
    const screens = s.s.map((sc, i) => `<li class="dv-screen" data-i="${i}">
      <p class="dv-screen__h"><span class="dv-screen__n">Screen ${i + 1}</span>${sc.code ? `<span class="dv-code">${esc(sc.code)}</span>` : ''}</p>
      <p class="dv-screen__c">${esc(sc.c)}</p>
      ${sc.ctl ? `<p class="dv-ctl"><span class="dv-ctl__l">Prototype controls:</span> ${esc(sc.ctl)}</p>` : ''}
      <p class="dv-acts">${sc.r ? `<button type="button" class="ads-btn ads-btn--primary ads-btn--sm" data-show="${s.k}:${i}">Show in prototype</button>` : ''}${sc.fig ? `<a class="dv-link" href="${FIG + sc.fig.replace(':', '-')}" target="_blank" rel="noopener">Open in Figma</a>` : ''}</p>
      ${sc.n.length ? `<ul class="dv-notes">${sc.n.map(([ai, how]) => `<li><span class="dv-dot dv-dot--${s.a[ai].s}" aria-hidden="true"></span><span><strong>${esc(s.a[ai].l)}</strong> <span class="ads-sr-only">(${LBL[s.a[ai].s]})</span> ${esc(how)}</span></li>`).join('')}</ul>` : ''}
    </li>`).join('');
    const acs = s.a.map((a, ai) => `<li class="dv-ac">
      <p class="dv-ac__h"><strong>${esc(a.l)}</strong>${chip(a.s)}</p>
      ${a.r ? `<p><span class="dv-lead">The story asks for:</span> ${esc(a.r)}</p>` : ''}
      <p><span class="dv-lead">In the design:</span> ${esc(a.n)}</p>
      ${a.d ? `<p class="dv-decision"><span class="dv-lead">Design decision and rationale:</span> ${esc(a.d)}</p>` : ''}
      ${shown[ai].length ? `<p class="dv-shown">Shown in: ${shown[ai].map(i => `<button type="button" class="dv-jump" data-show="${s.k}:${i}">Screen ${i + 1}</button>`).join(' ')}</p>` : a.x ? `<p class="dv-shown">No screen: ${esc(a.x)}</p>` : ''}
    </li>`).join('');
    return `<p class="dv-verdict">${esc(s.v)}</p>
      <h4 class="dv-h">Explore in the prototype</h4><ol class="dv-screens">${screens}</ol>
      <h4 class="dv-h">Acceptance criteria and coverage</h4><ul class="dv-acs">${acs}</ul>
      <p class="dv-acts"><a class="dv-link" href="${JIRA + s.k}" target="_blank" rel="noopener">Open NMA-${s.k} in Jira</a></p>`;
  }
  function applyFilter() {
    const q = S.q.trim().toLowerCase(); let n = 0;
    for (const d of list.querySelectorAll('.dv-story')) {
      const s = byKey[d.dataset.k];
      const hit = (S.filter === 'all' || s.o === S.filter) && (!q || ('nma-' + s.k + ' ' + s.t + ' ' + s.a.map(a => a.l).join(' ') + ' ' + s.s.map(x => (x.code || '') + ' ' + x.c).join(' ')).toLowerCase().includes(q));
      d.hidden = !hit; if (hit) n++;
    }
    for (const g of list.querySelectorAll('.dv-group')) g.hidden = !g.querySelector('.dv-story:not([hidden])');
    $('#devEmpty').hidden = n > 0;
    for (const b of $('#devFilters').children) b.setAttribute('aria-pressed', String(b.dataset.f === S.filter));
    $('#devCount').textContent = n === DEV_STORIES.length ? `${n} stories` : `${n} of ${DEV_STORIES.length} stories`;
  }

  // ----- Show in prototype -----
  function recipe(ref) { const i = ref.indexOf(':'), m = ref.slice(0, i), n = ref.slice(i + 1); return DEVR[m] && DEVR[m][n]; }
  function renderNow(msg, err) {
    const c = S.cur;
    if (!c) { now.hidden = true; return; }
    const s = byKey[c.k], sc = s.s[c.i];
    now.hidden = false;
    now.innerHTML = `<p class="dv-now__t"><strong>NMA-${s.k}</strong> · Screen ${c.i + 1} of ${s.s.length}${sc.code ? ` · ${esc(sc.code)}` : ''}</p>
      <p class="dv-now__c${err ? ' is-err' : ''}">${esc(msg || sc.c)}</p>
      <p class="dv-now__acts"><button type="button" class="ads-btn ads-btn--secondary ads-btn--sm" data-step="-1"${c.i === 0 || S.busy ? ' disabled' : ''}>Previous</button><button type="button" class="ads-btn ads-btn--secondary ads-btn--sm" data-step="1"${c.i === s.s.length - 1 || S.busy ? ' disabled' : ''}>Next</button><button type="button" class="ads-btn ads-btn--secondary ads-btn--sm" data-again${S.busy ? ' disabled' : ''}>Replay</button></p>`;
  }
  async function show(k, i) {
    if (S.busy) return;
    const s = byKey[k], sc = s && s.s[i], fn = sc && sc.r && recipe(sc.r);
    if (!fn) return;
    S.busy = true; S.cur = { k, i }; document.body.classList.add('dev-busy');
    const d = $('#dv-' + k);
    if (d && !d.open) { d.open = true; fill(d); }
    for (const el of list.querySelectorAll('.dv-screen.is-cur')) el.classList.remove('is-cur');
    const li = d && d.querySelector(`.dv-screen[data-i="${i}"]`); if (li) li.classList.add('is-cur');
    renderNow('Setting up this state…'); live.textContent = '';
    const keep = { theme: TB.theme, text: TB.text, full: TB.full };
    let err = '';
    try { await fn(); } catch (e) { err = 'Could not finish setting up this state. The prototype may be part way there; try Replay, or Reset demo.'; console.warn('Dev mode recipe ' + sc.r, e); }
    // The recorded steps run on iPhone portrait in the light theme; give the viewer their own view settings back
    if (TB.theme !== keep.theme || TB.text !== keep.text || !!TB.full !== !!keep.full) { Object.assign(TB, keep); render(); }
    S.busy = false; document.body.classList.remove('dev-busy');
    renderNow(err, !!err);
    live.textContent = err || `Prototype is showing NMA-${k}, screen ${i + 1}: ${sc.c}`;
    if (li && window.matchMedia('(min-width: 1101px)').matches && !TB.full) li.scrollIntoView({ block: 'nearest' });
    else if (!err && S.open) setOpen(false); // overlay layout: step aside so the device is visible
  }
  function fill(d) { const b = d.querySelector('.dv-story__body'); if (!b.dataset.ready) { b.dataset.ready = '1'; b.innerHTML = storyBody(byKey[d.dataset.k]); } }

  // ----- Wiring -----
  sw.addEventListener('change', () => setOn(sw.checked));
  fab.addEventListener('click', () => setOpen(!S.open, true));
  $('#devClose').addEventListener('click', () => setOpen(false, true));
  list.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('.dv-story') && e.target.open) fill(e.target); }, true);
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.show) { const [k, i] = b.dataset.show.split(':'); show(k, +i); }
    else if (b.dataset.f) { S.filter = b.dataset.f; applyFilter(); }
    else if (b.dataset.step && S.cur) show(S.cur.k, S.cur.i + +b.dataset.step);
    else if ('again' in b.dataset && S.cur) show(S.cur.k, S.cur.i);
  });
  $('#devSearch').addEventListener('input', e => { S.q = e.target.value; applyFilter(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || !S.on || !S.open || !panel.contains(document.activeElement)) return;
    if (window.matchMedia('(min-width: 1101px)').matches && !TB.full) return;
    e.preventDefault(); setOpen(false, true);
  });
  window.addEventListener('hashchange', () => { if (location.hash === '#dev' && !S.on) { setOn(true); applyFilter(); } });
  window.DEVMODE = { show, setOn, state: S };
  if (location.hash === '#dev' || store.get('s4-devmode') === '1') { setOn(true); applyFilter(); } else layout();
  sw.addEventListener('change', () => { if (S.on) applyFilter(); });
})();

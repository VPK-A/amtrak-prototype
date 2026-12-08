/* Dev mode (prototype tooling, not part of the app).
   A switch in Prototype controls replaces that panel with the dev panel beside the device. The dev panel has two views:
   Stories and Controls (the prototype controls themselves, moved in while dev mode is on).
   Stories is a list of every Sprint 4 user story; picking one opens a reader: the story's screens as numbered steps, the
   acceptance criteria the current screen shows, and every criterion with its coverage and rationale. Selecting a screen
   replays the steps the coverage review used (devrecipes.js), so the live prototype lands on that state and can be
   explored from there while the story stays readable beside it. Data: devstories.js. Persisted in localStorage
   (s4-devmode); a link ending in #dev turns it on. */
(() => {
  const FIG = 'https://www.figma.com/design/fRSeCmBeUrJ4SGhVGzCP9V/NEW_NextGen-Mobile-App-Designs---SPRINT-4--Copy-?node-id=';
  const JIRA = 'https://amtrak.atlassian.net/browse/NMA-';
  const LBL = { covered: 'Covered', partly: 'Partly', gap: 'Gap', na: 'Not a design item', decision: 'Design decision' };
  const OLBL = { covered: 'Covered', decision: 'Design decisions', gap: 'Has a gap' };
  const panel = $('#devPanel'), sw = $('#tbDevMode'), fab = $('#devFab'), list = $('#devList'), live = $('#devLive');
  const browse = $('#devBrowse'), reader = $('#devReader'), mini = $('#devMini'), ctl = $('#protoCtl'), ctlHome = ctl && ctl.parentNode;
  if (!panel || !sw || !ctl || typeof DEV_STORIES === 'undefined') return;
  const byKey = Object.fromEntries(DEV_STORIES.map(s => [s.k, s]));
  // cur: the story being read and its current screen; shown: whether that screen has been set up in the prototype
  const S = { on: false, open: true, tab: 'stories', filter: 'all', q: '', cur: null, shown: false, busy: false, msg: '', err: false, miniOff: false };
  const chip = (st, label) => `<span class="dv-chip dv-chip--${st}">${esc(label || LBL[st])}</span>`;
  const dot = st => `<span class="dv-dot dv-dot--${st}" aria-hidden="true"></span>`;
  const count = f => DEV_STORIES.filter(s => f === 'all' || s.o === f).length;
  const docked = () => window.matchMedia('(min-width: 900px)').matches && !TB.full;

  function layout() {
    document.body.classList.toggle('dev-on', S.on);
    document.body.classList.toggle('dev-open', S.on && S.open);
    panel.hidden = !(S.on && S.open); fab.hidden = !S.on;
    fab.setAttribute('aria-expanded', String(S.on && S.open));
    sw.checked = S.on;
    for (const b of $('#devTabs').children) b.setAttribute('aria-pressed', String(b.dataset.tab === S.tab));
    $('#devStories').hidden = S.tab !== 'stories'; $('#devCtl').hidden = S.tab !== 'ctl';
    browse.hidden = !!S.cur; reader.hidden = !S.cur;
    if (S.on) ctl.hidden = false; // full screen view closes the right-hand controls; here they live in the panel
    renderMini();
    if (typeof scaleDevice === 'function') scaleDevice();
  }
  // Dev mode takes over the prototype controls: the same element, with its listeners, moves into the Controls view
  function setOn(on) {
    S.on = on; if (on) S.open = true; store.set('s4-devmode', on ? '1' : '0');
    if (on) { setChrome(false, false); $('#devCtl').appendChild(ctl); ctl.hidden = false; if (!list.dataset.ready) build(); }
    else { ctlHome.appendChild(ctl); setChrome(true, false); S.tab = 'stories'; }
    layout();
  }
  function setOpen(open, focus) { S.open = open; layout(); if (focus) (open ? $('#devTitle') : fab).focus(); }
  function setTab(t) { S.tab = t; layout(); }

  // ----- Story list -----
  function build() {
    list.dataset.ready = '1';
    $('#devFilters').innerHTML = [['all', 'All'], ['covered', 'Covered'], ['decision', 'Design decisions'], ['gap', 'Gap']]
      .map(([k, l]) => `<button type="button" class="dv-filter" data-f="${k}" aria-pressed="${k === S.filter}">${k === 'all' ? '' : dot(k)}${l} <span class="dv-filter__n">${count(k)}</span></button>`).join('');
    let h = '', g = '';
    for (const s of DEV_STORIES) {
      if (s.g !== g) { if (g) h += '</ul></section>'; g = s.g; h += `<section class="dv-group"><h3 class="dv-group__h">${esc(g)}</h3><ul class="dv-rows">`; }
      h += `<li class="dv-story" data-k="${s.k}"><button type="button" class="dv-row" id="dv-${s.k}" data-open="${s.k}">${dot(s.o)}<span class="dv-row__key">NMA-${s.k}</span><span class="dv-row__t">${esc(s.t)}</span><span class="ads-sr-only">, ${OLBL[s.o]}, ${s.s.length} screen${s.s.length === 1 ? '' : 's'}</span><span class="dv-row__n" aria-hidden="true">${s.s.length}</span></button></li>`;
    }
    list.innerHTML = h + '</ul></section>';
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

  // ----- Reader: one story, one screen at a time -----
  function renderReader() {
    const c = S.cur; if (!c) { reader.innerHTML = ''; return; }
    const s = byKey[c.k], sc = s.s[c.i] || { c: '', n: [] }, n = s.s.length, dis = S.busy ? ' disabled' : '';
    const steps = s.s.map((x, i) => `<button type="button" class="dv-step" data-show="${s.k}:${i}" aria-current="${i === c.i ? 'step' : 'false'}" aria-label="Screen ${i + 1} of ${n}${x.code ? ', ' + esc(x.code) : ''}"${dis}>${i + 1}</button>`).join('');
    const notes = sc.n.length ? `<ul class="dv-notes">${sc.n.map(([ai, how]) => `<li>${dot(s.a[ai].s)}<span><strong>${esc(s.a[ai].l)}</strong><span class="ads-sr-only"> (${LBL[s.a[ai].s]})</span><span class="dv-notes__how">${esc(how)}</span></span></li>`).join('')}</ul>` : '<p class="dv-empty">No criteria are tied to this screen.</p>';
    const shown = s.a.map((_, ai) => s.s.map((x, si) => x.n.some(m => m[0] === ai) ? si : -1).filter(i => i >= 0));
    const acs = s.a.map((a, ai) => `<li><details class="dv-ac"><summary>${dot(a.s)}<span class="dv-ac__l">${esc(a.l)}</span><span class="dv-ac__s">${LBL[a.s]}</span></summary><div class="dv-ac__b">
      ${a.r ? `<p><span class="dv-lead">The story asks for:</span> ${esc(a.r)}</p>` : ''}
      <p><span class="dv-lead">In the design:</span> ${esc(a.n)}</p>
      ${a.d ? `<p class="dv-decision"><span class="dv-lead">Design decision and rationale:</span> ${esc(a.d)}</p>` : ''}
      ${shown[ai].length ? `<p class="dv-shown">Shown in ${shown[ai].map(i => `<button type="button" class="dv-jump" data-show="${s.k}:${i}">Screen ${i + 1}</button>`).join(' ')}</p>` : a.x ? `<p class="dv-shown">No screen: ${esc(a.x)}</p>` : ''}
    </div></details></li>`).join('');
    const status = S.busy ? 'Setting up this state…' : S.err ? S.msg : '';
    reader.innerHTML = `<div class="dv-rhead">
        <button type="button" class="dv-back" data-back>All stories</button>
        <h3 class="dv-rtitle" id="devRTitle" tabindex="-1"><span class="dv-row__key">NMA-${s.k}</span> ${esc(s.t)}</h3>
        <p class="dv-rmeta">${chip(s.o, OLBL[s.o])}<a class="dv-link" href="${JIRA + s.k}" target="_blank" rel="noopener">Open in Jira</a></p>
      </div>
      ${!n ? '<p class="dv-empty">No screen shows this story. Its criteria are listed below.</p>' : `<div class="dv-stepper">
        <div class="dv-steps" role="group" aria-label="Screens in this story">${steps}</div>
        <p class="dv-stepper__t"><strong>Screen ${c.i + 1} of ${n}</strong>${sc.code ? `<span class="dv-code">${esc(sc.code)}</span>` : ''}</p>
        <p class="dv-stepper__c">${esc(sc.c)}</p>
        ${status ? `<p class="dv-stepper__s${S.err ? ' is-err' : ''}">${esc(status)}</p>` : ''}
        <p class="dv-acts"><button type="button" class="ads-btn ads-btn--secondary ads-btn--sm" data-step="-1"${c.i === 0 || S.busy ? ' disabled' : ''}>Previous</button><button type="button" class="ads-btn ads-btn--secondary ads-btn--sm" data-step="1"${c.i === n - 1 || S.busy ? ' disabled' : ''}>Next</button><button type="button" class="ads-btn ${S.shown ? 'ads-btn--secondary' : 'ads-btn--primary'} ads-btn--sm" data-again${dis}>${S.shown ? 'Replay' : 'Show in prototype'}</button>${sc.fig ? `<a class="dv-link" href="${FIG + sc.fig.replace(':', '-')}" target="_blank" rel="noopener">Figma</a>` : ''}</p>
        ${sc.ctl ? `<p class="dv-ctl"><span class="dv-ctl__l">Controls used:</span> ${esc(sc.ctl)}</p>` : ''}
      </div>
      <h4 class="dv-h">On this screen <span class="dv-h__n">${sc.n.length}</span></h4>${notes}`}
      <details class="dv-all"${n ? '' : ' open'}><summary class="dv-h">All criteria <span class="dv-h__n">${s.a.length}</span></summary><p class="dv-verdict">${esc(s.v)}</p><ul class="dv-acs">${acs}</ul></details>`;
  }
  // The story stays in reach when the panel is out of the way (narrow windows and full screen view)
  function renderMini() {
    const c = S.cur;
    if (!S.on || S.open || !c || S.miniOff) { mini.hidden = true; mini.innerHTML = ''; return; }
    const s = byKey[c.k], sc = s.s[c.i], n = s.s.length;
    if (!sc) { mini.hidden = true; mini.innerHTML = ''; return; }
    mini.hidden = false;
    mini.innerHTML = `<p class="dev-mini__t"><strong>NMA-${s.k}</strong> · Screen ${c.i + 1} of ${n}</p><p class="dev-mini__c">${esc(sc.c)}</p>
      <p class="dev-mini__acts"><button type="button" class="ads-btn ads-btn--secondary ads-btn--sm" data-step="-1"${c.i === 0 || S.busy ? ' disabled' : ''}>Previous</button><button type="button" class="ads-btn ads-btn--secondary ads-btn--sm" data-step="1"${c.i === n - 1 || S.busy ? ' disabled' : ''}>Next</button><button type="button" class="ads-btn ads-btn--primary ads-btn--sm" data-read>Read story</button><button type="button" class="dev-mini__x" data-minioff aria-label="Hide this bar">Hide</button></p>`;
  }
  function openStory(k, focus) {
    if (!byKey[k]) return;
    S.cur = { k, i: 0 }; S.shown = false; S.msg = ''; S.err = false; S.tab = 'stories';
    renderReader(); layout(); $('#devStories').scrollTop = 0;
    if (focus) $('#devRTitle').focus();
  }
  function closeStory() {
    const k = S.cur && S.cur.k; S.cur = null; S.shown = false; renderReader(); layout();
    const row = k && $('#dv-' + k); if (row) { row.focus(); row.scrollIntoView({ block: 'nearest' }); }
  }

  // ----- Show in prototype -----
  function recipe(ref) { const i = ref.indexOf(':'), m = ref.slice(0, i), n = ref.slice(i + 1); return DEVR[m] && DEVR[m][n]; }
  async function show(k, i) {
    if (S.busy) return;
    const s = byKey[k], sc = s && s.s[i], fn = sc && sc.r && recipe(sc.r);
    if (!fn) return;
    const active = document.activeElement, sel = active && panel.contains(active) ? (active.dataset.step ? `[data-step="${active.dataset.step}"]` : 'again' in active.dataset ? '[data-again]' : active.dataset.show && active.classList.contains('dv-step') ? '.dv-step[aria-current="step"]' : '') : '';
    S.busy = true; S.cur = { k, i }; S.shown = true; S.miniOff = false; S.msg = ''; S.err = false; S.tab = 'stories'; document.body.classList.add('dev-busy');
    renderReader(); layout(); live.textContent = '';
    const keep = { theme: TB.theme, text: TB.text, full: TB.full };
    try { await fn(); } catch (e) { S.err = true; S.msg = 'Could not finish setting up this state. The prototype may be part way there; try Replay, or Reset demo in Controls.'; console.warn('Dev mode recipe ' + sc.r, e); }
    // The recorded steps run on iPhone portrait in the light theme; give the viewer their own view settings back
    if (TB.theme !== keep.theme || TB.text !== keep.text || !!TB.full !== !!keep.full) { Object.assign(TB, keep); render(); }
    S.busy = false; document.body.classList.remove('dev-busy');
    renderReader(); renderMini();
    live.textContent = S.err ? S.msg : `Prototype is showing NMA-${k}, screen ${i + 1} of ${s.s.length}: ${sc.c}`;
    if (docked()) { const f = sel && reader.querySelector(sel + ':not([disabled])'); if (f) f.focus(); else if (sel) $('#devRTitle').focus(); }
    else if (!S.err && S.open) setOpen(false); // overlay layout: step aside so the device is visible; the mini bar keeps the story in reach
  }

  // ----- Wiring -----
  sw.addEventListener('change', () => { setOn(sw.checked); if (S.on) applyFilter(); sw.focus(); });
  fab.addEventListener('click', () => setOpen(!S.open, true));
  $('#devClose').addEventListener('click', () => setOpen(false, true));
  $('#devTabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) setTab(b.dataset.tab); });
  const onClick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.show) { const [k, i] = b.dataset.show.split(':'); show(k, +i); }
    else if (b.dataset.open) openStory(b.dataset.open, true);
    else if ('back' in b.dataset) closeStory();
    else if (b.dataset.f) { S.filter = b.dataset.f; applyFilter(); }
    else if (b.dataset.step && S.cur) show(S.cur.k, S.cur.i + +b.dataset.step);
    else if ('again' in b.dataset && S.cur) show(S.cur.k, S.cur.i);
    else if ('minioff' in b.dataset) { S.miniOff = true; layout(); fab.focus(); }
    else if ('read' in b.dataset) { S.tab = 'stories'; setOpen(true, true); }
  };
  panel.addEventListener('click', onClick); mini.addEventListener('click', onClick);
  $('#devSearch').addEventListener('input', e => { S.q = e.target.value; applyFilter(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || !S.on || !S.open || !panel.contains(document.activeElement)) return;
    if (docked()) return;
    e.preventDefault(); setOpen(false, true);
  });
  window.addEventListener('hashchange', () => { if (location.hash === '#dev' && !S.on) { setOn(true); applyFilter(); } });
  window.DEVMODE = { show, setOn, openStory, state: S };
  if (location.hash === '#dev' || store.get('s4-devmode') === '1') { setOn(true); applyFilter(); } else layout();
})();

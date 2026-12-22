/* Sprint 4 prototype: motion. One system, two ways of moving through the app.

   NAVIGATION (going deeper): a second-level screen, or anything opened by a chevron, is pushed. The new
   screen slides in from the right over the one it came from, which drifts left 28% and dims; Back reverses
   it. MT.nav (380 ms) on EASE.glide. A deeper level inside a sheet moves the same way, inside the sheet.

   PRESENTATION (a task on top): modals, sheets, drawers and dialogs rise from the bottom over a scrim while
   the screen behind settles back (scale 0.96); closing sends them back down. MT.present (420 ms) in on
   EASE.glide, the same curve as navigation, so both kinds feel like one hand; MT.dismiss (300 ms) out on
   EASE.leave, which starts gently and speeds up as the surface leaves. Every transition starts on the first
   painted frame of the new screen (onPaint), so none of the movement is skipped. A dialog is a
   small modal: it rises 24px and fades. Tabs change in place: the new view rises 16px and fades in
   (MT.tab, 280 ms) while the indicator slides to the new tab.

   Supporting tokens (MT, EASE in core.js): tap 100 · control 200 · fade 120 · stagger 35 ms.
   Principles: the user's action leads; one surface gets the primary movement; state changes are immediate
   and motion never delays travel information. Under reduced motion (system setting or the toolbar), travel
   and scale are replaced by short fades or direct changes, with the same focus order.
   Animations run with the Web Animations API and are re-applied at the right point if the screen
   re-renders mid-transition, so a render never restarts or cuts a transition short. */

const MOTION = { reduced: false, prev: {}, live: [], origin: null, closing: null, alerts: new Set() };
try { MOTION.reduced = localStorage.getItem('s4-motion') === 'reduced'; } catch (e) {}
const motionOff = () => MOTION.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
const devEl = () => document.getElementById('device');
// Position of an element inside the (scaled) device frame, in device pixels
function rectIn(el) {
  const dev = devEl(), d = dev.getBoundingClientRect(), s = d.width / dev.offsetWidth || 1, r = el.getBoundingClientRect();
  return { x: (r.left - d.left) / s, y: (r.top - d.top) / s, w: r.width / s, h: r.height / s };
}
// The clock starts on the first frame the new screen is painted, so no part of the movement is skipped
// while the screen is being built. Until then the animation is held at its first keyframe.
const onPaint = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
// A "live" animation survives re-renders: after every render it's applied again at its current time
function play(key, sel, frames, opts, stagger = 0) {
  MOTION.live.filter(x => x.key === key).forEach(x => (x.anims || []).forEach(a => a.cancel()));
  MOTION.live = MOTION.live.filter(x => x.key !== key);
  const spec = { key, sel, frames, opts, stagger, start: null, anims: [] };
  MOTION.live.push(spec); applySpec(spec);
  onPaint(() => { spec.start = performance.now(); if (MOTION.live.includes(spec)) applySpec(spec); });
}
function applySpec(spec) {
  const els = $$(spec.sel, devEl()), held = spec.start == null, t = held ? 0 : performance.now() - spec.start;
  const total = (spec.opts.duration || 0) + (spec.opts.delay || 0) + spec.stagger * Math.max(0, els.length - 1);
  (spec.anims || []).forEach(a => a.cancel()); spec.anims = [];
  if (t >= total) return false;
  els.forEach((el, i) => { const a = el.animate(spec.frames, Object.assign({ fill: 'both' }, spec.opts, { delay: (spec.opts.delay || 0) + i * spec.stagger })); a.currentTime = t; if (held) a.pause(); spec.anims.push(a); });
  return true;
}
// Something that has just left the screen fades or slides out as a copy, so state changes stay immediate
function ghostOut(node, frames, duration, easing = EASE.exit) {
  if (!node) return;
  const g = node.cloneNode(true); g.setAttribute('inert', ''); g.setAttribute('aria-hidden', 'true'); g.style.pointerEvents = 'none'; g.classList.add('mo-ghost');
  g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
  devEl().appendChild(g);
  const target = g.matches('.dialog-layer, .cover-layer, .toast-wrap, .info-layer') ? (g.querySelector('.pdialog, .pcover, .ads-toast, .info-sheet') || g) : g;
  const a = target.animate(frames, { duration, easing, fill: 'forwards' });
  if (target !== g) g.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing, fill: 'forwards' });
  a.onfinish = () => g.remove(); setTimeout(() => g.remove(), duration + 60);
}

// ---------- Selection indicators: segmented controls and tab bars move one surface between options ----------
const IND_GROUPS = [['.ads-segmented', ':scope > button[aria-pressed="true"]'], ['.ads-tabbar__tabs', ':scope > [aria-current="page"]'], ['.ads-tabbar-ipad__tabs', ':scope > [aria-current="page"]']];
function indKey(g, i) { return `${g.className.split(' ')[0]}|${g.getAttribute('aria-label') || g.getAttribute('aria-labelledby') || ''}|${i}`; }
function captureIndicators(dev) {
  const out = {};
  for (const [gs, ss] of IND_GROUPS) $$(gs, dev).forEach((g, i) => { const s = g.querySelector(ss); if (s && s.offsetWidth) out[indKey(g, i)] = { x: s.offsetLeft, w: s.offsetWidth }; });
  return out;
}
function placeIndicators(dev, before, animate) {
  if (!animate) return;
  for (const [gs, ss] of IND_GROUPS) $$(gs, dev).forEach((g, i) => {
    const s = g.querySelector(ss), p = before[indKey(g, i)]; if (!s || !s.offsetWidth || !p) return;
    if (p.x === s.offsetLeft && p.w === s.offsetWidth) return;
    // Only while it moves: a copy of the selected surface slides from the old option to the new one.
    // At rest the selected option keeps its own styling.
    const c = getComputedStyle(s), cs = { backgroundColor: c.backgroundColor, boxShadow: c.boxShadow, borderRadius: c.borderRadius };
    g.classList.add('has-ind');
    const x = s.offsetLeft, w = s.offsetWidth;
    const ind = document.createElement('span'); ind.className = 'mo-ind'; ind.setAttribute('aria-hidden', 'true');
    Object.assign(ind.style, { left: x + 'px', top: s.offsetTop + 'px', width: w + 'px', height: s.offsetHeight + 'px', background: cs.backgroundColor, boxShadow: cs.boxShadow, borderRadius: cs.borderRadius });
    g.insertBefore(ind, g.firstChild);
    const a = ind.animate([{ left: p.x + 'px', width: p.w + 'px' }, { left: x + 'px', width: w + 'px' }], { duration: MT.control, easing: EASE.standard });
    a.onfinish = a.oncancel = () => { ind.remove(); g.classList.remove('has-ind'); };
  });
}

// ---------- Expandable cards (FLIP): height and position animate from where each card was ----------
const CARD_SEL = '.gs-stack > .gs';
function captureCards(dev) { const out = {}; $$(CARD_SEL, dev).forEach(e => { if (e.id || e.getAttribute('aria-label')) out[e.id || e.getAttribute('aria-label')] = rectIn(e); }); return out; }
function flipCards(dev, before) {
  if (!before) return;
  $$(CARD_SEL, dev).forEach(e => {
    const b = before[e.id || e.getAttribute('aria-label')]; if (!b) return;
    const a = rectIn(e), dy = b.y - a.y, dh = b.h - a.h; if (Math.abs(dy) < 1 && Math.abs(dh) < 1) return;
    e.style.overflow = 'clip';
    const x = e.animate([{ height: b.h + 'px', transform: `translateY(${dy}px)` }, { height: a.h + 'px', transform: 'none' }], { duration: 300, easing: EASE.standard });
    x.onfinish = x.oncancel = () => { e.style.overflow = ''; };
  });
}

// ---------- Transitions, decided by comparing the state before and after each render ----------
function sheetRadius(ps) { const c = getComputedStyle(ps); return `${c.borderTopLeftRadius} ${c.borderTopRightRadius} ${c.borderBottomRightRadius} ${c.borderBottomLeftRadius}`; }
function insetTo(ps, o) { const p = rectIn(ps); return `inset(${o.y - p.y}px ${p.x + p.w - (o.x + o.w)}px ${p.y + p.h - (o.y + o.h)}px ${o.x - p.x}px round ${o.h / 2}px)`; }
// On a phone the sheet travels with transform, like the pushes: every phone browser runs it the same way. iPad sheets are
// centered with their own transform, so they keep the separate translate property.
const RISE = () => IPAD() ? [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }] : [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }];
const SINK = () => IPAD() ? [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 40px' }] : [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }];
const FADE_IN = [{ opacity: 0 }, { opacity: 1 }], FADE_OUT = [{ opacity: 1 }, { opacity: 0 }];
const BEHIND = [{ transform: 'scale(1)' }, { transform: 'scale(0.96)' }];
// Presentation: the sheet rises from the bottom, the scrim fades in, the screen behind settles back
function openSheetMotion(dev) {
  const ps = $('.sheet-layer .psheet', dev); if (!ps) return;
  MOTION.origin = null;
  if (motionOff()) { play('sheet', '.sheet-layer .psheet', FADE_IN, { duration: MT.fade }); return; }
  play('scrim', '.sheet-layer .sheet-scrim', FADE_IN, { duration: MT.present, easing: EASE.glide });
  play('app', '.app', BEHIND, { duration: MT.present, easing: EASE.glide });
  play('sheet', '.sheet-layer .psheet', RISE(), { duration: MT.present, easing: EASE.glide });
}
// Navigation: the new screen slides in from the right; the one underneath drifts left and dims. Back reverses it.
// The dimming is a veil over the screen (its ::after), so nothing is repainted while it moves.
const NAV_OFF = 'translateX(-28%)', NAV_VEIL = 0.14;
function pushMotion(sh) {
  const a = sh._anim; if (!a) return;
  const dev = devEl(), top = $('.navstage__top', dev), under = $('.navstage__under', dev);
  if (a.t0 == null && !a.wait) { a.wait = true; onPaint(() => { a.t0 = performance.now(); if (sh._anim === a) pushMotion(sh); }); }
  const held = a.t0 == null, t = held ? 0 : performance.now() - a.t0;
  (a.anims || []).forEach(x => x.cancel()); a.anims = [];
  const run = (el, frames, dur, pseudo) => { if (!el) return; const x = el.animate(frames, Object.assign({ duration: dur, easing: EASE.glide, fill: 'both' }, pseudo ? { pseudoElement: pseudo } : {})); x.currentTime = Math.min(t, dur); if (held) x.pause(); a.anims.push(x); };
  if (motionOff()) return run(top, FADE_IN, MT.fade);
  const st = sh.stack, topR_ = st[st.length - 1], underR = a.under && a.under[0];
  // From to To inside the station selector is the same screen changing field, not a new level: a cross-fade
  if (stationFocus() && topR_.s === 'stations' && underR && underR.s === 'stations') return run(top, FADE_IN, MT.control);
  if (a.dir === 'fwd') {
    run(top, [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], NAV_MS);
    run(under, [{ transform: 'translateX(0)' }, { transform: NAV_OFF }], NAV_MS); run(under, [{ opacity: 0 }, { opacity: NAV_VEIL }], NAV_MS, '::after');
  } else {
    run(top, [{ transform: NAV_OFF }, { transform: 'translateX(0)' }], NAV_MS); run(top, [{ opacity: NAV_VEIL }, { opacity: 0 }], NAV_MS, '::after');
    run(under, [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], NAV_MS);
  }
}
// Tabs: remember which tab is selected in each tab list, so the view that replaces it can rise into place
function tabKey(g) { return [...g.querySelectorAll('[role="tab"]')].map(t => t.id || t.textContent.trim()).join('|'); }
function captureTabs(dev) { const out = {}; $$('[role="tablist"]', dev).forEach(g => { const s = g.querySelector('[role="tab"][aria-selected="true"]'); if (s) out[tabKey(g)] = s.id || s.textContent.trim(); }); return out; }
function tabMotion(dev, before, off) {
  $$('[role="tablist"]', dev).forEach(g => {
    const s = g.querySelector('[role="tab"][aria-selected="true"]'), was = before[tabKey(g)]; if (!s || was == null || was === (s.id || s.textContent.trim())) return;
    const id = s.getAttribute('aria-controls'), panel = (id && dev.querySelector('#' + CSS.escape(id))) || (g.parentElement && g.parentElement.querySelector('[role="tabpanel"]')) || g.nextElementSibling;
    if (panel) panel.animate(off ? FADE_IN : [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: off ? MT.fade : MT.tab, easing: EASE.glide });
  });
}
function afterRenderMotion(dev, prev, cur, ghosts, ind, tabs) {
  const same = prev.v === cur.v && prev.dev === cur.dev && prev.orient === cur.orient;
  const off = motionOff();
  if (same) {
    if (!prev.sheet && cur.sheet) openSheetMotion(dev);
    if (!prev.dialog && cur.dialog) {
      play('dlg', '.dialog-layer .pdialog', off ? FADE_IN : [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: off ? MT.fade : MT.panel, easing: EASE.glide });
      play('dlgscrim', '.dialog-layer', [{ backgroundColor: 'transparent' }, {}], { duration: MT.panel, easing: EASE.glide });
    }
    if (prev.dialog && !cur.dialog) ghostOut(ghosts.dialog, off ? FADE_OUT : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(16px)' }], off ? MT.fade : MT.control, EASE.leave);
    if (!prev.cover && cur.cover) play('cover', '.cover-layer .pcover', off ? FADE_IN : RISE(), { duration: off ? MT.fade : MT.present, easing: EASE.glide });
    if (prev.cover && !cur.cover) ghostOut(ghosts.cover, off ? FADE_OUT : SINK(), off ? MT.fade : MT.dismiss, EASE.leave);
    if (cur.toast !== prev.toast) toastMotion(dev, prev.toast, cur.toast, ghosts.toast, off);
    // Supporting information is a presentation too: its sheet rises over a dimmed, inactive task, and goes back down on close
    if (!prev.info && cur.info) {
      play('info', '.info-layer .info-sheet', off ? FADE_IN : RISE(), { duration: off ? MT.fade : MT.present, easing: EASE.glide });
      play('infoscrim', '.info-layer .info-scrim', FADE_IN, { duration: off ? MT.fade : MT.present, easing: EASE.glide });
    }
    if (prev.info && !cur.info) ghostOut(ghosts.info, off ? FADE_OUT : SINK(), off ? MT.fade : MT.dismiss, EASE.leave);
    if (prev.info && cur.info && prev.info !== cur.info) {
      // Navigation inside a sheet: the deeper level comes in from the right (Back: from the left) while the sheet eases to its new height
      const fwd = cur.info.length > prev.info.length, sh = $('.info-layer .info-sheet', dev);
      if (sh && ghosts.infoH && !off) sh.animate([{ height: ghosts.infoH + 'px' }, { height: sh.offsetHeight + 'px' }], { duration: MT.nav, easing: EASE.glide });
      play('infobody', '.info-layer .info-head > *, .info-layer .info-body', off ? FADE_IN : [{ opacity: 0, transform: `translateX(${fwd ? 30 : -30}%)` }, { opacity: 1, transform: 'translateX(0)' }], { duration: off ? MT.fade : MT.nav, easing: EASE.glide });
    }
    // Tabs: the app's own tab bar and tabs inside a screen change in place; the new view rises a little as it arrives
    if (prev.tab && cur.tab !== prev.tab && !cur.sheet) play('apptab', '.app-main', off ? FADE_IN : [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: off ? MT.fade : MT.tab, easing: EASE.glide });
    if (!(cur.sheet && cur.sheet._anim) && prev.info === cur.info) tabMotion(dev, tabs, off);
    // Expandable cards: the previous section collapses and the next expands; the cards around them reposition
    if (cur.sheet && prev.sheet === cur.sheet && !cur.sheet._anim && !off) flipCards(dev, ghosts.cards);
    // Version 2 guided sections: the opened section's content arrives after the card settles
    if (cur.gsOpen && cur.gsOpen !== prev.gsOpen && prev.sheet) play('gs', `#gs-${cur.gsOpen} .gs__head, #gs-${cur.gsOpen} .gs__body > *`, off ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: off ? MT.fade : MT.control, easing: EASE.standard }, off ? 0 : MT.stagger);
  }
  if (cur.sheet) pushMotion(cur.sheet);
  placeIndicators(dev, ind, same && !off);
  // New alerts and field errors appear with a short fade (stable, readable, no movement)
  const seen = new Set();
  $$('.ads-alert, .ads-helper--error, .gs__err', dev).forEach(el => { const k = el.textContent.trim().slice(0, 80); seen.add(k); if (same && !MOTION.alerts.has(k)) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MT.fade + 40, easing: EASE.standard }); });
  MOTION.alerts = seen;
  MOTION.live = MOTION.live.filter(applySpec);
  if (MOTION.closing && cur.sheet === MOTION.closing) { const l = $('.sheet-layer', dev); if (l) l.classList.add('is-closing'); }
}
const renderBeforeMotion = render;
render = function () {
  const dev = devEl(); if (!dev) return renderBeforeMotion();
  const ghosts = { info: $('.info-layer', dev), infoH: ($('.info-layer .info-sheet', dev) || {}).offsetHeight, cards: captureCards(dev), dialog: $('.dialog-layer', dev), cover: $('.cover-layer', dev), toast: $('.toast-wrap', dev) && $('.toast-wrap .ads-toast', dev) ? $('.toast-wrap', dev) : null };
  const ind = captureIndicators(dev), tabs = captureTabs(dev), prev = MOTION.prev;
  renderBeforeMotion();
  const n = nav(), open = $('.gs.is-open', dev);
  dev.classList.toggle('mo-reduced', motionOff());
  dev.classList.toggle('has-overlay', !!(n.sheet || n.cover));
  const cur = { v: TB.v, dev: TB.dev, orient: TB.orient, sheet: n.sheet, dialog: n.dialog, cover: n.cover, toast: toastKey(dev), tab: n.tab, info: n.info ? n.info.stack.join('>') : null, gsOpen: open ? open.id.slice(3) : null };
  afterRenderMotion(dev, prev, cur, ghosts, ind, tabs);
  MOTION.prev = cur;
};

// ---------- Actions that need motion context ----------
// Closing a sheet: it goes back down the way it came, then it's removed
const closeSheetBeforeMotion = closeSheet;
closeSheet = function (force) {
  const sh = sheet(); if (!sh) return;
  if (!force && sh.stack.some(r => r.u.dirty || (r.u.edit && r.u.edit.u.dirty))) return closeSheetBeforeMotion(force);
  if (motionOff() || MOTION.closing === sh) { MOTION.closing = null; return closeSheetBeforeMotion(true); }
  const dev = devEl();
  MOTION.closing = sh;
  const l = $('.sheet-layer', dev); if (l) l.classList.add('is-closing');
  play('sheet', '.sheet-layer .psheet', SINK(), { duration: MT.dismiss, easing: EASE.leave });
  play('scrim', '.sheet-layer .sheet-scrim', FADE_OUT, { duration: MT.dismiss, easing: EASE.leave });
  play('app', '.app', [BEHIND[1], BEHIND[0]], { duration: MT.dismiss, easing: EASE.standard });
  setTimeout(() => { if (MOTION.closing === sh && nav().sheet === sh) { closeSheetBeforeMotion(true); } MOTION.closing = null; }, MT.dismiss + 50);
};
// Tabs: reselecting the current tab scrolls it to the top; each tab keeps its own scroll position
const tabBeforeMotion = A.tab;
A.tab = (t, ri) => {
  const n = nav(), to = t.dataset.tab, main = $('#device .app-main');
  if (to === n.tab) { if (main) main.scrollTo({ top: 0, behavior: motionOff() ? 'auto' : 'smooth' }); return; }
  const v = V(); v.tabScroll = v.tabScroll || {}; if (main) v.tabScroll[n.tab] = main.scrollTop;
  tabBeforeMotion(t, ri);
  const m2 = $('#device .app-main'); if (m2) m2.scrollTop = v.tabScroll[to] || 0;
};

// ---------- Toast motion ----------
// Enter: rises 16px from just above the footer while fading in, on one long soft ease-out (360 ms), the same for
// every kind: no scale, no shadow change, no overshoot, and the icon has no motion of its own. Exit: fades
// and drops 8px in 220 ms. A toast replacing another cross-fades in place. Reduced motion: a 150 ms fade, no travel.
const TEASE = { enter: 'cubic-bezier(0.22, 1, 0.36, 1)', exit: 'cubic-bezier(0.4, 0, 1, 1)' };
function toastKey(dev) { const t = dev && dev.querySelector('.toast-wrap .ads-toast'); return t ? t.className + '|' + t.textContent.trim() : null; }
function toastMotion(dev, prevKey, curKey, ghost, off) {
  if (prevKey && !curKey) {
    if (TOASTDRAG.gone) { TOASTDRAG.gone = false; return; } // swiped away: it already left with the finger
    return ghostOut(ghost, off ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 8px' }], off ? 150 : 220, TEASE.exit);
  }
  if (!curKey) return;
  const el = dev.querySelector('.toast-wrap .ads-toast'), kind = (el.className.match(/ads-toast--(\w+)/) || [])[1] || 'info';
  if (prevKey) { // replacing a toast: cross-fade in place, no movement
    ghostOut(ghost, [{ opacity: 1 }, { opacity: 0 }], MT.control, EASE.standard);
    return play('toast', '.toast-wrap .ads-toast', [{ opacity: 0 }, { opacity: 1 }], { duration: MT.panel, easing: EASE.standard });
  }
  if (off) return play('toast', '.toast-wrap .ads-toast', [{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'linear' });
  play('toast', '.toast-wrap .ads-toast', [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 360, easing: TEASE.enter });
  // Haptic on arrival only, where the device allows it (Android browsers; iOS Safari ignores it)
  try { if (navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(kind === 'error' ? [14, 60, 14] : kind === 'warning' ? 18 : 10); } catch (e) {}
}
// Swipe down to dismiss (timed toasts only; a standing message such as "You're offline" springs back). Taps pass
// through the toast to the screen underneath, so it never blocks a button; a drag that starts on the toast and moves
// down more than 6px becomes a swipe: the toast follows the finger, and a flick or a drag past 40px sends it away,
// a short drag springs back. Touching or hovering the toast pauses its timer.
const TOASTDRAG = { down: false, on: false, y0: 0, t0: 0, dy: 0, el: null, gone: false, over: false };
const toastAt = (x, y) => { const el = document.querySelector('#device .toast-wrap .ads-toast'); if (!el) return null; const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? el : null; };
document.addEventListener('pointerdown', e => {
  const el = toastAt(e.clientX, e.clientY); if (!el) return;
  Object.assign(TOASTDRAG, { down: true, on: false, el, y0: e.clientY, t0: performance.now(), dy: 0 }); toastPause();
}, true);
document.addEventListener('pointermove', e => {
  if (!TOASTDRAG.down) { const over = !!toastAt(e.clientX, e.clientY); if (over !== TOASTDRAG.over) { TOASTDRAG.over = over; over ? toastPause() : toastResume(); } return; }
  const dev = devEl(), z = dev.getBoundingClientRect().height / dev.offsetHeight || 1, d = (e.clientY - TOASTDRAG.y0) / z;
  if (!TOASTDRAG.on) { if (Math.abs(d) < 6) return; TOASTDRAG.on = true; TOASTDRAG.el.getAnimations().forEach(a => a.finish()); MOTION.live = MOTION.live.filter(x => x.key !== 'toast' && x.key !== 'toasticon'); }
  e.preventDefault(); TOASTDRAG.dy = d > 0 ? d : d / 4; // upward drags resist
  TOASTDRAG.el.style.translate = `0 ${TOASTDRAG.dy}px`; TOASTDRAG.el.style.opacity = String(Math.max(0.2, 1 - Math.max(0, TOASTDRAG.dy) / 120));
}, { capture: true, passive: false });
const toastDragEnd = () => {
  if (!TOASTDRAG.down) return; TOASTDRAG.down = false;
  if (!TOASTDRAG.on) { if (!TOASTDRAG.over) toastResume(); return; } // a tap: it went through to the screen
  TOASTDRAG.on = false;
  // the drag shouldn't also click what's underneath
  const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', eat, true), 0);
  const el = TOASTDRAG.el, dy = TOASTDRAG.dy, v = dy / Math.max(1, performance.now() - TOASTDRAG.t0);
  if (V().toast && (dy > 40 || (dy > 12 && v > 0.5))) {
    const ms = Math.max(90, Math.min(180, 180 - v * 60));
    el.animate([{ translate: `0 ${dy}px`, opacity: el.style.opacity }, { translate: `0 ${dy + 60}px`, opacity: 0 }], { duration: ms, easing: TEASE.exit, fill: 'forwards' })
      .onfinish = () => { clearTimeout(toastT); TOASTDRAG.gone = true; V().toast = null; render(); };
    return;
  }
  el.animate([{ translate: `0 ${dy}px`, opacity: el.style.opacity }, { translate: '0 0', opacity: 1 }], { duration: 280, easing: TEASE.enter });
  el.style.translate = ''; el.style.opacity = ''; toastResume();
};
document.addEventListener('pointerup', toastDragEnd, true); document.addEventListener('pointercancel', toastDragEnd, true);

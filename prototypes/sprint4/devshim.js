/* Dev mode driver (prototype tooling, not part of the app).
   The Sprint 4 coverage review captured every prototype screen with scripted steps. Dev mode replays those same
   steps inside the page, so "Show in prototype" lands on exactly the state the review describes. DEVP offers the
   few page-automation calls those steps use (click, fill, select, wait), acting on the live DOM. */
const DEVR = {};
const DEVP = (() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => String(s).replace(/\s+/g, ' ').trim();
  const visible = el => !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  // CSS plus :has-text("…"), which CSS doesn't have: text match is case-insensitive on normalized text
  let mark = 0;
  function query(sel) {
    const out = [];
    for (const part of sel.split(/,(?![^(\[]*[)\]])/)) {
      const m = part.match(/^(.*?):has-text\((["'])(.*?)\2\)(.*)$/);
      if (!m) { try { out.push(...document.querySelectorAll(part)); } catch (e) {} continue; }
      const want = norm(m[3]).toLowerCase();
      for (const el of query(m[1])) {
        if (!norm(el.textContent).toLowerCase().includes(want)) continue;
        if (!m[4].trim()) { out.push(el); continue; }
        const id = 'q' + (++mark); el.setAttribute('data-devq', id);
        out.push(...query(`[data-devq="${id}"]${m[4]}`)); el.removeAttribute('data-devq');
      }
    }
    return [...new Set(out)];
  }
  const fire = (el, type, Ctor = MouseEvent) => el.dispatchEvent(new Ctor(type, { bubbles: true, cancelable: true, composed: true, view: window }));
  function press(el) {
    if (el.scrollIntoViewIfNeeded) el.scrollIntoViewIfNeeded(); else el.scrollIntoView({ block: 'nearest' });
    fire(el, 'pointerdown', window.PointerEvent || MouseEvent); fire(el, 'mousedown');
    const f = el.closest('button, a[href], input, select, textarea, [tabindex]'); if (f && f.focus && !el.closest('label')) f.focus({ preventScroll: true });
    fire(el, 'pointerup', window.PointerEvent || MouseEvent); fire(el, 'mouseup'); el.click();
  }
  function setValue(el, v) {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true })); 
  }
  class Loc {
    constructor(sel, filters = [], pick = null) { this.sel = sel; this.filters = filters; this.pick = pick; }
    all() { let els = query(this.sel); for (const t of this.filters) els = els.filter(el => t instanceof RegExp ? t.test(norm(el.textContent)) : norm(el.textContent).toLowerCase().includes(norm(t).toLowerCase())); return els; }
    filter(o) { return new Loc(this.sel, this.filters.concat([o.hasText]), this.pick); }
    first() { return new Loc(this.sel, this.filters, 0); } last() { return new Loc(this.sel, this.filters, -1); } nth(i) { return new Loc(this.sel, this.filters, i); }
    async count() { return this.all().length; }
    async el(force) {
      const end = Date.now() + 6000;
      for (;;) {
        const els = this.all(), el = this.pick == null ? els[0] : this.pick < 0 ? els[els.length + this.pick] : els[this.pick];
        if (el && (force || visible(el))) return el;
        if (Date.now() > end) throw new Error('Not found: ' + this.sel);
        await sleep(50);
      }
    }
    async click(o = {}) { press(await this.el(o.force)); }
    async fill(v) { const el = await this.el(); el.focus({ preventScroll: true }); setValue(el, v); el.dispatchEvent(new Event('change', { bubbles: true })); }
    async type(text) { const el = await this.el(); el.focus({ preventScroll: true }); for (const ch of text) { setValue(el, el.value + ch); await sleep(20); } }
    pressSequentially(text) { return this.type(text); }
    async selectOption(v) { const el = await this.el(); setValue(el, v); el.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  return {
    // Functions handed to evaluate were written to run as page code, so they are re-read in the page's own scope
    evaluate: (f, a) => Promise.resolve(typeof f === 'function' ? (0, eval)('(' + f.toString() + ')')(a) : (0, eval)(f)),
    waitForTimeout: sleep,
    locator: sel => new Loc(sel),
    click: (sel, o) => new Loc(sel, [], 0).click(o), fill: (sel, v) => new Loc(sel, [], 0).fill(v), selectOption: (sel, v) => new Loc(sel, [], 0).selectOption(v),
  };
})();

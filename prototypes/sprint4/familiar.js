/* Sprint 4 prototype: Version 1 (Familiar) traveler details.
   A conventional, explicit structure: one card per traveler with labeled rows for Discount, Assistance and,
   where it applies, Personal companion. Errors sit on the traveler or field they belong to. Traveler
   Selection is a standard modal step: Cancel undoes everything changed on it, Done keeps it.
   The rules are the shared ones (travelers.js): assistance per traveler, one personal companion per traveler
   with a disability, the Companion discount override, Pass Rider and TripLink travelers. */

// Travelers who can be chosen as someone's personal companion: no other assistance request, not already a
// companion to someone else (Q19: which passenger types may be companions is open)
function companionCandidates(b, forKey) {
  return travelerList(b).filter(t => {
    if (t.key === forKey) return false;
    const c = assistCat(b, t.key);
    return !c || c === 'none';
  });
}
// Card title as in the Figma master screen TR.12: "Traveler 1: Adult", "Traveler 1: Alex Rivera"
const famTitle = t => `Traveler ${t.n}: ${t.type && t.type !== 'pr' && t.short === PAX_LABEL[t.type] ? t.short : /^pr-comp-/.test(t.key) ? t.short.replace('Companion Pass', 'Companion') : t.short}`; // Figma TR.6: "Traveler 1: Companion 1"
function discountRow(b, t, fromProfile) {
  const it = intentOf(b);
  if (it === 'pr') { // Pass Rider: traveler type instead of a discount (NMA-1017 AC6, NMA-1018 AC7)
    const lockedSel = (label, value, hint) => `<div class="fam-row"><label class="fam-row__label" for="pk-${t.key}">${label}</label><div class="ads-control ads-control--select is-disabled"><select id="pk-${t.key}" disabled aria-describedby="pk-${t.key}-h"><option selected>${value}</option></select>${ic('chevron-down')}</div><span class="ads-sr-only" id="pk-${t.key}-h">${hint}</span></div>`; // Figma TR.1: disabled Select
    const k = prKind(b, t.key), kl = k === 'child' ? 'Child' : 'Adult';
    // Figma TR.4: at the 8-traveler limit the pass holder's field reads Fare / Pass Rider; below the limit (TR.1–TR.3)
    // it is Traveler type / Adult. The limit is the only thing that differs between those frames for this traveler.
    if (t.key === 'pr-you' && b.prType !== 'business' && prCount(b) >= MAX_PAX) return lockedSel('Fare', 'Pass Rider', `You travel on your pass as ${k === 'child' ? 'a child' : 'an adult'}.`);
    if (t.key === 'pr-you') return lockedSel('Traveler type', kl, k === 'child' ? 'Set from your pass record.' : 'The pass holder travels as an adult.');
    // Family members: the type comes from the pass record and can't be changed here (Figma TR.3, TR.4, TR.7: disabled Select)
    if (prKindLocked(t.key)) return lockedSel('Traveler type', kl, 'Set from the pass record.');
    // Companions: Adult or Child is chosen for this trip
    return `<div class="fam-row"><label class="fam-row__label" for="pk-${t.key}">Traveler type</label><div class="ads-control ads-control--select"><select id="pk-${t.key}" data-f="pk" data-nodirty data-hook="prkind" data-key="${t.key}"><option value="adult" ${k === 'adult' ? 'selected' : ''}>Adult</option><option value="child" ${k === 'child' ? 'selected' : ''}>Child</option></select>${ic('chevron-down')}</div></div>`;
  }
  if (it === 'corporate') return `<div class="fam-row"><label class="fam-row__label" for="td-${t.key}">Discount</label><div class="ads-control ads-control--select is-disabled"><select id="td-${t.key}" disabled aria-describedby="td-${t.key}-h"><option selected>None</option></select>${ic('chevron-down')}</div><p class="ads-helper" id="td-${t.key}-h">Discounts ${v1() ? 'can’t' : 'cannot'} be used for TripLink corporate bookings.</p></div>`; // Figma TR.21
  const x = tdiscOf(b, t), opts = discOpts(b, t), fixed = !opts || ['pwd', 'companion'].includes(x);
  const noPick = !!(b.tdiscNo && b.tdiscNo[t.key]);
  const was = b.discReplaced && b.discReplaced[t.key];
  const why = x === 'pwd' ? (profilePwd() && t.key === 'adult-1' && !assistRec(b, t.key).done ? 'Your profile says you have a disability.' : `Applied based on this traveler’s assistance information.${was ? ` It replaced the ${TDISC_LABEL[was] || was} discount.` : ''}`) : x === 'companion' ? 'Set by assistance: personal companion. It replaces other passenger discounts.' : x === 'senior' ? 'Applied automatically for seniors.' : x === 'infant' ? 'Rides on an adult’s, senior’s or young adult’s lap.' : ['infantchild', 'military'].includes(x) && t.type === 'infant' ? 'More infants than adults, seniors and young adults, so this infant takes a seat.' : 'One discount per traveler. Proof may be needed when you travel.';
  const lock = t.n === 1 && ((fromProfile && x === b.disc) || (x === 'pwd' && profilePwd() && !assistRec(b, t.key).done)) ? ' <span class="ads-lock">From profile</span>' : '';
  if (fixed) return `<div class="fam-row"><label class="fam-row__label" for="fd-${t.key}">Discount${lock}</label><div class="ads-control ads-control--select is-disabled"><select id="fd-${t.key}" disabled${why ? ` aria-describedby="fd-${t.key}-h"` : ''}><option selected>${TDISC_LABEL[x]}</option></select>${ic('chevron-down')}</div>${why ? `<p class="ads-helper" id="fd-${t.key}-h">${why}</p>` : ''}</div>`; // Figma TR.13 / TR.17: a fixed discount is a disabled Select with its reason below
  return `<div class="fam-row"><label class="fam-row__label" for="td-${t.key}">Discount${lock}</label><div class="ads-control ads-control--select"><select id="td-${t.key}" data-f="td" data-nodirty data-hook="tdisc" data-key="${t.key}" aria-describedby="td-${t.key}-h">${opts.map(o => o === 'none' ? `<option value="" disabled hidden ${x === 'none' && !noPick ? 'selected' : ''}>Apply discount</option><option value="none" ${x === 'none' && noPick ? 'selected' : ''}>No discount</option>` : `<option value="${o}" ${x === o ? 'selected' : ''}>${TDISC_LABEL[o]}</option>`).join('')}</select>${ic('chevron-down')}</div><p class="ads-helper" id="td-${t.key}-h">${why}</p></div>`;
}
// Actions sit under the summary they act on
const famRow = (label, value, help, id = '', actions = '') => `<div class="fam-row"><div class="fam-row__head"><span class="fam-row__label">${label}</span></div>${value ? `<span class="fam-row__value"${id ? ` id="${id}"` : ''}>${value}</span>` : ''}${help ? `<span class="ads-helper">${help}</span>` : ''}${actions ? `<span class="fam-row__acts fam-row__acts--below">${actions}</span>` : ''}</div>`;
// Each traveler's "Traveler with disability or need help?" (NMA-973); once checked, their answers (NMA-615)
// What the saved-assistance List Button shows (Figma TR.17–TR.20): a short title, up to two details inside the card
// and the rest on one line under it (TR.19: "Reduced mobility · Wheelchair space" in the card, "Station assistance ·
// Accessible seat" below). Statements that request nothing ("No other needs", "No service animal", "Not bringing a
// wheelchair") are left out here; the questionnaire's own summary still lists them.
const CARD_TITLE = { companion: 'I am a personal companion' };
function assistCardParts(m) {
  const all = assistSummaryItems(m), out = [];
  let i = 1;
  if (m.cat === 'station') out.push(all[i++]);
  if (m.cat === 'disability') { m.dis.forEach(k => out.push(DISABILITIES.find(x => x[0] === k)[1])); i++; }
  if (m.wc === true) { out.push('Wheelchair space'); i++; } else if (m.wc === false) i++;
  if (m.needs.length) { const joined = all[i++]; if (m.needs.length === 1) out.push(joined); else m.needs.forEach(k => out.push(k === 'animal' && m.animal ? (m.animal === 'large' ? AC.largeAnimal : `Service animal (${m.animal})`) : NEEDS.find(x => x[0] === k)[1])); }
  all.slice(i).filter(x => x !== 'No other needs' && x !== 'No service animal').forEach(x => out.push(x));
  return { title: CARD_TITLE[m.cat] || all[0], inCard: out.slice(0, 2), below: out.slice(2) };
}
function assistanceRow(b, t, r, err = '') {
  const a = assistRec(b, t.key), items = asks(b, t.key) && a.done ? assistSummaryItems(a.m) : [];
  const parts = items.length ? assistCardParts(a.m) : null, cid = `tc-${t.key}`;
  const details = items.slice(1).filter(x => x !== 'No other needs').map(esc).join(' · ');
  const tag = t.key === holderKey(b) && a.fromProfile ? ' <span class="ads-lock">From profile</span>' : '';
  const summary = items.length ? `<div class="tassist__saved"><span class="fam-row__label">Assistance${tag}</span><span class="fam-row__value">${esc(items[0])}</span>${details ? `<span class="ads-helper">${details}</span>` : ''}</div>` : '';
  ref('615', '973');
  // Figma TR.8 / TR.17: saved assistance is a List Button (type, details, edit icon); "From profile" sits beside the label
  // Figma TR.20: a traveler's assistance error is on the card (2px error border) with its text directly under it
  const card = items.length ? { tag,
    html: `<button class="tassist__card${err ? ' has-error' : ''}" type="button" data-a="assist-edit" data-t="${t.key}"${err ? ` aria-describedby="${cid}-err"` : ''}><span class="tassist__cardlines"><span class="tassist__cardtitle">${esc(parts.title)}</span>${parts.inCard.length ? `<span class="tassist__cardsub">${parts.inCard.map(esc).join(' · ')}</span>` : ''}</span>${ic('edit')}<span class="ads-sr-only">Edit assistance for ${esc(t.label)}</span></button>`,
    err: err ? `<p class="ads-helper ads-helper--error tassist__err" id="${cid}-err">${ic('alert-diamond')}<span>${esc(err)}</span></p>` : '',
    more: parts.below.length ? `<p class="tassist__more">${parts.below.map(esc).join(' · ')}</p>` : '' } : null;
  return `<div class="fam-row fam-row--assist">${assistAsk(b, t, r, summary, card)}</div>`;
}
function companionRow(b, t) {
  const c = assistCat(b, t.key);
  if (c === 'companion') {
    return ''; // proposal: companion status shows once, in the assistance summary, without naming a traveler
  }
  if (c !== 'disability') return '';
  const cur = companionOf(b, t.key), opts = companionCandidates(b, t.key);
  ref('615', '997');
  return `<div class="fam-row"><label class="fam-row__label" for="cmp-${t.key}">Personal companion <span class="ads-field__marker ads-field__marker--optional">Optional</span></label><div class="ads-control ads-control--select"><select id="cmp-${t.key}" data-f="cmp" data-nodirty data-hook="famcomp" data-for="${t.key}" aria-describedby="cmp-${t.key}-h"><option value="">No personal companion</option>${opts.map(o => `<option value="${o.key}" ${cur && cur.key === o.key ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>${ic('chevron-down')}</div><p class="ads-helper" id="cmp-${t.key}-h">${opts.length ? 'A traveler with a disability may bring one personal companion. Their discount becomes Companion.' : 'Add another traveler without an assistance request to choose a personal companion.'} ${q(19)}</p></div>`;
}
function travelerCards(b, r) {
  const d = D(), list = travelerList(b), fromProfile = d.signedIn && ['military', 'rpa'].includes(d.discount.type) && b.disc === d.discount.type;
  if (!list.length) return '';
  const cards = list.map(t => {
    const err = shownTravelerError(b, t), id = `tc-${t.key}`;
    const arow = assistanceRow(b, t, r, err), onCard = arow.includes(`id="${id}-err"`); // the error is on the saved card; if that card isn't shown it falls back to the bottom of the traveler card
    return `<li class="fam-card${err ? ' has-error' : ''}${onCard ? ' has-error--oncard' : ''}" id="${id}" aria-labelledby="${id}-h"${err ? ` aria-describedby="${id}-err"` : ''}><h4 class="fam-card__title" id="${id}-h">${esc(famTitle(t))}</h4>${discountRow(b, t, fromProfile)}${arow}${err && !onCard ? `<p class="ads-helper ads-helper--error" id="${id}-err">${ic('alert-diamond')}<span>${esc(err)}</span></p>` : ''}</li>`;
  }).join('');
  return `${assistIntro()}<section class="fam-travelers" aria-labelledby="fam-h"><h3 class="ffc-h" id="fam-h">Traveler details</h3>${v1() ? '' : assistNetAlert(r)}<ul class="fam-cards">${cards}</ul>${q(7)}</section>`;
}
// Choosing a companion on the traveler with a disability's card
HOOKS.famcomp = (r, t) => {
  const b = D().booking, forKey = t.dataset.for, pick = t.value, cur = companionOf(b, forKey);
  if (cur && cur.key !== pick) clearAssistRec(b, cur.key);
  if (pick) setAssistRec(b, pick, { cat: 'companion', for: forKey, dis: [], wc: null, needs: [] });
  pendingFocus = `#cmp-${forKey}`;
  toast(pick ? `${travelerLabel(b, pick)} is now ${travelerLabel(b, forKey)}’s personal companion. Companion discount applies.` : `${travelerLabel(b, forKey)} has no personal companion`, pick ? 'success' : 'info');
};
// Errors on the counters they belong to (NMA-611 BR3, BR4); the rule itself is the shared one (Q10)
function paxErrorFor(p, k) {
  const grown = p.adult + p.senior;
  if (k === 'youth' && p.youth && !grown) return 'Youths need an adult or senior on this booking.';
  if ((k === 'child' || k === 'infant') && p[k] && !grown) return k === 'infant' && p.ya ? 'Infants need an adult or senior on this booking.' : 'Children and infants need an adult 18 or older on this booking.';
  return '';
}
// Cancel: put back everything Traveler selection changed, including assistance
A['trav-cancel'] = (t, ri) => {
  const r = routeAt(ri), b = D().booking, s = r.u.snap;
  if (s) Object.assign(b, clone(s));
  r.u.snap = null; popTo(+ri - 1); pendingFocus = '[data-a="pick-travelers"]'; render();
};

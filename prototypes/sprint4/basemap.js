/* Sprint 4 prototype: the placeholder station map's basemap (NMA-1084).
   A realistic stand-in for Google Maps that needs no key and no network: coastlines, lakes, rivers, state and
   country borders, highways, railroads, urban areas, parks and place names come from Natural Earth (public
   domain), embedded in mapdata.js. City streets at close zoom are drawn by rule and are illustrative, not real.
   - Same Web Mercator projection, centre and zoom as before (wx / wy, r.u.map); markers, clusters, pan, zoom,
     keyboard and selection stay in stationmap.js and are unchanged.
   - One SVG is built once and moved by a transform, so panning and zooming never re-parse the map data.
   - No Google tiles, logos or styles are used. The Google surface (gmap.js) still takes over when a key exists. */
const PM = { el: null };
const PM_Q = MAPDATA.q, PM_NS = 'http://www.w3.org/2000/svg';
function pmEnsure() {
  if (PM.el) return PM.el;
  const P = MAPDATA.paths, svg = document.createElementNS(PM_NS, 'svg');
  svg.setAttribute('class', 'pmap'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
  const def = k => `<path id="pm-d-${k}" d="${P[k]}"/>`, use = (k, cls) => `<use class="pm-${cls}" href="#pm-d-${k}"/>`, line = (k, cls) => `<path class="pm-${cls}" d="${P[k]}"/>`; // strokes keep their pixel width only on real paths
  svg.innerHTML = `<defs>${['land', 'urban'].map(def).join('')}
    <clipPath id="pm-clip-land"><use class="pm-xf" href="#pm-d-land"/></clipPath>
    <clipPath id="pm-clip-urban"><use class="pm-xf" href="#pm-d-urban"/><g class="pm-towns"></g></clipPath></defs>
    <g class="pm-w pm-xf">
      <path class="pm-world" d="${MAPDATA.world}"/>${use('land', 'land')}${use('urban', 'urban')}
      <path class="pm-parks" d="${P.parks}"/><path class="pm-lakes" d="${P.lakes}"/><path class="pm-lakes pm-lakes2" d="${P.lakes2}"/>
      <path class="pm-rivers" d="${P.rivers}"/><path class="pm-states" d="${P.states}"/><path class="pm-countries" d="${P.countries}"/>
    </g>
    <g clip-path="url(#pm-clip-land)"><g clip-path="url(#pm-clip-urban)"><path class="pm-st pm-st--minor" d=""/><path class="pm-st pm-st--main" d=""/></g></g>
    <g class="pm-w pm-xf">
      <path class="pm-rail" d="${P.rail}"/><path class="pm-rail pm-rail--ties" d="${P.rail}"/>
      ${line('road', 'road-case')}${line('road', 'road')}${line('hwy2', 'hwy-case pm-hwy2')}${line('hwy', 'hwy-case')}${line('hwy2', 'hwy pm-hwy2')}${line('hwy', 'hwy')}
    </g>`;
  PM.el = svg; return svg;
}
// Deterministic hash for the rule-drawn streets, so the same place always shows the same streets
const pmHash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return (h ^ (h >>> 16)) >>> 0; };
// Streets for the view, in screen pixels. Blocks are about 190 m; every fourth street is a wider main street.
function pmStreets(m, W, H) {
  if (m.z < 12) return ['', ''];
  const s = 2 ** (m.z - 14), G = 28, pad = 320, cx = wx(m.lon, 14), cy = wy(m.lat, 14);
  const x0 = cx - (W / 2 + pad) / s, x1 = cx + (W / 2 + pad) / s, y0 = cy - (H / 2 + pad) / s, y1 = cy + (H / 2 + pad) / s;
  const sx = x => ((x - cx) * s + W / 2).toFixed(1), sy = y => ((y - cy) * s + H / 2).toFixed(1);
  let minor = '', main = '';
  const B = 4 * G; // a main-street block
  for (let i = Math.floor(x0 / G); i <= Math.ceil(x1 / G); i++) {
    const big = i % 4 === 0, x = i * G + (big ? 0 : pmHash(i, 7) % 7 - 3);
    if (big) { main += `M${sx(x)} ${sy(y0)}V${sy(y1)}`; continue; }
    if (m.z < 13) continue;
    for (let j = Math.floor(y0 / B); j <= Math.ceil(y1 / B); j++) if (pmHash(i, j) % 6) minor += `M${sx(x)} ${sy(j * B)}V${sy((j + 1) * B)}`;
  }
  for (let j = Math.floor(y0 / G); j <= Math.ceil(y1 / G); j++) {
    const big = j % 4 === 0, y = j * G + (big ? 0 : pmHash(j, 11) % 7 - 3);
    if (big) { main += `M${sx(x0)} ${sy(y)}H${sx(x1)}`; continue; }
    if (m.z < 13) continue;
    for (let i = Math.floor(x0 / B); i <= Math.ceil(x1 / B); i++) if (pmHash(j + 91, i) % 5) minor += `M${sx(i * B)} ${sy(y)}H${sx((i + 1) * B)}`;
  }
  // An occasional diagonal avenue per 1.5 km cell
  const C = 8 * B;
  for (let i = Math.floor(x0 / C); i <= Math.ceil(x1 / C); i++) for (let j = Math.floor(y0 / C); j <= Math.ceil(y1 / C); j++) {
    const h = pmHash(i + 17, j + 29); if (h % 3) continue;
    const up = (h >> 4) & 1; main += `M${sx(i * C)} ${sy((j + (up ? 1 : 0)) * C)}L${sx((i + 1) * C)} ${sy((j + (up ? 0 : 1)) * C)}`;
  }
  return [minor, main];
}
// Line widths in screen pixels for a zoom
const pmWidths = z => ({ hwy: z < 6 ? 1.1 : z < 8 ? 1.7 : z < 10 ? 2.2 : z < 12 ? 3 : z < 14 ? 4 : 5.5, road: z < 9 ? 1 : z < 11 ? 1.5 : z < 13 ? 2.4 : 4, st: z < 13 ? 1.2 : z < 14 ? 1.5 : 3.5, main: z < 13 ? 1.6 : z < 14 ? 2.6 : 5.5, river: z < 6 ? 0.8 : z < 9 ? 1.4 : z < 12 ? 2.4 : 5 });
// Put the basemap into the Map view's slot and move it to the current centre and zoom
function pmSync(slot, m) {
  const svg = pmEnsure(); if (svg.parentNode !== slot) slot.appendChild(svg);
  const W = MAP_BOX.w, H = MAP_BOX.h, s = 2 ** (m.z - 14), cx = wx(m.lon, m.z), cy = wy(m.lat, m.z);
  const xf = `translate(${(W / 2 - cx).toFixed(2)} ${(H / 2 - cy).toFixed(2)}) scale(${s * PM_Q})`;
  svg.querySelectorAll('.pm-xf').forEach(n => n.setAttribute('transform', xf));
  svg.dataset.z = m.z; const w = pmWidths(m.z);
  for (const k in w) svg.style.setProperty('--pm-w-' + k, w[k] + 'px');
  // Streets also show around every station, so small towns outside the mapped urban areas aren't bare
  const R = 2600 / (40075016 * Math.cos(m.lat * Math.PI / 180) / (TILE * 2 ** m.z)); // 2.6 km in pixels
  svg.querySelector('.pm-towns').innerHTML = m.z < 12 ? '' : STATIONS.map(st => geoOf(st.code)).filter(Boolean).map(g => [wx(g.lon, m.z) - cx + W / 2, wy(g.lat, m.z) - cy + H / 2]).filter(([x, y]) => x > -R - 320 && x < W + R + 320 && y > -R - 320 && y < H + R + 320).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(1)}"/>`).join('');
  const [minor, main] = pmStreets(m, W, H);
  svg.querySelector('.pm-st--minor').setAttribute('d', minor); svg.querySelector('.pm-st--main').setAttribute('d', main);
}
// Place names for the view: countries, states, cities and water, most important first, skipping any that would overlap
function pmLabels(m) {
  const W = MAP_BOX.w, H = MAP_BOX.h, s = 2 ** (m.z - 14), cx = wx(m.lon, m.z), cy = wy(m.lat, m.z), pad = 160, taken = [], out = [];
  const show = (k, z0) => k === 'n' ? m.z <= 5 : k === 's' ? m.z >= 4 && m.z <= 8 : k === 'w' ? m.z >= z0 && m.z <= 9 : m.z >= z0;
  const rank = { n: 0, w: 1, k: 2, c: 3, s: 4 };
  const list = MAPDATA.labels.filter(l => show(l[4], l[3])).map(l => ({ l, x: l[1] * s - cx + W / 2, y: l[2] * s - cy + H / 2 })).filter(p => p.x > -pad && p.x < W + pad && p.y > -pad && p.y < H + pad)
    .sort((a, b) => (m.z <= 4 ? rank[a.l[4]] - rank[b.l[4]] : 0) || a.l[3] - b.l[3] || rank[a.l[4]] - rank[b.l[4]]);
  for (const p of list) {
    const k = p.l[4], text = k === 's' && m.z === 4 ? p.l[5] : p.l[0]; if (!text) continue;
    const big = k === 'n' || (k !== 's' && k !== 'w' && m.z - p.l[3] >= 3), fs = k === 'n' ? 15 : k === 's' ? 11 : k === 'w' ? 12 : big ? 15 : 12.5;
    const dot = (k === 'c' || k === 'k') && m.z <= 9, w = text.length * fs * (k === 's' || k === 'n' ? 0.68 : 0.56) + 8, h = fs + 6;
    const box = dot ? [p.x - 5, p.y - h / 2, p.x + 8 + w, p.y + h / 2] : [p.x - w / 2, p.y - h / 2, p.x + w / 2, p.y + h / 2];
    if (taken.some(t => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
    taken.push(box);
    out.push(`<span class="pm-l pm-l--${k}${dot ? ' pm-l--dot' : ''}" style="left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px;font-size:${fs}px">${esc(text)}</span>`);
    if (out.length > 60) break;
  }
  return `<div class="pm-labels" aria-hidden="true">${out.join('')}</div>`;
}
// After every render: the basemap goes back into its slot (the Google surface, when active, has no slot)
const renderBeforeBasemap = render;
render = function () {
  const out = renderBeforeBasemap.apply(this, arguments);
  const slot = document.querySelector('#device .pmap-slot'), r = typeof selRoute === 'function' ? selRoute() : null;
  if (slot && r && r.u.map) pmSync(slot, r.u.map);
  return out;
};

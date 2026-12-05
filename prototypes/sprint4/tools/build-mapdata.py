#!/usr/bin/env python3
"""Builds mapdata.js, the offline basemap for the station selector's placeholder map.

Source: Natural Earth 1:10m and 1:50m vector data (public domain, naturalearthdata.com), read as GeoJSON from a
local folder: python3 tools/build-mapdata.py <folder with ne_*.geojson> > mapdata.js
Output: path strings in Web Mercator world units (1 unit = 1 px at zoom 14, TILE 256), relative coordinates.
No Google data, tiles or keys are involved."""
import json, math, sys, os
SRC = sys.argv[1]
W, S, E, N = -135.0, 14.0, -50.0, 60.0   # kept area (features whose bounds touch it)
U = 256 * 2 ** 14
Q = 4   # stored coordinates are world units / Q
def mx(lon): return (lon + 180) / 360 * U
def my(lat):
    lat = max(-85, min(85, lat)); s = math.sin(lat * math.pi / 180)
    return (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * U
def load(n): return json.load(open(os.path.join(SRC, n + '.geojson')))['features']
def touches(pts): 
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return max(xs) >= W and min(xs) <= E and max(ys) >= S and min(ys) <= N
def dp(pts, tol):
    if len(pts) < 3: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True; st = [(0, len(pts) - 1)]
    while st:
        a, b = st.pop(); ax, ay = pts[a]; bx, by = pts[b]; dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy; best = -1; bi = -1
        for i in range(a + 1, b):
            px, py = pts[i]
            if L == 0: d = (px - ax) ** 2 + (py - ay) ** 2
            else:
                t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L)); d = (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2
            if d > best: best = d; bi = i
        if best > tol * tol: keep[bi] = True; st.append((a, bi)); st.append((bi, b))
    return [p for p, k in zip(pts, keep) if k]
CW, CS, CE, CN = W - 5, S - 2, E + 2, N + 2   # vertices outside this box are pulled onto its edge (a crude clip)
def proj(pts): return [(mx(max(CW, min(CE, x))), my(max(CS, min(CN, y)))) for x, y in ((p[0], p[1]) for p in pts)]
def enc(pts, close):
    q = [(round(x / Q), round(y / Q)) for x, y in pts]; out = ['M%d,%dl' % q[0]]; px, py = q[0]
    for x, y in q[1:]:
        if x == px and y == py: continue
        out.append('%d,%d' % (x - px, y - py)); px, py = x, y
    if len(out) < (3 if close else 2): return ''
    return out[0] + ' '.join(out[1:]) + ('z' if close else '')
def area(pts): return abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))) / 2
def polys(f):
    g = f['geometry']
    if not g: return []
    return [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []
def lines(f):
    g = f['geometry']
    if not g: return []
    return [g['coordinates']] if g['type'] == 'LineString' else g['coordinates'] if g['type'] == 'MultiLineString' else []
def poly_path(feats, tol, min_area, world=False):
    out = []
    for f in feats:
        for poly in polys(f):
            if not world and not touches(poly[0]): continue
            for ring in poly:
                p = [(mx(x), my(y)) for x, y in ((q[0], q[1]) for q in ring)] if world else proj(ring)
                if area(p) < min_area: continue
                p = dp(p, tol)
                if len(p) >= 4: out.append(enc(p[:-1], True))
    return ''.join(o for o in out if o)
def line_path(feats, tol, min_len=0):
    out = []
    for f in feats:
        for ln in lines(f):
            if not touches(ln): continue
            p = proj(ln)
            if min_len and sum(math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) for i in range(len(p) - 1)) < min_len: continue
            out.append(enc(dp(p, tol), False))
    return ''.join(o for o in out if o)
D = {}
D['land'] = poly_path(load('ne_10m_land'), 36, 60000)
lk = load('ne_10m_lakes')
D['lakes'] = poly_path([f for f in lk if (f['properties'].get('scalerank') or 0) <= 3], 30, 20000)
D['lakes2'] = poly_path([f for f in lk if (f['properties'].get('scalerank') or 0) > 3], 40, 1500000)
rv = [f for f in load('ne_10m_rivers_lake_centerlines') if f['properties'].get('featurecla') == 'River']
D['rivers'] = line_path([f for f in rv if (f['properties'].get('scalerank') or 9) <= 6], 40)
D['parks'] = poly_path(load('ne_10m_parks_and_protected_lands_area'), 20, 2000)
D['urban'] = poly_path(load('ne_10m_urban_areas'), 56, 900000)
D['states'] = line_path([f for f in load('ne_10m_admin_1_states_provinces_lines') if f['properties'].get('ADM0_A3') in ('USA', 'CAN', 'MEX')], 60)
D['countries'] = line_path(load('ne_10m_admin_0_boundary_lines_land'), 20)
rd = [f for f in load('ne_10m_roads') if f['properties'].get('type') in ('Major Highway', 'Secondary Highway', 'Road', 'Beltway', 'Bypass')]
maj = lambda f: f['properties'].get('type') in ('Major Highway', 'Beltway', 'Bypass')
D['hwy'] = line_path([f for f in rd if maj(f) and (f['properties'].get('scalerank') or 9) <= 6], 40)
D['hwy2'] = line_path([f for f in rd if maj(f) and (f['properties'].get('scalerank') or 9) > 6], 40)
D['road'] = line_path([f for f in rd if not maj(f) and f['properties'].get('type') == 'Secondary Highway' and (f['properties'].get('scalerank') or 9) <= 7], 80)
D['rail'] = line_path([f for f in load('ne_10m_railroads') if (f['properties'].get('scalerank') or 9) <= 7], 60)
# Labels: [name, x, y, minZoom, kind]
L = []
for f in load('ne_10m_populated_places_simple'):
    p = f['properties']; lon, lat = f['geometry']['coordinates'][:2]
    if not (W <= lon <= E and S <= lat <= N): continue
    sr = p.get('scalerank', 9); pop = p.get('pop_max') or 0
    z = 3 if sr <= 1 and pop > 3e6 else 4 if sr <= 2 else 5 if sr <= 3 else 6 if sr <= 5 else 7 if sr <= 7 else 8 if pop > 20000 else 9
    if z == 9 and pop < 25000: continue
    L.append([p.get('name'), round(mx(lon)), round(my(lat)), z, 'c' if not p.get('adm0cap') else 'k'])
for f in load('ne_50m_admin_1_states_provinces'):
    p = f['properties']
    if p.get('adm0_a3') not in ('USA', 'CAN') or p.get('latitude') is None: continue
    if not (W <= p['longitude'] <= E and S <= p['latitude'] <= N): continue
    L.append([p.get('name'), round(mx(p['longitude'])), round(my(p['latitude'])), 5, 's', p.get('postal') or ''])
for name, lon, lat, z in (('United States', -98.5, 39.5, 3), ('Canada', -100, 54, 3), ('Mexico', -102.5, 24, 3)):
    L.append([name, round(mx(lon)), round(my(lat)), z, 'n'])
for name, lon, lat, z in (('Atlantic Ocean', -62, 33, 3), ('Pacific Ocean', -131, 33, 3), ('Lake Superior', -87.5, 47.6, 6), ('Lake Michigan', -87.0, 43.9, 6), ('Lake Huron', -82.4, 44.7, 6), ('Lake Erie', -81.2, 42.2, 6), ('Lake Ontario', -77.8, 43.65, 6)):
    L.append([name, round(mx(lon)), round(my(lat)), z, 'w'])
sys.stderr.write(' '.join('%s=%dk' % (k, len(v) // 1024) for k, v in D.items()) + ' labels=%d\n' % len(L))
print('/* Offline basemap for the placeholder station map. Generated by tools/build-mapdata.py from Natural Earth\n   (public domain). Paths are Web Mercator world units (1 unit = 1 px at zoom 14) divided by q. Do not edit by hand. */')
D0 = poly_path(load('ne_110m_land'), 200, 0, True) if os.path.exists(os.path.join(SRC, 'ne_110m_land.geojson')) else ''
print('const MAPDATA = ' + json.dumps({'q': Q, 'world': D0, 'paths': D, 'labels': L}, separators=(',', ':'), ensure_ascii=False) + ';')

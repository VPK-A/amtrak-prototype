#!/usr/bin/env python3
"""Picks a subset of the simulated testers that keeps the full run's mix.
usage: python3 sample.py tasks.json <results folder> <k> <out folder> [--no-pass]
--no-pass leaves out the pass riders (and so the Pass Rider tasks).
Scores many seeded random subsets and keeps the best one:
- how often they ride, comfort with apps and pass riders in the same proportions as all 60;
- every version of every task tried by at least one tester, and as evenly as possible.
Writes <out folder>/<n> links to the chosen testers' folders, so aggregate.py can read them."""
import json, os, sys, random, collections
meta = json.load(open(sys.argv[1])); res, k, out = sys.argv[2], int(sys.argv[3]), sys.argv[4]
P = meta['personas']; T = [t for t in meta['tasks'] if t['variants']]
S = {n: json.load(open(os.path.join(res, str(n), 'state.json'))) for n in range(1, len(P) + 1)}
NOPASS = '--no-pass' in sys.argv
POOL = [n for n in S if not (NOPASS and P[n - 1][4])]
N = len(POOL)
def trait_counts(ids):
    c = collections.Counter()
    for n in ids:
        p = P[n - 1]; c['rides:' + p[1]] += 1; c['tech:' + p[2]] += 1; c['pass:' + str(p[4])] += 1
    return c
full = trait_counts(POOL)
def score(ids):
    c = trait_counts(ids); s = 0.0
    for key, v in full.items():
        if NOPASS and key.startswith('pass'): continue
        s += abs(c[key] - v * k / N) * 3
    for t in T:
        seen = collections.Counter(S[n]['tasks'][t['id']].get('v') for n in ids if t['id'] in S[n]['tasks'])
        if NOPASS and t['only'] == 'pass': continue
        if t['only'] == 'pass' and not any(t['id'] in S[n]['tasks'] for n in ids): s += 60; continue
        vs = [v['id'] for v in t['variants']]
        s += 20 * sum(1 for v in vs if seen[v] == 0)
        if t['only'] != 'pass': s += max(seen[v] for v in vs) - min(seen[v] for v in vs)
    return s
rng = random.Random(15); best = None
for _ in range(200000):
    ids = sorted(rng.sample(POOL, k)); sc = score(ids)
    if best is None or sc < best[0]: best = (sc, ids)
print('score', best[0], 'testers', best[1])
print(dict(trait_counts(best[1])))
os.makedirs(out, exist_ok=True)
for n in best[1]:
    dst = os.path.join(out, str(n))
    if not os.path.exists(dst): os.symlink(os.path.abspath(os.path.join(res, str(n))), dst)
json.dump(best[1], open(os.path.join(out, 'chosen.json'), 'w'))

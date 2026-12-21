#!/usr/bin/env python3
"""Aggregates the simulated run: reads <results>/<n>/state.json and writes CSV files to <out>.
usage: node tasks-json.cjs > tasks.json; python3 aggregate.py tasks.json <results> <out>"""
import json, sys, os, csv, statistics as st
meta = json.load(open(sys.argv[1])); res, out = sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
T = meta['tasks']; P = meta['personas']
S = []
for n in range(1, len(P) + 1):
    f = os.path.join(res, str(n), 'state.json')
    if os.path.exists(f):
        s = json.load(open(f))
        if s.get('closed'): S.append(s)
def pct(a, b): return round(100 * a / b, 1) if b else None
def w(name, cols, rows):
    with open(os.path.join(out, name), 'w', newline='') as fh:
        c = csv.writer(fh); c.writerow(cols); c.writerows(rows)
    print(name, len(rows))
trows, qrows, prows, nrows = [], [], [], []
for t in T:
    recs = [(s, s['tasks'][t['id']]) for s in S if t['id'] in s['tasks']]
    if not recs: continue
    if t['kind'] == 'pick':
        q = t['qs'][0]
        for i, o in enumerate(q['opts']):
            k = sum(1 for s, r in recs if r['a'].get('pick') == i)
            prows.append([t['id'], t['item'], t['part'], o, k, len(recs), pct(k, len(recs))])
    else:
        for v in t['variants']:
            rv = [(s, r) for s, r in recs if r.get('v') == v['id']]
            if not rv: continue
            n = len(rv); do = t['kind'] == 'do'
            ok = sum(1 for s, r in rv if r.get('ok')); gave = sum(1 for s, r in rv if r.get('gave'))
            ease = [r['a']['ease'] for s, r in rv if isinstance(r['a'].get('ease'), int)]
            right = tot = 0
            for q in t['qs']:
                if q['type'] not in ('choice', 'ease') or (q['only'] and v['id'] not in q['only']): continue
                ans = [r['a'].get(q['id']) for s, r in rv]
                if q['type'] == 'ease':
                    vals = [a for a in ans if isinstance(a, int)]
                    if q['id'] != 'ease' and vals:
                        qrows.append([t['id'], t['item'], v['label'], q['q'], 'Average rating (1 to 5)', '', round(st.mean(vals), 2), n, ''])
                    continue
                for i, o in enumerate(q['opts']):
                    k = sum(1 for a in ans if a == i)
                    qrows.append([t['id'], t['item'], v['label'], q['q'], o, 'yes' if q['correct'] == i else ('' if q['correct'] is not None else 'n/a'), k, n, pct(k, n)])
                if q['correct'] is not None:
                    right += sum(1 for a in ans if a == q['correct']); tot += n
            trows.append([t['id'], t['item'], 'Results page' if t['part'] == 'R' else 'Fare selection', t['stories'], 'Do' if do else 'Look', v['label'], n,
                          pct(ok, n) if do else '', pct(gave, n) if do else '', st.median([r['steps'] for s, r in rv]) if do else '',
                          pct(right, tot) if tot else '', round(st.mean(ease), 2) if ease else ''])
    for s, r in recs:
        if r.get('note'):
            lab = next((v['label'] for v in t['variants'] if v['id'] == r.get('v')), '')
            nrows.append([s['n'], t['id'], t['item'], lab, r['note']])
        for q in t['qs']:
            if q['type'] == 'text' and r['a'].get(q['id']):
                nrows.append([s['n'], t['id'], t['item'], q['q'], r['a'][q['id']]])
w('tasks.csv', ['task', 'item', 'part', 'stories', 'kind', 'version', 'testers', 'success_pct', 'gave_up_pct', 'median_steps', 'right_answer_pct', 'ease_avg'], trows)
w('answers.csv', ['task', 'item', 'version', 'question', 'answer', 'right_answer', 'count', 'testers', 'pct'], qrows)
w('preferences.csv', ['task', 'item', 'part', 'option', 'count', 'testers', 'pct'], prows)
w('notes.csv', ['tester', 'task', 'item', 'context', 'note'], nrows)
erows = []
for s in S:
    p = P[s['n'] - 1]; do = [r for r in s['tasks'].values() if r['kind'] == 'do']
    erows.append([s['n'], p[0], p[1], p[2], p[3], 'yes' if p[4] else 'no', s['overall']['conf'], sum(1 for r in do if r.get('ok')), len(do),
                  pct(sum(1 for r in do if r.get('ok')), len(do)), s['overall']['change'], s['overall']['best']])
w('testers.csv', ['tester', 'persona', 'rides', 'tech_comfort', 'patience', 'pass_rider', 'confidence', 'tasks_done', 'tasks_tried', 'success_pct', 'would_change', 'worked_best'], erows)

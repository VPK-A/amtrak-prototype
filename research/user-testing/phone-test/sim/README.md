# Simulated run of the phone test

60 AI agents each played an invented Moynihan Train Hall traveler (`personas.cjs`) and took the whole test.
`sim.cjs` plays the moderator: it reads the script (`../tasks.js`), opens the real test prototype (`../out/proto.html`) at phone size,
shows the agent a screenshot and a list of what can be tapped, takes one action at a time, and records success with the same checks as the real test.

- `node sim.cjs brief <n>` starts tester n; the output of each command says what to run next. `SIM_OUT` sets the results folder.
- `node tasks-json.cjs > tasks.json; python3 aggregate.py tasks.json <results folder> results` writes the CSV files in `results/`.
- Versions are assigned in balanced numbers (not by hash, as in the real test). Steps replace time.

These are not people. The agents almost never fail a task and agree with each other far more than people do.
Use the results as a dry run of the script and a source of hunches, not as evidence for a design decision.
Simulated answers are kept out of the real test's response store.

## 15-tester sample

`python3 sample.py tasks.json <results folder> 15 <out folder> --no-pass` picks 15 of the 51 non-pass-rider testers that keep the full run's mix
of how often they ride and comfort with apps, with every version of every task tried by at least one. Pass riders, and so the Pass Rider tasks, are left out. The chosen testers are in
`results-15/chosen.json`; run `aggregate.py` on the out folder to get `results-15/`.

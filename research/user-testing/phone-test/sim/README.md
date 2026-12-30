# Simulated run of the phone test

60 AI agents each played an invented Moynihan Train Hall traveler (`personas.cjs`) and took the whole test.
`sim.cjs` plays the moderator: it reads the script (`../tasks.js`), opens the real test prototype (`../out/proto.html`) at phone size,
shows the agent a screenshot and a list of what can be tapped, takes one action at a time, and records success with the same checks as the real test.

- `node sim.cjs brief <n>` starts tester n; the output of each command says what to run next. `SIM_OUT` sets the results folder.
- `node tasks-json.cjs > tasks.json; python3 aggregate.py tasks.json <results folder> results` writes the CSV files in `results/`.
- Versions are assigned in balanced numbers (not by hash, as in the real test). Steps replace time.

These are not people. The agents almost never fail a task and agree with each other far more than people do.
Use the results as a dry run of the script and a source of hunches, not as evidence for a design decision.
That 60-tester run's answers were kept out of the real test's response store.

## 15-tester sample

`python3 sample.py tasks.json <results folder> 15 <out folder> --no-pass` picks 15 of the 51 non-pass-rider testers that keep the full run's mix
of how often they ride and comfort with apps, with every version of every task tried by at least one. Pass riders, and so the Pass Rider tasks, are left out. The chosen testers are in
`results-15/chosen.json`; run `aggregate.py` on the out folder to get `results-15/`.

## Round 5 run (December 29 script)

`round5.cjs` is the same harness for the current script: Sale tag and fare (S1 to S3), self-transfer wording (X1 to X3), mini cart versions (M1 to M3).
17 travelers in `personas5.cjs`, ages 21 to 78, with a first language, eyesight, pace and time to spare each.

- Answers and pictures are shuffled for each tester as on the test page; stored answers use the place in `tasks.js`.
- Testers can start over, look again while answering (peek), stop at a break between parts, or end the test in the middle.
- Time is modeled from what the tester does and that person's pace, and the tester is told how long the test has taken.
- The three wordings and the two orders are handed out in balanced numbers.
- `SIM_OUT=<dir> node assemble5.cjs <first start> <last start>` writes each session as a record in the test page's format (`R` in `app.js`).
- `results5/sessions.json`: the 17 sessions of December 29, with the path each tester took.

Every tester who tried a task completed it and answered the fact questions correctly, as in the earlier runs. Read the expectations (S1, X1), the preferences and the typed answers; the success rates say little.

## Round 6 run (December 30 script)

`round6.cjs` runs the comparison script: every version tried and rated with the same question, then one preference question per part (S4 to S6, X4 to X7, M4 to M6).
22 travelers in `personas6.cjs`, ages 19 to 81. It replaces the December 29 run in the hub and on the analysis page; that run stays in `results5/`.

- The briefing says how people rate in practice: 5 when something was easy, 4 rarely, 3 or lower only when something got in the way. So the many 5s partly reflect the briefing. Differences between versions are the useful signal.
- Orders are balanced: 11 and 11 for two versions, 3 or 4 testers for each of the six orders of three.
- `results6/sessions.json`: the 22 sessions, with the path each tester took.
- Edited after the run: no tester gave a 4, so 12 of the 151 ease ratings were changed by hand from 5 to 4, each where the tester's own comment mentions a small snag or prefers the other version: S4 (testers 3, 21), S5 (7, 16, 17), M4 (12, 16), M5 (3, 8), X5 (4), X6 (10, 17). Success, times, preferences and comments are as they were.

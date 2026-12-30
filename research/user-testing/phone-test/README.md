# Phone user test

A self-guided test page that runs the working prototype in a frame, one task at a time, and records success, time and answers. A small test-only layer (`study.js`) adds the sample trains and the versions being compared; everything else is the current prototype.

## What the test covers (from December 30)

About 10 minutes, ten tasks in three parts. Each part compares versions of one thing and has the same shape: do the same task on every version, answer one usability question after each (the same words every time, 1 to 5), then see the versions side by side and answer one preference question. Sale runs first, because the other parts show Sale fares too. Self-transfer and Mini cart follow in either order.

| Part | Versions | Usability question | Preference |
| --- | --- | --- | --- |
| Sale tag (S4 to S6) | V1 “Sale” (the design), V2 “Sale fare” (test only, after “Sale fare available” in NMA-755) | How easy was it to understand what was on sale? | Which would you rather see when you book? |
| Self-transfer wording (X4 to X7) | Figma 1088:137027: V1 “Self-transfer”, V2 “Between stations”, V3 “Change stations” | How easy was it to understand how you get from the bus to the train? | The same |
| Mini cart versions (M4 to M6) | Figma 1088:123184: V1 opens from the trip total, V2 opens from the total savings | How easy was it to see your total and what each discount took off? | The same |

- Versions come in every possible order, picked by the tester's id (`swap` in `tasks.js`).
- Read ease with the usual pattern in mind: people give an easy task a 5 and rarely use 4, so a mean near 5 is normal and any group of 3s matters.
- Screens and content follow the Figma section “User Testing” (1110:40203). Both trips with a transfer carry the label, as in the frames; the questions are about the 12:20 pm trip.
- All three wordings say “1hr 10min walk” in Trip details, so the time does not sway the comparison.
- The list stays in time order, so the overnight 9:40 pm trip is last; the frames show it first.
- Fare selection opens with the lowest fare selected, as in the frames. The prototype itself opens with no fare selected.
- The mini cart amounts come from the prototype’s own rules: two travelers, military and senior discounts and a 10% promo code. 10:35 am: $70 to $55. 2:15 pm: $96 to $77.
- “Done” turns green only when the tester has had the answer on screen: the Sale fare’s cancellation rule (S4, S5), the transfer line of the 12:20 pm trip (X4 to X6), an open mini cart (M4, M5).
- Answers, and the pictures in the preference tasks, are shown in a different order for each tester. “Not sure” is always last. Answers are stored by their place in `tasks.js`, so the hub adds them up correctly.
- **Start over** puts the app back to the start of the task. The hub shows how many testers used it. **End test** saves the answers so far and opens the thank-you screen.
- Points and the price note are hidden on the Washington list, as in the Figma frames. Fare selection shows no discount tag (the prototype has none either), and the class list is left out because the class card already says it.

## Results

The thank-you screen has **Submit results**, which sends the answers to the user feedback hub: the same artifact, link ending in `#hub`, open to its editors. It lists the testers, then each design with success, understanding, ease, time and answers, then the comments. Names, cities, verdicts, team notes and the team summary can be edited.

Earlier rounds stay in the hub, marked “earlier round”. Their tasks stay in `tasks.js`, marked `retired`; do not delete or reorder them, or older answer codes can no longer be read. `retired: 2` marks the tasks that were still running when the December 18 to 23 round ended. The first script of this round (S1 to S3, X1 to X3, M1 to M3, December 29) was replaced the next day; its tasks are retired too. Each round has its own tester key (`RID` in `app.js`), so someone who took an earlier round gets a new id.

## Files

- `tasks.js`: the script (tasks, versions, set-ups, success checks, questions)
- `app.js`, `body.html`, `shell.css`: the test page
- `study.js`, `study.css`: the test-only layer (sample trains, self-transfer wording, choice of mini cart)
- `bridge.js`: sets up each task in the prototype and reports what the tester does to the test page
- `img/`: pictures for the preference tasks. This round uses `sx-*.png` and `mc5-*.png`; the others belong to earlier rounds
- `figlayer*.js`, `figlayer*.css`: the layers of the earlier rounds. No longer built in; kept for reference
- `build.py [artifact-url]`: writes `out/` (not committed). Run `npm run build:standalone` in the repository root first

Artifact: https://claude.ai/artifact/MQBFm5yw9qoQqxyhUaimcs (`out/index.html` with `out/proto.html` and `img/` as supporting files).
Plan and script: https://claude.ai/artifact/AyvVfDTk2f62KwA4ES3S2t

## QR code and the Claude app

The QR code's link ends in `#no_universal_links`. claude.ai's iPhone link rules keep links with that ending in the browser, so testers who have the Claude app still get the test in Safari. The test ignores the ending. Android has no such rule: if the app opens there, choose the browser from the link's long-press menu.


## Versions

Each design's version is picked from the tester's session id with a mixed hash (`split` in `app.js`), so the version of one design is independent of the others. Before December 23 the versions were tied: full-scroll Coach always came with fares inside the room.

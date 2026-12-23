# Phone user test (Sprint 5 and 6 designs)

A self-guided test page that runs the working prototype in a frame, one task at a time, and records success, time and answers. A test-only layer restyles the prototype to match the Figma designs and adds the layout options being compared. Testers are split across the layout variants of each design.

Scope: the designs in two Figma sections of the Sprint 5 and 6 file: “User testing screens” (node 3287:187992) for the main test, and “Discount Exploration” (node 3371:178812) for the optional part. The versions of each design match the sub-sections there:

| Part | Design | Versions in the test |
| --- | --- | --- |
| Results | Canceled and sold-out trains | 2: in the list at their time, at the bottom (preference question only) |
| Results | Trip details: self-transfer | 1 (the 4:05 pm two-train trip is marked “Self-transfer required”) |
| Fare selection | Coach | 2: full scroll, fares side by side (a carousel: one fare per step, Previous and Next with 44px targets that disable at the ends, "Fare 1 of 3" announced as it moves, arrow keys between fares; updated December 23, after the 20 sessions in the hub). Every tester tries both, in either order, and is asked to look through all the fares; then a preference question. No recall questions |
| Fare selection | Private room | 2: full scroll, fares inside the selected room. Every tester tries both, in either order; then a preference question. No recall questions |
| Discounts (optional) | Traveler screen | The tester adds a senior to 2 adults and a child (Disability discount on Traveler 1) |
| Discounts (optional) | Card labels | 2 wordings on each train card: named (“Senior discount will be applied +2”) and general (“Your discounts will be applied in your cart”); then a preference question |
| Discounts (optional) | Sale tag and Sale fare (D7) | The tester goes from the Sale tag on the train list to the Sale fare; questions on what the tag means and how to get the price |
| Discounts (optional) | Mini cart (D8i, D8d) | Every tester tries both, in either order: simple strikethrough (10:35 am train) and savings drawer (2:15 pm train). The drawer starts closed and opens on a tap; the hub shows how many testers opened it on their own. Same questions after each |
| Discounts (optional) | How the Sale fare and discounts connect (D9) | The tester opens the drawer to find what one traveler pays; questions on the crossed-out price and what “Total savings” covers |
| Discounts (optional) | Mini cart preference (D10) | A or B; tapping B opens and closes it |

The main parts (Results, Fare selection) run in either order. The Discounts part is optional: it is offered after the main parts and the tester can finish instead.

The welcome screen has a second button that skips straight to the optional Discounts part. In the test, the app sits 8px under the task box: the room the app leaves for a phone status bar is dropped (`figlayer3.css`).

The welcome screen asks for a first name and a city, both optional. The thank-you screen has **Submit results**, which sends the finished results to the user feedback hub. The hub is the results view of the same artifact (the artifact link ending in `#hub`, or “Open the feedback hub” on the welcome screen), open to editors of the artifact: a list of testers with name, city and status, then the results table and comments. The hub is editable: tester first names and cities, removing a tester, a team verdict that overrides the computed one for each design, team notes per design, and a team summary. The owner's edits are stored in the artifact's data (`responses/_hub` and the tester's `responses` document) and shown to editors. Editors' own edits stay in their browser, because the data rules let only the owner write other people's documents, and those rules cannot be loosened while the artifact is shared publicly. Answers are still saved as the tester goes, so someone who leaves without submitting shows in the hub as not submitted.

Every task and question screen has **End test** for a tester who has to leave: a second tap confirms, the answers so far are saved, and the thank-you screen opens.

On fare selection, Continue is never disabled: tapped without a valid fare, it shows an error banner under the header (“Choose a fare before you continue.”, or “Choose a room and a fare before you continue.”). The 10:35 am train offers a private room on fare selection so all three classes show there; its results card keeps the two classes in the design.

Not in the test anymore: station alerts, trip details except the self-transfer, Compare classes, the price explanation popup, the info and offline toasts (the whole Messages part), the “Savings will be applied in your cart” card label and the stepped (Aitac) fare design (removed December 23). Those entries stay in `tasks.js`, marked `retired`, so the hub still shows the answers it has and older answer codes can be read; do not delete or reorder them. Also gone: the Compare fares task and the question about a preselected fare (removed in the script doc), the tasks removed in the script doc (reading one alert, finding the price explanation, filters that match no trains), Discount language in the main flow (moved to the optional part), Prices explained B, the “Clear all filters” version, Compare classes A, Pass Rider pricing, and the guided, expand, compare and room-first fare layouts. Their code stays in the test layer, unused.

The discount part uses the travelers on the Figma traveler screen: 2 adults, 1 senior and 1 child, with a Disability discount on Traveler 1. That is a senior discount and 2 others, so the named card label reads “Senior discount will be applied +2”. In the first task the tester adds the senior. The mini cart shows the same travelers: $140.00 before savings, $115.50 after on the 10:35 am train, and $112.00 and $92.40 on the 2:15 pm train. “Total savings” holds only the traveler discounts taken off the Sale fare; the drop from a higher fare to Sale is not in it.

Fare selection opens with only the class of service chosen: no room and no fare is selected, and Continue waits for a fare. This is a test-layer setting (`FIG.start = 'class'`); the prototype itself still opens with the lowest fare selected (NMA-1772).

- `tasks.js`: the script (tasks, variants, presets, success checks, questions)
- `app.js`, `body.html`, `shell.css`: the test page
- `figlayer.js`, `figlayer.css`: the test-only layer on the prototype (alert layouts, canceled and sold-out card positions, fare selection layouts with Select and Selected buttons, Compare fares).
- `figlayer2.js`, `figlayer2.css`: the alternative designs added to the Figma section (price guide, clear filters, Pass Rider tabs, compare classes, trip details, and the styles for the new fare layouts). It also adds the sample stops between New York and Boston. It is appended only to the test build; `prototypes/sprint4` is unchanged
- `figlayer3.js`, `figlayer3.css`: the December additions (a toast that stays up in either place, the mini cart with savings, amenities as a list). The stepped fare design and the self-transfer flag are in `figlayer.js`
- `bridge.js`: sets up each task in the prototype and reports what the tester does to the test page
- `img/`: screenshots of the prototype layouts for the side-by-side preference tasks
- `build.py [artifact-url]`: writes `out/index.html`, `out/proto.html`, `out/img/` and `out/test.html` for local preview (not committed). Run `npm run build:standalone` in `prototypes/sprint4` first

Artifact: https://claude.ai/artifact/MQBFm5yw9qoQqxyhUaimcs (publish `out/index.html` with `out/proto.html` and `img/` as supporting files).
Plan and script: https://claude.ai/artifact/AyvVfDTk2f62KwA4ES3S2t

## QR code and the Claude app

The QR code's link ends in `#no_universal_links`. claude.ai's iPhone link rules keep links with that ending in the browser, so testers who have the Claude app still get the test in Safari. The test ignores the ending. Android has no such rule: if the app opens there, choose the browser from the link's long-press menu.


## Versions

Each design's version is picked from the tester's session id with a mixed hash (`split` in `app.js`), so the version of one design is independent of the others. Before December 23 the versions were tied: full-scroll Coach always came with fares inside the room.

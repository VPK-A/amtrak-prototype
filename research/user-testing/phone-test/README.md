# Phone user test (Sprint 5 and 6 designs)

A self-guided test page that runs the working prototype in a frame, one task at a time, and records success, time and answers. A test-only layer restyles the prototype to match the Figma designs and adds the layout options being compared. Testers are split across the layout variants of each design.

Scope: the designs in two Figma sections of the Sprint 5 and 6 file: “User testing screens” (node 3287:187992) for the main test, and “Discount Exploration” (node 3371:178812) for the optional part. The versions of each design match the sub-sections there:

| Part | Design | Versions in the test |
| --- | --- | --- |
| Results | Service or station alerts | 3: V1 one alert open with an arrow below, V2 one alert open with a “More trip alerts” row, V3 all alerts closed behind a “Trip alerts” row |
| Results | Canceled and sold-out trains | 2: in the list at their time, at the bottom (preference question only) |
| Results | Prices explained | 2: original popup, A price guide popup (preference question only) |
| Results | Trip details: route and amenities | 2: amenities that open and close, amenities listed with descriptions |
| Results | Trip details: self-transfer | 1 (the 4:05 pm two-train trip is marked “Self-transfer required”) |
| Results | Compare classes | 1 |
| Fare selection | Coach | 3: full scroll, fares side by side, stepped (Aitac reference); then a preference question across the 3 |
| Fare selection | Private room | 3: the same three designs; then a preference question |
| Messages | Info toast | 1: blue toast in its normal place, 24px above the drawer |
| Messages | Offline toast | 2: above the drawer, under the header; then a preference question |
| Discounts (optional) | Traveler screen | The tester adds a senior to 2 adults and a child (Disability discount on Traveler 1) |
| Discounts (optional) | Card labels | 3 wordings on each train card; then a preference question |
| Discounts (optional) | Mini cart | 2: 01 Inline savings, 02 Savings breakdown; then a preference question across inline, collapsed and expanded |
| Discounts (optional) | Sale tag, discounts across the flow | Questions on the fare selection screen |

- Screens and content follow the Figma section “User Testing” (1110:40203). Both trips with a transfer carry the label, as in the frames; the questions are about the 12:20 pm trip.
- All three wordings say “1hr 10min walk” in Trip details, so the time does not sway the comparison.
- The list stays in time order, so the overnight 9:40 pm trip is last; the frames show it first.
- Fare selection opens with the lowest fare selected, as in the frames. The prototype itself opens with no fare selected.
- The mini cart amounts come from the prototype’s own rules: two travelers, military and senior discounts and a 10% promo code. 10:35 am: $70 to $55. 2:15 pm: $96 to $77.
- “Done” turns green only when the tester has had the answer on screen: the Sale fare’s cancellation rule (S2), a fare with a full refund (S3), the transfer line of the 12:20 pm trip (X2), an open mini cart (M1, M2).
- Answers, and the pictures in the two preference tasks, are shown in a different order for each tester. “Not sure” is always last. Answers are stored by their place in `tasks.js`, so the hub adds them up correctly.
- **Start over** puts the app back to the start of the task. The hub shows how many testers used it. **End test** saves the answers so far and opens the thank-you screen.
- Points and the price note are hidden on the Washington list, as in the Figma frames. Fare selection shows no discount tag (the prototype has none either), and the class list is left out because the class card already says it.

The welcome screen has a second button that skips straight to the optional Discounts part. In the test, the app sits 8px under the task box: the room the app leaves for a phone status bar is dropped (`figlayer3.css`).

The welcome screen asks for a first name and a city, both optional. The thank-you screen has **Submit results**, which sends the finished results to the user feedback hub. The hub is the results view of the same artifact (the artifact link ending in `#hub`, or “Open the feedback hub” on the welcome screen), open to editors of the artifact: a list of testers with name, city and status, then the results table and comments. The hub is editable: tester first names and cities, removing a tester, a team verdict that overrides the computed one for each design, team notes per design, and a team summary. The owner's edits are stored in the artifact's data (`responses/_hub` and the tester's `responses` document) and shown to editors. Editors' own edits stay in their browser, because the data rules let only the owner write other people's documents, and those rules cannot be loosened while the artifact is shared publicly. Answers are still saved as the tester goes, so someone who leaves without submitting shows in the hub as not submitted.

Every task and question screen has **End test** for a tester who has to leave: a second tap confirms, the answers so far are saved, and the thank-you screen opens.

On fare selection, Continue is never disabled: tapped without a valid fare, it shows an error banner under the header (“Choose a fare before you continue.”, or “Choose a room and a fare before you continue.”). The 10:35 am train offers a private room on fare selection so all three classes show there; its results card keeps the two classes in the design.

Not in the test anymore: the Compare fares task and the question about a preselected fare (removed in the script doc), the tasks removed in the script doc (reading one alert, finding the price explanation, filters that match no trains), Discount language in the main flow (moved to the optional part), Prices explained B, the “Clear all filters” version, Compare classes A, Pass Rider pricing, and the guided, expand, compare and room-first fare layouts. Their code stays in the test layer, unused.

The discount part uses the travelers on the Figma traveler screen: 2 adults, 1 senior and 1 child, with a Disability discount on Traveler 1. That is a senior discount and 2 others, so the named card label reads “Senior discount will be applied +2”. In the first task the tester adds the senior. The mini cart shows the same travelers: $140.00 before savings, $115.50 after.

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

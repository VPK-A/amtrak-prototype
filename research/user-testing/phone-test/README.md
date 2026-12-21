# Phone user test (Sprint 5 and 6 designs)

A self-guided test page that runs the working prototype in a frame, one task at a time, and records success, time and answers. A test-only layer restyles the prototype to match the Figma designs and adds the layout options being compared. Testers are split across the layout variants of each design.

Scope: only the designs in the Figma section “User testing screens” (Sprint 5 and 6 file, node 3287:187992). The versions of each design match the sub-sections there:

| Design | Versions in the test |
| --- | --- |
| Service or station alerts | 3: V1 one alert open with an arrow below, V2 one alert open with a “More trip alerts” row, V3 all alerts closed behind a “Trip alerts” row |
| Canceled and sold-out trains | 2: in the list at their time, at the bottom (preference question only; the look task R4 was removed from the script) |
| Discount language | 3: the current line, and two general lines on each card |
| Prices explained | 3: original, A price guide popup, B pricing details in the page |
| No trains match your filters | 2: original, A “Clear all filters” button |
| Pass Rider pricing | 3: original table, A by travel type, B by departure time |
| Compare classes | 2: original, A benefits first |
| Trip details | 2: original, B expandable sections |
| Fare selection, Coach | 5: full scroll, side by side, A guided steps, B expand a fare, C tap a fare to compare |
| Fare selection, private room | 4: full scroll, fares inside the room, A guided steps, D choose a room, then a fare |

Designs greyed out in the Figma section are not in the test: Compare classes B (compare by benefit) and Trip details C, D and E. Their code stays in the test layer, unused.

Fare selection opens with only the class of service chosen: no room and no fare is selected, and Continue waits for a fare. This is a test-layer setting (`FIG.start = 'class'`); the prototype itself still opens with the lowest fare selected (NMA-1772).

- `tasks.js`: the script (tasks, variants, presets, success checks, questions)
- `app.js`, `body.html`, `shell.css`: the test page
- `figlayer.js`, `figlayer.css`: the test-only layer on the prototype (alert layouts, canceled and sold-out card positions, fare selection layouts with Select and Selected buttons, Compare fares).
- `figlayer2.js`, `figlayer2.css`: the alternative designs added to the Figma section (price guide, clear filters, Pass Rider tabs, compare classes, trip details, and the styles for the new fare layouts). It also adds the sample stops between New York and Boston. It is appended only to the test build; `prototypes/sprint4` is unchanged
- `bridge.js`: sets up each task in the prototype and reports what the tester does to the test page
- `img/`: screenshots of the prototype layouts for the side-by-side preference tasks
- `build.py [artifact-url]`: writes `out/index.html`, `out/proto.html`, `out/img/` and `out/test.html` for local preview (not committed). Run `npm run build:standalone` in `prototypes/sprint4` first

Artifact: https://claude.ai/artifact/MQBFm5yw9qoQqxyhUaimcs (publish `out/index.html` with `out/proto.html` and `img/` as supporting files).
Plan and script: https://claude.ai/artifact/AyvVfDTk2f62KwA4ES3S2t

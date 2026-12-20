# Phone user test (Sprint 5 and 6 designs)

A self-guided test page that runs the working prototype in a frame, one task at a time, and records success, time and answers. A test-only layer restyles the prototype to match the Figma designs and adds the layout options being compared. Testers are split across the layout variants of each design.

Scope: only the designs in the Figma section “User testing screens” (Sprint 5 and 6 file, node 3287:187992): service or station alerts (2 layouts), canceled and sold-out trains (2 positions), discount language (3 versions: the current line, a general line on each card, one general message above the list), prices explained, trip details, no trains match your filters, compare classes, Pass Rider pricing, and fare selection for Coach and private room (full scroll and side by side).

- `tasks.js`: the script (tasks, variants, presets, success checks, questions)
- `app.js`, `body.html`, `shell.css`: the test page
- `figlayer.js`, `figlayer.css`: the test-only layer on the prototype (alert layouts, canceled and sold-out card positions, fare selection layouts with Select and Selected buttons, Compare fares). It is appended only to the test build; `prototypes/sprint4` is unchanged
- `bridge.js`: sets up each task in the prototype and reports what the tester does to the test page
- `img/`: screenshots of the prototype layouts for the side-by-side preference tasks
- `build.py [artifact-url]`: writes `out/index.html`, `out/proto.html`, `out/img/` and `out/test.html` for local preview (not committed). Run `npm run build:standalone` in `prototypes/sprint4` first

Artifact: https://claude.ai/artifact/MQBFm5yw9qoQqxyhUaimcs (publish `out/index.html` with `out/proto.html` and `img/` as supporting files).
Plan and script: https://claude.ai/artifact/AyvVfDTk2f62KwA4ES3S2t

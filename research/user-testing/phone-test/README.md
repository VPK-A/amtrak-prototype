# Phone user test (Sprint 5 and 6 designs)

A self-guided test page that shows exported Figma design screens one task at a time and records success, taps, time and answers. Testers are split across the layout variants of each design.

- `tasks.js`: the script (tasks, variants, hotspots, questions)
- `app.js`, `body.html`, `shell.css`: the test page
- `img/`: the design screens, 390 px wide, exported from the Figma file (Sprint 5 screens, Sprint 6 screens, Trip Card Updates)
- `build.py [artifact-url]`: writes `out/index.html`, `out/img/` and `out/test.html` for local preview (not committed)

Hotspot rectangles in `tasks.js` are `[x, y, width, height]` in image pixels.

Artifact: https://claude.ai/artifact/MQBFm5yw9qoQqxyhUaimcs (publish `out/index.html` with `img/` as supporting files).
Plan and script: https://claude.ai/artifact/AyvVfDTk2f62KwA4ES3S2t

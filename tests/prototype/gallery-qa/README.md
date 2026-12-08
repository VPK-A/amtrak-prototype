# Master gallery QA

Compares the prototype with the Figma "Screen gallery" (node 9539:101094), iPhone portrait, light.

- `qa.cjs [codes]`: screenshots each prototype state and diffs it against `figma/<code>.png` (a 390px-wide render of
  the gallery screen, fetched with the Figma MCP `get_screenshot`). A pixel counts as different only when nothing
  within 1px matches; the status bar is ignored. Writes `out/<code>.cmp.png` (Figma, prototype, difference).
- `qt.cjs [codes]`: checks each text's position against `pos.json` (text, x, top, height from Figma); reports
  anything more than 1px away.
- `tree.cjs CODE 'selector' [depth] [height]`: prints the prototype's box tree for tuning.
- `setups.cjs`: how each gallery screen is reached in the prototype. Add a line per screen.

The Figma renders aren't stored in the repository.

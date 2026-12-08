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

## Toasts and alerts (pass 2)

`setups.cjs` now also covers every gallery screen that shows a Toast Notification or an Alert
(FF.17, FF.21, FF.22, ST.6, ST.7, ST.9, ST.19 to ST.21, TR.24, TR.28, TR.29, AS.14, PF.2, PF.3, PF.6, PF.9 to PF.11,
ED.6, ED.7, ED.13, ED.15, ED.20, DS.2, DS.4, RL.3, PA.5).

- `tm.cjs CODE...` prints the toast box, the Button Group top and every alert box in device coordinates, to check
  against the gallery numbers: toast 350 wide at x=20, 40 high (45 with two lines), 24px above the Button Group or the
  bottom edge; alert 350 wide at x=20, y=120 on New booking and Select station, y=124 on pushed pages.
- `crop.cjs out.png CODE:y0:y1 ...` stacks gallery and prototype crops; `sheet.cjs dir out.png CODE...` makes a contact sheet.

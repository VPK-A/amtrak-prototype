
## Accommodations layout (Figma 1142:86696; before that 1025:73038 and 744:111753)

- The screen is titled "Fare selection". The trip sits in a white band under the header, then Pay with points, the price note, and one card with "Choose class of service", "Choose a bundle" (multi-segment) and "Choose a fare" or "Choose a room type". What the class includes sits under the class tabs.
- Seats: fares stack in one column. Each fare is a card with its name and price, a checklist, "Baggage allowance" as its own group, and a Select / Selected button. The card is one radio in a group; the button only shows its state.
- Rooms: each room type is a card. The selected room opens to its fares, side by side, with a pager (1/4). The place in the row is kept when a fare is chosen. No room or room bundle is chosen for the customer; Continue asks for one.
- No discount tag on this screen, in the prototype or the phone test: the mini cart shows the discounts (user, 2026-12-29).
- No Details link and no traveler line on this screen, as in the Figma. The train row still opens Trip details; both are still there for screen readers. NMA-1712 AC#2 and AC#3 ask for them, so that story needs a note.
- Not in the Figma, kept for the stories: notices, the room price note for 2 or more travelers, and the price footer.
- Low inventory ("2 left at this price") shows on the class tab only, in link blue as in the Figma tab; not on a room, a fare or a seat (user, 2026-12-29). NMA-762 and NMA-1715 AC#2 mention the fare and the room type, so those stories need a note.
- Colors were checked against Figma 1142:86696 and the Fare Selection components (ADS_NextGen 3508:1941): three differences fixed (the tab's low-inventory line, the pager's disabled arrow, the sold-out tab's label size).
- A sale on a room belongs to the room type (`roomSale` on the trip), so the Sale tag sits on that room.
- Changed with the layout: the X closes the booking (design decision, 2026-12-28), so Revise search (NMA-1815) is reached with Back, from the results header; the points switch moved from the footer to the top.

## Bundles (Figma nsTlYekW8eVXCRex2ijXuK, section 3677:39798)

- Seat bundles: the class on every train, what the class includes, each train's seat, then the fares in one column. Bundle names keep the room product names capitalized, as Amtrak does: "Family Room bundle", "Roomette & Bedroom bundle" (`s5BunTitle`). When the class is sold out on a train, Coach fills in there and the card says so.
- Room bundles: one card per room type, with the fares inside the selected card. Two room types are mixed only when no type is left on every train. Rooms and seats are never mixed (design decision, 2026-12-28). NMA-1713 AC#4 still allows "Roomette in the first segment, Coach in the second", so that story needs a note.
- Seating level (NMA-1716) sits under the class, on double-decker trains only. The helper text and the "Upper or lower level?" link cover AC#6.
- Footer on Fare selection: "Trip total", whole dollars, Continue at full width.
- Review control "Bundles (Sprint 6)": same class or room on every train, Business sold out on one train, no same room left, rooms sold out on one train.
- Sample trip t11 now ends on the Cardinal, so every train on it has rooms.

## Layout and motion fixes (2026-12-29)

- Select station: the pinned header ends with the tabs; Clear stations scrolls under it; the search field moves in one motion when search opens or closes; it keeps a gap under the tabs while pinned; nothing shows below the keyboard; pinned section headers are opaque in dark.
- Fare selection: spacing follows the Figma Fare Selection component (section heading 20px below the rule, content at 41px, 16px sides, 24px rows). Station names wrap. The carousel arrows turn off at the ends and hide when every fare fits.
- Choosing a room or room bundle keeps the tapped card in place, then glides it up (`s7Hold`).
- One header height (62px) from the results through seats, on iPhone and iPad.
- `tests/prototype/layout-glitches.cjs` covers these; `fare-figma.cjs` checks Fare selection against Figma 1142:86696.

## Discount rounding (2026-12-29)

- Each discount rounds up to a whole dollar before it's taken off: traveler by traveler first, then a coupon or promo code on what's left (`s5Up`). 2 seniors at $35: $4 off each, $62.
- In a bundle, each traveler gets one discount for the whole bundle, rounded up once.
- Prices show without cents (`s5Cents`), Pass Rider included.
- A discounted bundle now keeps its savings after Fare selection (the later totals used the full price).
- `tests/prototype/discount-rounding.cjs` covers this. The back end owns the real calculation, so confirm the order and rounding with Amtrak.

## Savings drawer switcher (minicart test, Figma 1088:123184, 2026-12-29)

- "Load 2 travelers, 3 discounts" shows no toast (user, 2026-12-29).
- Prototype controls > Savings drawer: V1 (default; opens from the trip total; every traveler's price with their discounts), V2 (opens from the total savings; savings only), or no drawer. With no discount, neither has a drawer.
- "Load 2 travelers, 3 discounts" sets the travelers in the Figma screens: a military adult, a senior and promo code T100 (10%).
- On bundles the promo code is still applied in the cart, not in the drawer; the drawer says so.
- `s7Minicart`, `s7SavRows` in results.js; `tests/prototype/savings-drawer.cjs`.

## Phone editor: Clear after Add phone number (user, 2026-12-29)

- After Add phone number: with something typed in Home, Business or Extension, Clear empties those three fields and leaves them open. With them empty, Clear takes them away and Add phone number comes back (focus moves to it). The mobile number is not touched in either case.
- Before Add phone number, Clear empties the numbers and sets the Number type to US/Canada (it used to unselect the type, which showed the International fields). The country code is kept. Other editors' Clear is unchanged (`ed-clear` in screens.js).
- `tests/prototype/profile-editors.cjs` covers this.

## Wording (2026-12-30, Figma "Sprint 6 screen updates for review 12/30")

- Amtrak product names keep their capitals everywhere, bundle names included: Private Room, Roomette, Bedroom, Accessible Bedroom, Family Room, Coach, Business, First Class. Amtrak does the same in running text ("Family Rooms span the width of the car", amtrak.com/family-room). In a sentence about rooms in general, "private room" stays lower case, as on amtrak.com.
- Everything else is sentence case: "1 transfer", "Upper level", "Route details", "Sort and filter".
- Spelling: Canceled, Wi-Fi, Café, "on board" after a noun.
- Tapping the search in the results header opens New booking filled with that search; Figma 1142:91602 shows the same.

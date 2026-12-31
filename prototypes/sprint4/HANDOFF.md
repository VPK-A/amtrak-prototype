# Sprint 4 design exploration: handoff

## Review scope (current)

**Seat level removed from Fare selection (Dec 31, 2026; NMA-1716).**
- **Feedback from Design:** the upper or lower level shows only to a customer who is entitled to, or pays for, seat selection. That comes later in the flow, so Fare selection no longer offers it.
- **Prototype:** the Seat level choice, "How levels work" and the Superliner levels control are off. The code stays behind `S6_SEAT_LEVEL` in `accommodations.js` for the seat selection step. No level is saved with the trip, so the trip summary shows none.
- **Open:** where the level goes, and the rules for a traveler with a disability at that step.

**No fare preselected (Dec 29, 2026; NMA-1772, changed Dec 24).**
- **Fare selection:** regular and corporate travelers choose a fare; none is selected when the screen opens, or after they change the class, room type or bundle. A Pass Rider's one fare stays selected.
- **Until a fare is chosen:** the footer reads "Choose a fare to see your total" and has no amount. Continue shows "Choose a fare before you continue." above the fares.
- **Unchanged:** the class from the results and the lowest room type or bundle are still selected. The story only changes the fare.
- **Conflict to settle:** NMA-773 and NMA-1091 still describe a mini cart that opens with preselected items.
- **Checks:** `tests/prototype/fare-choice.cjs`.

**Price note (Dec 29, 2026).**
- **Search results:** "Discounts applied later." shows only when a traveler discount or a code lowers a price on the list.
- **Fare selection:** no "before discounts" wording in the price note, the total or the Pass Rider fare box ("Retail fares").
- **Checks:** `tests/prototype/price-note.cjs`.

**Badges and pricing sheet (Dec 14, 2026).**
- **New train on sold-out and canceled trips:** hidden, per the NMA-755 business rules (no badge on fully sold-out or canceled trips, even when eligible). A trip with only one class sold out keeps it.
- **Pricing sheet:** the cart-mode text now says "Discount will be applied to cart", matching the cards. The fare option tag on Choose a fare still reads "Discount applicable".

**Trip cards and header (Dec 8, 2026; Figma Sprint 5 863:13407 and ADS Modal Header 3241:39587).**
- **Trip cards:** the discount line reads "Discount will be applied to cart". The new-train badge reads "New train". Sold out, "N left at this price" use the info blue.
- **Header on search results and Accommodations:** 44px round Back and Close buttons, with a centered pill that shows the route, an edit icon and the trip line (leg, date, travelers).
  - On results the pill opens the filled Fare Finder (Edit search). On Accommodations it opens "Revise your search?" (NMA-1815). Close leaves the booking.
  - `core.js` takes a new screen option, `titleBtn: { a, label }`, which turns the title into the pill button.
- **No sign-in prompt on results (guests):** the "Guest Rewards member? Sign in…" line and its bottom drawer are removed. This sets aside NMA-975 AC1 (sign in from results); the sign-in flow is unchanged elsewhere. When Pay with points sits in the bottom drawer, that drawer stays.
- **Pay with points (guests):** "Sign in" in the toggle's supporting text is now a link, at the same size and weight as that text, and opens sign-in. The row's layout and height are unchanged.
- **Sort:** "Shortest trip" is now "Fastest". It sorts the same way, by trip duration.
- **Fare selection fix:** choosing a class or fare on a phone could scroll the whole sheet away and blank the screen. The scrolling body is now the containing block for its visually hidden inputs (`.pane--s5 .pane__scroll { position: relative; }`).

**Master screens (Figma "NEW - Master Screens", node 9042:233343).** On iPhone portrait, the prototype follows the maximal master screens. The overrides are in `masters.css`, which loads last and is scoped to `.psheet` on iPhone portrait, so iPad, landscape and the other versions keep their layouts.
- **Modals:** every modal is full screen with no sheet or grabber. The header is 112px tall with 36px outlined circular buttons. The title is 20/600 on root screens and 17/600 on pushed screens. Footers have a 20px inset, a top border, and Clear as a centered link.
- **Fare Finder (1a, 1b):** the trip tabs sit 8px under the header. Pay with points uses a 32px row. The Auto Train alert sits 16px below the Pass Rider row and 15px above the station card.
- **Station list and map (2, 3, 4, 11):**
  - Location and nearby-search alerts (NMA-1085) follow the Alert component: 16px under the search field and 16px above the list card, radius 2 with a 4px top border, 24px icon, 16/12 content padding with 12px between title (Body - Emphasis), description and link. The action is always the Alert link (Open settings, Retry, Explore map), never a button.
  - The station list matches the master: the Near you list is an inset card, rows are 82px tall, the search placeholder is tertiary, and the swap button has a shadow.
  - The map tabs are inset 20px, and the zoom and locate controls sit 20px in from the map's top-right corner.
  - The station cluster card matches the master's header (title 17/600, subtitle 11px, 36px circular close) and row insets.
  - The map itself stays schematic because the build uses no Maps API key, so the master's map tiles can't be matched.
- **Dates (5a):** the footer button reads **Save** (was "Save selection").
- **Travelers (TR.12) and Pass Rider (TR.3):**
  - Counts list: radius 8, 16px insets, 108×36 counters, and full-width dividers in the children group.
  - Traveler cards: 40px header, full-width divider between Discount and Assistance, 16/12 spacing, and 16px between cards.
  - Card titles are capitalized ("Traveler 1: Adult"). A saved assistance card shows only the Assistance label, the summary card and Remove assistance (it no longer repeats the question).
  - The signed-in Pass Rider is "Alex Rivera (you)".
  - Pass Rider section labels are 15/600.
- **Apply code (8):** coupon rows match the master, and the footer reads **Save** (was "Apply").
- **Profile (9) and Billing address (10):** groups are 20px apart, field labels are 15px, and "(optional)" and "*" markers are 11px.
- **Search:** placeholders are singular ("Search arrival station").
- **Not built (flagged):**
  - Master 5b shows the date picker as a partial bottom sheet over a dimmed screen. That conflicts with the full-screen rule the other masters follow (5a included), so the prototype keeps 5a's full-screen version.
  - Master 3 puts the map under the New booking header and trip tabs. In the prototype, the map stays under Select station › Map, so the flow doesn't change.
  - The maximal Travelers master shows the 8-seat banner and a child error together with two adults. No real booking produces that combination, so the prototype shows each only when its rule applies.

One New booking design is in review: the modal from Figma Sprint 4 (node 3295:51258). The Familiar / Brand forward switch was removed, along with Concept 3's booking screens; there's no concept toggle in the prototype controls. **2 · Guided** and **4 · Compact** stay archived (reachable only from their demo entries).

**New booking modal (Figma 3295:51258)**
- Navy sheet header with a 36px outlined circular close, "New booking" in H3 semibold and the brand arrows (12px top radius); One-way / Round-trip tabs; From and To stacked in one field group with the circular swap button; departure and return side by side; Travelers and Coupon or promotional code as selector rows; an action footer with Pay with points (a switch) and Find trains.
- Components live in the design system: `css/components.css` › Booking components and `js/ads-booking.js` (the markup renderers, shared with the DS catalog's *New booking (iOS)* section in `docs/`).
- Kept: every booking rule and validation (station, return date, travelers, assistance, Pass Rider travel type, TripLink, Auto Train), exit confirmation, booking modes for eligible members above the tabs.
- Changed interaction: the code is entered on its own screen (the row opens it; Done returns). Code results from Find trains show under the row. Pay with points is a switch instead of Cash / Points radios; turning it on still hides the code.
- The sheet uses the iOS type layer (`data-platform="ios"`); dates read 01/01/2027 with the weekday below, as in the design.

**Design-review revisions (dates, discount replacement, navigation)**
- **Dates:** two consecutive months show together on a portrait phone; later months scroll vertically through the whole 335-day window (`WINDOW_DAYS`). Vertical scrolling is this revision's direction; the review didn't settle the scrolling direction. Departure and Return are two tabs that show both choices; switching keeps the other date. Today, departure, return, the days between and unavailable days are distinct (with a legend). A new departure after the chosen return keeps the return but flags it ("Choose again") with guidance, and Done waits for a new return. The picker edits a draft: Done saves and returns to Fare Finder; Back returns without saving. No Close X.
- **Replace your discount?:** confirming assistance that would replace a traveler's different discount with Passenger with disability asks first. Replace discount saves the answers, applies the discount and returns to Traveler selection; Keep editing returns to the questionnaire with every answer kept and the old discount unchanged. Not shown when no discount was selected, when Passenger with disability already applies, or for station help without a disability. The traveler card says "Applied based on this traveler's assistance information. It replaced the … discount." Eligibility and precedence rules are unchanged; switching between several eligible discounts remains an open product question.
- **Navigation:** only Fare Finder has the X. Station search, Dates, Traveler selection, Assistance, the code screen and search results go Back one level (Assistance → Traveler selection; the others → Fare Finder). Done and Confirm save; Back keeps what was saved and never asks to abandon (Traveler selection's Back drops unsaved changes, as Cancel did; Assistance still asks "Discard changes?" when answers were changed). Search results → Back returns to Fare Finder with every selection (once a fare is in the cart it asks "Leave and empty your cart?" first, 2026-12-30). Leaving Fare Finder before anything is in the cart goes to Book with no warning, and Fare Finder reopens with the saved search (including a typed code). With an item in the cart, "Abandon booking?" offers Continue booking (keeps the cart, same screen) and Abandon booking (clears the cart and a typed code, returns to Book).
- **Simulated cart:** results aren't in Sprint 4, so the results hand-off has a sample train with "Add to cart" to make the abandon rule reviewable. It changes no fares, availability or cart eligibility rules.

**Station selection, Profile editing and Apply code (latest)**
- Station selection (From / To setting): choosing a station moves to the other field only while that field is empty; otherwise it returns to Fare Finder. So the first pass is From → To → Fare Finder, and reopening just To (or just From) returns as soon as a station is chosen, keeping the other. On the map, Select returns to the station list when another station is still needed, or to Fare Finder when both are set; this is annotated as needing alignment with the user story and Product. "Favorites" is "Saved" throughout station selection (header, list name, bookmark button name, messages); the bookmark icon is unchanged.
- Profile editing: every editable row is one button with a chevron and no extra action text (Email no longer shows "Change"). Each opens its own third-level screen with Cancel and Save, on iPhone and iPad (editors no longer open beside the Profile list on iPad). Assistance requests opens the questionnaire directly as a Cancel / Save editor (no summary screen with its own Edit) and returns to Profile on Save; Cancel with changes asks Discard changes?. Employee pass, Phone, Billing address, Date of birth, Middle initial and Passenger discounts open their editors as before; Email opens verification, then the change.
- Code: the Fare Finder row reads "Apply code" and the code screen is titled "Apply code" (field placeholder "Enter code"); the search hand-off lists "Code". The separate screen, manual entry and saved-code selection are unchanged.

**Station selector:** From / To in the selector, which stays open until both stations are chosen (design decision; the Prototype controls option and the single-field mode are retired).

**Select station** (station selector from New booking, Train status and Multi-Ride), matched to Figma Sprint 4 node 3295:51259
- Header: chevron Back and centered "Select station" (the field being edited is named for screen readers). List / Map tabs (text only). iOS type layer, no grabber.
- List view: the From / To group with the field being edited outlined (tap the other field to edit it instead; the swap button swaps both stations), "Search station", then Near you (when location is allowed), Saved and Recents (with Clear recents) as full-width sections with 60px rows: code, city, station name, info and bookmark. Recents don't show when a station was used. View full list is pinned in the footer. With fewer than 3 saved and recent stations combined (`FULL_LIST_UNDER`, configurable; proposed for NMA-600), the full list by state shows below them by default and View full list isn't shown. The station already chosen for the other end stays in Recents like any other station, counts toward the 3, and has no tag (it is named as the departure or arrival station for screen readers only). So a new traveler sees Recents grow above the full list until there are 3, and then only Recents with View full list. The bookmark is blue in every list. With no recents (for example after Clear recents), the Recents section is hidden (NMA-984); this differs from Figma 3837:126616, which keeps the heading.
- Nearby stations (Gabby's feedback; Figma 3849:154376, 3849:164332, 3896:173633): there is no "Nearby stations" link; the location permission decides what shows.
  1. Allowed at launch: nearby stations show by default (found once per session, then shown straight away).
  2. Denied: the default view with a dismissible "Location isn't allowed" warning alert and an "Open settings" link.
  3. Open settings: the app's location settings (simulated "Amtrak Location Preferences": Always, Only While Using the App, Never). Allowing shows nearby stations.
  4. Alert dismissed, or still denied after Settings: the default view, without the alert, for the rest of the session.
  Not asked yet: the default view (the OS prompt happens at app launch and isn't simulated). Errors when allowed (Location Services off, location not found, nearby data, offline, nothing within 150 miles) still show their messages. Try each state with Prototype controls › Location permission.
- Map view: the station listing from Figma 3336:40155 (code, city, station, info and save), with Select in the sheet footer. See *Station selection map view* below.
- Choosing a station fills the field being edited; the selector moves to the other field only while that field is empty (announced, focus in Search station), otherwise it returns to the screen that opened it. Back leaves at any point and keeps what's been chosen. Train status searches one station, so it has no From / To group and returns after one choice.

**Apply coupon** (New booking › Coupon or promotional code), matched to Figma Sprint 4 node 3346:47066
- Header: icon-only Back (chevron) and "Apply coupon"; Back returns to Fare Finder without saving and keeps the booking. No X, no grabber. iOS type layer.
- "Coupon or promotional code" field with the codes information beside the label, a clear button inside the field and "Codes should be 4 or 14 characters long." Then "Your coupons": one bordered list of the account's active, unused codes (name, benefit, "Expires MM/DD/YYYY", "Code: …") with an info button per row that opens the coupon's details. Upgrade coupons are left out (still in My coupons).
- Choosing a row puts its code in the field; choosing another simply replaces it, with no confirmation (the "Replace your code?" dialog was removed). Apply puts the field's code on the booking and returns to Fare Finder; an empty field removes the code. Inline errors keep the value: wrong length, used coupon, expired coupon. A typed code stays with this booking only and isn't saved to the account; every code is still checked against the trip when you find trains.
- Details keeps this page's scroll position and the typed code on Back. Loading and error follow the toolbar Network setting; empty and guest states say where saved coupons come from.


The sections below this one are the history of the exploration, and some still describe all four versions.

### 1. Confirmed stakeholder feedback

- (Superseded) Advance Concepts 1 (Familiar) and 3 (Overview). Replaced by one New booking design from Figma node 3295:51258.
- Remove Concepts 2 and 4 from the review switcher and keep their implementation in an archive.
- Booking is a focused modal with the bottom navigation hidden; stacked station fields; fewer repeated labels; scrolling is fine; design-system styling; selections are kept when returning from nested screens.
- Assistance is answered per traveler, from Traveler selection, with no assistance check on the Fare Finder.
- No prices or fare shading on the calendar.
- Approval notes, Jira IDs, unresolved-rule explanations and test controls stay in the reviewer interface (toolbar, notes, Handoff), not in the app.

### 2. Approved requirements (source companion, requirements document, approval tracker)

Approved items (assigned or tagged to VK count as approved): NMA-607, 608, 1060, 613, 611, 612, 973, 615, 995, 996, 1016, 623, 118, 984; 622, 1017 and 1018 through comments; 997 with its CORE caveat. In grooming: 614, 624, 600, 697, 980. Awaiting approval: 20, 1019. Approval doesn't mean a feature was already built; the requirements round below lists what was added.

**Requirements round (this update), Concepts 1 and 3:**
- **Core Fare Finder and calendar (607, 608, 1060):** one-way and today by default; round-trip starts today/today; different stations; one calendar for both dates; past dates disabled, and dates before the departure disabled while choosing a return (same-day return allowed); the New booking date card is pinned above the calendar with the field being filled outlined, and round-trip taps alternate Departure and Return; a new departure after the return moves the return to that day; day names; Auto Train pairing; no prices. The 335-day window stays configurable and flagged (Q4). Favorites and recents (118, 984) are unchanged; station ranking (600) stays provisional (Q1).
- **Discount code (613):** an always-visible optional *Discount code* field after the traveler summary, before Pay with and Find trains (placement proposed, Q21). Guests and members type a code; members can pick a saved code from a pop-up, soonest expiry first, with a toast. States: entered, checking, applied (kept when you come back), invalid format (not sent), not eligible, couldn't check (Try again and Remove), and trip changed (checked again). A failed or unchecked code is never shown as applied. Removing a profile code keeps it in My coupons. Hidden for points; not used for TripLink Corporate or Pass Rider. Format and offline conflicts: Q23. Responses are simulated: see the notes panel tips.
- **Travelers (611):** 1 adult by default; CORE age bands; at most 8 occupied seats, where a lap infant rides 1:1 with an Adult, Senior or Young adult and each extra infant takes a seat at the child fare; the 9-to-14 and group guidance; zero travelers blocked; Youth and Child need an Adult or Senior; a Young adult may travel alone but not with a Youth, Child or Infant unless an Adult or Senior is on the booking. The Young adult with Infant conflict (BR7 vs BR9) is isolated in Q10 and not counted as verified.
- **Discounts (612):** one discount per traveler, choices per type (seat infants can be changed, lap infants can't); a profile discount carries to Traveler 1; a disability saved in the profile sets PWD for Traveler 1; assistance answers set PWD or Companion. Summaries list only discounts that apply (no *No discount*).
- **Assistance (973, 615, 995, 996, 997):** stakeholder feedback: there's no *Traveler with disability or need help?* check on the Fare Finder in Concepts 1 and 3. Each traveler adds assistance in Traveler selection (Familiar: the traveler's card; Overview: the traveler's Edit), and only travelers who need help answer. This departs from NMA-973 and NMA-615 BR1.2, which need updating (Q7). Opening a traveler's questions needs a connection the first time; once loaded they can be finished offline. The questionnaire keeps its required choices, the wheelchair-space question, mutually exclusive needs and one personal companion per traveler with a disability. Booking assistance isn't prefilled from the profile, and there's no Save to profile or carry-over after signing in, because NMA-614 is in grooming.
- **Select travelers Clear (owner decision, 4 Dec 2026):** Standard and Pass Rider both show Save, then a Clear text link (master TR.0 draws Clear only on Standard). Clear puts the screen back to a new booking's defaults: 1 adult, the profile's discount and assistance for a signed-in member, Leisure and just the member for a Pass Rider. Stations, dates, booking type and codes stay. The screen stays open; Back still undoes it and Save keeps it. Apply code's footer button now says Apply (master AP.0).
- **Employee and corporate (622, 623, 1016, 1017, 1018):**
  - TripLink is on by default for linked Concur accounts, with 1 traveler and no points, discounts or codes, and assistance is still allowed. Auto Train shows an error after Find trains, with *Switch to Personal*. Switching back restores the travelers set aside and the payment choice.
  - Pass Rider is on by default for eligible users. The switch reads *Pass Rider / Regular*.
  - Business and Leisure are offered only with an active Business Pass. Neither is preselected, and Find trains stays disabled until one is chosen. Auto Train is blocked for Business only, and choosing Business clears Lorton and Sanford.
  - The booker can leave themselves off. Each added traveler is Adult or Child, and a child-only search is blocked.
  - Companions are for employees only and must travel with a family member. There are 16 one-way passes a year, and a round trip uses 2 per companion. Companions are shown but disabled at 0 passes.
  - Retirees, spouses and dependents get Leisure only and no companions. A dependent 15 or younger can't start Pass Rider; the age comes from the reviewer fixture (Q16).
  - The Pass Rider policy is a placeholder (NMA-1081). Points stay for comparison; NMA-624 is provisional (Q14). NMA-1019 and NMA-20 are pending (Q24).
- **Reviewer fixtures** (Scenario menu, outside the app): TripLink, Pass Rider employee with and without Business Pass, retiree, spouse, dependent 16 or older, dependent 15 or younger, guest, saved PWD, saved RPA.
- **Reviewer interface:** Q markers are off by default (*Question markers on screen* in the toolbar). Story IDs and open questions are listed in the notes panel. No Jira IDs appear in the app.

**Second core-flow review (this update):**
- **Assistance belongs to the right person (NMA-615 AC1):** Traveler 1's record is tied to the account holder (Adult 1, or *You* for Pass Rider). Before, it belonged to whoever was listed first, so it could move to a senior or a spouse.
- **Removed travelers take their selections with them (NMA-612 BR2, 615 AC1):** a traveler added later starts with no discount, assistance or Pass Rider type. Undo in Traveler selection still brings them back.
- **Discount choice open by default in Overview (NMA-611 BR10, 612 BR1):** each traveler who can choose a discount has it inline in the Travelers sheet; fixed discounts stay as chips, and Edit still opens assistance and companion.
- **Fare Finder assistance check:** stays removed per verbal stakeholder guidance (assistance lives on the travelers screen). This conflicts with NMA-973 AC1–AC3 and NMA-615 BR1.2, which need updating (Q7).

**Book landing (redesign from the reference):**
- **Header:** the App Shell header with avatar, *Hi, Alex*, tier and points, and the inbox. Guests see *Sign in*.
- **New booking:** a full-width *New booking · Where to?* entry that opens the Fare Finder modal.
- **Explore cards:** *Recommended trips* and *Favorite stations* (*Routes near me* for guests), equal heights, each with *Explore ›*.
- **Book again:** recent trips with route, station codes, date and train, and *Rebook*. Route names wrap. The list is hidden with no history.
- **More ways to travel:** a grouped list with Explore and Passes.
- **Layout:** warm page background; the bottom navigation stays, with Book active.
- **Actions:**
  - New booking and Rebook open the Fare Finder; Rebook fills in the route.
  - Favorite stations opens station search.
  - Recommended trips, Explore and Passes open labeled placeholders, because they have no Sprint 4 destination.
  - Inbox and Account open their sheets. Sign-in is unchanged.
- **Gaps:** no approved photography (the cards use token-colored illustrations), no trip-history service, and no destinations for Recommended trips, Explore or Passes.

### 3. Proposed refinements and unresolved requirements

**Design proposals** (not requirements, not stakeholder-confirmed): focused station search; supporting-information sheets; one month at a time in the calendar; Pay with below the code; sentence case; no hover states; layered sheets with focus return and scroll memory; a personal companion names who they accompany (Q19); a separate station-details control (Q3); Familiar's traveler cards with Cancel and Done; Overview's travelers overview, traveler sheet and Pass Rider card; the saved-code pop-up opened from *Use a saved code* (Q21); the Book landing layout.

**Unresolved, listed in the notes panel for the screens they affect:**
- **Stations and dates:** Q1 station ranking, Q2 pseudo-stations, Q3 select or view details, Q4 maximum booking window.
- **Profile:** Q5 country change and the address, Q6 phone types and DOB bounds.
- **Assistance and discounts:** Q7 where booking assistance starts, Q9 replacing or removing PWD, Q10 Young adult with an infant, Q18 wheelchair and mobility device details, Q19 who can be a personal companion.
- **Verification:** Q8 verification channel, Q15 reauthentication to change email.
- **Codes, points and coupons:** Q11 codes before a train is chosen, Q14 points (provisional), Q17 coupon retention, Q21 discount code placement, Q23 code format and offline.
- **Booking modes:** Q12 Corporate Auto Train and PWD in restricted modes, Q13 Pass Rider travelers, Q16 Pass Rider identifiers and dependent age, Q24 pending approvals (1019, 20).
- **Other:** Q20 fares on the calendar (removed), Q22 navigation while booking.

**Undefined stories:** NMA-620, 621, 628 and 629 are labeled placeholders only. NMA-29 is partly defined. NMA-44 and 609 are canceled.

### Known issues for the next update

- **Regression tests aren't in the repository.** The scripted suites live in the design session's scratch folder and would need to be saved into the repo to keep being run.
- **Archived concepts share code with the reviewed ones.** Changes to shared components (calendar, station search, traveler model, Profile) also change Concepts 2 and 4, and nobody checks them any more.
- **Load order matters.** Several files override the same actions in turn (clear, travelers, overview, interact, fields, motion), so the order in `scripts/sprint4-assemble.mjs` (`JS_ORDER`) is part of the behavior. `fields.js` (Discount code field) loads after `interact.js` because it adds supporting-information topics.
- **Find trains checks live in one place** (`A['find-trains']` in `clear.js`) for Concepts 1 and 3. The archived concepts keep their own paths.
- **Some styles are changed when the page loads.** `chrome.js` removes hover styles and forced capitals from the loaded CSS, without editing the ADS files. Styles added dynamically later wouldn't be processed.
- **Two ways to run it, one source.** `npm run dev` / `npm run build` serve the source files through Vite (a small React wrapper mounts the prototype unchanged). `npm run build:standalone` writes the self-contained `prototypes/sprint4/index.html`. Both use `scripts/sprint4-assemble.mjs`; this document is embedded in both. Edit the source files, never the built output.
- **Each concept keeps its own copy of the data.** Edits in one don't appear in the other, by design for comparison; Reset restores all of them.
- **File names follow the old concept names:** `clear.js` is Concept 3 (Overview), `guided.js` is Concept 2, and `flighty.js` and `compact.js` are Concept 4.
- **The page remembers only Concepts 1 and 3.** Opening an archived concept isn't remembered, so a reload returns to the review.

Four directions for the same Sprint 4 scope, built on the ADS library and the App Shell IA. Each one runs on iPhone and iPad, in portrait and landscape.

## Opening and switching

- **Open it:** the published artifact, or `prototypes/sprint4/index.html` in any browser. It's one self-contained file with no network calls.
- **Controls and notes are hidden at first:** only the device shows. The round sliders button at the right edge (top right on phones) shows the title, the Prototype and Handoff switch, the toolbar and the screen notes together. Its label says whether it will show or hide them. *Hide controls and notes*, the same button, or Escape (outside the device) hides them again. Showing or hiding never changes the demo or the settings.
- **Toolbar** (the dark strip above the device; it isn't part of the app):
  - **Version** 1 / 2 / 3. Each version keeps its own data, so a change in V1 doesn't show up in V2. Switching keeps the same place in the flow; if you're on Billing address in V1, you land on Billing address in V3.
  - **Device** and **Orientation:** iPhone or iPad, portrait or landscape. The place in the flow and the data are kept.
  - **Flow / screen:** jumps to any flow through its real App Shell path. Book, Fare Finder and the station search opens the station search inside the booking sheet, just as tapping would. Every flow can also be reached by tapping, starting from the Book tab or the Account button.
  - **Scenario:** reloads the current version's data. Options: returning member, new user, saved assistance + PWD, saved RPA, middle initial already added, international member, unverified account, guest.
  - **Network:** Online, Offline, Slow connection (spinner with Cancel, timing out after 6 s) or Server error (Retry).
  - **Assistance entry (Concepts 2, 4):** Fare Finder (NMA-973) or Traveler Selection (Core Flow), for the archived concepts only. Concepts 1 and 3 have no Fare Finder check; assistance is added per traveler in Traveler selection (Q7).
  - **Session token:** set to Expired to see *Verify it's you* before Change email.
  - **Text size**, **Appearance** (light/dark) and **Question markers on screen**, which shows the purple **Q** markers in the app (off by default; the questions are always listed in the notes panel).
  - **Reset demo:** puts all four versions back to the default scenario.
- **Screen notes** (right-hand panel): the stories, open questions, provisional placements and things to try for the screen you're on. Tapping a Q marker highlights its entry.
- **Verification codes:** 123456 works, 000000 has expired, anything else is wrong.

## Prototype controls and Sprint 5 review

The prototype controls open from the round button on the right edge of the page. Dev mode (the Sprint 4 story browser beside the device, with its recorded steps) was removed on 17 December 2026; the controls are unchanged.

**Sprint 5 review** is a switch in the controls. It is off by default and is remembered in the browser (`s4-s5rev`). While it is on, the prototype follows the Sprint 5 page of the approval file (Figma `RQjEESMngqw2Uxodb979dD`, node 814:88680): what its screen gallery shows is on, and what the gallery hides is off. Updated 30 December 2026.

On, because the gallery now shows them:

- **Trip details** (TD.1, TD.2, TD.4, TD.5, TD.7, TD.9): the Details link and the card header open Trip details.
- **Compare classes** (CC.1 to CC.4): opens with its four tabs.
- **Alerts on results** (SR.7): the "Trains found, with service and station alerts" outcome is listed.
- **How prices are shown** (SR.6) and **No trains match your filters** (SR.29).
- **Canceled and sold-out trips** (SR.28, SR.30, SR.31; on the page since 23 December): they stay in the list, and the "Every train sold out" outcome is listed.

Off, because the gallery hides them or has no screen for them:

- **Alert details** (SR.8): Read more on an alert does not open; a message says it is part of Sprint 6.
- **Round-trip results** show since 30 December 2026. Fare selection stays in Sprint 6, so choosing a class on the departure goes straight to the return trips.
- **Sale badge** (NMA-755) shows on the class with a Sale fare, in dollars and points, on delayed trips and when the other class is sold out. The return has its own Sale fares (2151 Acela Business). The search outcome “Only one train: new, with a Sale fare” shows both badges on one card.
- **Discounts on canceled and sold-out trips** (SR.17): off with the rest of the discount designs.
- **Class buttons** on the trip cards and in Trip details stay as designed but do not open Accommodations; a message says it is part of Sprint 6. Turning the switch on while Accommodations is open returns to the results.
- **Scenario** lists only Sprint 5 travelers: the TripLink and Pass Rider scenarios are hidden (SR.21 to SR.25).
- **Search outcome** hides "Trip crosses the U.S.–Canada border" (SR.9 to SR.11) and the fare hold.
- **Controls** for Results concept, Discount pricing, Points balance, Superliner levels and Points on Fare Finder are hidden.
- **Trip cards and Trip details** leave out the self-transfer flag.
- **Discounts and codes on results** (SR.13 to SR.16, SR.19): no discount line or "Your discounts", no discounted prices, no promo code notes.
- **Guest Pay with points** (SR.20): a guest's results have no Pay with points switch and show dollars. Members keep the switch.
- Turning the switch on moves any version that is on a hidden scenario or outcome to the default member and "Trains found".
- Still shown although the gallery hides its screen: the offline state (SE.4), because the page keeps its master section.

**Designs matched to the page on 23 December 2026** (iPhone portrait, light; compared screen by screen against the gallery renders):

- **Alerts (SR.7):** a white panel under the header. The first alert shows; the rest sit under a "More trip alerts (n)" row that opens and closes, open by default as drawn. 13px text, 16px icons, no dismiss button.
- **How prices are shown (SR.6):** "Seats · per traveler" and "Rooms · per room", two short paragraphs. This is the copy in review mode and the default copy; the discount-pricing controls keep their own wording.
- **Trip details, Amenities (TD.2):** a list, each amenity with its icon, name and one line. The four amenities and their wording are the gallery's sample content.
- **Sprint 7 (stories assigned to VK, read 28 Dec 2026; built from existing components, not an approved design):** after Continue on Accommodations the flow is Traveler information → Add-ons → Seats → Payment (a placeholder). The trip summary is on every one of them. The code is `sprint7.js` and `sprint7.css`. Sprint 5 review turns all of it off.
  - **Traveler information (NMA-618, 619, 616, 1051):** each traveler has the Assistance summary card with their Fare Finder answers, then the follow-up questions that apply as rows that open the existing Profile question pages (mobility needs, large service animal, service animal). A companion with station assistance alone is asked nothing. Fare Finder answers can't be edited here; "Change in Fare Finder" goes back for a new search. Information links sit under the questions for guests and members. Save to profile shows only for the signed-in account holder with a disability or an assistance need. Names and contact details are other stories.
  - **Add-ons (NMA-1937):** each add-on has a Policy link that opens the information sheet in sections. Policy text is a placeholder (AEM). Auto Train policies show only between Lorton and Sanford. Choosing add-ons is NMA-782 and NMA-1936.
  - **Seats (NMA-778, 779):** assigned seats by traveler and train in the Summary card. Change seats shows only where someone may choose (Flex+, Seat Choice with Value or Flex, Pass Rider, or an accessibility need); otherwise the seat step is skipped and the trip summary shows the seats. The seat map is the one new arrangement: seats use the class-button styles, with traveler tabs, the photo pager for cars, a key and the party's seats. Layouts, direction, car orientation, availability and assignments are mock CORE/S3P data. Controls: Seat Choice add-on, and Changing a seat (succeeds or fails).
  - **Trip summary (NMA-774, read 31 Dec 2026):** not a page of its own (story comment, 29 Dec 2026). It is an accordion at the top of Traveler information, Add-ons and Seats, closed at first, and it stays open or closed from step to step. On Payment it is open. For each direction: the trip card, a Summary card for each train or bus when there is more than one (operator, stations, times, duration, class or room, seats), the layover or self-transfer between them, and the fare with its total and bags. A single train has one card for all of that. A round trip ends with the trip total. Seats aren't repeated on the Seats step. Every traveler gets it, Pass Riders and corporate travelers too. "Details" opens Trip details to read, without class buttons.
    - *Built from:* the "Trip total so far" accordion, the trip card from Accommodations, the Summary card from Seats, the transfer rows from Route details, and the baggage lines from the fare cards. No new component.
    - *Network:* the summary works offline. Trip details opened before show again offline; a trip not opened before says "You're offline. Connect to see trip details." A slow connection times out after 120 seconds with Try again; so does a server error.
    - *Changed with it:* choosing another return clears the old return's seats; in points, each direction is a whole price, so the two add up to the total; a lap infant isn't counted as a seat; another railroad is named only on the service that crosses the border.
    - *Sample data:* the self-transfer uses one Philadelphia station for both services. Real station pairs come from the back end.
    - *For design to confirm:* which steps carry it. Analytics on the story waits for that answer.
    - *Checks:* `tests/prototype/trip-summary.cjs`.
  - **Inactivity (NMA-1281):** 14 minutes without interaction shows "Are you still booking?"; no answer in 60 seconds ends the session and offers a new search with the search details kept. The two buttons under "Booking inactivity" in the controls trigger each step without waiting.
  - **Fare hold (NMA-757):** created when Continue adds a fare to the cart, never before, and no timer is shown. Control "Trip and price hold": can't be created (the customer can't continue), or runs out before the booking is finished (the next step reports it and the search starts again). The older "Prices have been refreshed" dialog is gone because the story now asks for an error and a new search.
  - **Trip details (NMA-1092):** each service's card lists Amenities and Add-ons; a service with nothing listed says so.
- **Canceled and sold-out trip cards (SR.30, SR.31):** a canceled trip, or one with every class sold out, shows "Cancelled" or "Sold out" in the card header where the Details link sits, on a sunken card with no class buttons. The header is not a button and Trip details does not open for these trips. This is a design decision against NMA-1093 BR2 ("shall show the trip details as all the other trips"); the rewrite is in the Sprint 5 coverage view. A trip with one class sold out keeps its Details link.
- **Trip details scrolling (Figma 999:122948):** the trip summary, the Route Details and Amenities tabs and the class buttons stay put; only the content inside the details card scrolls. The card ends 16px above the class buttons, and hugs its content when the content is short. The scrolling area can take keyboard focus. When the screen is too short for that (phone in landscape, large text), the card keeps at least 232px and the page scrolls as well.
- **Trip details with two or more services (TD.10, TD.11; Figma 982:50656 and 986:142794):** Route Details has 17px service names on each timeline and the self-transfer label in the Service summary in the primary color. Amenities shows one bordered card per service (icon, number and name at 17px, "Service n" at the right when there is more than one service), 16px apart, matching gallery TD.2 and TD.11; the service picker is gone. A single-service trip gets the same card, without "Service n".
- **Compare classes (CC.1 to CC.4):** a photo carousel with a caption and a 1/3 stepper, the description, then the bordered list. Private room puts the carousel first, then one card with the room type select, description, what the room has and "All Private room amenities" (four items).

**Design decision, built 23 December 2026 at the designer's request:** the results list shows the trips that can be booked first, in the chosen sort, then trips with every class sold out, then canceled trips (Sprint 5 page SR.31, Figma 973:76492; `S5_UNBOOKABLE_LAST` in results.js turns it off). NMA-748 BR#6.1 says canceled trips "shall not be grouped separately or moved to the bottom of the results list" and that sold-out trips sort like any other. This conflicts with the story as written, so it needs the story owner's agreement or a change to NMA-748. The coverage doc marks it as a design decision. When every train is sold out, the order is the plain sort.

Left as they are, with the reason:

- Business and First photos are missing in the gallery (empty image frames); the prototype keeps its "Photo from the content source" placeholder. Slides 2 and 3 of every carousel are placeholders too.
- "Not on these trains" was removed from Compare classes on 23 December 2026: NMA-756 does not ask for it and the gallery does not draw it. Every class tab shows the same way whether or not these trains carry it.
- The price note under Pay with points is 13px on SR.1, SR.3, SR.4, SR.5 and SR.12 and 12px on SR.6, SR.7, SR.29 and the Compare classes screens; the prototype uses 13px.
- SR.2, SR.3 and SR.4 show different sample lists (3 results, 2 results); the prototype has one list, so those were compared card by card.

These are prototype review settings, not business rules. Code: `s5rev()`, `s5RevMenus()` and `s5RevApply()` in `results.js`, the switch in `src.html` and `core.js`.

## My coupons, MVP (Figma NEW_Sprint-4 node 2:6668, CP.1 to CP.5)

The current state of My coupons (Prototype controls, My coupons: Current state) follows the CP frames: Back and the title, *Your coupons* as one bordered list, *Used and expired* as an accordion inside the content column (a bordered card when open), and the *Coupon details* dialog. It is a read-only list, so there is no action footer; the future state (add a coupon) keeps *Apply*. An empty list is a tall white container that reads *None applicable*.

*Coupon terms and conditions* sits at the end of the list and *Terms and conditions* in the details dialog (NMA-697 BR3; Figma CP.1 to CP.5). Both open the amtrak.com page *How to Use Amtrak Coupons and Passes*, with *Discount & Free Trip Coupons* open, in the system's in-app browser (Figma CP.6, NEW_Sprint-4 3729:150735); *Done* (*Close* on Android) comes back to the screen the link was on. The page in the prototype is the picture from that frame. The real address comes from AEM: `COUPON_TERMS_URL` in `fields.js`. Offline, a message says a connection is needed.

## Sources

How conflicts were decided: stories and grooming notes first, then the App Shell IA, then the ADS design system, then Core Flow.

| Source | Status | Used for |
|---|---|---|
| NMA_Sprint_4_Combined.docx: 66 issues (44 user stories, 2 of them canceled; 1 feature; 1 task; 20 sub-tasks) | Read in full; inventory in `PLAN.md` §0 | Requirements, rules, copy, open questions |
| IA App Shell Overview (PDF), summarized in `ia/app-shell.json` | Read | Destinations, header, sheets, landing rules |
| ADS library (`css/`, `tokens/`, `icons/`) | In repo | Every component and token |
| Core Flow Figma (`dkrhpF1qtC3EKeynFLnj3U`, node 7:96076) | Read through the Figma connection (screenshots and layer list) | Fare Finder layout, Traveler Selection, the PWD questionnaire's structure |

Most of Core Flow is out of Sprint 4 scope: search results, fare families, ancillaries, checkout, cancel/modify, private rooms. Only these parts were used: the App PWD flow, *Book* and *Search_Trigger*.

Stories with no content: NMA-620 (in-station assistance availability), NMA-621 (about accessible travel), NMA-628 (service animal info), NMA-629 (wheeled mobility device specs). They are shown as labeled placeholders only, with no invented copy or behavior. NMA-29 is partly defined and awaiting clarification (Q18). Canceled NMA-44 and NMA-609 aren't built; Auto Train pairing stays through NMA-607 and 608. NMA-310 and its 14 delivery sub-tasks, and the 6 PO-review sub-tasks, aren't UI. NMA-992 is a back-end email with no app screen.

Fare Finder coverage is the same in all four versions: traveler types and counts (NMA-611), a discount per traveler (612), coupon and promo codes (613), Use Points (624), TripLink (622) and Pass Rider (623, 1016–1019), and assistance for every traveler (615, 973, 995–997, 1019). Each version presents them its own way. Version 1 shows booking modes as plain labeled controls above its form.

## IA conflicts and proposed resolutions

| # | Conflict | Resolution in the prototype |
|---|---|---|
| C1 | Core Flow's tab bar is Home · My Trips · Book · More. The IA's is Book · Trips · Train Status · Support. | The IA wins. Core Flow is used only for screen content. |
| C2 | Core Flow uses "Back / Exit" headers inside booking. | IA sheet behavior is used: the root screen of a sheet has Close (✕); a pushed screen has Back plus Close; a focused editor has Cancel and Save. |
| C3 | NMA-1004 says "Profile" in its title but "Settings" in its criteria. The IA has no Settings screen, only *Quick settings* in the Account sheet. | **Provisional:** *Clear recent stations* is an action row under Account › Quick settings. Guests can use it too. |
| C4 | NMA-43, 566 and 19 point to "My Profile › Discounts". The IA's Account sheet lists Profile but not discounts. | **Provisional:** Account › Profile › *Passenger discounts*. |
| C5 | Where booking assistance starts: NMA-973 puts the checkbox on the Fare Finder; Core Flow puts it in Traveler Selection. | **Unresolved.** It's a scenario toggle. Fare Finder is the default because stories outrank Core Flow. |
| C6 | NMA-600 says tapping a search result opens station details (NMA-604). In Fare Finder, a tap has to select the station. | **Unresolved.** In this prototype a tap selects. A separate details control is proposed but not built. |
| C7 | The earlier docs prototype titled the Account sheet "Profile". | Renamed to the IA label, **Account**. Profile is now a row inside it. |
| C8 | The IA says "Assistance" is in the Account sheet. | Used as is: Account › Assistance holds the Profile assistance flow. |

## Flow map: where each flow lives, how you get there, how you get back

| Flow | Destination | Entry point | Presentation | Return |
|---|---|---|---|---|
| Fare Finder (one-way, round-trip) | Book | Book › *New Booking · Where to?* | Booking sheet | Close (✕) goes back to Book. Find Trains goes to the labeled prototype handoff. |
| Station search, Favorites, Recents | Book | Fare Finder › From or To | V1 and V2 push it inside the sheet (on iPad, the right-hand pane). V3 opens it as a rounded sheet over the Fare Finder. | Choosing a station or tapping Back returns to Fare Finder with the field filled. |
| Calendar | Book | Fare Finder › Depart or Return | Same as station search | Done or Back goes to Fare Finder |
| Traveler Selection, booking discount | Book | Fare Finder › Travelers | Pushed inside the sheet (V3: rounded sheet with traveler types and per-traveler discounts) | Done goes to Fare Finder |
| Discount code | Book | Fare Finder › Coupon or promo code (all versions) | Rounded sheet | Add or choosing a saved code goes back to Fare Finder with a toast |
| Booking assistance | Book | The Fare Finder checkbox (default), or Traveler Selection (scenario toggle) | Pushed inside the sheet | Confirm shows the summary on the Fare Finder |
| Clear Recents | Account (global header) | Account › Quick settings › Clear recent stations | Confirmation dialog | Back to Account, with a cleared state |
| Profile details | Account | Account › Profile | Pushed inside the Account sheet | Save goes to Profile with a toast |
| Change email and verification | Account | Account › Profile › Email › Change | Full-screen cover over the sheet | On success: Profile plus "Your email has been updated". On Cancel: Profile, unchanged. |
| Passenger discounts | Account | Account › Profile › Passenger discounts | Pushed | Save goes to Profile |
| Discount rules | Account | Passenger discounts › *Passenger types and discount rules* | Supporting-information sheet over Passenger discounts | Close (or Escape) returns to Passenger discounts at the same scroll position |
| Profile assistance | Account | Account › Assistance | Pushed | Save shows the summary; Close goes to the app |
| Sign-in verification (demo) | Account | Account (guest) › Sign in | Full-screen cover | Back to the screen that was open, signed in |
| Unverified-account verification (demo) | Account | Saving any Profile change while the *Unverified account* scenario is on | Full-screen cover | Back to the editor, and the save finishes |

## Requirements checklist

Key: **S** = state shown. Story IDs are in brackets.

### A. Booking and stations

- [x] One-way is the default; Round-trip can be chosen; *Add Return* switches to Round-trip [607 AC1, AC7; 608 AC1]
- [x] From and To are both required; Find Trains says what's missing [607 BR2.1, BR3.2]
- [x] From and To can't be the same station: alert "Select a different station" [607 BR2.2]
- [x] Swap [607 AC4]
- [x] Auto Train: choosing Lorton fills Sanford, and the reverse, with an explanation [607 AC8–9]
- [x] Depart and Return default to today; past dates are disabled [1060 AC2–3]
- [x] Return can't be before Depart; changing Depart to after Return clears Return [1060 AC5–6]
- [x] Both dates can be picked in one calendar visit [1060 AC7]
- [x] Selected dates show day name, month, day and year [1060 AC8]
- [x] Maximum booking window, shown as 335 days after departure **(unresolved)** [1060 BR4.1]
- [x] Station search by code, city, state, station name, facility, alias or ZIP; results start after 1 character; "No results" after more than 2 [600 S3, S7]
- [x] Ranking order and pseudo-stations are marked **unresolved** [600 S3]
- [x] Full list grouped under state headers, alphabetical by state name; shown directly when there are fewer than 3 saved and recent stations combined [600 S1; the number is a proposal, the story only covers none]
- [x] Search works offline [600]
- [x] Add or remove a favorite with the bookmark, in every list; favorites come before recents; a favorite leaves Recents [118 S1–S11]
- [x] Unfavoriting puts the station back in Recents [118 S11]
- [x] Recents cover the last 10 days and never repeat a station [984 S1, 1A]
- [x] Clear Recents: confirmation "All Recent Stations will be removed." with Cancel and Confirm; afterward the Recents section is hidden; new selections add to Recents again [1004 S1–S5]
- [x] Offline, slow-connection (spinner with Cancel, then timeout) and error states on Find Trains [607, 608 network]
- [x] Find Trains ends at a labeled prototype handoff (search results are out of scope)

### B. Profile details

- [x] Name is read-only, with "Need to change your name? Call us at 1-800-307-5000" [19]
- [x] AGR number is read-only [19]
- [x] Middle initial: optional, one letter, can be added once; confirm, save, then a locked state with no edit control [19]
- [x] Phone: US/Canada (Mobile required, 10 digits; Home and Business optional and collapsed; Extension 3 digits) or International (country-code picker shown as "+44", 5–15 digits) [22]
- [x] Save is blocked when nothing has changed; error copy "Enter a valid phone number"; toast "Profile has been updated" [22]
- [x] Does changing the country code clear the number? Phone types? **(unresolved)** [22]
- [x] Billing address: US/Canada (state or province, ZIP or postal pattern) or International (no state, postal code required) [23]
- [x] Does changing country clear the address? **(unresolved).** The prototype follows the criteria (fields clear) and offers Undo. [23]
- [x] Optional date of birth (MM/DD/YYYY), "Please enter a valid date"; date bounds **(unresolved)** [919]
- [x] States for every editor: saving, success, validation, technical failure with Retry, offline view (saving needs a connection) [19, 22, 23, 919]

### C. Discounts

- [x] Profile discount preference, one at a time: Military, Rail Passenger Association, Passenger with Disability. Youth, Military Youth and Senior aren't offered [43 BR1–4]
- [x] RPA requires a Membership ID of 6–10 digits, digits only [43 BR7–8]
- [x] Leaving without saving keeps the previous preference; saving with no discount is allowed [43 BR5]
- [x] Choosing Passenger with Disability points to Assistance; PWD can't be saved without saved assistance [43 BR9]
- [x] Saving "I have a disability" assistance switches the preference to PWD and says so; what replacing or removing PWD does elsewhere is **unresolved** [43 BR10, 612 BR6]
- [x] Passenger types and discount rules, grouped, with age criteria marked "from AEM, not finalized" [566]
- [x] Booking: the profile preference pre-fills the adult traveler's discount and can be changed there; a change at booking doesn't change Profile [612 BR5–6]
- [x] Offline: preferences are viewable; saving needs a connection [43 BR9]

### D. Assistance

- [x] Profile: choose a category, either "I have a disability" or "I do not have a disability, but need assistance at the station"; it can be cleared [26]
- [x] Disabilities: choose at least one, each with a description (Blind/Vision loss, Deaf/Hearing loss, Reduced mobility, Other disability) [27, 995]
- [x] Reduced mobility asks about wheelchair space; with a wheelchair, Station Assistance is always allowed, but Accessible seat and Large service animal exclude each other [27, 995]
- [x] Station-help branch: optional Accessible seat only, no PWD discount [28, 996]
- [x] Profile save shows a summary and confirms that PWD was saved; a failed save keeps the answers and offers Retry [27, 28]
- [x] Booking: "Traveler with disability or need help?" checkbox with an explanation; it can be unchecked [973]
- [x] Assistance type for each traveler, everyone on the booking, including Pass Rider spouses, dependents and Companion Pass travelers [615 AC1, 1019]
- [x] Personal companion: available once another traveler has a disability, one companion each; needs Station Assistance, then optionally an accessible seat; the traveler's discount becomes Companion, and the earlier choice returns if the type changes [615 BR2.1–2.2, 997, 43 BR8 AC3]
- [x] Opening the questionnaire needs a connection; once it's open it can be finished offline; Find Trains needs a connection [973, 995–997]
- [x] The checkbox is pre-checked when the member has saved assistance or PWD; Traveler 1's answers come from Profile and can be changed [614]
- [x] Review and edit the summary; Find Trains needs a connection [995, 996]
- [x] Assistance entry placement **(unresolved, toggle)** [973 vs Core Flow]
- [x] Mobility-device and service-animal forms, and live station-assistance availability: labeled placeholders only [29, 620, 628, 629]

### E. Verification

- [x] One reusable code screen: enter code, loading, invalid, expired, resend (with confirmation and a cooldown), success [980, 21]
- [x] Return routing per trigger: change email goes back to Profile with the new email; sign-in goes back to the previous screen; an unverified-account action goes back to the editor and finishes the save [980 S4, S9; 21 BR9]
- [x] A failed or canceled verification leaves the old value in place [980 rules; 21 BR5 AC6]
- [x] "Verify it's you" (email and password) when the token has expired; it has no Forgot password or Join link [21 BR3]
- [x] Channel (email or text) and the reauthentication policy are shown as **unresolved demonstrations**, not approved policy [980]

## Unresolved items, all visible in the prototype

1. Station ranking order: the story gives two conflicting lists [600]
2. Which entries count as pseudo-stations and are hidden [600]
3. Whether tapping a station selects it or opens details [600 S4]
4. Maximum booking window: 335 days, still to be verified [1060]
5. Whether changing country clears the address [23]
6. Phone types, whether changing the country code clears the number, and date-of-birth bounds [22, 919]
7. Where booking assistance starts: Fare Finder or Traveler Selection [973, Core Flow]
8. Verification channel and reauthentication policy [980, 21]
9. What replacing or removing the PWD discount does elsewhere [43, 612]

10. Traveler age bands, and whether a young adult can accompany minors [611] (Q10)
11. Discount-code eligibility before a train is chosen [613] (Q11)
12. TripLink Auto Train, and whether PWD applies to Corporate or Pass Rider travel [622, 623, 612] (Q12)
13. Pass Rider traveler counts and family combinations [1017] (Q13)
14. Whether traveler discounts apply to points searches [624, 612] (Q14)

Not finalized, and not invented: infant seat options ("Lap infant", "Ask for a seat"), companion assistance and the Companion discount, mobility-device and service-animal forms, live station-assistance availability.

## Assumptions

- Today's date is fixed at **Wed, Oct 28, 2026**, so the calendar is deterministic.
- The account holder is Alex Rivera, AGR 7012 3456 78, Select Plus. Bookings start with 1 Adult (NMA-611 BR2) and travelers can be added in Traveler Selection.
- Verification codes have 6 digits. **123456** works, **000000** is expired, anything else is invalid. A resend has a 30-second cooldown, shortened to 10 seconds in the demo.
- The 120-second spinner timeout is shortened to 6 seconds in the *Slow connection* scenario.
- Messages use the story copy where it exists. Otherwise the copy is marked provisional.
- Search ranking: an exact code match first, then city, state, station name, ZIP and landmark (the first list in NMA-600).
- The date-of-birth check rejects future dates. Any further bounds are unresolved.

## Components

Reused from ADS: buttons, icon buttons, links, badges, alerts, fields and controls, helpers, selection controls (checkbox, radio, switch), fieldsets, lists, modal, segmented control, date-picker day cells, sheet, app header, tab bars (iPhone and iPad), avatar.

New, added to `css/components.css` under *Sprint 4 additions*:

| Component | Why it was needed | States |
|---|---|---|
| `ads-navbar` | Sheets and pushed screens need a consistent Back / Close / Cancel / Save bar. The existing `ads-sheet__bar` only had a close button. | Root (Close), pushed (Back + Close), editor (Cancel + Save, Save disabled or busy) |
| `ads-group` + `ads-group__row` | iOS-style grouped rows for Profile, Account and settings. The docs prototype had page-only `.panel` styles. | Default, value, read-only, locked, chevron, destructive, focus |
| `ads-stationrow` | Station result with code, name, facility and a bookmark toggle for Favorites. The bookmark needs its own 44px target. | Default, selected, favorite on/off (icon plus label), focus |
| `ads-routefield` | From/To pair with a swap button, as in Core Flow. | Empty (hint), filled, error, swap disabled |
| `ads-datefield` | A tappable date value showing day name and full date | Default, empty (Return not set), active |
| `ads-calendar` | Vertical, scrollable month list for choosing a date range on a phone. `ads-datepicker` is sized for a desktop popover. | Today, disabled (past or beyond the window), start, end, in-range, focus |
| `ads-steps` | Step rail and "Step 2 of 4" header for V2. | Done, current, upcoming, skipped |
| `ads-summary` | Saved-answer summary with an Edit action (assistance, booking review, V3 cards) | Default, editing, empty |
| `ads-codeinput` | 6-digit verification code entry with one-time-code autofill | Empty, filled, verifying, invalid, expired, success |
| `ads-toast` | Short confirmation after a save. The docs prototype had a page-only toast. | Success, info |
| `ads-banner` | Full-width offline banner inside a screen | Offline, info |
| `ads-icon--bookmark-filled` (with the existing `ads-icon--bookmark`) | Favorites (NMA-118): the outline bookmark means not saved, the filled one means a favorite. The icon set only had the outline. `ads-icon--star` and `ads-icon--star-filled` remain in the library but aren't used. | Outline, filled |

## How the versions differ

Version 4 changes only the Fare Finder; its other screens work as in Version 1. See *Version 4 Fare Finder* below.

| | V1 Familiar & direct | V2 Guided & focused | V3 CLEAR-inspired Fare Finder · quick editing |
|---|---|---|---|
| Fare Finder | Core Flow layout: route card, dates, travelers, Find Trains | Airbnb-style guided search: Where, When and Who as stacked rounded sections, one open at a time, with editable summaries; a separate code card; Next and Find Trains in a persistent bottom bar. Includes the code, points, TripLink and Pass Rider variants | Navy header with the booking-mode controls, a rounded surface for trip type, route, dates and travelers, a labeled list for discounts, codes and assistance, and a pinned Find Trains. Includes the traveler, code, points, TripLink and Pass Rider variants |
| Station search | Pushed full screen | Pushed from the Where section, with the goal in the title; favorite and recent stations also appear as quick picks in Where | Rounded sheet with a large search field; From goes straight to To |
| Calendar | Pushed full screen, Depart and Return tabs | Inside the When section, prompts for Depart then Return | Rounded sheet, Depart and Return tabs |
| Profile | List of rows, each opening a focused editor (Cancel / Save) | One editor per page, with constraints explained before input and progressive fields (region first) | Overview cards that edit in place |
| Assistance | One long page with sections, as in Core Flow | Wizard: only the steps that apply, explanations for options that aren't available, review at the end | Booking: the one-page form in a rounded sheet. Profile: summary with inline section editing |
| iPad | Master/detail: the parent on the left, the editor on the right | Step rail on the left, question on the right | Overview on the left, persistent editor pane on the right |

## Comparison

All three cover the same requirements and states (see the checklist). The differences below come from the screens as built and the scripted walkthroughs, not from user testing. Fewer taps isn't treated as a win on its own.

| | V1 Familiar & direct | V2 Guided & focused | V3 CLEAR-inspired Fare Finder · quick editing |
|---|---|---|---|
| **Benefits** | Closest to Core Flow and to iOS habits: list, focused editor, Cancel/Save. Each screen does one thing, so states (saving, error, offline) have room. The easiest to build from standard navigation. | Dependencies are explained before they cause errors: Auto Train pairing, return-date rules, PWD replacement, accessible seat vs service animal. Booking assistance only asks the questions that apply (2 steps for station help, up to 5 for a disability). After choosing From, V2 goes straight to To. | Booking: a calm, branded first screen with the mode controls up front; the Fare Finder stays visible behind each sheet, so context is never lost. It's the only version that shows the variants (traveler types, codes, points, TripLink, Pass Rider). Profile: everything stays in view while you edit one part. |
| **Drawbacks** | More back-and-forth: every edit is a round trip to another screen. Dependencies (for example, why Return was cleared) are only explained after they happen. The one-page assistance form gets long once Reduced mobility and wheelchair questions appear. | More reading, and more screens for a quick change. Locked steps ("available after you choose stations") add visual weight. The step count changes as answers change, which can surprise. | The navy header takes vertical space, so on iPhone the options and assistance sit below the fold (Find Trains stays pinned). Sheets over a sheet add a layer to dismiss. Profile: inline edits need careful focus handling for VoiceOver. |
| **Best use** | Frequent, confident travelers making small edits, and as a low-risk baseline for engineering. | First-time or occasional travelers, and rule-heavy flows: assistance, discounts, first booking. | Returning members reviewing or changing several things at once, and iPad. |
| **Risk to validate** | Whether the long assistance form causes drop-off | Whether guidance feels slow to experienced users | Whether the options list below the fold (discounts, codes, assistance) is found; whether people notice and finish inline Profile edits |

A possible combination: V1's structure for Profile, V2's wizard for assistance, and V3's side-by-side layout on iPad. This is a hypothesis to test, not a recommendation.

## Patterns used and why

- **V1:** pushed screens inside sheets (iOS navigation); a focused editor with Cancel/Save in the nav bar, because editing is a mode; a confirmation dialog for the one-time middle initial, because it can't be undone; iPad master/detail with the parent list kept on the left.
- **V2:** Airbnb-style guided search on Fare Finder (one expanded section, collapsed editable summaries, a persistent bottom bar); a wizard with a "Step n of N" header and an iPad step rail; inline "why" hints before inputs; a review step with Edit per section; the middle initial shows a name preview instead of a confirmation dialog, because the one-time rule was explained up front.
- **V3:** a CLEAR-style composition for booking (dark header with a large heading, light rounded surface, large pill search fields, restrained separators, rounded sheets over the Fare Finder); booking-mode controls as segmented controls in the header; a labeled list for discounts, codes and assistance; Profile summary cards that expand into editors, with a persistent editor pane on iPad.
- **Shared by all three:** the same validation, copy, network states, verification view, favorites/recents rules, PWD logic and open-question markers, so the comparison is about structure, not content.

## How each version fits the IA

All three use the same four tabs, the same global header (Account and Notification Inbox open as sheets), and the same entry points: Book › New Booking for booking; Account for Profile, discounts, assistance and Clear recents. None adds a destination or renames one.

- **Global navigation** (tab bar on iPhone, top glass bar on iPad) is never hidden by a flow; sheets cover it, and Close returns to it.
- **Within a destination**, V1 and V2 push screens inside the sheet (Back on the left, Close on the right). V3 opens booking pickers as rounded sheets over the Fare Finder and edits Profile in place. Navigation depth is the same; only how the editor appears changes.
- **Sheets vs covers:** Account and Booking are sheets, as in the IA. Verification is a full-screen cover over the sheet, because it interrupts any flow and returns to it afterward.
- **Provisional placements** (C3, C4) are the same in all three versions and are flagged in Screen notes.

## Checks run

- **Version 2 guided Fare Finder:** every Flow › I entry; 23 scripted checks, all passing (defaults, errors opening the right section, quick picks, station search moving on to When, round trip and return clearing, reopening without losing answers, Next, travelers and discounts, the assistance questionnaire, codes and points, collapsed summaries, handoff, Pass Rider travel type, offline and loading); 280 screens in all four versions with no horizontal overflow at 140% text; axe-core finds no violations on the Version 2 entries in light and dark, iPhone and iPad.

- **Version 4 Fare Finder:** every Flow › H entry; 18 scripted checks (From then To in sheets, swap, same-station dialog, Add Return, return cleared after a later departure, return-date error, traveler close guard and undo, travelers kept after Done, assistance add/answer/remove/re-add, typed code kept after closing, invalid and valid codes, points hiding codes, handoff, Pass Rider travel type required, TripLink Personal showing Pay with), all passing; 264 screens in all four versions with no horizontal overflow at 140% text; axe-core finds no violations on the Version 4 entries in light and dark, iPhone and iPad.

- **Version 3 Fare Finder:** every Flow › G entry, plus scripted interactions (station sheets, traveler rules, discounts, codes, companion coupon, TripLink switching, Pass Rider validation and Auto Train block, offline, slow, dark, iPad) with no script errors; 197 screens in all three versions with no horizontal overflow at 140% text; axe-core finds no violations on the 15 Version 3 entries in light and dark, iPhone and iPad.

- **Scripted walkthrough** (Playwright), in all three versions: 126 checks, all passing. They cover booking errors, alias search, no results, Auto Train pairing, the same-station dialog, calendar rules, Find Trains offline/error/retry/handoff, favorites and recents, Clear recents, phone validation and save, country-change clear and Undo, middle-initial lock, RPA validation, wheelchair exclusivity, PWD replacement, booking pre-fill from Profile, verification (invalid, expired, cooldown, success, return), the unverified-account save, sign-in, and version/device switches keeping the location.
- **Accessibility:** an axe-core scan of 17 screens × 3 versions × iPhone/iPad × light/dark has no violations. The only exception is the simulated device status bar, which is prototype chrome.
- **Touch targets:** every control in the device is at least 44 × 44.
- **Text scaling:** at 140% text, no screen scrolls sideways.
- **Keyboard:** opening a sheet moves focus to its title; Tab follows reading order; Escape closes and returns focus to the trigger. Dialogs and covers make the content behind them inert.
- **Layouts reviewed:** iPhone and iPad, portrait and landscape.
- **Not done:** VoiceOver on a real device, and Dynamic Type at the largest accessibility sizes.

Library fixes found during review:

- `.ads-helper` margin
- double focus ring inside `.ads-control`
- dark tab-bar tint contrast
- `.ads-summary` header wrapping
- route-field contrast when open


## Version 3 Fare Finder (CLEAR-inspired)

Replaces the earlier V3 Fare Finder (inline panels). The look follows two CLEAR screens (location browsing and the search sheet): a dark navy upper area with a prominent light heading, generous space, a light content surface with rounded upper corners, large pill search fields, restrained separators and readable location rows. Amtrak's tokens, type, icons and components are kept, and only Amtrak colors are used (navy is ADS blue 900).

**Layout**

1. **Heading and booking-mode controls** on navy: *New Booking*, one line of context, and only the controls that apply: *Booking for* Corporate / Personal (TripLink members), *Book as* Pass Rider / Personal (Pass Riders), *Pay with* Cash / Points (signed-in members on a standard or personal booking).
2. **Rounded surface:** One-way / Round-trip, From / To with swap, Depart / Return (or Add Return), Travel type for Pass Riders, and Travelers.
3. **Discounts, codes and assistance:** labeled rows for Traveler discounts and Coupon or promo code (with an information button), and the assistance checkbox and summary (NMA-973). When assistance starts in Traveler Selection, a row points there.
4. **Find Trains** is pinned at the bottom of the sheet, so it stays reachable while the content scrolls or the keyboard is open.

Stations, dates, travelers, discount codes and assistance open as **rounded sheets** over the Fare Finder. The station sheet keeps the station identification fields (code, city and state, station name), the favorite bookmark, Favorites first, then Recents (10 days), then *View full list* by state, and the same search ranking. No "Popular" section was added.

**Demo:** Flow › *G · Version 3 Fare Finder* lists the default screen, the station sheet, dates, travelers, discount code, assistance, points, validation errors, Auto Train pairing, TripLink and the Pass Rider variants. Codes to try: V123 (promo), a 14-character coupon, the saved companion coupon with one traveler, EXP1 (rejected), DATE (wrong date range).

**Rules built (Version 3)**

- [x] One-way default, Add Return, swap, today's date by default, date window, return cleared when before departure [607, 608, 1060]
- [x] Same station twice shows the dialog; Lorton and Sanford pair automatically [607 AC2, AC3, AC8, AC9]
- [x] Traveler types Adult, Senior, Young Adult, Youth, Child, Infant; Adult starts at 1, others at 0 [611 BR1, BR2]
- [x] Up to 8 travelers (infants don't count), at least one traveler, and youths, children and infants need an adult or senior; Done is disabled with the reason shown [611 BR3, BR4]
- [x] One discount per traveler, choices by traveler type; Senior and Infant fixed; extra infants pay the child fare; Traveler 1 starts from the Profile preference and changes don't touch the Profile [612 BR1–BR6]
- [x] Passenger with Disability replaces the discount of any traveler whose assistance says "I have a disability" [43 BR8 AC1]
- [x] One discount code field for cash searches, hidden for points; 4 or 14 letters and numbers; "Please enter a valid discount code"; saved profile codes sorted by expiry, with type, benefit and expiry; toast on selection; information pop-up; Remove; two failed attempts lead to the call center [613]
- [x] Code checks at Find Trains (mocked): companion coupon needs two travelers, rejected code, invalid date range with Enter New Code / Continue without Discount / Close [613]
- [x] Use Points only for signed-in members, Cash by default [624]
- [x] TripLink: Corporate by default; Corporate means 1 adult, no discounts, codes or points, assistance allowed; Personal restores the standard options and any travelers set aside [622]
- [x] Pass Rider: Pass Rider by default with a Personal option; Business or Leisure is required when the employee has a Business Pass; Leisure only for employees without one and for spouses; spouse, dependents and companions for Leisure, up to 8 in all; companions only for employees, with passes left shown and the option disabled at 0; no discounts, codes, points or Auto Train; assistance allowed [623, 1016, 1017, 1018, 1019]
- [x] Loading with Cancel, offline, timeout and server error on Find Trains; validation errors beside the fields [607 network, Mobile App Global Standards]

**Compared with the Sprint 4 baseline**

Functional differences:

- **Added in all versions:** traveler types and counts, and a discount per traveler, in Traveler Selection (the baseline used a fixed 1 Adult).
- **Added in all versions:** the coupon or promo code, with the same checks at Find Trains, and *Pay with* Cash / Points (NMA-624).
- **In all four versions:** TripLink and Pass Rider (Version 1 since the Sprint 4 alignment).
- **Core Flow difference:** Core Flow labels Adult as 16–64 and has no Young Adult row; the stories list Young Adult (16–17) separately, and the prototype follows the stories (Q10).
- **Changed interaction:** V3 no longer edits the Fare Finder in place; each picker opens in a rounded sheet. After choosing From, the To sheet opens straight away (as in V2).
- **Mode-specific rules:** the Passenger with Disability discount isn't applied for Corporate or Pass Rider bookings, because those modes take no passenger discounts (open, Q12). Auto Train stations are unavailable for Pass Rider travel and cleared when switching to it.
- **Unchanged:** station search and ranking, Favorites and Recents, the same-station dialog, Auto Train pairing, the calendar rules, the assistance questionnaire (the one-page form, as in V1), Profile pre-fill (NMA-614), network states and the booking handoff, which now also lists the mode, payment, each traveler's discount and the code.

Unresolved requirements:

- Assistance is recorded per traveler (NMA-615, 1019). The Profile's answers still attach to Traveler 1 (NMA-614 BR5.1).
- The personal-companion assistance option (NMA-997) and the Companion discount (612 BR8 AC3) stay unavailable, as in the baseline, because companion rules aren't final.
- Age bands and who can accompany minors (Q10); infant seat options.
- Code eligibility for a specific train, live revalidation after a change, and points balance rules happen after search results, which are outside Sprint 4 (Q11, Q14). The prototype checks codes again on every Find Trains.
- Senior eligibility by route or train (612 BR7) isn't known before search; the senior discount is shown as automatic.
- Pass Rider type comes from the Profile; the prototype simulates employee and spouse. A dependent (16+) initiating travel isn't shown separately (Q13).
- TripLink Auto Train and rail-pass rules are still to be confirmed (Q12).
- Analytics events for the new controls aren't part of the prototype.


## Version 4 Fare Finder (Flighty-inspired)

A compact, directly editable Fare Finder. It follows Flighty's *Add Flight* sheet: a large heading, a white rounded sheet, compact gray route and date controls, aligned information rows and little color. Flighty's flight tracking, live status, map and globe, and airline filters aren't used, and nothing appears before the existing search handoff (no train results or fare previews). Versions 1, 2 and 3 are unchanged. Version 4 shares Version 3's sheets, rules and variants; its Profile and Account work as in Version 1.

**Layout, top to bottom**

1. **"Find a train"** heading. The booking modes that apply sit right under it as labeled pill menus: *Booking for* Corporate / Personal (TripLink), *Book as* Pass Rider / Personal (Pass Rider), *Pay with* Cash / Points (signed-in members on a standard or personal booking). One line of context follows.
2. **Route:** two compact controls, *From* and *To*, each with the station code, city and state, and station name, so the code is never the only identification. A swap button sits between them. At larger text sizes they stack and the swap moves to the right edge.
3. **Trip type and dates:** One-way / Round-trip, then *Depart* and *Return* (or *Add Return*).
4. **Aligned rows**, each with an icon column, a label, a short summary and its own actions: *Travel type* (Pass Rider), *Travelers*, *Assistance*, *Discounts*, *Coupon or promo code*. Corporate and Pass Rider bookings show one muted row explaining that discounts, codes and points aren't used.
5. **Find Trains**, pinned at the bottom.

Stations, dates, traveler details, codes and the assistance questionnaire open as focused rounded sheets over the Fare Finder.

**How each existing Fare Finder action maps to Version 4**

| Existing action (story) | Version 1 baseline | Version 4 |
|---|---|---|
| Trip type, One-way default (607 AC1, 608) | Segmented control above the route | Segmented control under the route, One-way selected |
| Choose From / To (607 AC2–3, 600) | Route card halves push Station search | *From* / *To* controls open the station sheet; choosing From opens To when it's empty |
| Same station twice (607 BR2.2, BR3.1) | Dialog | Same dialog |
| Swap (607 AC4) | Button on the route card | Round button between From and To |
| Auto Train pairing (607 AC8–9) | Fills the other station, info notice | Same; the notice sits under the route |
| Departure date, today by default (607 AC5–6, 1060) | Date field pushes Calendar | *Depart* control opens the dates sheet |
| Add Return (607 AC7, 608) | *Add Return* in the Return field | *Add Return* in the Return control |
| Return before departure cleared (1060) | Notice in Calendar | Same |
| Travelers and discounts (611, 612) | Travelers row pushes Traveler Selection | *Travelers* and *Discounts* rows, each with *Edit*, open the traveler sheet |
| Traveler limits (611 BR3–4) | Done disabled with the reason | Same; closing with an invalid selection asks to keep editing or undo |
| Assistance, Fare Finder entry (973, 614) | Checkbox; checking opens the questionnaire | *Assistance* row: *Add* (= checking), *Answer* or *Edit* (questionnaire), *Remove* (= unchecking, answers kept) |
| Assistance, Traveler Selection entry (Core Flow, Q7) | Checkbox in Traveler Selection | Same, in the traveler sheet; the row's *Edit* opens it |
| Discount code (613) | *Coupon or promo code* row under Travelers | *Coupon or promo code* row: *Add* opens the code sheet, *Remove*, information button |
| Use Points (624) | *Pay with* Cash / Points pill (signed-in members) | *Pay with* pill; codes become unavailable with points |
| TripLink Corporate / Personal (622) | *Booking for* control above the form | *Booking for* pill; Corporate locks travelers to 1 adult |
| Pass Rider / Personal, travel type, family and companions (623, 1016–1018) | *Book as* and *Travel type* controls above the form; Traveler Selection counters | *Book as* pill, *Travel type* row (required when eligible for both), traveler sheet counters |
| Find Trains, validation, loading, offline, error (607) | Pinned button; errors beside fields | Same; errors beside the route, dates, travel type, travelers or code |
| Search handoff | Prototype handoff screen | Same screen |

**Values kept when editors open and close.** Choices are applied as you make them, so closing a sheet keeps them. Exceptions follow the existing rules: a later departure clears an earlier return (1060); the assistance questionnaire asks before discarding unsaved answers; signing in part-way resets the questionnaire (614 AC4). The traveler sheet can't be left with a selection that can't be searched: you keep editing or undo to the last valid selection. A typed but unadded discount code stays in its field.

**States in Flow › H:** default, populated (round trip, 3 travelers, assistance and a code), validation errors, loading (slow connection), offline, guest, station sheet, dates sheet, traveler sheet, discount code sheet, paying with points, Auto Train pairing, TripLink Corporate, Pass Rider with a Business Pass, and Pass Rider spouse.

**Compared with Versions 1–3:** Version 4 shows every booking choice on one screen without scrolling past a header, and each row says what's set and how to change it. The tradeoffs: compact controls truncate long station names (the full name is in the control's accessible label and in the station sheet); the rows rely on short text actions (*Edit*, *Add*, *Remove*), which need to stay at least 44 pt; and assistance is shown as Add/Remove instead of a checkbox, which changes the control but not the rule.


## Version 2 Fare Finder (Airbnb-inspired guided search)

Replaces the earlier V2 Fare Finder (numbered steps revealed in order). The look and behavior follow Airbnb's guided search: stacked rounded sections on a soft background, one section expanded at a time with a bold question, completed sections collapsed into one-line summaries, past dates struck through, and a persistent bottom action area. Amtrak tokens, type, icons and components are kept. Airbnb's Months, Flexible, weekend and nearby-day options, its age categories and its pet control are **not** used.

**Layout**

- **Top:** the booking modes that apply, as segmented controls (like Airbnb's top tabs): *Booking for* Corporate / Personal (TripLink), *Book as* Pass Rider / Personal (Pass Rider), *Pay with* Cash / Points (signed-in members on a standard or personal booking).
- **1. Where are you traveling?** The From / To route field with swap, the Auto Train notice, and two quick picks for the empty field: favorites first, then the most recent station (10 days). Tapping From or To opens the full station search (Favorites, Recents, View full list, every search field). Once both stations are set, When opens.
- **2. When are you traveling?** One-way / Round-trip and the calendar for exact dates (Depart, then Return). No flexible-date options.
- **3. Who’s traveling?** Travel type for Pass Riders (required when eligible for both), the traveler counters (the story's categories, not Airbnb's), the assistance checkbox and summary, and each traveler's discount.
- **Code card:** coupon or promo code, separate from passenger discounts (NMA-613). Hidden behind a note for points, Corporate and Pass Rider.
- **Bottom bar:** *Next* (opens the next section) and *Find Trains*, always available.

**Behavior**

- **Defaults count as answers:** One-way, today's date and 1 Adult are already filled in. When and Who don't have to be opened, and nothing asks you to confirm unchanged defaults.
- **Reopening:** tap a collapsed summary to reopen its section. The other sections keep their answers, and nothing restarts.
- **Dependent validation:** choosing a later departure clears an earlier return (1060), with the existing notice. Changing travelers re-applies the traveler rules (limits, accompanied minors, infant ratio), PWD for Traveler 1, and the code checks at Find Trains (for example, a companion coupon needs two travelers).
- **Nothing required stays hidden:** Find Trains checks Where, When and Who in order, opens the first section that needs attention and moves focus to the problem. A collapsed section with a problem shows a red outline and the message under its summary. Every required control is either in the open section or one tap away on its summary.

**States in Flow › I:** initial (Where open), partly completed (stations chosen, When open), fully populated (all collapsed), reopened section (Where reopened, answers kept), errors (no stations; a child without an adult), station search, Who with assistance and discounts, the assistance questionnaire, the discount code, paying with points, Auto Train pairing, guest, TripLink Corporate, Pass Rider Leisure travelers, and Pass Rider spouse.

**Mapping from the previous Version 2**

| Before | Now |
|---|---|
| Step 1 "Where are you going?" (route) | *Where* section, plus two favorite or recent quick picks |
| Step 2 "When are you leaving?", locked until stations were chosen; pushed calendar | *When* section, never locked (dates don't depend on the route), calendar inside the section |
| Step 3 "Who's traveling?", travelers row pushing Traveler Selection | *Who* section with the traveler counters, assistance and discounts inside it |
| "Still needed" line above Find Trains | Error outline and message on the section, which opens on Find Trains |
| Assistance entry: Fare Finder or Traveler Selection (Q7) | In *Who* either way; the setting no longer changes the layout in Version 2 |
| (not in the previous Version 2) | Code card, Use Points, TripLink and Pass Rider, shared with Versions 3 and 4 |

The assistance questionnaire keeps Version 2's wizard (one question per step, review at the end), opened from *Who*.


## Station search: Your route

Every station search (all versions) starts with a *Your route* summary: From and To with code, city and station name. The station being chosen is highlighted and labeled *Choosing* (empty) or *Changing* (already set); the other one is a button that switches the search to it without losing the route. In the lists, the station already used for the other end is tagged *Your departure* or *Your arrival*, and the current choice is tagged *Selected*. Choosing the same station for both ends still shows the existing dialog (607 BR2.2, BR3.1).


## Interaction and motion system (all versions)

One shared set of navigation levels, components and motion tokens, applied to every concept. Each concept keeps its own structure, content and visual identity. The reference recording (expanding search, guided cards, a service-animal info sheet) and the two motion prompts were the inputs. Items marked *observed* come from the recording; everything else is a proposed Amtrak adaptation, with timings to tune on devices.

**Navigation levels**

| Level | Used for | Controls | Motion |
|---|---|---|---|
| Top-level tabs | Book, Trips, Train Status, Support | Tab bar (iPhone) or top tabs (iPad) | No page transition; only the selection indicator moves. Each tab keeps its scroll position; reselecting the current tab scrolls it to the top |
| Modal task | New Booking, Account, Notification Inbox | **Close** at the root (*observed*) | Grows out of the Book control when opened from it; otherwise rises from the bottom. Reverses on close |
| Detail inside a task | Calendar, Travelers, code, assistance, Profile and its editors | **Back** returns one level; **Close** ends the whole task | Pushes in from the right in the same sheet, with the previous screen moving 25% behind it |
| Focused input (iPhone) | Station search in every version | **Back** inside the search field (*observed*); Escape also goes back | The tapped From or To field grows into the view; Back collapses it into the field again, now showing the choice |
| Supporting information | About discount codes, Traveling alone?, Service animals, Accessible travel, Discount rules | **Close**; **Back** inside the sheet for a deeper level | Rises from the bottom over a dimmed, inactive task (*observed*); reverses on close |

Back and Close are always separate controls with separate meanings. On iPad, station search stays beside the Fare Finder (split view), so it keeps the standard header.

**Supporting-information sheet**

- Bottom sheet with rounded top corners on iPhone; a centered card on iPad. Height follows the content, up to the top 96 px of the screen, and long content scrolls inside it.
- The task behind it stays visible under the scrim and is inert. Tapping the scrim, Close or Escape dismisses it and restores the exact step, selections, scroll position and focus (on the link that opened it).
- A deeper level (for example *Service animals › accessible travel policy*) opens inside the same sheet with Back. Sheets never stack.
- Entry points: the *Bringing a service animal?* link under the traveler counters (every version), *About service animals* in the assistance questions, the information buttons beside codes, *Traveling alone?* on Youth, and Passenger types and discount rules in Account. Service-animal and accessible-travel text is draft content, labeled as such, for NMA-628 and NMA-621.
- These replace the earlier alert dialogs for explanations. Dialogs remain only for decisions (discard changes, same station twice, clear recents).

**Focused station search (iPhone)**

The field becomes the top of the view, with Back in its leading slot and focus in the input. The *Your route* summary and the results follow it. Choosing a station returns it to the task, where the field or summary row updates; Versions 2 and 3 go straight on to To first, as before. Rapid taps can't stack a second view, because the task behind is inert during the transition.

**Expandable cards (Version 2 booking)**

Where, When and Who: the active section is a rounded card and the others are summary rows with their label and current choice (*observed*). Opening another section collapses the previous one while the cards around it move to their new places: height and position animate together over 300 ms. Values are kept when switching, and Next and Find Trains stay in the bottom action area. Versions 1, 3 and 4 keep their single-form Fare Finders, which is what distinguishes those concepts. They share the focused search, the sheets and the motion.

**Motion tokens**

| Token | Duration | Easing | Used for | Reduced motion |
|---|---|---|---|---|
| tap | 100 ms | standard | Press feedback (slight dim, 1.5% compression) | No compression |
| control | 200 ms | standard | Segmented and tab indicators, dialog entry, toasts | Direct change |
| panel | 280 ms | standard | Pushes, focused view in and out, sheet-level changes | 120 ms fade |
| section | 300 ms | standard | Expandable card height and position | Direct change |
| shared | 360 ms | settle | Modal and information sheet presentation | 120 ms fade, no blur or scale |
| close | 260 ms | exit | Dismissals (reverse of presentation) | 120 ms fade |
| stagger | 35 ms | | Content reveal after a surface settles | None |

Easing: standard `cubic-bezier(.2, 0, 0, 1)`, settle `cubic-bezier(.2, .8, .2, 1)`, exit `cubic-bezier(.4, 0, 1, 1)`. There's no bounce. Surfaces animate (position, size, clip and corner radius, backdrop opacity), and text is never scaled. Reduced motion follows the system setting or the toolbar's *Motion* control.

**Native notes**

- iOS: use `UISheetPresentationController` with detents for the information sheet (`.medium()` and custom content heights) and a navigation stack inside the booking sheet. The focused search fits a matched-geometry transition (SwiftUI `matchedGeometryEffect`) from the field. Follow the keyboard with `keyboardLayoutGuide`, so the action area stays above it.
- Android: `ModalBottomSheet` for supporting information; shared-element transitions (`SharedTransitionLayout`) for the focused search; predictive back reverses each level. Keep the action area above the IME with `imePadding()`.

**QA checklist (scripted, all passing)**

A complete journey in every version on iPhone and iPad (119 checks):
1. Open booking.
2. Enter the focused station search and choose From and To.
3. Go back from the focused view, keeping the value.
4. Add a traveler.
5. Open *Service animals* (focus moves to its title and the task behind is inert), then go deeper and back.
6. Press Escape, which restores the step, scroll position and focus.
7. Open the code information and close it.
8. Find trains and close, returning to Book with focus on New Booking.

The new states also passed accessibility checks in light and dark mode and at 100% and 140% text, with no overflow. Reduced motion uses opacity only.


## Sprint 4 alignment (all versions)

See `PLAN.md` for the issue inventory, coverage, blocked items and regression risks.

**Shared foundation added**

- **Traveler model** (`travelers.js`): one list of travelers for standard, TripLink Corporate and Pass Rider bookings. Each traveler has their own assistance record, and Traveler 1 keeps the Profile-prefilled one. Each concept hosts a shared *Assistance by traveler* list: V1 and V2 in their assistance blocks, V3 on its Fare Finder, V4 in its Assistance row. With one traveler, the existing summary card stays.
- **Personal companion and discounts:** described in the requirements checklist above. Three companions stay distinct:
  - a personal companion (an assistance type, which gets the Companion discount);
  - a Companion Pass (Pass Rider employees, 8 a year);
  - a companion coupon (a code that needs two travelers).
- **Amtrak employee pass** in Profile (`profile.js`, NMA-20):
  - Yes or No; relationship (employee or retiree, spouse, dependent); 9-digit Pass Number (the employee's own for spouses and dependents) and 3-digit Personal Index Number.
  - Errors when either is missing or has the wrong format. Pass Number 999999999 shows "don't belong to you" (BR4 AC3). Saving needs a connection.
  - A valid save turns on the Pass Rider Fare Finder (NMA-623 AC2), and removing the details turns it off. V1, V2 and V4 use the pushed editor; V3 edits on its Profile card.
- **My Coupons** in Profile (NMA-697):
  - Available coupons, soonest expiry first and flagged when they expire within 30 days; used and expired coupons, with each use's reservation number and date, newest first; an empty state.
  - Details in a supporting-information sheet; adding a 14-character coupon (valid, expired and not-found results); *Apply* starts a booking with the code.
  - Lounge passes are listed but aren't fare codes. The booking code screen reads the same list.
- **Station details:** a separate details control on every station row opens a sheet with the station data the app has. Tapping the row still chooses the station (NMA-600 S2 vs S4, Q3). The full page is NMA-604.
- **Dates:** every Fare Finder now shows the day name, month, day and year (NMA-1060 AC8); V2's When summary and V4's date chips gained the year.

**Conflicts flagged in the prototype**

- **Q10 (NMA-611):** accompaniment rule versus copy.
- **Q15:** NMA-21 versus NMA-980 reauthentication.
- **Q16:** NMA-623 SAP ID versus NMA-20 Pass Number, and whether the dependent experience differs.
- **Q17:** NMA-697 retention period and notifications.
- **Q18:** NMA-29, partly defined.

**Checks:** 41 multi-traveler checks and 59 Profile, coupon, station-details and V1-mode checks, in all four versions. All earlier scripted suites still pass, including the 119-step journey. The new screens pass accessibility checks in light and dark mode at 100% and 140% text, with no overflow.

## Sprint 4 functional coverage (second pass, all versions)

- **Assistance per traveler:**
  - Every traveler can add, edit or remove their own request; the others keep theirs.
  - The shared list marks who has a request (*Requested*), shows each one's summary, and says whether a traveler with a disability has a personal companion.
  - Station Assistance and the conditional accessible seat follow NMA-996 and 997.
  - Requests survive section changes, closing the booking and switching concepts.
- **Personal companion:**
  - The companion names the traveler they accompany (*Personal companion to*). Only travelers with a disability who don't have a companion yet are offered, which enforces one each (NMA-615 BR2.1–2.2). A second companion for the same traveler is unavailable.
  - The companion's discount becomes Companion (NMA-43 BR8 AC3) in the discount list, the summaries and the search handoff.
  - Removing or changing the paired traveler's request flags the companion, and Find Trains stays blocked until it's fixed.
  - Who can be a companion is open (Q19).
- **Amtrak employee pass:** shows the saved pass's status: Pass Rider on or off, Business Pass, companion passes left, travel type, and the dependent age rule.
- **Pass Rider dependents:**
  - New scenario *Pass Rider dependent, 17*.
  - Dependents 16 or older can start Leisure travel with the employee, their spouse and other dependents. There's no Business option and no Companion Pass.
  - Under 16, or with no date of birth in Profile, Pass Rider can't be chosen and Find Trains explains why (NMA-1017 AC4).
- **My Coupons:**
  - Loading follows the toolbar's network setting: slow shows a skeleton; a server error shows *Try again*; offline shows the saved list.
  - *Add* shows progress, then a success or a specific error.
  - Notifications and retention are dependencies (Q17).
- **Flow › J:** the same scenarios in every version: a personal companion pair, TripLink Corporate, Pass Rider employee and Pass Rider dependent.
- **Checks:**
  - Acceptance suite: 89 checks per device, on iPhone and iPad, covering the criteria above in all four versions.
  - All earlier suites, including Cash / Points.
  - Accessibility checks in light and dark mode at 100% and 140% text.

## Version 1 (Familiar) refinement

The most conventional of the four: a standard booking form, a modal Traveler Selection step and labeled fields.

- **Booking modes:** *Booking for* (TripLink) and *Book as* (Pass Rider) sit above the same form, with a required *Travel type* when the traveler is eligible for both. Pass Rider and Corporate replace the code and points rows with a one-line explanation.
- **Traveler Selection** (`familiar.js`):
  - Cancel (top left) undoes everything changed on the screen, including assistance. Done keeps it. X still closes the whole booking.
  - The counters show errors on the counter they belong to.
  - *Traveler details* has one card per traveler, with labeled rows:
    - *Discount:* a select, or the fixed value with its reason.
    - *Assistance:* the summary with Add, Edit or Remove.
    - *Personal companion:* on a traveler with a disability, a select of eligible travelers; on the companion, *Companion to Traveler n*.
  - Choosing a companion on the card makes that traveler's assistance *personal companion* and sets their Companion discount. Choosing *No personal companion* removes it.
- **Invalid pairing:** if the traveler with a disability loses that request, the error appears on the companion's card and on their Fare Finder row. The Companion discount stops applying, and the earlier discount returns (in every version). Find Trains moves focus to the inline error instead of opening a dialog.
- **Fare Finder:** the assistance list shows each traveler's request beside their name. The code row says how many coupons are saved in My Coupons.
- **Checks:** a 27-step Familiar acceptance run on iPhone and iPad:
  - form, travelers, independent assistance, companion from the card;
  - Cancel and Done, invalid pairing;
  - Pass Rider dependent with assistance, TripLink;
  - Employee pass and coupon through Profile into booking.

  Every earlier suite also passes. Accessibility passes in light and dark mode at 100% and 140% text.

## Version 3 (Overview) refinement

The Fare Finder is the overview of the whole booking. Every section is still edited from it (`overview.js`).

- **Status strip** at the top of the booking surface:
  - When complete: *Ready to find trains*, with trip type, route, dates and traveler count.
  - Otherwise: *n items to finish* (stations, travel type) or *n items need attention* (return date, accompaniment, companion pairing, Pass Rider eligibility, code error).
  - Each item is a link that scrolls to and focuses the field or traveler it belongs to.
- **Travelers overview:** one row per traveler, with chips for the discount (Companion and PWD highlighted), assistance (*No assistance* or the type) and companion pairing (*Companion: Traveler 2*, *Companion to Traveler 1*), plus an Edit button. Rows with a problem are marked and explain it. *Change travelers* opens the traveler counts. The NMA-973 checkbox sits under the list.
- **Pass Rider card:** shows eligibility, the pass the traveler books on, travel type, companion passes left (employees) and the age rule (dependents).
- **Editing one traveler:** a single sheet level with labeled Discount, Assistance and Personal companion rows (the same components as Version 1).
  - Changes update the booking at once, so the overview is current. On iPad the overview stays beside the sheet.
  - Cancel, Escape and X discard what that sheet changed. Done keeps it.
  - Assistance opens inside the same sheet. Confirming returns to that traveler; Back returns without saving.
- **Layered screens, fixed for every version:**
  - Closing a child screen returns focus to the control that opened it.
  - A parent's scroll position is kept while a child is open.
  - Only the topmost layer dims the screen: no doubled backdrops under an info sheet or dialog.
- **Checks:**
  - Overview acceptance run on iPhone (31) and iPad (32): inspect, attention items, route, travelers, nested assistance with Back and confirm, info sheet over a step, Cancel, Escape and X, no lost or duplicated assistance, broken pairing, Pass Rider dependent and employee, TripLink, Profile coupon into booking.
  - Every earlier suite.
  - Accessibility checks in light and dark mode at 100% and 140% text, on iPhone and iPad.

## Version 4 (Compact) refinement

The densest of the four, without hiding anything required (`compact.js`).

- **Dates:**
  - The chips show weekday, month, day and year on one line ("Wed, Oct 28, 2026"), with tighter type and *Today* underneath when it applies.
  - The calendar's Depart and Return toggle and its footer also show the year, in every version (NMA-1060 AC8).
- **Traveler tags:**
  - The Travelers row has one small tag per traveler: *T1 Adult PWD (assistance icon) ↔ T2*. It shows the discount (PWD, Companion, Military, RPA, Senior, Child fare, Lap infant), an assistance icon when there's a request, and the companion pairing.
  - Each tag's spoken label gives the full wording. Tapping a tag opens that traveler's short edit sheet: discount, assistance and personal companion.
  - Problems mark the tag.
- **Assistance row:**
  - Booking-level Add and Remove stay, with an *About assistance* explanation.
  - With several travelers, every traveler gets one line with their own Add, Edit or Remove, and errors appear on the line they belong to.
- **Separate Discounts row removed:** each traveler's discount is now on their tag.
- **Offline (NMA-973, 995–997), in every version:**
  - Turning assistance on or off works offline.
  - Opening a traveler's questions for the first time needs a connection.
  - Questions already opened in this booking can be finished or reviewed offline.
  - Compact explains a blocked first opening in one line in the Assistance row, with *Try again* and *OK*. The other versions use a short dialog.
  - Find Trains still needs a connection.
- **Pass Rider dependent:**
  - Uses the same compact controls: Leisure only, tags for each traveler, and assistance per traveler.
  - The traveler summary now reads "employee or spouse" ("employee and spouse" for both) for a dependent's family.
- **Fixed for every version:**
  - Focus stays on a screen's title after its slide-in finishes; it used to drop to the page.
  - The offline banner fits at 140% text.
- **Checks:**
  - Compact acceptance run on iPhone and iPad (23 each): full dates, a 4-traveler booking with three distinct requests, a companion set from a tag, removing one request, the three offline cases, the Find Trains handoff, a dependent Pass Rider with two travelers' assistance, and Profile.
  - A density check: the same booking is shortest in Compact.
  - All earlier suites, and accessibility checks in light and dark mode at 100% and 140% text.

## Date picker: one month at a time, with a fare heat map (all versions)

- **Paging:** the shared calendar shows one month at a time with Previous and Next month buttons.
  - It opens on the month of the date being picked and stays there after the departure is chosen, so the return can be picked in the same view.
  - The buttons stop at the current month and at the end of the 335-day window.
  - The Depart and Return toggle wraps onto two lines, so the full dates fit.
- **Fare heat map** (`fares.js`, Q20):
  - Each available day shows the lowest one-way Coach fare per traveler, tinted against the other days of the month on screen: lower (green), typical (no tint) or higher (amber). The colors use the status tokens, so they work in light and dark mode.
  - Prices show as text and in each day's spoken label ("from $97, lower fare"), so color isn't the only signal. A legend explains the shades.
  - The return leg is priced for the reverse direction. With *Pay with Points*, values show in points.
  - With no stations chosen, or for TripLink Corporate and Pass Rider bookings, no prices are shown and the legend says why.
  - The round-trip range shows as a thin bar under the days, so it doesn't compete with the tints.
- **Prices are illustrative, not live.** No Sprint 4 story covers a fare calendar, and there's no fare source. The page labels them and Q20 lists what's needed: a fares service, which fare to show, how to show points, and Pass Rider and Corporate.
- **Checks:**
  - Calendar suite, 43 checks on iPhone and iPad in all four versions: one month, the limits, next month, three fare levels, spoken prices, picking across months, the range, the end of the window, no route, Pass Rider, and points.
  - Accessibility in light and dark mode at 100% and 140% text.
  - The earlier suites, updated to page to later months.


## Latest adjustments

- **Version 2:** the whole booking modal is stone, including the strip behind the grabber and the bottom action bar; there's no lighter edge.
- **Calendars:** the price numbers are gone and the shading stays. Each day's spoken label still gives the illustrative price and level, and the legend explains the shades (Q20).
- **Pay with (Cash / Points)** sits lower in every version, below the booking modes:
  - V1: at the end of the form.
  - V2: a small card after the code card.
  - V3: in *Codes and payment* at the bottom.
  - V4: a compact row after the code row.

  TripLink and Pass Rider choices stay at the top, because they change the whole booking.
- **Version 1 station search** stays open until both stations are chosen, in either order, as in Version 3. A cleared Auto Train pair is explained in the search.
- **Version 3:** the status box (*items to finish*, *ready*) is removed. Problems still show on each traveler's row.
- **No hover states in the device:** the app is for phones and tablets, so the page drops every hover style when it loads, except on the prototype controls outside the device. Press, focus and selected states are unchanged. The design system CSS itself is untouched.
- **Sentence case throughout:** labels, buttons, titles and toolbar text use sentence case (for example *New booking*, *Find trains*, *Traveler selection*, *My coupons*, *Station assistance*, *2 adults, 1 child*). Proper names keep their capitals: Amtrak, Guest Rewards, Select Plus, TripLink, Pass Rider, Companion Pass, Business Pass, Auto Train, Northeast Regional, Fare Finder, stations and places. Styles that forced labels into capitals are turned off when the page loads; the ADS CSS itself is untouched.

## Assistance questionnaire: proposal awaiting team confirmation

These changes are proposals. Each is marked in the prototype's notes as needing team confirmation.

- **No "I do not need assistance" option.** The three types are optional. Confirming with nothing selected means no assistance is requested, and the traveler's card goes back to *Add assistance*. *Clear selection* empties every answer; confirming after that removes the request and updates the summary.
- **Service animals before search: large only.** Before search, the questionnaire asks only about a *Large service animal*, with no size question. Small and medium service animal details move to the second questionnaire in Traveler information, after a fare is chosen. An earlier small or medium answer isn't lost: it's kept on the traveler (`animalLater`), and the summary says it'll be confirmed in Traveler information. The wheelchair-space rule still applies: an accessible seat or a large service animal, not both.
- **Wheelchair space with an accessible seat and a large service animal (NMA-995).** If both are selected and someone answers Yes to wheelchair space, a modal asks them to choose *Accessible seat* or *Large service animal*. A choice drops the other one and continues to the mobility questions. Closing the modal (X or Escape) changes nothing: wheelchair space stays unanswered or No, and both needs stay selected. The step-by-step questionnaire uses the same modal and applies the choice in place. The old inline choice (Keep accessible seat / Keep large service animal) is removed; if saved answers already have both, Save is blocked with an error and both checkboxes stay enabled so one can be cleared.
- **Companions aren't paired with a traveler (decision).** NMA-615 asks only for the 1-to-1 rule, not for choosing who a companion accompanies, so there's no *Personal companion to* dropdown and no helper text. The rule is checked by count: there can't be more personal companions than travelers with a disability. The companion option is unavailable, with its reason, until another traveler has a disability that doesn't have a companion yet. Find trains is blocked if a disability is removed and that leaves too many companions. A valid companion gets the *Companion* discount. Companion status shows once, in the assistance summary, without naming a traveler.
- **Traveler type is carried through.** Every label and summary uses the type chosen in traveler selection, for example *Traveler 2 · Senior*. The questionnaire never asks Adult or Senior again. To change the type, go back to traveler selection.
- **Checks:** `tests/prototype/assistance.cjs` covers each of these points.

## Pass Rider traveler selection

- In Leisure, each eligible rider on the pass is listed by name under *People on your pass*, with an ADS checkbox in place of the 0–1 counter. The signed-in traveler is first, marked *You*. A rider is either selected or not, so nobody can be added twice.
- *Companions* keep the counter, with the companion passes left beneath it.
- At the 8-traveler limit, riders who aren't selected are disabled; selected riders can still be cleared.
- Selections and the companion count are kept on the booking, so they survive Done, reopening and Back. Answers given for a rider stay with them if they're cleared and selected again.
- **Checks:** `tests/prototype/passrider-select.cjs`.

## Station selection map view (Figma Sprint 4 node 3336:40155)

- The List and Map tabs run the full width of the sheet, and the map starts right beneath them, edge to edge.
- **Station badges:** 36px white discs with the station icon. The chosen station is tinted with a focus-blue edge. Code labels on the map are gone; each badge's accessible name still gives city, code, station and type.
- **Controls:** zoom in and zoom out share one bordered box, with *my location* in its own box below, 20px from the top right.
- **Station listing:** tapping a station shows the code, city and station 20px above the bottom of the map, with info (Details) and bookmark (Save) icon buttons. Escape, or tapping the badge again, clears it.
- **Select** sits in the sheet footer and appears once a station is chosen.
- The From / To map card, with fields inside it, is replaced by this listing; From / To stays in List view.

## Profile (Figma Sprint 4 node 3376:68484)

- **Header:** icon-only Back, centered *Profile* title and a plain close, with no grabber.
- **Groups:** Name, Contact, Discounts, Assistance, Amtrak employee and Coupons. Each has a 13px semibold heading 12px above an ADS List (raised surface, subtle edge, 4px corners), with 24px between groups. Helper lines sit under Name, Assistance and Amtrak employee.
- **Rows:** a small label above the value, with a chevron on every editable row. Empty values read *Not added*. Phone shows only the number.
- **Read-only rows** (Name, Guest Rewards number) are plain, with no chevron. Screen readers still hear *Can't be changed*.
- **Dark mode:** row labels use text-secondary, because text-tertiary falls below 4.5:1 on the raised surface.
- Every row still opens its own editor, as before.
- **Checks:** `tests/prototype/profile-figma.cjs`.

## Settled design decisions (comparison controls retired)

The comparison options in Prototype controls were removed, and the prototype keeps the recommended design of each:

- **Traveler assistance:** the "Traveler with disability or need help?" copy stays in each traveler's card.
- **Station selector:** From / To in the selector, which stays open until both stations are chosen. The single-field mode is retired; any earlier note about choosing a station selector setting no longer applies.
- **Pass Rider travelers:** in Leisure, one checkbox per named rider; Companions keep the counter. Business Pass controls on the Fare Finder are replaced by the tabs below.

## Booking type switch and Pass Rider Business / Leisure tabs

- **Fare Finder:** one switch above the trip tabs, styled exactly like *Pay with points* (the same pointsRow): *TripLink corporate booking* for TripLink members, *Pass Rider booking* for Pass Rider members. It's on by default (NMA-622 AC2, NMA-623 AC2). Turning it off books regular fares, and points, passenger discounts and codes come back. Both have a description line under the title, in the same style: *Corporate fares for you only…* and *Employee pass travel for you and eligible family. Points, passenger discounts and codes aren’t used.*; when off, *Off: regular fares, with points, passenger discounts and codes.* A dependent 15 or younger can't start Pass Rider travel (NMA-1017), so they see no switch and book regular fares.
- **No dual accounts:** a member is never both a TripLink traveler and a Pass Rider, so the dual scenario was removed and Q26 is resolved.
- **Business or Leisure** is chosen with tabs at the top of Traveler selection, for employees with a Business Pass (design decision; the Booking type dropdown option and the Prototype controls › Pass Rider travel type setting were retired). In Leisure, named riders are checkboxes, with the Companions counter; selections are kept when switching tabs. In Business, you travel alone and Auto Train stations are cleared as before. Back undoes the choice along with the other traveler changes.
- **Nothing preselected** (NMA-1016 AC2): until Business or Leisure is chosen, the Travelers row reads *Choose Business or Leisure*, neither tab is selected and the panel asks for a choice, Done waits, and Find trains stays disabled with *Choose Business or Leisure in Travelers to find trains.*
- **Members without a Business Pass** (retirees, spouses, dependents, employees without one) get Leisure: no tabs,.
- **Checks:** `tests/prototype/booking-modes.cjs`.

## Profile editors and My coupons (Figma Sprint 4 nodes 3418:113979, 3427:120590, 3427:124991, 3430:129513, 3430:133325, 3430:137973, 3430:140680, 3430:147004)

- **Every editor** (Middle initial, Phone, Billing address, Date of birth, Passenger discounts, Assistance requests, Employee pass) has a chevron Back, the title, a plain close, and **Save in the action footer**, with no grabber. Cancel and the header Save are gone. Save is always available: with nothing changed it returns to Profile; otherwise the editor's checks run as before. Back with unsaved changes still asks *Discard changes?*.
- **Middle initial:** one full-width field with its helper; no marker.
- **Phone:** a *Mobile phone number* card: Phone number (helper *Must be 10 digits; numbers only.*), then Number type (US/Canada, International, stacked) and its helper. *Add phone number* (secondary, full width) adds an *Other phone numbers* card with Home, Business and Extension.
- **Billing address:** one column (State, then ZIP code). Required markers are kept, as requested. *Clear* is a link under Save that empties the form (see below).
- **Date of birth:** one optional field with the MM/DD/YYYY placeholder; the open question about allowed dates (Q6) moved to the screen notes.
- **Passenger discounts:** descriptions without *Eligibility details: content pending.*
- **Assistance requests:** the two types, with no empty-state line.
- **Employee pass:** title *Employee pass*; Relationship, Pass number (*Must be 9 digits.*) and Personal index number (*Must be 3 digits.*); required markers kept, as requested.
- **My coupons:** chevron Back and title (no close); the intro line; a card with *Coupon or promotional code* (info beside the label, clear inside the field, *Coupon codes should be 14 characters long.*) and *Add*; *Available* as one bordered list (name, code, expiry, benefit, info button for details); *Used and expired* as an accordion, collapsed; Save in the footer adds a typed code and returns to Profile. Only 14-character coupon codes can be added; 4-character promotion codes are entered in New booking › Apply code. The per-coupon Apply buttons are gone, as in the design; codes are still applied from New booking › Apply code.
- **Checks:** `tests/prototype/profile-editors.cjs`.

## Assistance questionnaire (Figma Sprint 4 node 3486:197156)

- **Header:** chevron Back and *Assistance*, with no close and no grabber. **Footer:** *Save* (primary) and *Clear* (destructive), both full width. Clear empties the answers; Save keeps the existing rules (nothing selected means no assistance).
- **Content:** the traveler as a heading, then *Type of assistance*. The chosen type sits in a bordered card with its follow-up questions indented inside: *Select applicable disabilities* \* (required), then *Do you have other needs?* (optional), with *About service animals* under Large service animal. The other types are plain radios below.
- **Kept where the design conflicts with a rule or an earlier decision:**
  - **Personal companion unavailable:** the design greys the option and shows its usual description. NMA-615 requires the reason to be shown, so the prototype keeps *Not available yet: another traveler on this booking needs to choose "I have a disability" first.*
  - **Traveler label:** the design shows *Traveler 1*. The earlier decision carries the traveler type into every label, so the heading reads *Traveler 1 · Adult* (or *· Senior*, or the Pass Rider's name).
  - **Other needs locked:** the design greys them with no explanation. The reason (*Select at least one disability above to choose other needs.*) is kept for screen readers only, so the disabled state is still explained (WCAG 1.3.1, 3.3.2).
- **Checks:** `tests/prototype/assistance.cjs`.

## Saved coupons are 14-character coupon codes

- Every sample coupon saved to the account (available, used and expired) has a 14-character code, and its details screen shows *Type: Coupon code*. The *Fall Northeast sale* coupon's code is now 60310045672211 (it was the 4-character V123). A coupon added in My coupons is also a *Coupon code*.
- 4-character promotion codes are still typed in New booking › Apply code (try HALF); they aren't saved to the account.
- **Checks:** `tests/prototype/profile-editors.cjs` (details type and code length for every saved coupon).

## Station fields, Pass Rider details and assistance Clear

- **Station fields:** the empty From and To fields read *Select departure station* and *Select arrival station*, on New booking and in the selector. Station rows tag the other end of the trip as *Departure station* or *Arrival station*.
- **Search isn't made active:** opening the selector puts focus on its title. After the first station is chosen, focus moves to the other field, which is outlined and announced, not to search. Tapping the field being edited keeps focus on it. Search gets focus only when someone taps it (or clears it).
- **Pass Rider traveler details:** the *From your pass record · Date of birth …* line is gone, since no story asks for it. Saved details still prefill Traveler information.
- **Assistance questionnaire:** *Clear* is a secondary button, not destructive.

## Select dates (Figma Sprint 4 node 3554:123276), Pass Rider default and required markers

- **Select dates:** chevron Back and *Select dates* (*Select date* for one way), with no close and no grabber. Weekday letters are pinned above the months, with a rule under them. Months scroll vertically with centered headings. Today has a dot under the number; past days and days outside the window are grayed (no strike-through). Chosen dates are filled brand discs, with the days between tinted. The footer has *Save selection* and a secondary *Clear*. The Departure / Return tabs and the legend are gone.
  - **How a round trip is chosen:** the first tap sets departure and the next sets return; after that a tap changes departure again. While choosing a return, a date before the departure moves the departure instead. Opening from Return goes straight to choosing the return. Screen readers hear which date is next.
  - **Rules kept:** past dates and dates beyond the 335-day window are unavailable (Q4). A return can't be before the departure. A new departure after the chosen return flags the return with guidance and never changes it silently. Save selection waits for the dates it needs, with the reason (*Choose a departure date.*, *Choose a return date.*). Clear empties the selection. Back leaves without saving.
- **Pass Rider default travel type: Leisure (decided).** Business Pass holders start with Leisure selected in Traveler selection, where Leisure is the left tab and Business the right. The former Prototype control (None / Leisure) was retired. The screen notes still flag the conflict with NMA-1016 AC2, which says neither is preselected.
- **Required fields:** the "Required" tag is replaced by the ADS required marker, an asterisk (\*) in the warning text color. On fields it's hidden from screen readers because the control carries `aria-required`; on group legends screen readers hear "(required)".
- **Checks:** `tests/prototype/design-review.cjs` (dates), `booking-modes.cjs` (Pass Rider default), `profile-editors.cjs` (asterisks).

- **TripLink Traveler selection:** the fixed *1 adult · You — Corporate bookings are for the TripLink traveler only…* card is removed. The screen starts with the traveler's details (discount not used, assistance); the Fare Finder's Travelers row still says corporate bookings are for you only.

## Master Screens alignment (Figma 591:23658, gallery 3948:275810)

Styling only, in `ads-next.css` › "Master Screens alignment". No screen behavior changed.

- New booking `.sheetHeader`: plain page surface, H3 title on the left, Close on the right as a raised circle (interactive-secondary with elevation-sm), border/subtle rule. The navy band and brand arrows are gone.
- Pushed screens: the Back button is a chevron-only Icon Button (it keeps its "Back to …" accessible name), the title is 17px semibold and centered, and there's no grabber on the sheet.
- Station and Date inputs: prompts are Body Small text-tertiary and the weekday is Caption.
- Button Group footer: surface-raised background, border/subtle on top, 20px padding.
- Traveler counts: a List card (surface-default, border/subtle, radius/4) with 16 × 12 rows and a Small Counter (36px). The section heading is Body emphasis.
- Assistance radios: resting circles use icon-secondary.
- Coupon card order: name, code, expiry, then the benefit as Caption.
- iPad: a fixed 572 × 760 modal, centered, the same size on every pushed screen.
- Pass Rider: Leisure is the default and its tab is on the left (brought over from explore/header-variants).

Copy now matches the design:
- Travelers: the title is "Select travelers" and the button is "Save".
- My coupons: the button is "Apply" (it still saves the coupons list).
- Apply code: the field prompt is "Apply code".
- Assistance: the heading is "Traveler 1". The passenger type is dropped, but a named traveler (Pass Rider, corporate "You") keeps the name.

- iPad: no split screen. Each pushed screen replaces the one before it inside one centered modal, in portrait and landscape (Figma iOS Tablet frames). The split rules are still there for the other versions.

Layout check against the board outlines (56 states, iPhone 390 × 844):
- New booking: the Pass Rider / TripLink switch row sits under the One-way / Round-trip tabs, as in FF.24 and FF.29.
- Every sheet starts 58px down. Footers are 85px with one button. Pushed screens have 20px above the content and 24px between sections (Select travelers, Profile).
- Pass Rider Leisure (TR.1): the tabs lead the screen (the "Travelers" heading is for screen readers only), then "Travelers on your pass" over one list card holding the riders ("Alex Rivera (You)") and the Companions counter.
- Traveler details: the heading is "Traveler details" and cards are titled "Traveler 1: adult" or "Traveler 1: Alex Rivera".
- Profile rows are tightened to about 57px.

Still to review: the Counter Small steps (36px) pass WCAG 2.5.8 AA (24px) but are under Apple's 44pt guideline and the WCAG 2.5.5 AAA 44px target.

## Sprint 5 · Fare search results

Branch `figma-make/sprint5-search-results`. Find trains now opens real results instead of the Sprint 4 placeholder. Code is in `results.js` and `results.css`; the route name is still `handoff` so Sprint 4 navigation and tests keep working. Trips, fares and content are mock data standing in for the back end and AEM.

To try the outcomes, use the new prototype control **Search outcome (Sprint 5)**.

**Stories as of 2026-11-19 (Jira Sprint 5, label Ready-for-Design), built**

Checked against Jira on 2026-11-19. Sprint 5 now has 13 stories Ready for Design, NMA-764 still in grooming, and four canceled (NMA-1105, 1138, 1141, 1169). Several stories moved to Sprint 6.

| Story | What's in the prototype |
|---|---|
| NMA-748 One-way results | Compact header (route, date, travelers, number of trains). Every trip returned is listed, including delayed, canceled and sold out. Default order: most direct, earliest departure, shortest, lowest fare. Discounts never filter trips. Offline: results stay, choosing a fare is blocked. |
| NMA-1094 Trip card | Train name and number (the service icon was removed from the card by design request; the service type is still announced to screen readers), departure and arrival, "+1 day", duration, Direct or number of segments with layover, Overnight (direct and multi-segment), Delayed with scheduled and updated times, Canceled, self-transfer. |
| NMA-1096 Classes of service (regular and TripLink) | Coach, Business, First or Private rooms in that order, lowest fare each, sold-out classes shown and disabled, unoffered classes hidden. First only on Acela. Multi-segment trips use the same card and prices (NMA-1138 canceled). TripLink uses the same card; the back end returns the corporate fare (NMA-1141 canceled). |
| NMA-759 Unsuccessful searches | Dialogs for no trains on the date (names the next date and offers it) and route not served. Technical failure uses the existing retry alert. Fare Finder values are always kept. The "assistance not available at the station" case moved to NMA-620 (Sprint 7), so its dialog and outcome were removed. |
| NMA-1098 Pricing (not Pass Rider) | A one-line note on the results screen and an info sheet for seat and room prices. Pass Rider shows its own policy instead (NMA-1140). |
| NMA-755 Trip tags | "Lowest fare", "Fastest trip", "Sale" and, new, **"New train"** badges, flagged by the back end. Every tied option gets the badge. With one result there's no Lowest fare or Fastest trip, but Sale and New train still show. No badges on canceled or fully sold-out trips; delayed trips keep theirs. Badges apply to points prices too. Pass Rider: no Sale; Pass Rider business: no Lowest fare. Round trips get badges per leg. New train is on Northeast Regional 125 in the mock and can be turned off in one place (`S5_NEW_TRAIN_ON`), as the story asks. Sale is a fare type on Choose a fare (unchanged). |
| NMA-761 Cash or points (approved 2026-11-18) | Pay with points in the results drawer switches prices without a new search, either way; the active mode shows in the note above the trips. Not offered for Pass Rider or TripLink. With a promo code or coupon, switching to points goes ahead and the results say the code isn't used with points (it comes back in cash); passenger discounts still apply. |
| NMA-758 Sort and filter | A "Sort and filter" link (hidden when there's one trip) opens a sheet: **Sort by** Most direct (default), Departure time, Fastest (was Shortest trip), Lowest fare (one choice); **Filter by** Time of day (12a–6a, 6a–12p, 12p–6p, 6p–12a), Route, Class of service and Add-ons (Bike, Pet, Golf), each listing only what the trips offer. Filters combine; within a group a trip matches any choice. "Show N trains" saves; closing discards; "Clear all" resets. The link shows the number of filters on, and the results say "Showing 2 of 11 trains · sorted by …". No match shows "No trains match your filters" with Clear filters. Works offline. |
| NMA-762 Low inventory | The back end's message for one class at its displayed fare: "Only 2 seats left at this price" on the class (rooms: "Only 1 room left at this price"), and on that fare when choosing it. More than one class on a card can show it. Never calculated by the app. |
| NMA-760 Service and station alerts | Search outcome "Trains found, with service and station alerts". Alerts are listed above the trips in the order the story sets: service alerts, station alerts (origin and destination), then passenger service notices. All are visible at once (no swiping between them), each opens its full text in the app, and none blocks choosing a trip. Sample content; alerts and their expiry come from AEM. |
| NMA-1093 Route details | "Details" opens Trip details on the **Route** tab: first and last stop of each segment with date and time, "Show all N stops" to expand, "Nonstop · 2h 36m" for a nonstop train, each segment of a multi-segment trip separately with the "Connection in … · 45m" between them, self-transfer guidance, "Operated by a partner bus company" for Thruway buses, "Times can change before your trip", and an offline note that the times might not be the latest. Open: the label for time between segments (Connection or Layover). |
| NMA-1140 Pass Rider classes and policy | Classes offered come from the back end. Business travel shows $0 on every class offered. Leisure shows retail fares ("Retail fares, before your Pass Rider discount"); within 1 hour of departure the back end returns the discounted fare. An info button opens the Pass Rider pricing policy (sample text, from AEM). Discount details on results are NMA-764. |
| NMA-1095 Border crossing | An alert and a card flag on cross-border trips only, with a "What to expect" sheet. |

**Sprint 6 stories assigned to VK, checked against Jira on 2026-12-04**

The four Sprint 6 stories most recently assigned to VK, built into the Sprint 5 results. Search results card layout is unchanged.

| Story | Jira status | What changed in the prototype |
|---|---|---|
| NMA-1109 Round-trip results (approved 2026-11-30) | Departure list, then the return list once a fare is chosen (BR#1.4, BR#2.1); "Step 1 of 2" and "Step 2 of 2" name the leg (BR#1.2, BR#2.3). | **New, AC#3 same-day round trip:** when the return date is the departure date, the return list keeps only trains that leave at least 45 minutes after the chosen departure arrives (delay included). The buffer is one constant (`S5_RT_BUFFER`), configurable in AEM per the story. The app filters the full set the back end already sent; no new call. The return list says so ("Same-day return: showing trains that leave at least 45 minutes after your departure arrives at 8:44 AM. 3 earlier trains aren't shown."). When no return train is left, the list is replaced by "No return trains after your departure arrives" with **Choose another departure** (back to the Departure results, search and filters kept) and **Change return date** (Fare Finder). Returns on a later date aren't narrowed. |
| NMA-756 Service class comparison (approved 2026-12-03) | Replaces the canceled NMA-1169, so Concept Update 1's "Compare classes" now has a story. | "Compare classes" is on results in every concept (Concepts 3 and 4 had "Fare types" there), for every traveler type including Pass Rider and guests, in dollars or points, and offline. The sheet is tagged Sprint 6 · NMA-756. It now lists every class Amtrak offers (Coach, Business, First, Private rooms), with classes not on these trains marked "Not on these trains"; adds a **Boarding** row (priority boarding for First and rooms, from AC2); and adds a **Private rooms** section comparing Roomette, Bedroom and Family Room, plus what every room includes. The "Compare fares" link inside it was removed (see NMA-1097). |
| NMA-1097 Fare types awareness (updated 2026-12-03) | Entry point is now the Accommodations screen, not results. Pass Rider fares are unique, so Pass Riders don't need it. Content is static and offline. | Results no longer link to the fare comparison (the Concept 1 legacy links, the Options menu and the Compare classes sheet). "Compare fare types" stays on Choose a fare and is hidden for Pass Rider. |
| NMA-975 Sign in while in the app (updated 2026-12-03) | AC#3 keep the in-app context; offline shows a no-connectivity message and the user can't proceed. | Already built: "Sign in" on results keeps the search, filters and selections. Offline, it shows "You're offline. Connect to sign in." and stays on results. Now covered by a test. |

**Flags from this pass**

- NMA-756: static comparison of every class (as NMA-1097 decided for fares) or only the classes on the route? Where do Bundles fit? The story says they combine classes and aren't a class. Photos or seat layouts are allowed by the story but not in the content yet.
- NMA-1097: the 2026-12-02 comment asks whether fare comparison changes with the new Bundles approach. Unanswered.
- NMA-1109: same-day filtering uses the departure's expected arrival (scheduled plus delay). Confirm whether it should be the scheduled arrival. The dollars and points switch shows on both legs here; today's app shows it on the outbound list only.

**Moved to Sprint 6 (shown with a "Sprint 6 · NMA-…" tag)**

- NMA-1092 Available services: the Services tab in Trip details, tagged Sprint 6. Route is now the default tab.
- NMA-757 Fare hold: the "Fare hold expired after 30 minutes (Sprint 6)" outcome and its dialog, tagged Sprint 6.
- NMA-705 Buy Points: now built on Accommodations (see Sprint 6 · Accommodations below).

**Proposed designs (still in grooming; "Proposed · …" tag on screen)**

- NMA-764 "applies" indicator on a card when a code or traveler discount is in the search. In points, only passenger discounts show, and the results tell the customer the code isn't used (meeting: inform customers when discounts are removed; keep eligible passenger discounts with points).
- Fare selection (no story yet): choosing a class opens **Choose a fare**, following the current app's pattern. It shows the trip summary, class tabs with prices (sold-out classes disabled), what the class includes, fare options as radio cards with their price and rules (Value and Flex; First has Flex only; Pass Rider shows "Pass Rider fare" with no price), and a footer with the total for all travelers (rooms: per room) and **Continue**. Continue adds to the simulated cart; on a round trip it goes to the Return step first. A **Trip summary** follows with each leg and a handoff note: add-ons, seats, traveler details and checkout aren't part of Sprint 5.
- NMA-1138 is consolidated into NMA-1096 (the story is now marked NOT NEEDED): multi-segment trips use the same card and prices as single-segment ones, with no "from"; differences are in the route information.

**Open points**

- NMA-755: where the Sale badge sits (trip and class here).
- NMA-1094: final hierarchy.
- NMA-748 AC#4: canceled trains are returned today only for the agent channel, so showing them needs a back-end change request.
- NMA-759 BR#1.2: for round trips, the case where both dates have no trains isn't designed.
- Concept Update 1 (Compare classes) is a selected direction, but NMA-1169 Class of Services Comparison was canceled on 2026-11-19, so its comparison sheet needs a story.

**Cross-border trips and the results drawer**

- New stations: Toronto (TWO, Union Station), Montreal (MTR, Central Station) and Vancouver (VAC, Pacific Central Station), with map pins. Searches that cross the border return the real corridors: Adirondack (New York, Albany ↔ Montreal), Maple Leaf (New York, Albany ↔ Toronto), Amtrak Cascades and Thruway buses (Seattle, Portland ↔ Vancouver). Other U.S. stations connect through New York or Seattle. The border alert and card flags now come from the stations, not only from the test control. Montreal ↔ Toronto returns "route not served" because Amtrak doesn't sell travel between two Canadian stations.
- Proposed (NMA-761, NMA-1109): Departure and Return results have a drawer with **Pay with points** (regular and personal bookings only). On the Return step it also shows "Trip total so far" as an accordion, collapsed by default; opening it shows the departure cost and "Return: Choose a fare". On the return fare screen the same accordion shows the trip total, opening to both legs, and the footer shows the return price beside Continue. Open or closed is kept while you browse.
- Points searches don't take codes (NMA-613). Turning on points with a code asks "Use points and remove your code?" (Use points / Keep my code). **Flag:** confirm this is the wanted behavior, since Sprint 4 only hides the code field on Fare Finder.

**Results: header, full screen, price-first card, Sprint 6 tag (all concepts)**

- **Header:** the route ("NYP New York → PHL Philadelphia") is the screen title. Under it: "Departure · Wed, Oct 28 · 1 adult · 9 trains" (NMA-748 AC1). On a round trip, "Step 1 of 2" stays at the top of the body.
- **Full screen:** results and every step after them (class combinations, Choose a fare, Trip summary) open as a full-screen modal instead of a drawer, on iPhone and iPad.
- **Card hierarchy:** the trip's lowest price leads the card, top right and largest ("From $69 per traveler"; rooms "for N rooms"). Times sit beside it, then a line with duration, Direct or segments and the train name and number, then Details, flags and the classes.
  - Canceled, Sold out and Pass Rider fare show in the price spot.
  - Delayed trips keep the scheduled time struck through beside the updated time.
  - Badges stay above.
  - The class buttons keep their prices, sale and low-inventory messages.
- **Sprint 6 tag:** class combinations, Choose a fare (room types and fare types) and the Trip summary carry a warning-style "Sprint 6 · Out of scope for Sprint 5" banner at the top. It also shows in the wireframe branch, which hides only the Proposed tags.

**Concept Update 3: rails by type of trip.** Trips are grouped into horizontal rails, each scrolling sideways: Direct trains, Multiple trains, then Trips with a bus. Each rail keeps the default order, so the most direct trips still come first (NMA-748 AC6). Every trip is shown with the same card, and empty rails are hidden.

**Concept Update 4: departure board.** Each trip is one dense row: times, duration, train, badges and its lowest price. A row opens in place to its flags, classes and Details. "Jump to" chips (Lowest fare, Fastest trip, Earliest) open that trip's row and move focus to it without reordering the list, so the default order holds.

**Results concepts: moving forward with Concept Updates 1, 3 and 4 (decided 2026-11-20)**

Current and Concept Update 2 (experience on each class button) are retired from the prototype. The control **Results concept (Sprint 5)** now offers only:

- **Concept Update 1: compare classes (the default).** "Compare classes" replaces "Compare fare types" on results; fare types are compared on Choose a fare instead. It opens a sheet comparing each class on these trains side by side: seat, legroom, food and drink, lounge and Guest Rewards points. Features that are the same in every class (Wi-Fi, bags) are a single footnote.
- **Concept Update 3: rails by type of trip** (above).
- **Concept Update 4: departure board** (above).

All three stay tagged Proposed. **Flags:** NMA-1169 Class of Services Comparison was canceled on 2026-11-19, so Concept Update 1's comparison has no story yet. NMA-1097 (fare comparison table, now Sprint 6) puts fare types on results; Concept Update 1 moves them to Choose a fare, and Concepts 3 and 4 keep a "Fare types" link on results.

**Multi-segment trips: segments, class combinations, then fare types (proposed)**

The results card for a multi-segment trip keeps the same layout and prices as a direct trip (NMA-1096, with NMA-1138 consolidated into it). Tapping a class opens **Choose your classes**:

- **Your trip segments:** one card per segment ("Segment 1 of 3", station codes, train number and name, departure and arrival time and city), with the layover between segments (city and length, plus "Self-transfer: change stations" where it applies).
- **Class combinations** for the class tapped: each card shows "From $X per traveler" (rooms: "a room"), the combination ("Private room + Private room + Coach"), each segment's class and quantity ("NYP → PHL: 1 room", "CHI → WAS: 1 Coach seat"), "Amenities by segment", and **Select a fare type**.
- The cheapest combination is the price on the results card, so the card stays accurate. Coach is a single all-Coach combination. A class that only some segments offer falls back to Coach on the others.
- **Select a fare type** opens Choose a fare with the combination shown in place of the class tabs. Value and Flex, the trip total, the round-trip Return step and the trip summary all use the combination.
- Direct trips still go straight to Choose a fare.
- **Party size rules:** seats are priced per traveler. A private room holds up to 2 travelers, so a party needs one room for every 2 travelers who take a seat (lap infants share), for example 3 travelers need 2 rooms. A room's price is for the room, so the party's room total is the room price times the rooms needed (NMA-1098: room prices are totals).
  - Results: a room price is the total for the rooms the party needs; on a multi-segment trip it's the cheapest combination.
  - Combinations show each segment's quantity ("2 rooms for 3 travelers", "3 Coach seats") and, when they include rooms, the total for the party ("From $689 total for 3 travelers, 2 rooms"). Seat-only combinations stay per traveler.
  - Choose a fare: direct rooms say "3 travelers need 2 rooms"; a combination's Value and Flex are party totals; the footer says "for 3 travelers, 2 rooms". The trip total and summary use the same amounts.
- **Flags:** combinations and their prices come from the back end; the prototype's are sample data. Confirm the room rule for groups: the reference screenshots show one room per traveler (for example "3 Roomette"), while this uses up to 2 travelers per room. Room prices aren't struck through in the discount concept because they already include discounts.

**Discount pricing concept: strikethrough for one traveler (design exploration)**

Use the prototype control **Discount pricing (Sprint 5)** to switch between **Current** and **Strikethrough for one traveler**.

- **Current:** seat prices are shown before discounts, and a card says "Code FALL applies" or "Your traveler discount applies".
- **Strikethrough, one traveler:** each seat price shows the full price struck through, then the discounted price (for example ~~$34~~ $27). The note above the trips and each card name the discount ("Seat prices include Code FALL"). Choose a fare shows the same on each fare, and the total says "with Code FALL". The trip total and trip summary use the discounted price.
- **Which discount:** an applied promo code or coupon first. In points, codes don't apply (NMA-761), so only a traveler discount type counts: Military, Rail Passenger Association, Senior, Passenger with disability, Companion or Child fare.
- **More than one traveler:** keeps the current pattern.
- **Rooms:** unchanged, because room prices already include discounts (NMA-1098).
- **Flags:** NMA-1098 says seat prices are shown before discounts, so this concept needs that rule changed. Discount amounts are sample values; the back end prices discounts, including codes limited to a train or class (for example "20% off Northeast Regional Coach", which the prototype applies to every seat).

**Private rooms: room type first, then fare type**

For private rooms, Choose a fare starts with **Room type**, as on the current site. The fare type comes after it.

- **Roomette:** up to 2 adults; shared restroom and shower.
- **Bedroom:** up to 2 adults; 2× the space of a Roomette; private in-room sink, restroom and shower.
- **Family Room:** up to 2 adults and 2 children; spans the width of the car; shared restroom and shower.
- Each type shows its total for the party and how many rooms that is ("$345 for 1 room"). When more than one is needed, it says so ("3 travelers need 2 Roomettes"). Sold-out types show "Sold out" and can't be chosen; in the mock, the Crescent's Family Room is sold out.
- **Rooms needed:** Roomettes and Bedrooms hold up to 2 travelers who take a seat (lap infants share). Family Rooms hold up to 2 adults and 2 children, so a family of 4 needs 1 Family Room or 2 Roomettes.
- **Included in all rooms:** seating by day and berths by night; meals and an attendant; lounge access and priority boarding at select stations; bedding and linens.
- The chosen room type sets the fare prices, the total, the trip total and the trip summary ("1 Bedroom for 1 traveler"). On a multi-segment combination, the room type applies to every segment with a room. The card shows the lowest available room total.
- **Flags:** room-type prices are sample multipliers of the Roomette price. Which room types each train offers and their availability come from the back end. Confirm the capacity rules for larger groups and Family Rooms.

**Fare types by class and route (from the fare-type definitions)**

| Class | Fare types offered | Seat choice |
|---|---|---|
| Coach, reserved (all routes) | Value, Flex, Flex+ (Sale first when the class has a sale) | Not offered |
| Coach, reserved (Cascades) | Value, Flex, Flex+ (+ Sale) | Sale: auto-assigned. Value: for a fee. Flex: for a lower fee. Flex+: included. |
| Business | Value, Flex, Flex+ (+ Sale) | Sale: not offered. Value: for a fee. Flex: for a lower fee. Flex+: included. |
| Coach, unreserved (Capitol Corridor in the mock: Sacramento, Emeryville, Oakland) | Flex (+ Sale) | Not offered |
| First, private rooms | Unchanged for now: First offers Flex (+ Sale); rooms offer Value and Flex | — |

- Every fare earns 100% Guest Rewards points and includes 1 free personal item.
- **Changes:** not permitted on Sale and Value; permitted on Flex and Flex+.
- **Cancellation:** 50% fee on Sale, 30% fee on Value, no fee on Flex and Flex+.
- **Bags:** 1 free carry-on (2 with Flex+). Free checked bags: none on Sale and Value, 1 on Flex, 2 on Flex+. $20 per extra bag.
- Each fare option on Choose a fare lists its changes, cancellation, seat choice (where offered) and bag allowance. Compare fares opens a bottom sheet with a tab for each fare (Figma 1171:154050) and links to the refund and cancellation policies.
- The first fare listed is the class's lowest price, which is the price on the card.
- **Flags:**
  - First and private rooms aren't in the fare-type definitions.
  - Seat-choice prices ($ and $$) and the bag fees per service line are still inputs.
  - The prototype treats Capitol Corridor as the unreserved example.

**Questions for the fare selection design**

- Fare names, rules and price differences are sample content. Which fare types does each class offer, and does the back end send their rules?
- Should the footer total include discounts, or say "before discounts" as it does now?
- Should points show here when Pay with points is on? The footer shows points; the radio cards show the same unit as results.

**Sprint 4 rules kept**

- All Fare Finder validation, code checks and the Pass Rider and assistance checks still run before any Sprint 5 outcome.
- "Add to cart" is still simulated, with the same cart label, so the abandon-booking confirmation behaves as before.
- Continuing without assistance doesn't delete the traveler's saved answers; it only leaves them out of that search.
- No new components: the screen uses Card, Badge, Alert, Button, Link, Accordion, Radio, the info sheet and the dialog.

## Sprint 6 · Accommodations

Choosing a class on the results opens **Accommodations** (it replaces the Sprint 5 "Choose a fare" proposal and the class combinations screen). Tag on screen: "Sprint 6 · Accommodations". Stories, all approved 2026-12-04 unless noted:

- NMA-1772: the class chosen on the results is selected. No fare is selected (changed 2026-12-24).
- NMA-1712: the trip card as on the results (no class buttons), Trip details, and a travelers line. Offline, opening Trip details shows a toast.
- NMA-1713 / NMA-1819: Class of service buttons (Sold out disabled, Sale and low-inventory tags), Compare classes. Multi-segment trips show **bundles** inline, one per room type, cheapest first, each listing every segment, with About the room and Amenities by segment. Pass Rider sees one Pass Rider fare (business travel $0) and no fare radios.
- NMA-1714: fare types per class or bundle; unreserved Coach and partner bus notices.
- NMA-1715: room types with low inventory and Sold out. An Accessible Bedroom is offered when a traveler has a disability, or the trip is today or tomorrow (inventory release), and is selected for a party with a disability.
- NMA-1716 (turned off Dec 31, 2026, see Review scope): upper or lower level on Superliner trains (mocked on the Capitol Limited segment of trip t11). Upper is the default; a party with a disability gets lower with a note; a warning shows when a level is sold out.
- NMA-1717: "Seat prices are per traveler, one way. Room prices are for the rooms your travelers need." with an info sheet; the same words as the results.
- NMA-773 / NMA-1091: the mini cart (total, travelers and rooms) beside Continue; the trip summary shows the bundle, fare and level.
- NMA-705: Pay with points in the footer for signed-in, points-eligible travelers. Fewer than 100 points on Continue opens "Switch to cash" or "Buy points"; Buy points asks "Leave this booking?" first.
- NMA-691, with the design recommendation of 24 December 2026: a guest who turns on points, on Fare Finder or on the results, sees prices in points without signing in (NMA-761 AC#5). The sign-in prompt ("Sign in to book with points": Sign in, Not now) appears when they choose a class of service. Signing in opens Accommodations for that class in points; Not now, or leaving sign-in, keeps them on the results with points off and prices in dollars. Offline, choosing a class shows the no-connection message. NMA-691 as written (ask as soon as points are turned on) is the second option of the "Points for a guest" control. The story needs the rewrite in the Sprint 6 coverage document.
- Leaving with a fare in the cart (Figma 1207:266332): after Continue on Fare selection, the X, the search pill, Change my search and Back to Fare Finder open "Leave and empty your cart?". Leave my cart clears the fares and the cart; the pill and Back land on Fare Finder with the search kept, the X closes the booking. Keep my booking stays. With no fare chosen (the departure list, or Fare selection before Continue) nothing is asked. "Abandon booking?" is left only for the Sprint 4 sample cart.
- NMA-1815: Back returns to the results with the selection kept; the pencil asks "Revise your search?" before going back to the Fare Finder.
- NMA-1836 (status FUNNEL): the return leg uses the same Accommodations screen and rules.

**Design system alignment (refinement pass)**

- Class buttons use the results card's button: name, "from" over the amount, the Sale tag and "N left at this price".
- The selected class uses the selected surface with a brand border and primary text, as the selected fare card and segmented control do.
- The price note is the results note (small text with the info button).
- A bundle is one card: the choice, and under it, when selected, About the room and Amenities by segment. The price sits under the bundle name so long names don't wrap beside it.
- No new components or tokens; business rules are unchanged.

**New prototype controls**

- Points balance, signed in (Sprint 6): 12,450 points or 60 points (fewer than 100).
- Superliner levels (Sprint 6): both available, lower sold out, upper sold out. Hidden since Dec 31, 2026.
- Points for a guest (Sprint 6): defaults to seeing points without signing in and signing in when a class is chosen (design recommendation, 24 December 2026); the other option asks to sign in when points are turned on (NMA-691 as written).

**Conflicts and open questions**

- NMA-691 vs Sprint 4 refinement 7: the story asks a guest to sign in when they turn on points on the Fare Finder; Sprint 4 says sign in after choosing a fare. Kept the Sprint 4 rule as the default and put NMA-691's version behind the control. Needs a decision.
- Sold-out room types: shown disabled; Caitlin to confirm S3P can return them.
- After signing in for points: should TripLink or Pass Rider defaults apply (Ravi's question)?
- The 15-minute session timeout during sign-in (Brian's scenario) isn't modeled.
- Bundle identity: the prototype keys bundles by room type and position; confirm the back end gives a stable key so a selection survives Back.
- Superliner levels are mocked on one segment only.

**Tests**: `tests/prototype/sprint6-accommodations.cjs`. `sprint5-results.cjs` was updated where Sprint 6 changed the screen on purpose (title, tag, class buttons, bundles instead of class combinations, Revise search).

## Master alignment and placeholder map

- **New booking errors:** the Auto Train notice sits above the trip tabs, and being offline at Find trains shows a red toast instead of a banner.
- **Assistance:** follow-up answers (Mobility needs, Large service animal) are labeled select rows with a chevron; "From profile" shows while the answer still matches the profile. The traveler heading shows only when there's more than one traveler. The accessible seat or large service animal rule is unchanged.
- **Mobility needs:** Save is always available and shows "Choose an option to continue." when nothing is chosen. Clear resets the page's answers.
- **Station map:** without a Google key the map is an offline stand-in built from Natural Earth data. See GOOGLE-MAPS.md.


## Full-screen pages on iPhone landscape and iPad (master layouts)

- On iPhone landscape, iPad portrait and iPad landscape, booking screens are full-screen pages instead of a sheet or centered card: status bar, white header with a centered title, a centered content column (350px iPhone landscape, 572px iPad portrait, 544px iPad landscape) and a full-width white footer with the buttons in the column. iPhone portrait is unchanged.
- The portrait master tuning (iOS station codes, text-link Clear, red offline bar, field sizes) now applies in every layout.
- Select station: the header spans the page; the tabs and map stay in the column. On iPad the map's station cards span the map.
- The Pay with points switch keeps its 32px master height with a 44px touch area.
- Mobility needs intro reads "If you’re traveling without a wheelchair…", as in the master.
- Not changed (on hold): Station details.

## Fare Finder pre-fill from the last search (NMA-600 scenario 9)

- A returning user (signed in, with an earlier search) opens New booking with From and To filled from the most recent search (New York to Washington in the sample data). First-time users and guests see the hint text.
- Each Find trains with both stations saves that pair for the next booking. Signing out clears it.
- The story's reset (6 hours or midnight) is not simulated; the prototype has no clock. The story wording for that rule is ambiguous and needs confirming.
- No new elements: the filled station fields are the existing ones.

## Profile: Middle initial joins the name

- The row, editor and field are labeled "Middle initial" and take one letter, added once (NMA-19 BR2 AC4).
- On save, the initial joins the name ("Alex J Rivera") in Profile, on the Account sheet and in the member's own traveler name (Pass Rider "Travelers on your pass", traveler summaries, the Mobility needs heading), and the Middle initial row is hidden. The confirmation dialog says how the name will read.
- A "Middle name" label with a full-name entry was tried on 5 December 2026 and reverted the same day.

## Scroll position between screens

- Going forward starts the next screen at the top: opening a screen, Save, Done, choosing a value (a station, a date), Find trains. This includes the screen a Save returns to.
- Back, Close, Cancel and Escape keep the previous screen where it was.
- Choosing Discard in the "Discard changes?" dialog counts as going forward: the screen it lands on starts at the top. Keep editing stays on the editor.
- After a Save, keyboard focus still returns to the row that opened the editor; that row can now be below the visible area until the user scrolls.

## Alerts and toasts follow the masters

- **Alerts** (info, warning, error, success) are the master alert: content-column width with a 4px status rule on top, at the top of the screen's content. Moved to the top: the search error and "taking longer" alerts on New booking (they share the Auto Train notice slot above the trip tabs) and the offline alert on Select travelers. A new alert scrolls the screen to the top so it is seen.
- **Offline note on a screen** (search results and others) is now that same warning alert at the top of the content, not a separate strip under the header.
- **Toasts** are one bar everywhere: content-column width on iPhone (left-aligned text, icon on the left), hugging its text and centered on iPad, 24px above the footer or tab bar of the screen on top, or 24px above the bottom edge when there is neither. Red for errors, including every "You're offline. Connect to…" message; dark blue for the rest.
- **Map messages** ("No stations in this area…", the offline note) are the same bar at the bottom of the map, as in master 3. With a station card open they move to the top of the map so the two never overlap.
- Left where they are, because they stand in for a section's content: the location and nearby-stations messages inside the station list, and "The map couldn't load" inside the map area.

## Sprint 4 coverage follow-ups (8 December 2026)
Changes made to close shortfalls in the Sprint 4 coverage review. Business rules come from the stories; nothing else changed.
- **NMA-1084 Scenario 5:** after a pan or zoom out leaves no stations in view, the map zooms out from the middle of that area until the nearest station is in view, and says so. A zoom in to an empty area keeps the zoom and the "No stations in this area" message, so people stay free to pan and zoom. No distance cap on the map: the 150-mile cap belongs to the Near you list (NMA-1085).
- **NMA-611:** Traveling alone? says the Unaccompanied Minors policy will be added there from AEM.
- **NMA-1016 AC4:** the Business tab helper, the cleared-stations notice and the unavailable Auto Train rows now mention contacting an Amtrak agent. No layout change.
- **NMA-1018 BR#5.1:** a round trip uses 2 companion passes per companion. The Companions counter stops at what the remaining passes cover; a count that no longer fits (for example after switching to Round-trip) shows "A round trip uses 2 passes per companion."
- **NMA-628 and NMA-27 (Profile):** Other needs lists Service animal (small or medium: skill or task and size, Small or Medium) and Large service animal (skill or task only) as separate options; choosing one clears the other. Only a large service animal is exclusive with Accessible seat when a wheelchair is brought. Save on either page shows an error for each missing answer. Booking still asks only about a large service animal before search; a small or medium animal saved in Profile is carried to Traveler information.
- **Profile assistance has no “I do not need assistance” option (21 December 2026).** Profile offers *I have a disability* and *Station assistance* only. A member with no needs leaves the row as *Not added*; *Clear* then *Save* removes saved answers. An earlier saved “I do not need assistance” answer reads as *Not added* and opens with nothing chosen. Booking keeps the option (design update 14 December 2026).
- **Profile assistance matches Figma PA.1–PA.11 (NEW_Sprint-4, 346:125630; 21 December 2026).** The form heading is the member’s name (was “Traveler 1”), the legend is “Type of assistance”, the needs question is “Do you have other needs?”, and Large service animal uses the booking help text. Figma PA.1 alone says “Assistance type”; the prototype uses “Type of assistance” on every state. PA.3 and PA.5 still show “I do not need assistance”, which is left out on request. PA.5’s “From profile” line on the Mobility needs row isn’t shown inside Profile.
- **Pass Rider Select travelers matches Figma TR.0 (NEW_Sprint-4, 2:32877; 21 December 2026).** Layout, cards and buttons already matched; two copy lines changed: “You can bring family, and if you have enough passes, companions.” and “5 of 16 passes left this year” (no period). Pass Rider rules are unchanged.
- **Employee pass has no Relationship dropdown in any state (21 December 2026).** The editor asks only for Pass number and Personal index number, as in Figma ED.17–ED.20. The relationship (employee, retiree, spouse, dependent) is read from the pass record and still drives every Pass Rider rule (NMA-1016, 1017, 1018). In the prototype a newly added pass takes the relationship from the scenario’s pass record, or Employee when there is none.
- **Profile shows the pass number only, never the relationship (21 December 2026).** The Employee pass row reads “418•••74”; the editor label is always “Pass number” with “Must be 9 digits.”, and the dependent age line is no longer shown in the editor (the rule itself is unchanged and still appears in the Saved pass card when a dependent can’t book alone).
- **Employee pass spacing matches Figma ED.17–ED.20 (gallery 2:5878, 2:5921, 2:5972, 2:6015).** Label, input, helper and error rows sit on the same pixel rows as the design in the empty, saved, format-error and not-matched states; the Saved pass card is 190px tall with two equal columns.
- **Same station picked twice: only the invalid cell is red (21 December 2026).** In Select station, the cell being edited (From or To) gets the red border and the other keeps its normal border; the message under the group and the rule itself are unchanged. **Since 22 December 2026 this applies when the edited field is empty.** When it already holds a valid station, that station stays, nothing turns red, and a blue info toast says why the tap did nothing: “Birmingham (BHM) is already your departure station.” (or “arrival station” when editing From). The toast sits 24px above the pinned button bar, or 24px above the bottom edge when the screen has none, and goes after 5 seconds or as soon as the route changes. The map keeps its dialog.
- **NMA-621:** Profile shows the same About links as booking (wheelchair space, accessible seats, station assistance, service animals).
- **NMA-21:** Verify it's you checks what sign-in checks (required fields, email or Guest Rewards number format, password length, wrong password) and refuses valid details for a different member. Offline, the Change email pages say a connection is needed. Every Change email page has a centered Privacy policy placeholder link. All three pages (Verify it's you, Change your email, Check your email) follow the NMA-21 Figma card: the Amtrak logo, a 32px heading, fields without required markers, a password eye on Verify it's you, and the main button in the page (Sign in, Send code, Verify). They open in the app's drawer, so Cancel stays in the drawer header. The app's offline toast does not show on these pages; they are a web view, so only their own error banner appears.
- **NMA-23:** Apt, suite or unit, when filled, takes 2 to 32 letters, numbers, spaces and # - / . , '. International postal codes are checked against the country's format (sample countries) or a general 2 to 10 character format.

**Toast motion (2026-12-09)**
- Enter: rises 16px from just above the footer while fading in, 360 ms on one soft ease-out (cubic-bezier(0.22, 1, 0.36, 1)), the same for every kind. No scale, shadow change or overshoot. The icon has no motion of its own.
- Stay: about 4 s, plus 1 s per 10 words, up to 8 s. Hovering or touching the toast pauses it. Standing messages (offline) stay until the condition clears.
- Exit: fades and drops 8px in 220 ms. A new toast replacing an old one cross-fades in place.
- Swipe down on a toast to dismiss it; a short drag springs back. Taps go through the toast to the screen, so it never blocks a button.
- Errors are announced assertively, others politely. Android browsers get a light vibration on arrival (iOS Safari doesn't support it). Reduced motion: a 150 ms fade only.


**Alert banners can always be closed (2026-12-09)**
- Every in-app alert banner has a close X, matching the Figma Alert with "Show close" on. Banners that already had their own close keep it. The web view verification pages (NMA-21) are excluded, and toasts are unchanged.
- Closing hides that message on the current screen and moves focus to the screen title. It shows again if the screen is opened again or the message changes.
- Alerts sit at the top of the content, under the header. Offline is only ever a toast, except on the web view pages.

**Select station: getting back to the locations (2026-12-31, not decided)**
- Question from development: a search such as Newark lists several locations. Once one is tapped, its stations replace the list and there is no way back to the others.
- Prototype control **After a location is tapped (Select station)** compares three answers. **Current** stays the default until one is chosen.
  - **Back returns to locations, with a caret:** Back goes to the locations with the search text kept and focus on the location that was tapped. A second Back leaves Select station. Escape does the same. The iPad split view has no Back on this pane, so it shows Change.
  - **Change link by the location:** in the "Near Newark, DE" heading. Back still leaves Select station.
  - **Stations open under the location:** one open at a time, the closest five, then Show more stations. Tapping the location again closes it.
- In all three, the X still clears the search.

**Profile: Service animal check box (2026-12-31)**
- *Do you have other needs?* lists **Service animal** ("A small or medium trained service animal.") above Large service animal. Choosing one clears the other. Only a large service animal is exclusive with Accessible seat when a wheelchair is brought.
- The check box opens *Do you travel with a service animal?* with "I travel with a service animal." chosen, then the skill or task and Small or Medium, all required. "I don’t have a service animal." clears the check box. The finished answers show as a Service animal row (skill or task, size).
- **No disability:** Accessible seat is the only option at first (NMA-28, NMA-996 AC1). Service animal shows once Accessible seat is chosen, because NMA-628 AC1 asks about a service animal only then and AC2 asks nothing without the seat. Clearing Accessible seat removes the service animal and says so.
- **Story gap:** NMA-628 has no Service animal check box. It says the member must answer "I don’t have a service animal" or "I travel with a service animal" (BR1.1) whenever AC1 applies. With the check box, leaving it clear means no service animal, so nobody is stopped at Save. The story needs an update, or the question has to open on its own.
- Booking is unchanged: Fare Finder asks only about a large service animal; small and medium are asked in Traveler information.

**Profile: service animal, international phone, +1 (2026-12-09)**
- Superseded 2026-12-31: the Service animal check box is back in Profile (see *Profile: Service animal check box*). Before that: Profile assistance no longer offers the small or medium "Service animal" option. Only "Large service animal" is left, as in booking. A small or medium animal saved earlier is dropped when the form opens. This differs from NMA-628 AC1, which asks for the small or medium option in Profile; the story needs an update.
- Phone: with International selected there is no "Add phone number" and no other numbers card. Home, business and extension are US/Canada only.
- The Profile phone row shows US/Canada numbers with +1, for example "+1 (215) 444-5358".

**Copy aligned with Figma (2026-12-09)**
- Offline on Profile, the edit screens, Passenger discounts and Discount rules: the error toast now reads "You’re offline. Connect to the internet to continue." (Figma PF.11, ED.7, DS.4, RL.3).
- The assistance loading button reads "Loading" (Figma TR.21, TR.29), with the square X button to cancel as before.
- Profile's Large service animal help text matches Figma PA.2: small or medium service animals are added in Traveler information after a fare is chosen.
- The dev-mode story notes (devstories.js) are regenerated from the coverage data with these changes.

**Sprint 5 and 6 modals follow the Sprint 4 patterns (2026-12-10)**
- Trip details stays a full-screen pushed screen (from the results and from Accommodations), as before.
- Sort and filter, Compare classes and Compare fares stay bottom sheets. The other Sprint 5 and 6 information (How prices are shown, Pass Rider pricing, the border, discounts, service alerts, How levels work) opens as a centered dialog (master ST.5) instead of a bottom sheet.
- Sort and filter's footer follows the Sprint 4 footer: the primary button ("Show N trains") with Clear all as a centered link under it. While offline, the toast sits 24px above that footer.
- Offline is only a toast. Trip details no longer shows an inline offline note; it now shows the offline toast like every other screen: "You’re offline. Times might not be up to date. Choosing a fare needs a connection." While a centered dialog is open, the dialog moves up so the toast sits below it, never on top of it.
- Alert banners in these screens carry only links (What to expect, More, Try again) and the close X; none have buttons.
- iPad and landscape are unchanged (their information sheets were already centered).

## Location gaps from Brian's notes (2026-12-11)

- **First launch of the map asks.** With location not yet asked, the system location prompt shows over the map the first time it opens (once per session, `mapFirstAsk` in stationmap.js). The map is already open behind it on the whole-US default view (or the most recent station). Don't Allow keeps that view and everything works. Allow moves the map to the user. If location was denied before, the system can't ask again, so the app shows "Allow location access to find Amtrak stations near you" with Not now and Open Settings. The list still never asks on its own.
  - Flag for Product (NMA-1084 Scenario 1): "Access to Map View does not require the user to grant location permission unless Current Location functionality is explicitly invoked." The prompt now shows without that tap, but the map never waits on the answer.
- **Approximate location on the map:** a shaded area only, no center dot. The first view and the my-location button zoom so the whole area fits (`accZoom`), then widen to the nearest station.
- **Distance format:** from 2 miles up, distances are whole numbers ("2 mi", "10 mi"); under 2 miles they keep one decimal ("0.7 mi"). The rule covers Near you, stations near a searched place, station details and the spoken labels.
- **Approximate location in the list:** titled "Stations in your area" (precise stays "Near you"), still sorted by distance with the 20 → 150 mile rule (NMA-1085 Scenario 7). Distances read "About". The note "Your location is approximate. Turn on Precise Location for more accurate nearby station results." with Use precise location shows only when the two closest stations are within twice the location accuracy of each other, so their order could be wrong.
- **Denied wording:** `NEAR_MSG.denied` is "Allow location access to find Amtrak stations near you" / "You can still search by name or browse the map." (configurable).
- Tests: stationsearch checks the first-launch prompt; other station suites mark the map as already asked (`V().mapAsked = true`).
- **One list card:** Stations in your area (or Near you) now sits in the same card as Saved, Recents and the full list, each under its own header (screens.js, `nearIn`). The approximate note has no icon and lines up with the header text.

## Default scenario: New member (2026-12-11)

- The prototype now opens on **New member** (signed in, no favorites, recents or earlier search), so the Fare Finder starts with empty From and To. Returning member, with New York to Washington filled from the last search (NMA-600 Scenario 9), is still in Prototype controls › Scenario. Reset demo goes back to New member.

## Billing address: Clear empties the form (2026-12-11)

- *Clear* keeps the same button and confirmation pattern, but it no longer removes the saved address. The dialog reads **Clear all address fields?** / "This empties every field except Country. Your saved address stays until you save, and you'll need to fill in the required fields to save." with Cancel and Clear (destructive).
- Clear empties Street address, Apt, City, State or province and ZIP or postal code, keeps the editor open and puts focus on Street address. Nothing is saved.
- Save then runs the usual checks: each empty required field shows its inline error ("Enter a street address of 2 to 32 characters.", "Enter a city.", "Choose a state.", "Enter a ZIP code.") and focus moves to the first one (NMA-23 BR4 AC3). Back asks *Discard changes?* and keeps the saved address.
- Clear shows when an address is saved or any field has text.
- Flag (NMA-23): the story title says Delete, and there's now no way to delete a saved address, only to replace it. Product to confirm.

## Location indicators and approximate alert, from the Sprint 4 gallery (2026-12-11)
- Figma ST.10 precise (211:116960): your location is a 12px red dot (red-700) inside a 22px ring, black at 20% with a 1px neutral-500 stroke.
- Figma ST.10 approximate (211:116826): a circle sized to the location's accuracy, with the same fill and stroke and no center dot.
- Figma ST.3 "location is approximate" (211:116423): the note is now an info Alert above List and Map. It has the Use precise location link and a close button, and closing it hides it for the session (`V().approxAlertOff`). It still shows only when the order could be wrong (the two closest stations are within the location's uncertainty). The list header stays "Stations in your area · within 20 mi", with distances reading "About".
- The station list card stroke was checked against ST.1 and ST.3: it is border/subtle (#ded7d2), which the prototype already uses.

## Select travelers: discount field, infant jump, Clear confirmation; middle initial Confirm (2026-12-11)
- Discount field (Figma TR.1 2:3488, unnamed traveler): it now matches the default Select. White surface, 1px border/default (#897f78), "Apply discount" placeholder in text-tertiary, helper "One discount per traveler. Proof may be needed when you travel." Cause: in css/components.css the disabled style matched `.ads-control:has(:disabled)`, so the hidden, disabled placeholder option made the whole field look disabled. The rule now only matches a disabled input, select or textarea that is a direct child (`:has(> select:disabled, …)`). Locked selects, such as the senior discount, still look disabled.
- 8 adults, then adding infants: each tap scrolled the list 26px. The browser's scroll anchoring was correcting a second time after `render()` had already restored the scroll position. `#device [data-scroll] { overflow-anchor: none; }` in proto.css stops it.
- Clear on Select travelers: if a discount or any assistance answer differs from a new booking, Clear first opens the centered destructive dialog **Clear traveler choices?** / "This removes the discounts and assistance you chose for each traveler and puts the travelers back to the defaults." with Cancel and Clear (destructive). Cancel keeps everything and returns focus to Clear. If only the traveler counts changed, Clear still resets straight away.
- Profile middle initial confirmation: the primary button now says **Confirm** instead of Save. The title ("Save “X” as your middle initial?") and body ("After saving…") are unchanged.

## Passenger discounts: one warning for Traveler with disability (2026-12-11)
- Choosing Traveler with disability without saved disability assistance shows **Complete assistance first** with the Go to assistance link (Figma DS.2). That is now the only message for this case. Save no longer shows a second, red "Traveler with disability can’t be saved yet" banner. Instead it brings the same warning back, even if it was closed, moves focus to Go to assistance and saves nothing (NMA-43 BR8 AC2).
- Closing the warning hides it until Traveler with disability is chosen again or Save is tapped.

## Required fields show their error when you leave them (2026-12-11)
- If the user enters a required field and leaves it without meeting its requirements, its inline error shows straight away, not only on Save. The error uses the same rules and wording as Save. Leaving a field once it meets its requirements removes its error.
- Where this applies:
  - Billing address: Street, City, State or province, ZIP or postal code
  - Phone: the mobile or international number
  - Employee pass: Pass number, Personal index number
  - Passenger discounts: Membership ID
  - Change email: Email or Guest Rewards number, Password, New email
  - Service animal: skill or task
- Checks that need the server (a wrong password, pass details that belong to someone else) still wait for Save.
- Optional fields get the same check, but only once something is typed in them. Leaving one empty never shows an error. Filled in incorrectly, these show their Save error when left:
  - Apt, suite or unit
  - Home, Business and Extension phone numbers
  - Date of birth
  - Apply code in New booking: "This code isn’t valid. Check it and try again."
  - Add a coupon in My coupons: "…Coupon codes should be 14 characters long."
  - Fare Finder discount code
- For codes, leaving the field never counts as one of the two tries (NMA-613). Only Add or Apply does.
- After Clear, the empty fields look normal. Errors show only when the user tries to save, or enters a field and leaves it incomplete. Focus the prototype moves itself (Clear, a screen opening, a redraw) doesn't count as entering a field.
- Code:
  - `BLUR_CHECKS` in interact.js maps each form to its required fields and to the same error function its Save uses: `addressErrors`, `phoneErrors`, `employeeErrors`, `rpaError`, `newEmailError`.
  - `renderSoon()` in core.js waits for a pressed pointer to be released before redrawing. Leaving a field by tapping Save, Back or Clear no longer risks losing the tap.

## Search results: Trip Card - Final (Figma Sprint 5, 379:14010)

The results screen (Concept 1, the default) now mirrors the "Trip Card - Final" section of the Sprint 5 Figma file.

- **Card header:** white with a rule under it; Acela keeps the blue tint. It ends with a "Details" link and chevron. The whole header is still one button that opens trip details.
- **New train:** a flag in the card's top left corner instead of a pill beside the name.
- **More than one service:** "+ 1 service" (or "+ 2 services") instead of "+ additional service", on the card and on the trip details page.
- **Card frame:** subtle border (#ded7d2) with the small elevation shadow.
- **Price note:** "One-way price per traveler." with "Discounts applied later." added only when a traveler discount or a code lowers a price on the list (Dec 29, 2026), and the number of results on its own line below. The points, discount and Pass Rider variants of the note are unchanged.
- **Filter band:** "Compare classes" and "Sort & Filter" are regular weight.
- **Header pill:** no edit icon on results. The pill still opens Edit search.

Open points for the team:

- The new note wording differs from the earlier NMA-1098 / NMA-1717 wording ("Seat prices are per traveler, one way"). Accommodations still uses the earlier wording.
- Figma shows 36px Back and Close buttons; the prototype keeps 44px for the touch target.
- Figma shows the discount callout on a sold-out card; the prototype still hides it there.

## Search results flow: Figma "NextGen Mobile App Designs - SPRINT 5 & 6", Master Screens (1:35)

Matched to the iPhone portrait light frames (390 wide). Layout boxes were checked against Figma node positions; text boxes are cap-trimmed (`text-box: trim-both cap alphabetic`) as in Figma. The device font is SF Pro, so glyph-level checks need a Mac or iPhone.

- **Results (836:30665):** navigation ends at 112px with 36px round buttons and a 40px search pill; 42px band with "Compare classes" and "Sort and Filter"; 40px card header; card heights 230 / 246 / 263 / 281 / 156. The "Search details" accordion is not on this concept.
- **Alerts (1327:342618):** ADS Alert banners with a "Read more" link and a close button. Station alerts are labeled by station code.
- **Filtered, no match (1327:306513):** a warning banner with "Clear filters" replaces the empty card.
- **Price (1158:39408) and Pass Rider (1327:366455) dialogs:** ADS Modal with a 52px header; Pass Rider uses headings and a rule-separated table.
- **Trip details (880:60170, 1327:295224):** 40px service band, 13px tabs, flat 44px amenity accordions, 88px class buttons in the footer.
- **No trains (1050:26462):** "No available trains on this route on Thu, Nov. 5" with two actions: "See trains on …" and "Change my search". The earlier third button (alternative date) is removed.
- **Sort & Filter (1092:56052):** "Sort by" card of radio rows (Departure Time, Most Direct, Shortest Trip, Lowest Fare) and a "Filters" card of accordions with count badges; Route starts collapsed unless a route is chosen; "Save" and "Clear" in the footer.

Open points against Figma (business rules and data kept as is):

- Default sort stays Most Direct (NMA-758); Figma shows Departure Time selected.
- The last time range reads "6pm - 12am" in Figma (corrected December 2026) and in the prototype.
- Golf stays in Add-ons when the trips returned offer it (Figma lists Bike and Pets).
- The band link reads "Sort and Filter" and the sheet title "Sort & Filter", as in Figma.
- Compare classes is unchanged: the Master Screens section is empty and the off-canvas exploration (tabs with photos) differs from the approved NMA-756 table.

## Motion system: navigation and presentation

One system with two ways of moving, defined in `motion.js` (tokens `MT` and `EASE` in `core.js`). Navigation and presentation enter on the same curve, `EASE.glide` = `cubic-bezier(0.3, 0.1, 0.1, 1)`; a surface that is dismissed leaves on `EASE.leave` = `cubic-bezier(0.4, 0, 0.8, 0.5)`, which starts gently and speeds up.

| Type | Used for | Movement | Timing |
|---|---|---|---|
| Navigation | Second-level screens and anything opened by a chevron: station selector, results, trip details, travelers, a deeper level inside a sheet | New screen slides in from the right; the screen underneath drifts left 28% and dims to 90%. Back reverses it. | `MT.nav` 380 ms |
| Presentation | Modals: New booking, drawers (Compare classes, Sort & Filter), covers, dialogs | Rises from the bottom over a scrim; the screen behind scales to 0.96. Closing sends it back down. A dialog rises 24px and fades. | `MT.present` 420 ms in, `MT.dismiss` 300 ms out |
| Tabs | The app tab bar and tabs inside a screen | The view changes in place: the new view rises 16px and fades in; the indicator slides. | `MT.tab` 280 ms |

- iPad sheets are centered cards, so they rise 40px and fade instead of traveling the full height.
- Reduced motion (system setting or the toolbar) replaces travel and scale with 120 ms fades.
- Removed for consistency: New booking growing out of the Book control, and the station selector growing out of the tapped field. Changing From to To inside the station selector stays a cross-fade, because it is the same screen.

## Compare classes drawer (Figma 1322:304876)

A tab per class (Coach, Business, First, Private room) replaces the comparison table. Each tab has a photo, a description, a bordered list of what the class offers, "What's included", and a Refund policy link that opens a deeper level inside the drawer. Private room adds a room type select and the amenities shared by every room.

- NMA-756 content is kept: every class has a tab. (The "Not on these trains" note was removed on 23 December 2026; the story does not ask for it.)
- Photos come from Figma for Coach and Roomette only. Other classes and rooms show a placeholder.
- Descriptions for Business, First, Bedroom, Family Room and Accessible Bedroom, and the Refund policy text, are sample copy.
- Icons added from the Figma library: shower, attendant, AGR rewards.

## Overlap fixes

- **New train flag:** the card header grows to 52px when the flag is present, so the flag sits above the service name (as in Figma Sprint 5 379:14010). The card is 168px instead of 156px.
- **Clear stations:** hidden while the From/To card is folded for searching, so it no longer sits on the search field. It returns with the card.

Implementation notes for the motion system:

- Every transition starts on the first painted frame of the new screen (`onPaint` in `motion.js`). Before this, the clock started while the screen was still being built, so the first visible frame had already skipped about a quarter of the travel.
- A re-render during a transition re-applies the animation at its current time and cancels the previous copy, so animations never stack.
- Each screen in a push has an opaque background, so the screen underneath doesn't show through the one sliding over it.
- The dimming of the screen underneath is a veil (`::after` opacity), not a filter, so nothing is repainted while it moves.
- The screen behind a sheet holds its settled-back scale in CSS (`.has-overlay .app`) for as long as the sheet is up.

## Sprint 5 screen gallery parity (17 Dec 2026)

The prototype's Figma view (iPhone, portrait, light) was matched to the Sprint 5 screen gallery (Figma `RQjEESMngqw2Uxodb979dD`, section `600:34080`). Screens were compared pixel by pixel at 390 × 844.

- **Status bar:** 17px time 20px from the edge; signal, Wi-Fi and a full battery.
- **Delayed trips (cards and Trip details):** no "Delayed" label in the card corner. Under each new time, the scheduled time is struck through and "Delayed" follows, both 13px in the warning color. Screen readers also get "by N minutes".
- **Trip row:** times are 17px; three equal columns; the arrow fills the middle column; "Details" is 13px; "+ 1 service", transfer counts and "Sale" are 12px.
- **Alerts:** the border alert reads "Customs and immigration inspection happens on the way and can add time. Every traveler needs a valid travel document." and can't be closed. The points alert is one line: "Promo codes and coupons don’t apply to points. Passenger discounts still apply."
- **Alert and info dialogs:** the body starts 8px under the header, 26px lines, 16px between blocks, a bold "Service alert · date" line and bold section headings that sit on their paragraph.
- **No trains match your filters:** a centered message with a "Clear filters" link (was a warning alert).
- **Sort & Filter:** "Sort and Filter" / "Sort & Filter" capitalization, "(n)" count in the link, time ranges with a hyphen ("12am - 6am").
- **Trip details:** a Service summary card when a trip has more than one service; a transfer is a row on the timeline ("Transfer", city, "45min layover"; a self-transfer adds "Change stations", see 2026-12-30); route times show the new time only for a delayed train.
- **Round trip:** the "Step 1 of 2" line is for screen readers only (the header names the leg).

Kept on purpose where the gallery differs (rules or content, not layout): Departure time as the default sort, canceled and sold-out trips in the list, each service's own stops and times in Trip details for multi-service trips, "Operated by a partner bus company", the amenities list, and "6pm - 12am" (the gallery reads "6pm - 12pm").

## Approved section match (Figma 1286:165863, 2026-12-30)

- **Compare room types** (1171:154206) is its own drawer: a tab per room type, photos, description, what the room has and "All Private Room amenities". Compare classes keeps its Room type select.
- **Self-transfer in Trip details** (1207:167281): "Change stations" under the transfer count and in the Service summary, then a dashed blue transfer block with the walk time, "Self-transfer" and "You will need to arrange your own transportation between stations". It also shows in Sprint 5 review. The walk time is sample data.
- "1 transfer" is in the primary text color everywhere.
- **67 Northeast Regional** (NYP to WAS) offers Coach from $23 on sale, Business $63 and Private Room from $214, as on 1142:86741 to 1142:86988. Room cards carry no Sale tag.
- **Chicago to Denver** (1238:56979; its Seat level choice was removed Dec 31, 2026): search Chicago (CHI) to Denver (DEN). It returns one direct train, 5 California Zephyr, with Coach from $79 on sale and Private Room from $463. Arrival times allow for the time zone (`tz`).
- **Low inventory on room types** (1142:86885, 1142:86988; NMA-1715 AC#2): a room type with its own count (`roomLeft`) shows "2 left" under its name, whether or not it is selected. 67 Northeast Regional has 2 Roomettes left; 19 Crescent has 1. The class tab keeps "N left at this price". Fares and seat levels show no count.
- Not taken from the section: the seat level choice (removed from the designs Dec 31, 2026), and the gray cart area (a placeholder; the prototype keeps Trip total).

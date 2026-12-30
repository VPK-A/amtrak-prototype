/* The study script. Tasks run in the working prototype (proto.html), set up for each task through `preset`.
   kind: 'do'    the tester acts in the prototype; success = ok(state) becomes true (state is posted by bridge.js)
         'look'  the tester looks and scrolls, then answers questions
         'pick'  screenshots of the layout options side by side, one preference question
   variants: testers are split across them; tasks that share a vkey get the same variant. Each sets FIG options (figlayer*.js).
   Scope: the Sale fare from tag to fare, and the Figma sections “Self-transfer user test” (1088:137027) and “User Test of minicart” (1088:123184) of the Sprint 5 approval file.
   Tasks whose screens or answer options changed have a new id (new suffix), so earlier answers are not mixed in.
   vask: { variantId: text } replaces the instruction for one variant; ok(state, memory, variantId) can check by variant.
   The script doc is the source for which tasks and questions run: R2, R4, the R7 task, R10, F2 and the F1 question about a preselected fare were removed there, so they are removed here.
   mix: true shows the answers in a different order for each tester (“Not sure” stays last); rot: n does the same for the first n answers, in the same order as the pictures of that task.
   Answers are always stored by their place in this file, so the order a tester saw does not matter to the hub.
   retired: true (or 2: it was still running when the December 18 to 23 round ended) on a task or a variant: testers no longer get it. It stays here so the hub can show the answers already collected.
   The same on a part: it no longer runs, and the hub lists it only if it has answers.
   added: 1, 2, ... marks tasks added in a later round, so answer codes from each earlier round can still be read (app.js, unpack). Never reorder or delete entries.
   Parts: S, X and M are the test. S is always first (first: true); X and M follow in either order. R, F, T and D are earlier rounds.
   Fare selection: every layout opens with only the class of service chosen (FIG.start 'class'); no room and no fare is selected.
   In the December 29 round it opens with the lowest fare selected, as in the Figma frames (study.js).
   swap: two tasks in a row with the same swap value are shown in either order, by tester. track: records something the tester did, without affecting success.
   options: a third value on a 'pick' option is a second image; tapping the option switches between them.
   auto: true on a 'do' task whose goal is a choice (a fare, a room, a save): once ok() is true the test moves on to the questions by itself.
   Tasks where the tester has to read the screen they reach keep the Done button, so they are not cut off while reading. */
var EASE = { id: 'ease', type: 'ease', q: 'How easy was that?' };
var PARTS = [
  { id: 'S', name: 'Sale tag', sprint: 'December 30 round', first: true },
  { id: 'X', name: 'Self-transfer wording', sprint: 'December 30 round' },
  { id: 'M', name: 'Mini cart versions', sprint: 'December 30 round' },
  { id: 'R', name: 'Results page', sprint: 'Sprint 5 designs', retired: true },
  { id: 'F', name: 'Fare selection', sprint: 'Sprint 6 designs', retired: true },
  { id: 'T', name: 'Messages', sprint: 'Toast placement', retired: true },
  { id: 'D', name: 'Discounts', sprint: 'Discount exploration (optional)', retired: true }
];
var AL = [
  { id: 'chevron', label: 'V1: one alert open, arrow below', fig: { alerts: 'chevron' } },
  { id: 'more', label: 'V2: one alert open, “More trip alerts” row', fig: { alerts: 'more' } },
  { id: 'accordion', label: 'V3: all alerts closed behind a “Trip alerts” row', fig: { alerts: 'accordion' } }
];
var TD = [
  { id: 'acc', label: 'Amenities that open and close', fig: {} },
  { id: 'list', label: 'Amenities listed with descriptions', fig: { td: 'list' } }
];
/* The fare selection designs: Full scroll version and Fare selection - direct trip (fares side by side). Aitac reference (stepped) is retired. */
var FC = [
  { id: 'stacked', label: 'Full scroll: fares in a list', fig: { fare: 'stacked' } },
  { id: 'nested', label: 'Fares side by side, swipe for more', fig: { fare: 'nested' } },
  { id: 'aitac', retired: true, label: 'Stepped: class card, then fares on a second screen', fig: { fare: 'aitac' } }
];
var FR = [
  { id: 'stacked', label: 'Full scroll: rooms listed, fares further down', fig: { fare: 'stacked' } },
  { id: 'nested', label: 'Fares inside the selected room', fig: { fare: 'nested' } },
  { id: 'aitac', retired: true, label: 'Stepped: room cards, then fares on a second screen', fig: { fare: 'aitac' } }
];
var OFFLINE = 'You’re offline. Connect to the internet to continue.';
var TO = [
  { id: 'bottom', label: 'Above the drawer', fig: { toast: { msg: OFFLINE, kind: 'error', pos: 'bottom' } } },
  { id: 'top', label: 'Under the header', fig: { toast: { msg: OFFLINE, kind: 'error', pos: 'top' } } }
];
/* Discount exploration. The scenario is the one on the Figma traveler screen: 2 adults, 1 senior and 1 child, with a Disability
   discount on Traveler 1. That gives a senior discount and 2 others (disability, child fare), so the named wording is
   “Senior discount will be applied +2”; the other two are the general wordings from the Figma section. */
var DPAX = { adult: 2, senior: 1, child: 1 };
/* “Savings will be applied in your cart” is retired. */
var DS = [
  { id: 'named', label: 'Named: “Senior discount will be applied +2”', fig: { disc: 'Senior discount will be applied +2', discMode: 'card' } },
  { id: 'general', label: 'General: “Your discounts will be applied in your cart”', fig: { disc: 'Your discounts will be applied in your cart', discMode: 'card' } },
  { id: 'savings', retired: true, label: 'General: “Savings will be applied in your cart”', fig: { disc: 'Savings will be applied in your cart', discMode: 'card' } }
];
/* Asked after each mini cart, word for word the same, so the two can be compared. */
var MCQ = [
  { id: 'src', type: 'choice', q: 'Where do those savings come from?', correct: 0, opts: ['Our traveler discounts, taken off the Sale fare', 'Only from choosing the Sale fare', 'The sale and our discounts added together', 'Not sure'] },
  { id: 'who', type: 'choice', q: 'Could you tell which travelers got a discount?', opts: ['Yes', 'No', 'Not sure'] },
  { id: 'sure', type: 'ease', q: 'How sure are you that all your discounts were applied?', lo: 'Not sure', hi: 'Very sure' }, EASE
];
var tp = function (s) { return s.top || {}; }, ui = function (s) { return (s.fig && s.fig.ui) || {}; }, has = function (s, t) { return s.info.indexOf(t) >= 0; };
/* Round 5 set-ups. BOS and WAS open on the list of trains; the sample trains are in study.js. */
var BOS = { scenario: 'returning', to: 'BOS', dep: '2033-10-12' }, WAS = { scenario: 'returning', to: 'WAS', dep: '2026-10-28' };
var BOS_FARES = { scenario: 'returning', to: 'BOS', dep: '2033-10-12', open: { trip: 't4', cls: 'Coach' } };
var cart = function (trip, v) { return { scenario: 'returning', to: 'BOS', dep: '2033-10-12', pax: { adult: 1, senior: 1 }, disc: 'military', code: 'T100', open: { trip: trip, cls: 'Coach' }, fig: { mc: v } }; };
var SX = [
  { id: 'self', label: 'V1: “Self-transfer”', fig: { sx: 'self' } },
  { id: 'between', label: 'V2: “Between stations”', fig: { sx: 'between' } },
  { id: 'change', label: 'V3: “Change stations”', fig: { sx: 'change' } }
];
/* Asked after each mini cart, word for word the same, so the two can be compared. */
var CARTQ = [
  { id: 'struck', mix: true, type: 'choice', q: 'What is the crossed-out price?', correct: 0, opts: ['The price for two before our discounts', 'The price before the sale', 'The price of a different fare', 'Not sure'] },
  { id: 'sure', type: 'ease', q: 'How sure are you that every discount was counted?', lo: 'Not sure', hi: 'Very sure' }, EASE
];
var on = function (s) { return s.on || {}; };
/* Round 6: one usability question for each thing we test, asked word for word the same after every version, and one preference question. */
var ASK = {
  sale: { id: 'ease', type: 'ease', q: 'How easy was it to understand what was on sale?' },
  xfer: { id: 'ease', type: 'ease', q: 'How easy was it to understand how you get from the bus to the train?' },
  cart: { id: 'ease', type: 'ease', q: 'How easy was it to see your total and what each discount took off?' }
}, WHY = { id: 'why', type: 'text', q: 'Why? (optional)' };
var saleOk = function (s, trip) { return tp(s).s === 's5fare' && tp(s).trip === trip && tp(s).cls === 'Coach' && on(s).fare === 'Sale' && on(s).cancel; };
var xferOk = function (s) { return tp(s).s === 's5trip' && tp(s).trip === 't10' && on(s).xfer; }, cartOk = function (s) { return tp(s).s === 's5fare' && on(s).sav; };
var XASK = 'You are going to Washington, DC. The 12:20 pm trip changes from a bus to a train in Philadelphia. Open it and find out how you get to the train. Tap Done when you know.';
var TASKS = [
  /* ---------- Results page ---------- */
  { id: 'R1', retired: true, part: 'R', stories: 'NMA-760', item: 'Station alerts: first impression', kind: 'look', vkey: 'al', variants: AL, preset: {},
    ask: 'You searched for trains from New York to Boston. Look at this screen as you would when choosing a train. Scroll if you like.',
    qs: [{ id: 'notice', type: 'choice', q: 'Did the screen tell you about any problems with service or at the station?', correct: 0, opts: ['Yes', 'No', 'Not sure'] },
      { id: 'count', type: 'choice', q: 'How many alerts were there?', correct: 2, opts: ['1', '3', '5', 'I did not notice'] },
      { id: 'ease', type: 'ease', q: 'How easy was it to get to the list of trains?' }] },
  { id: 'R3d', retired: true, part: 'R', stories: 'NMA-760', item: 'Station alerts: preferred layout', kind: 'pick',
    ask: 'Here are three ways to show alerts. Swipe sideways to see them all.', options: [['A', 'al-chevron.png'], ['B', 'al-more.png'], ['C', 'al-collapsed.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you are choosing a train?', opts: ['A: one alert open, arrow for more', 'B: one alert open, “More trip alerts” row', 'C: all alerts closed behind a “Trip alerts” row', 'No preference'] }] },
  { id: 'R5b', retired: 2, part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled and sold-out: preferred position', kind: 'pick',
    ask: 'Here are two ways to list canceled and sold-out trains. Swipe sideways to see both.', options: [['A', 'cx-inplace.png'], ['B', 'cx-bottom.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want?', opts: ['A: in the list at their scheduled time', 'B: at the bottom of the list', 'No preference'] }] },
  { id: 'R7q', retired: true, part: 'R', stories: 'NMA-1098', item: 'Prices explanation: preferred design', kind: 'pick',
    ask: 'Here are two ways to explain the prices. Swipe sideways to see both.', options: [['A', 'px-base.png'], ['B', 'px-guide.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which explains the prices best?', opts: ['A: a popup with one explanation', 'B: a popup split into seats and rooms', 'No preference'] }] },
  { id: 'R8c', retired: true, part: 'R', stories: 'NMA-1093', item: 'Trip details: route and amenities', kind: 'do', vkey: 'td', variants: TD, preset: { outcome: 'results' },
    ask: 'Find out if the 10:35 am train has a quiet car.',
    ok: function (s) { return tp(s).s === 's5trip' && tp(s).trip === 't4' && !!s.dtab && s.dtab !== 'route'; },
    qs: [{ id: 'quiet', type: 'choice', q: 'Is there a quiet car?', correct: 0, opts: ['Yes', 'No', 'I could not find it'] }, EASE] },
  { id: 'R8r', retired: true, part: 'R', stories: 'NMA-1093', item: 'Trip details: preferred amenities design', kind: 'pick',
    ask: 'Here are two ways to show what is on the train. Swipe sideways to see both.', options: [['A', 'td-acc.png'], ['B', 'td-list.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would help you most when you are choosing a train?', opts: ['A: each amenity opens for details', 'B: every amenity listed with its details', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'R9s', retired: 2, part: 'R', stories: 'Self-transfer', item: 'Trip details: self-transfer', kind: 'do', preset: { outcome: 'results', fig: { selfT: true } },
    ask: 'The 4:05 pm trip has a transfer. Find out what you do at the transfer.',
    ok: function (s) { return tp(s).s === 's5trip' && tp(s).trip === 't2'; },
    qs: [{ id: 'self', type: 'choice', q: 'What do you do at the transfer?', correct: 0, opts: ['Get to my next train on my own', 'Stay on the same train', 'Staff take me to my next train', 'I could not find it'] },
      { id: 'where', type: 'choice', q: 'Which city is the transfer in?', correct: 1, opts: ['New York', 'Philadelphia', 'Boston', 'Not sure'] },
      { id: 'worry', type: 'ease', q: 'How sure are you that you could make this transfer?', lo: 'Not sure', hi: 'Very sure' }, EASE] },
  { id: 'R11c', retired: true, part: 'R', stories: 'NMA-756', item: 'Compare classes', kind: 'do', preset: { outcome: 'results' },
    ask: 'You are thinking about a private room. Find out what comes with every private room.',
    ok: function (s) { return has(s, 's5-classes') && s.cmp === 'Rooms'; },
    qs: [{ id: 'incl', type: 'choice', q: 'What comes with every private room?', correct: 0, opts: ['Meals, lounge access and an attendant', 'Only a bed', 'A parking space', 'I could not find it'] },
      { id: 'help', type: 'ease', q: 'Would this help you choose a class?', lo: 'Not at all', hi: 'A lot' }, EASE] },

  /* ---------- Fare selection ---------- */
  { id: 'F1d', retired: true, part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: choosing a fare', kind: 'do', vkey: 'fc', variants: FC, auto: true, preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' } },
    ask: 'You chose Coach on the 10:35 am train. Now choose the Value fare.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Value'; },
    qs: [{ id: 'n', type: 'choice', q: 'How many fares were there?', correct: 2, opts: ['2', '3', '4', 'Not sure'] },
      { id: 'val', type: 'choice', q: 'How much was the Value fare?', correct: 1, opts: ['$35', '$45', '$55', 'Not sure'] }, EASE] },
  { id: 'F3d', retired: true, part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: preferred layout', kind: 'pick',
    ask: 'Here are three designs for choosing a fare. Swipe sideways to see them all.', options: [['A', 'fc-stacked.png'], ['B', 'fc-nested.png'], ['C', 'fc-aitac.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to compare fares and choose one?', opts: ['A: fares in one long list', 'B: fares side by side, swipe for more', 'C: choose the class, then its fares on a second screen', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'F3e', added: 1, retired: true, part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: preferred layout', kind: 'pick',
    ask: 'Here are two designs for choosing a fare. Swipe sideways to see both.', options: [['A', 'fc-stacked.png'], ['B', 'fc-nested.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to compare fares and choose one?', opts: ['A: fares in one long list', 'B: fares side by side, swipe for more', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  /* Coach: every tester tries both designs (swap puts them in either order), is asked to look through all the fares in each, then says which they prefer.
     No recall questions, and the test waits for Done so there is time to scroll and tap around. */
  { id: 'F1s', retired: 2, added: 3, part: 'F', swap: 'fc2', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: full scroll, tried', kind: 'do', preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' }, fig: { fare: 'stacked' } },
    ask: 'You chose Coach on the 10:35 am train. This is one of two designs for choosing a fare. Scroll through all the fares, tap around, then choose the Value fare. Tap Done when you have seen enough.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Value'; },
    qs: [{ id: 'cmp', type: 'ease', q: 'How easy was it to see all the fares and compare them?' }, EASE] },
  { id: 'F1n', retired: 2, added: 3, part: 'F', swap: 'fc2', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: fares side by side, tried', kind: 'do', preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' }, fig: { fare: 'nested' } },
    ask: 'You chose Coach on the 10:35 am train. This is one of two designs for choosing a fare. Swipe through all the fares, tap around, then choose the Value fare. Tap Done when you have seen enough.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Value'; },
    qs: [{ id: 'cmp', type: 'ease', q: 'How easy was it to see all the fares and compare them?' }, EASE] },
  { id: 'F3f', retired: 2, added: 3, part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: preferred design', kind: 'pick',
    ask: 'Here are the two designs you just tried. Swipe sideways to see both.', options: [['A', 'fc-stacked.png'], ['B', 'fc-nested.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you book?', opts: ['A: fares in one long list', 'B: fares side by side, swipe for more', 'No preference'] },
      { id: 'cmp', type: 'choice', q: 'Which makes it easier to compare the fares?', opts: ['A: fares in one long list', 'B: fares side by side, swipe for more', 'Both the same'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'F4d', retired: true, part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: choosing a room and a fare', kind: 'do', vkey: 'fr', variants: FR, auto: true, preset: { outcome: 'results', open: { trip: 't7', cls: 'Rooms' } },
    ask: 'You chose a private room on the 2:15 pm train. Choose the Bedroom, then the Flex fare.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).rtype === 'bedroom' && tp(s).fare === 'Flex'; },
    qs: [{ id: 'cost', type: 'choice', q: 'How much was the Roomette?', correct: 1, opts: ['$124', '$346', '$900', 'Not sure'] },
      { id: 'fare', type: 'choice', q: 'Was it clear the fares were for your room?', opts: ['Yes, right away', 'Yes, after a moment', 'No'] }, EASE] },
  { id: 'F5d', retired: true, part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: preferred layout', kind: 'pick',
    ask: 'Here are three designs for choosing a room and its fare. Each shows the Bedroom chosen. Swipe sideways to see them all.', options: [['A', 'fr-stacked.png'], ['B', 'fr-nested.png'], ['C', 'fr-aitac.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to choose a room and a fare?', opts: ['A: rooms listed, fares further down', 'B: fares inside the selected room', 'C: choose the room, then its fares on a second screen', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'F5e', added: 1, retired: true, part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: preferred layout', kind: 'pick',
    ask: 'Here are two designs for choosing a room and its fare. Each shows the Bedroom chosen. Swipe sideways to see both.', options: [['A', 'fr-stacked.png'], ['B', 'fr-nested.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to choose a room and a fare?', opts: ['A: rooms listed, fares further down', 'B: fares inside the selected room', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  /* Private room: the same pattern as Coach. Every tester tries both designs in either order, then says which they prefer. */
  { id: 'F4s', retired: 2, added: 4, part: 'F', swap: 'fr2', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: full scroll, tried', kind: 'do', preset: { outcome: 'results', open: { trip: 't7', cls: 'Rooms' }, fig: { fare: 'stacked' } },
    ask: 'You chose a private room on the 2:15 pm train. This is one of two designs for choosing a room and its fare. Look through the rooms and their fares, tap around, then choose the Bedroom and the Flex fare. Tap Done when you have seen enough.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).rtype === 'bedroom' && tp(s).fare === 'Flex'; },
    qs: [{ id: 'cmp', type: 'ease', q: 'How easy was it to see the rooms and the fares for each?' },
      { id: 'fare', type: 'choice', q: 'Was it clear the fares were for your room?', opts: ['Yes, right away', 'Yes, after a moment', 'No'] }, EASE] },
  { id: 'F4n', retired: 2, added: 4, part: 'F', swap: 'fr2', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: fares inside the selected room, tried', kind: 'do', preset: { outcome: 'results', open: { trip: 't7', cls: 'Rooms' }, fig: { fare: 'nested' } },
    ask: 'You chose a private room on the 2:15 pm train. This is one of two designs for choosing a room and its fare. Look through the rooms and their fares, tap around, then choose the Bedroom and the Flex fare. Tap Done when you have seen enough.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).rtype === 'bedroom' && tp(s).fare === 'Flex'; },
    qs: [{ id: 'cmp', type: 'ease', q: 'How easy was it to see the rooms and the fares for each?' },
      { id: 'fare', type: 'choice', q: 'Was it clear the fares were for your room?', opts: ['Yes, right away', 'Yes, after a moment', 'No'] }, EASE] },
  { id: 'F5f', retired: 2, added: 4, part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: preferred design', kind: 'pick',
    ask: 'Here are the two designs you just tried. Each shows the Bedroom chosen. Swipe sideways to see both.', options: [['A', 'fr-stacked.png'], ['B', 'fr-nested.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you book?', opts: ['A: rooms listed, fares further down', 'B: fares inside the selected room', 'No preference'] },
      { id: 'clear', type: 'choice', q: 'Which makes it clearer which fares go with your room?', opts: ['A: rooms listed, fares further down', 'B: fares inside the selected room', 'Both the same'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  /* ---------- Messages (toasts) ---------- */
  { id: 'T1', retired: true, part: 'T', stories: 'Toast', item: 'Info toast in its normal place', kind: 'look', preset: { auto: false, pay: 'points', toastDelay: 1200, fig: { toast: { msg: 'Coupon and promotion codes can’t be used with points.', kind: 'info', pos: 'bottom' } } },
    ask: 'You are starting a booking and just turned on “Pay with points”. Look at the screen.',
    qs: [{ id: 'saw', type: 'choice', q: 'Did a message appear?', correct: 0, opts: ['Yes', 'No', 'Not sure'] },
      { id: 'what', type: 'choice', q: 'What did it tell you?', correct: 0, opts: ['Codes can’t be used with points', 'My code was added', 'I am offline', 'I did not read it'] },
      { id: 'ease', type: 'ease', q: 'How easy was the message to notice?' }] },
  { id: 'T2', retired: true, part: 'T', stories: 'Toast', item: 'Offline toast', kind: 'look', vkey: 'to', variants: TO, preset: { auto: false },
    ask: 'Your phone just lost its connection. Look at the screen.',
    qs: [{ id: 'what', type: 'choice', q: 'What is the app telling you?', correct: 0, opts: ['I am offline and need to connect to continue', 'My search found no trains', 'Nothing has changed', 'Not sure'] },
      { id: 'cover', type: 'choice', q: 'Did the message get in the way of anything you needed?', opts: ['No', 'Yes', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How easy was the message to notice?' }] },
  { id: 'T3', retired: true, part: 'T', stories: 'Toast', item: 'Offline toast: preferred placement', kind: 'pick',
    ask: 'Here are two places for the offline message. Swipe sideways to see both.', options: [['A', 'to-bottom.png'], ['B', 'to-top.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Where should this message appear?', opts: ['A: above the buttons at the bottom', 'B: at the top, under the title', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },

  /* ---------- Discount exploration (optional part) ---------- */
  { id: 'D1s', retired: 2, part: 'D', stories: 'Discount exploration', item: 'Setting up a discount on the traveler screen', kind: 'do', auto: true, preset: { auto: false, disc: 'pwd', pax: { adult: 2, child: 1 } },
    ask: 'You are booking for 2 adults and a child. One adult has a disability discount. Your mother, who is 70, is coming too. Add her and save.',
    ok: function (s) { return !!s.pax && s.pax.senior === 1 && s.pax.adult === 2 && s.stack.length <= 1; },
    qs: [{ id: 'auto', type: 'choice', q: 'Does your mother get a discount?', correct: 0, opts: ['Yes, automatically', 'Only with a code', 'No', 'Not sure'] },
      { id: 'next', type: 'choice', q: 'Where will you see your discounts next?', opts: ['In the list of trains', 'When I choose a fare', 'In my cart', 'Not sure'] },
      { id: 'set', type: 'ease', q: 'How sure are you that your discounts are set?', lo: 'Not sure', hi: 'Very sure' }, EASE] },
  { id: 'D2s', retired: 2, part: 'D', stories: 'NMA-764', item: 'Card labels: will my discount be applied?', kind: 'look', vkey: 'ds', variants: DS, preset: { outcome: 'results', disc: 'pwd', pax: DPAX },
    ask: 'You are booking for 2 adults, a senior and a child. Your trip has a senior discount and 2 other discounts. Look at the list of trains.',
    qs: [{ id: 'disc', type: 'choice', q: 'What will happen with your senior discount?', correct: 0,
        opts: ['It comes off later, in my cart; these prices do not include it yet', 'These prices already include it', 'I need to enter a code to get it', 'Not sure'] },
      { id: 'plus', only: ['named'], type: 'choice', q: 'What does “+2” mean?', correct: 0, opts: ['2 more discounts also apply', '2 more travelers get the discount', '$2 off', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How confident are you that your discounts will be taken off before you pay?', lo: 'Not confident', hi: 'Very confident' }] },
  { id: 'D3s', retired: true, part: 'D', stories: 'NMA-764', item: 'Card labels: preferred wording', kind: 'pick',
    ask: 'Here are three ways to word the discount line on each train. Swipe sideways to see them all.', options: [['A', 'dx-named.png'], ['B', 'dx-general.png'], ['C', 'dx-savings.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes you most confident that your discounts will be applied?', opts: ['A: “Senior discount will be applied +2”', 'B: “Your discounts will be applied in your cart”', 'C: “Savings will be applied in your cart”', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'D3t', retired: 2, added: 2, part: 'D', stories: 'NMA-764', item: 'Card labels: preferred wording', kind: 'pick',
    ask: 'Here are two ways to word the discount line on each train. Swipe sideways to see both.', options: [['A', 'dx-named.png'], ['B', 'dx-general.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes you most confident that your discounts will be applied?', opts: ['A: “Senior discount will be applied +2”', 'B: “Your discounts will be applied in your cart”', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  /* The Sale tag on its own first: one adult, no discounts, so the Sale price is not mixed up with traveler discounts. */
  { id: 'D7', retired: 2, part: 'D', stories: 'NMA-755, 1714', item: 'Sale tag: from the tag to the Sale fare', kind: 'do', auto: true, preset: { outcome: 'results', fig: { fare: 'nested' } },
    ask: 'For this one, you are traveling alone with no discounts. Coach on the 10:35 am train has a “Sale” tag. Tap Coach, then choose the fare the tag is about.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).trip === 't4' && tp(s).fare === 'Sale'; },
    qs: [{ id: 'tag', type: 'choice', q: 'What did the “Sale” tag on the train list tell you?', correct: 0, opts: ['Coach has a lower-priced Sale fare', 'Every Coach fare is on sale', 'My own discounts were taken off', 'Not sure'] },
      { id: 'get', type: 'choice', q: 'How do you get the Sale price?', correct: 0, opts: ['Choose the Sale fare', 'Choose any Coach fare', 'Enter a code', 'Not sure'] },
      { id: 'clear', type: 'ease', q: 'How clear is the “Sale” tag?', lo: 'Confusing', hi: 'Clear' }, EASE] },
  /* Two mini carts. Every tester tries both; swap puts them in either order. The savings drawer always starts closed and opens on a tap.
     Each has its own train, so the amounts from the first do not answer the second. */
  { id: 'D8i', retired: 2, part: 'D', swap: 'mc', stories: 'NMA-773, 1091', item: 'Mini cart: simple strikethrough', kind: 'do', preset: { outcome: 'results', disc: 'pwd', pax: DPAX, open: { trip: 't4', cls: 'Coach' }, fig: { fare: 'nested', mc: 'inline' } },
    ask: 'You are booking the 10:35 am train for 4 travelers with discounts. Choose the Sale fare. Then use the bottom of the screen to find your total and how much you save.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Sale'; },
    qs: [{ id: 'pay', type: 'choice', q: 'What is the total for everyone?', correct: 1, opts: ['$140.00', '$115.50', '$24.50', 'Not sure'] },
      { id: 'save', type: 'choice', q: 'How much do you save?', correct: 0, opts: ['$24.50', '$35.00', '$115.50', 'Not sure'] }].concat(MCQ) },
  { id: 'D8d', retired: 2, part: 'D', swap: 'mc', stories: 'NMA-773, 1091', item: 'Mini cart: savings drawer, starts closed', kind: 'do', preset: { outcome: 'results', disc: 'pwd', pax: DPAX, open: { trip: 't7', cls: 'Coach' }, fig: { fare: 'nested', mc: 'breakdown' } },
    ask: 'You are booking the 2:15 pm train for 4 travelers with discounts. Choose the Sale fare. Then use the bottom of the screen to find your total and how much you save.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Sale'; },
    track: { id: 'opened', label: 'Opened the savings drawer on their own', on: function (s) { return !!ui(s).mc; } },
    qs: [{ id: 'pay', type: 'choice', q: 'What is the total for everyone?', correct: 1, opts: ['$112.00', '$92.40', '$19.60', 'Not sure'] },
      { id: 'save', type: 'choice', q: 'How much do you save?', correct: 0, opts: ['$19.60', '$28.00', '$92.40', 'Not sure'] }].concat(MCQ) },
  { id: 'D9', retired: 2, part: 'D', stories: 'NMA-764, 1091', item: 'Savings drawer: how the Sale fare and discounts connect', kind: 'do', preset: { outcome: 'results', disc: 'pwd', pax: DPAX, open: { trip: 't4', cls: 'Coach', fare: 'Sale' }, fig: { fare: 'nested', mc: 'breakdown' } },
    ask: 'The Sale fare is already chosen on the 10:35 am train. Find out how much your mother, the senior, pays.',
    ok: function (s) { return tp(s).s === 's5fare' && !!ui(s).mc; },
    qs: [{ id: 'mom', type: 'choice', q: 'How much does your mother pay?', correct: 1, opts: ['$35.00', '$31.50', '$17.50', 'Not sure'] },
      { id: 'struck', type: 'choice', q: 'What is the crossed-out $35.00 next to her price?', correct: 0, opts: ['The Sale fare, before her senior discount', 'The regular Coach fare, before the sale', 'What she saves', 'Not sure'] },
      { id: 'part', type: 'choice', q: 'Does “Total savings” include the money you save by choosing Sale over a higher fare?', correct: 1, opts: ['Yes', 'No, only our traveler discounts', 'Not sure'] }, EASE] },
  { id: 'D10', retired: 2, part: 'D', stories: 'NMA-773, 1091', item: 'Mini cart: strikethrough or savings drawer', kind: 'pick',
    ask: 'Here are the two versions you tried. Swipe sideways to see both. Tap B to open and close it.', options: [['A', 'mc-inline.png'], ['B', 'mc-closed.png', 'mc-open.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you book?', opts: ['A: the old and new price only', 'B: a “Savings applied” row I can open', 'No preference'] },
      { id: 'trust', type: 'choice', q: 'Which makes you more sure that every discount was applied?', opts: ['A: the old and new price only', 'B: a “Savings applied” row I can open', 'Both the same'] },
      { id: 'flow', type: 'choice', q: 'Where should your discounts show?', opts: ['Everywhere a price appears: train list, fares and cart', 'From fare selection onward', 'Only in the cart', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? Was anything about the sale or your discounts unclear? (optional)' }] },

  /* ========== First script of the December 29 round, replaced on December 30 before any outside tester took it. Kept so the task list stays in order. ==========
     Round 5, from December 29: Sale fares, self-transfer wording, mini cart. Runs on the current prototype (study.js). ==========
     Sale runs first: the other parts show Sale fares too, and would give the answers away. Self-transfer and Mini cart follow in either order. */

  /* ---------- Sale: what the tag means, from the train list to the fares ---------- */
  { id: 'S1', retired: true, added: 5, part: 'S', stories: 'NMA-755', item: 'Sale tag on the train list: what people expect', kind: 'look', preset: BOS,
    ask: 'You are planning a trip from New York to Boston, by yourself. Look through the trains as if you were booking. Stay on this list for now.',
    qs: [{ id: 'tag', mix: true, type: 'choice', q: 'Some Coach prices have a “Sale” tag. What does it tell you?', correct: 0, opts: ['Coach has a special low fare I can choose', 'Every Coach ticket on that train costs less', 'My own discounts were taken off', 'Not many seats are left', 'Not sure'] },
      { id: 'next', mix: true, type: 'choice', q: 'You tap a Coach price with a “Sale” tag. What do you expect to see?', correct: 0, opts: ['A few Coach fares, and Sale is one of them', 'One Coach ticket at the sale price', 'A place to enter a code', 'Not sure'] }] },
  { id: 'S2', retired: true, added: 5, part: 'S', stories: 'NMA-755, 1714', item: 'Sale fare: from the tag to the fare', kind: 'do', preset: BOS,
    ask: 'You decide on the 10:35 am train. Get Coach at the sale price. Then find out what happens if you cancel. Tap Done when you know.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).trip === 't4' && tp(s).cls === 'Coach' && on(s).fare === 'Sale' && on(s).cancel; },
    qs: [{ id: 'cur', mix: true, type: 'choice', q: 'Which Coach fare is selected?', correct: 0, opts: ['Sale', 'Value', 'Flex', 'Not sure'] },
      { id: 'what', mix: true, type: 'choice', q: 'On this screen, what is “Sale”?', correct: 0, opts: ['One of the fares, with its own price and rules', 'Money off any Coach fare', 'A discount because of who is traveling', 'Not sure'] },
      { id: 'cancel', mix: true, type: 'choice', q: 'You buy the Sale fare, then cancel before the train leaves. How much do you get back?', correct: 0, opts: ['Half', 'All of it', 'Nothing', 'Not sure'] }, EASE] },
  { id: 'S3', retired: true, added: 5, part: 'S', stories: 'NMA-755, 1714', item: 'Sale fare: changing to another fare', kind: 'do', preset: BOS_FARES,
    ask: 'Now your plans might change. On this train, choose a Coach fare that gives you all your money back if you cancel. Tap Done when you have it.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).trip === 't4' && tp(s).cls === 'Coach' && /^Flex/.test(on(s).fare); },
    qs: [{ id: 'still', mix: true, type: 'choice', q: 'Do you still get the sale price with the fare you just chose?', correct: 0, opts: ['No', 'Yes', 'Not sure'] },
      { id: 'match', type: 'choice', q: 'Think back to the “Sale” tag on the list of trains. Did it turn out to mean what you expected?', opts: ['Yes', 'Partly', 'No'] },
      { id: 'diff', type: 'text', q: 'What did you expect it to mean? (optional)' }, EASE] },

  /* ---------- Self-transfer: each tester gets one wording cold, on the list and in the details, then sees all three ---------- */
  { id: 'X1', retired: true, added: 5, part: 'X', stories: 'Self-transfer', item: 'Self-transfer on the train list: what people expect', kind: 'look', vkey: 'sx', variants: SX, preset: WAS,
    track: { id: 'opened', label: 'Opened Trip details before answering', on: function (s) { return tp(s).s === 's5trip'; } },
    ask: 'You are going from New York to Washington, DC. Look at the trip that leaves at 12:20 pm. Stay on this list for now.',
    qs: [{ id: 'expect', mix: true, type: 'choice', q: 'What do you think happens partway through that trip?', correct: 0, opts: ['I get myself to a different station for my next train', 'I change in the same station', 'I stay on until Washington', 'Staff or a shuttle take me to a different station', 'Not sure'] },
      { id: 'sure', type: 'ease', q: 'How sure are you about that?', lo: 'Not sure', hi: 'Very sure' }] },
  { id: 'X2', retired: true, added: 5, part: 'X', stories: 'Self-transfer', item: 'Self-transfer in Trip details: finding out what to do', kind: 'do', vkey: 'sx', variants: SX, preset: WAS,
    ask: 'Open the 12:20 pm trip and find out exactly what you do between the bus and the train. Tap Done when you know.',
    ok: function (s) { return tp(s).s === 's5trip' && tp(s).trip === 't10' && on(s).xfer; },
    qs: [{ id: 'where', mix: true, type: 'choice', q: 'Where does the bus drop you off, and where does your train leave from?', correct: 0, opts: ['North Philadelphia Station, then 30th Street Station', '30th Street Station for both', 'North Philadelphia Station for both', 'Not sure'] },
      { id: 'who', mix: true, type: 'choice', q: 'How do you get to your train?', correct: 0, opts: ['I arrange my own way there', 'Amtrak takes me there', 'I walk to another platform in the same station', 'Not sure'] },
      { id: 'worry', type: 'ease', q: 'How sure are you that you could make this transfer?', lo: 'Not sure', hi: 'Very sure' }, EASE] },
  { id: 'X3', retired: true, added: 5, part: 'X', stories: 'Self-transfer', item: 'Self-transfer: preferred wording', kind: 'pick', rot: true,
    ask: 'Here are three ways to say the same thing. You have to get yourself from one Philadelphia station to another. Swipe sideways to see all three.',
    options: [['“Self-transfer”', 'sx-self.png'], ['“Between stations”', 'sx-between.png'], ['“Change stations”', 'sx-change.png']],
    qs: [{ id: 'clear', rot: 3, type: 'choice', q: 'Which tells you best that you have to get to the other station on your own?', opts: ['“Self-transfer”', '“Between stations”', '“Change stations”', 'They are all the same'] },
      { id: 'pick', rot: 3, type: 'choice', q: 'Which would you want to see when you book?', opts: ['“Self-transfer”', '“Between stations”', '“Change stations”', 'No preference'] },
      { id: 'odd', rot: 3, type: 'choice', q: 'Which could confuse you most?', opts: ['“Self-transfer”', '“Between stations”', '“Change stations”', 'None of them'] },
      { id: 'why', type: 'text', q: 'Why? What words would you use? (optional)' }] },

  /* ---------- Mini cart: every tester uses both, in either order. Each has its own train, so the first does not answer the second. ---------- */
  { id: 'M1', retired: true, added: 5, part: 'M', swap: 'mc5', stories: 'NMA-773, 1091', item: 'Mini cart V1: opens from the trip total', kind: 'do', preset: cart('t4', 'v1'),
    ask: 'You are booking Coach on the 10:35 am train for yourself and your mother. You have a military discount, she has a senior discount, and you added a promo code. Find your total and what each discount takes off. Then tap Done.',
    ok: function (s) { return tp(s).s === 's5fare' && on(s).sav; },
    qs: [{ id: 'pay', mix: true, type: 'choice', q: 'What is the total for both of you?', correct: 0, opts: ['$55', '$70', '$35', 'Not sure'] },
      { id: 'save', mix: true, type: 'choice', q: 'How much do you save in all?', correct: 0, opts: ['$15', '$7', '$8', 'Not sure'] },
      { id: 'code', mix: true, type: 'choice', q: 'How much does the promo code take off?', correct: 0, opts: ['$7', '$4', '$15', 'Not sure'] }].concat(CARTQ) },
  { id: 'M2', retired: true, added: 5, part: 'M', swap: 'mc5', stories: 'NMA-773, 1091', item: 'Mini cart V2: opens from the total savings', kind: 'do', preset: cart('t7', 'v2'),
    ask: 'You are booking Coach on the 2:15 pm train for yourself and your mother. You have a military discount, she has a senior discount, and you added a promo code. Find your total and what each discount takes off. Then tap Done.',
    ok: function (s) { return tp(s).s === 's5fare' && on(s).sav; },
    qs: [{ id: 'pay', mix: true, type: 'choice', q: 'What is the total for both of you?', correct: 0, opts: ['$77', '$96', '$48', 'Not sure'] },
      { id: 'save', mix: true, type: 'choice', q: 'How much do you save in all?', correct: 0, opts: ['$19', '$9', '$10', 'Not sure'] },
      { id: 'code', mix: true, type: 'choice', q: 'How much does the promo code take off?', correct: 0, opts: ['$9', '$5', '$19', 'Not sure'] }].concat(CARTQ) },
  { id: 'M3', retired: true, added: 5, part: 'M', stories: 'NMA-773, 1091', item: 'Mini cart: preferred version', kind: 'pick', rot: true,
    ask: 'Here are the two versions you just used, with the same trip in both. Swipe sideways to see both. Tap a picture to open and close it.',
    options: [['Opens from “Trip total”', 'mc5-v1.png', 'mc5-v1-open.png'], ['Opens from “Total savings”', 'mc5-v2.png', 'mc5-v2-open.png']],
    qs: [{ id: 'pick', rot: 2, type: 'choice', q: 'Which would you want when you book?', opts: ['Opens from “Trip total”', 'Opens from “Total savings”', 'No preference'] },
      { id: 'save', rot: 2, type: 'choice', q: 'Which makes it clearer how much you save?', opts: ['Opens from “Trip total”', 'Opens from “Total savings”', 'Both the same'] },
      { id: 'sum', rot: 2, type: 'choice', q: 'Which makes it clearer how your total was worked out?', opts: ['Opens from “Trip total”', 'Opens from “Total savings”', 'Both the same'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },

  /* ========== Round 6, from December 30: comparisons. ==========
     Each thing we test has the same shape: the tester does the same task on every version, answers one usability question after each
     (word for word the same, so the versions compare directly), then picks between them side by side in one preference question.
     Versions come in a different order for each tester. Sale runs first, because the other parts show Sale fares too. */
  { id: 'S4', added: 6, part: 'S', swap: 'sale6', stories: 'NMA-755, 1714', item: 'Sale V1: “Sale” tag', kind: 'do', preset: Object.assign({ fig: { sale: 'sale' } }, BOS),
    ask: 'You are going to Boston on the 10:35 am train. Get Coach at the sale price, and find out what you get back if you cancel. Tap Done when you know.',
    ok: function (s) { return saleOk(s, 't4'); }, qs: [ASK.sale] },
  { id: 'S5', added: 6, part: 'S', swap: 'sale6', stories: 'NMA-755, 1714', item: 'Sale V2: “Sale fare” tag', kind: 'do', preset: Object.assign({ fig: { sale: 'fare' } }, BOS),
    ask: 'You are going to Boston on the 2:15 pm train. Get Coach at the sale price, and find out what you get back if you cancel. Tap Done when you know.',
    ok: function (s) { return saleOk(s, 't7'); }, qs: [ASK.sale] },
  { id: 'S6', added: 6, part: 'S', stories: 'NMA-755, 1714', item: 'Sale: preferred tag', kind: 'pick', rot: true,
    ask: 'Here are the two tags you just used, on the same train. Swipe sideways to see both.',
    options: [['“Sale”', 'sale-v1.png'], ['“Sale fare”', 'sale-v2.png']],
    qs: [{ id: 'pick', rot: 2, type: 'choice', q: 'Which would you rather see when you book?', opts: ['“Sale”', '“Sale fare”', 'No preference'] }, WHY] },

  { id: 'X4', added: 6, part: 'X', swap: 'sx6', stories: 'Self-transfer', item: 'Self-transfer V1: “Self-transfer”', kind: 'do', preset: Object.assign({ fig: { sx: 'self' } }, WAS), ask: XASK, ok: xferOk, qs: [ASK.xfer] },
  { id: 'X5', added: 6, part: 'X', swap: 'sx6', stories: 'Self-transfer', item: 'Self-transfer V2: “Between stations”', kind: 'do', preset: Object.assign({ fig: { sx: 'between' } }, WAS), ask: XASK, ok: xferOk, qs: [ASK.xfer] },
  { id: 'X6', added: 6, part: 'X', swap: 'sx6', stories: 'Self-transfer', item: 'Self-transfer V3: “Change stations”', kind: 'do', preset: Object.assign({ fig: { sx: 'change' } }, WAS), ask: XASK, ok: xferOk, qs: [ASK.xfer] },
  { id: 'X7', added: 6, part: 'X', stories: 'Self-transfer', item: 'Self-transfer: preferred wording', kind: 'pick', rot: true,
    ask: 'Here are the three wordings you just used. Swipe sideways to see all three.',
    options: [['“Self-transfer”', 'sx-self.png'], ['“Between stations”', 'sx-between.png'], ['“Change stations”', 'sx-change.png']],
    qs: [{ id: 'pick', rot: 3, type: 'choice', q: 'Which would you rather see when you book?', opts: ['“Self-transfer”', '“Between stations”', '“Change stations”', 'No preference'] }, WHY] },

  { id: 'M4', added: 6, part: 'M', swap: 'mc6', stories: 'NMA-773, 1091', item: 'Mini cart V1: opens from the trip total', kind: 'do', preset: cart('t4', 'v1'),
    ask: 'You are booking Coach on the 10:35 am train for yourself and your mother. You have a military discount, she has a senior discount, and you added a promo code. Find your total and what each discount takes off. Then tap Done.',
    ok: cartOk, qs: [ASK.cart] },
  { id: 'M5', added: 6, part: 'M', swap: 'mc6', stories: 'NMA-773, 1091', item: 'Mini cart V2: opens from the total savings', kind: 'do', preset: cart('t7', 'v2'),
    ask: 'You are booking Coach on the 2:15 pm train for yourself and your mother. You have a military discount, she has a senior discount, and you added a promo code. Find your total and what each discount takes off. Then tap Done.',
    ok: cartOk, qs: [ASK.cart] },
  { id: 'M6', added: 6, part: 'M', stories: 'NMA-773, 1091', item: 'Mini cart: preferred version', kind: 'pick', rot: true,
    ask: 'Here are the two versions you just used, with the same trip in both. Swipe sideways to see both. Tap a picture to open and close it.',
    options: [['Opens from “Trip total”', 'mc5-v1.png', 'mc5-v1-open.png'], ['Opens from “Total savings”', 'mc5-v2.png', 'mc5-v2-open.png']],
    qs: [{ id: 'pick', rot: 2, type: 'choice', q: 'Which would you rather see when you book?', opts: ['Opens from “Trip total”', 'Opens from “Total savings”', 'No preference'] }, WHY] }
];

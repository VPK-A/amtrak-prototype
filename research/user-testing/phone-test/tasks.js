/* The study script. Tasks run in the working prototype (proto.html), set up for each task through `preset`.
   kind: 'do'    the tester acts in the prototype; success = ok(state) becomes true (state is posted by bridge.js)
         'look'  the tester looks and scrolls, then answers questions
         'pick'  screenshots of the layout options side by side, one preference question
   variants: testers are split across them; tasks that share a vkey get the same variant. Each sets FIG options (figlayer*.js).
   Scope: the designs in the Figma sections “User testing screens” (node 3287:187992) and “Discount Exploration” (node 3371:178812) of the Sprint 5 and 6 file.
   Tasks whose screens or answer options changed have a new id (new suffix), so earlier answers are not mixed in.
   vask: { variantId: text } replaces the instruction for one variant; ok(state, memory, variantId) can check by variant.
   The script doc is the source for which tasks and questions run: R2, R4, the R7 task, R10, F2 and the F1 question about a preselected fare were removed there, so they are removed here.
   retired: true on a task or a variant: testers no longer get it. It stays here so the hub can show the answers already collected.
   The same on a part: it no longer runs, and the hub lists it only if it has answers.
   added: 1, 2, ... marks tasks added in a later round, so answer codes from each earlier round can still be read (app.js, unpack). Never reorder or delete entries.
   Parts: R and F are the main test (their order rotates). D is optional and is offered after them. T (messages) is retired.
   Fare selection: every layout opens with only the class of service chosen (FIG.start 'class'); no room and no fare is selected.
   swap: two tasks in a row with the same swap value are shown in either order, by tester. track: records something the tester did, without affecting success.
   options: a third value on a 'pick' option is a second image; tapping the option switches between them.
   auto: true on a 'do' task whose goal is a choice (a fare, a room, a save): once ok() is true the test moves on to the questions by itself.
   Tasks where the tester has to read the screen they reach keep the Done button, so they are not cut off while reading. */
var EASE = { id: 'ease', type: 'ease', q: 'How easy was that?' };
var PARTS = [
  { id: 'R', name: 'Results page', sprint: 'Sprint 5 designs' },
  { id: 'F', name: 'Fare selection', sprint: 'Sprint 6 designs' },
  { id: 'T', name: 'Messages', sprint: 'Toast placement', retired: true },
  { id: 'D', name: 'Discounts', sprint: 'Discount exploration (optional)', optional: true, mins: 7 }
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
  { id: 'R5b', part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled and sold-out: preferred position', kind: 'pick',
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
  { id: 'R9s', part: 'R', stories: 'Self-transfer', item: 'Trip details: self-transfer', kind: 'do', preset: { outcome: 'results', fig: { selfT: true } },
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
  { id: 'F1s', added: 3, part: 'F', swap: 'fc2', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: full scroll, tried', kind: 'do', preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' }, fig: { fare: 'stacked' } },
    ask: 'You chose Coach on the 10:35 am train. This is one of two designs for choosing a fare. Scroll through all the fares, tap around, then choose the Value fare. Tap Done when you have seen enough.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Value'; },
    qs: [{ id: 'cmp', type: 'ease', q: 'How easy was it to see all the fares and compare them?' }, EASE] },
  { id: 'F1n', added: 3, part: 'F', swap: 'fc2', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: fares side by side, tried', kind: 'do', preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' }, fig: { fare: 'nested' } },
    ask: 'You chose Coach on the 10:35 am train. This is one of two designs for choosing a fare. Swipe through all the fares, tap around, then choose the Value fare. Tap Done when you have seen enough.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Value'; },
    qs: [{ id: 'cmp', type: 'ease', q: 'How easy was it to see all the fares and compare them?' }, EASE] },
  { id: 'F3f', added: 3, part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: preferred design', kind: 'pick',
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
  { id: 'F4s', added: 4, part: 'F', swap: 'fr2', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: full scroll, tried', kind: 'do', preset: { outcome: 'results', open: { trip: 't7', cls: 'Rooms' }, fig: { fare: 'stacked' } },
    ask: 'You chose a private room on the 2:15 pm train. This is one of two designs for choosing a room and its fare. Look through the rooms and their fares, tap around, then choose the Bedroom and the Flex fare. Tap Done when you have seen enough.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).rtype === 'bedroom' && tp(s).fare === 'Flex'; },
    qs: [{ id: 'cmp', type: 'ease', q: 'How easy was it to see the rooms and the fares for each?' },
      { id: 'fare', type: 'choice', q: 'Was it clear the fares were for your room?', opts: ['Yes, right away', 'Yes, after a moment', 'No'] }, EASE] },
  { id: 'F4n', added: 4, part: 'F', swap: 'fr2', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: fares inside the selected room, tried', kind: 'do', preset: { outcome: 'results', open: { trip: 't7', cls: 'Rooms' }, fig: { fare: 'nested' } },
    ask: 'You chose a private room on the 2:15 pm train. This is one of two designs for choosing a room and its fare. Look through the rooms and their fares, tap around, then choose the Bedroom and the Flex fare. Tap Done when you have seen enough.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).rtype === 'bedroom' && tp(s).fare === 'Flex'; },
    qs: [{ id: 'cmp', type: 'ease', q: 'How easy was it to see the rooms and the fares for each?' },
      { id: 'fare', type: 'choice', q: 'Was it clear the fares were for your room?', opts: ['Yes, right away', 'Yes, after a moment', 'No'] }, EASE] },
  { id: 'F5f', added: 4, part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: preferred design', kind: 'pick',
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
  { id: 'D1s', part: 'D', stories: 'Discount exploration', item: 'Setting up a discount on the traveler screen', kind: 'do', auto: true, preset: { auto: false, disc: 'pwd', pax: { adult: 2, child: 1 } },
    ask: 'You are booking for 2 adults and a child. One adult has a disability discount. Your mother, who is 70, is coming too. Add her and save.',
    ok: function (s) { return !!s.pax && s.pax.senior === 1 && s.pax.adult === 2 && s.stack.length <= 1; },
    qs: [{ id: 'auto', type: 'choice', q: 'Does your mother get a discount?', correct: 0, opts: ['Yes, automatically', 'Only with a code', 'No', 'Not sure'] },
      { id: 'next', type: 'choice', q: 'Where will you see your discounts next?', opts: ['In the list of trains', 'When I choose a fare', 'In my cart', 'Not sure'] },
      { id: 'set', type: 'ease', q: 'How sure are you that your discounts are set?', lo: 'Not sure', hi: 'Very sure' }, EASE] },
  { id: 'D2s', part: 'D', stories: 'NMA-764', item: 'Card labels: will my discount be applied?', kind: 'look', vkey: 'ds', variants: DS, preset: { outcome: 'results', disc: 'pwd', pax: DPAX },
    ask: 'You are booking for 2 adults, a senior and a child. Your trip has a senior discount and 2 other discounts. Look at the list of trains.',
    qs: [{ id: 'disc', type: 'choice', q: 'What will happen with your senior discount?', correct: 0,
        opts: ['It comes off later, in my cart; these prices do not include it yet', 'These prices already include it', 'I need to enter a code to get it', 'Not sure'] },
      { id: 'plus', only: ['named'], type: 'choice', q: 'What does “+2” mean?', correct: 0, opts: ['2 more discounts also apply', '2 more travelers get the discount', '$2 off', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How confident are you that your discounts will be taken off before you pay?', lo: 'Not confident', hi: 'Very confident' }] },
  { id: 'D3s', retired: true, part: 'D', stories: 'NMA-764', item: 'Card labels: preferred wording', kind: 'pick',
    ask: 'Here are three ways to word the discount line on each train. Swipe sideways to see them all.', options: [['A', 'dx-named.png'], ['B', 'dx-general.png'], ['C', 'dx-savings.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes you most confident that your discounts will be applied?', opts: ['A: “Senior discount will be applied +2”', 'B: “Your discounts will be applied in your cart”', 'C: “Savings will be applied in your cart”', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'D3t', added: 2, part: 'D', stories: 'NMA-764', item: 'Card labels: preferred wording', kind: 'pick',
    ask: 'Here are two ways to word the discount line on each train. Swipe sideways to see both.', options: [['A', 'dx-named.png'], ['B', 'dx-general.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes you most confident that your discounts will be applied?', opts: ['A: “Senior discount will be applied +2”', 'B: “Your discounts will be applied in your cart”', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  /* The Sale tag on its own first: one adult, no discounts, so the Sale price is not mixed up with traveler discounts. */
  { id: 'D7', part: 'D', stories: 'NMA-755, 1714', item: 'Sale tag: from the tag to the Sale fare', kind: 'do', auto: true, preset: { outcome: 'results', fig: { fare: 'nested' } },
    ask: 'For this one, you are traveling alone with no discounts. Coach on the 10:35 am train has a “Sale” tag. Tap Coach, then choose the fare the tag is about.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).trip === 't4' && tp(s).fare === 'Sale'; },
    qs: [{ id: 'tag', type: 'choice', q: 'What did the “Sale” tag on the train list tell you?', correct: 0, opts: ['Coach has a lower-priced Sale fare', 'Every Coach fare is on sale', 'My own discounts were taken off', 'Not sure'] },
      { id: 'get', type: 'choice', q: 'How do you get the Sale price?', correct: 0, opts: ['Choose the Sale fare', 'Choose any Coach fare', 'Enter a code', 'Not sure'] },
      { id: 'clear', type: 'ease', q: 'How clear is the “Sale” tag?', lo: 'Confusing', hi: 'Clear' }, EASE] },
  /* Two mini carts. Every tester tries both; swap puts them in either order. The savings drawer always starts closed and opens on a tap.
     Each has its own train, so the amounts from the first do not answer the second. */
  { id: 'D8i', part: 'D', swap: 'mc', stories: 'NMA-773, 1091', item: 'Mini cart: simple strikethrough', kind: 'do', preset: { outcome: 'results', disc: 'pwd', pax: DPAX, open: { trip: 't4', cls: 'Coach' }, fig: { fare: 'nested', mc: 'inline' } },
    ask: 'You are booking the 10:35 am train for 4 travelers with discounts. Choose the Sale fare. Then use the bottom of the screen to find your total and how much you save.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Sale'; },
    qs: [{ id: 'pay', type: 'choice', q: 'What is the total for everyone?', correct: 1, opts: ['$140.00', '$115.50', '$24.50', 'Not sure'] },
      { id: 'save', type: 'choice', q: 'How much do you save?', correct: 0, opts: ['$24.50', '$35.00', '$115.50', 'Not sure'] }].concat(MCQ) },
  { id: 'D8d', part: 'D', swap: 'mc', stories: 'NMA-773, 1091', item: 'Mini cart: savings drawer, starts closed', kind: 'do', preset: { outcome: 'results', disc: 'pwd', pax: DPAX, open: { trip: 't7', cls: 'Coach' }, fig: { fare: 'nested', mc: 'breakdown' } },
    ask: 'You are booking the 2:15 pm train for 4 travelers with discounts. Choose the Sale fare. Then use the bottom of the screen to find your total and how much you save.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Sale'; },
    track: { id: 'opened', label: 'Opened the savings drawer on their own', on: function (s) { return !!ui(s).mc; } },
    qs: [{ id: 'pay', type: 'choice', q: 'What is the total for everyone?', correct: 1, opts: ['$112.00', '$92.40', '$19.60', 'Not sure'] },
      { id: 'save', type: 'choice', q: 'How much do you save?', correct: 0, opts: ['$19.60', '$28.00', '$92.40', 'Not sure'] }].concat(MCQ) },
  { id: 'D9', part: 'D', stories: 'NMA-764, 1091', item: 'Savings drawer: how the Sale fare and discounts connect', kind: 'do', preset: { outcome: 'results', disc: 'pwd', pax: DPAX, open: { trip: 't4', cls: 'Coach', fare: 'Sale' }, fig: { fare: 'nested', mc: 'breakdown' } },
    ask: 'The Sale fare is already chosen on the 10:35 am train. Find out how much your mother, the senior, pays.',
    ok: function (s) { return tp(s).s === 's5fare' && !!ui(s).mc; },
    qs: [{ id: 'mom', type: 'choice', q: 'How much does your mother pay?', correct: 1, opts: ['$35.00', '$31.50', '$17.50', 'Not sure'] },
      { id: 'struck', type: 'choice', q: 'What is the crossed-out $35.00 next to her price?', correct: 0, opts: ['The Sale fare, before her senior discount', 'The regular Coach fare, before the sale', 'What she saves', 'Not sure'] },
      { id: 'part', type: 'choice', q: 'Does “Total savings” include the money you save by choosing Sale over a higher fare?', correct: 1, opts: ['Yes', 'No, only our traveler discounts', 'Not sure'] }, EASE] },
  { id: 'D10', part: 'D', stories: 'NMA-773, 1091', item: 'Mini cart: strikethrough or savings drawer', kind: 'pick',
    ask: 'Here are the two versions you tried. Swipe sideways to see both. Tap B to open and close it.', options: [['A', 'mc-inline.png'], ['B', 'mc-closed.png', 'mc-open.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you book?', opts: ['A: the old and new price only', 'B: a “Savings applied” row I can open', 'No preference'] },
      { id: 'trust', type: 'choice', q: 'Which makes you more sure that every discount was applied?', opts: ['A: the old and new price only', 'B: a “Savings applied” row I can open', 'Both the same'] },
      { id: 'flow', type: 'choice', q: 'Where should your discounts show?', opts: ['Everywhere a price appears: train list, fares and cart', 'From fare selection onward', 'Only in the cart', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? Was anything about the sale or your discounts unclear? (optional)' }] }
];

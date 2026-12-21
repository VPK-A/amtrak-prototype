/* The study script. Tasks run in the working prototype (proto.html), set up for each task through `preset`.
   kind: 'do'    the tester acts in the prototype; success = ok(state) becomes true (state is posted by bridge.js)
         'look'  the tester looks and scrolls, then answers questions
         'pick'  screenshots of the layout options side by side, one preference question
   variants: testers are split across them; tasks that share a vkey get the same variant. Each sets FIG options (figlayer*.js).
   Scope: the designs in the Figma sections “User testing screens” (node 3287:187992) and “Discount Exploration” (node 3371:178812) of the Sprint 5 and 6 file.
   Tasks whose screens or answer options changed have a new id (new suffix), so earlier answers are not mixed in.
   vask: { variantId: text } replaces the instruction for one variant; ok(state, memory, variantId) can check by variant.
   The script doc is the source for which tasks and questions run: R2, R4, the R7 task, R10 and the F2 question were removed there, so they are removed here.
   Parts: R, F and T are the main test (their order rotates). D is optional and is offered after them.
   Fare selection: every layout opens with only the class of service chosen (FIG.start 'class'); no room and no fare is selected. */
var EASE = { id: 'ease', type: 'ease', q: 'How easy was that?' };
var PARTS = [
  { id: 'R', name: 'Results page', sprint: 'Sprint 5 designs' },
  { id: 'F', name: 'Fare selection', sprint: 'Sprint 6 designs' },
  { id: 'T', name: 'Messages', sprint: 'Toast placement' },
  { id: 'D', name: 'Discounts', sprint: 'Discount exploration (optional)', optional: true, mins: 5 }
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
/* The three fare selection designs: Full scroll version, Fare selection - direct trip (fares side by side) and Aitac reference (stepped). */
var FC = [
  { id: 'stacked', label: 'Full scroll: fares in a list', fig: { fare: 'stacked' } },
  { id: 'nested', label: 'Fares side by side, swipe for more', fig: { fare: 'nested' } },
  { id: 'aitac', label: 'Stepped: class card, then fares on a second screen', fig: { fare: 'aitac' } }
];
var FR = [
  { id: 'stacked', label: 'Full scroll: rooms listed, fares further down', fig: { fare: 'stacked' } },
  { id: 'nested', label: 'Fares inside the selected room', fig: { fare: 'nested' } },
  { id: 'aitac', label: 'Stepped: room cards, then fares on a second screen', fig: { fare: 'aitac' } }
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
var DS = [
  { id: 'named', label: 'Named: “Senior discount will be applied +2”', fig: { disc: 'Senior discount will be applied +2', discMode: 'card' } },
  { id: 'general', label: 'General: “Your discounts will be applied in your cart”', fig: { disc: 'Your discounts will be applied in your cart', discMode: 'card' } },
  { id: 'savings', label: 'General: “Savings will be applied in your cart”', fig: { disc: 'Savings will be applied in your cart', discMode: 'card' } }
];
var MC = [
  { id: 'inline', label: '01 Inline savings', fig: { fare: 'nested', mc: 'inline' } },
  { id: 'breakdown', label: '02 Savings breakdown', fig: { fare: 'nested', mc: 'breakdown' } }
];
var tp = function (s) { return s.top || {}; }, ui = function (s) { return (s.fig && s.fig.ui) || {}; }, has = function (s, t) { return s.info.indexOf(t) >= 0; };
var TASKS = [
  /* ---------- Results page ---------- */
  { id: 'R1', part: 'R', stories: 'NMA-760', item: 'Station alerts: first impression', kind: 'look', vkey: 'al', variants: AL, preset: {},
    ask: 'You searched for trains from New York to Boston. Look at this screen as you would when choosing a train. Scroll if you like.',
    qs: [{ id: 'notice', type: 'choice', q: 'Did the screen tell you about any problems with service or at the station?', correct: 0, opts: ['Yes', 'No', 'Not sure'] },
      { id: 'count', type: 'choice', q: 'How many alerts were there?', correct: 2, opts: ['1', '3', '5', 'I did not notice'] },
      { id: 'ease', type: 'ease', q: 'How easy was it to get to the list of trains?' }] },
  { id: 'R3d', part: 'R', stories: 'NMA-760', item: 'Station alerts: preferred layout', kind: 'pick',
    ask: 'Here are three ways to show alerts. Swipe sideways to see them all.', options: [['A', 'al-chevron.png'], ['B', 'al-more.png'], ['C', 'al-collapsed.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you are choosing a train?', opts: ['A: one alert open, arrow for more', 'B: one alert open, “More trip alerts” row', 'C: all alerts closed behind a “Trip alerts” row', 'No preference'] }] },
  { id: 'R5b', part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled and sold-out: preferred position', kind: 'pick',
    ask: 'Here are two ways to list canceled and sold-out trains. Swipe sideways to see both.', options: [['A', 'cx-inplace.png'], ['B', 'cx-bottom.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want?', opts: ['A: in the list at their scheduled time', 'B: at the bottom of the list', 'No preference'] }] },
  { id: 'R7q', part: 'R', stories: 'NMA-1098', item: 'Prices explanation: preferred design', kind: 'pick',
    ask: 'Here are two ways to explain the prices. Swipe sideways to see both.', options: [['A', 'px-base.png'], ['B', 'px-guide.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which explains the prices best?', opts: ['A: a popup with one explanation', 'B: a popup split into seats and rooms', 'No preference'] }] },
  { id: 'R8c', part: 'R', stories: 'NMA-1093', item: 'Trip details: route and amenities', kind: 'do', vkey: 'td', variants: TD, preset: { outcome: 'results' },
    ask: 'Find out whether the 10:35 am train has a quiet car.',
    ok: function (s) { return tp(s).s === 's5trip' && tp(s).trip === 't4' && !!s.dtab && s.dtab !== 'route'; },
    qs: [{ id: 'quiet', type: 'choice', q: 'Does it have a quiet car?', correct: 0, opts: ['Yes', 'No', 'I could not find it'] }, EASE] },
  { id: 'R8r', part: 'R', stories: 'NMA-1093', item: 'Trip details: preferred amenities design', kind: 'pick',
    ask: 'Here are two ways to show what is on the train. Swipe sideways to see both.', options: [['A', 'td-acc.png'], ['B', 'td-list.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would help you most when you are choosing a train?', opts: ['A: each amenity opens for details', 'B: every amenity listed with its details', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'R9s', part: 'R', stories: 'Self-transfer', item: 'Trip details: self-transfer', kind: 'do', preset: { outcome: 'results', fig: { selfT: true } },
    ask: 'The 4:05 pm trip has a transfer. Find out what you need to do at the transfer.',
    ok: function (s) { return tp(s).s === 's5trip' && tp(s).trip === 't2'; },
    qs: [{ id: 'self', type: 'choice', q: 'What do you need to do at the transfer?', correct: 0, opts: ['Get to my next train on my own', 'Stay in my seat; it is the same train', 'Staff take me and my bags to the next train', 'I could not find it'] },
      { id: 'where', type: 'choice', q: 'Where is the transfer?', correct: 1, opts: ['New York', 'Philadelphia', 'Boston', 'Not sure'] },
      { id: 'worry', type: 'ease', q: 'How confident are you that you could make this transfer?', lo: 'Not confident', hi: 'Very confident' }, EASE] },
  { id: 'R11c', part: 'R', stories: 'NMA-756', item: 'Compare classes', kind: 'do', preset: { outcome: 'results' },
    ask: 'You are thinking about a private room. Find out what every private room includes.',
    ok: function (s) { return has(s, 's5-classes') && s.cmp === 'Rooms'; },
    qs: [{ id: 'incl', type: 'choice', q: 'What does every private room include?', correct: 0, opts: ['Meals, lounge access and a First Class attendant', 'Only a bed', 'A parking space', 'I could not find it'] },
      { id: 'help', type: 'ease', q: 'How well would this comparison help you choose a class?', lo: 'Not at all', hi: 'Very well' }, EASE] },

  /* ---------- Fare selection ---------- */
  { id: 'F1d', part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: choosing a fare', kind: 'do', vkey: 'fc', variants: FC, preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' } },
    ask: 'You chose Coach on the 10:35 am train. Now choose the Value fare.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Value'; },
    qs: [{ id: 'pre', type: 'choice', q: 'When the screen opened, was a fare already selected?', correct: 0, opts: ['No, I had to choose one', 'Yes, one was already selected', 'Not sure'] },
      { id: 'n', type: 'choice', q: 'How many fares could you choose from?', correct: 2, opts: ['2', '3', '4', 'Not sure'] },
      { id: 'val', type: 'choice', q: 'What did the Value fare cost?', correct: 1, opts: ['$35', '$45', '$55', 'Not sure'] }, EASE] },
  { id: 'F2c', part: 'F', stories: 'NMA-1097', item: 'Compare fares', kind: 'do', vkey: 'fc2', variants: FC.slice(0, 2), preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' } },
    ask: 'Find a comparison of all the fares.',
    ok: function (s) { return has(s, 's5-fares'); },
    qs: [EASE] },
  { id: 'F3d', part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: preferred layout', kind: 'pick',
    ask: 'Here are three designs for choosing a fare. Swipe sideways to see them all.', options: [['A', 'fc-stacked.png'], ['B', 'fc-nested.png'], ['C', 'fc-aitac.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to compare fares and choose one?', opts: ['A: fares in one long list', 'B: fares side by side, swipe for more', 'C: choose the class, then its fares on a second screen', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'F4d', part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: choosing a room and a fare', kind: 'do', vkey: 'fr', variants: FR, preset: { outcome: 'results', open: { trip: 't7', cls: 'Rooms' } },
    ask: 'You chose a private room on the 2:15 pm train. Choose the Bedroom, then the Flex fare.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).rtype === 'bedroom' && tp(s).fare === 'Flex'; },
    qs: [{ id: 'cost', type: 'choice', q: 'What did the Roomette cost?', correct: 1, opts: ['$124', '$346', '$900', 'Not sure'] },
      { id: 'fare', type: 'choice', q: 'Could you tell that the fares belong to the room you chose?', opts: ['Yes, easily', 'Yes, after looking for it', 'No'] }, EASE] },
  { id: 'F5d', part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: preferred layout', kind: 'pick',
    ask: 'Here are three designs for choosing a room and its fare. Each shows the Bedroom chosen. Swipe sideways to see them all.', options: [['A', 'fr-stacked.png'], ['B', 'fr-nested.png'], ['C', 'fr-aitac.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to choose a room and a fare?', opts: ['A: rooms listed, fares further down', 'B: fares inside the selected room', 'C: choose the room, then its fares on a second screen', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },

  /* ---------- Messages (toasts) ---------- */
  { id: 'T1', part: 'T', stories: 'Toast', item: 'Info toast in its normal place', kind: 'look', preset: { auto: false, fig: { toast: { msg: 'Coupon and promotion codes can’t be used with points.', kind: 'info', pos: 'bottom' } } },
    ask: 'You are starting a booking and just turned on “Pay with points”. Look at the screen.',
    qs: [{ id: 'saw', type: 'choice', q: 'Did a message appear?', correct: 0, opts: ['Yes', 'No', 'Not sure'] },
      { id: 'what', type: 'choice', q: 'What did it tell you?', correct: 0, opts: ['Codes can’t be used with points', 'My code was added', 'I am offline', 'I did not read it'] },
      { id: 'ease', type: 'ease', q: 'How easy was the message to notice?' }] },
  { id: 'T2', part: 'T', stories: 'Toast', item: 'Offline toast', kind: 'look', vkey: 'to', variants: TO, preset: { auto: false },
    ask: 'Your phone just lost its connection. Look at the screen.',
    qs: [{ id: 'what', type: 'choice', q: 'What is the app telling you?', correct: 0, opts: ['I am offline and need to connect to continue', 'My search found no trains', 'Nothing has changed', 'Not sure'] },
      { id: 'cover', type: 'choice', q: 'Did the message get in the way of anything you needed?', opts: ['No', 'Yes', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How easy was the message to notice?' }] },
  { id: 'T3', part: 'T', stories: 'Toast', item: 'Offline toast: preferred placement', kind: 'pick',
    ask: 'Here are two places for the offline message. Swipe sideways to see both.', options: [['A', 'to-bottom.png'], ['B', 'to-top.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Where should this message appear?', opts: ['A: above the buttons at the bottom', 'B: at the top, under the title', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },

  /* ---------- Discount exploration (optional part) ---------- */
  { id: 'D1s', part: 'D', stories: 'Discount exploration', item: 'Setting up a discount on the traveler screen', kind: 'do', preset: { auto: false, disc: 'pwd', pax: { adult: 2, child: 1 } },
    ask: 'You are booking for 2 adults and a child, and one adult has a disability discount. Your mother, who is 70, is joining. Add her to the trip and save.',
    ok: function (s) { return !!s.pax && s.pax.senior === 1 && s.pax.adult === 2 && s.stack.length <= 1; },
    qs: [{ id: 'auto', type: 'choice', q: 'Does your mother get a discount?', correct: 0, opts: ['Yes, a senior discount, without doing anything more', 'Only if I add a code', 'No', 'Not sure'] },
      { id: 'next', type: 'choice', q: 'Where do you expect to see your discounts next?', opts: ['On the prices in the list of trains', 'When I choose a fare', 'In my cart, before I pay', 'Not sure'] },
      { id: 'set', type: 'ease', q: 'How confident are you that your discounts are set for this trip?', lo: 'Not confident', hi: 'Very confident' }, EASE] },
  { id: 'D2s', part: 'D', stories: 'NMA-764', item: 'Card labels: will my discount be applied?', kind: 'look', vkey: 'ds', variants: DS, preset: { outcome: 'results', disc: 'pwd', pax: DPAX },
    ask: 'You are booking for 2 adults, a senior and a child. Your trip has a senior discount and 2 other discounts. Look at the list of trains.',
    qs: [{ id: 'disc', type: 'choice', q: 'What will happen with your senior discount?', correct: 0,
        opts: ['It comes off later, in my cart; these prices do not include it yet', 'These prices already include it', 'I need to enter a code to get it', 'Not sure'] },
      { id: 'plus', only: ['named'], type: 'choice', q: 'What does “+2” mean?', correct: 0, opts: ['2 more discounts also apply', '2 more travelers get the discount', '$2 off', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How confident are you that your discounts will be taken off before you pay?', lo: 'Not confident', hi: 'Very confident' }] },
  { id: 'D3s', part: 'D', stories: 'NMA-764', item: 'Card labels: preferred wording', kind: 'pick',
    ask: 'Here are three ways to word the discount line on each train. Swipe sideways to see them all.', options: [['A', 'dx-named.png'], ['B', 'dx-general.png'], ['C', 'dx-savings.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes you most confident that your discounts will be applied?', opts: ['A: “Senior discount will be applied +2”', 'B: “Your discounts will be applied in your cart”', 'C: “Savings will be applied in your cart”', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'D4s', part: 'D', stories: 'NMA-773, 1091', item: 'Mini cart: finding the savings', kind: 'do', vkey: 'mc', variants: MC, preset: { outcome: 'results', disc: 'pwd', pax: DPAX, open: { trip: 't4', cls: 'Coach' } },
    ask: 'You chose Coach on the 10:35 am train for your 4 travelers. Choose the Sale fare, then find out how much your discounts save you.',
    ok: function (s, m, v) { return tp(s).s === 's5fare' && tp(s).fare === 'Sale' && (v !== 'breakdown' || !!ui(s).mc); },
    qs: [{ id: 'pay', type: 'choice', q: 'What will you pay for the Sale fare, for everyone?', correct: 1, opts: ['$140.00', '$115.50', '$24.50', 'Not sure'] },
      { id: 'save', type: 'choice', q: 'How much do your discounts save you?', correct: 0, opts: ['$24.50', '$35.00', '$115.50', 'Not sure'] },
      { id: 'why', type: 'choice', q: 'Could you tell which discounts gave you the savings?', opts: ['Yes', 'No', 'Not sure'] }, EASE] },
  { id: 'D5s', part: 'D', stories: 'NMA-773, 1091', item: 'Mini cart: how much breakdown to show', kind: 'pick',
    ask: 'Here are three ways the bottom of the screen can show your savings. Swipe sideways to see them all.', options: [['A', 'mc-inline.png'], ['B', 'mc-closed.png'], ['C', 'mc-open.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'How much detail about your savings do you want here?', opts: ['A: the old and new price only', 'B: a “Savings applied” row I can open', 'C: the full breakdown, already open', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'D6s', part: 'D', stories: 'Discount exploration', item: 'Sale tag and discounts across the flow', kind: 'look', preset: { outcome: 'results', disc: 'pwd', pax: DPAX, open: { trip: 't4', cls: 'Coach' }, fig: { fare: 'nested', mc: 'inline' } },
    ask: 'Look at the green “Sale” tag on Coach near the top of this screen.',
    qs: [{ id: 'sale', type: 'choice', q: 'What does the “Sale” tag tell you?', correct: 0, opts: ['A lower-priced Sale fare is available in this class', 'My discounts have been applied', 'Only a few seats are left', 'Not sure'] },
      { id: 'clear', type: 'ease', q: 'How clear is the “Sale” tag?', lo: 'Confusing', hi: 'Clear' },
      { id: 'flow', type: 'choice', q: 'Where should your discounts show?', opts: ['Everywhere a price appears: train list, fares and cart', 'From fare selection onward', 'Only in the cart', 'No preference'] },
      { id: 'why', type: 'text', q: 'Anything about discounts that was unclear? (optional)' }] }
];

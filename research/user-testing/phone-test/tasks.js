/* The study script. Tasks run on the Figma design screens (img/*), which are tappable through hotspots.
   kind: 'flow'  taps on hotspots move between screens; success = reaching a win screen or tapping a win spot
         'first' only the first tap counts; success = first tap inside a win spot
         'look'  no action, questions only
         'pick'  options shown side by side, one preference question
   variants: testers are split across them; tasks that share a vkey get the same variant. */
var EASE = { id: 'ease', type: 'ease', q: 'How easy was that?' };
var PARTS = [
  { id: 'R', name: 'Results page', sprint: 'Sprint 5 designs, canceled and sold-out' },
  { id: 'F', name: 'Fare selection', sprint: 'Sprint 6 designs' }
];
function S(img, spots) { return { img: img, spots: spots || [] }; }
var ESC = 'Find out what is happening with the escalators at the station. Tap where you would go to read more.';
var AL = [
  { id: 'stacked', label: 'All alerts open above the list', start: 'a', screens: { a: S('al1.png', [{ r: [20, 357, 350, 91], win: 1 }]) } },
  { id: 'accordion', label: 'Alerts closed in one row', start: 'a', screens: {
      a: S('al2a.png', [{ r: [0, 150, 390, 50], go: 'b' }]),
      b: S('al2b.png', [{ r: [0, 150, 390, 50], go: 'a' }, { r: [20, 404, 350, 91], win: 1 }]) } },
  { id: 'chevron', label: 'One alert open, arrow below', start: 'a', screens: {
      a: S('al3a.png', [{ r: [120, 280, 150, 50], go: 'b' }, { r: [0, 150, 390, 40], go: 'b' }]),
      b: S('al3b.png', [{ r: [120, 660, 150, 50], go: 'a' }, { r: [20, 388, 350, 91], win: 1 }]) } },
  { id: 'more', label: 'One alert open, “More service alerts” row', start: 'a', screens: {
      a: S('al4a.png', [{ r: [0, 255, 390, 40], go: 'b' }]),
      b: S('al4b.png', [{ r: [0, 255, 390, 40], go: 'a' }, { r: [20, 391, 350, 91], win: 1 }]) } }
];
var CX = [
  { id: 'inplace', label: 'In the list at their time', start: 'a', screens: { a: S('cx1.png') } },
  { id: 'bottom', label: 'At the bottom, no heading', start: 'a', screens: { a: S('cx2.png') } },
  { id: 'bottomTitle', label: 'At the bottom under a heading', start: 'a', screens: { a: S('cx3.png') } }
];
var FC = [
  { id: 'stacked', label: 'Fares stacked in a list', start: 'a', screens: {
      a: S('fc1.png', [{ r: [36, 703, 318, 205], win: 1 }, { r: [264, 416, 96, 26], go: 'cf' }]), cf: S('cf.png') } },
  { id: 'nested', label: 'Fares side by side, swipe for more', start: 'a', screens: {
      a: S('fc2a.png', [{ r: [300, 487, 90, 250], win: 1 }, { r: [190, 742, 44, 32], win: 1 }, { r: [256, 452, 100, 26], go: 'cf' }]), cf: S('cf.png') } },
  { id: 'tiles', label: 'Fare tiles with details below', start: 'a', screens: {
      a: S('fc3a.png', [{ r: [168, 472, 110, 90], win: 1 }, { r: [247, 443, 100, 26], go: 'cf' }]), cf: S('cf.png') } }
];
var FR = [
  { id: 'stacked', label: 'Rooms listed, fares further down', start: 'a', screens: { a: S('fr1.png', [{ r: [36, 752, 318, 150], win: 1 }]) } },
  { id: 'nested', label: 'Fares inside the selected room', start: 'a', screens: { a: S('fr2a.png', [{ r: [36, 997, 318, 135], win: 1 }]) } },
  { id: 'tiles', label: 'Fare tiles inside the selected room', start: 'a', screens: { a: S('fr3.png', [{ r: [36, 1012, 318, 137], win: 1 }]) } }
];
var RES = { img: 'res.png' };
var TASKS = [
  /* ---------- Results page ---------- */
  { id: 'R1', part: 'R', stories: 'NMA-760', item: 'Station alerts: first impression', kind: 'look', vkey: 'al', variants: AL,
    ask: 'You searched for trains from New York to Boston. Look at this screen as you would when choosing a train. Scroll if you like.',
    qs: [{ id: 'notice', type: 'choice', q: 'Did the screen tell you about any problems with service or at the station?', correct: 0, opts: ['Yes', 'No', 'Not sure'] },
      { id: 'count', type: 'choice', q: 'How many alerts were there?', correct: 2, opts: ['1', '3', '5', 'I did not notice'] },
      { id: 'ease', type: 'ease', q: 'How easy was it to get to the list of trains?' }] },
  { id: 'R2', part: 'R', stories: 'NMA-760', item: 'Station alerts: reading one', kind: 'flow', vkey: 'al', variants: AL, ask: ESC,
    qs: [EASE] },
  { id: 'R3', part: 'R', stories: 'NMA-760', item: 'Station alerts: preferred layout', kind: 'pick',
    ask: 'Here are four ways to show alerts.', options: [['A', 'al1.png'], ['B', 'al2a.png'], ['C', 'al3a.png'], ['D', 'al4a.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you are choosing a train?', opts: ['A: all alerts open', 'B: alerts closed in one row', 'C: one alert open, arrow for more', 'D: one alert open, “More service alerts” row', 'No preference'] }] },
  { id: 'R4', part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled, sold-out and delayed trains', kind: 'look', vkey: 'cx', variants: CX,
    ask: 'Scroll through the whole list. Find the 79 Carolinian, the 1440 Acela and the 93 Northeast Regional.',
    qs: [{ id: 'cxl', type: 'choice', q: 'Can you book the 79 Carolinian?', correct: 1, opts: ['Yes', 'No, it is canceled', 'No, it is sold out', 'Not sure'] },
      { id: 'sold', type: 'choice', q: 'Can you book the 1440 Acela?', correct: 2, opts: ['Yes', 'No, it is canceled', 'No, it is sold out', 'Not sure'] },
      { id: 'cls', type: 'choice', q: 'On the 93 Northeast Regional, what can you still book?', correct: 1, opts: ['Coach', 'Business', 'Both', 'Neither', 'Not sure'] },
      { id: 'delay', type: 'choice', q: 'When does the 93 Northeast Regional leave now?', correct: 1, opts: ['9:25 am', '9:50 am', 'It is canceled', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How easy was it to tell which trains you can book?' }] },
  { id: 'R5', part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled and sold-out: preferred position', kind: 'pick',
    ask: 'Here are three ways to list canceled and sold-out trains.', options: [['A', 'cx1.png'], ['B', 'cx2.png'], ['C', 'cx3.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want?', opts: ['A: in the list at their scheduled time', 'B: at the bottom of the list', 'C: at the bottom under a “Sold out and canceled trains” heading', 'No preference'] }] },
  { id: 'R6', part: 'R', stories: 'NMA-755, 764', item: 'Card labels: New train and discount message', kind: 'look', screens: { a: S('new.png') }, start: 'a', extra: ['del2.png'],
    ask: 'Look at these two train cards. One says “New train”. The other says “Senior discount will be applied +2”.',
    qs: [{ id: 'new', type: 'choice', q: 'What does “New train” tell you?', correct: 0, opts: ['This is a newly added service', 'The train cars are brand new', 'It was just added to my trip', 'Not sure'] },
      { id: 'disc', type: 'choice', q: 'What does “Senior discount will be applied +2” mean?', correct: 0,
        opts: ['A senior discount and 2 more discounts come off later; these prices do not include them yet', 'These prices already include the discounts', '2 more seniors can be added', 'Not sure'] }] },
  { id: 'R7', part: 'R', stories: 'NMA-1098', item: 'Prices tooltip', kind: 'flow', start: 'a',
    screens: { a: S('res.png', [{ r: [300, 226, 50, 36], go: 'b' }, { r: [20, 232, 290, 24], go: 'b' }]), b: S('tip.png', [{ r: [320, 262, 40, 40], go: 'a' }]) }, win: 'b',
    ask: 'Find out how the prices on this list are worked out. Tap where you would look.',
    qs: [{ id: 'seat', type: 'choice', q: 'Coach shows $35. For 2 travelers, what would the seats cost before discounts?', correct: 1, opts: ['$35', '$70', 'Not sure'] },
      { id: 'room', type: 'choice', q: 'A private room shows $346. For 2 travelers sharing it, what would the room cost?', correct: 0, opts: ['$346', '$692', 'Not sure'] }, EASE] },
  { id: 'R8', part: 'R', stories: 'NMA-1093', item: 'Trip details: route and amenities', kind: 'flow', start: 'a',
    screens: { a: S('res.png', [{ r: [280, 292, 80, 34], go: 'b' }]), b: S('td1.png', [{ r: [195, 296, 175, 46], go: 'c' }, { r: [20, 56, 40, 40], go: 'a' }]), c: S('td2.png', [{ r: [20, 296, 175, 46], go: 'b' }]) }, win: 'c',
    ask: 'Find out whether the 10:35 am train has a quiet car.',
    qs: [{ id: 'quiet', type: 'choice', q: 'Does it have a quiet car?', correct: 0, opts: ['Yes', 'No', 'I could not find it'] }, EASE] },
  { id: 'R9', part: 'R', stories: 'NMA-758', item: 'Sort and Filter', kind: 'flow', start: 'a',
    screens: { a: S('res.png', [{ r: [250, 118, 130, 30], go: 'b' }]), b: S('sf.png') }, win: 'b',
    ask: 'You only want Business class trains. Tap where you would go to change what the list shows, then look at the screen that opens.',
    qs: [{ id: 'order', type: 'choice', q: 'How is the list sorted right now?', correct: 0, opts: ['Departure time', 'Most direct', 'Shortest trip', 'Lowest fare', 'Not sure'] },
      { id: 'want', type: 'choice', q: 'Which order would you want first?', opts: ['Departure time', 'Most direct', 'Shortest trip', 'Lowest fare', 'No preference'] }, EASE] },
  { id: 'R10', part: 'R', stories: 'NMA-758', item: 'Filters that match no trains', kind: 'first', start: 'a',
    screens: { a: S('nores.png', [{ r: [140, 345, 110, 32], win: 1 }, { r: [250, 118, 130, 30], win: 1 }]) },
    ask: 'Your filters left no trains. Tap where you would go to see trains again.',
    qs: [{ id: 'clear', type: 'ease', q: 'How clear was it what went wrong?', lo: 'Not clear', hi: 'Very clear' }] },
  { id: 'R11', part: 'R', stories: 'NMA-756', item: 'Compare classes', kind: 'flow', start: 'a',
    screens: { a: S('res.png', [{ r: [12, 118, 125, 30], go: 'b' }]), b: S('cc1.jpg', [{ r: [280, 142, 100, 40], go: 'c' }, { r: [330, 76, 44, 44], go: 'a' }]), c: S('cc2.jpg', [{ r: [20, 142, 90, 40], go: 'b' }]) }, win: 'c',
    ask: 'You are thinking about a private room. Find out what every private room includes.',
    qs: [{ id: 'incl', type: 'choice', q: 'What does every private room include?', correct: 0, opts: ['Meals, lounge access and a First Class attendant', 'Only a bed', 'A parking space', 'I could not find it'] },
      { id: 'help', type: 'ease', q: 'How well would this comparison help you choose a class?', lo: 'Not at all', hi: 'Very well' }, EASE] },
  { id: 'R12', part: 'R', stories: 'NMA-1140', item: 'Pass Rider pricing', only: 'pass', kind: 'look', start: 'a', screens: { a: S('pr.png') },
    ask: 'You are an employee booking with your pass. Read this explanation of Pass Rider pricing.',
    qs: [{ id: 'pr', type: 'choice', q: 'More than 1 hour before departure, what do you get in Coach?', correct: 0, opts: ['20% discount, fully refundable', 'A $10 fee, non-refundable', 'No discount', 'Not sure'] },
      { id: 'prt', type: 'text', q: 'Is anything unclear or missing here? (optional)' }] },

  /* ---------- Fare selection ---------- */
  { id: 'F1', part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: choosing a fare', kind: 'first', vkey: 'fc', variants: FC,
    ask: 'You chose Coach on this train. Now choose the Value fare. Tap where you would do that.',
    qs: [{ id: 'sel', type: 'choice', q: 'Which fare was already selected when the screen opened?', correct: 0, opts: ['Sale', 'Value', 'None', 'Not sure'] },
      { id: 'n', type: 'choice', q: 'How many fares could you choose from?', correct: 2, opts: ['2', '3', '4', 'Not sure'] }, EASE] },
  { id: 'F2', part: 'F', stories: 'NMA-1097', item: 'Compare fares', kind: 'flow', vkey: 'fc', variants: FC, win: 'cf',
    ask: 'Find a side-by-side comparison of the fares.',
    qs: [{ id: 'chg', type: 'choice', q: 'With the Sale fare, can you change your trip later?', correct: 1, opts: ['Yes', 'No', 'Not sure'] }, EASE] },
  { id: 'F3', part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: preferred layout', kind: 'pick',
    ask: 'Here are three layouts for choosing a fare.', options: [['A', 'fc1.png'], ['B', 'fc2a.png'], ['C', 'fc3a.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to compare fares and choose one?', opts: ['A: fares in a list', 'B: fares side by side, swipe for more', 'C: fare tiles with details below', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'F4', part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: changing room', kind: 'first', vkey: 'fr', variants: FR,
    ask: 'You chose a private room. A Roomette is selected, but you want the Bedroom. Tap where you would choose it.',
    qs: [{ id: 'cost', type: 'choice', q: 'What did the selected Roomette cost?', correct: 1, opts: ['$124', '$1,015', '$1,200', 'Not sure'] },
      { id: 'fare', type: 'choice', q: 'Could you tell which fare was selected for the room?', opts: ['Yes, easily', 'Yes, after looking for it', 'No'] }, EASE] },
  { id: 'F5', part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: preferred layout', kind: 'pick',
    ask: 'Here are three layouts for choosing a room and its fare.', options: [['A', 'fr1.png'], ['B', 'fr2a.png'], ['C', 'fr3.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to choose a room and a fare?', opts: ['A: rooms listed, fares further down', 'B: fares inside the selected room', 'C: fare tiles inside the selected room', 'No preference'] }] },
  { id: 'F6', part: 'F', stories: 'NMA-1713, 1715', item: 'How “Selected” is shown', kind: 'pick',
    ask: 'Here are three ways to show what you have selected.', options: [['A', 'fr2a.png'], ['B', 'fr2c.png'], ['C', 'fr2e.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it clearest what is selected?', opts: ['A: “Selected” bar across the top', 'B: “Selected” tag with a check mark', 'C: “Selected” button inside the fare', 'No preference'] }] }
];

/* The study script. Tasks run in the working prototype (proto.html), set up for each task through `preset`.
   kind: 'do'    the tester acts in the prototype; success = ok(state) becomes true (state is posted by bridge.js)
         'look'  the tester looks and scrolls, then answers questions
         'pick'  screenshots of the layout options side by side, one preference question
   variants: testers are split across them; tasks that share a vkey get the same variant. Each sets FIG options (figlayer.js). */
var EASE = { id: 'ease', type: 'ease', q: 'How easy was that?' };
var PARTS = [
  { id: 'R', name: 'Results page', sprint: 'Sprint 5 designs, canceled and sold-out' },
  { id: 'F', name: 'Fare selection', sprint: 'Sprint 6 designs' }
];
var AL = [
  { id: 'stacked', label: 'All alerts open above the list', fig: { alerts: 'stacked' } },
  { id: 'accordion', label: 'Alerts closed in one row', fig: { alerts: 'accordion' } },
  { id: 'chevron', label: 'One alert open, arrow below', fig: { alerts: 'chevron' } },
  { id: 'more', label: 'One alert open, “More service alerts” row', fig: { alerts: 'more' } }
];
var CX = [
  { id: 'inplace', label: 'In the list at their time', fig: { cx: 'inplace' } },
  { id: 'bottom', label: 'At the bottom, no heading', fig: { cx: 'bottom' } },
  { id: 'bottomTitle', label: 'At the bottom under a heading', fig: { cx: 'bottomTitle' } }
];
var FC = [
  { id: 'stacked', label: 'Fares stacked in a list', fig: { fare: 'stacked' } },
  { id: 'nested', label: 'Fares side by side, swipe for more', fig: { fare: 'nested' } },
  { id: 'tiles', label: 'Fare tiles with details below', fig: { fare: 'tiles' } }
];
var FR = [
  { id: 'stacked', label: 'Rooms listed, fares further down', fig: { fare: 'stacked' } },
  { id: 'nested', label: 'Fares inside the selected room', fig: { fare: 'nested' } },
  { id: 'tiles', label: 'Fare tiles inside the selected room', fig: { fare: 'tiles' } }
];
var tp = function (s) { return s.top || {}; };
var TASKS = [
  /* ---------- Results page ---------- */
  { id: 'R1', part: 'R', stories: 'NMA-760', item: 'Station alerts: first impression', kind: 'look', vkey: 'al', variants: AL, preset: {},
    ask: 'You searched for trains from New York to Boston. Look at this screen as you would when choosing a train. Scroll if you like.',
    qs: [{ id: 'notice', type: 'choice', q: 'Did the screen tell you about any problems with service or at the station?', correct: 0, opts: ['Yes', 'No', 'Not sure'] },
      { id: 'count', type: 'choice', q: 'How many alerts were there?', correct: 2, opts: ['1', '3', '5', 'I did not notice'] },
      { id: 'ease', type: 'ease', q: 'How easy was it to get to the list of trains?' }] },
  { id: 'R2', part: 'R', stories: 'NMA-760', item: 'Station alerts: reading one', kind: 'do', vkey: 'al', variants: AL, preset: {},
    ask: 'Something is affecting New York Penn Station (NYP) today. Find out what it is and open the full alert.',
    ok: function (s) { return s.info[0] === 's5-alert:2'; },
    qs: [{ id: 'what', type: 'choice', q: 'What is the problem at the station?', correct: 1, opts: ['Track work near the platforms', 'Some escalators are out of service', 'Shorter ticket office hours', 'I could not find it'] }, EASE] },
  { id: 'R3', part: 'R', stories: 'NMA-760', item: 'Station alerts: preferred layout', kind: 'pick',
    ask: 'Here are four ways to show alerts. Swipe sideways to see them all.', options: [['A', 'al-stacked.png'], ['B', 'al-accordion.png'], ['C', 'al-chevron.png'], ['D', 'al-more.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you are choosing a train?', opts: ['A: all alerts open', 'B: alerts closed in one row', 'C: one alert open, arrow for more', 'D: one alert open, “More service alerts” row', 'No preference'] }] },
  { id: 'R4', part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled, sold-out and delayed trains', kind: 'look', vkey: 'cx', variants: CX, preset: { fig: { alerts: 'accordion' } },
    ask: 'Scroll through the whole list. Find the 79 Carolinian, the 1440 Acela and the 93 Northeast Regional.',
    qs: [{ id: 'cxl', type: 'choice', q: 'Can you book the 79 Carolinian?', correct: 1, opts: ['Yes', 'No, it is canceled', 'No, it is sold out', 'Not sure'] },
      { id: 'sold', type: 'choice', q: 'Can you book the 1440 Acela?', correct: 2, opts: ['Yes', 'No, it is canceled', 'No, it is sold out', 'Not sure'] },
      { id: 'cls', type: 'choice', q: 'On the 93 Northeast Regional, what can you still book?', correct: 1, opts: ['Coach', 'Business', 'Both', 'Neither', 'Not sure'] },
      { id: 'delay', type: 'choice', q: 'When does the 93 Northeast Regional leave now?', correct: 1, opts: ['9:25 am', '9:50 am', 'It is canceled', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How easy was it to tell which trains you can book?' }] },
  { id: 'R5', part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled and sold-out: preferred position', kind: 'pick',
    ask: 'Here are three ways to list canceled and sold-out trains. Swipe sideways to see them all.', options: [['A', 'cx-inplace.png'], ['B', 'cx-bottom.png'], ['C', 'cx-bottomTitle.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want?', opts: ['A: in the list at their scheduled time', 'B: at the bottom of the list', 'C: at the bottom under a “Sold out and canceled trains” heading', 'No preference'] }] },
  { id: 'R6', part: 'R', stories: 'NMA-755, 764', item: 'Card labels: New train and discount message', kind: 'look',
    preset: { senior: 1, fig: { alerts: 'accordion', newTrain: true, disc: 'Senior discount will be applied +2' } },
    ask: 'Look at the train cards. One is marked “New train”. Each card also has a line about a discount.',
    qs: [{ id: 'new', type: 'choice', q: 'What does “New train” tell you?', correct: 0, opts: ['This is a newly added service', 'The train cars are brand new', 'It was just added to my trip', 'Not sure'] },
      { id: 'disc', type: 'choice', q: 'What does “Senior discount will be applied +2” mean?', correct: 0,
        opts: ['A senior discount and 2 more discounts come off later; these prices do not include them yet', 'These prices already include the discounts', '2 more seniors can be added', 'Not sure'] }] },
  { id: 'R7', part: 'R', stories: 'NMA-1098', item: 'Prices explanation', kind: 'do', preset: { fig: { alerts: 'accordion' } },
    ask: 'Find out how the prices on this list are worked out.',
    ok: function (s) { return s.info.indexOf('s5-pricing') >= 0; },
    qs: [{ id: 'seat', type: 'choice', q: 'Coach shows $35. For 2 travelers, what would the seats cost before discounts?', correct: 1, opts: ['$35', '$70', 'Not sure'] },
      { id: 'room', type: 'choice', q: 'A private room shows $346. For 2 travelers sharing it, what would the room cost?', correct: 0, opts: ['$346', '$692', 'Not sure'] }, EASE] },
  { id: 'R8', part: 'R', stories: 'NMA-1093', item: 'Trip details: route and amenities', kind: 'do', preset: { fig: { alerts: 'accordion' } },
    ask: 'Find out whether the 10:35 am train has a quiet car.',
    ok: function (s) { return tp(s).s === 's5trip' && tp(s).trip === 't4' && s.dtab && s.dtab !== 'route'; },
    qs: [{ id: 'quiet', type: 'choice', q: 'Does it have a quiet car?', correct: 0, opts: ['Yes', 'No', 'I could not find it'] }, EASE] },
  { id: 'R9', part: 'R', stories: 'NMA-758', item: 'Sort and Filter', kind: 'do', preset: { fig: { alerts: 'accordion' } },
    ask: 'You only want trains with Business class. Change the list so it shows only those.',
    ok: function (s) { return s.filt.cls && s.filt.cls.indexOf('Business') >= 0 && tp(s).s !== 's5sf'; },
    qs: [{ id: 'order', type: 'choice', q: 'How was the list sorted when you opened Sort and Filter?', correct: 0, opts: ['Departure time', 'Most direct', 'Shortest trip', 'Lowest fare', 'Not sure'] },
      { id: 'want', type: 'choice', q: 'Which order would you want first?', opts: ['Departure time', 'Most direct', 'Shortest trip', 'Lowest fare', 'No preference'] }, EASE] },
  { id: 'R10', part: 'R', stories: 'NMA-758', item: 'Filters that match no trains', kind: 'do', preset: { filt: { tod: ['night'] }, fig: { alerts: 'accordion' } },
    ask: 'Your filters left no trains. Get the trains back.',
    ok: function (s, m) { var f = s.filt, on = !!(f.tod.length || f.route.length || f.cls.length || f.add.length); if (on) m.on = 1; return !!m.on && !on; },
    qs: [{ id: 'clear', type: 'ease', q: 'How clear was it what went wrong?', lo: 'Not clear', hi: 'Very clear' }, EASE] },
  { id: 'R11', part: 'R', stories: 'NMA-756', item: 'Compare classes', kind: 'do', preset: { fig: { alerts: 'accordion' } },
    ask: 'You are thinking about a private room. Find out what every private room includes.',
    ok: function (s) { return s.info.indexOf('s5-classes') >= 0 && s.cmp === 'Rooms'; },
    qs: [{ id: 'incl', type: 'choice', q: 'What does every private room include?', correct: 0, opts: ['Meals, lounge access and a First Class attendant', 'Only a bed', 'A parking space', 'I could not find it'] },
      { id: 'help', type: 'ease', q: 'How well would this comparison help you choose a class?', lo: 'Not at all', hi: 'Very well' }, EASE] },
  { id: 'R12', part: 'R', stories: 'NMA-1140', item: 'Pass Rider pricing', only: 'pass', kind: 'look', preset: { scenario: 'passrider', info: 's5-prpolicy' },
    ask: 'You are an employee booking with your pass. Read this explanation of Pass Rider pricing.',
    qs: [{ id: 'pr', type: 'choice', q: 'More than 1 hour before departure, what do you get in Coach?', correct: 0, opts: ['20% discount, fully refundable', 'A $10 fee, non-refundable', 'No discount', 'Not sure'] },
      { id: 'prt', type: 'text', q: 'Is anything unclear or missing here? (optional)' }] },

  /* ---------- Fare selection ---------- */
  { id: 'F1', part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: choosing a fare', kind: 'do', vkey: 'fc', variants: FC, preset: { open: { trip: 't4', cls: 'Coach' }, fig: { mark: 'none' } },
    ask: 'You chose Coach on the 10:35 am train. The Sale fare is selected. Choose the Value fare instead.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Value'; },
    qs: [{ id: 'n', type: 'choice', q: 'How many fares could you choose from?', correct: 2, opts: ['2', '3', '4', 'Not sure'] },
      { id: 'val', type: 'choice', q: 'What did the Value fare cost?', correct: 1, opts: ['$35', '$45', '$55', 'Not sure'] }, EASE] },
  { id: 'F2', part: 'F', stories: 'NMA-1097', item: 'Compare fares', kind: 'do', vkey: 'fc', variants: FC, preset: { open: { trip: 't4', cls: 'Coach' }, fig: { mark: 'none' } },
    ask: 'Find a side-by-side comparison of the fares.',
    ok: function (s) { return s.info.indexOf('s5-fares') >= 0; },
    qs: [{ id: 'chg', type: 'choice', q: 'With the Sale fare, can you change your trip later?', correct: 1, opts: ['Yes', 'No', 'Not sure'] }, EASE] },
  { id: 'F3', part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: preferred layout', kind: 'pick',
    ask: 'Here are three layouts for choosing a fare. Swipe sideways to see them all.', options: [['A', 'fc-stacked.png'], ['B', 'fc-nested.png'], ['C', 'fc-tiles.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to compare fares and choose one?', opts: ['A: fares in a list', 'B: fares side by side, swipe for more', 'C: fare tiles with details below', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'F4', part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: changing room', kind: 'do', vkey: 'fr', variants: FR, preset: { open: { trip: 't7', cls: 'Rooms' }, fig: { mark: 'bar' } },
    ask: 'You chose a private room on the 2:15 pm train. A Roomette is selected, but you want the Bedroom. Choose it.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).rtype === 'bedroom'; },
    qs: [{ id: 'cost', type: 'choice', q: 'What did the Roomette cost?', correct: 1, opts: ['$124', '$346', '$900', 'Not sure'] },
      { id: 'fare', type: 'choice', q: 'Could you tell which fare was selected for the room?', opts: ['Yes, easily', 'Yes, after looking for it', 'No'] }, EASE] },
  { id: 'F5', part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: preferred layout', kind: 'pick',
    ask: 'Here are three layouts for choosing a room and its fare. Swipe sideways to see them all.', options: [['A', 'fr-stacked.png'], ['B', 'fr-nested.png'], ['C', 'fr-tiles.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to choose a room and a fare?', opts: ['A: rooms listed, fares further down', 'B: fares inside the selected room', 'C: fare tiles inside the selected room', 'No preference'] }] },
  { id: 'F6', part: 'F', stories: 'NMA-1713, 1715', item: 'How “Selected” is shown', kind: 'pick',
    ask: 'Here are three ways to show what you have selected. Swipe sideways to see them all.', options: [['A', 'mk-bar.png'], ['B', 'mk-pill.png'], ['C', 'mk-button.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it clearest what is selected?', opts: ['A: “Selected” bar across the top', 'B: “Selected” tag with a check mark', 'C: “Selected” button inside the fare', 'No preference'] }] }
];

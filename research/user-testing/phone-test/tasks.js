/* The study script. Tasks run in the working prototype (proto.html), set up for each task through `preset`.
   kind: 'do'    the tester acts in the prototype; success = ok(state) becomes true (state is posted by bridge.js)
         'look'  the tester looks and scrolls, then answers questions
         'pick'  screenshots of the layout options side by side, one preference question
   variants: testers are split across them; tasks that share a vkey get the same variant. Each sets FIG options (figlayer.js).
   Scope: only the designs in the Figma section “User testing screens” (Sprint 5 and 6 file, node 3287:187992).
   Tasks whose screens or answer options changed have a new id (suffix b, c), so earlier answers are not mixed in.
   vask: { variantId: text } replaces the instruction for one variant; ok(state, memory, variantId) can check by variant.
   Fare selection: every layout opens with only the class of service chosen (FIG.start 'class'); no room and no fare is selected. */
var EASE = { id: 'ease', type: 'ease', q: 'How easy was that?' };
var PARTS = [
  { id: 'R', name: 'Results page', sprint: 'Sprint 5 designs' },
  { id: 'F', name: 'Fare selection', sprint: 'Sprint 6 designs' }
];
var AL = [
  { id: 'chevron', label: 'One alert open, arrow below', fig: { alerts: 'chevron' } },
  { id: 'more', label: 'One alert open, “More service alerts” row', fig: { alerts: 'more' } },
  { id: 'cats', label: 'A: alert categories', fig: { alerts: 'cats' } },
  { id: 'modal', label: 'B: all alerts in a popup', fig: { alerts: 'modal' } }
];
var CX = [
  { id: 'inplace', label: 'In the list at their time', fig: { cx: 'inplace' } },
  { id: 'bottom', label: 'At the bottom of the list', fig: { cx: 'bottom' } }
];
var PX = [
  { id: 'base', label: 'Original: info button and popup', fig: {} },
  { id: 'guide', label: 'A: price guide popup', fig: { price: 'guide' } },
  { id: 'inline', label: 'B: pricing details in the page', fig: { price: 'inline' } }
];
var NF = [
  { id: 'base', label: 'Original', fig: {} },
  { id: 'clear', label: 'A: “Clear all filters” button', fig: { nf: 'clear' } }
];
var PR = [
  { id: 'base', label: 'Original table', fig: {} },
  { id: 'type', label: 'A: by travel type', fig: { pr: 'type' } },
  { id: 'time', label: 'B: by departure time', fig: { pr: 'time' } }
];
var CC = [
  { id: 'base', label: 'Original: photo first', fig: {} },
  { id: 'benefits', label: 'A: benefits first', fig: { cc: 'benefits' } },
  { id: 'bybenefit', label: 'B: compare by benefit', fig: { cc: 'bybenefit' } }
];
var TD = [
  { id: 'base', label: 'Original: Route and Amenities tabs', fig: {} },
  { id: 'tabs', label: 'A: tabs with counts', fig: { td: 'tabs' } },
  { id: 'expand', label: 'B: expandable sections', fig: { td: 'expand' } },
  { id: 'glance', label: 'C: trip at a glance', fig: { td: 'glance' } },
  { id: 'connect', label: 'D: connection by train', fig: { td: 'connect' } },
  { id: 'preview', label: 'E: onboard preview', fig: { td: 'preview' } }
];
var FC = [
  { id: 'stacked', label: 'Fares in a list, full scroll', fig: { fare: 'stacked' } },
  { id: 'nested', label: 'Fares side by side, swipe for more', fig: { fare: 'nested' } },
  { id: 'guided', label: 'A: guided steps', fig: { fare: 'guided' } },
  { id: 'expand', label: 'B: expand a fare', fig: { fare: 'expand' } },
  { id: 'compare', label: 'C: tap a fare to compare', fig: { fare: 'compare' } }
];
var FR = [
  { id: 'stacked', label: 'Rooms listed, fares further down, full scroll', fig: { fare: 'stacked' } },
  { id: 'nested', label: 'Fares inside the selected room', fig: { fare: 'nested' } },
  { id: 'guided', label: 'A: guided steps', fig: { fare: 'guided' } },
  { id: 'roomfirst', label: 'D: choose a room, then a fare', fig: { fare: 'roomfirst' } }
];
/* Discount language (NMA-764). A is the current design: it names the discount and counts the others, so it needs front-end logic.
   B and C use general wording that is the same for everyone and is true with or without a discount, so no front-end logic:
   B is one fixed line on each card; C is a second fixed line on each card. */
var DS = [
  { id: 'card', label: 'On each card: “Senior discount will be applied +2”', fig: { disc: 'Senior discount will be applied +2', discMode: 'card' } },
  { id: 'general', label: 'On each card, general: “Your discounts are applied in your cart”', fig: { disc: 'Your discounts are applied in your cart', discMode: 'card' } },
  { id: 'savings', label: 'On each card, general: “Savings will be applied in your cart”', fig: { disc: 'Savings will be applied in your cart', discMode: 'card' } }
];
var tp = function (s) { return s.top || {}; }, ui = function (s) { return (s.fig && s.fig.ui) || {}; }, has = function (s, t) { return s.info.indexOf(t) >= 0; };
var TASKS = [
  /* ---------- Results page ---------- */
  { id: 'R1', part: 'R', stories: 'NMA-760', item: 'Station alerts: first impression', kind: 'look', vkey: 'al', variants: AL, preset: {},
    ask: 'You searched for trains from New York to Boston. Look at this screen as you would when choosing a train. Scroll if you like.',
    qs: [{ id: 'notice', type: 'choice', q: 'Did the screen tell you about any problems with service or at the station?', correct: 0, opts: ['Yes', 'No', 'Not sure'] },
      { id: 'count', type: 'choice', q: 'How many alerts were there?', correct: 2, opts: ['1', '3', '5', 'I did not notice'] },
      { id: 'ease', type: 'ease', q: 'How easy was it to get to the list of trains?' }] },
  { id: 'R2', part: 'R', stories: 'NMA-760', item: 'Station alerts: reading one', kind: 'do', vkey: 'al', variants: AL, preset: {},
    ask: 'Something is affecting New York Penn Station (NYP) today. Find out what it is and open the full alert.',
    vask: { modal: 'Something is affecting New York Penn Station (NYP) today. Find out what it is.' },
    ok: function (s, m, v) { return v === 'modal' ? s.info[0] === 'fig-alerts' : s.info[0] === 's5-alert:2'; },
    qs: [{ id: 'what', type: 'choice', q: 'What is the problem at the station?', correct: 1, opts: ['Track work near the platforms', 'Some escalators are out of service', 'Shorter ticket office hours', 'I could not find it'] }, EASE] },
  { id: 'R3c', part: 'R', stories: 'NMA-760', item: 'Station alerts: preferred layout', kind: 'pick',
    ask: 'Here are four ways to show alerts. Swipe sideways to see them all.', options: [['A', 'al-chevron.png'], ['B', 'al-more.png'], ['C', 'al-cats.png'], ['D', 'al-modal.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want when you are choosing a train?', opts: ['A: one alert open, arrow for more', 'B: one alert open, “More service alerts” row', 'C: one alert open, the rest grouped by type', 'D: one alert open, “View all 5 alerts” opens a list', 'No preference'] }] },
  { id: 'R4', part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled, sold-out and delayed trains', kind: 'look', vkey: 'cx', variants: CX, preset: { outcome: 'results' },
    ask: 'Scroll through the whole list. Find the 79 Carolinian, the 1440 Acela and the 93 Northeast Regional.',
    qs: [{ id: 'cxl', type: 'choice', q: 'Can you book the 79 Carolinian?', correct: 1, opts: ['Yes', 'No, it is canceled', 'No, it is sold out', 'Not sure'] },
      { id: 'sold', type: 'choice', q: 'Can you book the 1440 Acela?', correct: 2, opts: ['Yes', 'No, it is canceled', 'No, it is sold out', 'Not sure'] },
      { id: 'cls', type: 'choice', q: 'On the 93 Northeast Regional, what can you still book?', correct: 1, opts: ['Coach', 'Business', 'Both', 'Neither', 'Not sure'] },
      { id: 'delay', type: 'choice', q: 'When does the 93 Northeast Regional leave now?', correct: 1, opts: ['9:25 am', '9:50 am', 'It is canceled', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How easy was it to tell which trains you can book?' }] },
  { id: 'R5b', part: 'R', stories: 'New story (from NMA-748, 1094, 755)', item: 'Canceled and sold-out: preferred position', kind: 'pick',
    ask: 'Here are two ways to list canceled and sold-out trains. Swipe sideways to see both.', options: [['A', 'cx-inplace.png'], ['B', 'cx-bottom.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would you want?', opts: ['A: in the list at their scheduled time', 'B: at the bottom of the list', 'No preference'] }] },
  { id: 'R6c', part: 'R', stories: 'NMA-764', item: 'Discount language: will my discount be applied?', kind: 'look', vkey: 'ds', variants: DS, preset: { outcome: 'results', senior: 1 },
    ask: 'You are booking for an adult and a senior, and you added a senior discount and 2 other discounts. Look at the list of trains.',
    qs: [{ id: 'disc', type: 'choice', q: 'What will happen with your senior discount?', correct: 0,
        opts: ['It comes off later, in my cart; these prices do not include it yet', 'These prices already include it', 'I need to enter a code to get it', 'Not sure'] },
      { id: 'plus', only: ['card'], type: 'choice', q: 'What does “+2” mean?', correct: 0, opts: ['2 more discounts also apply', '2 more travelers get the discount', '$2 off', 'Not sure'] },
      { id: 'ease', type: 'ease', q: 'How confident are you that your discounts will be taken off before you pay?', lo: 'Not confident', hi: 'Very confident' }] },
  { id: 'R6r', part: 'R', stories: 'NMA-764', item: 'Discount language: preferred design', kind: 'pick',
    ask: 'Here are three ways to tell you about your discounts. Swipe sideways to see them all.', options: [['A', 'ds-card.png'], ['B', 'ds-general.png'], ['C', 'ds-savings.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes you most confident that your discounts will be applied?', opts: ['A: “Senior discount will be applied +2” on each train', 'B: “Your discounts are applied in your cart” on each train', 'C: “Savings will be applied in your cart” on each train', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'R7b', part: 'R', stories: 'NMA-1098', item: 'Prices explanation', kind: 'do', vkey: 'px', variants: PX, preset: { outcome: 'results' },
    ask: 'Find out how the prices on this list are worked out.',
    ok: function (s) { return has(s, 's5-pricing') || !!ui(s).price; },
    qs: [{ id: 'seat', type: 'choice', q: 'Coach shows $35. For 2 travelers, what would the seats cost before discounts?', correct: 1, opts: ['$35', '$70', 'Not sure'] },
      { id: 'room', type: 'choice', q: 'A private room shows $346. For 2 travelers sharing it, what would the room cost?', correct: 0, opts: ['$346', '$692', 'Not sure'] }, EASE] },
  { id: 'R7p', part: 'R', stories: 'NMA-1098', item: 'Prices explanation: preferred design', kind: 'pick',
    ask: 'Here are three ways to explain the prices. Swipe sideways to see them all.', options: [['A', 'px-base.png'], ['B', 'px-guide.png'], ['C', 'px-inline.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which explains the prices best?', opts: ['A: a popup with one explanation', 'B: a popup split into seats and rooms', 'C: details that open in the page', 'No preference'] }] },
  { id: 'R8b', part: 'R', stories: 'NMA-1093', item: 'Trip details: route and amenities', kind: 'do', vkey: 'td', variants: TD, preset: { outcome: 'results' },
    ask: 'Find out whether the 10:35 am train has a quiet car.',
    vask: { connect: 'The 4:05 pm trip uses 2 trains. Find out whether both trains have a quiet car.' },
    ok: function (s, m, v) {
      if (v === 'connect') return has(s, 'fig-svc:t2');
      var on = tp(s).s === 's5trip' && tp(s).trip === 't4';
      return v === 'tabs' ? on && ui(s).tdTab === 'amen' : v === 'expand' ? on && !!ui(s).tdAmen : v === 'glance' || v === 'preview' ? on : on && !!s.dtab && s.dtab !== 'route';
    },
    qs: [{ id: 'quiet', only: ['base', 'tabs', 'expand', 'glance', 'preview'], type: 'choice', q: 'Does it have a quiet car?', correct: 0, opts: ['Yes', 'No', 'I could not find it'] },
      { id: 'quiet2', only: ['connect'], type: 'choice', q: 'Which trains have a quiet car?', correct: 1, opts: ['Both trains', 'Only the first train', 'Only the second train', 'I could not find it'] }, EASE] },
  { id: 'R8p', part: 'R', stories: 'NMA-1093', item: 'Trip details: preferred design', kind: 'pick',
    ask: 'Here are six ways to show the details of a trip. Swipe sideways to see them all.', options: [['A', 'td-base.png'], ['B', 'td-tabs.png'], ['C', 'td-expand.png'], ['D', 'td-glance.png'], ['E', 'td-connect.png'], ['F', 'td-preview.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would help you most when you are choosing a train?', opts: ['A: Route and Amenities tabs', 'B: tabs that show how many stops and amenities', 'C: sections that open and close', 'D: the route and what is on board on one page', 'E: one card for each train', 'F: a photo and what is on board', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'R10b', part: 'R', stories: 'NMA-758', item: 'Filters that match no trains', kind: 'do', vkey: 'nf', variants: NF, preset: { outcome: 'results', filt: { tod: ['night'] } },
    ask: 'Your filters left no trains. Get the trains back.',
    ok: function (s, m) { var f = s.filt, on = !!(f.tod.length || f.route.length || f.cls.length || f.add.length); if (on) m.on = 1; return !!m.on && !on; },
    qs: [{ id: 'clear', type: 'ease', q: 'How clear was it what went wrong?', lo: 'Not clear', hi: 'Very clear' }, EASE] },
  { id: 'R10p', part: 'R', stories: 'NMA-758', item: 'Filters that match no trains: preferred design', kind: 'pick',
    ask: 'Here are two versions of the screen you just saw. Swipe sideways to see both.', options: [['A', 'nf-base.png'], ['B', 'nf-clear.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it clearer what to do next?', opts: ['A', 'B: with the “Clear all filters” button', 'No preference'] }] },
  { id: 'R11b', part: 'R', stories: 'NMA-756', item: 'Compare classes', kind: 'do', vkey: 'cc', variants: CC, preset: { outcome: 'results' },
    ask: 'You are thinking about a private room. Find out what every private room includes.',
    ok: function (s, m, v) { if (!has(s, 's5-classes')) return false; return v === 'bybenefit' ? (ui(s).ccMode === 'class' ? s.cmp === 'Rooms' : ui(s).ccAcc != null) : s.cmp === 'Rooms'; },
    qs: [{ id: 'incl', type: 'choice', q: 'What does every private room include?', correct: 0, opts: ['Meals, lounge access and a First Class attendant', 'Only a bed', 'A parking space', 'I could not find it'] },
      { id: 'help', type: 'ease', q: 'How well would this comparison help you choose a class?', lo: 'Not at all', hi: 'Very well' }, EASE] },
  { id: 'R11p', part: 'R', stories: 'NMA-756', item: 'Compare classes: preferred design', kind: 'pick',
    ask: 'Here are three ways to compare classes. Swipe sideways to see them all.', options: [['A', 'cc-base.png'], ['B', 'cc-benefits.png'], ['C', 'cc-bybenefit.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which would help you most to choose a class?', opts: ['A: photo first, then what is included', 'B: what is included first, then the photo', 'C: one benefit at a time across all classes', 'No preference'] }] },
  { id: 'R12b', part: 'R', stories: 'NMA-1140', item: 'Pass Rider pricing', only: 'pass', kind: 'look', vkey: 'pr', variants: PR, preset: { outcome: 'results', scenario: 'passrider', info: 's5-prpolicy' },
    ask: 'You are an employee booking with your pass. Read this explanation of Pass Rider pricing.',
    qs: [{ id: 'pr', type: 'choice', q: 'More than 1 hour before departure, what do you get in Coach?', correct: 0, opts: ['20% discount, fully refundable', 'A $10 fee, non-refundable', 'No discount', 'Not sure'] },
      EASE, { id: 'prt', type: 'text', q: 'Is anything unclear or missing here? (optional)' }] },
  { id: 'R12p', part: 'R', stories: 'NMA-1140', item: 'Pass Rider pricing: preferred design', only: 'pass', kind: 'pick',
    ask: 'Here are three ways to explain Pass Rider pricing. Swipe sideways to see them all.', options: [['A', 'pr-base.png'], ['B', 'pr-type.png'], ['C', 'pr-time.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which is easiest to understand?', opts: ['A: one table', 'B: tabs for leisure and business travel', 'C: tabs for over 1 hour and 1 hour or less', 'No preference'] }] },

  /* ---------- Fare selection ---------- */
  { id: 'F1c', part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: choosing a fare', kind: 'do', vkey: 'fc', variants: FC, preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' } },
    ask: 'You chose Coach on the 10:35 am train. Now choose the Value fare.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).fare === 'Value'; },
    qs: [{ id: 'pre', type: 'choice', q: 'When the screen opened, was a fare already selected?', correct: 0, opts: ['No, I had to choose one', 'Yes, one was already selected', 'Not sure'] },
      { id: 'n', type: 'choice', q: 'How many fares could you choose from?', correct: 2, opts: ['2', '3', '4', 'Not sure'] },
      { id: 'val', type: 'choice', q: 'What did the Value fare cost?', correct: 1, opts: ['$35', '$45', '$55', 'Not sure'] }, EASE] },
  { id: 'F2b', part: 'F', stories: 'NMA-1097', item: 'Compare fares', kind: 'do', vkey: 'fc', variants: FC, preset: { outcome: 'results', open: { trip: 't4', cls: 'Coach' } },
    ask: 'Find a comparison of all the fares.',
    ok: function (s) { return has(s, 's5-fares'); },
    qs: [{ id: 'free', type: 'choice', q: 'Which fares can you cancel without a fee?', correct: 1, opts: ['Sale and Value', 'Flex and Flex+', 'All of them', 'Not sure'] }, EASE] },
  { id: 'F3c', part: 'F', stories: 'NMA-1772, 1713, 1714', item: 'Fare selection, Coach: preferred layout', kind: 'pick',
    ask: 'Here are five layouts for choosing a fare. Swipe sideways to see them all.', options: [['A', 'fc-stacked.png'], ['B', 'fc-nested.png'], ['C', 'fc-guided.png'], ['D', 'fc-expand.png'], ['E', 'fc-compare.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to compare fares and choose one?', opts: ['A: fares in a list', 'B: fares side by side, swipe for more', 'C: one step at a time', 'D: a row for each fare that opens', 'E: four fares in a row, tap for details', 'No preference'] },
      { id: 'why', type: 'text', q: 'Why? (optional)' }] },
  { id: 'F4c', part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: choosing a room and a fare', kind: 'do', vkey: 'fr', variants: FR, preset: { outcome: 'results', open: { trip: 't7', cls: 'Rooms' } },
    ask: 'You chose a private room on the 2:15 pm train. Choose the Bedroom, then the Flex fare.',
    ok: function (s) { return tp(s).s === 's5fare' && tp(s).rtype === 'bedroom' && tp(s).fare === 'Flex'; },
    qs: [{ id: 'cost', type: 'choice', q: 'What did the Roomette cost?', correct: 1, opts: ['$124', '$346', '$900', 'Not sure'] },
      { id: 'fare', type: 'choice', q: 'Could you tell that the fares belong to the room you chose?', opts: ['Yes, easily', 'Yes, after looking for it', 'No'] }, EASE] },
  { id: 'F5c', part: 'F', stories: 'NMA-1715, 1717', item: 'Fare selection, private room: preferred layout', kind: 'pick',
    ask: 'Here are four layouts for choosing a room and its fare. Each shows the Bedroom chosen. Swipe sideways to see them all.', options: [['A', 'fr-stacked.png'], ['B', 'fr-nested.png'], ['C', 'fr-guided.png'], ['D', 'fr-roomfirst.png']],
    qs: [{ id: 'pick', type: 'choice', q: 'Which makes it easiest to choose a room and a fare?', opts: ['A: rooms listed, fares further down', 'B: fares inside the selected room', 'C: one step at a time', 'D: view a room, select it, then see its fares', 'No preference'] }] }
];

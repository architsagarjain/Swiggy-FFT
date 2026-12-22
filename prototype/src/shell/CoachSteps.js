// The guided tour: five short chapters, each playable on its own.
// It opens with the calendar, because that is what a student sees first.

export const CHAPTERS = ['Classes', 'Dabba', 'Gang', 'Money', 'Behind the scenes'];

const on = (screen) => ({ activeScreen }) => activeScreen === screen;
const has = (wt, screen) => ({ findEl }) => Boolean(findEl(`[data-wt="${wt}"]`, screen));
const tab = (screen) => (dispatch) => dispatch({ type: 'TAB', tab: 'adda', screen });

/** [id, screen, target, title, note, isDone | null for "Got it" steps, onEnter] */
const STEPS = {
  Classes: [
    ['switch', 'food', 'adda-switch', 'Turn on student mode', 'One switch on the normal Swiggy home.', on('addaPrefs')],
    ['setup', 'addaPrefs', 'prefs-save', 'Set up once, on one screen', 'Email, food and allergies. The rest has sensible defaults.', on('adda')],
    ['connect', 'adda', 'home-connect', 'Connect Google Calendar', 'No typing in a timetable.', has('cal-allow', 'adda')],
    ['allow', 'adda', 'cal-allow', 'Let it read your classes', 'Read only. It never changes your calendar.', on('plan')],
    ['week', 'plan', 'plan-week', 'Lunch lands between classes', 'Friday has no gap, so nothing is booked. Change or skip any meal.', null],
    ['pay', 'plan', 'plan-pay', 'Pay once for the week', 'It’s 12% off, and skipped meals are refunded.', ({ state }) => state.plan.paid != null],
  ],
  Dabba: [
    ['hero', 'adda', 'dabba-hero', 'Tonight’s Surprise Dabba', 'Good food an outlet has left over. ₹99, worth ₹200 or more.', on('dabba'), tab('adda')],
    ['claim', 'dabba', 'dabba-claim', 'The food is a surprise. Safety isn’t.', 'Allergens, made-at and eat-by times are above. Claim it.', on('dabbaPass')],
    ['scan', 'dabbaPass', 'dabba-scan', 'It’s at the gate', 'We’ve jumped ahead to pickup time. Scan the box.', on('dabbaScan'), (d) => d({ type: 'ADDA_AT_GATE' })],
    ['camera', 'dabbaScan', 'dabba-scan-btn', 'Scan the code', 'The camera is simulated here.', on('dabbaReveal')],
    ['open', 'dabbaReveal', 'reveal-tap', 'Tap to open', 'Now you find out where it’s from.', ({ state }) => state.adda.dabba.phase === 'opened'],
    ['rate', 'dabbaReveal', 'reveal-rate', 'Rate it, or order from there again', 'A cheap first taste can become a regular order.', null],
  ],
  Gang: [
    ['start', 'gang', 'gang-start', 'Start a Gang', 'One cart, joined by link or QR. Your friends will join by themselves.', ({ state }) => state.adda.gang.phase === 'live', tab('gang')],
    ['add', 'gang', 'gang-add', 'Add your food', 'Everyone adds their own.', ({ state }) => (state.adda.gang.items.you || []).length > 0],
    ['phone', 'gang', 'gang-their-phone', 'It’s Riya’s turn to pay', 'Riya owes the most, so Riya’s phone gets the bill.', has('gang-pay-btn', 'gang')],
    ['pay', 'gang', 'gang-pay-btn', 'Pay as Riya', 'This clears the ₹184 Riya owes Aman.', ({ state }) => state.adda.gang.phase === 'paid'],
    ['tally', 'gang', 'gang-tally', 'Nobody has to ask for money', 'The tally carries over to the next order.', null],
  ],
  Money: [
    ['gullak', 'money', 'gullak-jar', 'The Gullak fills with every order', 'It opens on the 22nd, when money is tight.', null, tab('money')],
    ['broke', 'money', 'money-broke', 'Open Broke Mode', '₹640 left for 9 days becomes ₹71 a day, with meals to match.', has('broke-inputs', 'money')],
    ['home', 'money', 'money-home', 'Open Ask home', 'For the days that don’t add up.', has('khana-ask', 'money')],
    ['ask', 'money', 'khana-ask', 'Send one meal home', 'Your parent sees this meal and nothing else.', ({ state }) => state.adda.khana.status !== 'none'],
  ],
  'Behind the scenes': [
    ['outlet', 'backstage', 'outlet-list', 'The outlet lists bags in a few taps', 'Below it: dishes that earn well but sell little.', null, (d) => { tab('adda')(d); d({ type: 'NAV', screen: 'backstage' }); }],
    ['rider', 'backstage', 'back-rider', 'See the rider’s screen', 'One route, one gate, scan to hand over.', has('rider-route', 'backstage')],
    ['swiggy', 'backstage', 'back-swiggy', 'See Swiggy’s dashboard', 'Does this pay for itself?', has('dash-sold', 'backstage')],
    ['sold', 'backstage', 'dash-sold', '16 bags cover the route', 'That’s the tour. Explore anything you like.', null],
  ],
};

export function buildCoachSteps() {
  return CHAPTERS.flatMap((act) =>
    STEPS[act].map(([id, screen, wt, title, note, isDone, onEnter]) => ({
      id: `${act}-${id}`, act, screen, target: `[data-wt="${wt}"]`, side: 'left', title, note, isDone, onEnter, infoOnly: !isDone,
    })),
  );
}

// The guided tour follows the demo video: six short chapters, each playable on its own.

export const CHAPTERS = ['Near you', 'Settle', 'Save', 'Buy', 'Send', 'Behind the scenes'];

const on = (screen) => ({ activeScreen }) => activeScreen === screen;
const has = (wt, screen) => ({ findEl }) => Boolean(findEl(`[data-wt="${wt}"]`, screen));
const home = (dispatch) => dispatch({ type: 'TAB', tab: 'adda' });

/** [id, screen, target, title, note, isDone | null for "Got it" steps, onEnter] */
const STEPS = {
  'Near you': [
    ['switch', 'food', 'adda-switch', 'Turn on Mahina', 'One switch on the normal Swiggy home.', on('addaPrefs')],
    ['setup', 'addaPrefs', 'prefs-save', 'Set up once', 'Email, food and allergies. The rest is filled in.', on('adda')],
    ['four', 'adda', 'home-four', 'One Potli. Four ways to get it.', 'Everything starts from these four buttons.', null],
    ['search', 'adda', 'home-search', 'Riya is new here', 'Search the outlets around campus.', on('nearby')],
    ['list', 'nearby', 'near-list', 'Places near campus', 'Real ones on the team’s laptop, samples on the public link. The label at the top says which.', null],
  ],
  Settle: [
    ['open', 'adda', 'way-settle', 'Riya owes Aman ₹100', 'Aman paid last week.', on('settle'), home],
    ['send', 'settle', 'settle-send', 'Send dinner, not money', 'A ₹99 Potli settles it. The tag says so.', has('settle-done', 'settle')],
  ],
  Save: [
    ['open', 'adda', 'way-save', 'Mid-month is tight', 'See what’s left, and what’s saved.', on('save'), home],
    ['day', 'save', 'per-day', '₹1,500 for 15 days is ₹100 a day', 'Change either number and it works out again.', null],
    ['add', 'save', 'gullak-add', 'Drop in the last ₹25', 'The Gullak is a Potli booked in advance. Refund any time.', ({ state }) => state.adda.gullak >= 100],
    ['full', 'save', 'gullak', 'Four small savings, one Potli', 'It arrives tagged “From you, on Day 5”.', null],
  ],
  Buy: [
    ['open', 'adda', 'way-buy', 'Get one tonight', 'Made today by an outlet nearby.', on('buy'), home],
    ['safe', 'buy', 'potli-safety', 'Safe, and still a surprise', 'You get a clue, the allergens, and made-at and eat-by times.', null],
    ['claim', 'buy', 'potli-claim', 'Claim it', 'Collect it at the campus gate.', on('potliPass')],
    ['gate', 'potliPass', 'potli-scan', 'It’s at the gate', 'We’ve jumped ahead to pickup time.', on('potliScan'), (d) => d({ type: 'ADDA_AT_GATE' })],
    ['scan', 'potliScan', 'potli-scan-btn', 'Scan the code', 'The camera is simulated here.', on('potliReveal')],
    ['untie', 'potliReveal', 'reveal-tap', 'Tap to untie it', 'Then watch.', ({ state }) => state.adda.potlis.some((p) => p.phase === 'opened')],
    ['again', 'potliReveal', 'reveal-again', 'Loved it? Order again', 'This opens that outlet’s menu.', on('outlet')],
    ['menu', 'outlet', 'outlet-menu', 'This time at full price', 'A ₹99 surprise becomes a regular customer.', null],
  ],
  Send: [
    ['open', 'adda', 'way-send', 'On a bad day, ask home', 'Or send one to a friend.', on('send'), home],
    ['ask', 'send', 'ask-home-btn', 'Ask home', 'It makes a link to share.', ({ state }) => state.adda.home !== 'none'],
    ['view', 'send', 'ask-home-view', 'See what Ma sees', 'Just one Potli, never Riya’s orders or spending.', on('parent')],
    ['pay', 'parent', 'parent-pay', 'Ma sends it', 'No real payment is made.', has('parent-back', 'parent')],
    ['back', 'parent', 'parent-back', 'Back to Riya', 'It’s already at the gate.', on('send')],
    ['tag', 'send', 'from-home', '“From Ma. Eat well.”', 'It opens the same way.', null],
  ],
  'Behind the scenes': [
    ['outlet', 'backstage', 'outlet-list', 'The outlet lists Potlis in a few taps', 'Below it: bakes that earn well but sell little.', null, (d) => { home(d); d({ type: 'NAV', screen: 'backstage' }); }],
    ['rider', 'backstage', 'back-rider', 'See the rider’s screen', 'One route, one gate, scan to hand over.', has('rider-route', 'backstage')],
    ['swiggy', 'backstage', 'back-swiggy', 'See Swiggy’s dashboard', 'Does this pay for itself?', has('dash-sold', 'backstage')],
    ['sold', 'backstage', 'dash-sold', '23 Potlis pay for the night', 'About 40 match Swiggy’s normal food margin. Both are our estimates.', null],
  ],
};

export function buildCoachSteps() {
  return CHAPTERS.flatMap((act) =>
    STEPS[act].map(([id, screen, wt, title, note, isDone, onEnter]) => ({
      id: `${act}-${id}`, act, screen, target: `[data-wt="${wt}"]`, side: 'left', title, note, isDone, onEnter, infoOnly: !isDone,
    })),
  );
}

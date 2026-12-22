// The guided tour follows the demo video: six short chapters, each playable on its own.

export const CHAPTERS = ['Near you', 'Split', 'Save', 'Buy', 'Send', 'Behind the scenes'];

const on = (screen) => ({ activeScreen }) => activeScreen === screen;
const has = (wt, screen) => ({ findEl }) => Boolean(findEl(`[data-wt="${wt}"]`, screen));
const home = (dispatch) => dispatch({ type: 'TAB', tab: 'adda' });

/** [id, screen, target, title, note, isDone | null for "Got it" steps, onEnter] */
const STEPS = {
  'Near you': [
    ['switch', 'food', 'adda-switch', 'Turn on Student Mode', 'One switch on the normal Swiggy home.', on('addaPrefs')],
    ['setup', 'addaPrefs', 'prefs-save', 'Set up once', 'Email, food and allergies. The rest is filled in.', on('adda')],
    ['three', 'adda', 'home-four', 'One Potli. Three ways to get it.', 'And a split that settles itself.', null],
    ['search', 'adda', 'home-search', 'Riya is new here', 'Search the outlets around campus.', on('nearby')],
    ['rolls', 'nearby', 'try-rolls', 'Look for rolls', 'Students who know the city rate these places.', ({ findEl }) => findEl('[data-wt="try-rolls"]', 'nearby')?.getAttribute('aria-pressed') === 'true'],
  ],
  Split: [
    ['open', 'adda', 'way-split', 'Riya owes Aman ₹100', 'Aman paid for four last week.', on('split'), home],
    ['next', 'split', 'split-next', 'Nobody has to ask', 'UPI works too. Or the next order can settle it.', on('nextOrder')],
    ['shares', 'nextOrder', 'next-order', 'Riya pays ₹200, Aman pays ₹0', 'The four shares still add up to ₹400.', null],
    ['pay', 'nextOrder', 'next-pay', 'Place the order', 'Simulated, so nothing is ordered.', has('split-done', 'nextOrder')],
  ],
  Save: [
    ['open', 'adda', 'way-save', 'Mid-month is tight', 'See what’s left, and what’s saved.', on('save'), home],
    ['day', 'save', 'per-day', '₹1,500 for 15 days is ₹100 a day', 'Change either number and it works out again.', null],
    ['add', 'save', 'gullak-add', 'Add the last ₹25', 'Cancel any time for a refund.', ({ state }) => state.adda.saved >= 100],
    ['full', 'save', 'gullak', 'Four small savings, one Potli', '₹100 covers the ₹99 Potli. ₹3.95 is left to pay for GST.', null],
  ],
  Buy: [
    ['open', 'adda', 'way-buy', 'Get one tonight', 'A shop nearby made a little extra today.', on('buy'), home],
    ['safe', 'buy', 'potli-safety', 'Safe, and still a surprise', 'Diet, allergens, times, rating and distance, all before paying.', null],
    ['claim', 'buy', 'potli-claim', '₹99 + ₹4.95 GST', 'No delivery fee. Collect it at the campus gate.', on('potliPass')],
    ['gate', 'potliPass', 'potli-scan', 'It’s at the gate', 'We’ve jumped ahead to pickup time.', on('potliScan'), (d) => d({ type: 'ADDA_AT_GATE' })],
    ['scan', 'potliScan', 'potli-scan-btn', 'Scan the code', 'The camera is simulated here.', on('potliReveal')],
    ['untie', 'potliReveal', 'reveal-tap', 'Tap to untie it', 'Then watch.', ({ state }) => state.adda.potlis.some((p) => p.phase === 'opened')],
    ['again', 'potliReveal', 'reveal-again', 'Loved it? Order again', 'This opens that shop’s menu.', on('outlet')],
    ['menu', 'outlet', 'outlet-menu', 'This time at full price', 'That’s the order Swiggy really wants.', null],
  ],
  Send: [
    ['open', 'adda', 'way-send', 'On a bad day, ask home', 'A parent in any city can pay for one.', on('send'), home],
    ['ask', 'send', 'ask-home-btn', 'Ask home', 'It makes a link to share.', ({ state }) => state.adda.home !== 'none'],
    ['view', 'send', 'ask-home-view', 'See what Ma sees', 'Just one Potli, never Riya’s orders or spending.', on('parent')],
    ['pay', 'parent', 'parent-pay', 'Ma sends it', 'No real payment is made.', has('parent-back', 'parent')],
    ['back', 'parent', 'parent-back', 'Back to Riya', 'It needs a yes from Riya.', on('send')],
    ['yes', 'send', 'home-accept', '“From Ma. Eat well.”', 'If Riya says no thanks, Ma gets a refund.', ({ state }) => !['none', 'asked', 'offered'].includes(state.adda.home)],
  ],
  'Behind the scenes': [
    ['outlet', 'backstage', 'outlet-list', 'The shop lists Potlis in a few taps', 'Below it: bakes that earn well but sell little.', null, (d) => { home(d); d({ type: 'NAV', screen: 'backstage' }); }],
    ['rider', 'backstage', 'back-rider', 'See the rider’s screen', 'One route, one gate, scan to hand over.', has('rider-route', 'backstage')],
    ['swiggy', 'backstage', 'back-swiggy', 'See Swiggy’s dashboard', 'Does this pay for itself?', has('dash-model', 'backstage')],
    ['model', 'backstage', 'dash-model', '23 Potlis pay for the night', 'At 40 it’s near normal margin. Both are our estimates.', null],
  ],
};

export function buildCoachSteps() {
  return CHAPTERS.flatMap((act) =>
    STEPS[act].map(([id, screen, wt, title, note, isDone, onEnter]) => ({
      id: `${act}-${id}`, act, screen, target: `[data-wt="${wt}"]`, side: 'left', title, note, isDone, onEnter, infoOnly: !isDone,
    })),
  );
}

/** Puts the phone back on a step's screen, wherever the person has wandered to. */
export function returnTo(screen, { adda, name }, dispatch) {
  if (screen === 'food') { dispatch({ type: 'TAB', tab: 'food', sub: 'food' }); return; }
  home(dispatch);
  if (screen === 'adda') return;
  if (screen === 'parent') dispatch({ type: 'NAV', screen: 'send' }); // so "Back to Riya" has somewhere to go
  const last = adda.potlis.at(-1);
  const params = {
    parent: { name },
    outlet: last && { id: last.bag.outletId, name: last.bag.outlet, sample: true },
  }[screen] || (last && { id: last.id }) || {};
  dispatch({ type: 'NAV', screen, params });
}

// The guided tour follows the deck's story: one switch, four fixes, and the order that comes back.

import { foodById } from '../data/adda.js';

export const CHAPTERS = ['Student Mode', 'Gullak', 'Split', 'Potli', 'Khana Khaya?', 'She goes back', 'Behind the scenes'];

const on = (...screens) => ({ activeScreen }) => screens.includes(activeScreen);
const has = (wt, screen) => ({ findEl }) => Boolean(findEl(`[data-wt="${wt}"]`, screen));
const tab = (wt) => ({ findEl }) => Boolean(findEl(`[data-wt="${wt}"].on`, 'backstage'));
const dinnerPaid = (state) => Boolean(state.adda.dinner);
/** Ma has answered: she paid, or nothing suited. */
const fromMa = (state) => !['none', 'asked'].includes(state.adda.home);
const lastPotli = (state) => state.adda.potlis.at(-1);

/** [id, screen, target, title, note, isDone | null for "Got it" steps, onEnter] */
const STEPS = {
  'Student Mode': [
    ['switch', 'food', 'adda-switch', 'Turn on Student Mode', 'It’s the 15th. Riya has ₹1,500 left, and 15 days to eat.', on('addaPrefs', 'adda')],
    ['setup', 'addaPrefs', 'prefs-save', 'Set up once', 'Email, food and allergies. The rest is filled in.', on('adda')],
    ['four', 'adda', 'home-four', 'One switch, four fixes', 'Each one solves a small food problem in the same month.', null],
  ],
  Gullak: [
    ['open', 'adda', 'way-gullak', 'Money runs short', 'Open Gullak to see what’s left, and what’s set aside.', on('gullak')],
    ['day', 'gullak', 'per-day', '₹1,500 for 15 days is ₹100 a day', 'Change either number and it works out again.', null],
    ['add', 'gullak', 'gullak-add', 'Set aside the last ₹25', 'It took ₹25 from each of four orders. Cancel any time.', ({ state }) => state.adda.saved >= 100 || dinnerPaid(state)],
    ['use', 'gullak', 'gullak-use', '₹100, ready for a tight day', 'Use it for tonight’s dinner.', ({ activeScreen, state }) => activeScreen === 'gullakDinner' || dinnerPaid(state)],
    ['dinner', 'gullakDinner', 'dinner-pay', 'Dinner, with nothing to pay', 'An order she would have skipped.', ({ state }) => dinnerPaid(state)],
  ],
  Split: [
    ['open', 'adda', 'way-split', 'Riya owes Aman ₹100', 'Aman paid for four last week.', on('split')],
    ['next', 'split', 'split-next', 'Nobody has to ask', 'UPI works too. Or the next order can settle it.', on('nextOrder')],
    ['shares', 'nextOrder', 'next-order', 'Riya pays ₹200, Aman pays ₹0', 'The four shares still add up to ₹400.', null],
    ['pay', 'nextOrder', 'next-pay', 'Place the order', 'Simulated, so nothing is ordered.', has('split-done', 'nextOrder')],
  ],
  Potli: [
    ['open', 'adda', 'way-potli', 'Same mess food again', 'So tonight, a surprise meal from a shop near campus.', on('potli')],
    ['pick', 'potli', 'potli-pick', 'AI picks the surprise', 'It learns from her ratings and skips shops she’s tried. Diet and allergies are fixed rules.', null],
    ['safe', 'potli', 'potli-safety', 'She knows it’s safe', 'She doesn’t know what it is. All this shows before she pays.', null],
    ['claim', 'potli', 'potli-claim', '₹119 + ₹5.95 GST', 'Worth ₹200 or more, and brought to her hostel gate.', on('potliPass')],
    ['gate', 'potliPass', 'potli-scan', '9:30 pm, at the gate', 'We’ve jumped ahead to pickup time.', on('potliScan'), (d) => d({ type: 'ADDA_AT_GATE' })],
    ['scan', 'potliScan', 'potli-scan-btn', 'Scan the code', 'The camera is simulated here.', on('potliReveal')],
    ['untie', 'potliReveal', 'reveal-tap', 'Tap to untie it', 'Then watch.', ({ state }) => lastPotli(state)?.phase === 'opened'],
    ['rate', 'potliReveal', 'rate-5', 'Rate it', 'The next surprise learns from this.', ({ state }) => lastPotli(state)?.rating > 0],
  ],
  'Khana Khaya?': [
    ['open', 'adda', 'way-khana', 'Ma worries from far away', 'It’s been a long day, and Ma has a question.', on('khana')],
    ['notyet', 'khana', 'khana-notyet', '“Khana khaya?”', 'Riya can say she hasn’t.', ({ state }) => state.adda.home !== 'none'],
    ['view', 'khana', 'ask-home-view', 'See Ma’s phone', 'Ma is at home in Kolkata.', ({ state, activeScreen }) => activeScreen === 'parent' || fromMa(state)],
    ['pay', 'parent', 'parent-pay', 'Ma pays for dinner', 'She sees dinners that suit Riya, never her orders or spending.', ({ state }) => fromMa(state)],
    ['back', 'parent', 'parent-back', 'Back to Riya', 'Dinner needs a yes from her.', ({ state, activeScreen }) => activeScreen === 'khana' || (fromMa(state) && state.adda.home !== 'offered')],
    ['yes', 'khana', 'home-accept', 'Riya just eats', 'If she says no thanks, Ma gets a refund.', ({ state }) => fromMa(state) && state.adda.home !== 'offered'],
    ['ate', 'khana', 'khana-ate', '“Haan Ma, kha liya.”', 'And this time, she has.', ({ state }) => ['ate', 'declined', 'later'].includes(state.adda.home)],
  ],
  'She goes back': [
    ['again', 'potliReveal', 'reveal-again', 'She loved that shop', 'Order again opens its menu.', on('outlet'), (d, state) => { d({ type: 'ADDA_OPENED', id: lastPotli(state)?.id }); returnTo('potliReveal', state, d); }],
    ['menu', 'outlet', 'outlet-first-add', 'This time at full price', 'This is the order Swiggy really wants.', ({ state }) => Boolean(state.cart?.items.length)],
  ],
  'Behind the scenes': [
    ['shop', 'backstage', 'outlet-list', '8:00 pm. The shop lists its Potlis', 'A little extra made this evening, or a small batch.', null],
    ['ai', 'backstage', 'back-ai', '8:15 pm. AI picks each Potli', 'Only after the diet and allergy checks.', tab('back-ai')],
    ['rider', 'backstage', 'back-rider', '8:30 pm. The rider sets off', 'One planned trip, from all the shops to the gate.', tab('back-rider')],
    ['swiggy', 'backstage', 'back-swiggy', 'Next day. Is it good for Swiggy?', 'See what a night earns.', tab('back-swiggy')],
    ['model', 'backstage', 'dash-model', '20 Potlis pay for the night', 'At 40, the margin is 8.6%. These are our estimates.', null],
    ['pilot', 'backstage', 'dash-pilot', 'Eight weeks, with clear rules', 'If the numbers don’t work, we stop.', null],
  ],
};

export function buildCoachSteps() {
  return CHAPTERS.flatMap((act) =>
    STEPS[act].map(([id, screen, wt, title, note, isDone, onEnter]) => ({
      id: `${act}-${id}`, act, screen, target: `[data-wt="${wt}"]`, side: 'left', title, note, isDone, onEnter, infoOnly: !isDone,
    })),
  );
}

/** What each chapter leaves behind, so one played on its own carries on the same month. */
const AFTER = {
  Gullak: [{ type: 'ADDA_SAVE_ADD' }, { type: 'ADDA_GULLAK_DINNER', food: foodById('d-s1') }],
  Split: [{ type: 'ADDA_SETTLE', by: 'order' }],
  Potli: [{ type: 'ADDA_POTLI_BUY' }, { type: 'ADDA_OPENED', id: 'p1' }, { type: 'ADDA_RATE', id: 'p1', rating: 5 }],
  'Khana Khaya?': [{ type: 'ADDA_ASK_HOME' }, { type: 'ADDA_FROM_HOME', food: foodById('d-t1'), note: 'Eat well.' }, { type: 'ADDA_HOME_ACCEPT' }, { type: 'ADDA_KHANA_ATE' }],
};

/** Everything that happened before this chapter. */
export function setUp(chapter, dispatch) {
  const at = CHAPTERS.indexOf(chapter);
  if (at < 1) return;
  dispatch({ type: 'ADDA_DEMO' });
  CHAPTERS.slice(0, at).flatMap((c) => AFTER[c] || []).forEach(dispatch);
}

/** So that Back from these goes somewhere sensible. */
const UNDER = { parent: 'khana', gullakDinner: 'gullak' };

/** Puts the phone back on a step's screen, wherever the person has wandered to. */
export function returnTo(screen, { adda, name }, dispatch) {
  if (screen === 'food') { dispatch({ type: 'TAB', tab: 'food', sub: 'food' }); return; }
  dispatch({ type: 'TAB', tab: 'adda' });
  if (screen === 'adda') return;
  if (UNDER[screen]) dispatch({ type: 'NAV', screen: UNDER[screen] });
  const last = adda.potlis.at(-1);
  const params = {
    parent: { name },
    outlet: last ? { id: last.bag.outletId, name: last.bag.outlet, sample: true } : { id: 'r-rollsmith', name: 'Roll Smith', sample: true },
  }[screen] || (last && { id: last.id }) || {};
  dispatch({ type: 'NAV', screen, params });
}

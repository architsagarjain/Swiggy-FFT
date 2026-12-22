import { ALLERGENS, BAGS, BUDGET, DEBT, DEMO_EMAIL, DIETS, GULLAK, POTLI, RATED, TAG, rs } from '../data/adda.js';
import { pickPotli } from '../lib/adda.js';

export const initialAdda = () => ({
  on: false,
  prefsSet: false,
  prefs: { diet: 'veg', allergies: [], home: 'West Bengal' },
  /** 13 minutes to go until 8:15 PM. */
  tonight: { secondsLeft: 13 * 60, bags: BAGS.map((b) => ({ ...b })), auto: false, skipped: false },
  /** Every Potli this student has: { id, code, tag, bag, phase: claimed | gate | opened, handed, late, rating } */
  potlis: [],
  /** The Gullak: ₹25 from each of three orders so far. */
  saved: GULLAK.step * (GULLAK.times - 1),
  dinner: null, // null | paid, once the Gullak has bought tonight's dinner
  dinnerFood: null,
  budget: { amount: BUDGET.left, days: BUDGET.days },
  home: 'none', // none | asked | offered | accepted | declined | later | ate
  homeFood: null, // the dinner Ma chose
  homeNote: '',
  outlet: null, // a real outlet the team chose to show as the Potli's maker
  debt: { ...DEBT }, // what a friend owes this student, or null once square
  settledBy: null, // upi | order | both
  picks: { tried: [], asked: [], rated: {} },
  ops: { sold: 19, scanned: [], atGate: false, featured: [] },
});

/** The food rules a link carries, so Ma is only shown dinners that are safe. */
const rulesFrom = (q) => ({
  diet: DIETS.some((d) => d.id === q.get('diet')) ? q.get('diet') : 'veg',
  allergies: ALLERGENS.filter((a) => (q.get('no') || '').split(',').includes(a)),
});

/** Links like ?student and ?khana&from=Riya open that screen directly. Older links still work. */
export function bootFromUrl(state, search) {
  const q = new URLSearchParams(search);
  if (q.has('home') || q.has('khana')) {
    const name = (q.get('home') || q.get('from') || '').replace(/[^\p{L} ]/gu, '').slice(0, 20) || state.name;
    return { ...state, adda: { ...state.adda, prefs: { ...state.adda.prefs, ...rulesFrom(q) } }, stack: [{ screen: 'parent', params: { name, solo: true } }] };
  }
  if (!['student', 'mahina', 'adda', 'gang'].some((k) => q.has(k))) return state;
  return {
    ...state,
    verified: true,
    studentRewards: true,
    email: DEMO_EMAIL,
    tab: 'adda',
    adda: { ...state.adda, on: true, prefsSet: true },
    stack: [{ screen: 'adda', params: {} }, ...(q.has('near') ? [{ screen: 'nearby', params: {} }] : []), ...(q.has('gang') ? [{ screen: 'split', params: {} }] : [])],
  };
}

/** Shops this student has had, and what they thought: before tonight, and in this session. */
export const history = (a) => [...RATED, ...a.potlis.map(({ bag, rating }) => ({ outletId: bag.outletId, kind: bag.kind, dish: bag.dishes[0].name, stars: rating }))];
/** How tonight's Potli was picked for this student. `bag` is null when none suits. */
export const tonightsPick = (a) => pickPotli(a.tonight.bags, a.prefs, history(a));
export const tonightsBag = (a) => tonightsPick(a).bag;
/** Nothing left for anyone, as opposed to nothing that suits this student. */
export const soldOut = (a) => a.tonight.bags.every((b) => b.left <= 0);
export const potliById = (a, id) => a.potlis.find((p) => p.id === id) || a.potlis.at(-1) || null;
export const unopened = (a) => a.potlis.filter((p) => p.phase !== 'opened');

/** One bag moves out of tonight's stock (by 1) or back into it (by -1). */
function take(a, bag, by = 1) {
  return {
    ...a,
    tonight: { ...a.tonight, bags: a.tonight.bags.map((b) => (b.id === bag.id ? { ...b, left: b.left - by } : b)) },
    ops: { ...a.ops, sold: a.ops.sold + by },
  };
}
function receive(a) {
  const bag = tonightsBag(a);
  if (!bag) return null;
  const n = Math.max(0, ...a.potlis.map((p) => Number(p.id.slice(1))));
  return { ...take(a, bag), potlis: [...a.potlis, { id: `p${n + 1}`, code: `P-${4417 + n * 8}`, tag: TAG, bag, phase: 'claimed', handed: false, late: false, rating: 0 }] };
}

/** The last minute never runs out, so a long demo can't lock itself out. "Sell out tonight" shows that ending. */
export const addaTick = (a, dt) => ({ ...a, tonight: { ...a.tonight, secondsLeft: Math.max(60, a.tonight.secondsLeft - dt) } });

export function addaReducer(state, action, { toast, push }) {
  const a = state.adda;
  const set = (patch) => ({ ...state, adda: { ...a, ...patch } });
  const setIn = (key, patch) => set({ [key]: { ...a[key], ...patch } });
  const potli = (id, patch) => ({ potlis: a.potlis.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const home = (s) => ({ ...s, tab: 'adda', stack: [{ screen: 'adda', params: {} }], sheet: null });

  switch (action.type) {
    case 'ADDA_TOGGLE':
      if (a.on) return { ...set({ on: false }), tab: 'food', foodNav: 'food', stack: [{ screen: 'food', params: {} }] };
      if (!a.prefsSet) return push(state, 'addaPrefs');
      return home(set({ on: true }));
    // Straight to the student home, set up. Used by the tour's chapters.
    case 'ADDA_DEMO':
      return home({ ...set({ prefsSet: true, on: true }), verified: true, studentRewards: true, email: DEMO_EMAIL });
    case 'ADDA_SAVE_PREFS':
      return home({ ...set({ prefs: action.prefs, prefsSet: true, on: true }), hostelId: action.hostelId });

    // ---------------- Potli ----------------
    case 'ADDA_POTLI_BUY': {
      const next = receive(a);
      return next ? { ...state, adda: next } : state;
    }
    case 'ADDA_AT_GATE':
      return set({ ops: { ...a.ops, atGate: true }, potlis: a.potlis.map((p) => (p.phase === 'claimed' ? { ...p, phase: 'gate' } : p)) });
    case 'ADDA_LATE':
      return set(potli(action.id, { late: action.late }));
    case 'ADDA_HANDED': {
      const s = set(potli(action.id, { handed: true }));
      return action.byRider ? toast(s, { kind: 'ok', title: 'Potli handed over', body: 'Open it whenever you like.' }) : s;
    }
    case 'ADDA_OPENED':
      return set(potli(action.id, { phase: 'opened', handed: true }));
    case 'ADDA_RATE':
      return set(potli(action.id, { rating: action.rating }));
    case 'ADDA_AUTO':
      return setIn('tonight', { auto: !a.tonight.auto, skipped: false });
    case 'ADDA_SKIP':
      return setIn('tonight', { skipped: !a.tonight.skipped });
    case 'ADDA_OUTLET':
      return set({ outlet: action.outlet });

    // Cancelled before the rider reaches the gate.
    case 'ADDA_CANCEL': {
      const p = a.potlis.find((x) => x.id === action.id && x.phase === 'claimed');
      if (!p) return state;
      const next = take(a, p.bag, -1);
      return toast({ ...state, adda: { ...next, potlis: a.potlis.filter((x) => x !== p) } }, { kind: 'ok', title: `${rs(POTLI.checkout)} refunded`, body: 'Your Potli is cancelled. Simulated.' });
    }

    // ---------------- Gullak ----------------
    case 'ADDA_BUDGET':
      return setIn('budget', action.patch);
    case 'ADDA_SAVE_ADD':
      return set({ saved: Math.min(GULLAK.total, a.saved + GULLAK.step) });
    case 'ADDA_SAVE_REFUND':
      return toast({ ...set({ saved: 0 }), swiggyMoney: state.swiggyMoney + a.saved }, { kind: 'ok', title: `${rs(a.saved)} refunded`, body: 'Back in your Swiggy Money. Simulated.' });
    // Only once it's full, and never more than what's in it. The rest stays in the Gullak.
    case 'ADDA_GULLAK_DINNER':
      return a.saved >= GULLAK.total && action.food.price <= a.saved
        ? set({ saved: a.saved - action.food.price, dinner: 'paid', dinnerFood: action.food })
        : state;

    // ---------------- Split ----------------
    case 'ADDA_SETTLE':
      if (a.debt) return set({ debt: null, settledBy: action.by });
      // Paid by UPI first, then placed the order: four equal shares, nothing left to settle.
      return action.by === 'order' && a.settledBy === 'upi' ? set({ settledBy: 'both' }) : state;

    // ---------------- Khana Khaya? ----------------
    case 'ADDA_ASK_HOME':
      return set({ home: 'asked', homeFood: null });
    // `food` is null when nothing suits this student.
    case 'ADDA_FROM_HOME':
      return set({ home: action.food ? 'offered' : 'later', homeFood: action.food || null, homeNote: action.note || '' });
    case 'ADDA_HOME_ACCEPT':
      return a.home === 'offered' ? set({ home: 'accepted' }) : state;
    case 'ADDA_HOME_DECLINE':
      return a.home === 'offered' ? set({ home: 'declined' }) : state;
    case 'ADDA_KHANA_ATE':
      return a.home === 'accepted' ? set({ home: 'ate' }) : state;

    // ---------------- Local Picks ----------------
    case 'ADDA_PICK': {
      const list = a.picks[action.list];
      return setIn('picks', { [action.list]: list.includes(action.id) ? list.filter((x) => x !== action.id) : [...list, action.id] });
    }
    case 'ADDA_PICK_RATE':
      return setIn('picks', { rated: { ...a.picks.rated, [action.id]: action.rating } });

    // ---------------- Behind the scenes ----------------
    case 'ADDA_LIST_BAGS':
      return setIn('tonight', {
        bags: a.tonight.bags.map((b) => (b.id === action.id ? { ...b, left: b.left + action.count, allergens: action.allergens } : b)),
      });
    case 'ADDA_SELL_OUT':
      return setIn('tonight', { bags: a.tonight.bags.map((b, i) => ({ ...b, left: action.back ? BAGS[i].left : 0 })) });
    case 'ADDA_FEATURE': {
      const l = a.ops.featured;
      return setIn('ops', { featured: l.includes(action.id) ? l.filter((x) => x !== action.id) : [...l, action.id] });
    }
    case 'ADDA_RIDER_SCAN':
      return setIn('ops', { scanned: [...a.ops.scanned, action.code] });
    default:
      return state;
  }
}

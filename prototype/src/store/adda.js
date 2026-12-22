import { BAGS, BUDGET, DEBT, DEMO_EMAIL, POTLI, SAVE, TAGS, rs } from '../data/adda.js';
import { matchBag } from '../lib/adda.js';

export const initialAdda = () => ({
  on: false,
  prefsSet: false,
  prefs: { diet: 'veg', allergies: [], home: '' },
  tonight: { secondsLeft: 67 * 60 + 12, bags: BAGS.map((b) => ({ ...b })), auto: false, skipped: false },
  /** Every Potli this student has: { id, code, tag, via, bag, phase: claimed | gate | opened, handed, late, rating } */
  potlis: [],
  saved: SAVE.step * (SAVE.times - 1),
  budget: { amount: BUDGET.left, days: BUDGET.days },
  home: 'none', // none | asked | offered | accepted | declined | later
  homeTag: TAGS.send,
  outlet: null, // a real outlet the team chose to show as the Potli's maker
  debt: { ...DEBT }, // what this student owes, or null once square
  settledBy: null, // upi | order | both
  picks: { tried: [], asked: [], rated: {} },
  ops: { sold: 22, scanned: [], atGate: false, featured: [] },
});

/** Links like ?student and ?home=Riya open that screen directly. Older links still work. */
export function bootFromUrl(state, search) {
  const q = new URLSearchParams(search);
  if (q.has('home') || q.has('khana')) {
    const name = (q.get('home') || q.get('from') || '').replace(/[^\p{L} ]/gu, '').slice(0, 20) || state.name;
    return { ...state, stack: [{ screen: 'parent', params: { name, solo: true } }] };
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

/** The Potli this student would get right now, or null. */
export function tonightsBag(a) {
  return a.tonight.secondsLeft > 0 ? matchBag(a.tonight.bags, a.prefs, a.potlis.map((p) => p.bag.id)) : null;
}
/** Nothing left for anyone, as opposed to nothing that suits this student. */
export const soldOut = (a) => a.tonight.secondsLeft <= 0 || a.tonight.bags.every((b) => b.left <= 0);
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
function receive(a, { tag, via, phase = 'claimed' }) {
  const bag = tonightsBag(a);
  if (!bag) return null;
  const n = Math.max(0, ...a.potlis.map((p) => Number(p.id.slice(1))));
  return { ...take(a, bag), potlis: [...a.potlis, { id: `p${n + 1}`, code: `P-${4417 + n * 8}`, tag, via, bag, phase, handed: false, late: false, rating: 0 }] };
}

export const addaTick = (a, dt) => ({ ...a, tonight: { ...a.tonight, secondsLeft: Math.max(0, a.tonight.secondsLeft - dt) } });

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

    // ---------------- Buy ----------------
    case 'ADDA_BUY': {
      const next = receive(a, { tag: TAGS.buy, via: 'buy' });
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

    // ---------------- Save ----------------
    case 'ADDA_BUDGET':
      return setIn('budget', action.patch);
    case 'ADDA_SAVE_ADD':
      return set({ saved: Math.min(SAVE.total, a.saved + SAVE.step) });
    case 'ADDA_SAVE_REFUND':
      return toast({ ...set({ saved: 0 }), swiggyMoney: state.swiggyMoney + a.saved }, { kind: 'ok', title: `${rs(a.saved)} refunded`, body: 'Back in your Swiggy Money. Simulated.' });
    case 'ADDA_SAVE_USE': {
      const next = a.saved >= SAVE.total && receive(a, { tag: TAGS.save, via: 'save' });
      return next ? { ...state, adda: { ...next, saved: 0 } } : state;
    }
    // Booked with savings, then cancelled before it reaches the gate.
    case 'ADDA_CANCEL': {
      const p = a.potlis.find((x) => x.id === action.id && x.phase === 'claimed');
      if (!p) return state;
      const next = take(a, p.bag, -1);
      return toast({ ...state, adda: { ...next, potlis: a.potlis.filter((x) => x !== p) } }, { kind: 'ok', title: `${rs(POTLI.checkout)} refunded`, body: 'Your Potli is cancelled. Simulated.' });
    }

    // ---------------- Split ----------------
    case 'ADDA_SETTLE':
      if (a.debt) return set({ debt: null, settledBy: action.by });
      // Paid by UPI first, then placed the order: four equal shares, nothing left to settle.
      return action.by === 'order' && a.settledBy === 'upi' ? set({ settledBy: 'both' }) : state;

    // ---------------- Send ----------------
    case 'ADDA_ASK_HOME':
      return set({ home: 'asked' });
    case 'ADDA_FROM_HOME':
      return set({ home: tonightsBag(a) ? 'offered' : 'later', homeTag: action.tag });
    case 'ADDA_HOME_ACCEPT': {
      const next = receive(a, { tag: a.homeTag, via: 'home', phase: 'gate' });
      return next ? { ...state, adda: { ...next, home: 'accepted' } } : set({ home: 'later' });
    }
    case 'ADDA_HOME_DECLINE':
      return set({ home: 'declined' });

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

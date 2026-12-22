import {
  BAGS, DEMO_EMAIL, GANG_DUES, GANG_MENU, GANG_SCRIPT, GULLAK_FULL, GULLAK_START_DAY, GULLAK_STEP, PEOPLE, POTLI_PRICE,
} from '../data/adda.js';
import { matchBag, nextPayer, orderShares, payOrder, settleByPotli } from '../lib/adda.js';
import { feeForCount } from '../lib/pricing.js';

export const initialAdda = () => ({
  on: false,
  prefsSet: false,
  prefs: { diet: 'veg', allergies: [], home: '' },
  tonight: { secondsLeft: 67 * 60 + 12, bags: BAGS.map((b) => ({ ...b })), auto: false, skipped: false },
  /** Every Potli this student has: { id, code, tag, via, bag, phase: claimed | gate | opened, handed, rating } */
  potlis: [],
  sent: [], // { to, tag, settled }
  gullak: 75,
  broke: { amount: 1500, days: 15 },
  home: 'none', // none | asked | sent | later
  outlet: null, // a real outlet the team chose to show as the Potli's maker
  gang: newGang(GANG_DUES),
  picks: { tried: [], asked: [], rated: {} },
  ops: { sold: 22, scanned: [], atGate: false, featured: [] },
});

function newGang(ledger) {
  return { phase: 'none', t: 0, members: ['you'], items: {}, ledger, last: null };
}

/** Links like ?mahina, ?gang=4K7P and ?home=Riya open that screen directly. */
export function bootFromUrl(state, search) {
  const q = new URLSearchParams(search);
  if (q.has('home') || q.has('khana')) {
    const name = (q.get('home') || q.get('from') || '').replace(/[^\p{L} ]/gu, '').slice(0, 20) || state.name;
    return { ...state, stack: [{ screen: 'parent', params: { name, solo: true } }] };
  }
  const gang = q.has('gang');
  if (!gang && !q.has('mahina') && !q.has('adda')) return state;
  return {
    ...state,
    verified: true,
    studentRewards: true,
    email: DEMO_EMAIL,
    tab: 'adda',
    adda: { ...state.adda, on: true, prefsSet: true },
    stack: [{ screen: 'adda', params: {} }, ...(q.has('near') ? [{ screen: 'nearby', params: {} }] : []), ...(gang ? [{ screen: 'gangJoin', params: { code: q.get('gang').slice(0, 6) } }] : [])],
  };
}

export const gangFee = (g) => feeForCount(g.members.length);
export const gangShares = (g) => orderShares(g.items, g.members, gangFee(g));
export const gangTotal = (g) => Object.values(gangShares(g)).reduce((a, b) => a + b, 0);
export const gangReady = (g) => g.members.length === 4 && g.members.every((m) => (g.items[m] || []).length > 0);
export const gangPayer = (g) => nextPayer(g.ledger, g.members);

/** The Potli this student would get right now, or null. */
export function tonightsBag(a) {
  return a.tonight.secondsLeft > 0 ? matchBag(a.tonight.bags, a.prefs, a.potlis.map((p) => p.bag.id)) : null;
}
export const bagFor = (a, who) => (a.tonight.secondsLeft > 0 ? matchBag(a.tonight.bags, PEOPLE[who].prefs) : null);
export const potliById = (a, id) => a.potlis.find((p) => p.id === id) || a.potlis.at(-1) || null;
export const unopened = (a) => a.potlis.filter((p) => p.phase !== 'opened');

/** One bag leaves tonight's stock and counts as sold. */
function take(a, bag) {
  return {
    ...a,
    tonight: { ...a.tonight, bags: a.tonight.bags.map((b) => (b.id === bag.id ? { ...b, left: b.left - 1 } : b)) },
    ops: { ...a.ops, sold: a.ops.sold + 1 },
  };
}
function receive(a, { tag, via, phase = 'claimed' }) {
  const bag = tonightsBag(a);
  if (!bag) return null;
  const n = a.potlis.length;
  return { ...take(a, bag), potlis: [...a.potlis, { id: `p${n + 1}`, code: `P-${4417 + n * 8}`, tag, via, bag, phase, handed: false, rating: 0 }] };
}

function addItem(g, who, id, delta = 1) {
  const cur = g.items[who] || [];
  const found = cur.find((i) => i.id === id);
  const next = found
    ? cur.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0)
    : delta > 0 ? [...cur, { ...GANG_MENU.find((x) => x.id === id), qty: 1 }] : cur;
  return { ...g, items: { ...g.items, [who]: next } };
}

export function addaTick(a, dt) {
  let { gang } = a;
  const tonight = { ...a.tonight, secondsLeft: Math.max(0, a.tonight.secondsLeft - dt) };
  if (gang.phase === 'live') {
    const t = gang.t + dt;
    GANG_SCRIPT.filter((e) => e.at > gang.t && e.at <= t).forEach((e) => {
      if (e.join && !gang.members.includes(e.join)) gang = { ...gang, members: [...gang.members, e.join] };
      if (e.add) gang = addItem(gang, ...e.add);
    });
    gang = { ...gang, t };
  }
  return { ...a, tonight, gang };
}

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
      const next = receive(a, { tag: 'Just for you', via: 'buy' });
      return next ? { ...state, adda: next } : state;
    }
    case 'ADDA_AT_GATE':
      return set({ ops: { ...a.ops, atGate: true }, potlis: a.potlis.map((p) => (p.phase === 'claimed' ? { ...p, phase: 'gate' } : p)) });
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
    case 'ADDA_BROKE':
      return setIn('broke', action.patch);
    case 'ADDA_GULLAK_ADD':
      return set({ gullak: Math.min(GULLAK_FULL, a.gullak + GULLAK_STEP) });
    case 'ADDA_GULLAK_REFUND':
      return { ...set({ gullak: 0 }), swiggyMoney: state.swiggyMoney + a.gullak };
    case 'ADDA_GULLAK_USE': {
      const next = a.gullak >= GULLAK_FULL && receive(a, { tag: `From you, on Day ${GULLAK_START_DAY}`, via: 'save' });
      return next ? { ...state, adda: { ...next, gullak: 0 }, swiggyMoney: state.swiggyMoney + GULLAK_FULL - POTLI_PRICE } : state;
    }

    // ---------------- Settle and Send ----------------
    case 'ADDA_SEND': {
      const bag = bagFor(a, action.to);
      if (!bag) return state;
      const settled = Boolean(action.settle);
      return {
        ...state,
        adda: {
          ...take(a, bag),
          sent: [...a.sent, { to: action.to, tag: action.tag, settled, bag }],
          gang: settled ? { ...a.gang, ledger: settleByPotli(a.gang.ledger, 'you', action.to, POTLI_PRICE) } : a.gang,
        },
      };
    }
    case 'ADDA_SETTLE': {
      const nm = (id) => (id === 'you' ? 'you' : PEOPLE[id].name);
      return toast(setIn('gang', { ledger: a.gang.ledger.filter((x) => !(x.from === action.from && x.to === action.to)) }), {
        kind: 'ok',
        title: 'Settled by UPI',
        body: `${[nm(action.from), nm(action.to)].sort((x) => (x === 'you' ? 1 : -1)).join(' and ')} are even.`,
      });
    }
    case 'ADDA_ASK_HOME':
      return set({ home: 'asked' });
    case 'ADDA_FROM_HOME': {
      const next = receive(a, { tag: action.tag, via: 'home', phase: 'gate' });
      return next ? { ...state, adda: { ...next, home: 'sent' } } : set({ home: 'later' });
    }

    // ---------------- Gang ----------------
    case 'ADDA_GANG_START':
      return setIn('gang', { ...newGang(a.gang.ledger), phase: 'live' });
    case 'ADDA_GANG_ADD':
      return set({ gang: addItem(a.gang, 'you', action.id, action.delta) });
    case 'ADDA_GANG_PAY': {
      const shares = gangShares(a.gang);
      const payer = gangPayer(a.gang);
      const before = a.gang.ledger;
      const ledger = action.split ? before : payOrder(before, payer, shares);
      const cleared = action.split
        ? []
        : before.filter((x) => x.from === payer && !ledger.some((y) => y.from === payer && y.to === x.to));
      const last = { payer: action.split ? null : payer, total: gangTotal(a.gang), shares, cleared };
      return setIn('gang', { phase: 'paid', ledger, last });
    }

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

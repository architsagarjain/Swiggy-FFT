import { BAGS, DEMO_EMAIL, GANG_DUES, GANG_MENU, GANG_SCRIPT, GULLAK_PER_ORDER, GULLAK_DAY, DABBA_PRICE, PEOPLE, foodById } from '../data/adda.js';
import { addDebt, matchBag, nextPayer, orderShares, payOrder } from '../lib/adda.js';
import { feeForCount } from '../lib/pricing.js';

export const initialAdda = () => ({
  on: false,
  prefsSet: false,
  prefs: { diet: 'veg', allergies: [], home: '' },
  dabba: {
    secondsLeft: 67 * 60 + 12,
    bags: BAGS.map((b) => ({ ...b })),
    phase: 'open', // open | claimed | gate | opened
    bag: null,
    handed: false,
    rating: 0,
    auto: false,
    skipped: false,
    showNone: false,
  },
  gang: newGang(GANG_DUES),
  gullak: { coins: 13, day: 19, opened: 0 },
  broke: { amount: 640, days: 9, on: false },
  khana: { foodId: null, status: 'none' }, // none | sent | paid | eaten
  picks: { tried: [], asked: [], rated: {} },
  ops: { sold: 15, scanned: [], atGate: false, featured: [] },
});

function newGang(ledger) {
  return { phase: 'none', t: 0, members: ['you'], items: {}, ledger, last: null };
}

/** Links like ?adda, ?gang=4K7P and ?khana=d-th3&from=Aarav open that screen directly. */
export function bootFromUrl(state, search) {
  const q = new URLSearchParams(search);
  const food = foodById(q.get('khana'));
  if (food) {
    const from = (q.get('from') || '').replace(/[^\p{L} ]/gu, '').slice(0, 20) || 'Aarav';
    return { ...state, stack: [{ screen: 'khanaParent', params: { foodId: food.id, from, solo: true } }] };
  }
  const gang = q.has('gang');
  if (!gang && !q.has('adda')) return state;
  return {
    ...state,
    verified: true,
    studentRewards: true,
    email: DEMO_EMAIL,
    tab: 'adda',
    adda: { ...state.adda, on: true, prefsSet: true },
    stack: [{ screen: 'adda', params: {} }, ...(gang ? [{ screen: 'gangJoin', params: { code: q.get('gang').slice(0, 6) } }] : [])],
  };
}

export const gangFee = (g) => feeForCount(g.members.length);
export const gangShares = (g) => orderShares(g.items, g.members, gangFee(g));
export const gangTotal = (g) => Object.values(gangShares(g)).reduce((a, b) => a + b, 0);
export const gangReady = (g) => g.members.length === 4 && g.members.every((m) => (g.items[m] || []).length > 0);
export const gangPayer = (g) => nextPayer(g.ledger, g.members);

/** The bag this student would get right now. */
export function tonightsBag(adda) {
  const { dabba, prefs } = adda;
  if (dabba.bag) return dabba.bag;
  if (dabba.showNone || dabba.secondsLeft <= 0) return null;
  return matchBag(dabba.bags, prefs);
}

export function dropCoin(adda) {
  return { ...adda, gullak: { ...adda.gullak, coins: adda.gullak.coins + 1 } };
}

function addItem(g, who, id, delta = 1) {
  const cur = g.items[who] || [];
  const found = cur.find((i) => i.id === id);
  const next = found
    ? cur.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0)
    : delta > 0 ? [...cur, { ...GANG_MENU.find((x) => x.id === id), qty: 1 }] : cur;
  return { ...g, items: { ...g.items, [who]: next } };
}

export function addaTick(adda, dt) {
  let { gang, dabba } = adda;
  dabba = { ...dabba, secondsLeft: Math.max(0, dabba.secondsLeft - dt) };
  if (gang.phase === 'live') {
    const t = gang.t + dt;
    GANG_SCRIPT.filter((e) => e.at > gang.t && e.at <= t).forEach((e) => {
      if (e.join && !gang.members.includes(e.join)) gang = { ...gang, members: [...gang.members, e.join] };
      if (e.add) gang = addItem(gang, ...e.add);
    });
    gang = { ...gang, t };
  }
  return { ...adda, dabba, gang };
}

export function addaReducer(state, action, { toast, push }) {
  const a = state.adda;
  const set = (patch) => ({ ...state, adda: { ...a, ...patch } });
  const setIn = (key, patch) => set({ [key]: { ...a[key], ...patch } });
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

    // ---------------- Dabba ----------------
    case 'ADDA_CLAIM': {
      const bag = tonightsBag(a);
      if (!bag || a.dabba.phase !== 'open') return state;
      return {
        ...state,
        adda: dropCoin({
          ...a,
          dabba: {
            ...a.dabba,
            phase: 'claimed',
            bag,
            bags: a.dabba.bags.map((b) => (b.id === bag.id ? { ...b, left: b.left - 1 } : b)),
          },
          ops: { ...a.ops, sold: a.ops.sold + 1 },
        }),
      };
    }
    case 'ADDA_AT_GATE':
      return {
        ...state,
        adda: {
          ...a,
          ops: { ...a.ops, atGate: true },
          dabba: a.dabba.phase === 'claimed' ? { ...a.dabba, phase: 'gate' } : a.dabba,
        },
      };
    case 'ADDA_HANDED': {
      const s = setIn('dabba', { handed: true });
      return action.byRider ? toast(s, { kind: 'ok', title: 'Dabba handed over', body: 'Open it whenever you like.' }) : s;
    }
    case 'ADDA_OPENED':
      return setIn('dabba', { phase: 'opened', handed: true });
    case 'ADDA_RATE':
      return setIn('dabba', { rating: action.rating });
    case 'ADDA_AUTO':
      return setIn('dabba', { auto: !a.dabba.auto, skipped: false });
    case 'ADDA_SKIP':
      return setIn('dabba', { skipped: !a.dabba.skipped });
    case 'ADDA_SHOW_NONE':
      return setIn('dabba', { showNone: action.on });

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
      return { ...state, adda: dropCoin({ ...a, gang: { ...a.gang, phase: 'paid', ledger, last } }) };
    }
    case 'ADDA_SETTLE':
      return toast(setIn('gang', { ledger: a.gang.ledger.filter((x) => !(x.from === action.from && x.to === action.to)) }), {
        kind: 'ok',
        title: 'Settled by UPI',
        body: `${PEOPLE[action.from].name} and ${PEOPLE[action.to].name.toLowerCase() === 'you' ? 'you' : PEOPLE[action.to].name} are square.`,
      });

    // ---------------- Money ----------------
    case 'ADDA_GULLAK_DAY':
      return setIn('gullak', { day: GULLAK_DAY });
    case 'ADDA_GULLAK_OPEN': {
      if (a.gullak.day < GULLAK_DAY || !a.gullak.coins) return state;
      const amt = a.gullak.coins * GULLAK_PER_ORDER;
      return { ...setIn('gullak', { coins: 0, opened: amt }), swiggyMoney: state.swiggyMoney + amt };
    }
    case 'ADDA_BROKE':
      return setIn('broke', action.patch);
    case 'ADDA_KHANA':
      return setIn('khana', action.patch);

    // ---------------- Local Picks ----------------
    case 'ADDA_PICK': {
      const list = a.picks[action.list];
      return setIn('picks', { [action.list]: list.includes(action.id) ? list.filter((x) => x !== action.id) : [...list, action.id] });
    }
    case 'ADDA_PICK_RATE':
      return setIn('picks', { rated: { ...a.picks.rated, [action.id]: action.rating } });

    // ---------------- Behind the scenes ----------------
    case 'ADDA_LIST_BAGS':
      return toast(
        setIn('dabba', {
          showNone: false,
          bags: a.dabba.bags.map((b) => (b.id === action.id ? { ...b, left: b.left + action.count, allergens: action.allergens } : b)),
        }),
        { kind: 'ok', title: `${action.count} bags listed`, body: 'Students can claim them now.' },
      );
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

export { DABBA_PRICE, addDebt };

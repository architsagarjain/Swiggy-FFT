import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { PEOPLE, SPLIT, rs } from '../../data/adda.js';
import { adjustNextOrder } from '../../lib/adda.js';
import DishArt from '../../components/DishArt.jsx';
import { Avatar, Page } from './shared.jsx';

const FRIEND = 'aman';

const Square = ({ to, children }) => (
  <motion.div className="potli-card" data-wt="split-done" initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
    <div className="row pair"><Avatar who="you" size={64} /><Avatar who={to} size={64} /></div>
    <div className="clue" style={{ marginTop: 14 }}>You and {PEOPLE[to].name} are square.</div>
    <div className="t-body c3" style={{ marginTop: 6 }}>{children}</div>
  </motion.div>
);

/* ---------------- Who owes whom ---------------- */
export default function Split() {
  const { state, dispatch } = useStore();
  const { debt, settledBy } = state.adda;
  if (!debt) {
    return <Page title="Split"><Square to={FRIEND}>{settledBy !== 'order' ? `${PEOPLE[FRIEND].name} sent ${rs(SPLIT.amanOwes)} by UPI. Simulated.` : 'It was adjusted in your last order together.'}</Square></Page>;
  }
  const them = PEOPLE[debt.from].name;
  return (
    <Page title="Split">
      <div className="potli-card" data-wt="split-card">
        <Avatar who={debt.from} size={72} />
        <div className="t-hero" style={{ marginTop: 14 }}>{them} owes you {rs(debt.amt)}</div>
        <div className="t-body c3" style={{ marginTop: 6 }}>You paid {rs(SPLIT.firstOrder)} for four of you last week.</div>
        <button className="btn block lg" data-wt="split-next" style={{ marginTop: 20 }} onClick={() => dispatch({ type: 'NAV', screen: 'nextOrder' })}>Adjust in next order</button>
        <button className="btn soft block lg" data-wt="split-upi" style={{ marginTop: 10 }} onClick={() => dispatch({ type: 'ADDA_SETTLE', by: 'upi' })}>Ask by UPI</button>
      </div>
      <div className="t-bodys c3 ta-c">Swiggy only keeps the tally. It never holds or lends money.</div>
    </Page>
  );
}

/* ---------------- The next group order, with the debt taken into account ---------------- */
export function NextOrder() {
  const { state, dispatch } = useStore();
  const { debt, settledBy } = state.adda;
  const { total } = SPLIT.nextOrder;
  // Once placed, keep showing the order as it was split.
  const was = debt || (settledBy === 'order' ? { from: FRIEND, to: 'you', amt: SPLIT.amanOwes } : null);
  const rows = adjustNextOrder(total, Object.keys(PEOPLE), was);
  const mine = rows.find((r) => r.id === 'you').pays;
  const why = (r) => (r.change > 0 ? `${rs(r.share)} share + ${rs(r.change)} owed to ${PEOPLE[was.to].name}` : r.change < 0 ? `${rs(r.share)} share − ${rs(-r.change)} from ${PEOPLE[was.from].name}` : `${rs(r.share)} share`);
  const done = settledBy === 'order' || settledBy === 'both';
  return (
    <Page title="Your next order" sub="With friends, from Wok & Box" nav={done} foot={done ? undefined : <button className="btn block lg" data-wt="next-pay" onClick={() => dispatch({ type: 'ADDA_SETTLE', by: 'order' })}>Place the order, you pay {rs(mine)}</button>}>
      {done && <Square to={FRIEND}>Simulated. No order was placed.</Square>}
      <div className="adda-card" data-wt="next-order">
        <div className="row gap3">
          <DishArt kind="momos" size={52} />
          <div className="grow"><div className="t-h3">Momos and noodles for four</div><div className="t-bodys c4">Delivery and taxes included</div></div>
          <span className="t-h2 tnum">{rs(total)}</span>
        </div>
        <div style={{ marginTop: 8 }}>
          {rows.map((r) => (
            <div key={r.id} className="row gap3 menu-row" data-wt={`pays-${r.id}`}>
              <Avatar who={r.id} size={40} />
              <div className="grow"><div className="t-h3">{PEOPLE[r.id].name}{r.id === 'you' ? ' (you)' : ''}</div><div className="t-bodys c3">{why(r)}</div></div>
              <span className={`adda-num ${r.change ? 'c-brand' : ''}`} style={{ fontSize: 23 }}>{rs(r.pays)}</span>
            </div>
          ))}
        </div>
        <div className="row-b" style={{ paddingTop: 12, borderTop: '1px solid var(--line-2)' }}><span className="t-h3">Four shares add up to</span><span className="t-h3 tnum">{rs(rows.reduce((n, r) => n + r.pays, 0))}</span></div>
      </div>
    </Page>
  );
}

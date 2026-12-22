import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { tonightsBag } from '../../store/adda.js';
import { FOODS, POTLI, SAVE, rs } from '../../data/adda.js';
import { brokePlan, suits } from '../../lib/adda.js';
import { Callout } from '../../components/UI.jsx';
import DishArt from '../../components/DishArt.jsx';
import Potli from '../../components/Potli.jsx';
import { Page } from './shared.jsx';

export default function Save() {
  return <Page title="Save"><PerDay /><Jarful /></Page>;
}

/* ---------------- What's left, per day ---------------- */
const TREAT = { id: 'potli', name: 'Potli', price: POTLI.price, outlet: 'A surprise' };

function PerDay() {
  const { state, dispatch } = useStore();
  const { budget, prefs, tonight } = state.adda;
  const [amt, setAmt] = useState(String(budget.amount));
  const [days, setDays] = useState(String(budget.days));
  const [show, setShow] = useState(false);
  useEffect(() => {
    dispatch({ type: 'ADDA_BUDGET', patch: { amount: Number(amt) || 0, days: Math.min(31, Number(days) || 0) } });
  }, [amt, days, dispatch]);
  const foods = FOODS.filter((f) => f.art !== 'chai' && suits(f, prefs));
  const r = brokePlan(budget.amount, budget.days, foods, tonight.bags.some((b) => suits(b, prefs)) ? TREAT : null);
  const eats = r.plan.some((p) => p.food);
  const num = (set) => (e) => set(e.target.value.replace(/\D/g, '').slice(0, 5));
  return (
    <div className="adda-card" data-wt="per-day">
      <div className="row gap3">
        <label className="grow t-bodys c3">Money left (₹)<input className="field tnum big" data-wt="money-left" inputMode="numeric" value={amt} onChange={num(setAmt)} /></label>
        <label className="t-bodys c3" style={{ width: 118 }}>Days to go<input className="field tnum big" inputMode="numeric" value={days} onChange={num(setDays)} /></label>
      </div>
      {budget.days < 1 || budget.amount < 1 ? (
        <div style={{ marginTop: 14 }}><Callout>Enter a number above 0 in both boxes.</Callout></div>
      ) : (
        <>
          <div style={{ marginTop: 18 }}><span className="adda-num" style={{ fontSize: 48 }}>₹{r.perDay}</span> <span className="t-h2">a day</span></div>
          {eats
            ? <button className="linkbtn" data-wt="meals-toggle" aria-expanded={show} onClick={() => setShow(!show)}>{show ? 'Hide the meals' : 'See meals that fit'}</button>
            : <div className="t-body c3" style={{ marginTop: 6 }}>That doesn’t cover a meal here that suits you. You can ask home for a Potli from Send.</div>}
        </>
      )}
      {show && eats && (
        <div data-wt="meals">
          {r.plan.map(({ day, food }) => (
            <div key={day} className="row gap3" style={{ padding: '9px 0', borderTop: '1px solid var(--line-2)' }}>
              <span className="t-bodys c4" style={{ width: 44, flex: 'none' }}>Day {budget.days <= 30 ? 30 - budget.days + day : day}</span>
              {food?.id === 'potli' ? <Potli size={40} /> : food ? <DishArt kind={food.art} size={42} /> : null}
              <div className="grow"><div className="t-h3">{food ? food.name : 'Mess day'}</div>{food && <div className="t-bodys c4 ell">{food.outlet}</div>}</div>
              <span className="t-h3 tnum">₹{food?.price || 0}</span>
            </div>
          ))}
          <div className="row-b" style={{ paddingTop: 12, borderTop: '1px solid var(--line-2)' }}><span className="t-h3">Total ₹{r.spent}</span><span className="t-h3 c-ok">₹{r.left} to spare</span></div>
          <div className="t-bodys c4" style={{ marginTop: 6 }}>One bought meal a day, before delivery. The mess covers the rest.</div>
        </div>
      )}
    </div>
  );
}

/* ---------------- A Potli booked ₹25 at a time ---------------- */
const SPOTS = Array.from({ length: 20 }, (_, i) => {
  const row = Math.floor(i / 5);
  const col = i % 5;
  return [54 + col * 23 + (row % 2) * 5 - (col === 4 && row % 2 ? 6 : 0), 204 - row * 23, ((i * 47) % 26) - 13];
});

function Jar({ saved }) {
  const calm = useReducedMotion();
  const coins = saved / 5;
  const start = useRef(coins);
  return (
    <svg width="176" height="198" viewBox="0 0 200 226" role="img" aria-label={`Jar with ₹${saved}`} style={{ overflow: 'visible' }}>
      <ellipse cx="100" cy="218" rx="72" ry="7" fill="rgba(31,26,23,.12)" />
      <path d="M44 46h112q0 14 12 25 9 9 9 24v98q0 24-24 24H47q-24 0-24-24V95q0-15 9-24 12-11 12-25Z" fill="#fff" stroke="#f3c9b4" strokeWidth="3" />
      <AnimatePresence>
        {SPOTS.slice(0, coins).map(([x, y, r], i) => (
          <motion.g key={i} initial={calm || i < start.current ? false : { y: -200 }} animate={{ y: 0 }} exit={{ y: -240, opacity: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 13, delay: calm || i < start.current ? 0 : (i % 5) * 0.07 }}>
            <g transform={`rotate(${r} ${x} ${y})`}>
              <ellipse cx={x} cy={y + 3} rx="15" ry="9.5" fill="#a83800" /><ellipse cx={x} cy={y} rx="15" ry="9.5" fill="#ff7a3d" /><ellipse cx={x} cy={y} rx="10.500" ry="6.200" fill="none" stroke="#ffede3" strokeWidth="1.8" />
            </g>
          </motion.g>
        ))}
      </AnimatePresence>
      <path d="M36 98v84" stroke="#ffede3" strokeWidth="7" strokeLinecap="round" />
      <rect x="38" y="24" width="124" height="26" rx="8" fill="#d94400" /><rect x="38" y="24" width="124" height="9" rx="4.500" fill="#ff5200" /><rect x="80" y="30" width="40" height="5" rx="2.500" fill="#5a1500" />
    </svg>
  );
}

function Jarful() {
  const { state, dispatch } = useStore();
  const { saved } = state.adda;
  const full = saved >= SAVE.total;
  const bag = tonightsBag(state.adda);
  const use = () => {
    dispatch({ type: 'ADDA_SAVE_USE' });
    dispatch({ type: 'NAV', screen: 'potliPass' });
  };
  return (
    <div className="adda-card gullak" data-wt="gullak">
      <Jar saved={saved} />
      <div className="adda-num" style={{ marginTop: 14, fontSize: 38 }}>{rs(saved)} <small>of {rs(SAVE.total)}</small></div>
      <div className="saves" aria-hidden="true">{Array.from({ length: SAVE.times }, (_, i) => <span key={i} className={saved >= SAVE.step * (i + 1) ? 'on' : ''}>{rs(SAVE.step)}</span>)}</div>
      <div className="t-body c3" style={{ marginTop: 10 }}>{full ? `This covers the ${rs(SAVE.coversPrice)} Potli. ${rs(SAVE.gstLeftToPay)} is left to pay for GST.` : `Add ${rs(SAVE.step)} to four orders and you’ve booked a Potli.`}</div>
      {!full
        ? <button className="btn block lg" data-wt="gullak-add" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'ADDA_SAVE_ADD' })}>Add {rs(SAVE.step)}</button>
        : <button className="btn block lg" data-wt="gullak-use" style={{ marginTop: 16 }} disabled={!bag} onClick={use}>{bag ? `Pay ${rs(SAVE.gstLeftToPay)} and book it` : 'No Potli for you tonight. Your money’s safe'}</button>}
      {saved > 0 && <button className="linkbtn" data-wt="gullak-refund" onClick={() => dispatch({ type: 'ADDA_SAVE_REFUND' })}>Cancel any time and get {rs(saved)} back</button>}
    </div>
  );
}

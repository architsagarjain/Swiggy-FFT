import React, { useEffect, useState } from 'react';
import { useStore } from '../../store/store.jsx';
import { tonightsBag } from '../../store/adda.js';
import { FOODS, POTLI, SAVE, rs } from '../../data/adda.js';
import { brokePlan, suits } from '../../lib/adda.js';
import { Callout } from '../../components/UI.jsx';
import DishArt from '../../components/DishArt.jsx';
import Jar from '../../components/Jar.jsx';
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
      <Jar rows={saved / SAVE.step} />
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

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { DINNERS, FOODS, GULLAK, POTLI, rs } from '../../data/adda.js';
import { brokePlan, dinnersFor, suits } from '../../lib/adda.js';
import { Callout } from '../../components/UI.jsx';
import Jar from '../../components/Jar.jsx';
import Potli from '../../components/Potli.jsx';
import { Dish, DinnerList, Page } from './shared.jsx';

export default function Gullak() {
  return (
    <Page title="Gullak" sub="Money kept for a tight day">
      <PerDay /><Jarful />
      <div className="t-bodys c3 ta-c">Planned to start only after Legal approves the money rules.</div>
    </Page>
  );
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
            : <div className="t-body c3" style={{ marginTop: 6 }}>That doesn’t cover a meal here that suits you. Khana Khaya? lets Ma pay for dinner.</div>}
        </>
      )}
      {show && eats && (
        <div data-wt="meals">
          {r.plan.map(({ day, food }) => (
            <div key={day} className="row gap3" style={{ padding: '9px 0', borderTop: '1px solid var(--line-2)' }}>
              <span className="t-bodys c4" style={{ width: 44, flex: 'none' }}>Day {budget.days <= 30 ? 30 - budget.days + day : day}</span>
              {food?.id === 'potli' ? <Potli size={40} /> : food ? <Dish food={food} size={42} /> : null}
              <div className="grow"><div className="t-h3">{food ? food.name : 'Mess day'}</div>{food && <div className="t-bodys c4 ell">{food.outlet}</div>}</div>
              <span className="t-h3 tnum">₹{food?.price || 0}</span>
            </div>
          ))}
          <div className="row-b" style={{ paddingTop: 12, borderTop: '1px solid var(--line-2)' }}><span className="t-h3">Total ₹{r.spent}</span><span className="t-h3 c-ok">₹{r.left} to spare</span></div>
          <div className="t-bodys c4" style={{ marginTop: 6 }}>One bought meal a day, before delivery and tax. The mess covers the rest.</div>
        </div>
      )}
    </div>
  );
}

/* ---------------- The jar: ₹25 from each order, for a tight day ---------------- */
const WHEN = ['Day 2', 'Day 6', 'Day 11', 'Day 16'];

function Jarful() {
  const { state, dispatch } = useStore();
  const { saved, dinner, dinnerFood } = state.adda;
  const full = saved >= GULLAK.total;
  const step = Math.min(GULLAK.step, GULLAK.total - saved);
  return (
    <div className="adda-card gullak" data-wt="gullak">
      <Jar rows={Math.floor(saved / GULLAK.step)} size={142} />
      <div className="adda-num" style={{ marginTop: 14, fontSize: 38 }}>{rs(saved)} <small>of {rs(GULLAK.total)}</small></div>
      <div className="saves" aria-hidden="true">{WHEN.map((x, i) => <span key={x} className={saved >= GULLAK.step * (i + 1) ? 'on' : ''}>{rs(GULLAK.step)}{!dinner && <i>{x}</i>}</span>)}</div>
      <div className="t-body c3" style={{ marginTop: 12 }}>
        {full ? 'Four orders did this. Now it can buy tonight’s dinner.' : dinner ? `It paid for ${dinnerFood.name}. It fills again from your next orders.` : `${rs(GULLAK.step)} from each order early in the month, kept for when money is tight.`}
      </div>
      {full
        ? <button className="btn block lg" data-wt="gullak-use" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'NAV', screen: 'gullakDinner' })}>Use it for tonight’s dinner</button>
        : <button className="btn block lg" data-wt="gullak-add" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'ADDA_SAVE_ADD' })}>Set aside {rs(step)} from today’s order</button>}
      {saved > 0 && <button className="linkbtn" data-wt="gullak-refund" onClick={() => dispatch({ type: 'ADDA_SAVE_REFUND' })}>Stop any time and get {rs(saved)} back</button>}
    </div>
  );
}

/* ---------------- Tonight's dinner, already paid for ---------------- */
export function GullakDinner() {
  const { state, dispatch } = useStore();
  const { saved, prefs, dinner, dinnerFood } = state.adda;
  const foods = dinnersFor(DINNERS, prefs, saved);
  const [pick, setPick] = useState(foods[0] || null);
  const [paid, setPaid] = useState(Boolean(dinner) && saved < GULLAK.total);

  if (paid && dinnerFood) {
    return (
      <Page title="Tonight’s dinner">
        <motion.div className="potli-card" data-wt="dinner-done" initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Dish food={dinnerFood} size={132} />
          <div className="clue" style={{ marginTop: 16 }}>{dinnerFood.name} is on its way</div>
          <div className="t-body c3" style={{ marginTop: 6 }}>Your Gullak paid {rs(dinnerFood.price)}. You paid ₹0.</div>
          <button className="btn soft block lg" style={{ marginTop: 18 }} onClick={() => dispatch({ type: 'TAB', tab: 'adda' })}>Done</button>
        </motion.div>
        <div className="t-bodys c3 ta-c">Simulated. No order was placed.</div>
      </Page>
    );
  }
  if (!pick) return <Page title="Tonight’s dinner"><Callout tone="amber">Nothing under {rs(GULLAK.total)} suits your food and allergies tonight. Your money stays in the Gullak.</Callout></Page>;
  return (
    <Page
      title="Tonight’s dinner"
      sub="Paid from your Gullak"
      foot={<button className="btn block lg" data-wt="dinner-pay" onClick={() => { dispatch({ type: 'ADDA_GULLAK_DINNER', food: pick }); setPaid(true); }}>Order it, ₹0 to pay</button>}
    >
      <DinnerList foods={foods} value={pick} onPick={setPick} wt="dinner-list" price={(x) => rs(x.price)} />
      <div className="adda-card bill">
        <div><span>{pick.name}</span><span>{rs(pick.price)}</span></div>
        <div><span>From your Gullak</span><span>−{rs(pick.price)}</span></div>
        <div className="total"><span>To pay</span><span>₹0</span></div>
      </div>
      <div className="t-bodys c3 ta-c">{saved > pick.price ? `${rs(saved - pick.price)} stays in your Gullak. ` : ''}Taxes and delivery are included.</div>
    </Page>
  );
}

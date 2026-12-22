import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { FOODS } from '../data/adda.js';
import { suits } from '../lib/adda.js';
import { MEALS, PLAN_OFF, WEEKDAYS, buildPlan, countClasses, nextWeek, planBill } from '../lib/calendar.js';
import { fmtClock } from '../lib/time.js';
import { DROP_POINTS } from '../data/campus.js';
import { Sheet, Veg } from '../components/UI.jsx';
import { IcCalendar, IcClose } from '../components/Icons.jsx';
import DishArt from '../components/DishArt.jsx';
import CalendarSheet from '../components/CalendarSheet.jsx';
import { Page, Toggle } from './adda/shared.jsx';

const cap = (s) => (s.length > 20 ? `${s.slice(0, 19).trim()}…` : s);

/** Next week's rows for this student. Shared with the card on the student home. */
export function usePlan() {
  const { state } = useStore();
  const { plan, adda } = state;
  const week = nextWeek();
  const foods = FOODS.filter((f) => f.art !== 'chai' && f.price >= 69 && f.price <= 180 && suits(f, adda.prefs));
  const rows = plan.timetable ? buildPlan({ ...plan, week, foods }) : [];
  return { plan, week, foods, rows, bill: planBill(rows) };
}

export default function Plan({ connect = false }) {
  const { dispatch } = useStore();
  const { plan, foods, rows, bill } = usePlan();
  const [cal, setCal] = useState(connect);
  const [classes, setClasses] = useState(false);
  const [edit, setEdit] = useState(null);
  const row = rows.find((r) => r.key === edit);
  const set = (patch) => dispatch({ type: 'PLAN_SET', patch });
  const sheets = (
    <>
      <CalendarSheet open={cal} onClose={() => setCal(false)} onManual={() => setClasses(true)} />
      <ClassesSheet open={classes} onClose={() => setClasses(false)} />
    </>
  );

  if (!plan.timetable) {
    return (
      <>
        <Page title="Plan">
          <div className="adda-card" data-wt="plan-empty">
            <DayStrip />
            <div className="t-hero" style={{ marginTop: 18 }}>Lunch that fits<br />between classes</div>
            <div className="t-body c4" style={{ marginTop: 8 }}>Connect your calendar and we’ll plan next week around it, at {PLAN_OFF}% off.</div>
            <button className="btn block lg" data-wt="plan-connect" style={{ marginTop: 18 }} onClick={() => setCal(true)}><IcCalendar size={18} /> Connect Google Calendar</button>
            <button className="textbtn" onClick={() => setClasses(true)}>Add classes by hand</button>
          </div>
        </Page>
        {sheets}
      </>
    );
  }

  const paid = plan.paid != null;
  const dinner = plan.meals.includes('dinner');
  return (
    <>
      <Page
        title="Plan"
        sub="Next week"
        foot={!paid && bill.count > 0 && (
          <button className="btn block lg" data-wt="plan-pay" onClick={() => dispatch({ type: 'PLAN_PAY', amount: bill.pay })}>
            Pay ₹{bill.pay} for {bill.count} meal{bill.count > 1 ? 's' : ''}
          </button>
        )}
      >
        {paid && (
          <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="adda-card plan-done" data-wt="plan-done">
            <div className="t-h1">Done. {bill.count} meals planned</div>
            <div className="t-body" style={{ marginTop: 4 }}>Paid ₹{plan.paid}. Skip a meal up to 12 hours before and that money comes back.</div>
          </motion.div>
        )}
        <button className="adda-card set-line" style={{ display: 'flex' }} data-wt="plan-classes" onClick={() => setClasses(true)}>
          <IcCalendar size={22} stroke="var(--brand)" />
          <span className="grow">
            <span className="t-h3" style={{ display: 'block' }}>{countClasses(plan.timetable)} class{countClasses(plan.timetable) === 1 ? '' : 'es'}</span>
            <span className="t-bodys c4">{{ google: 'From your Google Calendar', sample: 'From the sample calendar', manual: 'Added by you' }[plan.source]}</span>
          </span>
          <span className="t-h3 c-ok">View</span>
        </button>

        <div className="adda-card" data-wt="plan-week" style={{ padding: '4px 16px' }}>
          {rows.map((r) => <Meal key={r.key} r={r} both={dinner} onEdit={() => setEdit(r.key)} onAdd={() => set({ skip: { ...plan.skip, [r.key]: false }, paid: null })} />)}
        </div>
        {!paid && foods.length > 0 && (
          <div className="adda-card set-line" style={{ display: 'flex' }}>
            <div className="grow"><div className="t-h3">Plan dinner too</div><div className="t-bodys c4">Same {PLAN_OFF}% off</div></div>
            <Toggle on={dinner} label="Plan dinner too" onClick={() => set({ meals: dinner ? ['lunch'] : ['lunch', 'dinner'] })} />
          </div>
        )}
        {bill.count > 0 && !paid && <div className="t-bodys c4 ta-c">Usually ₹{bill.full}. Delivery is free. Skip any meal up to 12 hours before.</div>}
      </Page>

      <Sheet open={Boolean(row)} onClose={() => setEdit(null)} title={row ? `${row.day} ${MEALS[row.meal].label.toLowerCase()}` : ''} sub={row?.slot ? `${fmtClock(row.slot.time)} at ${DROP_POINTS[0].name}` : ''}
        foot={row && <button className="textbtn" data-wt="plan-skip" onClick={() => { set({ skip: { ...plan.skip, [row.key]: true } }); setEdit(null); }}>Skip this meal</button>}
      >
        {row && foods.map((f) => (
          <button key={f.id} className="row gap3" style={{ width: '100%', padding: '9px 0', textAlign: 'left' }} aria-pressed={row.food.id === f.id} disabled={paid && f.price !== row.food.price} onClick={() => { set({ swap: { ...plan.swap, [row.key]: f.id } }); setEdit(null); }}>
            <DishArt kind={f.art} size={50} />
            <span className="grow" style={{ opacity: paid && f.price !== row.food.price ? 0.4 : 1 }}><span className="row gap2"><Veg veg={f.veg} size={12} /><span className="t-h3">{f.name}</span></span><span className="t-bodys c4">{f.outlet}, ₹{f.price}</span></span>
            {row.food.id === f.id && <span className="pill brand">Chosen</span>}
          </button>
        ))}
        {paid && <div className="t-bodys c4" style={{ marginTop: 8 }}>Already paid, so you can swap for dishes at the same price.</div>}
      </Sheet>
      {sheets}
    </>
  );
}

function Meal({ r, both, onEdit, onAdd }) {
  const why = !r.slot
    ? 'In class right through, no gap to eat'
    : r.slot.after ? `after ${cap(r.slot.after)}` : r.slot.before ? `before ${cap(r.slot.before)}` : 'no classes then';
  return (
    <div className="plan-row">
      <div className="plan-date"><b>{r.num}</b><span>{r.day}</span></div>
      {r.on ? (
        <>
          <DishArt kind={r.food.art} size={46} />
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="t-h3 ell">{r.food.name}</div>
            <div className="t-bodys c4 clamp2">{both ? `${MEALS[r.meal].label}, ` : ''}<b className="c2">{fmtClock(r.slot.time)}</b>, {why}</div>
          </div>
          <button className="btn soft sm" data-wt={`plan-edit-${r.key}`} aria-label={`Change ${r.day} ${r.meal}`} onClick={onEdit}>Change</button>
        </>
      ) : (
        <>
          <div className="grow t-bodys c4">{!r.slot ? why : r.food ? `${MEALS[r.meal].label} skipped` : `Free at ${fmtClock(r.slot.time)}, but no dish suits you yet`}</div>
          {r.slot && r.food && <button className="btn soft sm" onClick={onAdd}>Add back</button>}
        </>
      )}
    </div>
  );
}

/** Class, class, lunch, class. */
export const DayStrip = () => (
  <div className="daystrip" aria-hidden="true">
    <i style={{ flex: 3 }} /><i style={{ flex: 3 }} /><b>Lunch</b><i style={{ flex: 3 }} /><i style={{ flex: 2 }} />
  </div>
);

const HOURS = Array.from({ length: 27 }, (_, i) => 8 * 60 + i * 30);

function ClassesSheet({ open, onClose }) {
  const { state, dispatch } = useStore();
  const tt = state.plan.timetable || Object.fromEntries(WEEKDAYS.map((d) => [d, []]));
  const [day, setDay] = useState('Mon');
  const [from, setFrom] = useState(600);
  const [to, setTo] = useState(690);
  const list = tt[day];
  const save = (next) => dispatch({ type: 'PLAN_CLASSES', source: state.plan.source || 'manual', keepPaid: true, timetable: { ...tt, [day]: next } });
  return (
    <Sheet open={open} onClose={onClose} title="Your classes" sub="We only use these to time your food" foot={<button className="btn block lg" onClick={onClose}>Done</button>}>
      <div className="chips days">{WEEKDAYS.map((d) => <button key={d} aria-pressed={d === day} className={d === day ? 'on' : ''} onClick={() => setDay(d)}>{d}</button>)}</div>
      <div style={{ margin: '10px 0' }}>
        {!list.length && <div className="t-body c4" style={{ padding: '8px 0' }}>Nothing on {day}.</div>}
        {list.map((c, i) => (
          <div key={`${c.label}${c.from}`} className="row-b" style={{ padding: '8px 0', borderBottom: '1px solid var(--line-2)' }}>
            <div><div className="t-h3">{c.label}</div><div className="t-bodys c4">{fmtClock(c.from)} to {fmtClock(c.to)}</div></div>
            <button className="iconbtn" aria-label={`Remove ${c.label}`} onClick={() => save(list.filter((_, j) => j !== i))}><IcClose size={16} /></button>
          </div>
        ))}
      </div>
      <div className="row gap2">
        <select className="field" aria-label="Starts" value={from} onChange={(e) => { const v = Number(e.target.value); setFrom(v); if (to <= v) setTo(v + 60); }}>{HOURS.slice(0, -1).map((h) => <option key={h} value={h}>{fmtClock(h)}</option>)}</select>
        <select className="field" aria-label="Ends" value={to} onChange={(e) => setTo(Number(e.target.value))}>{HOURS.filter((h) => h > from).map((h) => <option key={h} value={h}>{fmtClock(h)}</option>)}</select>
        <button className="btn soft" style={{ height: 48, flex: 'none' }} onClick={() => save([...list, { label: 'Class', from, to }].sort((a, b) => a.from - b.from))}>Add</button>
      </div>
    </Sheet>
  );
}

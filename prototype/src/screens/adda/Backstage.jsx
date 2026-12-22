import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { ALLERGENS, HIDDEN_EARNERS, NIGHT, NIGHTLY, OTHER_BAG_CODES, ROUTE, TOP_SELLER, rs } from '../../data/adda.js';
import { soldOut } from '../../store/adda.js';
import { potliStatus } from '../../lib/adda.js';
import { fmtClock } from '../../lib/time.js';
import { Page } from './shared.jsx';
import { TIMES } from './Potli.jsx';

export default function Backstage({ tab: first = 'outlet' }) {
  const [tab, setTab] = useState(first);
  return (
    <Page title="Behind the scenes">
      <div className="seg" style={{ background: '#e4e5ea' }}>
        {[['outlet', 'Outlet'], ['rider', 'Rider'], ['swiggy', 'Swiggy']].map(([id, l]) => <button key={id} data-wt={`back-${id}`} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{l}</button>)}
      </div>
      {tab === 'outlet' && <Outlet />}
      {tab === 'rider' && <Rider />}
      {tab === 'swiggy' && <Dashboard />}
    </Page>
  );
}

/* ---------------- Outlet ---------------- */
function Outlet() {
  const { state, dispatch } = useStore();
  const { tonight, ops } = state.adda;
  const bag = tonight.bags.find((b) => b.id === 'pt-bake');
  const [n, setN] = useState(3);
  const [all, setAll] = useState(bag.allergens);
  const [sent, setSent] = useState(0);
  const list = () => {
    dispatch({ type: 'ADDA_LIST_BAGS', id: bag.id, count: n, allergens: ALLERGENS.filter((a) => all.includes(a)) });
    setSent(n);
  };
  return (
    <>
      <div className="adda-card" data-wt="outlet-list">
        <div className="t-bodys c4">{bag.outlet}</div>
        <div className="t-h1" style={{ marginTop: 2 }}>Made a little extra today?</div>
        <div className="center" style={{ gap: 26, margin: '18px 0' }}>
          <button className="btn soft" aria-label="One less" style={{ width: 54, padding: 0, fontSize: 24 }} disabled={n <= 1} onClick={() => setN(n - 1)}>−</button>
          <div className="ta-c" style={{ width: 80 }}><div className="adda-num" style={{ fontSize: 46 }}>{n}</div><div className="t-bodys c4">Potli{n > 1 ? 's' : ''}</div></div>
          <button className="btn soft" aria-label="One more" style={{ width: 54, padding: 0, fontSize: 24 }} disabled={n >= 10} onClick={() => setN(n + 1)}>+</button>
        </div>
        <div className="t-h3" style={{ marginBottom: 8 }}>Contains</div>
        <div className="chips">{ALLERGENS.map((a) => <button key={a} aria-pressed={all.includes(a)} className={all.includes(a) ? 'on' : ''} onClick={() => setAll(all.includes(a) ? all.filter((x) => x !== a) : [...all, a])}>{a}</button>)}</div>
        <div className="t-bodys c4" style={{ marginTop: 12 }}>Veg. Made today at {fmtClock(TIMES.made)}.</div>
        <button className="btn block lg" data-wt="outlet-submit" style={{ marginTop: 14 }} onClick={list}>List {n} Potli{n > 1 ? 's' : ''}</button>
        <div className="t-bodys c3 ta-c" style={{ marginTop: 10 }}>{sent ? `Listed. ${bag.left} of yours are up for claims.` : `${bag.left} already up for claims`}</div>
        <button className="linkbtn ta-c" style={{ width: '100%' }} data-wt="sell-out" onClick={() => dispatch({ type: 'ADDA_SELL_OUT', back: soldOut(state.adda) })}>{soldOut(state.adda) ? 'Demo: bring tonight’s Potlis back' : 'Demo: sell out tonight'}</button>
      </div>

      <div className="adda-card" data-wt="outlet-earners">
        <div className="t-h2">Earn well, sell little</div>
        <div className="t-bodys c4" style={{ margin: '2px 0 12px' }}>{TOP_SELLER.name} sells {TOP_SELLER.sold} a week but earns you ₹{TOP_SELLER.earns} each. These earn far more. Put one in a Potli so students try it.</div>
        <table className="tbl">
          <thead><tr><th>Dish</th><th>You earn</th><th>Sold a week</th><th><span style={{ position: 'absolute', opacity: 0 }}>Add</span></th></tr></thead>
          <tbody>{HIDDEN_EARNERS.map((h) => {
            const on = ops.featured.includes(h.id);
            return <tr key={h.id}><td>{h.name}</td><td>₹{h.earns}</td><td>{h.sold}</td><td><button className={`btn sm ${on ? 'ok' : 'soft'}`} aria-pressed={on} aria-label={`${on ? 'Remove' : 'Add'} ${h.name}`} style={{ padding: '0 11px' }} onClick={() => dispatch({ type: 'ADDA_FEATURE', id: h.id })}>{on ? '✓ In' : 'Add'}</button></td></tr>;
          })}</tbody>
        </table>
      </div>
    </>
  );
}

/* ---------------- Rider ---------------- */
function Rider() {
  const { state, dispatch } = useStore();
  const { ops, potlis } = state.adda;
  const codes = [...potlis.map((p) => ({ code: p.code, who: state.name, mine: p })), ...OTHER_BAG_CODES.map((code) => ({ code }))];
  const isDone = (c) => (c.mine ? c.mine.handed : ops.scanned.includes(c.code));
  // Past its eat-by time, a Potli can't be handed over.
  const past = (c) => c.mine && !c.mine.handed && c.mine.late === 'expired';
  const next = codes.find((c) => !isDone(c) && !past(c));
  // Potlis from this session are extra stops or extra bags on tonight's route.
  const stops = ROUTE.map((r) => ({ ...r }));
  potlis.forEach((p) => {
    const at = stops.find((r) => r.name === p.bag.outlet);
    if (at) at.bags += 1; else stops.push({ name: p.bag.outlet, bags: 1 });
  });
  const total = stops.reduce((a, r) => a + r.bags, 0);
  const scan = () => dispatch(next.mine ? { type: 'ADDA_HANDED', id: next.mine.id, byRider: true } : { type: 'ADDA_RIDER_SCAN', code: next.code });
  return (
    <>
      <div className="adda-card" data-wt="rider-route">
        <div className="t-h1">One route, one gate</div>
        <div className="t-bodys c4" style={{ margin: '2px 0 16px' }}>{total} Potlis, at the gate by {fmtClock(TIMES.pickup)}</div>
        <div className="timeline">
          {[...stops.map((r) => ({ name: r.name, sub: `Collect ${r.bags}`, done: true })), { name: 'Cyberpark Gate', sub: ops.atGate ? 'You’re here' : '9 min away', done: ops.atGate }].map((s, i, a) => (
            <div key={s.name} className="tl-row">
              <div className="tl-rail"><div className={`tl-dot ${s.done ? 'done' : 'now'}`} />{i < a.length - 1 && <div className="tl-line done" />}</div>
              <div className="tl-body"><div className="t-h3">{s.name}</div><div className="t-bodys c4">{s.sub}</div></div>
            </div>
          ))}
        </div>
        {!ops.atGate && <button className="btn block lg" data-wt="rider-arrive" onClick={() => dispatch({ type: 'ADDA_AT_GATE' })}>I’m at Cyberpark Gate</button>}
      </div>
      {ops.atGate && (
        <div className="adda-card" data-wt="rider-scan">
          <div className="t-h2">Hand over</div>
          <div className="t-bodys c4" style={{ marginBottom: 6 }}>{next ? 'Scan each Potli as its student collects it.' : 'Everyone waiting has their Potli.'}</div>
          {codes.map((c) => (
            <div key={c.code} className="row-b" style={{ padding: '10px 0', borderTop: '1px solid var(--line-2)' }}>
              <span className="t-h3 tnum">{c.code}{c.who ? `, ${c.who}` : ''}</span>
              <span className={`t-bodys ${isDone(c) ? 'c-ok' : 'c4'}`} style={{ fontWeight: 700 }}>{isDone(c) ? '✓ Handed over' : past(c) ? 'Past eat-by. Don’t hand over' : 'In the bag'}</span>
            </div>
          ))}
          {next && <motion.button whileTap={{ scale: 0.97 }} className="btn block lg" data-wt="rider-scan-btn" style={{ marginTop: 8 }} onClick={scan}>Scan {next.code}</motion.button>}
        </div>
      )}
    </>
  );
}

/* ---------------- Swiggy dashboard ---------------- */
const RESULTS = Object.entries(NIGHTLY).map(([n, amt]) => [Number(n), amt]);
const NOTE = { [NIGHT.paysForItself]: 'Pays for itself', [NIGHT.nearNormalMargin]: 'Near normal margin' };
const MEASURE = [['Extra orders', 'Do students order more, or just swap an order they’d have made?'], ['Repeat buyers', 'Do they come back, and buy from that shop at full price?'], ['Safety', 'Every Potli handed over before its eat-by time.']];

function Dashboard() {
  const { state } = useStore();
  const { sold } = state.adda.ops;
  const top = Math.max(...RESULTS.map(([, a]) => Math.abs(a)));
  const signed = (a) => `${a < 0 ? '−' : '+'}₹${Math.abs(a)}`;
  return (
    <>
      <div className="adda-card" data-wt="dash-sold">
        <div className="t-bodys c3">Potlis tonight, simulated</div>
        <div className="row gap3" style={{ alignItems: 'baseline', marginTop: 2 }}>
          <span className="adda-num" style={{ fontSize: 46 }}>{sold}</span>
          <span className="t-h3">{potliStatus(sold, NIGHT)}</span>
        </div>
      </div>
      <div className="adda-card" data-wt="dash-model">
        <div className="t-h2">What one night earns</div>
        <div className="t-bodys c3" style={{ margin: '2px 0 8px' }}>Our estimate, after {rs(NIGHT.runCost)} for the run</div>
        <table className="tbl nights">
          <thead><tr><th>Potlis</th><th><span className="sr">Compared</span></th><th>Result</th></tr></thead>
          <tbody>{RESULTS.map(([n, a]) => (
            <tr key={n} className={NOTE[n] ? 'key' : ''}>
              <td>{n}</td>
              <td><span className="track"><i className={a < 0 ? 'neg' : ''} style={{ width: `${(Math.abs(a) / top) * 50}%` }} /></span>{NOTE[n] && <em>{NOTE[n]}</em>}</td>
              <td>{signed(a)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="adda-card" data-wt="dash-measure">
        <div className="t-h2">What we will measure</div>
        <div className="t-bodys c3" style={{ marginTop: 2 }}>No buyers yet. This is what a pilot would track.</div>
        {MEASURE.map(([k, v]) => <div key={k} className="menu-row" style={{ marginTop: 8 }}><div className="t-h3">{k}</div><div className="t-bodys c3">{v}</div></div>)}
      </div>
    </>
  );
}

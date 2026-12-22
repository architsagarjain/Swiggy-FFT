import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { ALLERGENS, HIDDEN_EARNERS, OTHER_BAG_CODES, PAST_NIGHTS, REPEAT, ROUTE, TOP_SELLER } from '../../data/adda.js';
import { DABBA_ECON, dabbaResult } from '../../lib/adda.js';
import { fmtClock } from '../../lib/time.js';
import { Page } from './shared.jsx';
import { dabbaTimes } from './Dabba.jsx';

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
  const { dabba, ops } = state.adda;
  const bag = dabba.bags.find((b) => b.id === 'db-tandoor');
  const [n, setN] = useState(3);
  const [all, setAll] = useState(bag.allergens);
  const [sent, setSent] = useState(0);
  const list = () => {
    dispatch({ type: 'ADDA_LIST_BAGS', id: bag.id, count: n, allergens: ALLERGENS.filter((a) => all.includes(a)) });
    setSent(n);
  };
  const { made } = dabbaTimes(state);
  return (
    <>
      <div className="adda-card" data-wt="outlet-list">
        <div className="t-bodys c4">Tandoor Junction</div>
        <div className="t-h1" style={{ marginTop: 2 }}>Extra food tonight?</div>
        <div className="center" style={{ gap: 26, margin: '18px 0' }}>
          <button className="btn soft" aria-label="One less" style={{ width: 54, padding: 0, fontSize: 24 }} disabled={n <= 1} onClick={() => setN(n - 1)}>−</button>
          <div className="ta-c" style={{ width: 80 }}><div className="adda-num" style={{ fontSize: 46 }}>{n}</div><div className="t-bodys c4">bag{n > 1 ? 's' : ''}</div></div>
          <button className="btn soft" aria-label="One more" style={{ width: 54, padding: 0, fontSize: 24 }} disabled={n >= 10} onClick={() => setN(n + 1)}>+</button>
        </div>
        <div className="t-h3" style={{ marginBottom: 8 }}>Contains</div>
        <div className="chips">{ALLERGENS.map((a) => <button key={a} aria-pressed={all.includes(a)} className={all.includes(a) ? 'on' : ''} onClick={() => setAll(all.includes(a) ? all.filter((x) => x !== a) : [...all, a])}>{a}</button>)}</div>
        <div className="t-bodys c4" style={{ marginTop: 12 }}>Non-veg. Made at {fmtClock(made)}. You get ₹{DABBA_ECON.outlet} a bag.</div>
        <button className="btn block lg" data-wt="outlet-submit" style={{ marginTop: 14 }} onClick={list}>List {n} bag{n > 1 ? 's' : ''}</button>
        <div className="t-bodys c3 ta-c" style={{ marginTop: 10 }}>{sent ? `Listed. ${bag.left} of your bags are up for claims.` : `${bag.left} already up for claims`}</div>
      </div>

      <div className="adda-card" data-wt="outlet-earners">
        <div className="t-h2">Earn well, sell little</div>
        <div className="t-bodys c4" style={{ margin: '2px 0 12px' }}>{TOP_SELLER.name} sells {TOP_SELLER.sold} a week but earns you ₹{TOP_SELLER.earns} each. These earn far more. Put one in a Dabba so students try it.</div>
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
  const { ops, dabba } = state.adda;
  const t = dabbaTimes(state);
  const codes = [...(dabba.bag ? [{ code: 'D-4417', who: state.name, mine: true }] : []), ...OTHER_BAG_CODES.map((code) => ({ code }))];
  const isDone = (c) => (c.mine ? dabba.handed : ops.scanned.includes(c.code));
  const next = codes.find((c) => !isDone(c));
  // The student's own claim is one more bag at that outlet.
  const mineAt = dabba.bag?.outlet;
  const stops = ROUTE.map((r) => (r.name === mineAt ? { ...r, bags: r.bags + 1 } : r));
  if (mineAt && !ROUTE.some((r) => r.name === mineAt)) stops.push({ name: mineAt, bags: 1 });
  const total = stops.reduce((a, r) => a + r.bags, 0);
  const scan = () => dispatch(next.mine ? { type: 'ADDA_HANDED', byRider: true } : { type: 'ADDA_RIDER_SCAN', code: next.code });
  return (
    <>
      <div className="adda-card" data-wt="rider-route">
        <div className="t-h1">One route, one gate</div>
        <div className="t-bodys c4" style={{ margin: '2px 0 16px' }}>{total} bags, at the gate by {fmtClock(t.pickup)}</div>
        <div className="timeline">
          {[...stops.map((r) => ({ name: r.name, sub: `Collect ${r.bags} bag${r.bags > 1 ? 's' : ''}`, done: true })), { name: 'Cyberpark Gate', sub: ops.atGate ? 'You’re here' : '9 min away', done: ops.atGate }].map((s, i, a) => (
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
          <div className="t-bodys c4" style={{ marginBottom: 6 }}>{next ? 'Scan each box as its student collects it.' : 'Everyone waiting has their Dabba.'}</div>
          {codes.map((c) => (
            <div key={c.code} className="row-b" style={{ padding: '10px 0', borderTop: '1px solid var(--line-2)' }}>
              <span className="t-h3 tnum">{c.code}{c.who ? `, ${c.who}` : ''}</span>
              <span className={`t-bodys ${isDone(c) ? 'c-ok' : 'c4'}`} style={{ fontWeight: 700 }}>{isDone(c) ? '✓ Handed over' : 'In the bag'}</span>
            </div>
          ))}
          {next && <motion.button whileTap={{ scale: 0.97 }} className="btn block lg" data-wt="rider-scan-btn" style={{ marginTop: 8 }} onClick={scan}>Scan {next.code}</motion.button>}
        </div>
      )}
    </>
  );
}

/* ---------------- Swiggy dashboard ---------------- */
function Dashboard() {
  const { state } = useStore();
  const sold = state.adda.ops.sold;
  const [bags, setBags] = useState(sold);
  const nights = [...PAST_NIGHTS, { day: 'Tonight', bags: sold }];
  const [sel, setSel] = useState(6);
  const r = dabbaResult(sold);
  const what = dabbaResult(bags);
  const max = 22;
  const H = 128;
  const rupee = (n) => `${n < 0 ? '−' : n ? '+' : ''}₹${Math.abs(n)}`;
  return (
    <>
      <div className="adda-card" data-wt="dash-sold">
        <div className="t-bodys c4">Bags sold tonight</div>
        <div className="row gap3" style={{ alignItems: 'baseline', marginTop: 2 }}>
          <span className="adda-num" style={{ fontSize: 46 }}>{sold}</span>
          <span className="t-h3">{sold === r.breakEven ? 'Breaks even' : sold > r.breakEven ? `Past break-even, ${rupee(r.net)}` : `${r.breakEven - sold} more to break even`}</span>
        </div>
        <div className="nights" style={{ marginTop: 20 }}>
          <div className="goal" style={{ bottom: 17 + (r.breakEven / max) * H }}><span className="t-caps c3" style={{ position: 'absolute', left: 0, bottom: 3, background: '#fff', paddingRight: 5 }}>Break-even, {r.breakEven}</span></div>
          {nights.map((n, i) => (
            <button key={n.day} className={i === sel ? 'on' : ''} aria-label={`${n.day}: ${n.bags} bags`} onClick={() => setSel(i)} onMouseEnter={() => setSel(i)}>
              {i === sel && <span className="tnum">{n.bags}</span>}
              <span className="b" style={{ height: (n.bags / max) * H }} />
              <span style={{ fontSize: 10.5 }}>{n.day}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="adda-card" data-wt="dash-breakeven">
        <div className="t-h2">What if we sold {bags}?</div>
        <div className={`adda-num ${what.net < 0 ? 'c-red' : 'c-ok'}`} style={{ marginTop: 10 }}>{rupee(what.net)}</div>
        <input className="range" type="range" min="0" max="40" value={bags} aria-label="Bags sold" onChange={(e) => setBags(Number(e.target.value))} />
        <div className="t-bodys c4">Each ₹{DABBA_ECON.price} bag leaves ₹{r.perBag} after ₹{DABBA_ECON.outlet} to the outlet and ₹{DABBA_ECON.packPay} for packing and payment. The evening route costs ₹{DABBA_ECON.route}, so {r.breakEven} bags cover it.</div>
      </div>

      <div className="adda-card">
        <div className="t-bodys c4">Repeat buyers</div>
        <div className="adda-num" style={{ marginTop: 4 }}>{Math.round((REPEAT.again / REPEAT.buyers) * 100)}%</div>
        <div className="t-bodys c3" style={{ marginTop: 6 }}>{REPEAT.again} of {REPEAT.buyers} buyers came back within two weeks</div>
      </div>
      <div className="t-bodys c4 ta-c">All figures here are sample numbers.</div>
    </>
  );
}

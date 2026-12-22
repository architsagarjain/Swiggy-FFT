import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { ALLERGENS, HIDDEN_EARNERS, NIGHT, NIGHTLY, OTHER_BAG_CODES, PILOT, POTLI, ROUTE, TOP_SELLER, rs } from '../../data/adda.js';
import { soldOut, tonightsPick } from '../../store/adda.js';
import { potliStatus } from '../../lib/adda.js';
import { fmtClock } from '../../lib/time.js';
import { Page } from './shared.jsx';
import { DIET_LABEL, TIMES } from './Potli.jsx';

const When = ({ at }) => <div className="when">{fmtClock(at)}</div>;

export default function Backstage({ tab: first = 'outlet' }) {
  const [tab, setTab] = useState(first);
  return (
    <Page title="Behind the scenes">
      <div className="seg" style={{ background: '#e4e5ea' }}>
        {[['outlet', 'Shop'], ['ai', 'AI pick'], ['rider', 'Rider'], ['swiggy', 'Swiggy']].map(([id, l]) => <button key={id} data-wt={`back-${id}`} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{l}</button>)}
      </div>
      {tab === 'outlet' && <Outlet />}
      {tab === 'ai' && <AiPicks />}
      {tab === 'rider' && <Rider />}
      {tab === 'swiggy' && <Dashboard />}
    </Page>
  );
}

/* ---------------- 8:00, the shop ---------------- */
function Outlet() {
  const { state, dispatch } = useStore();
  const { tonight, ops } = state.adda;
  const bag = tonight.bags.find((b) => b.id === 'pt-roll');
  const [n, setN] = useState(4);
  const [all, setAll] = useState(bag.allergens);
  const [sent, setSent] = useState(0);
  const list = () => {
    dispatch({ type: 'ADDA_LIST_BAGS', id: bag.id, count: n, allergens: ALLERGENS.filter((a) => all.includes(a)) });
    setSent(n);
  };
  return (
    <>
      <div className="adda-card" data-wt="outlet-list">
        <When at={TIMES.list} />
        <div className="t-h1">How many Potlis tonight?</div>
        <div className="t-body c3" style={{ marginTop: 3 }}>{bag.outlet}, a little extra made this evening or a small batch.</div>
        <div className="center" style={{ gap: 26, margin: '18px 0' }}>
          <button className="btn soft" aria-label="One less" style={{ width: 54, padding: 0, fontSize: 24 }} disabled={n <= 1} onClick={() => setN(n - 1)}>−</button>
          <div className="ta-c" style={{ width: 80 }}><div className="adda-num" style={{ fontSize: 46 }}>{n}</div><div className="t-bodys c4">Potli{n > 1 ? 's' : ''}</div></div>
          <button className="btn soft" aria-label="One more" style={{ width: 54, padding: 0, fontSize: 24 }} disabled={n >= 10} onClick={() => setN(n + 1)}>+</button>
        </div>
        <div className="t-h3" style={{ marginBottom: 8 }}>Contains</div>
        <div className="chips">{ALLERGENS.map((a) => <button key={a} aria-pressed={all.includes(a)} className={all.includes(a) ? 'on' : ''} onClick={() => setAll(all.includes(a) ? all.filter((x) => x !== a) : [...all, a])}>{a}</button>)}</div>
        <div className="t-bodys c4" style={{ marginTop: 12 }}>Veg, made tonight at {fmtClock(TIMES.made)}. Goes on every tag.</div>
        <div className="earn"><b>{rs(POTLI.split.shop * n)}</b> for you, {rs(POTLI.split.shop)} each, and {n > 1 ? `${n} new customers` : 'a new customer'}</div>
        <button className="btn block lg" data-wt="outlet-submit" style={{ marginTop: 14 }} onClick={list}>List {n} Potli{n > 1 ? 's' : ''}</button>
        <div className="t-bodys c3 ta-c" style={{ marginTop: 10 }}>{sent ? `Listed. ${bag.left} of yours are up for tonight.` : `${bag.left} already up for tonight`}</div>
        <button className="linkbtn ta-c" style={{ width: '100%' }} data-wt="sell-out" onClick={() => dispatch({ type: 'ADDA_SELL_OUT', back: soldOut(state.adda) })}>{soldOut(state.adda) ? 'Bring tonight’s Potlis back' : 'Sell out tonight'}</button>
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

/* ---------------- 8:15, the pick: the same rule that chooses the student's own ---------------- */
function AiPicks() {
  const { state } = useStore();
  const { prefs, potlis } = state.adda;
  const { bag, rows } = tonightsPick(state.adda);
  const no = prefs.allergies.join(', ').toLowerCase();
  const fate = (r) => (!r.allowed ? [r.bag.diet === 'nonveg' && prefs.diet !== 'nonveg' ? 'Not veg' : r.bag.allergens.some((a) => prefs.allergies.includes(a)) ? 'Allergy' : `Not ${DIET_LABEL[prefs.diet]}`, 'no'] : !r.left ? ['None left', 'no'] : r.bag === bag ? ['Picked', 'yes'] : r.tried ? ['Tried before', ''] : ['Next in line', '']);
  const order = [...rows].sort((a, b) => (b.bag === bag) - (a.bag === bag) || b.allowed - a.allowed || a.tried - b.tried);
  return (
    <>
      <div className="adda-card" data-wt="ai-pick">
        <When at={TIMES.match} />
        <div className="t-h1">AI picks each Potli</div>
        <div className="t-body c3" style={{ marginTop: 3 }}>{potlis.length ? `${state.name}’s next one` : `Choosing for ${state.name}`}: {DIET_LABEL[prefs.diet].toLowerCase()}, {no ? `no ${no}` : 'no allergies'}</div>
        <ol className="ai-steps">
          <li><b>Diet and allergies first</b><span>Fixed rules. Nothing can override them.</span></li>
          <li><b>Then shops {state.name} hasn’t tried</b><span>So each Potli is a different shop.</span></li>
          <li><b>Then {state.name}’s ratings</b><span>More of the food they give 4★ and 5★.</span></li>
        </ol>
      </div>
      <div className="adda-card" data-wt="ai-rows">
        <div className="t-h2" style={{ marginBottom: 4 }}>Tonight’s shops</div>
        {order.map((r) => { const [word, tone] = fate(r); return (
          <div key={r.bag.id} className="row gap3 menu-row">
            <div className="grow"><div className="t-h3">{r.bag.outlet}</div><div className="t-bodys c4">{DIET_LABEL[r.bag.diet]}, {r.bag.kind}</div></div>
            <span className={`fate ${tone}`}>{word}</span>
          </div>
        ); })}
        <div className="t-bodys c4" style={{ marginTop: 10 }}>Simulated. A simple rule makes these picks in the prototype.</div>
      </div>
    </>
  );
}

/* ---------------- 8:30, the rider ---------------- */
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
        <When at={TIMES.collect} />
        <div className="t-h1">One planned trip</div>
        <div className="t-bodys c4" style={{ margin: '2px 0 16px' }}>{total} Potlis from every shop, to one gate</div>
        <div className="timeline">
          {[...stops.map((r) => ({ name: r.name, sub: `Collect ${r.bags}`, done: true })), { name: 'Hostel gate', sub: ops.atGate ? 'You’re here' : `By ${fmtClock(TIMES.pickup)}`, done: ops.atGate }].map((s, i, a) => (
            <div key={s.name} className="tl-row">
              <div className="tl-rail"><div className={`tl-dot ${s.done ? 'done' : 'now'}`} />{i < a.length - 1 && <div className="tl-line done" />}</div>
              <div className="tl-body"><div className="t-h3">{s.name}</div><div className="t-bodys c4">{s.sub}</div></div>
            </div>
          ))}
        </div>
        {!ops.atGate && <button className="btn block lg" data-wt="rider-arrive" onClick={() => dispatch({ type: 'ADDA_AT_GATE' })}>I’m at the hostel gate</button>}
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

/* ---------------- The next day, at Swiggy ---------------- */
const RESULTS = Object.entries(NIGHTLY).map(([n, amt]) => [Number(n), amt]);
const NOTE = { [NIGHT.paysForItself]: 'Pays for itself', [NIGHT.goodNight]: `${NIGHT.margin}% margin` };
const { split } = POTLI;
const EACH = [
  ['Shop', split.shop, 'and a new customer', '#ff5200'],
  ['Payment, refunds, tag', split.fees, '', '#ffb48f'],
  ['Delivery', split.delivery, 'one planned trip', '#8a5a44'],
  ['Swiggy', split.swiggy, 'and a full-price order later', '#1f1a17'],
];
const RULES = [
  ['Potlis a night', `${PILOT.potlisPerNight} by ${PILOT.goBy}`, `Under ${PILOT.stopUnder} after ${PILOT.stopAfter}`],
  ['Extra orders', `${PILOT.extraOrders}%`, `Under ${PILOT.stopExtraUnder}%`],
  ['Buyers who return', `${PILOT.buyersReturn}%`, '–'],
  ['Food safety', 'No failures', 'Any failure'],
];
const ROADMAP = [
  ['Weeks 1-4', '20 a night at Masters’ Union. Potli and Split only'],
  ['Weeks 5-8', 'Grow to 40 a night. Then decide: go or stop'],
  ['10 campuses', '8-10 nearby shops each'],
  ['100 campuses', 'Add Gullak and Khana Khaya?'],
  ['1,000 campuses', 'Then PGs and coaching hubs'],
];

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
          <span className="t-h2">{potliStatus(sold, NIGHT)}</span>
        </div>
      </div>
      <div className="adda-card" data-wt="dash-model">
        <div className="t-h2">What one night earns Swiggy</div>
        <div className="t-bodys c3" style={{ margin: '2px 0 8px' }}>Our estimate, after {rs(NIGHT.runCost)} for the trip</div>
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
        <div className="t-bodys c3" style={{ marginTop: 8 }}>Swiggy’s food average is {NIGHT.foodAverage}%.</div>
      </div>
      <div className="adda-card" data-wt="dash-each">
        <div className="t-h2">Where each {rs(POTLI.price)} goes</div>
        <div className="t-bodys c3" style={{ marginTop: 2 }}>At {NIGHT.goodNight} a night, our estimate</div>
        <div className="each-bar" aria-hidden="true">{EACH.map(([k, v, , c]) => <i key={k} style={{ flex: v, background: c }} />)}</div>
        {EACH.map(([k, v, more, c]) => (
          <div key={k} className="row gap3 each-row"><i style={{ background: c }} /><span className="grow"><b>{k}</b>{more && <span>{more}</span>}</span><b>{rs(v)}</b></div>
        ))}
      </div>
      <div className="adda-card" data-wt="dash-pilot">
        <div className="t-h2">Go or stop, decided before we start</div>
        <div className="t-bodys c3" style={{ margin: '2px 0 10px' }}>{PILOT.nights} nights, {rs(PILOT.potlis).slice(1)} Potlis. These are targets. There are no buyers yet.</div>
        <table className="tbl rules">
          <thead><tr><th>We measure</th><th>Go</th><th>Stop</th></tr></thead>
          <tbody>{RULES.map(([k, go, stop]) => <tr key={k}><td>{k}</td><td><b>{go}</b></td><td>{stop}</td></tr>)}</tbody>
        </table>
        <div className="t-h2" style={{ margin: '22px 0 12px' }}>One campus to 1,000</div>
        <div className="timeline">{ROADMAP.map(([k, v], i) => (
          <div key={k} className="tl-row">
            <div className="tl-rail"><div className={`tl-dot ${i ? '' : 'now'}`} />{i < ROADMAP.length - 1 && <div className="tl-line" />}</div>
            <div className="tl-body"><div className="t-h3">{k}</div><div className="t-bodys c4">{v}</div></div>
          </div>
        ))}</div>
      </div>
    </>
  );
}

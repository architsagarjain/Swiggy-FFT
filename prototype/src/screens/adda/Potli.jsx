import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { potliById, tonightsBag } from '../../store/adda.js';
import { FOODS, POTLI_PRICE, bagWorth } from '../../data/adda.js';
import { suits } from '../../lib/adda.js';
import { fmtClock } from '../../lib/time.js';
import { hostelById, DROP_POINTS } from '../../data/campus.js';
import { Veg, Callout } from '../../components/UI.jsx';
import { IcClose } from '../../components/Icons.jsx';
import DishArt from '../../components/DishArt.jsx';
import Potli from '../../components/Potli.jsx';
import QR from '../../components/QR.jsx';
import { Page, Stars, Toggle } from './shared.jsx';

export const DIET_LABEL = { veg: 'Veg', nonveg: 'Non-veg', jain: 'Jain' };
const DIET_WORDS = { veg: 'veg', nonveg: 'non-veg', jain: 'Jain' };
const GATE = DROP_POINTS[0].name;

export function countdown(s) {
  const p = (n) => String(n).padStart(2, '0');
  return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(Math.floor(s) % 60)}`;
}

/** All times hang off the claim deadline, so they stay consistent if the demo clock jumps. */
export function potliTimes(state) {
  const closes = state.simMins + state.adda.tonight.secondsLeft / 60;
  const made = closes - 95;
  return { closes, made, pickup: closes + 30, eatBy: made + 240 };
}
/** The maker's name: the sample outlet, or a real one the team picked for the recording. */
export const makerOf = (state, bag) => state.adda.outlet?.name || bag.outlet;

/* ---------------- Buy: what you can know before it's opened ---------------- */
export function Buy() {
  const { state, dispatch } = useStore();
  const { tonight, prefs } = state.adda;
  const bag = tonightsBag(state.adda);
  const t = potliTimes(state);
  if (!bag) return <Page title="Buy a Potli"><NoPotli /></Page>;
  const claim = () => {
    dispatch({ type: 'ADDA_BUY' });
    dispatch({ type: 'REPLACE', screen: 'potliPass' });
  };
  return (
    <Page
      title="Buy a Potli"
      sub={`${bag.left} left, ${countdown(tonight.secondsLeft)} to claim`}
      nav={false}
      foot={<button className="btn block lg" data-wt="potli-claim" onClick={claim}>Get it for ₹{POTLI_PRICE}</button>}
    >
      <div className="potli-card" data-wt="potli-card">
        <Potli size={158} />
        <div className="k">Your clue</div>
        <div className="clue">{bag.clue}</div>
      </div>
      <div className="facts" data-wt="potli-safety">
        <div><div className="k">Type</div><div className="v row gap2"><Veg veg={bag.diet !== 'nonveg'} /> {DIET_LABEL[bag.diet]}</div></div>
        <div><div className="k">Contains</div><div className="v">{bag.allergens.length ? bag.allergens.join(', ') : 'None of the 5 we check'}</div></div>
        <div><div className="k">Made today at</div><div className="v">{fmtClock(t.made)}</div></div>
        <div><div className="k">Eat by</div><div className="v">{fmtClock(t.eatBy)}</div></div>
        <div><div className="k">Pick up</div><div className="v">{GATE}, {fmtClock(t.pickup)}</div></div>
        <div><div className="k">Worth</div><div className="v">₹200 or more</div></div>
      </div>
      {prefs.allergies.length > 0 && <div className="t-bodys c3">We left out every Potli that lists {prefs.allergies.join(', ').toLowerCase()}.</div>}
      <WeeklyPotli />
    </Page>
  );
}

function WeeklyPotli() {
  const { state, dispatch } = useStore();
  const { auto, skipped } = state.adda.tonight;
  return (
    <div className="adda-card" data-wt="auto-card">
      <div className="set-line">
        <div className="grow">
          <div className="t-h3">Get one every week</div>
          <div className="t-bodys c4" style={{ marginTop: 2 }}>₹{POTLI_PRICE}, charged only when one suits you.</div>
        </div>
        <Toggle on={auto} wt="auto-toggle" label="Get one Potli a week" onClick={() => dispatch({ type: 'ADDA_AUTO' })} />
      </div>
      {auto && (
        <div className="row-b" style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line-2)' }}>
          <span className="t-bodys c3">{skipped ? 'Skipped. Back the week after.' : 'Next one: Wednesday'}</span>
          <button className="btn soft sm" onClick={() => dispatch({ type: 'ADDA_SKIP' })}>{skipped ? 'Undo skip' : 'Skip next week'}</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Waiting for it, then collecting it ---------------- */
export function PotliPass({ id }) {
  const { state, dispatch } = useStore();
  const p = potliById(state.adda, id);
  const t = potliTimes(state);
  if (!p) return <Page title="Your Potli"><NoPotli /></Page>;
  const { phase, bag } = p;
  const at = { claimed: 1, gate: 2, opened: 3 }[phase];
  const go = (screen) => dispatch({ type: 'NAV', screen, params: { id: p.id } });

  let foot;
  if (phase === 'claimed') foot = <button className="btn dark block lg" data-wt="potli-skip-time" onClick={() => dispatch({ type: 'ADDA_AT_GATE' })}>Demo: skip to pickup time</button>;
  else if (phase === 'gate' && !p.handed) foot = <button className="btn block lg" data-wt="potli-scan" onClick={() => go('potliScan')}>Scan to collect</button>;
  else foot = <button className="btn block lg" data-wt="potli-open" onClick={() => go('potliReveal')}>{phase === 'opened' ? 'Open it again' : 'Open your Potli'}</button>;

  return (
    <Page title="Your Potli" nav={false} foot={foot}>
      <div className="potli-card" data-wt="potli-pass">
        <Potli size={212} tag={p.tag} wiggle={phase === 'gate'} />
        <div className="clue" style={{ marginTop: 14 }}>{phase === 'claimed' ? `${GATE}, ${fmtClock(t.pickup)}` : phase === 'gate' ? `It’s at ${GATE}` : 'Collected'}</div>
        <div className="t-body c3" style={{ marginTop: 4 }}>{phase === 'opened' ? `Made by ${makerOf(state, bag)}` : `${DROP_POINTS[0].walkMins[state.hostelId]} min walk from ${hostelById(state.hostelId).name}`}</div>
      </div>
      <div className="adda-card"><div className="steps">{['Packed', 'At the gate', 'Collected'].map((x, i) => <div key={x} className={i < at ? 'done' : ''}>{x}</div>)}</div></div>
      <div className="facts">
        <div><div className="k">Contains</div><div className="v">{bag.allergens.join(', ') || 'None of the 5 we check'}</div></div>
        <div><div className="k">Eat by</div><div className="v">{fmtClock(t.eatBy)}</div></div>
      </div>
    </Page>
  );
}

export function PotliScan({ id }) {
  const { state, dispatch } = useStore();
  const p = potliById(state.adda, id);
  const [hit, setHit] = useState(false);
  useEffect(() => {
    if (!hit) return undefined;
    const t = setTimeout(() => {
      dispatch({ type: 'ADDA_HANDED', id: p.id });
      dispatch({ type: 'REPLACE', screen: 'potliReveal', params: { id: p.id } });
    }, 700);
    return () => clearTimeout(t);
  }, [hit, dispatch, p]);
  return (
    <div className="scan">
      <CloseX dark onClick={() => dispatch({ type: 'BACK' })} />
      <div className="center col" style={{ position: 'absolute', inset: 0, gap: 26, padding: 24 }}>
        <div className="t-h1 ta-c">{hit ? 'That’s yours' : 'Point at the QR on your Potli'}</div>
        <div className="viewfinder">
          <motion.div animate={hit ? { scale: 1.06 } : { x: [0, 5, -4, 0], y: [0, -4, 3, 0], rotate: [-3, -1, -4, -3] }} transition={hit ? { duration: 0.2 } : { duration: 4, repeat: Infinity }}>
            <QR text={`MAHINA-${p?.code}`} size={140} label="QR code on the Potli" />
          </motion.div>
          {hit
            ? <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="center" style={{ position: 'absolute', width: 72, height: 72, borderRadius: '50%', background: 'var(--brand)', fontSize: 34, zIndex: 2 }}>✓</motion.div>
            : <motion.div className="scanline" initial={{ top: 30 }} animate={{ top: [30, 214, 30] }} transition={{ duration: 2.4, repeat: Infinity }} />}
        </div>
        <button className="btn lg" data-wt="potli-scan-btn" style={{ width: 250 }} disabled={hit || !p} onClick={() => setHit(true)}>Scan</button>
      </div>
    </div>
  );
}

const CloseX = ({ onClick, dark }) => (
  <button aria-label="Close" onClick={onClick} className="center" style={{ position: 'absolute', zIndex: 5, top: 'calc(var(--status-h) + 8px)', left: 14, width: 44, height: 44, borderRadius: '50%', background: dark ? 'rgba(255,255,255,.14)' : '#fff', color: dark ? '#fff' : 'var(--ink-1)' }}>
    <IcClose size={20} />
  </button>
);

/* ---------------- The opening ----------------
   0 tied (waits for a tap), 1 the bow pulls loose, 2 the cloth falls open,
   3 the food rises and holds in silence for two seconds, 4 who made it. */
const HOLD = [0, 620, 650, 2500];
const SPOT = { 2: [-58, 58], 3: [-88, 0, 88] };

export function PotliReveal({ id }) {
  const { state, dispatch } = useStore();
  const calm = useReducedMotion();
  const p = potliById(state.adda, id);
  const [stage, setStage] = useState(calm ? 4 : 0);
  useEffect(() => {
    if (stage === 0 || stage >= 4) return undefined;
    const t = setTimeout(() => setStage(stage + 1), HOLD[stage]);
    return () => clearTimeout(t);
  }, [stage]);
  useEffect(() => {
    if (stage === 4 && p) dispatch({ type: 'ADDA_OPENED', id: p.id });
  }, [stage, dispatch, p?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <Page title="Your Potli"><NoPotli /></Page>;
  const { bag, rating, tag } = p;
  const maker = makerOf(state, bag);
  const worth = bagWorth(bag);
  const real = state.adda.outlet;
  const done = () => dispatch({ type: 'TAB', tab: 'adda' });
  const again = () => dispatch({ type: 'NAV', screen: 'outlet', params: real ? { id: real.id, name: real.name } : { id: bag.outletId, name: bag.outlet, sample: true } });
  const told = stage >= 4;
  const cloth = (layer) => <div className="reveal-cloth"><Potli size={290} layer={layer} stage={Math.min(stage, 2)} tag={tag} wiggle={stage === 0 && !calm} /></div>;
  return (
    <div className="reveal">
      <CloseX onClick={done} />
      <motion.div className="reveal-top" data-wt="reveal-outlet" initial={false} animate={{ opacity: told ? 1 : 0, y: told ? 0 : 14 }} transition={{ duration: 0.45 }} aria-hidden={!told}>
        <div className="t-body c3">Made today by</div>
        <h1>{maker}</h1>
      </motion.div>

      <button className="reveal-scene" data-wt="reveal-tap" aria-label={stage ? undefined : 'Open your Potli'} disabled={stage > 0} onClick={() => setStage(1)}>
        {cloth('back')}
        {stage >= 3 && bag.dishes.map((x, i) => (
          <motion.div
            key={x.name} className="reveal-dish"
            initial={calm ? false : { x: SPOT[bag.dishes.length][i] * 0.25, y: 120, scale: 0.25, opacity: 0, rotate: -30 }}
            animate={{ x: SPOT[bag.dishes.length][i], y: i === 1 && bag.dishes.length === 3 ? -44 : 0, scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 13, delay: i * 0.13 }}
          >
            <DishArt kind={x.art} size={176} title={x.name} bare />
          </motion.div>
        ))}
        {cloth('front')}
        <motion.div className="reveal-names" initial={false} animate={{ opacity: told ? 1 : 0 }} aria-hidden={!told}>{bag.dishes.map((x) => x.name).join(', ')}</motion.div>
        <span className="reveal-hint" style={{ opacity: stage ? 0 : 1 }}>Tap to untie</span>
      </button>

      <motion.div className="reveal-card" initial={false} animate={{ y: told ? 0 : 60, opacity: told ? 1 : 0 }} style={{ pointerEvents: told ? 'auto' : 'none', visibility: told ? 'visible' : 'hidden' }} transition={{ type: 'spring', stiffness: 170, damping: 22, delay: told && !calm ? 0.3 : 0 }}>
        <div className="row-b">
          <div><div className="t-caps c4">Menu price</div><div className="adda-num">₹{worth}</div></div>
          <div><div className="t-caps c4">Potli</div><div className="adda-num">₹{POTLI_PRICE}</div></div>
          <div><div className="t-caps c4">Saved</div><div className="adda-num c-ok">₹{worth - POTLI_PRICE}</div></div>
        </div>
        <div className="center col" data-wt="reveal-rate" style={{ marginTop: 14 }}>
          <div className="t-h3">{rating ? (rating >= 4 ? `${maker} will love that` : 'Thanks. We’ll tell the outlet.') : 'How was it?'}</div>
          <Stars value={rating} wt="rate" onRate={(n) => dispatch({ type: 'ADDA_RATE', id: p.id, rating: n })} />
        </div>
        <div className="row gap2" style={{ marginTop: 8 }}>
          <button className="btn soft grow" data-wt="reveal-done" onClick={done}>Done</button>
          <button className="btn grow" data-wt="reveal-again" onClick={again}>Order again</button>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- Nothing suits you tonight ---------------- */
export function NoPotli() {
  const { state, dispatch } = useStore();
  const { prefs, tonight } = state.adda;
  const meals = FOODS.filter((f) => f.price >= 59 && f.price <= 99 && suits(f, prefs)).slice(0, 3);
  const add = (f) => {
    dispatch({ type: 'ADD_ITEM', vertical: 'food', sourceId: f.rid, sourceName: f.outlet, item: { id: f.id, name: f.name, price: f.price, veg: f.veg } });
    dispatch({ type: 'NAV', screen: 'cart' });
  };
  return (
    <div className="adda-card" data-wt="no-potli">
      <div className="t-h1">No Potli tonight</div>
      <div className="t-body c3" style={{ marginTop: 5 }}>
        {tonight.secondsLeft <= 0 ? 'Claims have closed.' : `Nothing left that’s ${DIET_WORDS[prefs.diet]}${prefs.allergies.length ? ` without ${prefs.allergies.join(', ').toLowerCase()}` : ''}.`} Your money stays with you.
      </div>
      {meals.length > 0 ? (
        <>
          <div className="t-h3" style={{ margin: '16px 0 4px' }}>From the 99 Store instead</div>
          {meals.map((f) => (
            <div key={f.id} className="row gap3" style={{ padding: '9px 0' }}>
              <DishArt kind={f.art} size={52} />
              <div className="grow"><div className="t-h3">{f.name}</div><div className="t-bodys c4">{f.outlet}, ₹{f.price}</div></div>
              <button className="addbtn sm" aria-label={`Add ${f.name}`} onClick={() => add(f)}>ADD</button>
            </div>
          ))}
        </>
      ) : (
        <div style={{ marginTop: 12 }}><Callout tone="amber">Nothing in the 99 Store is safe for your allergies either, so we won’t suggest one.</Callout></div>
      )}
    </div>
  );
}

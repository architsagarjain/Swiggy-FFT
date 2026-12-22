import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { potliById, soldOut, tonightsPick } from '../../store/adda.js';
import { DINNERS, NIGHT, POTLI, bagWorth, rs } from '../../data/adda.js';
import { dinnersFor, tagLines } from '../../lib/adda.js';
import { fmtClock } from '../../lib/time.js';
import { hostelById, DROP_POINTS } from '../../data/campus.js';
import { Veg, Callout } from '../../components/UI.jsx';
import { IcCheck, IcClose } from '../../components/Icons.jsx';
import Potli from '../../components/Potli.jsx';
import QR from '../../components/QR.jsx';
import { Dish, Page, Stars, Toggle } from './shared.jsx';

export const DIET_LABEL = { veg: 'Veg', nonveg: 'Non-veg', jain: 'Jain' };
const DIET_WORDS = { veg: 'veg', nonveg: 'non-veg', jain: 'Jain' };
const GATE = 'your hostel gate';

export function countdown(s) {
  return `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`;
}

const mins = (hhmm) => hhmm.split(':').reduce((h, m) => h * 60 + Number(m), 0);
/** Tonight's fixed times, from config.json. */
export const TIMES = { list: mins(NIGHT.listBy), match: mins(NIGHT.match), collect: mins(NIGHT.collect), made: mins(NIGHT.made), eatBy: mins(NIGHT.eatBy), pickup: mins(NIGHT.gate), missedAfter: mins(NIGHT.missedAfter) };

/** GST and all, so the price never changes at the last step. */
export const Bill = ({ wt }) => (
  <div className="adda-card bill" data-wt={wt}>
    <div><span>Potli</span><span>{rs(POTLI.price)}</span></div>
    <div><span>5% GST</span><span>{rs(POTLI.gst)}</span></div>
    <div><span>Delivery to your hostel gate</span><span>Free</span></div>
    <div className="total"><span>To pay</span><span>{rs(POTLI.checkout)}</span></div>
  </div>
);

/** The maker's name: the sample outlet, or a real one the team picked for the recording. */
export const makerOf = (state, bag) => state.adda.outlet?.name || bag.outlet;

/** The same safety facts before paying and while waiting. */
function Safety({ bag, gate, wt }) {
  return (
    <div className="facts" data-wt={wt}>
      <div><div className="k">Type</div><div className="v row gap2"><Veg veg={bag.diet !== 'nonveg'} /> {DIET_LABEL[bag.diet]}</div></div>
      <div><div className="k">Contains</div><div className="v">{bag.allergens.join(', ') || 'None of the 5 we check'}</div></div>
      <div><div className="k">Made tonight at</div><div className="v">{fmtClock(TIMES.made)}</div></div>
      <div><div className="k">Eat by</div><div className="v">{fmtClock(TIMES.eatBy)}</div></div>
      {gate && <div><div className="k">At your hostel gate</div><div className="v">{fmtClock(TIMES.pickup)}</div></div>}
      {gate && <div><div className="k">The shop</div><div className="v">{bag.rating}★, {bag.km} km away</div></div>}
    </div>
  );
}

/* ---------------- How tonight's one was picked ---------------- */
function Pick({ pick }) {
  const { state } = useStore();
  const { prefs } = state.adda;
  const [shop, setShop] = useState(false);
  const { bag, untried, liked } = pick;
  const no = prefs.allergies.join(', ').toLowerCase();
  const rows = [
    [`${DIET_LABEL[prefs.diet]}${no ? `, with no ${no}` : ''}`, 'A fixed rule. Never a guess.'],
    [untried ? 'A shop you haven’t tried' : 'You’ve tried every shop that suits you', untried ? 'A different one each time' : 'So this is one you’d go back to'],
    liked ? [`You gave ${liked.dish} ${liked.stars}★`, 'It learns from your ratings'] : ['Your ratings steer the next one', 'Rate this after you eat'],
  ];
  return (
    <div className="adda-card" data-wt="potli-pick">
      <div className="t-h2">AI picked this one for you</div>
      <ul className="why">{rows.map(([x, y]) => <li key={x}><IcCheck size={17} stroke="#fff" sw={3} /><span><b>{x}</b>{y}</span></li>)}</ul>
      <div className="row-b" style={{ marginTop: 6 }}>
        <span className="t-bodys c4">Simulated by a simple rule</span>
        <button className="linkbtn" data-wt="show-shop" aria-expanded={shop} onClick={() => setShop(!shop)}>{shop ? makerOf(state, bag) : 'Tell me the shop'}</button>
      </div>
    </div>
  );
}

/* ---------------- The offer: what you can know before it's opened ---------------- */
export function PotliOffer() {
  const { state, dispatch } = useStore();
  const { tonight } = state.adda;
  const paid = useRef(null); // once paid for, this page keeps showing it while it slides away
  const pick = paid.current || tonightsPick(state.adda);
  const { bag } = pick;
  if (!bag) return <Page title="Potli"><NoPotli /></Page>;
  const claim = () => {
    paid.current = pick;
    dispatch({ type: 'ADDA_POTLI_BUY' });
    dispatch({ type: 'REPLACE', screen: 'potliPass' });
  };
  return (
    <Page
      title="Potli"
      sub={`${bag.left} left. Order in the next ${countdown(tonight.secondsLeft)}`}
      nav={false}
      foot={<button className="btn block lg" data-wt="potli-claim" onClick={claim}>Pay {rs(POTLI.checkout)}</button>}
    >
      <div className="potli-card" data-wt="potli-card">
        <Potli size={158} />
        <div className="clue" style={{ marginTop: 16, fontSize: 25 }}>A surprise meal for {rs(POTLI.price)}</div>
        <div className="t-body c3" style={{ marginTop: 6 }}>Worth {rs(POTLI.menuValueMin)} or more. Made fresh tonight by a shop near campus.</div>
        <div className="hint">“{bag.clue}”</div>
      </div>
      <Pick pick={pick} />
      <Safety bag={bag} gate wt="potli-safety" />
      <Bill wt="potli-bill" />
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
          <div className="t-bodys c4" style={{ marginTop: 2 }}>{rs(POTLI.checkout)}, charged only when one suits you.</div>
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
  if (!p) return <Page title="Your Potli"><NoPotli /></Page>;
  const { phase, bag } = p;
  const at = { claimed: 1, gate: 2, opened: 3 }[phase];
  const go = (screen) => dispatch({ type: 'NAV', screen, params: { id: p.id } });
  const waiting = phase === 'gate' && !p.handed;
  const expired = waiting && (p.late === 'expired' || state.simMins > TIMES.eatBy);
  const missed = waiting && (p.late || state.simMins > TIMES.missedAfter);

  let foot;
  if (missed) foot = <button className="btn block lg" data-wt="potli-help" onClick={() => dispatch({ type: 'TOAST', toast: { kind: 'ok', title: 'Help is on the way', body: 'Support will message you here. Simulated.' } })}>Get help</button>;
  else if (phase === 'claimed') foot = <button className="btn dark block lg" data-wt="potli-skip-time" onClick={() => dispatch({ type: 'ADDA_AT_GATE' })}>Skip to pickup time</button>;
  else if (phase === 'gate' && !p.handed) foot = <button className="btn block lg" data-wt="potli-scan" onClick={() => go('potliScan')}>Scan to collect</button>;
  else foot = <button className="btn block lg" data-wt="potli-open" onClick={() => go('potliReveal')}>{phase === 'opened' ? 'Open it again' : 'Open your Potli'}</button>;

  return (
    <Page title="Your Potli" nav={false} foot={foot}>
      <div className="potli-card" data-wt="potli-pass">
        <Potli size={212} tag={p.tag} wiggle={waiting && !missed} />
        <div className="clue" style={{ marginTop: 14 }}>{phase === 'claimed' ? `Coming to ${GATE}` : missed ? 'Missed pickup' : phase === 'gate' ? `It’s at ${GATE}` : 'Collected'}</div>
        <div className="t-body c3" style={{ marginTop: 4 }}>{expired ? `It’s past ${fmtClock(TIMES.eatBy)}, so it can’t be handed over.` : missed ? `Pickup closed at ${fmtClock(TIMES.missedAfter)}. It can’t be handed over after ${fmtClock(TIMES.eatBy)}.` : phase === 'opened' ? `Made by ${makerOf(state, bag)}` : phase === 'claimed' ? `Be there at ${fmtClock(TIMES.pickup)}. We’ll remind you.` : `${DROP_POINTS[0].walkMins[state.hostelId]} min walk from ${hostelById(state.hostelId).name}`}</div>
      </div>
      <div className="adda-card"><div className="steps">{['Being made', 'At the gate', 'Collected'].map((x, i) => <div key={x} className={i < at ? 'done' : ''}>{x}</div>)}</div></div>
      <Safety bag={bag} />
      {phase === 'claimed' && <button className="linkbtn ta-c" data-wt="potli-cancel" onClick={() => { dispatch({ type: 'BACK' }); dispatch({ type: 'ADDA_CANCEL', id: p.id }); }}>Cancel and get {rs(POTLI.checkout)} back</button>}
      {waiting && !expired && <button className="linkbtn ta-c" data-wt="potli-late" onClick={() => dispatch({ type: 'ADDA_LATE', id: p.id, late: missed ? 'expired' : 'missed' })}>{missed ? 'Go past the eat-by time' : 'What if I’m late?'}</button>}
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
            <QR text={`POTLI-${p?.code}`} size={140} label="QR code on the Potli" />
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
   3 the food rises and holds in silence for two seconds, 4 the tag and who made it. */
const HOLD = [0, 620, 420, 2500];

export function PotliReveal({ id }) {
  const { state, dispatch } = useStore();
  const calm = useReducedMotion();
  const p = potliById(state.adda, id);
  const [stage, setStage] = useState(calm || p?.phase === 'opened' ? 4 : 0); // coming back to an open one doesn't tie it up again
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
  const real = state.adda.outlet;
  const done = () => dispatch({ type: 'TAB', tab: 'adda' });
  const again = () => dispatch({ type: 'NAV', screen: 'outlet', params: real ? { id: real.id, name: real.name } : { id: bag.outletId, name: bag.outlet, sample: true } });
  const told = stage >= 4;
  return (
    <div className="reveal">
      <CloseX onClick={done} />
      <div className="reveal-top" data-wt="reveal-outlet" aria-hidden={!told}>
        <motion.h1 className="reveal-tag" data-wt="reveal-tag" initial={false} animate={told ? { opacity: 1, scale: 1, rotate: -2 } : { opacity: 0, scale: 0.6, rotate: -12 }} transition={{ type: 'spring', stiffness: 190, damping: 15 }}>
          <i />{tagLines(tag).map((l) => <span key={l}>{l}</span>)}
        </motion.h1>
        <motion.div className="t-h2" initial={false} animate={{ opacity: told ? 1 : 0 }} transition={{ delay: told && !calm ? 0.25 : 0 }}>by {maker}</motion.div>
      </div>

      <button className="reveal-scene" data-wt="reveal-tap" aria-label={stage ? undefined : 'Open your Potli'} disabled={stage > 0} onClick={() => setStage(1)}>
        <div className="reveal-cloth"><Potli size={310} stage={Math.min(stage, 3)} tag={tag} dishes={bag.dishes} wiggle={stage === 0 && !calm} /></div>
        <motion.div className="reveal-names" initial={false} animate={{ opacity: told ? 1 : 0 }} aria-hidden={!told}>{bag.dishes.map((x) => x.name).join(', ')}</motion.div>
        <span className="reveal-hint" style={{ opacity: stage ? 0 : 1 }}>Tap to untie</span>
      </button>

      <motion.div className="reveal-card" initial={false} animate={{ y: told ? 0 : 60, opacity: told ? 1 : 0 }} style={{ pointerEvents: told ? 'auto' : 'none', visibility: told ? 'visible' : 'hidden' }} transition={{ type: 'spring', stiffness: 170, damping: 22, delay: told && !calm ? 0.3 : 0 }}>
        <div className="t-body c3 ta-c">{rs(bagWorth(bag))} on their menu. You paid {rs(POTLI.price)} + GST.</div>
        <div className="center col" data-wt="reveal-rate" style={{ marginTop: 8 }}>
          <div className="t-h3">{rating ? 'Your next surprise learns from this' : 'How was it?'}</div>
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
  const { prefs } = state.adda;
  const gone = soldOut(state.adda);
  const meals = dinnersFor(DINNERS, prefs, 99);
  const add = (f) => {
    dispatch({ type: 'ADD_ITEM', vertical: 'food', sourceId: f.rid, sourceName: f.outlet, item: { id: f.id, name: f.name, price: f.price, veg: f.veg } });
    dispatch({ type: 'NAV', screen: 'cart' });
  };
  return (
    <div className="adda-card" data-wt="no-potli">
      <div className="t-h1">{gone ? 'All gone tonight.' : 'No Potli for you tonight'}</div>
      <div className="t-body c3" style={{ marginTop: 5 }}>
        {gone ? 'You haven’t been charged.' : `None of tonight’s is ${DIET_WORDS[prefs.diet]}${prefs.allergies.length ? ` without ${prefs.allergies.join(', ').toLowerCase()}` : ''}, so we won’t offer you one.`}
      </div>
      {meals.length > 0 ? (
        <>
          <div className="t-h3" style={{ margin: '16px 0 4px' }}>Get a 99 Store meal instead</div>
          {meals.map((f) => (
            <div key={f.id} className="row gap3" style={{ padding: '9px 0' }}>
              <Dish food={f} size={52} />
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

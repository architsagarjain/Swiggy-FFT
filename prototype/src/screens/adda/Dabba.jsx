import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { tonightsBag } from '../../store/adda.js';
import { DABBA_PRICE, FOODS, bagWorth } from '../../data/adda.js';
import { suits } from '../../lib/adda.js';
import { fmtClock } from '../../lib/time.js';
import { hostelById, DROP_POINTS } from '../../data/campus.js';
import { Veg, Callout } from '../../components/UI.jsx';
import { IcClose, IcChevron } from '../../components/Icons.jsx';
import DishArt from '../../components/DishArt.jsx';
import Tiffin from '../../components/Tiffin.jsx';
import QR from '../../components/QR.jsx';
import { Page, Stars, Toggle } from './shared.jsx';

export const DIET_LABEL = { veg: 'Veg', nonveg: 'Non-veg', jain: 'Jain' };
export const DIET_WORDS = { veg: 'veg', nonveg: 'non-veg', jain: 'Jain' };

export function countdown(s) {
  const p = (n) => String(n).padStart(2, '0');
  return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(Math.floor(s) % 60)}`;
}

/** All times hang off the claim deadline, so they stay consistent if the demo clock jumps. */
export function dabbaTimes(state) {
  const closes = state.simMins + state.adda.dabba.secondsLeft / 60;
  const made = closes - 95;
  return { closes, made, pickup: closes + 30, eatBy: made + 240 };
}

/* ---------------- Tonight's card on Adda home ---------------- */
export function DabbaHero() {
  const { state, dispatch } = useStore();
  const { dabba } = state.adda;
  const bag = tonightsBag(state.adda);
  const go = (screen) => dispatch({ type: 'NAV', screen });
  if (!bag) return <NoBagCard />;

  const mine = dabba.phase !== 'open';
  const { pickup } = dabbaTimes(state);
  const label = { open: 'See what’s safe to know', claimed: 'View pickup pass', gate: 'It’s at the gate. Collect it', opened: 'See your Dabba again' }[dabba.phase];
  return (
    <button data-wt="dabba-hero" className="dabba-hero" onClick={() => go(mine ? 'dabbaPass' : 'dabba')}>
      <div className="top">
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 190 }}>
          <h2>Surprise<br />Dabba</h2>
          <div className="row gap2" style={{ marginTop: 14, alignItems: 'flex-end' }}>
            <span className="price">₹{DABBA_PRICE}</span>
            <span style={{ font: '700 13px/1.25 var(--font)', paddingBottom: 4 }}>worth<br />₹200+</span>
          </div>
          <div className="row gap2" style={{ margin: '14px 0 18px', font: '700 13px/1 var(--font)' }}>
            <Veg veg={bag.diet !== 'nonveg'} /> {DIET_LABEL[bag.diet]}, picked for you
          </div>
        </div>
        <div className="art"><Tiffin size={142} wiggle={dabba.phase === 'gate'} /></div>
      </div>
      <div className="foot">
        {mine ? (
          <div><b>{label}</b><span className="l">{dabba.phase === 'claimed' ? `Cyberpark Gate at ${fmtClock(pickup)}` : bag.outlet && dabba.phase === 'opened' ? bag.outlet : 'Scan the QR on the box'}</span></div>
        ) : (
          <>
            <div><b>{bag.left} left</b><span className="l">for your diet</span></div>
            <div><b>{countdown(dabba.secondsLeft)}</b><span className="l">to claim</span></div>
          </>
        )}
        <span className="center" style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--brand)' }}><IcChevron size={18} stroke="#fff" /></span>
      </div>
    </button>
  );
}

/* ---------------- Details + claim ---------------- */
export function DabbaDetail() {
  const { state, dispatch } = useStore();
  const { dabba, prefs } = state.adda;
  const bag = tonightsBag(state.adda);
  const t = dabbaTimes(state);

  if (!bag) return <Page title="Surprise Dabba"><NoBagCard /></Page>;

  const claim = () => {
    dispatch({ type: 'ADDA_CLAIM' });
    dispatch({ type: 'REPLACE', screen: 'dabbaPass' });
  };
  return (
    <Page
      title="Surprise Dabba"
      nav={false}
      foot={<button className="btn block lg" data-wt="dabba-claim" onClick={claim}>Claim for ₹{DABBA_PRICE}</button>}
    >
      <div className="dabba-hero">
        <div className="center" style={{ padding: '18px 0 14px' }}><Tiffin size={128} /></div>
        <div className="foot">
          <div><b>{bag.left} left</b><span className="l">worth ₹200+ each</span></div>
          <div style={{ textAlign: 'right' }}><b>{countdown(dabba.secondsLeft)}</b><span className="l">to claim</span></div>
        </div>
      </div>

      <div data-wt="dabba-safety">
        <div className="t-h2" style={{ margin: '4px 2px 10px' }}>What we can tell you</div>
        <div className="facts">
          <div><div className="k">Type</div><div className="v row gap2"><Veg veg={bag.diet !== 'nonveg'} /> {DIET_LABEL[bag.diet]}</div></div>
          <div><div className="k">Contains</div><div className="v">{bag.allergens.length ? bag.allergens.join(', ') : 'None of the 5 we check'}</div></div>
          <div><div className="k">Made at</div><div className="v">{fmtClock(t.made)}</div></div>
          <div><div className="k">Eat by</div><div className="v">{fmtClock(t.eatBy)}</div></div>
          <div><div className="k">Pick up</div><div className="v">Cyberpark Gate, {fmtClock(t.pickup)}</div></div>
          <div><div className="k">Outlet rating</div><div className="v">{bag.rating}★, name hidden</div></div>
        </div>
        <div className="t-bodys c4" style={{ margin: '10px 2px 0' }}>
          {prefs.allergies.length
            ? `You’ll never get ${prefs.allergies.join(', ').toLowerCase()}. We skipped bags that list ${prefs.allergies.length > 1 ? 'them' : 'it'}.`
            : 'No allergies saved. You can add them in Preferences.'}
        </div>
      </div>
      <AutoClaim />
    </Page>
  );
}

/* ---------------- Set it once ---------------- */
export function AutoClaim() {
  const { state, dispatch } = useStore();
  const { auto, skipped } = state.adda.dabba;
  return (
    <div className="adda-card" data-wt="auto-card">
      <div className="set-line">
        <div className="grow">
          <div className="t-h3">Claim one for me every week</div>
          <div className="t-bodys c4" style={{ marginTop: 2 }}>₹{DABBA_PRICE}, charged only when a bag matches.</div>
        </div>
        <Toggle on={auto} wt="auto-toggle" label="Claim one bag a week" onClick={() => dispatch({ type: 'ADDA_AUTO' })} />
      </div>
      {auto && (
        <div className="row-b" style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line-2)' }}>
          <span className="t-bodys c3">{skipped ? 'Skipped. Back on the week after.' : 'Next bag: Wednesday'}</span>
          <button className="btn soft sm" onClick={() => dispatch({ type: 'ADDA_SKIP' })}>{skipped ? 'Undo skip' : 'Skip next week'}</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Pickup pass ---------------- */
export function DabbaPass() {
  const { state, dispatch } = useStore();
  const { dabba } = state.adda;
  const t = dabbaTimes(state);
  const hostel = hostelById(state.hostelId);
  const phase = dabba.phase;
  if (!dabba.bag) return <Page title="Your Dabba"><NoBagCard /></Page>;
  const at = { claimed: 1, gate: 2, opened: 3 }[phase];

  let foot;
  if (phase === 'claimed') foot = <button className="btn dark block lg" data-wt="dabba-skip-time" onClick={() => dispatch({ type: 'ADDA_AT_GATE' })}>Demo: skip to pickup time</button>;
  else if (phase === 'gate' && !dabba.handed) foot = <button className="btn block lg" data-wt="dabba-scan" onClick={() => dispatch({ type: 'NAV', screen: 'dabbaScan' })}>Scan QR on the box</button>;
  else foot = <button className="btn block lg" data-wt="dabba-open" onClick={() => dispatch({ type: 'NAV', screen: 'dabbaReveal' })}>{phase === 'opened' ? 'Open it again' : 'Open your Dabba'}</button>;

  return (
    <Page title="Your Dabba" sub="Paid ₹99" nav={false} foot={foot}>
      <div className="adda-card">
        <div className="steps">
          {['Claimed', 'At the gate', 'Collected'].map((x, i) => <div key={x} className={i < at ? 'done' : ''}>{x}</div>)}
        </div>
        <div className="center" style={{ padding: '22px 0 8px' }}><Tiffin size={132} wiggle={phase === 'gate'} /></div>
        <div className="ta-c">
          <div className="t-h1">{phase === 'claimed' ? `Cyberpark Gate, ${fmtClock(t.pickup)}` : phase === 'gate' ? 'Your Dabba is at Cyberpark Gate' : 'Collected'}</div>
          <div className="t-bodys c4" style={{ marginTop: 4 }}>
            {phase === 'opened' ? `From ${dabba.bag.outlet}` : `${DROP_POINTS[0].walkMins[state.hostelId]} min walk from ${hostel.name}. No peeking till then.`}
          </div>
        </div>
      </div>
      <div className="facts">
        <div><div className="k">Contains</div><div className="v">{dabba.bag.allergens.join(', ') || 'None of the 5 we check'}</div></div>
        <div><div className="k">Eat by</div><div className="v">{fmtClock(t.eatBy)}</div></div>
      </div>
      <AutoClaim />
    </Page>
  );
}

/* ---------------- Scan at the gate ---------------- */
export function DabbaScan() {
  const { dispatch } = useStore();
  const [hit, setHit] = useState(false);
  useEffect(() => {
    if (!hit) return undefined;
    const t = setTimeout(() => {
      dispatch({ type: 'ADDA_HANDED' });
      dispatch({ type: 'REPLACE', screen: 'dabbaReveal' });
    }, 750);
    return () => clearTimeout(t);
  }, [hit, dispatch]);
  return (
    <div className="night" style={{ background: '#15171c' }}>
      <CloseX onClick={() => dispatch({ type: 'BACK' })} />
      <div className="center col" style={{ position: 'absolute', inset: 0, gap: 26, padding: 24 }}>
        <div className="t-h1 ta-c">{hit ? 'That’s yours' : 'Point at the QR on your box'}</div>
        <div className="viewfinder">
          <motion.div animate={hit ? { scale: 1.06 } : { x: [0, 5, -4, 0], y: [0, -4, 3, 0], rotate: [-3, -1, -4, -3] }} transition={hit ? { duration: 0.2 } : { duration: 4, repeat: Infinity }}>
            <QR text="ADDA-DABBA-D-4417" size={140} label="QR code on the Dabba box" />
          </motion.div>
          {hit
            ? <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="center" style={{ position: 'absolute', width: 72, height: 72, borderRadius: '50%', background: 'var(--ok)', fontSize: 34, zIndex: 2 }}>✓</motion.div>
            : <motion.div className="scanline" initial={{ top: 30 }} animate={{ top: [30, 214, 30] }} transition={{ duration: 2.4, repeat: Infinity }} />}
        </div>
        <button className="btn lg" data-wt="dabba-scan-btn" style={{ width: 250 }} disabled={hit} onClick={() => setHit(true)}>Scan</button>
        <div className="t-bodys" style={{ color: 'rgba(255,255,255,.66)' }}>Simulated camera for the demo</div>
      </div>
    </div>
  );
}

const CloseX = ({ onClick }) => (
  <button aria-label="Close" onClick={onClick} className="center" style={{ position: 'absolute', zIndex: 5, top: 'calc(var(--status-h) + 8px)', left: 14, width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,.14)', color: '#fff' }}>
    <IcClose size={20} />
  </button>
);

/* ---------------- The reveal ---------------- */
const CONFETTI = Array.from({ length: 34 }, (_, i) => ({
  x: Math.cos(i * 2.4) * (90 + (i * 37) % 130),
  y: Math.sin(i * 2.4) * (80 + (i * 53) % 120) - 40,
  r: (i * 97) % 540,
  c: ['#fc8019', '#ffb52e', '#e65000', '#ffffff', '#e23744'][i % 5],
}));

export function DabbaReveal() {
  const { state, dispatch } = useStore();
  const calm = useReducedMotion();
  const { bag, rating } = state.adda.dabba;
  const [stage, setStage] = useState(calm ? 4 : 0);

  // 0 shut (waits for a tap), 1 clasps, 2 lid, 3 tiers, 4 food and outlet
  useEffect(() => {
    if (stage === 0 || stage >= 4) return undefined;
    const t = setTimeout(() => setStage(stage + 1), [0, 420, 620, 640][stage]);
    return () => clearTimeout(t);
  }, [stage]);
  useEffect(() => {
    if (stage === 4) dispatch({ type: 'ADDA_OPENED' });
  }, [stage, dispatch]);

  if (!bag) return <Page title="Your Dabba"><NoBagCard /></Page>;
  const worth = bagWorth(bag);
  const done = () => dispatch({ type: 'TAB', tab: 'adda' });

  return (
    <div className="night">
      {stage >= 2 && <motion.div className="rays" initial={{ opacity: 0 }} animate={{ opacity: 1, rotate: calm ? 0 : 360 }} transition={{ opacity: { duration: 0.6 }, rotate: { duration: 60, repeat: Infinity, ease: 'linear' } }} />}
      {stage >= 4 && !calm && CONFETTI.map((c, i) => (
        <motion.span key={i} className="confetti" style={{ background: c.c }} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: c.x, y: [0, c.y, c.y + 260], rotate: c.r, opacity: [1, 1, 0] }} transition={{ duration: 2.1, ease: 'easeOut' }} />
      ))}
      <CloseX onClick={done} />

      <AnimatePresence>
        {stage < 4 && (
          <motion.button
            key="box"
            data-wt="reveal-tap"
            aria-label="Open your Dabba"
            onClick={() => stage === 0 && setStage(1)}
            className="center col"
            style={{ position: 'absolute', inset: 0, color: '#fff', gap: 40 }}
            exit={{ opacity: 0, scale: 0.7, y: -120 }}
            transition={{ duration: 0.3 }}
          >
            <Tiffin size={210} stage={stage} wiggle={stage === 0} />
            <span className="t-h1" style={{ visibility: stage ? 'hidden' : 'visible' }}>Tap to open</span>
          </motion.button>
        )}
      </AnimatePresence>

      {stage >= 4 && (
        <div className="body" style={{ position: 'absolute', inset: 0, padding: 'calc(var(--status-h) + 62px) 18px 28px', display: 'flex', flexDirection: 'column' }}>
          <motion.div initial={calm ? false : { y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="ta-c" data-wt="reveal-outlet">
            <div className="t-body" style={{ color: 'rgba(255,255,255,.78)' }}>Tonight’s Dabba is from</div>
            <div style={{ font: '800 31px/1.12 var(--font)', letterSpacing: '-.03em', marginTop: 4 }}>{bag.outlet}</div>
          </motion.div>

          <div className="center" style={{ gap: 6, margin: 'auto 0', padding: '26px 0' }}>
            {bag.dishes.map((x, i) => (
              <motion.div
                key={x.name}
                className="center col ta-c"
                style={{ gap: 9, width: `${100 / bag.dishes.length}%`, maxWidth: 164 }}
                initial={calm ? false : { y: 60, scale: 0.2, opacity: 0, rotate: -40 }}
                animate={{ y: i === 1 && bag.dishes.length === 3 ? -14 : 0, scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 170, damping: 13, delay: 0.12 + i * 0.16 }}
              >
                <DishArt kind={x.art} size={bag.dishes.length > 2 ? 114 : 150} title={x.name} />
                <span className="t-h3" style={{ minHeight: 38 }}>{x.name}</span>
              </motion.div>
            ))}
          </div>

          <motion.div initial={calm ? false : { y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.75 }} style={{ background: '#fff', color: 'var(--ink-1)', borderRadius: 22, padding: 18 }}>
            <div className="row-b">
              <div><div className="t-caps c4">Menu price</div><div className="adda-num">₹{worth}</div></div>
              <div><div className="t-caps c4">You paid</div><div className="adda-num">₹{DABBA_PRICE}</div></div>
              <div><div className="t-caps c4">Saved</div><div className="adda-num c-ok">₹{worth - DABBA_PRICE}</div></div>
            </div>
            <div className="divider" style={{ margin: '15px 0 10px' }} />
            <div className="center col" data-wt="reveal-rate">
              <div className="t-h3">{rating ? (rating >= 4 ? `${bag.outlet} will love that` : 'Thanks. We’ll tell the outlet.') : 'How was it?'}</div>
              <Stars value={rating} wt="rate" onRate={(n) => dispatch({ type: 'ADDA_RATE', rating: n })} />
            </div>
            <div className="row gap2" style={{ marginTop: 8 }}>
              <button className="btn soft grow" onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: bag.outletId } })}>Order from here</button>
              <button className="btn grow" data-wt="reveal-done" onClick={done}>Done</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

/* ---------------- No bag tonight ---------------- */
export function NoBagCard() {
  const { state, dispatch } = useStore();
  const { prefs, dabba } = state.adda;
  const meals = FOODS.filter((f) => f.price >= 59 && f.price <= 99 && suits(f, prefs)).slice(0, 3);
  const add = (f) => {
    dispatch({ type: 'ADD_ITEM', vertical: 'food', sourceId: f.rid, sourceName: f.outlet, item: { id: f.id, name: f.name, price: f.price, veg: f.veg } });
    dispatch({ type: 'NAV', screen: 'cart' });
  };
  return (
    <div className="adda-card" data-wt="no-bag">
      <div className="t-h1">No bag tonight</div>
      <div className="t-body c3" style={{ marginTop: 5 }}>
        {dabba.secondsLeft <= 0 ? 'Claims have closed.' : `Nothing left that’s ${DIET_WORDS[prefs.diet]}${prefs.allergies.length ? ` without ${prefs.allergies.join(', ').toLowerCase()}` : ''}.`} You weren’t charged. Your ₹{DABBA_PRICE} stays with you.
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
      {dabba.showNone && <button className="btn soft sm" style={{ marginTop: 12 }} onClick={() => dispatch({ type: 'ADDA_SHOW_NONE', on: false })}>Demo: bring the bag back</button>}
    </div>
  );
}

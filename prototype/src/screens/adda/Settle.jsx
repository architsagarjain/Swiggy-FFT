import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { bagFor } from '../../store/adda.js';
import { PEOPLE, POTLI_PRICE } from '../../data/adda.js';
import { DROP_POINTS } from '../../data/campus.js';
import { fmtClock } from '../../lib/time.js';
import { IcUsers, IcChevron } from '../../components/Icons.jsx';
import Potli from '../../components/Potli.jsx';
import { Avatar, Page } from './shared.jsx';
import { potliTimes } from './Potli.jsx';

/** A Potli leaving for someone else. */
export function OnItsWay({ to, tag, title, wt }) {
  const { state } = useStore();
  return (
    <motion.div className="potli-card" data-wt={wt} initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
      <motion.div initial={{ x: -150, rotate: -14 }} animate={{ x: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 12 }}><Potli size={206} tag={tag} /></motion.div>
      <div className="clue" style={{ marginTop: 14 }}>{title}</div>
      <div className="t-body c3" style={{ marginTop: 4 }}>{PEOPLE[to].name} picks it up at {DROP_POINTS[0].name}, {fmtClock(potliTimes(state).pickup)}.</div>
    </motion.div>
  );
}

export default function Settle() {
  const { state, dispatch } = useStore();
  const { adda, name } = state;
  const { ledger } = adda.gang;
  const [done, setDone] = useState(null);
  const mine = ledger.find((d) => d.from === 'you');
  const owed = ledger.filter((d) => d.to === 'you');
  const tag = `From ${name}. We’re even.`;
  const them = mine && PEOPLE[mine.to].name;
  const send = () => {
    setDone(mine.to);
    dispatch({ type: 'ADDA_SEND', to: mine.to, tag, settle: true });
  };
  return (
    <Page title="Settle">
      {done && <OnItsWay to={done} tag={tag} title={`You and ${PEOPLE[done].name} are even`} wt="settle-done" />}
      {!done && mine && (
        <div className="potli-card" data-wt="settle-card">
          <div className="t-body c3">{mine.why || 'From your last order together'}</div>
          <div className="clue" style={{ marginBottom: 16 }}>You owe {them} ₹{mine.amt}</div>
          <Potli size={206} tag={mine.amt <= POTLI_PRICE + 1 ? tag : `From ${name}. Thank you.`} />
          {bagFor(adda, mine.to)
            ? <button className="btn block lg" data-wt="settle-send" style={{ marginTop: 18 }} onClick={send}>Send {them} a Potli, ₹{POTLI_PRICE}</button>
            : <div className="t-body c3" style={{ marginTop: 16 }}>No Potli suits {them} tonight.</div>}
          <div className="t-bodys c3" style={{ marginTop: 10 }}>{mine.amt <= POTLI_PRICE + 1 ? `Matched to ${them}’s food and allergies.` : `Takes ₹${POTLI_PRICE} off what you owe.`}</div>
          <button className="linkbtn" onClick={() => dispatch({ type: 'ADDA_SETTLE', from: 'you', to: mine.to })}>Pay ₹{mine.amt} by UPI instead</button>
        </div>
      )}
      {!done && !mine && <div className="adda-card"><div className="t-h1">You don’t owe anyone</div></div>}
      {owed.map((d) => (
        <div key={d.from} className="adda-card row gap3">
          <Avatar who={d.from} />
          <div className="grow"><div className="t-h3">{PEOPLE[d.from].name} owes you</div><div className="t-body c3 tnum">₹{d.amt}</div></div>
          <button className="btn soft sm" onClick={() => dispatch({ type: 'ADDA_SETTLE', from: d.from, to: 'you' })}>Mark as paid</button>
        </div>
      ))}
      <button className="adda-card set-line" style={{ display: 'flex' }} data-wt="settle-gang" onClick={() => dispatch({ type: 'NAV', screen: 'gang' })}>
        <IcUsers size={22} stroke="var(--brand)" />
        <span className="grow"><span className="t-h3" style={{ display: 'block' }}>Ordering together?</span><span className="t-bodys c4">Share one cart and take turns paying</span></span>
        <IcChevron size={17} stroke="var(--ink-5)" />
      </button>
    </Page>
  );
}

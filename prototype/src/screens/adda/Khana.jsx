import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { DINNERS, rs } from '../../data/adda.js';
import { dinnersFor } from '../../lib/adda.js';
import QR, { shareUrl } from '../../components/QR.jsx';
import { Dish, DinnerList, Page, shareLink } from './shared.jsx';

const clean = (s, n) => s.replace(/[<>]/g, '').slice(0, n);

const Msg = ({ me, children, wt, wide }) => (
  <motion.div className={`msg${me ? ' me' : ''}${wide ? ' wide' : ''}`} data-wt={wt} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>{children}</motion.div>
);
const DinnerCard = ({ food, line }) => <div className="msg-dinner"><Dish food={food} size={64} /><span className="grow"><b>{food.name}</b>{line}</span></div>;

/** Ma's question, her dinner, and a true answer. */
export default function Khana() {
  const { state, dispatch } = useStore();
  const { home, homeFood, homeNote, prefs } = state.adda;
  const [share, setShare] = useState(false);
  // The link carries a first name and food rules, so Ma only sees dinners that are safe.
  const url = shareUrl(`khana&from=${encodeURIComponent(state.name)}&diet=${prefs.diet}${prefs.allergies.length ? `&no=${prefs.allergies.join(',')}` : ''}`);
  const asked = home !== 'none';
  const got = ['offered', 'accepted', 'declined', 'ate'].includes(home);
  const yes = home === 'accepted' || home === 'ate';
  return (
    <Page title="Khana Khaya?" sub="You and Ma, in Kolkata">
      <div className="chat" data-wt="khana-chat">
        <Msg wt="khana-ask"><b>Khana khaya?</b></Msg>
        {asked && <Msg me>Not yet, Ma</Msg>}
        {asked && !got && home !== 'later' && <Msg me wide><b>Pay for my dinner</b><span>Pick one and pay. You won’t see my orders or spending.</span></Msg>}
        {got && <Msg wide wt="from-home">{homeNote}<DinnerCard food={homeFood} line={home === 'ate' ? 'Delivered to your hostel gate' : yes ? 'On its way to your hostel gate' : 'Paid for by Ma'} /></Msg>}
        {yes && <Msg me>Thank you, Ma</Msg>}
        {home === 'ate' && <div className="chat-end" data-wt="khana-done"><Msg me><b>Haan Ma, kha liya</b></Msg><Msg>Now I can sleep.</Msg></div>}
        {home === 'declined' && <Msg me>Already eating with friends, Ma. Next time!</Msg>}
      </div>

      {home === 'none' && (
        <>
          <button className="btn block lg" data-wt="khana-notyet" onClick={() => dispatch({ type: 'ADDA_ASK_HOME' })}>Not yet, Ma</button>
          <div className="t-bodys c3 ta-c">This sends Ma a link to pay for your dinner. You just eat.</div>
        </>
      )}
      {home === 'asked' && (
        <>
          <button className="btn block lg" data-wt="ask-home-view" onClick={() => dispatch({ type: 'NAV', screen: 'parent', params: { name: state.name } })}>See Ma’s phone</button>
          {share ? (
            <div className="adda-card row gap4">
              <QR text={url} size={96} label="QR code for the page Ma sees" />
              <div className="grow"><div className="t-h3">Open it on another phone</div><button className="btn soft sm" style={{ marginTop: 10 }} onClick={() => shareLink(url, `${state.name} hasn’t eaten yet.`, dispatch)}>Copy the link</button></div>
            </div>
          ) : <button className="linkbtn ta-c" data-wt="khana-share" onClick={() => setShare(true)}>Show the link and QR code</button>}
        </>
      )}
      {home === 'offered' && (
        <>
          <button className="btn block lg" data-wt="home-accept" onClick={() => dispatch({ type: 'ADDA_HOME_ACCEPT' })}>Yes please, Ma</button>
          <button className="linkbtn ta-c" data-wt="home-decline" onClick={() => dispatch({ type: 'ADDA_HOME_DECLINE' })}>No thanks, refund Ma</button>
        </>
      )}
      {home === 'accepted' && (
        <>
          <button className="btn block lg" data-wt="khana-ate" onClick={() => dispatch({ type: 'ADDA_KHANA_ATE' })}>Haan Ma, kha liya</button>
          <div className="t-bodys c3 ta-c">Send this once you’ve eaten.</div>
        </>
      )}
      {home === 'declined' && (
        <>
          <div className="t-body c3 ta-c">Ma gets {rs(homeFood.price)} back. Simulated.</div>
          <button className="btn soft block lg" data-wt="khana-again" onClick={() => dispatch({ type: 'ADDA_ASK_HOME' })}>Ask Ma after all</button>
        </>
      )}
      {home === 'later' && <div className="adda-card"><div className="t-h1">No dinner here suits you tonight</div><div className="t-body c3" style={{ marginTop: 5 }}>Ma is only shown food that fits your diet and allergies. Nobody was charged.</div></div>}
    </Page>
  );
}

/** What opens on Ma's phone. */
export function Parent({ name, solo }) {
  const { state, dispatch } = useStore();
  const left = useRef(false);
  const { home, homeFood, homeNote, prefs } = state.adda;
  const foods = dinnersFor(DINNERS, prefs);
  const [pick, setPick] = useState(homeFood || foods[0] || null);
  const [note, setNote] = useState(homeNote || 'Eat well.');
  const [paid, setPaid] = useState(!solo && home === 'offered');
  const pay = () => {
    setPaid(true);
    if (!solo) dispatch({ type: 'ADDA_FROM_HOME', food: pick, note: note.trim() || 'Eat well.' });
  };
  const back = () => {
    if (left.current) return; // a second tap while it closes would go back twice
    left.current = true;
    if (!pick) dispatch({ type: 'ADDA_FROM_HOME', food: null });
    dispatch({ type: 'BACK' });
  };
  return (
    <div className="parent">
      <div className="body pad-status">
        <div className="on-phone">{solo ? 'Dinner from home' : 'Ma’s phone, Kolkata'}</div>
        {!pick ? (
          <>
            <h1>No dinner here suits {name} tonight</h1>
            <p style={{ marginBottom: 20 }}>We only show food that fits {name}’s diet and allergies.</p>
          </>
        ) : paid ? (
          <>
            <h1>Dinner is paid for</h1>
            <div className="center col grow" style={{ gap: 14, padding: '24px 0' }}>
              <Dish food={pick} size={176} />
              <div className="t-h1">{pick.name}</div>
              <div className="t-body c3">“{note.trim() || 'Eat well.'}”</div>
            </div>
          </>
        ) : (
          <>
            <h1>{name} hasn’t eaten yet</h1>
            <div className="t-body c3" style={{ margin: '6px 0 18px' }}>Pick a dinner. All of these suit {name}.</div>
            <DinnerList foods={foods} value={pick} onPick={setPick} wt="parent-dinners" price={(x) => rs(x.price)} />
            <label style={{ marginTop: 18 }}>Your note<input className="field" maxLength={40} value={note} onChange={(e) => setNote(clean(e.target.value, 40))} /></label>
            <div className="grow" />
          </>
        )}
        {pick && !paid && <button className="btn block lg" data-wt="parent-pay" style={{ marginTop: 18 }} onClick={pay}>Pay {rs(pick.price)} for dinner</button>}
        {paid && !solo && <button className="btn block lg" data-wt="parent-back" onClick={back}>Back to {name}’s phone</button>}
        {pick && <p>{paid ? `If ${name} says no thanks, you get ${rs(pick.price)} back. Simulated: nothing was charged.` : `Taxes and delivery included. You never see ${name}’s orders or spending. Simulated: no real payment.`}</p>}
        {!paid && !solo && <button className="linkbtn" onClick={back}>Back to {name}’s phone</button>}
      </div>
    </div>
  );
}

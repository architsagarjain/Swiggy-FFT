import React, { useRef, useState } from 'react';
import { useStore } from '../../store/store.jsx';
import { DROP_POINTS } from '../../data/campus.js';
import { POTLI, rs } from '../../data/adda.js';
import Potli from '../../components/Potli.jsx';
import QR, { shareUrl } from '../../components/QR.jsx';
import { Page, shareLink } from './shared.jsx';

const clean = (s, n) => s.replace(/[<>]/g, '').slice(0, n);
const Say = ({ title, children }) => <div className="adda-card"><div className="t-h1">{title}</div><div className="t-body c3" style={{ marginTop: 5 }}>{children}</div></div>;

export default function Send() {
  return <Page title="Send"><AskHome /></Page>;
}

function AskHome() {
  const { state, dispatch } = useStore();
  const { home, homeTag, potlis } = state.adda;
  const url = shareUrl(`home=${encodeURIComponent(state.name)}`);
  const mine = potlis.findLast((p) => p.via === 'home');
  if (home === 'offered') {
    return (
      <div className="potli-card" data-wt="from-home">
        <Potli size={206} tag={homeTag} wiggle />
        <div className="clue" style={{ marginTop: 14 }}>Someone sent you a Potli</div>
        <button className="btn block lg" data-wt="home-accept" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'ADDA_HOME_ACCEPT' })}>Accept</button>
        <button className="linkbtn" data-wt="home-decline" onClick={() => dispatch({ type: 'ADDA_HOME_DECLINE' })}>No thanks, refund them</button>
      </div>
    );
  }
  if (home === 'accepted' && mine) {
    return (
      <div className="potli-card" data-wt="home-accepted">
        <Potli size={206} tag={mine.tag} wiggle={mine.phase !== 'opened'} />
        <div className="clue" style={{ marginTop: 14 }}>{mine.phase === 'opened' ? 'Collected' : `It’s at ${DROP_POINTS[0].name}`}</div>
        <button className="btn block lg" data-wt="home-open" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'NAV', screen: 'potliPass', params: { id: mine.id } })}>{mine.phase === 'opened' ? 'See it again' : 'Go and get it'}</button>
      </div>
    );
  }
  if (home === 'declined') return <Say title="You said no thanks">They get their {rs(POTLI.checkout)} back. Simulated.</Say>;
  if (home === 'later') return <Say title="No Potli for you tonight">We only send one that fits your food and allergies. They get their {rs(POTLI.checkout)} back. Simulated.</Say>;
  return (
    <div className="adda-card" data-wt="ask-home">
      <div className="t-h1">Bad day? Ask home for one</div>
      {home === 'none' ? (
        <>
          <div className="t-body c3" style={{ marginTop: 5 }}>They can be in any city. They see one Potli, never your orders or spending.</div>
          <button className="btn block lg" data-wt="ask-home-btn" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'ADDA_ASK_HOME' })}>Ask home</button>
        </>
      ) : (
        <>
          <div className="row gap4" style={{ marginTop: 14 }}>
            <QR text={url} size={96} label="QR code for the page a parent sees" />
            <div className="grow"><div className="t-h3">Send this link home</div><button className="btn soft sm" style={{ marginTop: 10 }} onClick={() => shareLink(url, `${state.name} could use a Potli tonight.`, dispatch)}>Share link</button></div>
          </div>
          <button className="btn dark block" data-wt="ask-home-view" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'NAV', screen: 'parent', params: { name: state.name } })}>Open Ma’s phone</button>
        </>
      )}
    </div>
  );
}

/** What opens on a parent's phone. The link carries a first name and nothing else. */
export function Parent({ name, solo }) {
  const { state, dispatch } = useStore();
  const left = useRef(false);
  const [by, setBy] = useState('Ma');
  const [note, setNote] = useState('Eat well.');
  const [paid, setPaid] = useState(!solo && state.adda.home === 'offered');
  const tag = `From ${by.trim() || 'home'}. ${note.trim() || 'Eat well.'}`;
  const pay = () => {
    setPaid(true);
    if (!solo) dispatch({ type: 'ADDA_FROM_HOME', tag });
  };
  const back = () => { if (left.current) return; left.current = true; dispatch({ type: 'BACK' }); }; // a second tap while it closes would go back twice
  return (
    <div className="parent">
      <div className="body pad-status">
        <h1>{paid ? `Sent to ${name}` : `${name} could use something good tonight`}</h1>
        <div className="center grow" style={{ padding: '20px 0' }}><Potli size={228} tag={tag} wiggle={paid} /></div>
        {!paid && (
          <div className="row gap3">
            <label style={{ width: 104 }}>From<input className="field" maxLength={10} value={by} onChange={(e) => setBy(clean(e.target.value, 10))} /></label>
            <label className="grow">Your note<input className="field" maxLength={18} value={note} onChange={(e) => setNote(clean(e.target.value, 18))} /></label>
          </div>
        )}
        {!paid && <button className="btn block lg" data-wt="parent-pay" style={{ marginTop: 14 }} onClick={pay}>Send it for {rs(POTLI.checkout)}</button>}
        {paid && !solo && <button className="btn block lg" data-wt="parent-back" onClick={back}>Back to {name}’s phone</button>}
        <p>{paid ? `${name} has to accept it. If not, you get ${rs(POTLI.checkout)} back. Simulated: nothing was charged.` : `${rs(POTLI.price)} + ${rs(POTLI.gst)} GST. You only see this Potli, not ${name}’s orders or spending. Simulated: no real payment.`}</p>
        {!paid && !solo && <button className="linkbtn" onClick={back}>Back to {name}’s phone</button>}
      </div>
    </div>
  );
}

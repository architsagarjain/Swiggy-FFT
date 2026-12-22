import React, { useState } from 'react';
import { useStore } from '../../store/store.jsx';
import { bagFor } from '../../store/adda.js';
import { PEOPLE, POTLI_PRICE } from '../../data/adda.js';
import Potli from '../../components/Potli.jsx';
import QR, { shareUrl } from '../../components/QR.jsx';
import { Avatar, Page, shareLink } from './shared.jsx';
import { OnItsWay } from './Settle.jsx';

const NOTES = ['Eat well.', 'Good luck today.', 'You’ve got this.'];
const FRIENDS = Object.keys(PEOPLE).filter((id) => id !== 'you');
const clean = (s, n) => s.replace(/[<>]/g, '').slice(0, n);

export default function Send() {
  return <Page title="Send"><AskHome /><ToFriend /></Page>;
}

function ToFriend() {
  const { state, dispatch } = useStore();
  const [to, setTo] = useState('zoya');
  const [note, setNote] = useState(NOTES[1]);
  const [sent, setSent] = useState(null);
  const tag = `From ${state.name}. ${note.trim() || NOTES[0]}`;
  if (sent) return <><OnItsWay to={sent.to} tag={sent.tag} title={`On its way to ${PEOPLE[sent.to].name}`} wt="send-done" /><button className="btn soft block" onClick={() => setSent(null)}>Send another</button></>;
  const send = () => {
    dispatch({ type: 'ADDA_SEND', to, tag });
    setSent({ to, tag });
  };
  return (
    <div className="adda-card" data-wt="send-friend">
      <div className="t-h1">Send one to a friend</div>
      <div className="people" role="radiogroup" aria-label="Send to">
        {FRIENDS.map((id) => <button key={id} role="radio" aria-checked={to === id} onClick={() => setTo(id)}><Avatar who={id} size={50} />{PEOPLE[id].name}</button>)}
      </div>
      <div className="center" style={{ padding: '4px 0 12px' }}><Potli size={196} tag={tag} /></div>
      <label className="t-bodys c3" htmlFor="tag-note">Write the tag</label>
      <input id="tag-note" className="field" maxLength={18} style={{ marginTop: 6 }} value={note} onChange={(e) => setNote(clean(e.target.value, 18))} />
      <div className="chips" style={{ marginTop: 10 }}>{NOTES.map((n) => <button key={n} className={note === n ? 'on' : ''} aria-pressed={note === n} onClick={() => setNote(n)}>{n}</button>)}</div>
      {bagFor(state.adda, to)
        ? <button className="btn block lg" data-wt="send-btn" style={{ marginTop: 16 }} onClick={send}>Send to {PEOPLE[to].name}, ₹{POTLI_PRICE}</button>
        : <div className="t-body c3" style={{ marginTop: 16 }}>No Potli suits {PEOPLE[to].name} tonight.</div>}
    </div>
  );
}

function AskHome() {
  const { state, dispatch } = useStore();
  const { home, potlis } = state.adda;
  const url = shareUrl(`home=${encodeURIComponent(state.name)}`);
  const mine = potlis.findLast((p) => p.via === 'home');
  if (home === 'sent' && mine) {
    return (
      <div className="potli-card" data-wt="from-home">
        <Potli size={206} tag={mine.tag} wiggle={mine.phase !== 'opened'} />
        <button className="btn block lg" data-wt="home-open" style={{ marginTop: 18 }} onClick={() => dispatch({ type: 'NAV', screen: 'potliPass', params: { id: mine.id } })}>{mine.phase === 'opened' ? 'See it again' : 'Go and get it'}</button>
      </div>
    );
  }
  if (home === 'later') return <div className="adda-card"><div className="t-h1">Home has sent you a Potli</div><div className="t-body c3" style={{ marginTop: 5 }}>Nothing suits you tonight, so it comes on the next night one does.</div></div>;
  return (
    <div className="adda-card" data-wt="ask-home">
      <div className="t-h1">Bad day? Ask home for one</div>
      {home === 'none' ? (
        <>
          <div className="t-body c3" style={{ marginTop: 5 }}>We make a link. They see one Potli, never your orders or spending.</div>
          <button className="btn block lg" data-wt="ask-home-btn" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'ADDA_ASK_HOME' })}>Ask home</button>
        </>
      ) : (
        <>
          <div className="row gap4" style={{ marginTop: 14 }}>
            <QR text={url} size={96} label="QR code for the page a parent sees" />
            <div className="grow"><div className="t-h3">Send this link home</div><button className="btn soft sm" style={{ marginTop: 10 }} onClick={() => shareLink(url, `${state.name} could use a Potli tonight.`, dispatch)}>Share link</button></div>
          </div>
          <button className="btn dark block" data-wt="ask-home-view" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'NAV', screen: 'parent', params: { name: state.name } })}>Demo: open Ma’s phone</button>
        </>
      )}
    </div>
  );
}

/** What opens on a parent's phone. The link carries a first name and nothing else. */
export function Parent({ name, solo }) {
  const { dispatch } = useStore();
  const [by, setBy] = useState('Ma');
  const [note, setNote] = useState('Eat well.');
  const [paid, setPaid] = useState(false);
  const tag = `From ${by.trim() || 'home'}. ${note.trim() || 'Eat well.'}`;
  const pay = () => {
    setPaid(true);
    if (!solo) dispatch({ type: 'ADDA_FROM_HOME', tag });
  };
  const back = () => dispatch({ type: 'BACK' });
  return (
    <div className="parent">
      <div className="body pad-status">
        <h1>{paid ? `It’s on its way to ${name}` : `${name} could use something good tonight`}</h1>
        <div className="center grow" style={{ padding: '20px 0' }}><Potli size={228} tag={tag} wiggle={paid} /></div>
        {!paid && (
          <div className="row gap3">
            <label style={{ width: 104 }}>From<input className="field" maxLength={10} value={by} onChange={(e) => setBy(clean(e.target.value, 10))} /></label>
            <label className="grow">Your note<input className="field" maxLength={18} value={note} onChange={(e) => setNote(clean(e.target.value, 18))} /></label>
          </div>
        )}
        {!paid && <button className="btn block lg" data-wt="parent-pay" style={{ marginTop: 14 }} onClick={pay}>Send it for ₹{POTLI_PRICE}</button>}
        {paid && !solo && <button className="btn block lg" data-wt="parent-back" onClick={back}>Back to {name}’s phone</button>}
        <p>{paid ? 'Demo page: nothing was charged.' : `You only see this Potli, not ${name}’s orders or spending. Demo page: no real payment.`}</p>
        {!paid && !solo && <button className="linkbtn" onClick={back}>Back to {name}’s phone</button>}
      </div>
    </div>
  );
}

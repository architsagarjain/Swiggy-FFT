import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { gangFee, gangPayer, gangReady, gangShares, gangTotal } from '../../store/adda.js';
import { GANG_CODE, GANG_MENU, GANG_OUTLET, PEOPLE } from '../../data/adda.js';
import { nextPayer } from '../../lib/adda.js';
import { AddControl, Veg } from '../../components/UI.jsx';
import DishArt from '../../components/DishArt.jsx';
import QR, { shareUrl } from '../../components/QR.jsx';
import { Avatar, Page, shareLink } from './shared.jsx';

const nm = (id) => PEOPLE[id].name;
const obj = (id) => (id === 'you' ? 'you' : nm(id));

export default function Gang() {
  const { state } = useStore();
  const { phase } = state.adda.gang;
  return (
    <Page title="Gang" sub={phase === 'live' ? `${GANG_OUTLET.name}, one shared cart` : undefined}>
      {phase === 'none' && <Start />}
      {phase === 'live' && <Live />}
      {phase === 'paid' && <Paid />}
    </Page>
  );
}

function Start() {
  const { dispatch } = useStore();
  return (
    <>
      <div className="adda-card">
        <div className="t-hero">One cart.<br />Everyone adds their own.</div>
        <div className="t-body c4" style={{ marginTop: 8 }}>Start a Gang, share the link, and we’ll keep count of who owes whom.</div>
        <button className="btn block lg" data-wt="gang-start" style={{ marginTop: 18 }} onClick={() => dispatch({ type: 'ADDA_GANG_START' })}>Start a Gang</button>
        <button className="btn soft block" style={{ marginTop: 10 }} onClick={() => dispatch({ type: 'NAV', screen: 'gangJoin' })}>Join with a code</button>
      </div>
      <Tally />
    </>
  );
}

export function GangJoin({ code: preset = '' }) {
  const { dispatch } = useStore();
  const [code, setCode] = useState(preset.toUpperCase());
  const [err, setErr] = useState('');
  const join = () => {
    if (code.trim() !== GANG_CODE) { setErr(`No Gang with that code. For the demo, use ${GANG_CODE}.`); return; }
    dispatch({ type: 'ADDA_GANG_START' });
    dispatch({ type: 'REPLACE', screen: 'gang' });
  };
  return (
    <Page title="Join a Gang">
      <div className="adda-card">
        <label className="t-h2" htmlFor="gang-code">Gang code</label>
        <input id="gang-code" className="field" autoCapitalize="characters" autoComplete="off" maxLength={6} style={{ marginTop: 12, font: '800 26px/1 var(--font)', letterSpacing: '.2em', textAlign: 'center' }} value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setErr(''); }} />
        {err && <div className="t-bodys c-red" role="alert" style={{ marginTop: 8 }}>{err}</div>}
        <button className="btn block lg" style={{ marginTop: 14 }} disabled={!code.trim()} onClick={join}>Join</button>
      </div>
    </Page>
  );
}

function Live() {
  const { state, dispatch } = useStore();
  const { gang, prefs } = state.adda;
  const [phone, setPhone] = useState('me');
  const url = shareUrl(`gang=${GANG_CODE}`);
  const shares = gangShares(gang);
  const mine = gang.items.you || [];
  const menu = GANG_MENU.filter((x) => prefs.diet === 'nonveg' || x.diet === 'veg');
  const ready = gangReady(gang);
  const payer = gangPayer(gang);
  const total = gangTotal(gang);
  const pay = (split) => dispatch({ type: 'ADDA_GANG_PAY', split });
  const clears = gang.ledger.filter((d) => d.from === payer && shares[d.to] >= d.amt);

  return (
    <>
      <div className="adda-card row gap4" data-wt="gang-invite">
        <QR text={url} size={104} label="QR code to join this Gang" />
        <div className="grow">
          <div className="t-bodys c4">Scan to join, or use code</div>
          <div style={{ font: '800 27px/1.2 var(--font)', letterSpacing: '.1em' }}>{GANG_CODE}</div>
          <button className="btn soft sm" style={{ marginTop: 8 }} onClick={() => shareLink(url, 'Join my Gang on Swiggy Adda', dispatch)}>Share link</button>
        </div>
      </div>

      <div className="adda-card" data-wt="gang-cart">
        <div className="row-b"><div className="t-h2">Shared cart</div><div className="t-bodys c4">{gang.members.length} of 4 in</div></div>
        <AnimatePresence initial={false}>
          {gang.members.map((m) => (
            <motion.div key={m} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ overflow: 'hidden' }}>
              <div className="row gap3" style={{ padding: '11px 0 0' }}>
                <Avatar who={m} />
                <div className="grow">
                  <div className="t-h3">{nm(m)}</div>
                  <div className="t-bodys c4">{(gang.items[m] || []).map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(', ') || (m === 'you' ? 'Add something below' : 'Choosing…')}</div>
                </div>
                <div className="t-h3 tnum">{(gang.items[m] || []).length ? `₹${shares[m]}` : ''}</div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div className="row-b" style={{ marginTop: 13, paddingTop: 12, borderTop: '1px solid var(--line-2)' }}>
          <span className="t-bodys c4">Includes ₹{gangFee(gang)} delivery, split {gang.members.length} ways</span>
          <span className="t-h2 tnum">₹{total}</span>
        </div>
      </div>

      <div className="adda-card" style={{ paddingBottom: 6 }}>
        <div className="t-h2">Add yours</div>
        {prefs.diet === 'jain' && <div className="t-bodys c4" style={{ marginTop: 2 }}>This outlet has no Jain menu. Ask for no onion or garlic.</div>}
        {menu.map((x, i) => (
          <div key={x.id} className="row gap3" style={{ padding: '10px 0' }}>
            <DishArt kind={x.art} size={50} />
            <div className="grow"><div className="row gap2"><Veg veg={x.diet === 'veg'} size={12} /><span className="t-h3">{x.name}</span></div><div className="t-bodys c4">₹{x.price}</div></div>
            <AddControl small dataWt={i === 1 ? 'gang-add' : undefined} qty={mine.find((y) => y.id === x.id)?.qty} onAdd={() => dispatch({ type: 'ADDA_GANG_ADD', id: x.id })} onRemove={() => dispatch({ type: 'ADDA_GANG_ADD', id: x.id, delta: -1 })} />
          </div>
        ))}
      </div>

      {!ready ? (
        <div className="adda-card t-body c4 ta-c">{mine.length ? 'Waiting for everyone to add their food.' : 'Add your food to see whose turn it is to pay.'}</div>
      ) : (
        <div className="adda-card" data-wt="gang-pay">
          {payer !== 'you' && (
            <div className="seg" style={{ marginBottom: 14 }}>
              <button className={phone === 'me' ? 'on' : ''} onClick={() => setPhone('me')}>Your phone</button>
              <button className={phone === 'them' ? 'on' : ''} data-wt="gang-their-phone" onClick={() => setPhone('them')}>{nm(payer)}’s phone</button>
            </div>
          )}
          {phone === 'me' && payer !== 'you' ? (
            <>
              <div className="row gap3"><Avatar who={payer} size={44} /><div className="grow"><div className="t-h1">{nm(payer)}’s turn to pay</div><div className="t-bodys c4">{nm(payer)} owes the most right now, so this evens things out.</div></div></div>
              <button className="btn soft block" style={{ marginTop: 14 }} onClick={() => pay(true)}>{nm(payer)} can’t? Everyone pays by UPI</button>
            </>
          ) : (
            <div className="notice">
              <div className="t-bodys" style={{ color: 'rgba(255,255,255,.7)' }}>{payer === 'you' ? 'You owe the most right now' : `What ${nm(payer)} sees`}</div>
              <div style={{ font: '800 25px/1.2 var(--font)', marginTop: 4 }}>Your turn to pay</div>
              {clears.map((c) => <div key={c.to} className="t-body" style={{ marginTop: 6 }}>This clears the ₹{c.amt} you owe {obj(c.to)}.</div>)}
              <button className="btn block lg" data-wt="gang-pay-btn" style={{ marginTop: 14 }} onClick={() => pay(false)}>Pay ₹{total}</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

function Paid() {
  const { state, dispatch } = useStore();
  const { last } = state.adda.gang;
  return (
    <>
      <div className="adda-card" data-wt="gang-paid">
        <div className="t-hero">{last.payer ? `${nm(last.payer)} paid ₹${last.total}` : `Everyone paid. ₹${last.total} in all`}</div>
        {last.cleared.map((c) => (
          <motion.div key={c.to} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="row gap3" style={{ marginTop: 14 }}>
            <Avatar who={c.from} /><Avatar who={c.to} />
            <div className="t-h3 grow"><span className="strike c4">₹{c.amt}</span> cleared. {nm(c.from)} and {obj(c.to)} are square.</div>
          </motion.div>
        ))}
        <div className="t-body c4" style={{ marginTop: 12 }}>One rider is bringing all four orders to Cyberpark Gate.</div>
      </div>
      <Tally />
      <button className="btn soft block" onClick={() => dispatch({ type: 'ADDA_GANG_START' })}>Start another order</button>
    </>
  );
}

function Tally() {
  const { state, dispatch } = useStore();
  const { ledger, phase } = state.adda.gang;
  const next = nextPayer(ledger, ['you', 'riya', 'aman', 'zoya']);
  return (
    <div className="adda-card" data-wt="gang-tally">
      <div className="t-h2">Who owes whom</div>
      {!ledger.length && <div className="t-body c4" style={{ marginTop: 6 }}>All square. Nobody owes anything.</div>}
      {ledger.map((d) => (
        <div key={`${d.from}${d.to}`} className="row gap3" style={{ paddingTop: 13 }}>
          <Avatar who={d.from} />
          <div className="grow"><div className="t-h3">{d.from === 'you' ? 'You owe' : `${nm(d.from)} owes`} {obj(d.to)}</div><div className="t-body tnum c3">₹{d.amt}</div></div>
          <button className="btn soft sm" onClick={() => dispatch({ type: 'ADDA_SETTLE', from: d.from, to: d.to })}>{d.from === 'you' ? 'Pay by UPI' : 'Mark UPI paid'}</button>
        </div>
      ))}
      {phase === 'paid' && ledger.length > 0 && <div className="t-bodys c4" style={{ marginTop: 14 }}>Next order: {next === 'you' ? 'your' : `${nm(next)}’s`} turn to pay.</div>}
    </div>
  );
}

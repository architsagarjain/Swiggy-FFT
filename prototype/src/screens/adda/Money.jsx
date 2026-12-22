import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useStore } from '../../store/store.jsx';
import { DABBA_PRICE, FOODS, GULLAK_DAY, GULLAK_PER_ORDER, foodById } from '../../data/adda.js';
import { brokePlan, suits } from '../../lib/adda.js';
import { Callout, Veg } from '../../components/UI.jsx';
import DishArt from '../../components/DishArt.jsx';
import Tiffin from '../../components/Tiffin.jsx';
import QR, { shareUrl } from '../../components/QR.jsx';
import { Page, shareLink } from './shared.jsx';

const TABS = [['gullak', 'Gullak'], ['broke', 'Broke Mode'], ['home', 'Ask home']];

export default function Money({ tab: first, foodId }) {
  const { state } = useStore();
  const waiting = ['sent', 'paid'].includes(state.adda.khana.status);
  const [tab, setTab] = useState(first || (waiting ? 'home' : 'gullak'));
  const [ask, setAsk] = useState(foodId);
  return (
    <Page title="Money">
      <div className="seg" style={{ background: '#e4e5ea' }}>
        {TABS.map(([id, l]) => <button key={id} data-wt={`money-${id}`} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{l}</button>)}
      </div>
      {tab === 'gullak' && <Gullak />}
      {tab === 'broke' && <Broke onAsk={(id) => { setAsk(id); setTab('home'); }} />}
      {tab === 'home' && <AskHome preset={ask} />}
    </Page>
  );
}

/* ---------------- Gullak ---------------- */
const SPOTS = Array.from({ length: 40 }, (_, i) => {
  const row = Math.floor(i / 6);
  const col = i % 6;
  return [47 + col * 21 + (row % 2) * 6 - (col === 5 && row % 2 ? 8 : 0), 206 - row * 15, (i * 47) % 30 - 15];
});

function Jar({ coins, open }) {
  const calm = useReducedMotion();
  const start = useRef(coins);
  return (
    <svg width="210" height="236" viewBox="0 0 200 226" role="img" aria-label={`Jar with ${coins} coins`} style={{ overflow: 'visible' }}>
      <ellipse cx="100" cy="218" rx="72" ry="7" fill="rgba(0,0,0,.1)" />
      <path d="M44 46h112q0 14 12 25 9 9 9 24v98q0 24-24 24H47q-24 0-24-24V95q0-15 9-24 12-11 12-25Z" fill="#eaf4fb" stroke="#b9d3e4" strokeWidth="3" />
      <AnimatePresence>
        {SPOTS.slice(0, Math.min(coins, 40)).map(([x, y, r], i) => (
          <motion.g key={i} initial={calm || i < start.current ? false : { y: -190 }} animate={{ y: 0 }} exit={{ y: -260, opacity: 0, transition: { delay: calm ? 0 : (coins - i) * 0.02, duration: 0.5 } }} transition={{ type: 'spring', stiffness: 160, damping: 13 }}>
            <g transform={`rotate(${r} ${x} ${y})`}>
              <ellipse cx={x} cy={y + 2.5} rx="14" ry="8" fill="#b9790c" /><ellipse cx={x} cy={y} rx="14" ry="8" fill="#ffc23d" /><ellipse cx={x} cy={y} rx="10" ry="5.4" fill="none" stroke="#dd9a14" strokeWidth="1.6" />
            </g>
          </motion.g>
        ))}
      </AnimatePresence>
      <path d="M36 98v84" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".85" />
      <motion.g initial={false} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} animate={{ y: open ? -30 : 0, rotate: open ? -16 : 0, x: open ? -30 : 0 }}>
        <rect x="38" y="24" width="124" height="26" rx="8" fill="#c8501b" /><rect x="38" y="24" width="124" height="9" rx="4.5" fill="#e0662c" /><rect x="80" y="30" width="40" height="5" rx="2.5" fill="#4d1a05" />
      </motion.g>
    </svg>
  );
}

function Gullak() {
  const { state, dispatch } = useStore();
  const { coins, day, opened } = state.adda.gullak;
  const ready = day >= GULLAK_DAY;
  const left = GULLAK_DAY - day;
  return (
    <>
      <div className="adda-card center col" data-wt="gullak-jar" style={{ display: 'flex', background: '#fff3d9', padding: '26px 16px 20px' }}>
        <Jar coins={coins} open={opened > 0 && coins === 0} />
        <div className="adda-num" style={{ marginTop: 16, fontSize: 40 }}>₹{opened && !coins ? opened : coins * GULLAK_PER_ORDER}</div>
        <div className="t-body c3 ta-c" style={{ marginTop: 6 }}>
          {opened && !coins ? 'Moved to Swiggy Money. Spend it on dinner.' : ready ? 'It’s the 22nd. Time to open it.' : `Opens on the 22nd, in ${left} days`}
        </div>
        {!(opened && !coins) && (ready
          ? <button className="btn block lg" data-wt="gullak-open" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'ADDA_GULLAK_OPEN' })}>Open the Gullak</button>
          : <button className="btn dark block" data-wt="gullak-skip" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'ADDA_GULLAK_DAY' })}>Demo: jump to the 22nd</button>)}
      </div>
      <div className="adda-card t-body c3">Swiggy drops in ₹{GULLAK_PER_ORDER} every time you order. It opens on the 22nd, when the month’s money runs thin.</div>
      <div className="adda-card row-b"><span className="t-h3">Swiggy Money</span><span className="t-h2 tnum">₹{state.swiggyMoney}</span></div>
    </>
  );
}

/* ---------------- Broke Mode ---------------- */
const TREAT = { id: 'dabba', name: 'Surprise Dabba', price: DABBA_PRICE, outlet: 'Whoever has extra' };

function Broke({ onAsk }) {
  const { state, dispatch } = useStore();
  const { broke, prefs, dabba } = state.adda;
  const [amt, setAmt] = useState(String(broke.amount));
  const [days, setDays] = useState(String(broke.days));
  useEffect(() => {
    dispatch({ type: 'ADDA_BROKE', patch: { amount: Math.min(99999, Number(amt) || 0), days: Math.min(31, Number(days) || 0) } });
  }, [amt, days, dispatch]);

  const foods = FOODS.filter((f) => f.art !== 'chai' && suits(f, prefs));
  const treatOk = dabba.bags.some((b) => suits(b, prefs));
  const r = brokePlan(broke.amount, broke.days, foods, treatOk ? TREAT : null);
  const eats = r.plan.filter((p) => p.food).length;
  const num = (set) => (e) => set(e.target.value.replace(/\D/g, '').slice(0, 5));
  const box = { font: '800 27px/1 var(--font)', height: 58, marginTop: 6 };
  return (
    <>
      <div className="adda-card" data-wt="broke-inputs">
        <div className="row gap3">
          <label className="grow t-bodys c4">Money left (₹)<input className="field tnum" inputMode="numeric" style={box} value={amt} onChange={num(setAmt)} /></label>
          <label className="t-bodys c4" style={{ width: 118 }}>Days to go<input className="field tnum" inputMode="numeric" style={box} value={days} onChange={num(setDays)} /></label>
        </div>
        {r.perDay > 0 && (
          <div className="row-b" style={{ marginTop: 16 }}>
            <div><span className="adda-num" style={{ fontSize: 40 }}>₹{r.perDay}</span> <span className="t-h3">a day</span></div>
            <button className={`btn sm ${broke.on ? 'soft' : ''}`} data-wt="broke-on" onClick={() => dispatch({ type: 'ADDA_BROKE', patch: { on: !broke.on } })}>{broke.on ? 'Turn off' : 'Turn on'}</button>
          </div>
        )}
      </div>
      {broke.days < 1 || broke.amount < 1 ? (
        <Callout>Enter what you have and how many days it has to last.</Callout>
      ) : eats === 0 ? (
        <Callout tone="amber" title="That’s tight">₹{r.perDay} a day doesn’t cover a meal here that suits you. Try Ask home.</Callout>
      ) : (
        <div className="adda-card" data-wt="broke-plan">
          <div className="t-h2">One bought meal a day</div>
          <div className="t-bodys c4" style={{ marginTop: 2 }}>The mess covers the rest. Food prices only; delivery with Batch starts at ₹9.</div>
          {r.plan.map(({ day, food }) => (
            <div key={day} className="row gap3" style={{ padding: '10px 0', borderTop: day > 1 ? '1px solid var(--line-2)' : 0 }}>
              <span className="t-bodys c4" style={{ width: 40, flex: 'none' }}>Day {day}</span>
              {food?.id === 'dabba' ? <div style={{ width: 44 }}><Tiffin size={38} /></div> : food ? <DishArt kind={food.art} size={44} /> : null}
              <div className="grow"><div className="t-h3">{food ? food.name : 'Mess day'}</div>{food && <div className="t-bodys c4 ell">{food.outlet}</div>}</div>
              <span className="t-h3 tnum">{food ? `₹${food.price}` : '₹0'}</span>
            </div>
          ))}
          <div className="row-b" style={{ paddingTop: 12, borderTop: '1px solid var(--line-2)' }}><span className="t-h3">Total ₹{r.spent}</span><span className="t-h3 c-green">₹{r.left} left over</span></div>
        </div>
      )}
      <button className="btn soft block" onClick={() => onAsk()}>Need a proper meal? Ask home</button>
    </>
  );
}

/* ---------------- Khana Khaya ---------------- */
function AskHome({ preset }) {
  const { state, dispatch } = useStore();
  const { khana, prefs } = state.adda;
  const foods = FOODS.filter((f) => f.price >= 89 && suits(f, prefs));
  const [id, setId] = useState(khana.foodId || preset || foods[0]?.id);
  const food = foodById(khana.status === 'none' ? id : khana.foodId);
  if (!food) return <Callout tone="amber">Nothing on the menu suits your preferences right now.</Callout>;
  const url = shareUrl(`khana=${food.id}&from=${state.name}`);

  if (khana.status === 'none') {
    return (
      <>
        <div className="adda-card">
          <div className="t-hero">Khana khaya?</div>
          <div className="t-body c4" style={{ marginTop: 6 }}>Pick a meal and send it home. They can pay for it, and that meal is all they see.</div>
        </div>
        <div className="adda-card" role="radiogroup" aria-label="Meal" style={{ padding: '4px 16px' }}>
          {foods.slice(0, 6).map((f, i) => (
            <button key={f.id} role="radio" aria-checked={id === f.id} className="set-line" onClick={() => setId(f.id)} style={{ padding: '10px 0', borderTop: i ? '1px solid var(--line-2)' : 0 }}>
              <DishArt kind={f.art} size={48} />
              <span className="grow"><span className="t-h3" style={{ display: 'block' }}>{f.name}</span><span className="t-bodys c4">₹{f.price}</span></span>
              <span style={{ width: 22, height: 22, borderRadius: '50%', flex: 'none', border: id === f.id ? '7px solid var(--brand)' : '2px solid var(--ink-6)' }} />
            </button>
          ))}
        </div>
        <button className="btn block lg" data-wt="khana-ask" onClick={() => dispatch({ type: 'ADDA_KHANA', patch: { foodId: food.id, status: 'sent' } })}>Ask home</button>
      </>
    );
  }
  const text = { sent: 'Waiting for someone at home', paid: 'Paid by home', eaten: 'They know you’ve eaten' }[khana.status];
  return (
    <>
      <div className="adda-card" data-wt="khana-status">
        <div className="row gap3"><DishArt kind={food.art} size={64} /><div className="grow"><div className="t-h2">{food.name}</div><div className="t-bodys c4">{food.outlet}, ₹{food.price}</div></div></div>
        <div className="steps" style={{ marginTop: 18 }}>
          {['Link sent', 'Paid', 'Khana khaya'].map((x, i) => <div key={x} className={i <= ['sent', 'paid', 'eaten'].indexOf(khana.status) ? 'done' : ''}>{x}</div>)}
        </div>
        <div className="t-h1" style={{ marginTop: 16 }}>{text}</div>
        {khana.status === 'paid' && <button className="btn green block lg" style={{ marginTop: 14 }} data-wt="khana-eaten" onClick={() => dispatch({ type: 'ADDA_KHANA', patch: { status: 'eaten' } })}>Tell them: khana kha liya</button>}
        {khana.status === 'eaten' && <button className="btn soft block" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'ADDA_KHANA', patch: { foodId: null, status: 'none' } })}>Ask for another meal</button>}
      </div>
      {khana.status === 'sent' && (
        <div className="adda-card">
          <div className="row gap4"><QR text={url} size={104} label="QR code for the parent page" />
            <div className="grow"><div className="t-h3">Send this link</div><div className="t-bodys c4" style={{ marginTop: 3 }}>It opens this one meal. No past orders, no spending.</div>
              <button className="btn soft sm" style={{ marginTop: 10 }} onClick={() => shareLink(url, `${state.name} is hungry. ${food.name}, ₹${food.price}.`, dispatch)}>Share link</button></div>
          </div>
          <button className="btn dark block" data-wt="khana-view" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'NAV', screen: 'khanaParent', params: { foodId: food.id, from: state.name } })}>See what they see</button>
        </div>
      )}
    </>
  );
}

/** What opens on a parent's phone. Reads only the meal and first name from the link. */
export function KhanaParent({ foodId, from, solo }) {
  const { dispatch } = useStore();
  const [paid, setPaid] = useState(false);
  const f = foodById(foodId);
  const pay = () => {
    setPaid(true);
    if (!solo) dispatch({ type: 'ADDA_KHANA', patch: { status: 'paid' } });
  };
  return (
    <div className="parent">
      <div className="body pad-status" style={{ padding: 'calc(var(--status-h) + 26px) 22px 30px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ font: '800 34px/1.1 var(--font)', letterSpacing: '-.035em' }}>{paid ? `${from} will eat well tonight` : 'Khana khaya?'}</div>
        <div style={{ font: '500 17px/1.45 var(--font)', marginTop: 10 }}>{paid ? 'We’ll message you when they’ve eaten.' : `${from} hasn’t yet, and picked this.`}</div>
        <div className="center" style={{ margin: '30px 0 22px' }}><DishArt kind={f.art} size={208} title={f.name} /></div>
        <div className="row-b" style={{ alignItems: 'flex-start', gap: 14 }}>
          <div><div style={{ font: '800 21px/1.25 var(--font)' }}>{f.name}</div><div className="row gap2" style={{ font: '500 15px/1.4 var(--font)', marginTop: 4 }}><Veg veg={f.veg} /> {f.outlet}</div></div>
          <div style={{ font: '800 27px/1.1 var(--font)' }}>₹{f.price}</div>
        </div>
        <div style={{ marginTop: 'auto', paddingTop: 28 }}>
          {!paid && <button className="btn block lg" data-wt="parent-pay" onClick={pay}>Pay ₹{f.price} by UPI</button>}
          {paid && !solo && <button className="btn block lg" data-wt="parent-back" onClick={() => dispatch({ type: 'BACK' })}>Back to {from}’s phone</button>}
          <div className="ta-c" style={{ font: '500 13px/1.45 var(--font)', marginTop: 12, color: '#6b5d4d' }}>You can only see this meal. Demo page: no real payment is taken.</div>
          {!paid && !solo && <button className="ta-c" style={{ width: '100%', minHeight: 44, textDecoration: 'underline', font: '600 14px/1 var(--font)' }} onClick={() => dispatch({ type: 'BACK' })}>Back to {from}’s phone</button>}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useStore } from '../../store/store.jsx';
import { soldOut, tonightsBag, unopened } from '../../store/adda.js';
import TopVerticalHeader from '../../shell/TopVerticalHeader.jsx';
import { ALLERGENS, DEMO_EMAIL, DIETS, FOODS, GULLAK, HOME_STATES, PEOPLE, POTLI, rs } from '../../data/adda.js';
import { CAMPUS, HOSTELS, DROP_POINTS, hostelById } from '../../data/campus.js';
import { suits } from '../../lib/adda.js';
import { IcSearch, IcChevron, IcShield } from '../../components/Icons.jsx';
import { AddControl } from '../../components/UI.jsx';
import Jar from '../../components/Jar.jsx';
import Loader from '../../components/Loader.jsx';
import Potli from '../../components/Potli.jsx';
import { Avatar, Dish, Page } from './shared.jsx';
import { fmtClock } from '../../lib/time.js';
import { DIET_LABEL, TIMES } from './Potli.jsx';

// Only from shops Riya has had before, so the Potli's shop really is new.
const AGAIN = ['d-s1', 'd-w5', 'd-c1', 'd-c4', 'd-s6'];

/* ---------------- Student home: the Potli, and the three other fixes ---------------- */
export default function StudentHome() {
  const { state, dispatch } = useStore();
  const { adda } = state;
  const { prefs, debt, saved, home } = adda;
  const go = (screen, params) => dispatch({ type: 'NAV', screen, params });
  const waiting = unopened(adda);
  const bag = tonightsBag(adda);
  const fixes = [
    ['gullak', 'Gullak', saved ? `${rs(saved)} set aside for a tight day` : 'Set money aside for a tight day', <Jar rows={Math.floor(saved / GULLAK.step)} size={37} />],
    ['split', 'Split', debt ? `${PEOPLE[debt.from].name} owes you ${rs(debt.amt)}` : 'You and Aman are square', <Avatar who="aman" size={46} />],
    ['khana', 'Khana Khaya?', home === 'offered' ? 'Ma paid for your dinner' : 'Let Ma pay for dinner', <span className="ma-ava">Ma</span>],
  ];
  const again = AGAIN.map((id) => FOODS.find((f) => f.id === id)).filter((f) => suits(f, prefs));
  const inCart = (id) => state.cart?.items.find((i) => i.id === id)?.qty;
  const count = state.cart?.items.reduce((a, i) => a + i.qty, 0) || 0;
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--salt)' }}>
      <div className="body has-nav">
        <TopVerticalHeader theme="student" active="food" />

        <div className="adda-pad adda-stack">
          {waiting.map((p) => (
            <button key={p.id} className="adda-card set-line" style={{ display: 'flex' }} data-wt="home-waiting" onClick={() => go('potliPass', { id: p.id })}>
              <Potli size={58} wiggle={p.phase === 'gate'} />
              <span className="grow"><span className="t-h2" style={{ display: 'block' }}>Your Potli</span><span className="t-bodys c3">{p.handed ? 'Collected. Open it' : p.phase === 'gate' ? 'At your hostel gate now' : `At your hostel gate at ${fmtClock(TIMES.pickup)}`}</span></span>
              <IcChevron size={18} stroke="var(--brand)" />
            </button>
          ))}

          <section className="four" data-wt="home-four">
            <h1>Four ways to eat well till the 30th</h1>
            <button className="hero" data-wt="way-potli" onClick={() => go('potli')}>
              <span className="grow">
                <b>Potli</b>
                <span>A surprise meal, brought to your hostel gate</span>
                {bag
                  ? <em><strong>{rs(POTLI.price)}</strong>worth {rs(POTLI.menuValueMin)} or more</em>
                  : <em>{soldOut(adda) ? 'All gone tonight' : 'None suits you tonight'}</em>}
              </span>
              <Potli size={128} />
            </button>
            {fixes.map(([screen, name, line, art]) => (
              <button key={screen} className="fix" data-wt={`way-${screen}`} onClick={() => go(screen)}>
                <span className="fix-art">{art}</span>
                <span className="grow"><b>{name}</b><span>{line}</span></span>
                <IcChevron size={20} stroke="var(--brand)" />
              </button>
            ))}
          </section>

          <button className="searchbar" data-wt="home-search" style={{ width: '100%', height: 48, borderRadius: 14, border: '1.5px solid var(--line)', background: '#fff' }} onClick={() => go('nearby')}>
            <IcSearch size={17} stroke="var(--ink-4)" />
            <span className="grow t-bodys" style={{ textAlign: 'left', color: 'var(--ink-4)' }}>Search outlets near you</span>
          </button>

          {again.length > 0 && (
            <section data-wt="home-again">
              <h2 className="t-h2 home-h">Order again</h2>
              <div className="again">
                {again.map((f, i) => (
                  <div key={f.id}>
                    <button aria-label={`${f.name}, ${f.outlet}`} onClick={() => go('restaurant', { id: f.rid })}>
                      <Dish food={f} size={84} />
                      <span className="t-h3 clamp2">{f.name}</span>
                      <span className="t-bodys c4">₹{f.price}</span>
                    </button>
                    <AddControl
                      small
                      dataWt={i === 0 ? 'again-add' : undefined}
                      qty={inCart(f.id)}
                      onAdd={() => dispatch({ type: 'ADD_ITEM', vertical: 'food', sourceId: f.rid, sourceName: f.outlet, item: { id: f.id, name: f.name, price: f.price, veg: f.veg } })}
                      onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: f.id })}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          <button className="textbtn" data-wt="home-prefs" onClick={() => go('addaPrefs')}>
            {DIET_LABEL[prefs.diet]}{prefs.allergies.length ? `, no ${prefs.allergies.join(', ').toLowerCase()}` : ''}. <u>Change preferences</u>
          </button>
        </div>
        <div style={{ height: count ? 84 : 12 }} />
      </div>
      {count > 0 && (
        <button className="cartbar" data-wt="home-cart" onClick={() => go('cart')}>
          <span>{count} item{count > 1 ? 's' : ''}, {state.cart.sourceName}</span><b>View cart <IcChevron size={16} stroke="#fff" /></b>
        </button>
      )}
    </div>
  );
}

/* ---------------- One screen: student check and preferences ---------------- */
export function AddaPrefs() {
  const { state, dispatch } = useStore();
  const first = !state.adda.prefsSet;
  const [p, setP] = useState(state.adda.prefs);
  const [hostelId, setHostel] = useState(state.hostelId);
  const [email, setEmail] = useState(state.email || DEMO_EMAIL);
  const [more, setMore] = useState(!first);
  const [err, setErr] = useState('');
  const [checking, setChecking] = useState(false);
  const flip = (a) => setP({ ...p, allergies: p.allergies.includes(a) ? p.allergies.filter((x) => x !== a) : [...p.allergies, a] });
  const save = () => dispatch({ type: 'ADDA_SAVE_PREFS', prefs: p, hostelId });
  const start = () => {
    const e = email.trim().toLowerCase();
    const domain = e.split('@')[1] || '';
    if (!/^[^@\s]+@[^@\s]+$/.test(e) || !(domain === CAMPUS.domain || domain.endsWith(`.${CAMPUS.domain}`) || /\.(ac\.in|edu|edu\.in)$/.test(domain))) {
      setErr(`Use your college email, like you@${CAMPUS.domain}`);
      return;
    }
    setChecking(true);
    setTimeout(() => { dispatch({ type: 'VERIFY', email: e }); save(); }, 1100);
  };

  if (checking) {
    return <div className="center" style={{ position: 'absolute', inset: 0, background: '#fff' }}><Loader label="Checking your student email" sub="Simulated" /></div>;
  }
  return (
    <Page
      title={first ? 'Set up Student Mode' : 'Preferences'}
      nav={false}
      foot={<button className="btn block lg" data-wt="prefs-save" onClick={first ? start : save}>{first ? 'Verify and start' : 'Save'}</button>}
    >
      {first && (
        <div className="adda-card">
          <label className="t-h2" htmlFor="student-email">College email</label>
          <input id="student-email" className="field" type="email" autoComplete="email" style={{ marginTop: 10 }} value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} />
          {err ? <div className="t-bodys c-red" role="alert" style={{ marginTop: 8 }}>{err}</div>
            : <div className="t-bodys c4 row gap2" style={{ marginTop: 8 }}><IcShield size={14} /> Free with Student Rewards</div>}
        </div>
      )}
      <div className="adda-card" data-wt="prefs-diet">
        <div className="t-h2">What do you eat?</div>
        <div className="chips" style={{ marginTop: 10 }}>{DIETS.map((d) => <button key={d.id} data-wt={`diet-${d.id}`} aria-pressed={p.diet === d.id} className={p.diet === d.id ? 'on' : ''} onClick={() => setP({ ...p, diet: d.id })}>{d.label}</button>)}</div>
        <div className="t-h2" style={{ marginTop: 20 }}>Any allergies?</div>
        <div className="chips" style={{ marginTop: 10 }}>{ALLERGENS.map((a) => <button key={a} aria-pressed={p.allergies.includes(a)} className={p.allergies.includes(a) ? 'on' : ''} onClick={() => flip(a)}>{a}</button>)}</div>
      </div>
      {!more ? (
        <button className="adda-card set-line" style={{ display: 'flex' }} data-wt="prefs-more" onClick={() => setMore(true)}>
          <span className="grow"><span className="t-h3" style={{ display: 'block' }}>{hostelById(hostelId).name}, home in {p.home || 'India'}</span><span className="t-bodys c4">Change hostel or home state</span></span>
          <IcChevron size={17} stroke="var(--ink-5)" />
        </button>
      ) : (
        <div className="adda-card">
          <div className="t-h2">Your hostel</div>
          <div className="t-bodys c4" style={{ marginTop: 2 }}>{DROP_POINTS[0].walkMins[hostelId]} min walk to the gate</div>
          <div className="chips" style={{ marginTop: 10 }}>{HOSTELS.map((h) => <button key={h.id} aria-pressed={hostelId === h.id} className={hostelId === h.id ? 'on' : ''} onClick={() => setHostel(h.id)}>{h.name}</button>)}</div>
          <label className="t-h2" htmlFor="home-state" style={{ display: 'block', marginTop: 20 }}>Where’s home?</label>
          <select id="home-state" className="pick-select" style={{ marginTop: 10 }} value={p.home} onChange={(e) => setP({ ...p, home: e.target.value })}>
            <option value="">Choose a state</option>
            {HOME_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      )}
    </Page>
  );
}

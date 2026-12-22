import React, { useState } from 'react';
import { useStore } from '../../store/store.jsx';
import TopVerticalHeader from '../../shell/TopVerticalHeader.jsx';
import { ALLERGENS, DEMO_EMAIL, DIETS, FOODS, HOME_STATES } from '../../data/adda.js';
import { CAMPUS, HOSTELS, DROP_POINTS, hostelById } from '../../data/campus.js';
import { suits } from '../../lib/adda.js';
import { fmtClock } from '../../lib/time.js';
import { IcSearch, IcCalendar, IcChevron, IcPin, IcUsers, IcCoffee, IcShield } from '../../components/Icons.jsx';
import { AddControl } from '../../components/UI.jsx';
import DishArt from '../../components/DishArt.jsx';
import Loader from '../../components/Loader.jsx';
import CalendarSheet from '../../components/CalendarSheet.jsx';
import { DayStrip, usePlan } from '../Plan.jsx';
import { Page } from './shared.jsx';
import { DabbaHero, DIET_LABEL } from './Dabba.jsx';

const AGAIN = ['d-s1', 'd-t4', 'd-th3', 'd-c1', 'd-w5'];
const MORE = [
  ['picks', 'Local picks', IcPin],
  ['surplus', 'Group deals', IcUsers],
  ['spaces', 'Study spots', IcCoffee],
];

/* ---------------- Student home: tonight, next lunch, order again ---------------- */
export default function AddaHome() {
  const { state, dispatch } = useStore();
  const { prefs } = state.adda;
  const go = (screen, params) => dispatch({ type: 'NAV', screen, params });
  const again = AGAIN.map((id) => FOODS.find((f) => f.id === id)).filter((f) => suits(f, prefs));
  const inCart = (id) => state.cart?.items.find((i) => i.id === id)?.qty;
  const count = state.cart?.items.reduce((a, i) => a + i.qty, 0) || 0;
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body has-nav">
        <TopVerticalHeader theme="adda" active="food">
          <div style={{ padding: '10px 14px 14px' }}>
            <button className="searchbar" style={{ width: '100%', height: 44, borderRadius: 12, border: 0, background: '#fff' }} onClick={() => go('search')}>
              <IcSearch size={17} stroke="var(--ink-4)" />
              <span className="grow t-bodys" style={{ textAlign: 'left', color: 'var(--ink-4)' }}>Search for a dish or restaurant</span>
            </button>
          </div>
        </TopVerticalHeader>

        <div className="adda-pad adda-stack">
          <DabbaHero />
          <NextBreak />

          {again.length > 0 && (
            <section data-wt="home-again">
              <h2 className="t-h2 home-h">Order again</h2>
              <div className="again">
                {again.map((f, i) => (
                  <div key={f.id}>
                    <button aria-label={`${f.name}, ${f.outlet}`} onClick={() => go('restaurant', { id: f.rid })}>
                      <DishArt kind={f.art} size={84} />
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

          <div className="more3">
            {MORE.map(([screen, label, Icon]) => (
              <button key={screen} data-wt={`home-${screen}`} onClick={() => go(screen)}><Icon size={23} stroke="var(--brand)" /><span>{label}</span></button>
            ))}
          </div>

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

/** The next planned lunch, or one tap to connect the calendar that finds it. */
function NextBreak() {
  const { dispatch } = useStore();
  const { plan, rows } = usePlan();
  const [cal, setCal] = useState(false);
  const plans = () => dispatch({ type: 'TAB', tab: 'adda', screen: 'plan' });
  const next = rows.find((r) => r.on);
  if (!plan.timetable) {
    return (
      <>
        <div className="adda-card">
          <DayStrip />
          <div className="row gap3" style={{ marginTop: 14 }}>
            <div className="grow"><div className="t-h2">Lunch between classes</div><div className="t-bodys c4" style={{ marginTop: 2 }}>We’ll find your breaks for you.</div></div>
            <button className="btn sm" data-wt="home-connect" onClick={() => setCal(true)}><IcCalendar size={15} /> Connect</button>
          </div>
        </div>
        <CalendarSheet open={cal} onClose={() => setCal(false)} onManual={plans} onDone={plans} />
      </>
    );
  }
  return (
    <button className="adda-card set-line" style={{ display: 'flex' }} data-wt="home-plan" onClick={plans}>
      {next ? <DishArt kind={next.food.art} size={52} /> : <IcCalendar size={24} stroke="var(--brand)" />}
      <span className="grow" style={{ minWidth: 0 }}>
        <span className="t-h2" style={{ display: 'block' }}>{next ? `${next.day}, ${fmtClock(next.slot.time)}` : 'No meals planned'}</span>
        <span className="t-bodys c4 ell" style={{ display: 'block' }}>{next ? `${next.food.name}${next.slot.after ? `, after ${next.slot.after}` : ''}` : 'Open Plan to add one'}</span>
      </span>
      <span className={`pill ${plan.paid != null ? 'ok' : 'brand'}`}>{!next ? 'Plan' : plan.paid != null ? 'Booked' : 'Review'}</span>
    </button>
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
  const claimed = state.adda.dabba.phase !== 'open';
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
    return <div className="center" style={{ position: 'absolute', inset: 0, background: '#fff' }}><Loader label="Checking your student email" sub="Student Rewards, simulated for the demo" /></div>;
  }
  return (
    <Page
      title={first ? 'Student mode' : 'Preferences'}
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
          <span className="grow"><span className="t-h3" style={{ display: 'block' }}>{hostelById(hostelId).name}, pick up at {DROP_POINTS[0].name}</span><span className="t-bodys c4">Change hostel or add your home state</span></span>
          <IcChevron size={17} stroke="var(--ink-5)" />
        </button>
      ) : (
        <div className="adda-card">
          <div className="t-h2">Your hostel</div>
          <div className="t-bodys c4" style={{ marginTop: 2 }}>{DROP_POINTS[0].walkMins[hostelId]} min walk to {DROP_POINTS[0].name}</div>
          <div className="chips" style={{ marginTop: 10 }}>{HOSTELS.map((h) => <button key={h.id} aria-pressed={hostelId === h.id} className={hostelId === h.id ? 'on' : ''} onClick={() => setHostel(h.id)}>{h.name}</button>)}</div>
          <label className="t-h2" htmlFor="home-state" style={{ display: 'block', marginTop: 20 }}>Where’s home?</label>
          <select id="home-state" className="pick-select" style={{ marginTop: 10 }} value={p.home} onChange={(e) => setP({ ...p, home: e.target.value })}>
            <option value="">Choose a state</option>
            {HOME_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      )}
      {claimed && <div className="t-bodys c4">Changes apply from your next Dabba. Tonight’s is already packed.</div>}
    </Page>
  );
}

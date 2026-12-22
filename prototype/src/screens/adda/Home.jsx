import React, { useState } from 'react';
import { useStore } from '../../store/store.jsx';
import TopVerticalHeader from '../../shell/TopVerticalHeader.jsx';
import { DIETS, ALLERGENS, HOME_STATES, GULLAK_PER_ORDER, GULLAK_DAY } from '../../data/adda.js';
import { HOSTELS, DROP_POINTS } from '../../data/campus.js';
import { IcSearch, IcChevron, IcUsers, IcWallet, IcPin, IcStore, IcSlider, HubMark } from '../../components/Icons.jsx';
import { Page } from './shared.jsx';
import { AutoClaim, DabbaHero, DIET_LABEL } from './Dabba.jsx';

/* ---------------- Home (Tonight) ---------------- */
export default function AddaHome() {
  const { state, dispatch } = useStore();
  const { gang, gullak, prefs, dabba, broke } = state.adda;
  const go = (screen, params) => dispatch({ type: 'NAV', screen, params });
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body has-nav">
        <TopVerticalHeader theme="adda" active="food">
          <div style={{ padding: '10px 14px 14px' }}>
            <button className="searchbar" style={{ width: '100%', height: 44, borderRadius: 12, border: 0, background: '#fff' }} onClick={() => go('search')}>
              <IcSearch size={17} stroke="var(--ink-4)" />
              <span className="grow t-bodys" style={{ textAlign: 'left', color: 'var(--ink-4)' }}>Search food near campus</span>
            </button>
          </div>
        </TopVerticalHeader>

        <div className="adda-pad adda-stack">
          <DabbaHero />
          {dabba.phase === 'open' && <AutoClaim />}

          <div className="adda-card" style={{ padding: '4px 16px' }}>
            <Line wt="home-gang" Icon={IcUsers} title={gang.phase === 'live' ? 'Your Gang is ordering' : 'Order with your Gang'} sub={gang.phase === 'live' ? `${gang.members.length} in, Wok & Box` : 'One cart, and we track who owes whom'} onClick={() => go('gang')} />
            <Line Icon={IcWallet} title={broke.on ? 'Broke Mode is on' : 'Gullak'} sub={broke.on ? `₹${Math.floor(broke.amount / Math.max(1, broke.days))} a day for ${broke.days} days` : `₹${gullak.coins * GULLAK_PER_ORDER} saved, opens on the ${GULLAK_DAY}nd`} onClick={() => go('money', { tab: broke.on ? 'broke' : 'gullak' })} />
            <Line Icon={IcPin} title="Local Picks" sub="Dishes rated by people who know Pilani" onClick={() => go('picks')} last />
          </div>

          <div className="adda-card" style={{ padding: '4px 16px' }}>
            <Line Icon={IcSlider} title="Preferences" sub={`${DIET_LABEL[prefs.diet]}${prefs.allergies.length ? `, no ${prefs.allergies.join(', ').toLowerCase()}` : ''}`} onClick={() => go('addaPrefs')} />
            <Line Icon={(p) => <HubMark size={p.size} color="var(--ink-3)" />} title="Batch, Ahead and Spaces" sub="The rest of Student Hub" onClick={() => dispatch({ type: 'TAB', tab: 'hub' })} />
            <Line wt="home-backstage" Icon={IcStore} title="Behind the scenes" sub="Outlet, rider and Swiggy screens" onClick={() => go('backstage')} last />
          </div>
          {dabba.phase === 'open' && !dabba.showNone && (
            <button className="t-bodys c4" style={{ minHeight: 44, textDecoration: 'underline' }} onClick={() => { dispatch({ type: 'ADDA_SHOW_NONE', on: true }); document.querySelector('[data-screen="adda"] .body')?.scrollTo({ top: 0, behavior: 'smooth' }); }}>Demo: show a night with no bag</button>
          )}
        </div>
        <div className="sp4" />
      </div>
    </div>
  );
}

function Line({ Icon, title, sub, onClick, last, wt }) {
  return (
    <button className="set-line" data-wt={wt} onClick={onClick} style={{ padding: '14px 0', borderBottom: last ? 0 : '1px solid var(--line-2)' }}>
      <span className="center" style={{ width: 26, flex: 'none' }}><Icon size={22} stroke="var(--ink-3)" /></span>
      <span className="grow"><span className="t-h3" style={{ display: 'block' }}>{title}</span><span className="t-bodys c4 ell" style={{ display: 'block', marginTop: 1 }}>{sub}</span></span>
      <IcChevron size={17} stroke="var(--ink-6)" />
    </button>
  );
}

/* ---------------- Preferences ---------------- */
export function AddaPrefs() {
  const { state, dispatch } = useStore();
  const [p, setP] = useState(state.adda.prefs);
  const [hostelId, setHostel] = useState(state.hostelId);
  const claimed = state.adda.dabba.phase !== 'open';
  const flip = (a) => setP({ ...p, allergies: p.allergies.includes(a) ? p.allergies.filter((x) => x !== a) : [...p.allergies, a] });
  return (
    <Page
      title={state.adda.prefsSet ? 'Preferences' : 'Set up Adda'}
      nav={false}
      foot={<button className="btn block lg" data-wt="prefs-save" onClick={() => dispatch({ type: 'ADDA_SAVE_PREFS', prefs: p, hostelId })}>{state.adda.prefsSet ? 'Save' : 'Turn on Adda'}</button>}
    >
      <Group title="What do you eat?" wt="prefs-diet">
        <div className="chips">{DIETS.map((d) => <button key={d.id} data-wt={`diet-${d.id}`} aria-pressed={p.diet === d.id} className={p.diet === d.id ? 'on' : ''} onClick={() => setP({ ...p, diet: d.id })}>{d.label}</button>)}</div>
      </Group>
      <Group title="Any allergies?" sub="We’ll never match you with food that lists these.">
        <div className="chips">{ALLERGENS.map((a) => <button key={a} aria-pressed={p.allergies.includes(a)} className={p.allergies.includes(a) ? 'on' : ''} onClick={() => flip(a)}>{a}</button>)}</div>
      </Group>
      <Group title="Your hostel" sub={`Pick up at Main Gate, ${DROP_POINTS[0].walkMins[hostelId]} min walk`}>
        <div className="chips">{HOSTELS.map((h) => <button key={h.id} aria-pressed={hostelId === h.id} className={hostelId === h.id ? 'on' : ''} onClick={() => setHostel(h.id)}>{h.name}</button>)}</div>
      </Group>
      <Group title="Where’s home?" sub="For food that tastes like it.">
        <select className="pick-select" aria-label="Home state" value={p.home} onChange={(e) => setP({ ...p, home: e.target.value })}>
          <option value="">Choose a state</option>
          {HOME_STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Group>
      {claimed && <div className="t-bodys c4">Changes apply from your next Dabba. Tonight’s is already packed.</div>}
    </Page>
  );
}

const Group = ({ title, sub, children, wt }) => (
  <div className="adda-card" data-wt={wt}>
    <div className="t-h2">{title}</div>
    {sub && <div className="t-bodys c4" style={{ marginTop: 2 }}>{sub}</div>}
    <div style={{ marginTop: 12 }}>{children}</div>
  </div>
);

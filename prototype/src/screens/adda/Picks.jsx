import React, { useState } from 'react';
import { useStore } from '../../store/store.jsx';
import { FOODS, HOME_TASTE, LOCAL_STATE, PICKS, STARTER, foodById } from '../../data/adda.js';
import { suits } from '../../lib/adda.js';
import { Callout } from '../../components/UI.jsx';
import DishArt from '../../components/DishArt.jsx';
import { Page, Stars } from './shared.jsx';

export default function Picks() {
  const { state, dispatch } = useStore();
  const { prefs, picks } = state.adda;
  const local = prefs.home === LOCAL_STATE;
  const [tab, setTab] = useState(local ? 'all' : 'new');
  const ok = PICKS.filter((x) => suits(x, prefs));
  const list = tab === 'new' ? STARTER.map((id) => ok.find((x) => x.id === id)).filter(Boolean) : [...ok].sort((a, b) => b.local - a.local);
  const taste = foodById(HOME_TASTE[prefs.home]);
  const done = list.filter((x) => picks.tried.includes(x.id)).length;
  const toggle = (l, id) => dispatch({ type: 'ADDA_PICK', list: l, id });

  return (
    <Page title="Local Picks" sub="Rated by students who know Pilani">
      <div className="seg" style={{ background: '#e4e5ea' }}>
        <button className={tab === 'new' ? 'on' : ''} data-wt="picks-new" onClick={() => setTab('new')}>New here?</button>
        <button className={tab === 'all' ? 'on' : ''} data-wt="picks-all" onClick={() => setTab('all')}>All picks</button>
      </div>
      {tab === 'new' && list.length > 0 && (
        <div className="adda-card" data-wt="picks-starter">
          <div className="t-h1">Your first {list.length} in Pilani</div>
          <div className="t-body c4" style={{ marginTop: 4 }}>Start at the top. {done ? `${done} of ${list.length} tried.` : 'Tick them off as you go.'}</div>
        </div>
      )}
      {tab === 'new' && taste && suits(taste, prefs) && (
        <button className="adda-card row gap3" style={{ display: 'flex' }} onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: taste.rid } })}>
          <DishArt kind={taste.art} size={56} />
          <span className="grow"><span className="t-bodys c4" style={{ display: 'block' }}>Missing {prefs.home}?</span><span className="t-h3">{taste.name}, {taste.outlet}</span></span>
        </button>
      )}
      {!list.length && <Callout>No picks match your preferences yet.</Callout>}
      {list.map((x, i) => {
        const tried = picks.tried.includes(x.id);
        const asked = picks.asked.includes(x.id);
        const food = x.foodId && FOODS.find((f) => f.id === x.foodId);
        return (
          <div key={x.id} className="adda-card">
            <div className="row gap3" style={{ alignItems: 'flex-start' }}>
              <DishArt kind={x.art} size={84} />
              <div className="grow">
                <div className="t-h2">{tab === 'new' ? `${i + 1}. ` : ''}{x.name}</div>
                <div className="t-bodys c4">{x.place}</div>
                <div className="t-bodys c3" style={{ marginTop: 6 }}><b className="c1">{x.local}★ from locals</b>, {x.all}★ from everyone</div>
              </div>
            </div>
            <div className="t-body c2" style={{ marginTop: 12 }}>“{x.tip}” <span className="c4">{x.by}</span></div>
            <div className="row gap2" style={{ marginTop: 13 }}>
              {food
                ? <button className="btn sm grow" onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: food.rid } })}>Order</button>
                : <button className="btn soft sm grow" aria-pressed={asked} onClick={() => toggle('asked', x.id)}>{asked ? 'We’ll ask them to join' : 'Not on Swiggy. Ask for it'}</button>}
              <button className={`btn sm grow ${tried ? 'green' : 'ghost-dark'}`} aria-pressed={tried} onClick={() => toggle('tried', x.id)}>{tried ? '✓ Tried it' : 'Tried it'}</button>
            </div>
            {local && (
              <div className="row-b" style={{ marginTop: 10 }}><span className="t-bodys c4">You’re local. Rate it</span><Stars value={picks.rated[x.id] || 0} onRate={(n) => dispatch({ type: 'ADDA_PICK_RATE', id: x.id, rating: n })} /></div>
            )}
          </div>
        );
      })}
    </Page>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../../store/store.jsx';
import { findOutlets, liveStatus, outletMenu, saveLive, savedAt } from '../../lib/swiggy.js';
import { CAMPUS } from '../../data/campus.js';
import { assetUrl, hasPhoto } from '../../data/media.js';
import FoodTile from '../../components/FoodTile.jsx';
import { AddControl, Callout, Veg } from '../../components/UI.jsx';
import { IcSearch, IcChevron, IcPin } from '../../components/Icons.jsx';
import Loader from '../../components/Loader.jsx';
import { Page } from './shared.jsx';

const TRY = ['Rolls', 'Bakery', 'Momos', 'Coffee'];

/** Swiggy's required credit, shown only next to its real data. */
const Powered = ({ source }) => source !== 'sample' && (
  <div className="powered"><img src={assetUrl('/images/swiggy-logo.png')} alt="" width="26" height="26" /> Powered by Swiggy{source === 'saved' && savedAt ? <span>, saved on {savedAt}</span> : null}</div>
);
const Photo = ({ src, seed, size }) => {
  const [bad, setBad] = useState(false);
  return src && !bad
    ? <img src={src} alt="" width={size} height={size} loading="lazy" onError={() => setBad(true)} style={{ width: size, height: size, borderRadius: 14, objectFit: 'cover', flex: 'none' }} />
    : <FoodTile seed={seed} size={size} radius={14} />;
};

export default function Nearby() {
  const { dispatch } = useStore();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(null);
  const [res, setRes] = useState({ source: 'sample', list: null });
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const turn = useRef(0);

  useEffect(() => { liveStatus().then(setStatus); }, []);
  useEffect(() => {
    if (!status) return undefined;
    const mine = ++turn.current;
    const t = setTimeout(async () => {
      setErr('');
      if (status.signedIn) setRes((r) => ({ ...r, list: null }));
      try {
        const r = await findOutlets(q, status.signedIn);
        if (mine === turn.current) { setRes(r); dispatch({ type: 'SOURCE', screen: 'nearby', source: r.source }); }
      } catch (e) {
        if (mine !== turn.current) return;
        if (e.status === 401) setStatus({ ...status, signedIn: false }); else { setErr(e.message); setRes({ source: 'live', list: [] }); }
      }
    }, status.signedIn && q ? 450 : 0);
    return () => clearTimeout(t);
  }, [q, status, dispatch]);

  const keep = async () => { try { const s = await saveLive(); setNote(`Saved ${s.searches} searches and ${s.menus} menus as a backup.`); } catch (e) { setNote(e.message); } };
  return (
    <Page title="Near you" sub={CAMPUS.city}>
      <label className="searchbar near-search" data-wt="near-search"><IcSearch size={18} stroke="var(--ink-4)" /><input aria-label="Search outlets" placeholder="Search outlets or food" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <div className="chips">{TRY.map((x) => <button key={x} className={q === x ? 'on' : ''} aria-pressed={q === x} data-wt={`try-${x.toLowerCase()}`} onClick={() => setQ(q === x ? '' : x)}>{x}</button>)}</div>
      {status?.live && !status.signedIn && <a className="btn block" data-wt="live-login" href="/live/login">Sign in to Swiggy for live results</a>}
      {err && <Callout tone="amber" title="Live search didn’t work">{err}</Callout>}
      {!res.list ? <div className="center" style={{ padding: 48 }}><Loader label="Looking around Cyberpark" /></div> : (
        <div className="adda-card near-list" data-wt="near-list">
          {res.source === 'sample' && res.list.length > 0 && <div className="t-bodys c3" style={{ paddingTop: 12 }}>Rated by students who know the city</div>}
          {!res.list.length && !err && <div className="t-body c3" style={{ padding: '14px 0' }}>Nothing found for “{q}”. Try another word.</div>}
          {res.list.map((o, i) => (
            <button key={o.id} className="near-row" data-wt={i === 0 ? 'near-first' : undefined} onClick={() => dispatch({ type: 'NAV', screen: 'outlet', params: { id: o.id, name: o.name, sample: res.source === 'sample' } })}>
              <Photo src={o.image} seed={o.id} size={64} />
              <span className="grow">
                <span className="t-h3 ell">{o.name}</span>
                <span className="t-bodys c4 ell">{[o.cuisines.slice(0, 2).join(', '), o.area].filter(Boolean).join(' in ')}</span>
                <span className="t-bodys c3">{[o.rating && `${o.rating}★`, o.mins && `${o.mins} min`, o.km && `${o.km} km`].filter(Boolean).join(', ')}{o.open ? '' : ', closed now'}</span>
              </span>
              <IcChevron size={17} stroke="var(--ink-5)" />
            </button>
          ))}
        </div>
      )}
      {res.list?.length > 0 && <Powered source={res.source} />}
      {res.source === 'live' && res.list?.length > 0 && <button className="btn soft block" data-wt="live-save" onClick={keep}>Demo: save these as a backup</button>}
      {note && <div className="t-bodys c3 ta-c" role="status">{note}</div>}
      <button className="adda-card set-line" style={{ display: 'flex' }} data-wt="near-picks" onClick={() => dispatch({ type: 'NAV', screen: 'picks' })}>
        <IcPin size={22} stroke="var(--brand)" /><span className="grow t-h3">Dishes locals swear by</span><IcChevron size={17} stroke="var(--ink-5)" />
      </button>
    </Page>
  );
}

/* ---------------- One outlet's menu ---------------- */
export function Outlet({ id, name, sample }) {
  const { state, dispatch } = useStore();
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const s = sample ? { signedIn: false } : await liveStatus();
        const r = await outletMenu(id, sample, s.signedIn);
        if (on) { setRes(r); dispatch({ type: 'SOURCE', screen: 'outlet', source: r.source }); }
      } catch (e) { if (on) { setErr(e.message); setRes({ source: 'live', menu: [] }); } }
    })();
    return () => { on = false; };
  }, [id, sample, dispatch]);
  const real = res && res.source !== 'sample';
  const chosen = state.adda.outlet?.id === id;
  const qty = (x) => state.cart?.items.find((i) => i.id === x)?.qty || 0;
  const count = state.cart?.items.reduce((a, i) => a + i.qty, 0) || 0;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Page title={name}>
        {err && <Callout tone="amber" title="The menu didn’t load">{err}</Callout>}
        {!res && <div className="center" style={{ padding: 48 }}><Loader label="Getting the menu" /></div>}
        {res && !err && !res.menu.length && <Callout>No menu to show for this outlet.</Callout>}
        {res?.menu.map((s, n) => (
          <div key={s.title + n} className="adda-card" data-wt={n === 0 ? 'outlet-menu' : undefined}>
            <div className="t-h2" style={{ marginBottom: 4 }}>{s.title}</div>
            {s.items.map((x, k) => (
              <div key={x.id} className="row gap3 menu-row">
                {(x.image || hasPhoto(x.id)) && <Photo src={x.image} seed={x.id} size={56} />}
                <div className="grow"><div className="row gap2">{x.veg != null && <Veg veg={x.veg} size={12} />}<span className="t-h3">{x.name}</span></div><div className="t-bodys c3">{x.price != null ? `₹${x.price}` : 'Price at checkout'}{x.stock ? '' : ', sold out'}</div></div>
                {!real && <AddControl small dataWt={n === 0 && k === 0 ? 'outlet-first-add' : undefined} qty={qty(x.id)} onAdd={() => dispatch({ type: 'ADD_ITEM', vertical: 'food', sourceId: id, sourceName: name, item: { id: x.id, name: x.name, price: x.price, veg: x.veg } })} onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: x.id })} />}
              </div>
            ))}
          </div>
        ))}
        {real && res.menu.length > 0 && (
          <>
            <Powered source={res.source} />
            <div className="t-bodys c3 ta-c">Browsing only. This concept can’t place a real order.</div>
            <button className="btn soft block" aria-pressed={chosen} onClick={() => dispatch({ type: 'ADDA_OUTLET', outlet: chosen ? null : { id, name } })}>{chosen ? '✓ Shown as the Potli’s maker. Undo' : 'Demo: show as the Potli’s maker'}</button>
          </>
        )}
        <div style={{ height: count && !real ? 70 : 0 }} />
      </Page>
      {count > 0 && !real && <button className="cartbar" data-wt="outlet-cart" onClick={() => dispatch({ type: 'NAV', screen: 'cart' })}><span>{count} item{count > 1 ? 's' : ''}, {state.cart.sourceName}</span><b>View cart <IcChevron size={16} stroke="#fff" /></b></button>}
    </div>
  );
}

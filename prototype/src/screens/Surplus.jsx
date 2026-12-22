import React, { useEffect, useState } from 'react';
import { useStore, cartCount } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { inr } from '../lib/pricing.js';
import { fmtClock } from '../lib/time.js';
import FoodTile, { PackTile } from '../components/FoodTile.jsx';
import { CartBar } from './Food.jsx';
import { AppBar, SecTitle, Bar, AddControl } from '../components/UI.jsx';

export default function Surplus({ tab: initialTab = 'unlocks' }) {
  const { state } = useStore();
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    mcp('im', 'surplus.list_bulk_unlocks', { hostelId: state.hostelId });
    mcp('im', 'surplus.list_flash', { storeId: 'ds-cyberpark-1' });
    // eslint-disable-next-line
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title="Group deals" sub="From Instamart" />

        <div style={{ background: '#fff', padding: '12px 16px', borderBottom: '1px solid var(--line-2)' }}>
          <div className="seg">
            <button data-wt="surplus-tab-unlocks" className={tab === 'unlocks' ? 'on' : ''} onClick={() => setTab('unlocks')}>Buy together</button>
            <button data-wt="surplus-tab-flash" className={tab === 'flash' ? 'on' : ''} onClick={() => setTab('flash')}>Flash deals</button>
          </div>

          <div
            data-wt="surplus-rule-bar"
            className="row-b"
            style={{
              marginTop: 10,
              padding: '8px 10px',
              borderRadius: 10,
              background: 'var(--surface-2)',
            }}
          >
            <span className="t-caps c3" style={{ fontWeight: 600 }}>
              {tab === 'unlocks'
                ? 'Pay MRP now. If enough people join, you get the difference back.'
                : 'Sealed items from one nearby dark store.'}
            </span>
          </div>
        </div>

        {tab === 'unlocks' && <BulkUnlocks />}
        {tab === 'flash' && <FlashSurplus />}

        <div className="sp8" />
      </div>

      {cartCount(state.cart) > 0 && <CartBar />}

    </div>
  );
}

/* ================= 1. Hostel Bulk Unlocks (Instamart) ================= */
function BulkUnlocks() {
  const { state, dispatch } = useStore();
  const [notifySet, setNotifySet] = useState({});
  return (
    <div style={{ background: '#fff', padding: '14px 16px 18px' }}>
      <SecTitle
        right={
          state.brCredits > 0 ? (
            <span className="pill ok" style={{ fontWeight: 800 }}>
              {inr(state.brCredits)} credits
            </span>
          ) : null
        }
      >
        Your hostel is buying
      </SecTitle>

      <div className="col gap3">
        {state.unlocks.map((u, idx) => {
          const hit = u.joined >= u.needed;
          const pct = Math.min(100, (u.joined / u.needed) * 100);
          const left = Math.max(0, u.needed - u.joined);
          const gapCredit = Math.max(0, u.mrp - u.unlockPrice);
          const estTime = u.estFill || '30-40 min';
          const watching = Boolean(notifySet[u.id]);
          const inCartQty = state.cart?.items.find((i) => i.id === u.productId)?.qty || 0;
          return (
            <div key={u.id} className="card-flat" style={{ padding: 14, borderColor: hit || u.youIn ? 'var(--ok)' : undefined }}>
              <div className="row gap3" style={{ alignItems: 'center' }}>
                <PackTile
                  seed={u.productId}
                  src={u.image}
                  hue={u.hue}
                  size={68}
                  contain
                  style={{ border: '1px solid var(--line-2)', background: '#f8f9fb', padding: 4 }}
                />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="t-h3 ell">{u.title}</div>
                  <div className="t-caps c5" style={{ marginTop: 2 }}>{u.pack}, {u.hostelName}</div>
                  <div className="row gap2 wrap" style={{ marginTop: 5, alignItems: 'center' }}>
                    <span className="t-h3 c2">{inr(u.mrp)} now</span>
                    <span className="pill ok" style={{ fontWeight: 700 }}>
                      {inr(gapCredit)} back when it fills
                    </span>
                  </div>
                </div>
              </div>

              <div className="sp3" />
              <Bar pct={pct} tone={hit ? 'ok' : ''} />
              <div className="row-b" style={{ marginTop: 7 }}>
                <span className="t-bodys c3">
                  {u.joined} of {u.needed} joined
                </span>
                <span className="t-bodys c4">
                  About {estTime} to go
                </span>
              </div>


              <div className="row gap2" style={{ marginTop: 11 }}>
                <button
                  data-wt={idx === 0 ? 'unlock-buy-first' : undefined}
                  className={`btn sm ${u.youIn || inCartQty > 0 ? 'ghost-dark' : ''}`}
                  style={{ flex: 1 }}
                  disabled={u.youIn}
                  onClick={() => {
                    dispatch({
                      type: 'ADD_ITEM',
                      vertical: 'instamart',
                      sourceId: 'ds-cyberpark-1',
                      sourceName: 'Instamart · Cyber City',
                      item: {
                        id: u.productId,
                        name: u.title,
                        price: u.mrp,
                        mrp: u.mrp,
                        unlockPrice: u.unlockPrice,
                        bulkUnlockId: u.id,
                        estFill: estTime,
                        leftCount: left,
                        veg: true,
                        hue: u.hue,
                      },
                    });
                  }}
                >
                  {u.youIn
                    ? 'Joined'
                    : inCartQty > 0
                      ? `In cart (${inCartQty})`
                      : `Join for ${inr(u.mrp)}`}
                </button>
                <button
                  data-wt={idx === 0 ? 'unlock-notify-first' : undefined}
                  className={`btn sm ${watching ? '' : 'ghost-dark'}`}
                  style={{ padding: '0 12px' }}
                  onClick={() => {
                    const next = !watching;
                    setNotifySet((prev) => ({ ...prev, [u.id]: next }));
                    if (next) {
                      dispatch({
                        type: 'TOAST',
                        toast: {
                          kind: 'ok',
                          title: `We’ll tell you at ${inr(u.unlockPrice)}`,
                          body: `${left} more to go for ${u.title}.`,
                        },
                      });
                    }
                  }}
                >
                  {watching ? '✓ We’ll tell you' : `Tell me at ${inr(u.unlockPrice)}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= 2. Dark-store Flash Surplus ================= */
function FlashSurplus() {
  const { state, dispatch } = useStore();
  const total = state.flash.reduce((a, f) => a + f.left, 0);

  return (
    <div style={{ background: '#fff', padding: '14px 16px 18px' }}>
      <SecTitle sub={`${total} sealed items, near best-before`}>Instamart flash sale</SecTitle>

      <div className="col gap2">
        {state.flash.map((f, idx) => {
          const bestBefore = state.simMins + f.bestBeforeHrs * 60;
          const qty = state.cart?.items.find((i) => i.id === f.productId)?.qty || 0;
          return (
            <div key={f.id} className="card-flat row gap3" style={{ padding: 12, alignItems: 'center' }}>
              <PackTile
                seed={f.productId}
                src={f.image}
                hue={f.hue}
                size={64}
                style={{ border: '1px solid var(--line-2)', background: '#f8f9fb' }}
              />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="t-h3 ell">{f.title}</div>
                <div className="t-caps c5">{f.pack}</div>
                <div className="row gap2" style={{ marginTop: 4 }}>
                  <span className="t-h3 c2">{inr(f.price)}</span>
                  <span className="t-caps c5 strike">{inr(f.mrp)}</span>
                </div>
                <div className="t-caps c-amber" style={{ marginTop: 3 }}>
                  Best before {fmtClock(bestBefore)} · {f.left} left
                </div>
              </div>
              <AddControl
                small
                dataWt={idx === 0 ? 'flash-add-first' : undefined}
                qty={qty}
                onAdd={() =>
                  dispatch({
                    type: 'ADD_ITEM', vertical: 'instamart', sourceId: 'ds-cyberpark-1', sourceName: 'Instamart · Cyber City',
                    item: { id: f.productId, name: f.title, price: f.price, veg: true, hue: f.hue, flashSurplus: true },
                  })
                }
                onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: f.productId })}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { useStore, cartTotal } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { buildBill, inr } from '../lib/pricing.js';
import { fmtClock } from '../lib/time.js';
import { bestBatch } from '../lib/batchEngine.js';
import { foodById } from '../data/adda.js';
import DishArt from '../components/DishArt.jsx';
import { DROP_POINTS } from '../data/campus.js';
import FoodTile from '../components/FoodTile.jsx';
import { AppBar, Veg, AddControl, BillRow, Sheet } from '../components/UI.jsx';
import { IcChevron, IcPercent, IcWallet } from '../components/Icons.jsx';
import { Toggle } from './adda/shared.jsx';

const COUPONS = [
  { code: 'STUDENT50', label: '50% off up to ₹100', min: 149, calc: (t) => Math.min(100, Math.round(t * 0.5)) },
  { code: 'SWIGGYIT', label: 'Flat ₹40 off', min: 199, calc: () => 40 },
  { code: 'CAMPUS25', label: 'Flat ₹25 off', min: 99, calc: () => 25 },
];

const TIPS = [0, 20, 30, 50];

/**
 * Cart and bill on one page, the way Swiggy does it. For students the cheapest
 * shared delivery is already chosen; ordering alone is one tap away. What the
 * total says here is exactly what gets charged.
 */
export default function Cart() {
  const { state, dispatch } = useStore();
  const [couponSheet, setCouponSheet] = useState(false);
  const [alone, setAlone] = useState(false);
  const [useMoney, setUseMoney] = useState(false);
  const [tip, setTip] = useState(0);

  const cart = state.cart;
  const total = cartTotal(cart);
  const vertical = cart?.vertical || 'food';
  const pool = Boolean(cart?.items.some((i) => i.bulkUnlockId));
  const deal = vertical === 'instamart' && Boolean(cart?.items.some((i) => i.bulkUnlockId || i.flashSurplus));
  const batch = useMemo(
    () => (cart && state.verified && !pool ? bestBatch({ cart, total, batches: state.batches }) : null),
    [cart, total, state.verified, state.batches, pool],
  );

  if (!cart?.items.length) {
    return (
      <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
        <div className="body pad-status">
          <AppBar title="Cart" />
          <div className="center col gap3" style={{ padding: '80px 30px', textAlign: 'center' }}>
            <div className="t-h2">Your cart is empty</div>
            <button className="btn" onClick={() => dispatch({ type: 'TAB', tab: 'food' })}>Find something to eat</button>
          </div>
        </div>
      </div>
    );
  }

  const coupon = state.appliedCoupon;
  const couponSaving = coupon && total >= coupon.min ? coupon.calc(total) : 0;
  const credits = deal ? Math.min(state.brCredits, 40) : vertical === 'food' && state.verified ? Math.min(state.batchCredits, 30) : 0;

  const price = (shared) => {
    const b = buildBill({
      itemTotal: total,
      mode: shared ? 'batch' : 'solo',
      orderCount: shared ? batch.orderCount + 1 : 1,
      pickupClusters: batch?.pickupClusters || 1,
      swiggyMoneyApplied: useMoney ? Math.min(state.swiggyMoney, 40) : 0,
      tip,
    });
    const off = couponSaving + credits;
    return {
      ...b,
      couponSaving,
      batchCreditsApplied: deal ? 0 : credits,
      brCreditsApplied: deal ? credits : 0,
      payable: Math.max(0, b.payable - off),
      totalSaving: b.totalSaving + off,
    };
  };
  const shared = Boolean(batch) && !alone;
  const bill = price(shared);
  const soloAt = state.simMins + 32;
  const sharedAt = batch ? state.simMins + batch.secondsLeft / 60 + 28 : 0;

  const pay = async () => {
    if (shared) {
      if (!batch.isExisting) {
        dispatch({
          type: 'START_BATCH',
          id: batch.id,
          spec: {
            cap: batch.cap, timerMins: batch.timerTotalS / 60, vertical, sourceId: cart.sourceId, sourceName: cart.sourceName,
            dropPointId: DROP_POINTS[0].id, seedValue: batch.value, seedCount: batch.orderCount, seedSecondsLeft: batch.secondsLeft,
          },
        });
      }
      mcp('food', 'batch.join', { batchId: batch.id });
    }
    dispatch({ type: 'NAV', screen: 'payment', params: { bill, mode: shared ? 'batch' : 'solo', batchId: shared ? batch.id : null, kind: vertical } });
  };

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status" style={{ paddingBottom: 120 }}>
        <AppBar title={cart.sourceName} sub={`Pick up at ${DROP_POINTS[0].name}`} />

        <div className="sec">
          {cart.items.map((i) => (
            <div key={i.id} className="row gap3" style={{ padding: '10px 0' }}>
              {foodById(i.id) ? <DishArt kind={foodById(i.id).art} size={46} /> : <FoodTile seed={i.id} size={46} radius={10} />}
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="row gap2"><Veg veg={i.veg} size={12} /><span className="t-h3 clamp2">{i.name}</span></div>
                {i.bulkUnlockId && i.unlockPrice && (
                  <div className="t-bodys c4" style={{ marginTop: 2 }}>{inr(i.price - i.unlockPrice)} back if enough people join</div>
                )}
              </div>
              <AddControl
                small
                qty={i.qty}
                onAdd={() => dispatch({ type: 'ADD_ITEM', vertical, sourceId: cart.sourceId, sourceName: cart.sourceName, item: i })}
                onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: i.id })}
              />
              <div className="t-h3 tnum" style={{ width: 52, textAlign: 'right' }}>{inr(i.price * i.qty)}</div>
            </div>
          ))}
        </div>

        {batch && (
          <div className="sec" role="radiogroup" aria-label="Delivery" data-wt="cart-ways">
            <div className="t-h2" style={{ marginBottom: 12 }}>Delivery</div>
            <button className="way" role="radio" aria-checked={shared} data-wt="way-batch" onClick={() => setAlone(false)}>
              <span className="dot" />
              <span className="grow"><span className="t-h3" style={{ display: 'block' }}>Batch, around {fmtClock(sharedAt)}</span><span className="t-bodys c4">One rider, {batch.orderCount + 1} orders. You save {inr(price(true).feeSaving)}</span></span>
              <b className="t-h2">{inr(price(true).fee)}</b>
            </button>
            <button className="way" role="radio" aria-checked={!shared} data-wt="way-solo" onClick={() => setAlone(true)}>
              <span className="dot" />
              <span className="grow"><span className="t-h3" style={{ display: 'block' }}>On its own, around {fmtClock(soloAt)}</span><span className="t-bodys c4">Leaves as soon as it’s ready</span></span>
              <b className="t-h2">{inr(price(false).fee)}</b>
            </button>
          </div>
        )}

        <div className="sec">
          <div className="row-b">
            <button className="row gap3 grow" style={{ textAlign: 'left', minHeight: 44 }} onClick={() => setCouponSheet(true)}>
              <IcPercent size={20} stroke="var(--brand)" />
              <span className="grow t-h3">{couponSaving > 0 ? `${coupon.code} saves you ${inr(couponSaving)}` : 'Apply a coupon'}</span>
              {!couponSaving && <IcChevron size={17} stroke="var(--ink-5)" />}
            </button>
            {couponSaving > 0 && <button className="t-cap c-red" style={{ minHeight: 44, padding: '0 4px' }} onClick={() => dispatch({ type: 'REMOVE_COUPON' })}>Remove</button>}
          </div>
          {state.swiggyMoney > 0 && (
            <div className="row gap3" style={{ minHeight: 48 }}>
              <IcWallet size={20} stroke="var(--brand)" />
              <span className="grow t-h3">Use {inr(Math.min(state.swiggyMoney, 40))} Swiggy Money</span>
              <Toggle on={useMoney} label="Use Swiggy Money" onClick={() => setUseMoney(!useMoney)} />
            </div>
          )}
        </div>

        <div className="sec" data-wt="cart-bill">
          <div className="t-h2" style={{ marginBottom: 6 }}>Bill</div>
          <BillRow label="Items" value={bill.itemTotal} />
          <BillRow label="Delivery" value={bill.fee} strike={shared ? bill.soloFee : null} tone={shared ? 'ok' : undefined} />
          <BillRow label="GST and platform fee" value={bill.gst + bill.platformFee} />
          {tip > 0 && <BillRow label="Rider tip" value={tip} />}
          {couponSaving > 0 && <BillRow label={`Coupon ${coupon.code}`} value={`− ${inr(couponSaving)}`} tone="ok" />}
          {credits > 0 && <BillRow label="Your credits" value={`− ${inr(credits)}`} tone="ok" />}
          {bill.swiggyMoneyApplied > 0 && <BillRow label="Swiggy Money" value={`− ${inr(bill.swiggyMoneyApplied)}`} tone="ok" />}
          <div className="dashed" style={{ margin: '6px 0' }} />
          <BillRow label="To pay" value={bill.payable} bold />
        </div>

        <div className="sec">
          <div className="t-h3" style={{ marginBottom: 10 }}>Tip your rider</div>
          <div className="chips days">{TIPS.map((t) => <button key={t} aria-pressed={tip === t} className={tip === t ? 'on' : ''} onClick={() => setTip(t)}>{t ? `₹${t}` : 'None'}</button>)}</div>
        </div>
      </div>

      <div className="cta-bar">
        <button className="btn block lg" data-wt="cart-pay" onClick={pay}>Pay {inr(bill.payable)}{bill.totalSaving > 0 ? `, saving ${inr(bill.totalSaving)}` : ''}</button>
      </div>

      {/* Coupon picker */}
      <Sheet
        open={couponSheet}
        onClose={() => setCouponSheet(false)}
        title="Apply Coupon"
        sub={`Cart total ${inr(total)}`}
      >
        <div className="col gap2">
          {COUPONS.map((c) => {
            const ok = total >= c.min;
            const save = ok ? c.calc(total) : 0;
            return (
              <div key={c.code} className="card-flat row-b" style={{ padding: 13, opacity: ok ? 1 : 0.55 }}>
                <div>
                  <div className="row gap2">
                    <span className="pill brand" style={{ fontWeight: 800 }}>{c.code}</span>
                    {ok && <span className="t-cap c-ok">Save {inr(save)}</span>}
                  </div>
                  <div className="t-caps c5" style={{ marginTop: 4 }}>
                    {c.label}, min order {inr(c.min)}
                  </div>
                </div>
                <button
                  className="btn sm"
                  disabled={!ok}
                  onClick={() => {
                    dispatch({ type: 'APPLY_COUPON', coupon: c });
                    setCouponSheet(false);
                  }}
                >
                  Apply
                </button>
              </div>
            );
          })}
        </div>
      </Sheet>
    </div>
  );
}

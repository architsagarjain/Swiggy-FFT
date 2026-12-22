import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { inr } from '../lib/pricing.js';
import { dropPointById } from '../data/campus.js';
import { fmtClock } from '../lib/time.js';
import { makeOtp, makeOrderId } from '../lib/otp.js';
import { AppBar, Callout, Bar } from '../components/UI.jsx';
import { IcCheck, IcChevron, IcLock, BatchMark } from '../components/Icons.jsx';

/* ===================================================================
   1. Payment method sheet
   =================================================================== */
const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', hue: 215 },
  { id: 'phonepe', label: 'PhonePe', hue: 265 },
  { id: 'paytm', label: 'Paytm', hue: 205 },
];

export function Payment(props) {
  const { state, dispatch } = useStore();
  const { bill, mode } = props;
  const [open, setOpen] = useState('upi');
  const codBlocked = !state.studentRewards || state.noShows >= 2;

  const go = (method, label) =>
    method === 'cod'
      ? dispatch({ type: 'NAV', screen: 'processing', params: { ...props, method, methodLabel: label } })
      : dispatch({ type: 'NAV', screen: 'upiPin', params: { ...props, method, methodLabel: label } });

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status" style={{ paddingBottom: 40 }}>

        <div style={{ background: '#fff', padding: '0 16px 14px' }}>
          <div className="callout ok">
            <div className="ci"><IcLock size={16} stroke="var(--ok)" /></div>
            <div className="t-caps c3 grow">
              100% secure · separate payment &amp; OTP per order
            </div>
          </div>
        </div>

        {/* UPI */}
        <Group title="Pay by UPI" open={open === 'upi'} onToggle={() => setOpen(open === 'upi' ? '' : 'upi')} badge="Fastest">
          {UPI_APPS.map((a) => (
            <PayRow
              key={a.id}
              dataWt={`pay-upi-${a.id}`}
              label={a.label}
              sub="UPI · linked to your bank"
              hue={a.hue}
              mark={a.label[0]}
              onClick={() => go('upi', a.label)}
            />
          ))}
          <PayRow label="Add new UPI ID" sub="Pay using any UPI handle" hue={30} mark="@" onClick={() => go('upi', 'UPI ID')} />
        </Group>

        {/* Cards */}
        <Group title="Cards" open={open === 'card'} onToggle={() => setOpen(open === 'card' ? '' : 'card')}>
          <PayRow label="HDFC Bank Credit Card" sub="•••• 4821 · expires 09/29" hue={215} mark="C" onClick={() => go('card', 'HDFC •••• 4821')} />
          <PayRow label="Add a new card" sub="Visa, Mastercard, RuPay, Amex" hue={28} mark="+" onClick={() => go('card', 'New card')} />
        </Group>

        {/* Wallets */}
        <Group title="Wallets" open={open === 'wallet'} onToggle={() => setOpen(open === 'wallet' ? '' : 'wallet')}>
          <PayRow
            label="Swiggy Money"
            sub={`Balance ${inr(state.swiggyMoney)}`}
            hue={28}
            mark="₹"
            disabled={state.swiggyMoney < bill.payable}
            onClick={() => go('wallet', 'Swiggy Money')}
          />
        </Group>

        {/* Netbanking */}
        <Group title="Net banking" open={open === 'nb'} onToggle={() => setOpen(open === 'nb' ? '' : 'nb')}>
          {['HDFC Bank', 'ICICI Bank', 'State Bank of India'].map((b) => (
            <PayRow key={b} label={b} sub="Redirects to your bank" hue={200} mark={b[0]} onClick={() => go('netbanking', b)} />
          ))}
        </Group>

        {/* COD */}
        <div className="sec">
          <div className="t-h2" style={{ marginBottom: 10 }}>Pay on delivery</div>
          <button
            className="row-b"
            style={{ width: '100%', opacity: codBlocked ? 0.55 : 1 }}
            disabled={codBlocked}
            onClick={() => go('cod', 'Cash on delivery')}
          >
            <div className="row gap3">
              <div className="center" style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--surface-2)', font: '800 14px/1 var(--font)' }}>₹</div>
              <div style={{ textAlign: 'left' }}>
                <div className="t-h3">Cash on delivery</div>
                <div className="t-caps c5">
                  {codBlocked
                    ? state.noShows >= 2
                      ? 'Blocked (2/2 no-shows)'
                      : 'Student Rewards required'
                    : `Available (${state.noShows}/2 strikes)`}
                </div>
              </div>
            </div>
            {!codBlocked && <IcChevron size={17} stroke="var(--ink-6)" />}
          </button>
        </div>

        <div className="sp8" />
      </div>
    </div>
  );
}

function Group({ title, badge, open, onToggle, children }) {
  return (
    <div className="sec">
      <button className="row-b" style={{ width: '100%' }} onClick={onToggle}>
        <div className="row gap2">
          <span className="t-h2">{title}</span>
          {badge && <span className="pill ok">{badge}</span>}
        </div>
        <motion.div animate={{ rotate: open ? 90 : 0 }}><IcChevron size={17} stroke="var(--ink-5)" /></motion.div>
      </button>
      {open && <div style={{ marginTop: 6 }}>{children}</div>}
    </div>
  );
}

function PayRow({ label, sub, hue, mark, onClick, disabled, dataWt }) {
  return (
    <button data-wt={dataWt} className="row-b" style={{ width: '100%', padding: '11px 0', opacity: disabled ? 0.45 : 1 }} onClick={onClick} disabled={disabled}>
      <div className="row gap3">
        <div
          className="center"
          style={{ width: 36, height: 36, borderRadius: 10, background: `hsl(${hue} 60% 94%)`, color: `hsl(${hue} 55% 38%)`, font: '800 14px/1 var(--font)', flex: 'none' }}
        >
          {mark}
        </div>
        <div style={{ textAlign: 'left' }}>
          <div className="t-h3">{label}</div>
          <div className="t-caps c5">{sub}</div>
        </div>
      </div>
      <IcChevron size={17} stroke="var(--ink-6)" />
    </button>
  );
}

/* ===================================================================
   2. UPI PIN
   =================================================================== */
export function UpiPin(props) {
  const { dispatch } = useStore();
  const { bill, methodLabel, method } = props;
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (pin.length === 4) {
      const t = setTimeout(() => dispatch({ type: 'NAV', screen: 'processing', params: props }), 320);
      return () => clearTimeout(t);
    }
  }, [pin]); // eslint-disable-line

  const isCard = method === 'card';

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div className="pad-status" style={{ padding: '0 20px' }}>
        <div className="sp4" />
        <div className="row-b">
          <div className="row gap2">
            <div className="center" style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--surface-2)' }}>
              <IcLock size={15} stroke="var(--ink-4)" />
            </div>
            <div className="t-cap c4">{isCard ? 'Secure card verification' : 'UPI secure PIN'}</div>
          </div>
          <span className="pill">{methodLabel}</span>
        </div>

        <div className="sp6" />
        <div className="ta-c">
          <div className="t-caps c5">PAYING</div>
          <div className="t-hero tnum" style={{ marginTop: 4 }}>{inr(bill.payable)}</div>
          <div className="t-caps c5" style={{ marginTop: 6 }}>to Swiggy Limited</div>
        </div>

        <div className="sp6" />
        <div className="t-cap c4 ta-c">{isCard ? 'Enter CVV' : 'Enter your 4-digit UPI PIN'}</div>
        <div className="sp3" />
        <div className="pindots">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className={`pindot${pin.length > i ? ' on' : ''}`}
              animate={pin.length === i + 1 ? { scale: [1, 1.35, 1] } : {}}
            />
          ))}
        </div>
      </div>

      <div className="grow" />

      <div className="keypad" data-wt="pin-pad" style={{ borderTop: '1px solid var(--line)' }}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, i) => (
          <button
            key={i}
            onClick={() => {
              if (k === '⌫') setPin((p) => p.slice(0, -1));
              else if (k) setPin((p) => (p.length < 4 ? p + k : p));
            }}
            disabled={!k}
            style={!k ? { background: 'var(--surface-2)' } : undefined}
          >
            {k}
          </button>
        ))}
      </div>
      <div style={{ height: 26, background: '#fff' }} />
    </div>
  );
}

/* ===================================================================
   3. Processing — this is where the order is actually created
   =================================================================== */
export function Processing(props) {
  const { state, dispatch } = useStore();
  const { bill, mode, batchId, method, methodLabel, kind = 'food', preset } = props;
  const [step, setStep] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      await mcp(kind === 'instamart' ? 'im' : 'food', 'check_payment_status', {
        amount: bill.payable, method,
      });
      if (cancelled) return;
      setStep(1);

      // Guarded: in seed mode this never reaches the real Swiggy servers.
      await mcp(kind === 'instamart' ? 'im' : 'food', kind === 'instamart' ? 'checkout' : 'place_food_order', {
        amount: bill.payable, method, batchId, dropPointId: state.dropPointId,
      });
      if (cancelled) return;
      setStep(2);

      const id = makeOrderId(`${Date.now()}`);
      const otp = makeOtp(id);
      const batch = state.batches.find((b) => b.id === batchId);
      const drop = dropPointById(state.dropPointId);

      const order = {
        id,
        otp,
        kind,
        title: preset?.title || state.cart?.sourceName || 'Order',
        sourceId: state.cart?.sourceId || preset?.sourceId,
        items: preset?.items || state.cart?.items || [],
        bill,
        mode,
        batchId,
        payment: method,
        paymentLabel: methodLabel,
        cod: method === 'cod',
        feeNow: bill.fee,
        creditedBack: 0,
        dropPointId: state.dropPointId,
        dropPointName: drop.name,
        riderName: 'Suresh K.',
        riderPhone: '+91 •••• ••21',
        placedAt: state.simMins,
        bulkFallbackRule: state.bulkFallbackRule,
        status: mode === 'solo' ? 'preparing' : 'placed',
        prepS: 220,
        travelS: 420,
        ageS: 0,
        riderProgress: 0,
        batchCountAtJoin: batch ? batch.orderCount + 1 : 1,
      };

      await mcp(kind === 'instamart' ? 'im' : 'food', 'confirm_order', { orderId: id });
      if (cancelled) return;

      if (batchId) dispatch({ type: 'JOIN_BATCH', batchId, cartValue: bill.itemTotal });
      dispatch({ type: 'PLACE_ORDER', order });
      setStep(3);
      setTimeout(() => dispatch({ type: 'REPLACE', screen: 'success', params: { orderId: id } }), 700);
    };
    run();
    return () => { cancelled = true; };
    // eslint-disable-next-line
  }, []);

  const steps = ['Authorising payment', 'Placing your order', 'Confirming with the kitchen', 'Done'];

  return (
    <div className="center col dark-gradient" style={{ position: 'absolute', inset: 0, gap: 22 }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
        style={{ width: 52, height: 52, borderRadius: '50%', border: '3px solid rgba(255,255,255,.14)', borderTopColor: 'var(--brand)' }}
      />
      <div style={{ textAlign: 'center' }}>
        <div style={{ font: '800 17px/1.3 var(--font)', color: '#fff' }}>{steps[step]}</div>
        <div style={{ font: '600 12px/1.4 var(--font)', color: 'rgba(255,255,255,.55)', marginTop: 6 }}>
          {inr(bill.payable)} · {methodLabel}
        </div>
      </div>
      <div className="col gap2" style={{ width: 210 }}>
        {steps.slice(0, 3).map((s, i) => (
          <div key={s} className="row gap2" style={{ opacity: step >= i ? 1 : 0.3 }}>
            <span
              className="center"
              style={{
                width: 16, height: 16, borderRadius: '50%', flex: 'none',
                background: step > i ? 'var(--ok)' : 'rgba(255,255,255,.14)',
              }}
            >
              {step > i && <IcCheck size={10} stroke="#fff" sw={3} />}
            </span>
            <span style={{ font: '600 11.5px/1.3 var(--font)', color: 'rgba(255,255,255,.8)' }}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===================================================================
   4. Success
   =================================================================== */
export function Success({ orderId }) {
  const { state, dispatch } = useStore();
  const order = state.orders.find((o) => o.id === orderId);
  const batch = state.batches.find((b) => b.id === order?.batchId);
  if (!order) return null;
  const bulkItems = (order.items || []).filter((i) => i.bulkUnlockId);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--ok)' }}>
      <div className="body pad-status" style={{ background: 'linear-gradient(var(--ok) 50%, var(--surface-2) 50%)' }}>
        <div className="center col" style={{ padding: '36px 24px 20px', textAlign: 'center' }}>
          <motion.div
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 14 }}
            className="center"
            style={{ width: 76, height: 76, borderRadius: '50%', background: 'rgba(255,255,255,.2)' }}
          >
            <IcCheck size={40} stroke="#fff" sw={2.6} />
          </motion.div>
          <div className="sp4" />
          <div style={{ font: '800 25px/1.2 var(--font)', color: '#fff' }}>Order placed</div>
          <div style={{ font: '600 13px/1.4 var(--font)', color: 'rgba(255,255,255,.85)', marginTop: 6 }}>
            {order.id} · {order.cod ? `${inr(order.bill.payable)} due on collection · ` : `paid ${inr(order.bill.payable)} by `}
            {order.paymentLabel}
          </div>
        </div>

        <div style={{ background: 'var(--surface-2)', borderRadius: '22px 22px 0 0', minHeight: 'calc(100% - 200px)', padding: 16 }}>
          {/* OTP */}
          <div className="card" data-wt="success-otp-card" style={{ padding: 16, background: '#fff' }}>
            <div className="row-b">
              <div>
                <div className="t-h2">Your collection OTP</div>
                <div className="t-caps c5" style={{ marginTop: 2 }}>
                  Show at {order.dropPointName}
                </div>
              </div>
              <span className="pill ok">Yours alone</span>
            </div>
            <div className="sp3" />
            <div className="row gap2" style={{ justifyContent: 'center' }}>
              {order.otp.split('').map((d, i) => (
                <motion.div
                  key={i}
                  className="otpbox lit"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.07 }}
                >
                  {d}
                </motion.div>
              ))}
            </div>
          </div>

          {/* bulk unlock status */}
          {bulkItems.length > 0 && (
            <>
              <div className="sp3" />
              <div className="card" style={{ padding: 16, background: '#fff' }}>
                {bulkItems.map((bi) => {
                  const pool = state.unlocks.find((u) => u.id === bi.bulkUnlockId);
                  const gap = pool ? Math.max(0, pool.mrp - pool.unlockPrice) : Math.max(0, (bi.mrp || bi.price) - (bi.unlockPrice || bi.price));
                  const unlocked = pool ? pool.joined >= pool.needed : false;
                  return (
                    <div key={bi.id}>
                      <div className="row-b" style={{ marginBottom: 6 }}>
                        <span className="t-h3">{pool?.title || bi.name}</span>
                        <span className={`pill ${unlocked ? 'ok' : 'brand'}`} style={{ fontWeight: 800 }}>
                          {pool ? `${pool.joined}/${pool.needed} paid` : 'Locked'}
                        </span>
                      </div>
                      <div className="t-caps c4" style={{ lineHeight: 1.4 }}>
                        {unlocked
                          ? `It filled. ${inr(gap)} is back in your credits.`
                          : `${pool ? pool.needed - pool.joined : 2} more to go. When it fills, ${inr(gap)} comes back as credits.`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* batch status */}
          {batch && (
            <>
              <div className="sp3" />
              <div className="card" style={{ padding: 16, background: '#fff' }}>
                <div className="row-b" style={{ marginBottom: 10 }}>
                  <div className="row gap2">
                    <BatchMark size={17} color="var(--campus)" />
                    <span className="t-h3">Batch {batch.id}</span>
                  </div>
                  <span className="pill campus">{batch.orderCount} orders</span>
                </div>
                <Bar pct={(batch.value / batch.cap) * 100} tone="campus" lockAt={87.5} />
                <div className="row-b" style={{ marginTop: 7 }}>
                  <span className="t-caps c4">{inr(batch.value)} of {inr(batch.cap)}</span>
                  <span className="t-caps c4">closes {fmtClock(state.simMins + batch.secondsLeft / 60)}</span>
                </div>
                <div className="sp3" />
                <Callout tone="ok" icon="↩">
                  {order.creditedBack > 0 ? (
                    order.cod ? (
                      <><b>{inr(order.creditedBack)} saved</b>. Cash on Delivery price updated to {inr(order.bill.payable)}</>
                    ) : (
                      <><b>{inr(order.creditedBack)} added to Batch Credits</b> for your next order</>
                    )
                  ) : (
                    order.cod ? (
                      <>If more people join, your cash total goes down</>
                    ) : (
                      <>If more people join, the fee drops and you get the difference as credits</>
                    )
                  )}
                </Callout>
              </div>
            </>
          )}


          <div className="sp4" />
          <button className="btn block lg" data-wt="success-track-btn" onClick={() => dispatch({ type: 'RESET_TO', screen: 'tracking', params: { orderId: order.id } })}>
            Track this order
          </button>
          <div className="sp2" />
          <button className="btn block ghost-dark" data-wt="success-home" style={{ height: 44 }} onClick={() => dispatch({ type: 'TAB', tab: 'food' })}>
            Back to home
          </button>
          <div className="sp8" />
        </div>
      </div>
    </div>
  );
}

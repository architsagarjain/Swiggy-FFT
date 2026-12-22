import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { dropPointById } from '../data/campus.js';
import { inr, feeForCount, ordersToNextTier, nextTierFee, FEE_TIERS } from '../lib/pricing.js';
import { LOCK_CAP_RATIO } from '../lib/batchEngine.js';
import { fmtClock, fmtCountdown } from '../lib/time.js';
import { AppBar, Callout, Bar, FeeLadder, SecTitle, Sheet } from '../components/UI.jsx';
import { IcClock, IcLock, IcShield, IcCheck } from '../components/Icons.jsx';

/* ===================== Batch detail (used when tracking an active Batch) ===================== */
export function BatchDetail({ id }) {
  const { state, dispatch } = useStore();
  const b = state.batches.find((x) => x.id === id);
  const [leaveOpen, setLeaveOpen] = useState(false);
  if (!b) return null;

  const pct = (b.value / b.cap) * 100;
  const count = b.orderCount;
  const need = ordersToNextTier(count);
  const drop = dropPointById(b.dropPointId);
  const myOrder = state.orders.find((o) => o.batchId === b.id);
  const checkoutAt = state.simMins + b.secondsLeft / 60;
  const lockAt = checkoutAt - Math.min(10, (b.timerTotalS / 60) * 0.1);
  const stateLabel = { open: 'Open', locked: 'Locked', checked_out: 'Shipped' }[b.state];

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title={`Batch ${b.id}`} sub={`${b.sourceName}, Cyberpark Gate`} />

        <div className="sec">
          <div className="row-b" style={{ marginBottom: 12 }}>
            <span className={`pill ${b.state === 'open' ? 'ok' : b.state === 'locked' ? 'amber' : 'blue'}`}>
              {stateLabel}
            </span>
            <div className="row gap2">
              <IcClock size={14} stroke="var(--ink-4)" />
              <span className="t-h3 tnum">
                {b.state === 'checked_out' ? 'Sent to kitchen' : fmtCountdown(b.secondsLeft)}
              </span>
            </div>
          </div>

          <Bar pct={pct} tone="campus" lockAt={LOCK_CAP_RATIO * 100} />
          <div className="row-b" style={{ marginTop: 9 }}>
            <div>
              <div className="t-h1 tnum">{inr(b.value)}</div>
              <div className="t-caps c5">of {inr(b.cap)} cap</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="t-h1 tnum">{count}</div>
              <div className="t-caps c5">orders joined</div>
            </div>
          </div>

          {b.state === 'open' && (
            <div className="t-caps c5" style={{ marginTop: 10 }}>
              Locks at {inr(b.cap * LOCK_CAP_RATIO)} or {fmtClock(lockAt)}
            </div>
          )}
          {b.state === 'locked' && (
            <div className="row gap1" style={{ marginTop: 10, color: '#a9701a' }}>
              <IcLock size={14} stroke="#a9701a" />
              <span className="t-caps" style={{ fontWeight: 700 }}>Locked. New orders still lower the fee.</span>
            </div>
          )}
        </div>

        <div className="sec">
          <SecTitle>Current fee</SecTitle>
          <FeeLadder count={count} />
          <div className="row-b" style={{ marginTop: 12 }}>
            <div>
              <div className="t-hero c-campus">₹{feeForCount(count)}</div>
              <div className="t-caps c5">per student instead of ₹55</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="t-h2 c-ok">{Math.round(((55 - feeForCount(count)) / 55) * 100)}% off</div>
              <div className="t-caps c5">delivery fee</div>
            </div>
          </div>
          {need > 0 && (
            <div className="t-caps c-ok" style={{ marginTop: 10, fontWeight: 700 }}>
              {need} more order{need > 1 ? 's' : ''} unlock ₹{nextTierFee(count)}{myOrder ? ' with auto refund' : ''}
            </div>
          )}
        </div>

        <div className="sec">
          <SecTitle>Members</SecTitle>
          <div className="row wrap gap2">
            {Array.from({ length: count }).map((_, i) => {
              const isYou = myOrder && i === myOrder.batchCountAtJoin - 1;
              return (
                <motion.div
                  key={i}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="center"
                  style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: isYou ? 'var(--campus)' : 'var(--surface-3)',
                    color: isYou ? '#fff' : 'var(--ink-5)',
                    font: '700 11px/1 var(--font)',
                  }}
                >
                  {isYou ? 'You' : i + 1}
                </motion.div>
              );
            })}
          </div>
          {b.aheadAnchors > 0 && (
            <div className="t-caps c-ok" style={{ marginTop: 10 }}>
              {b.aheadAnchors} pre-booked through Ahead
            </div>
          )}
        </div>

        <div className="sec">
          <div className="row gap2 wrap">
            <span className="pill">Checkout {fmtClock(checkoutAt)}</span>
            <span className="pill">Packed separately</span>
            <span className="pill">Own OTP</span>
            <span className="pill">{drop?.walkMins[state.hostelId] || 6} min walk alert</span>
          </div>
        </div>
        <div className="sp8" />
      </div>

      {b.youIn && b.state === 'open' && (
        <div className="cta-bar">
          <button className="btn block ghost-dark" onClick={() => setLeaveOpen(true)}>
            Leave this Batch
          </button>
        </div>
      )}

      <Sheet
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title="Leave this Batch?"
        sub="Allowed before it locks"
        foot={
          <>
            <button
              className="btn block lg"
              style={{ background: 'var(--red)' }}
              onClick={() => {
                dispatch({ type: 'LEAVE_BATCH', cartValue: myOrder?.bill.itemTotal || 0 });
                setLeaveOpen(false);
                dispatch({ type: 'BACK' });
              }}
            >
              Yes, leave
            </button>
            <div className="sp2" />
            <button className="t-cap c5" style={{ width: '100%', padding: 6 }} onClick={() => setLeaveOpen(false)}>
              Stay in Batch
            </button>
          </>
        }
      >
        <Callout tone="amber" icon={<IcShield size={16} stroke="#a9701a" />}>
          Your order is cancelled with a full refund.
        </Callout>
      </Sheet>
    </div>
  );
}

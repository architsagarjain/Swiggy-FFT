import React, { useState } from 'react';
import { useStore } from '../store/store.jsx';
import { CAMPUS, DROP_POINTS } from '../data/campus.js';
import { Sheet } from '../components/UI.jsx';
import { IcPin, IcChevronDown, IcMenu } from '../components/Icons.jsx';

/** Swiggy's top header: where you are, student mode, and the four services. */
export default function TopVerticalHeader({ theme = 'food', active = 'food', children }) {
  const { state, dispatch } = useStore();
  const [locSheet, setLocSheet] = useState(false);

  const isDark = theme === 'food' || theme === 'dark';
  const bgStyle =
    theme === 'student'
      ? 'var(--salt)'
      : theme === 'food'
      ? 'linear-gradient(180deg, #e04300 0%, #ff5200 100%)'
      : theme === 'dark'
        ? '#0b0d10'
        : theme === 'lavender'
          ? 'linear-gradient(180deg, #ede9fe 0%, #f7f5ff 100%)'
          : '#fff';

  const verticals = [
    { id: 'food', label: 'Food', icon: '🍔' },
    { id: 'instamart', label: 'Instamart', icon: '🛍️', tag: '11m', tagBg: '#2e6ff2' },
    { id: 'dineout', label: 'Dineout', icon: '🍽️' },
    { id: 'scenes', label: 'Scenes', icon: '🪩' },
  ];

  const activeBg =
    theme === 'food'
      ? 'rgba(255,255,255,0.13)'
      : theme === 'dark'
        ? '#1d2229'
        : '#ffffff';

  const inactiveBg =
    theme === 'food'
      ? 'rgba(0,0,0,0.22)'
      : theme === 'dark'
        ? '#14171c'
        : 'rgba(255,255,255,0.58)';

  return (
    <>
      {/* keeps the clock and the SIMULATED label readable once the page scrolls under them */}
      <div className="sb-mask" style={{ background: theme === 'food' ? '#e04300' : bgStyle }} />
      <div style={{ background: bgStyle, paddingTop: 'calc(var(--status-h) + 6px)' }}>
        <div className="row-b" style={{ padding: '0 16px 10px' }}>
          <button
            className="row gap1"
            style={{ textAlign: 'left', minWidth: 0 }}
            onClick={() => setLocSheet(true)}
          >
            <div style={{ minWidth: 0 }}>
              <div className="row gap1">
                <span style={{ font: '800 17px/1.1 var(--font)', color: isDark ? '#fff' : 'var(--ink-1)' }}>
                  {active === 'instamart' ? '11 mins' : CAMPUS.name}
                </span>
                <IcChevronDown size={15} stroke={isDark ? '#fff' : 'var(--ink-2)'} />
              </div>
              <div
                className="ell"
                style={{
                  font: '500 11.5px/1.3 var(--font)',
                  color: isDark ? 'rgba(255,255,255,0.92)' : 'var(--ink-4)',
                  marginTop: 2,
                }}
              >
                {CAMPUS.city}
              </div>
            </div>
          </button>

          <button
            data-wt="menu-btn"
            onClick={() => dispatch({ type: 'NAV', screen: 'account' })}
            aria-label="My Account"
            className="center"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: isDark ? 'rgba(255,255,255,0.14)' : '#fff',
              border: isDark ? '1px solid rgba(255,255,255,0.2)' : '1px solid var(--line)',
              color: isDark ? '#fff' : 'var(--ink-1)',
            }}
          >
            <IcMenu size={18} stroke="currentColor" sw={2} />
          </button>
        </div>

        <button
          data-wt="adda-switch"
          role="switch"
          aria-checked={state.adda.on}
          aria-label="Student Mode"
          className={`adda-switch${state.adda.on ? ' on' : ''}`}
          onClick={() => dispatch({ type: 'ADDA_TOGGLE' })}
        >
          <span><b>Student Mode</b>{state.adda.on ? 'On' : 'Small money. Full month.'}</span><i />
        </button>

        <div
          style={{
            display: 'flex',
            gap: 4,
            padding: '0 10px',
            alignItems: 'flex-end',
          }}
        >
          {verticals.map((v) => {
            const on = active === v.id;
            return (
              <button
                key={v.id}
                data-wt={`tab-${v.id}`}
                onClick={() => dispatch({ type: 'TAB', tab: v.id })}
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: on ? 62 : 56,
                  borderRadius: '14px 14px 0 0',
                  background: on ? activeBg : inactiveBg,
                  borderTop: on
                    ? isDark
                      ? '1px solid rgba(255,255,255,0.2)'
                      : '1px solid var(--line)'
                    : '1px solid transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  position: 'relative',
                  padding: '4px 2px',
                }}
              >
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 18, lineHeight: 1 }}>{v.icon}</span>
                  {v.tag && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -5,
                        right: -16,
                        background: v.tagBg,
                        color: '#fff',
                        font: '800 7.5px/1 var(--font)',
                        padding: '2px 4px',
                        borderRadius: 999,
                      }}
                    >
                      {v.tag}
                    </span>
                  )}
                </div>

                <span
                  className="ell"
                  style={{
                    maxWidth: '100%',
                    font: on ? '800 10.5px/1.1 var(--font)' : '600 10.5px/1.1 var(--font)',
                    color: isDark
                      ? on
                        ? '#fff'
                        : 'rgba(255,255,255,0.72)'
                      : on
                        ? 'var(--ink-1)'
                        : 'var(--ink-4)',
                  }}
                >
                  {v.label}
                </span>

              </button>
            );
          })}
        </div>

        {children}
      </div>

      <Sheet
        open={locSheet}
        onClose={() => setLocSheet(false)}
        title="Pick up from"
        sub={CAMPUS.name}
      >
        <div className="col gap2">
          {DROP_POINTS.filter((d) => d.active).map((d) => {
            const cur = d.id === state.dropPointId;
            return (
              <button
                key={d.id}
                className="card-flat row-b"
                style={{ padding: 13, borderColor: cur ? 'var(--brand)' : undefined, textAlign: 'left' }}
                onClick={() => {
                  dispatch({ type: 'SET_DROP', dropPointId: d.id });
                  setLocSheet(false);
                }}
              >
                <div className="row gap3">
                  <div
                    className="center"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: cur ? 'var(--brand-tint)' : 'var(--surface-2)',
                      color: cur ? 'var(--brand)' : 'var(--ink-4)',
                    }}
                  >
                    <IcPin size={17} />
                  </div>
                  <div>
                    <div className="t-h3">{d.name}</div>
                    <div className="t-caps c5">{d.note}</div>
                  </div>
                </div>
                <span className="pill">{d.walkMins[state.hostelId]}m</span>
              </button>
            );
          })}
        </div>
      </Sheet>
    </>
  );
}

import React, { useEffect, useRef } from 'react';
import { useStore } from '../store/store.jsx';
import { potliById } from '../store/adda.js';
import Potli from '../components/Potli.jsx';
import { findElement, smoothScrollIntoView } from './CoachOverlay.jsx';

const nav = (screen, params) => ({ d }) => d({ type: 'NAV', screen, params });
const home = ({ d }) => d({ type: 'TAB', tab: 'adda' });
const tap = (wt) => ({ press }) => press(wt);
const look = (wt) => ({ show }) => show(wt);
const last = (state) => potliById(state.adda)?.id;

/** The two-minute video, to the second: [time, what happens]. Matches the voice-over in DEMO-SCRIPT.md. */
export const SCRIPT = [
  // 0:00 Swiggy home, turn on Student Mode
  [3, tap('adda-switch')], [5.5, tap('prefs-save')],
  // 0:10 Home. 0:20 Near you, rolls
  [18.8, tap('home-search')], [21.5, tap('try-rolls')], [25.5, tap('near-first')],
  // 0:32 Split, then 0:40 adjust in next order
  [31.2, home], [32.4, tap('way-split')], [40, tap('split-next')], [47.5, tap('next-pay')],
  // 0:54 money left, 1:02 savings, Potli booked
  [53.2, home], [54.2, tap('way-save')], [61.4, look('gullak')], [64, tap('gullak-add')], [69.5, tap('gullak-use')],
  // 1:12 the Potli card. 1:20 scan and open
  [79, tap('potli-skip-time')], [80.4, tap('potli-scan')], [82, tap('potli-scan-btn')], [84.2, tap('reveal-tap')],
  // 1:34 one from Ma
  [93.5, ({ d }) => { d({ type: 'ADDA_FROM_HOME', tag: 'From Ma. Eat well.' }); home({ d }); nav('send')({ d }); }],
  [96, tap('home-accept')], [96.7, ({ d, state }) => nav('potliReveal', { id: last(state()) })({ d })], [97.5, tap('reveal-tap')],
  // 1:44 order again from the first shop, at full price
  [104.2, ({ d, state }) => { const { bag } = state().adda.potlis[0]; nav('outlet', { id: bag.outletId, name: bag.outlet, sample: true })({ d }); }],
  [107, tap('outlet-first-add')],
  // 1:51 behind the scenes, about two seconds each
  [111, ({ d }) => { home({ d }); nav('backstage')({ d }); }], [113.4, tap('back-rider')], [115.6, tap('back-swiggy')],
  // 1:58 the end card
  [118, ({ end }) => end()],
];
const LENGTH = 122;

/** Plays the video's steps by itself, with nothing on screen but the app and a tap marker. */
export default function VideoMode({ onDone }) {
  const { state, dispatch } = useStore();
  const now = useRef(state);
  now.current = state;
  const dot = useRef(null);
  const [ended, setEnded] = React.useState(false);

  useEffect(() => {
    let off = false;
    let frame;
    let i = 0;
    let t = 0;
    let before = performance.now();
    dispatch({ type: 'RESET' });
    dispatch({ type: 'TAB', tab: 'food', sub: 'food' });

    const find = async (wt) => {
      for (let n = 0; n < 40 && !off; n++) {
        const el = findElement(`[data-wt="${wt}"]`);
        if (el && !el.disabled) return el;
        await new Promise((r) => setTimeout(r, 60));
      }
      return null;
    };
    const show = async (wt) => { const el = await find(wt); if (el) await smoothScrollIntoView(el); return el; };
    const press = async (wt) => {
      const el = await show(wt);
      if (!el || off) return;
      const r = el.getBoundingClientRect();
      const m = dot.current;
      if (m) {
        m.style.left = `${r.left + r.width / 2}px`; m.style.top = `${r.top + r.height / 2}px`;
        m.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }, { opacity: 0.9, transform: 'translate(-50%,-50%) scale(1)', offset: 0.35 }, { opacity: 0.9, transform: 'translate(-50%,-50%) scale(.8)', offset: 0.55 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.3)' }], { duration: 620 });
      }
      await new Promise((r2) => setTimeout(r2, 300));
      if (!off) el.click();
    };
    const tools = { d: dispatch, state: () => now.current, press, show, end: () => setEnded(true) };
    const tick = (at) => {
      t += Math.min(0.25, (at - before) / 1000); // a hidden tab pauses it
      before = at;
      while (i < SCRIPT.length && t >= SCRIPT[i][0]) SCRIPT[i++][1](tools);
      if (t >= LENGTH) { onDone(); return; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // A real key or tap stops it. The script's own clicks are not trusted events.
    const stop = (e) => { if (e.isTrusted) onDone(); };
    const arm = setTimeout(() => { window.addEventListener('keydown', stop); window.addEventListener('pointerdown', stop); }, 400);
    return () => { off = true; cancelAnimationFrame(frame); clearTimeout(arm); window.removeEventListener('keydown', stop); window.removeEventListener('pointerdown', stop); };
  }, [dispatch, onDone]);

  return (
    <>
      <div ref={dot} className="tap-dot" aria-hidden="true" />
      {ended && <div className="end-card" data-wt="end-card"><Potli size={240} /><h2>Small money.<br />Full month.</h2><p>Swiggy Student Mode</p><small>Student concept, not an official Swiggy product</small></div>}
    </>
  );
}

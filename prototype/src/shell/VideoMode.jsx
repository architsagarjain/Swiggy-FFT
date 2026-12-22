import React, { useEffect, useRef } from 'react';
import { useStore } from '../store/store.jsx';
import { potliById } from '../store/adda.js';
import Potli from '../components/Potli.jsx';
import FeatureCard, { FeatureName } from './FeatureCard.jsx';
import { CHAPTERS } from './CoachSteps.js';
import { findElement, smoothScrollIntoView } from './CoachOverlay.jsx';

const nav = (screen, params) => ({ d }) => d({ type: 'NAV', screen, params });
const home = ({ d }) => d({ type: 'TAB', tab: 'adda' });
const tap = (wt) => ({ press }) => press(wt);
const look = (wt) => ({ show }) => show(wt);
const last = (state) => potliById(state.adda)?.id;

const card = (name, go) => (tools) => tools.card(name, () => go(tools));

/**
 * The two-minute video, to the second: [time, what happens]. Matches the voice-over in DEMO-SCRIPT.md.
 * A title card (2.1 s) opens each feature, and the screen changes underneath it.
 */
export const SCRIPT = [
  // 0:00 Swiggy home, turn on Student Mode. 0:10 the student home
  [3, tap('adda-switch')], [5.5, tap('prefs-save')],
  // 0:18 card, then Near you, rolls
  [18, card('Near you', (x) => { home(x); nav('nearby')(x); })], [22, tap('try-rolls')], [26, tap('near-first')],
  // 0:30 card, then Split, and 0:40 adjust in next order
  [30.4, card('Split', (x) => { home(x); nav('split')(x); })], [40, tap('split-next')], [46.5, tap('next-pay')],
  // 0:52 card, then money left, 1:02 savings, Potli booked
  [52.4, card('Save', (x) => { home(x); nav('save')(x); })], [61.4, look('gullak')], [63.5, tap('gullak-add')], [67.8, tap('gullak-use')],
  // 1:10 card, then the Potli's details. 1:20 scan and open, with nothing over the opening
  [70.2, card('Buy', () => {})], [79, tap('potli-skip-time')], [80.4, tap('potli-scan')], [82, tap('potli-scan-btn')], [84.2, tap('reveal-tap')],
  // 1:32 card, then one from Ma
  [92.2, card('Send', (x) => { x.d({ type: 'ADDA_FROM_HOME', tag: 'From Ma. Eat well.' }); home(x); nav('send')(x); })],
  [95.6, tap('home-accept')], [96.5, ({ d, state }) => nav('potliReveal', { id: last(state()) })({ d })], [97.5, tap('reveal-tap')],
  // 1:44 order again from the first shop, at full price
  [104.2, ({ d, state, clear }) => { const { bag } = state().adda.potlis[0]; clear(); nav('outlet', { id: bag.outletId, name: bag.outlet, sample: true })({ d }); }],
  [106.6, tap('outlet-first-add')],
  // 1:49 card, then behind the scenes, about two seconds each
  [109.4, card('Behind the scenes', (x) => { home(x); nav('backstage')(x); })], [113.2, tap('back-rider')], [115.5, tap('back-swiggy')],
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
  const [feature, setFeature] = React.useState(null); // { name, go } while its card is up, { name } while it plays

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
        const el = findElement(`[data-wt="${wt}"]`, now.current.stack.at(-1).screen);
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
    const tools = { d: dispatch, state: () => now.current, press, show, card: (name, go) => setFeature({ name, go }), clear: () => setFeature(null), end: () => { setFeature(null); setEnded(true); } };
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

  const place = feature && { name: feature.name, at: CHAPTERS.indexOf(feature.name) + 1, of: CHAPTERS.length };
  return (
    <>
      {feature && <FeatureName {...place} />}
      {feature?.go && <FeatureCard key={feature.name} {...place} skippable={false} onCovered={feature.go} onDone={() => setFeature({ name: feature.name })} />}
      <div ref={dot} className="tap-dot" aria-hidden="true" />
      {ended && <div className="end-card" data-wt="end-card"><Potli size={240} /><h2>Small money.<br />Full month.</h2><p>Swiggy Student Mode</p></div>}
    </>
  );
}

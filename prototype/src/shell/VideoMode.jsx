import React, { useEffect, useRef } from 'react';
import { useStore } from '../store/store.jsx';
import Potli from '../components/Potli.jsx';
import FeatureCard, { FeatureName } from './FeatureCard.jsx';
import { returnTo } from './CoachSteps.js';
import { findElement, smoothScrollIntoView } from './CoachOverlay.jsx';

const tap = (wt, inside) => ({ press }) => press(wt, inside);
const look = (wt) => ({ show }) => show(wt);
/** A title card (2.1 s) opens each feature, and the screen changes underneath it. */
const card = (name, screen) => ({ card: up, d, state }) => up(name, () => returnTo(screen, state(), d));

/**
 * The two-minute video, to the second: [time, what happens].
 * This table is the only place with timings, so tune it here to match the voice-over.
 */
export const SCRIPT = [
  // 0:00 Riya, mid-month: the normal Swiggy home
  // 0:10 Student Mode goes on, setup, then the four fixes
  [11.9, tap('adda-switch')],
  [15.7, tap('prefs-save')],
  [17.6, look('home-four')],
  // 0:21 Gullak: ₹75, today's ₹25 makes ₹100, and that pays for dinner
  [21, card('Gullak', 'gullak')],
  [23.4, look('gullak')],
  [27.3, tap('gullak-add')],
  [30, tap('gullak-use')],
  [32.2, tap('dinner-pay')],
  // 0:35 Split: owes Aman ₹100, the next order settles it
  [35, card('Split', 'split')],
  [42.2, tap('split-next')],
  [47.6, tap('next-pay')],
  // 0:51 Potli: the card, how it was picked, what she can check, pay
  [51, card('Potli', 'potli')],
  [57, look('potli-pick')],
  [60.6, look('potli-safety')],
  [68.6, tap('potli-claim')],
  // 1:11 the gate and the scan. She opens it at about 1:16, then about 3 seconds stay silent and uncovered
  [71, tap('potli-skip-time')],
  [73.4, tap('potli-scan')],
  [74.7, tap('potli-scan-btn')],
  [76.2, tap('reveal-tap')],
  // 1:22 Khana Khaya?: Ma asks, "Not yet, Ma", she picks and pays, Riya eats and writes back
  [82, card('Khana Khaya?', 'khana')],
  [85.7, tap('khana-notyet')],
  [87, tap('ask-home-view')],
  [88.8, tap('parent-dinners', ' button:nth-child(2)')],
  [90.7, tap('parent-pay')],
  [92.5, tap('parent-back')],
  [93.7, tap('home-accept')],
  [95.3, tap('khana-ate')],
  // 1:38 She goes back, at full price
  [98, card('She goes back', 'outlet')],
  [101, tap('outlet-first-add')],
  // 1:44 Behind the scenes: shops list, one rider trip, 20 a night
  [104, card('Behind the scenes', 'backstage')],
  [107.8, tap('back-rider')],
  [110.6, tap('back-swiggy')],
  [111.4, look('dash-model')],
  // 1:55 the end card
  [115, ({ end }) => end()],
];
const LENGTH = 120;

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

    const find = async (wt, inside = '') => {
      for (let n = 0; n < 40 && !off; n++) {
        const el = findElement(`[data-wt="${wt}"]${inside}`, now.current.stack.at(-1).screen);
        if (el && !el.disabled) return el;
        await new Promise((r) => setTimeout(r, 60));
      }
      return null;
    };
    const show = async (wt, inside) => { const el = await find(wt, inside); if (el) await smoothScrollIntoView(el); return el; };
    const press = async (wt, inside) => {
      const el = await show(wt, inside);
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
    const tools = { d: dispatch, state: () => now.current, press, show, card: (name, go) => setFeature({ name, go }), end: () => { setFeature(null); setEnded(true); } };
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
      {feature && <FeatureName name={feature.name} />}
      {feature?.go && <FeatureCard key={feature.name} name={feature.name} skippable={false} onCovered={feature.go} onDone={() => setFeature({ name: feature.name })} />}
      <div ref={dot} className="tap-dot" aria-hidden="true" />
      {ended && <div className="end-card" data-wt="end-card"><Potli size={240} /><h2>Riya made it to the 30th.</h2><p>Swiggy Student Mode</p></div>}
    </>
  );
}

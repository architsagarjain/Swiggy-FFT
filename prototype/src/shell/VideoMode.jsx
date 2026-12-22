import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useStore } from '../store/store.jsx';
import Potli from '../components/Potli.jsx';
import FeatureCard, { FeatureName } from './FeatureCard.jsx';
import { returnTo, setUp } from './CoachSteps.js';
import { findElement, smoothScrollIntoView } from './CoachOverlay.jsx';
import Stage from './video/Stage.jsx';
import { COVER, EVENTS as E, LENGTH, TITLES, chapter } from './video/schedule.js';

const REACH = 0.32; // the finger sets off this long before it lands
const tap = (at, wt, inside) => [at - REACH, ({ press }) => press(wt, inside, at)];
const look = (at, wt) => [at, ({ show }) => show(wt)];
const screen = (id, name) => [chapter(id).at, ({ change }) => change(id, name)];

/**
 * What happens on the phone: [second, what]. Every time comes from video/schedule.js, which
 * reads the recorded voice-over, so each tap lands as the narrator says it.
 */
const SCRIPT = [
  // Riya, mid-month: the normal Swiggy home. Then Student Mode goes on.
  tap(E.switch, 'adda-switch', ' i'),
  tap(E.home, 'prefs-save'),
  look(E.home + 0.5, 'home-four'),
  screen('gullak', 'gullak'),
  look(chapter('gullak').at + COVER.in + 0.3, 'gullak'),
  tap(E.jar100, 'gullak-add'),
  tap(E.use, 'gullak-use'),
  tap(E.paid, 'dinner-pay'),
  screen('split', 'split'),
  tap(E.adjust, 'split-next'),
  tap(E.square, 'next-pay'),
  screen('potli', 'potli'),
  look(E.pick, 'potli-pick'),
  look(E.safety, 'potli-safety'),
  tap(E.pay, 'potli-claim'),
  // The gate. The opening then plays for about three seconds with nothing said or drawn over it.
  tap(E.gate, 'potli-skip-time'),
  tap(E.scanner, 'potli-scan'),
  tap(E.scan, 'potli-scan-btn'),
  tap(E.open, 'reveal-tap'),
  screen('khana', 'khana'),
  tap(E.notyet, 'khana-notyet'),
  tap(E.maphone, 'ask-home-view'),
  tap(E.choose, 'parent-dinners', ' button:nth-child(2)'),
  tap(E.mapays, 'parent-pay'),
  tap(E.riyaphone, 'parent-back'),
  tap(E.accept, 'home-accept'),
  tap(E.khaliya, 'khana-ate'),
  screen('back', 'outlet'),
  tap(E.add, 'outlet-first-add'),
  screen('scenes', 'backstage'),
  tap(E.rider, 'back-rider'),
  tap(E.swiggy, 'back-swiggy'),
  look(E.night20 - 0.3, 'dash-model'),
  [chapter('end').at - 0.05, ({ home }) => home()],
].sort((a, b) => a[0] - b[0]);

const query = new URLSearchParams(window.location.search);
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const narrow = () => window.innerWidth <= 960;

/** Plays the two-minute video by itself. `?video&at=47.4` starts part-way, and `&freeze` holds that moment. */
export default function VideoMode({ onDone }) {
  const { state, dispatch } = useStore();
  const now = useRef(state);
  now.current = state;
  const dot = useRef(null);
  const [t, setT] = useState(0);
  const [taps, setTaps] = useState([]);
  const [small, setSmall] = useState(narrow);
  const [feature, setFeature] = useState(null); // on a phone: { name, go } while its card is up

  useEffect(() => {
    let off = false;
    let frame;
    let i = 0;
    let t0 = 0;
    let fast = false; // catching up to ?at
    let before = performance.now();
    dispatch({ type: 'RESET' });
    dispatch({ type: 'TAB', tab: 'food', sub: 'food' });

    const find = async (wt, inside = '') => {
      for (let n = 0; n < 40 && !off; n++) {
        const el = findElement(`[data-wt="${wt}"]${inside}`, now.current.stack.at(-1).screen);
        if (el && !el.disabled) return el;
        await sleep(60);
      }
      return null;
    };
    const show = async (wt, inside) => { const el = await find(wt, inside); if (el) await smoothScrollIntoView(el); return el; };
    const press = async (wt, inside, at) => {
      const el = await show(wt, inside);
      if (!el || off) return;
      if (!fast) {
        const r = el.getBoundingClientRect();
        const m = dot.current;
        if (narrow() && m) {
          m.style.left = `${r.left + r.width / 2}px`; m.style.top = `${r.top + r.height / 2}px`;
          m.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }, { opacity: 0.9, transform: 'translate(-50%,-50%) scale(1)', offset: 0.35 }, { opacity: 0.9, transform: 'translate(-50%,-50%) scale(.8)', offset: 0.55 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.3)' }], { duration: 620 });
        }
        const phone = document.querySelector('.phone');
        const p = phone.getBoundingClientRect();
        const spot = { t: Math.max(at, t0 + 0.12), x: ((r.left + r.width / 2 - p.left) / p.width) * phone.offsetWidth, y: ((r.top + r.height / 2 - p.top) / p.height) * phone.offsetHeight };
        setTaps((all) => [...all.slice(-3), spot]);
        await sleep(Math.max(0, (spot.t - t0) * 1000));
      }
      if (!off) el.click();
    };
    const change = (id, name) => {
      const go = () => returnTo(name, now.current, dispatch);
      if (fast) go();
      else if (narrow()) setFeature({ name: TITLES[id].name, go });
      else setTimeout(() => { if (!off) go(); }, COVER.in * 1000);
    };
    const home = () => { setFeature(null); returnTo('adda', now.current, dispatch); };
    const tools = { press, show, change, home };
    const tick = (at) => {
      t0 += Math.min(0.25, (at - before) / 1000); // a hidden tab pauses it
      before = at;
      while (i < SCRIPT.length && t0 >= SCRIPT[i][0]) SCRIPT[i++][1](tools);
      if (t0 >= LENGTH) { onDone(); return; }
      flushSync(() => setT(t0));
      frame = requestAnimationFrame(tick);
    };

    const begin = async () => {
      const from = Number(query.get('at')) || 0;
      if (from > 0) {
        // Set the month up to the feature that is playing, then run its own steps quickly.
        fast = true;
        const start = ['gullak', 'split', 'potli', 'khana', 'back', 'scenes'].findLast((id) => from >= chapter(id).at + COVER.in);
        if (start) { setUp(TITLES[start].name, dispatch); await sleep(60); }
        const first = start ? chapter(start).at : 0;
        while (i < SCRIPT.length && SCRIPT[i][0] < first) i++;
        while (i < SCRIPT.length && SCRIPT[i][0] <= from && !off) { await SCRIPT[i++][1](tools); await sleep(420); }
        await sleep(400);
        fast = false;
        t0 = from;
        setT(from);
      }
      if (off) return;
      window.__video = 'ready';
      if (query.has('freeze')) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };
    begin();

    // A real key or tap stops it. The script's own clicks are not trusted events.
    const stop = (e) => { if (e.isTrusted) onDone(); };
    const arm = setTimeout(() => { window.addEventListener('keydown', stop); window.addEventListener('pointerdown', stop); }, 400);
    const size = () => setSmall(narrow());
    window.addEventListener('resize', size);
    return () => { off = true; cancelAnimationFrame(frame); clearTimeout(arm); window.removeEventListener('keydown', stop); window.removeEventListener('pointerdown', stop); window.removeEventListener('resize', size); };
  }, [dispatch, onDone]);

  if (!small) return <Stage t={t} taps={taps} />;
  return (
    <>
      {feature && <FeatureName name={feature.name} />}
      {feature?.go && <FeatureCard key={feature.name} name={feature.name} skippable={false} onCovered={feature.go} onDone={() => setFeature({ name: feature.name })} />}
      <div ref={dot} className="tap-dot" aria-hidden="true" />
      {t >= E.end && <div className="end-card" data-wt="end-card"><Potli size={240} /><h2>Riya made it to the 30th.</h2><p>Swiggy Student Mode</p></div>}
    </>
  );
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PEOPLE } from '../data/adda.js';
import Potli from '../components/Potli.jsx';
import Jar from '../components/Jar.jsx';
import { SWIGGY_PIN } from '../intro/Launch.jsx';
import coin from '../assets/coin.webp';
import './feature.css';

const Pin = () => <svg className="fc-pin" viewBox="0 0 24 24" aria-hidden="true"><path d={SWIGGY_PIN} fill="currentColor" /></svg>;
const Faces = () => <span className="fc-faces">{['you', 'aman', 'zoya', 'kabir'].map((k) => <b key={k} style={{ background: `hsl(${PEOPLE[k].hue} 55% 40%)` }}>{PEOPLE[k].name[0]}</b>)}<img src={coin} alt="" /></span>;

/** One per tour chapter: its line, and its picture. The names match CHAPTERS. */
export const FEATURES = {
  'Near you': ['Outlets rated by students who know the city', <Pin />],
  Split: ['The next order settles what you owe', <Faces />],
  Save: ['₹25 at a time becomes a Potli', <Jar rows={4} size={200} />],
  Buy: ['A ₹99 surprise from a shop nearby', <Potli size={250} stage={3} />],
  Send: ['A Potli from home, on a bad day', <Potli size={250} tag="From Ma. Eat well." />],
  'Behind the scenes': ['What the shop, the rider and Swiggy see', <Potli size={250} />],
};

export const CARD_MS = 2100;
/** The cloth covers everything from here, so change the screen underneath now. */
export const COVERED_MS = 420;
const SWEEP_MS = 380;

/**
 * Says which feature comes next: a cloth sweeps up, names it, and sweeps away.
 * Mount it with a new `key` each time. A tap or key moves on early and never reaches the
 * phone underneath, unless `skippable` is off (Video mode, where either one stops the video).
 */
export default function FeatureCard({ name, at, of, onCovered, onDone, skippable = true }) {
  const calm = useReducedMotion();
  const calls = useRef({});
  calls.current = { onCovered, onDone };
  const [leaving, setLeaving] = useState(false);
  const born = useRef(0);
  const exit = useRef([]);
  const leaveIn = useCallback((ms) => {
    exit.current.forEach(clearTimeout);
    exit.current = [setTimeout(() => setLeaving(true), ms), setTimeout(() => calls.current.onDone?.(), ms + SWEEP_MS)];
  }, []);
  useEffect(() => {
    born.current = performance.now();
    const covered = setTimeout(() => calls.current.onCovered?.(), COVERED_MS);
    leaveIn(CARD_MS - SWEEP_MS);
    return () => { clearTimeout(covered); exit.current.forEach(clearTimeout); };
  }, [leaveIn]);

  // Early, but never before the screen underneath has changed.
  const hurry = useCallback(() => {
    const age = performance.now() - born.current;
    if (age < CARD_MS - SWEEP_MS) leaveIn(Math.max(0, COVERED_MS + 40 - age));
  }, [leaveIn]);
  useEffect(() => {
    if (!skippable) return undefined;
    const onKey = (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) hurry(); };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [skippable, hurry]);
  const [line, art] = FEATURES[name];
  const inUp = (delay, y = 46) => (calm ? {} : { initial: { y, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { type: 'spring', stiffness: 260, damping: 24, delay } });
  return (
    <div className="feature-shield" onClick={skippable ? hurry : undefined}>
    <motion.div
      className="feature-card" data-wt="feature-card" role="status"
      initial={calm ? { opacity: 0 } : { y: '104%' }}
      animate={calm ? { opacity: leaving ? 0 : 1 } : { y: leaving ? '-104%' : '0%' }}
      transition={{ duration: SWEEP_MS / 1000, ease: leaving ? [0.64, 0, 0.78, 0] : [0.22, 1, 0.36, 1] }}
    >
      <motion.div className="fc-art" {...inUp(0.24, 90)}>{art}</motion.div>
      <div className="fc-text">
        <motion.div className="fc-count" {...inUp(0.28)}>{at} of {of}</motion.div>
        <motion.h2 {...inUp(0.33)}>{name}</motion.h2>
        <motion.p {...inUp(0.4)}>{line}</motion.p>
      </div>
    </motion.div>
    </div>
  );
}

/** Beside the phone on wide screens, so the feature's name stays up while it plays. */
export function FeatureName({ name, at, of }) {
  return (
    <motion.div key={name} className="feature-name" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
      <span>{at} of {of}</span><b>{name}</b><i>{FEATURES[name][0]}</i>
    </motion.div>
  );
}

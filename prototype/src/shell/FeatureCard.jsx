import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PEOPLE } from '../data/adda.js';
import DishArt from '../components/DishArt.jsx';
import Potli from '../components/Potli.jsx';
import Jar from '../components/Jar.jsx';
import coin from '../assets/coin.webp';
import './feature.css';

const Faces = () => <span className="fc-faces">{['you', 'aman', 'zoya', 'kabir'].map((k) => <b key={k} style={{ background: `hsl(${PEOPLE[k].hue} 55% 40%)` }}>{PEOPLE[k].name[0]}</b>)}<img src={coin} alt="" /></span>;

/** Ma's question, and the dinner she sends. */
export const MaAsks = ({ size = 220 }) => (
  <span className="ma-asks" style={{ width: size, fontSize: size * 0.105 }}>
    <b>Khana khaya?</b>
    <DishArt kind="thali" size={size * 0.68} />
  </span>
);

/** One per tour chapter, in the deck's words: when, which fix, what it does, its picture. */
export const FEATURES = {
  Gullak: { day: 'Day 16', fix: 1, line: 'Sets aside ₹25 an order, for when money is tight', art: <Jar rows={4} size={200} /> },
  Split: { day: 'Day 18', fix: 2, line: 'The next order settles what she’s owed', art: <Faces /> },
  Potli: { day: 'Day 21', fix: 3, line: 'A surprise meal for ₹119, at her hostel gate', art: <Potli size={250} /> },
  'Khana Khaya?': { day: 'Day 24', fix: 4, line: 'Ma pays for dinner from Kolkata', art: <MaAsks size={270} /> },
  'She goes back': { day: 'Day 30', line: 'The shop she loved, at full price', art: <Potli size={250} stage={3} /> },
  'Behind the scenes': { line: 'One Potli evening: 90\u00a0minutes, one planned trip', art: <Potli size={250} /> },
};
const When = ({ day, fix }) => (day ? <>{day && <b>{day}</b>}{fix && <span>Fix {fix} of 4</span>}</> : null);

export const CARD_MS = 2100;
/** The cloth covers everything from here, so change the screen underneath now. */
export const COVERED_MS = 420;
const SWEEP_MS = 380;

/**
 * Says which feature comes next: a cloth sweeps up, names it, and sweeps away.
 * Mount it with a new `key` each time. A tap or key moves on early and never reaches the
 * phone underneath, unless `skippable` is off (Video mode, where either one stops the video).
 */
export default function FeatureCard({ name, onCovered, onDone, skippable = true }) {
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
  const { line, art, ...when } = FEATURES[name];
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
        {when.day && <motion.div className="fc-when" {...inUp(0.28)}><When {...when} /></motion.div>}
        <motion.h2 {...inUp(0.33)}>{name}</motion.h2>
        <motion.p {...inUp(0.4)}>{line}</motion.p>
      </div>
    </motion.div>
    </div>
  );
}

/** Beside the phone on wide screens, so the feature's name stays up while it plays. */
export function FeatureName({ name }) {
  const { line, art: _, ...when } = FEATURES[name];
  return (
    <motion.div key={name} className="feature-name" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
      {when.day && <div className="fc-when"><When {...when} /></div>}<strong>{name}</strong><i>{line}</i>
    </motion.div>
  );
}

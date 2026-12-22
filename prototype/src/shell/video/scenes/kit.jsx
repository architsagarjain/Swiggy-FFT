import React from 'react';
import { EVENTS, chapter, say } from '../schedule.js';
import coinPic from '../../../assets/coin.webp';
import jarPic from '../../../assets/jar.webp';
import jarCoin from '../../../assets/jar-coin.webp';
import './first.css';

/* ---- time: everything here is a pure function of seconds ---- */
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, p) => a + (b - a) * p;
/** 0 before a, 1 after b, straight in between. */
export const seg = (t, a, b) => clamp((t - a) / (b - a || 1e-6));
export const out = (p) => 1 - (1 - p) ** 3;
export const inn = (p) => p * p * p;
export const io = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
/** 0 to 1 with a real overshoot and settle. `s` seconds since it was let go. */
export const spring = (s, hz = 1.9, damp = 6.2) => (s <= 0 ? 0 : 1 - Math.exp(-damp * s) * Math.cos(2 * Math.PI * hz * s));
/** A knock that dies away: 0 at rest, first swing positive. */
export const knock = (s, hz = 3, damp = 6) => (s <= 0 ? 0 : Math.exp(-damp * s) * Math.sin(2 * Math.PI * hz * s));
/** In at a, out at b. */
export const show = (t, a, b = Infinity, fade = 0.25) => Math.min(seg(t, a, a + fade), 1 - seg(t, b - fade, b));

/* ---- the voice and the phone, in seconds since the chapter began ---- */
/** When the voice says `word` (the nth time) in a chapter. */
export const cue = (id, word, nth = 1) => say(id, word, nth) - chapter(id).at;
/** When the phone does something: a name from EVENTS in schedule.js. */
export const moment = (id, name) => EVENTS[name] - chapter(id).at;

/** The moment an event from Stage's `events` happened, or the fallback until it has. */
export const when = (t, since, fallback) => (since >= 0 ? t - since : fallback);

/* ---- pieces ---- */
/** Puts anything at x, y in the 1920x1080 stage. `a`: which part of its width sits at x (0 left edge, 0.5 centre). */
export function At({ x, y, a = 0.5, s = 1, sy, r = 0, o = 1, z, children, className = '', style }) {
  if (o <= 0.001 || s === 0) return null;
  return <div className={`k-at ${className}`} style={{ transform: `translate(${x}px, ${y}px) translate(${-a * 100}%, -50%) rotate(${r}deg) scale(${s}, ${sy ?? s})`, transformOrigin: `${a * 100}% 50%`, opacity: o < 1 ? o : undefined, zIndex: z, ...style }}>{children}</div>;
}
export const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const Big = ({ children, size = 150, className = '' }) => <div className={`k-big ${className}`} style={{ fontSize: size }}>{children}</div>;
export const Say = ({ children, size = 34, className = '' }) => <div className={`k-say ${className}`} style={{ fontSize: size }}>{children}</div>;
export const DayChip = ({ day, size = 34 }) => <div className="k-day" style={{ fontSize: size }}>Day {day}</div>;
export const Bubble = ({ children, mine = false, size = 46 }) => <div className={`k-bubble${mine ? ' mine' : ''}`} style={{ fontSize: size }}>{children}</div>;

const HUES = { Riya: 24, Aman: 210, Zoya: 275, Kabir: 340, Ma: 16 };
/** The same discs as the app: Riya R, Aman A, Zoya Z, Kabir K, Ma. */
export const Person = ({ name, size = 170 }) => (
  <div className="k-person" style={{ width: size, height: size, fontSize: size * (name === 'Ma' ? 0.38 : 0.46), background: name === 'Ma' ? '#c23a00' : `hsl(${HUES[name]} 55% 40%)`, borderWidth: size * 0.045 }}>{name === 'Ma' ? 'Ma' : name[0]}</div>
);
/** The Swiggy coin. `turn` in degrees spins it on its edge. */
export const Coin = ({ size = 110, turn = 0 }) => <img src={coinPic} alt="" style={{ display: 'block', width: size, transform: turn ? `perspective(${size * 5}px) rotateY(${turn}deg)` : undefined }} />;

/** A point p (0 to 1) of the way along an arc between two points, lifted by `up`. */
export const arc = ([x0, y0], [x1, y1], p, up = 260) => [mix(x0, x1, p), mix(y0, y1, p) - 4 * up * p * (1 - p)];
/**
 * A coin thrown along an arc at `start`, landing `dur` later, with a short trail of its own ghosts.
 * It shows only in flight.
 */
export function CoinThrow({ t, start, dur = 0.9, from, to, up = 260, size = 110, end = size, spins = 1, label, z }) {
  const p = (t - start) / dur;
  if (p < 0 || p >= 1) return null;
  const at = (q) => arc(from, to, q, up);
  return (
    <>
      {[4, 3, 2, 1].map((k) => { const q = p - k * 0.034; if (q < 0) return null; const [x, y] = at(q); return <At key={k} x={x} y={y} z={z} o={0.2 - k * 0.036}><span className="k-ghost" style={{ width: mix(size, end, q) * (0.86 - k * 0.09) }} /></At>; })}
      <At x={at(p)[0]} y={at(p)[1]} z={z} r={Math.sin(p * Math.PI) * 14}>
        <Coin size={mix(size, end, p)} turn={io(p) * 360 * spins} />
        {label && <b className="k-coinlabel" style={{ fontSize: size * 0.34 }}>{label}</b>}
      </At>
    </>
  );
}

const COLS = [[20.9, 0], [39.6, 2], [58.4, -2], [79.4, 3]];
const ORDER = [1, 3, 0, 2];
/**
 * The savings jar. `drops`: the second each row of four coins falls in (or a coin's own time, as 16 numbers).
 * `gone`: how many coins have left again, from the top.
 */
export function JarAt({ t, drops, gone = 0, size = 420 }) {
  const h = (size * 696) / 520;
  const each = drops.length > 4;
  const n = each ? drops.length : drops.length * 4;
  return (
    <div className="k-jar" style={{ width: size, height: h }}>
      <img src={jarPic} alt="" style={{ width: size, left: 0, top: 0 }} />
      {Array.from({ length: n }, (_, k) => {
        const row = Math.floor(k / 4);
        const col = ORDER[k % 4];
        const s = t - (each ? drops[k] : drops[row] + (k % 4) * 0.075);
        if (s < 0 || k >= n - gone) return null;
        const fall = h * (0.55 - row * 0.1194);
        const T = 0.3;
        // falls, then two small bounces
        const y = s < T ? -fall * (1 - (s / T) ** 2) : -Math.abs(Math.sin(((s - T) / 0.17) * Math.PI)) * h * 0.035 * Math.exp(-(s - T) * 9);
        return <img key={k} src={jarCoin} alt="" style={{ width: size * 0.243, left: `${COLS[col][0] + (row % 2) * 0.5 - 12.1}%`, top: `${84.9 - row * 11.94 - 6.9}%`, transform: `translateY(${y}px) rotate(${COLS[col][1] + (row % 2) * 2 + (1 - clamp(s / 0.5)) * (k % 2 ? 24 : -20)}deg)`, opacity: clamp(s / 0.06) }} />;
      })}
    </div>
  );
}
/** The app's switch, `p` 0 off to 1 on. */
export const Switch = ({ p, w = 420 }) => (
  <div className="k-switch" style={{ width: w, height: w * 0.52, background: `color-mix(in srgb, #ff5200 ${clamp(p) * 100}%, #8b8f99)` }}>
    <i style={{ width: w * 0.42, height: w * 0.42, left: w * 0.05 + p * w * 0.48, top: w * 0.05, transform: `scaleX(${1 + 0.35 * Math.max(0, 4 * p * (1 - p))})` }} />
  </div>
);
export const Tick = ({ size = 56 }) => <svg className="k-tick" width={size} height={size} viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#ff5200" /><path d="M6.8 12.6l3.5 3.5 7-7.6" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

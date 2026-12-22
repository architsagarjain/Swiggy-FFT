import React from 'react';
import { clamp, seg } from './kit.jsx';
import { EVENTS, chapter, say } from '../schedule.js';
import closed from '../../../assets/potli-closed.webp';
import './second.css';

/* Art and easings for the second half. The voice, people, coins and bubbles are in kit.jsx. */
/** Seconds into a chapter when a word is said (its nth time), or when something happens on the phone. */
export const cue = (id, word, nth) => say(id, word, nth) - chapter(id).at;
export const on = (id, event) => EVENTS[event] - chapter(id).at;
export const ease = (t, a, b) => { const s = seg(t, a, b); return s * s * s * (10 + s * (6 * s - 15)); };
export const land = (t, a, b) => 1 - (1 - seg(t, a, b)) ** 3;
/** A drop from above that hits at `at`: height left (1 to 0), and the squash after. */
export const drop = (t, at, len = 0.45) => 1 - seg(t, at - len, at) ** 2;
export const squash = (t, at, amt = 0.2) => (t < at ? 0 : amt * Math.exp(-7 * (t - at)) * Math.cos((t - at) * 19));

/** A tied Potli standing on y. `sq` squashes it from the base. */
export function Pouch({ x, y, h, sq = 0, r = 0, o = 1, shadow = true, style }) {
  if (o <= 0.002 || h <= 1) return null;
  const w = h * 0.66;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: o, transformOrigin: '50% 97%', transform: `rotate(${r}deg) scale(${1 + sq * 0.7},${1 - sq})`, ...style }}>
      {shadow && <i style={{ position: 'absolute', left: '8%', right: '8%', bottom: -h * 0.02, height: h * 0.09, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(120,40,0,.34), rgba(120,40,0,0))' }} />}
      <img src={closed} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none' }} />
    </div>
  );
}
/** A shop with an awning. `lit` 0 to 1 warms its window. */
export function Shop({ name, w = 200, lit = 1 }) {
  const n = 6;
  const cw = 200 / n;
  return (
    <svg width={w} height={w * 1.15} viewBox="0 0 200 230" style={{ overflow: 'visible' }}>
      <rect x="14" y="66" width="172" height="164" rx="6" fill="#fff6f0" />
      <rect x="14" y="66" width="172" height="30" fill="#8f3a12" opacity=".14" />
      <rect x="28" y="104" width="86" height="72" rx="6" fill="#ffc48f" /><rect x="28" y="104" width="86" height="72" rx="6" fill="#ffe2a8" opacity={lit} />
      <path d="M28 158h86v12a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6z" fill="#b5501f" />
      <circle cx="50" cy="152" r="8" fill="#e8873d" /><circle cx="71" cy="150" r="10" fill="#d9692a" /><circle cx="93" cy="152" r="8" fill="#e8873d" />
      <rect x="126" y="104" width="46" height="126" rx="5" fill="#c2561f" /><rect x="133" y="112" width="32" height="50" rx="4" fill="#ffd9a6" /><circle cx="134" cy="178" r="3.4" fill="#ffd9a6" />
      <rect x="14" y="190" width="104" height="40" fill="#f3c9ae" />
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M${i * cw + (i === 0 ? 8 : 0)} 40H${(i + 1) * cw - (i === n - 1 ? 8 : 0)}L${(i + 1) * cw} 78a${cw / 2} ${cw / 2.3} 0 0 1-${cw} 0z`} fill={i % 2 ? '#fffaf6' : '#ff5200'} />)}
      <rect x="10" y="2" width="180" height="40" rx="9" fill="#1f1a17" />
      <text x="100" y="29" textAnchor="middle" fontSize={name.length > 13 ? 19 : 23} fontWeight="800" letterSpacing="-.5" fill="#fff" fontFamily="var(--font)">{name}</text>
    </svg>
  );
}

/** The delivery scooter, facing right. `spin` turns the wheels, `lean` dips the nose, `load` 0 to 1 fills the box. */
export function Scooter({ w = 330, spin = 0, lean = 0, load = 1 }) {
  const wheel = (cx) => (
    <g transform={`translate(${cx} 176)`}><circle r="31" fill="#1f1a17" /><circle r="17" fill="#f4e4da" /><g transform={`rotate(${spin})`} stroke="#8c7a70" strokeWidth="4"><path d="M-15 0H15M0-15V15" /></g><circle r="5" fill="#1f1a17" /></g>
  );
  return (
    <svg width={w} height={w * 0.7} viewBox="0 0 300 210" style={{ overflow: 'visible' }}>
      <ellipse cx="150" cy="208" rx="136" ry="8" fill="#782800" opacity=".18" />
      <g transform={`rotate(${lean} 240 176)`}>
        {/* the box, with Potlis looking out */}
        <g>
          {[[20, 0.92], [60, 1], [42, 1.12]].map(([bx, s], i) => <image key={i} href={closed} x={bx - 22 * s} y={78 - 62 * s + 40 * (1 - clamp(load * 3 - i))} width={44 * s} height={66 * s} opacity={clamp(load * 3 - i)} />)}
          <path d="M6 74h84a6 6 0 0 1 6 6v52a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V80a6 6 0 0 1 6-6z" fill="#ff5200" /><path d="M0 84h96v8H0z" fill="#d94400" />
          <g transform="translate(34 98) scale(1.25)" fill="#fff"><circle cx="11" cy="10" r="10" /><path d="M2.500 15.500L11 30l8.500-14.500z" /></g>
        </g>
        {/* body */}
        <path d="M36 140h92c10 0 16 6 20 14l8 16h42l34-88 18 6-30 92c-3 9-10 14-20 14H70c-26 0-42-20-34-54z" fill="#1f1a17" />
        <path d="M100 128h54c9 0 13 7 10 14l-3 8h-58z" fill="#6f3b22" />
        <path d="M232 84l20-8 8 26c14 8 18 26 14 42l-24 4z" fill="#ff5200" /><circle cx="262" cy="98" r="9" fill="#ffe9bd" />
        <path d="M226 66l28-6" stroke="#1f1a17" strokeWidth="9" strokeLinecap="round" />
        {/* rider */}
        <path d="M128 126l54 6 10 42" fill="none" stroke="#463d38" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" /><path d="M184 178h26" stroke="#1f1a17" strokeWidth="13" strokeLinecap="round" />
        <path d="M112 128c-6-34 4-62 28-70 16-5 28 5 27 22l-6 50z" fill="#ff5200" /><path d="M150 78l36 24 46-30" fill="none" stroke="#e04300" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" /><circle cx="233" cy="70" r="8" fill="#a8663f" />
        <circle cx="160" cy="36" r="21" fill="#a8663f" /><path d="M137 38c-3-24 12-36 28-35 17 1 26 15 23 31l-20-3-6 9z" fill="#1f1a17" /><path d="M166 31l22 3-1 7-20-2z" fill="#ffc7a8" />
      </g>
      {wheel(62)}{wheel(240)}
    </svg>
  );
}

/** The hostel's gate, standing on its base. `lamp` 0 to 1 lights it. */
export function HostelGate({ w = 460, lamp = 1, open = 0 }) {
  return (
    <svg width={w} height={w * 1.04} viewBox="0 0 460 480" style={{ overflow: 'visible' }}>
      <ellipse cx="230" cy="478" rx="236" ry="12" fill="#782800" opacity=".16" />
      {/* the building behind */}
      <path d="M78 150h304v328H78z" fill="#f3b390" /><path d="M78 150h304v20H78z" fill="#e09468" />
      {[0, 1, 2, 3].map((c) => [0, 1].map((r) => <rect key={`${c}${r}`} x={104 + c * 68} y={190 + r * 62} width="44" height="40" rx="4" fill="#fff0c9" opacity={clamp(lamp * 1.6 - ((c * 3 + r * 2) % 5) * 0.14, 0.35, 1)} />))}
      {/* gate leaves */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side < 0 ? 62 : 398} 0) scale(${(side < 0 ? 1 : -1) * (1 - open * 0.72)} 1)`} stroke="#1f1a17" strokeWidth="8" strokeLinecap="round">
          <path d="M6 330h158M6 456h158" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${14 + i * 29} ${318 - i * 5}V470`} />)}
        </g>
      ))}
      {/* pillars and the sign */}
      {[0, 398].map((px) => <g key={px}><rect x={px} y="150" width="62" height="328" rx="5" fill="#c2501a" /><rect x={px - 8} y="138" width="78" height="22" rx="6" fill="#8f3410" /><rect x={px} y="260" width="62" height="12" fill="#a84212" /><rect x={px} y="380" width="62" height="12" fill="#a84212" /><circle cx={px + 31} cy="116" r="58" fill="#ffd27a" opacity={0.34 * lamp} /><circle cx={px + 31} cy="116" r="21" fill={lamp > 0.5 ? '#fff3cf' : '#e8b88f'} /></g>)}
      <path d="M-6 96C120 18 340 18 466 96V34C340-40 120-40-6 34z" fill="#1f1a17" />
      <path id="hg-arc" d="M20 73C130 2 330 2 440 73" fill="none" /><text fontSize="43" fontWeight="800" letterSpacing="7" fill="#fff" fontFamily="var(--font)" textAnchor="middle"><textPath href="#hg-arc" startOffset="50%">HOSTEL GATE</textPath></text>
    </svg>
  );
}

/** One street across the whole stage, passing behind the phone. */
export const Street = ({ y, p = 1, o = 1 }) => (
  <svg width="2720" height="60" viewBox="0 0 2720 60" style={{ position: 'absolute', left: -400, top: y - 8, opacity: o }}>
    <path d={`M0 12H${2720 * p}`} stroke="#8f3410" strokeWidth="9" strokeLinecap="round" opacity=".85" />
    <path d={`M0 40H${2720 * p}`} stroke="#d9723c" strokeWidth="6" strokeLinecap="round" strokeDasharray="46 38" opacity=".55" />
  </svg>
);
/** The small shop on a card. */
export const ShopIcon = ({ lit = 0 }) => (
  <svg width="66" height="62" viewBox="0 0 66 62" style={{ flex: 'none' }}>
    <path d="M8 28h50v28a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill={lit > 0.5 ? '#ffd9c4' : '#ffe6d9'} /><path d="M15 36h18v14H15z" fill="#ffb27f" /><path d="M39 36h12v24H39z" fill={lit > 0.5 ? '#1f1a17' : '#b5501f'} />
    <path d="M9 4h48l7 20a8 8 0 0 1-15.500 0 8 8 0 0 1-15.500 0 8 8 0 0 1-15.500 0A8 8 0 0 1 2 24z" fill={lit > 0.5 ? '#fff' : '#ff5200'} />
  </svg>
);

/** Kolkata: the Howrah Bridge over the river, lamps lit. */
export function Howrah({ w = 600, lit = 1 }) {
  const top = (x) => (x < 170 ? 210 - ((x - 20) / 150) * 150 : x > 430 ? 60 + ((x - 430) / 150) * 150 : 60 + 62 * Math.sin(((x - 170) / 260) * Math.PI));
  const xs = Array.from({ length: 17 }, (_, i) => 20 + i * 35);
  return (
    <svg width={w} height={w * 0.46} viewBox="0 0 600 276" style={{ overflow: 'visible' }}>
      <path d="M0 236h600v26a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12z" fill="#e8895a" /><path d="M40 254h90M190 262h120M400 252h110" stroke="#ffd1b0" strokeWidth="5" strokeLinecap="round" />
      <g stroke="#a8430f" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${xs.map((x) => `${x} ${top(x)}`).join('L')}`} strokeWidth="11" />
        <path d="M0 212H600" strokeWidth="13" /><g strokeWidth="5">{xs.slice(1, -1).map((x, i) => <path key={x} d={`M${x} ${top(x)}V210M${x} ${top(x)}L${x + (i < 7 ? -35 : 35)} 210`} />)}</g>
        <path d="M170 40V238M430 40V238" strokeWidth="19" />
      </g>
      <path d="M150 238h40l8 20h-56zM410 238h40l8 20h-56z" fill="#8f3410" />
      {xs.filter((_, i) => i % 2).map((x) => <g key={x}><circle cx={x} cy="203" r="17" fill="#ffd27a" opacity={0.45 * lit} /><circle cx={x} cy="203" r="6" fill={lit > 0.6 ? '#fff6d8' : '#ffd9a6'} /></g>)}
    </svg>
  );
}
/** Gurugram: Riya's hostel, among the towers. */
export function Hostel({ w = 420, lit = 1 }) {
  return (
    <svg width={w} height={w * 0.66} viewBox="0 0 420 276" style={{ overflow: 'visible' }}>
      <path d="M-70 98h74v176h-74zM-34 52h32v60h-32zM402 58h84v216h-84z" fill="#f2ab84" /><path d="M-56 116h16v14h-16zM-26 116h16v14h-16zM-56 150h16v14h-16zM-26 150h16v14h-16zM418 80h18v14h-18zM450 80h18v14h-18zM418 116h18v14h-18zM450 116h18v14h-18zM418 152h18v14h-18zM450 152h18v14h-18z" fill="#ffdcc4" />
      <rect x="22" y="22" width="362" height="252" rx="10" fill="#c2501a" /><path d="M10 14h386a8 8 0 0 1 8 8v14H2V22a8 8 0 0 1 8-8z" fill="#8f3410" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => (r === 2 && c === 2 ? null : <rect key={`${r}${c}`} x={48 + c * 66} y={58 + r * 70} width="46" height="44" rx="5" fill="#ffe7a8" opacity={r === 1 && c === 3 ? Math.max(0.35, lit * 1.4) : 0.22 + 0.6 * clamp(lit * 1.7 - ((c * 5 + r * 3) % 7) * 0.13)} />)))}
      <path d="M176 274v-66a33 33 0 0 1 66 0v66z" fill="#1f1a17" /><path d="M186 274v-64a23 23 0 0 1 46 0v64z" fill="#ffcf8c" />
    </svg>
  );
}

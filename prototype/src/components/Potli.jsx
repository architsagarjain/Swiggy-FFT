import React from 'react';
import { motion } from 'framer-motion';
import { tagLines } from '../lib/adda.js';

const SOFT = { type: 'spring', stiffness: 90, damping: 15 };
const BODY = [
  'M98 98 C 66 116, 24 142, 22 190 C 20 230, 62 244, 120 244 C 178 244, 220 230, 218 190 C 216 142, 174 116, 142 98 Z',
  'M78 214 C 40 208, 2 196, -30 178 C -22 222, 42 250, 120 250 C 198 250, 262 222, 270 178 C 238 196, 200 208, 162 214 Z',
];
const FRILL = [
  'M99 100 C 90 80, 60 66, 62 40 C 76 50, 88 38, 98 26 C 106 42, 114 34, 122 22 C 130 38, 140 34, 148 28 C 154 42, 166 48, 180 42 C 180 66, 152 80, 141 100 Z',
  'M60 222 C 30 206, -6 196, -30 178 C 10 176, 44 168, 74 158 C 92 166, 108 158, 122 150 C 136 160, 150 164, 168 158 C 198 168, 232 176, 270 178 C 246 196, 210 206, 180 222 Z',
];

/**
 * The Potli: a cloth bundle tied with string, with a name tag on the front.
 * `layer`: 'back' or 'front' draws half of it, so food can sit inside the cloth.
 * `stage`: 0 tied, 1 the bow comes loose, 2 the string is off and the cloth lies open.
 */
export default function Potli({ size = 120, stage = 0, wiggle = false, tag, layer }) {
  const id = React.useId().replace(/:/g, '');
  const open = stage >= 2;
  const lines = tag ? tagLines(tag) : [];
  const w = Math.max(74, Math.max(0, ...lines.map((l) => l.length)) * 8.4 + 30);
  const h = lines.length > 1 ? 56 : 40;
  const shape = (d) => ({ initial: false, animate: { d: d[open ? 1 : 0] }, transition: SOFT });
  return (
    <motion.svg
      width={size} height={size * 1.08} viewBox="0 0 240 260" aria-hidden="true"
      style={{ overflow: 'visible', display: 'block', transformOrigin: '50% 95%' }}
      animate={wiggle ? { rotate: [0, -2.5, 2.5, -1.5, 1.5, 0] } : { rotate: 0 }}
      transition={wiggle ? { duration: 0.8, repeat: Infinity, repeatDelay: 1.4 } : SOFT}
    >
      <defs>
        <pattern id={id} width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M15 8l4 7-4 7-4-7Z" fill="#ffede3" /><circle r="2" fill="#ffede3" /><circle cx="30" r="2" fill="#ffede3" /><circle cy="30" r="2" fill="#ffede3" /><circle cx="30" cy="30" r="2" fill="#ffede3" />
        </pattern>
        <radialGradient id={`${id}s`} cx=".38" cy=".3" r=".85"><stop offset="0" stopColor="#fff" stopOpacity=".26" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#5a1500" stopOpacity=".34" /></radialGradient>
      </defs>
      {layer !== 'front' && <>
      <motion.ellipse cx="120" cy="245" ry="8" fill="rgba(31,26,23,.2)" initial={false} animate={{ rx: open ? 140 : 88 }} transition={SOFT} />

      <motion.path {...shape(FRILL)} fill="#d94400" />
      <motion.path {...shape(FRILL)} fill={`url(#${id})`} opacity=".55" />
      <motion.g initial={false} animate={{ opacity: open ? 0 : 1 }} transition={{ duration: open ? 0.08 : 0.25 }}>
        <path d="M104 96q-10-24-24-40M114 96q-4-28-10-52M126 96q2-30 4-54M136 96q10-22 26-36" stroke="#9c2f00" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".6" />
      </motion.g>

      </>}

      {layer !== 'back' && <>
      <motion.path {...shape(BODY)} fill="#ff5200" />
      <motion.path {...shape(BODY)} fill={`url(#${id})`} opacity=".9" />
      <motion.path {...shape(BODY)} fill={`url(#${id}s)`} />
      <motion.g initial={false} animate={{ opacity: open ? 0 : 1 }} transition={{ duration: open ? 0.08 : 0.25 }}>
        <path d="M104 104q-22 22-42 34M112 106q-8 26-20 42M128 106q8 26 20 42M136 104q22 22 42 34" stroke="#9c2f00" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".45" />
      </motion.g>

      {/* the string: two loops pull through, then the whole thing drops away */}
      <motion.g initial={false} animate={open ? { y: 150, x: 34, rotate: 26, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }} transition={{ duration: 0.55, ease: 'easeIn' }}>
        <path d="M95 97q25 11 50 0" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        <path d="M95 97q25 11 50 0" fill="none" stroke="#e8cdbd" strokeWidth="2" strokeDasharray="3 5" strokeLinecap="round" />
        {[-1, 1].map((k) => (
          <React.Fragment key={k}>
            <motion.path
              fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" initial={false}
              animate={{ d: stage >= 1 ? `M120 104 C ${120 + k * 3} 106, ${120 + k * 5} 107, ${120 + k * 4} 109 C ${120 + k * 4} 109, ${120 + k * 3} 107, 120 104` : `M120 104 C ${120 + k * 20} 78, ${120 + k * 50} 78, ${120 + k * 46} 98 C ${120 + k * 42} 114, ${120 + k * 18} 112, 120 104` }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            />
            <motion.path
              fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" initial={false}
              animate={{ d: stage >= 1 ? `M120 106 C ${120 + k * 26} 112, ${120 + k * 54} 104, ${120 + k * 92} 120` : `M120 106 C ${120 + k * 10} 118, ${120 + k * 16} 124, ${120 + k * 30} 134` }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            />
          </React.Fragment>
        ))}
        <circle cx="120" cy="104" r="7" fill="#fff" />
      </motion.g>

      {tag && (
        <motion.g initial={false} animate={open ? { y: 96, x: -86, rotate: -16, opacity: 0 } : { y: 0, x: 0, rotate: -4, opacity: 1 }} transition={{ duration: 0.6, ease: 'easeIn' }} style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}>
          <path d="M120 106v44" stroke="#fff" strokeWidth="3" />
          <g transform={`translate(${120 - w / 2} 146)`}>
            <rect y="3" width={w} height={h} rx="7" fill="rgba(90,21,0,.3)" />
            <rect width={w} height={h} rx="7" fill="#fffaf6" />
            <circle cx={w / 2} cy="8" r="3.6" fill="#ff5200" />
            {lines.map((l, i) => <text key={l} x={w / 2} y={29 + i * 18} textAnchor="middle" fill="#1f1a17" style={{ font: '800 15px var(--font)', letterSpacing: '-.01em' }}>{l}</text>)}
          </g>
        </motion.g>
      )}
      </>}
    </motion.svg>
  );
}

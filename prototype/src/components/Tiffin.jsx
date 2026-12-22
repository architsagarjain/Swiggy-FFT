import React from 'react';
import { motion } from 'framer-motion';

const SPRING = { type: 'spring', stiffness: 210, damping: 19 };

function Steel({ id }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#868d99" /><stop offset=".12" stopColor="#dfe3e8" /><stop offset=".28" stopColor="#ffffff" />
        <stop offset=".5" stopColor="#c0c6cf" /><stop offset=".74" stopColor="#eef0f3" /><stop offset="1" stopColor="#7b828e" />
      </linearGradient>
    </defs>
  );
}

/**
 * The steel dabba. `stage`: 0 shut, 1 clasps off, 2 lid up, 3 tiers apart.
 */
export default function Tiffin({ size = 120, stage = 0, wiggle = false }) {
  const id = React.useId().replace(/:/g, '');
  const s = `url(#${id})`;
  const tiers = [0, 1, 2];
  const lift = stage >= 3 ? 20 : 0;
  return (
    <motion.svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 200 240"
      style={{ overflow: 'visible', display: 'block' }}
      animate={wiggle ? { rotate: [0, -3, 3, -2, 2, 0] } : { rotate: 0 }}
      transition={wiggle ? { duration: 0.7, repeat: Infinity, repeatDelay: 1.1 } : SPRING}
      aria-hidden="true"
    >
      <Steel id={id} />
      <ellipse cx="100" cy="230" rx="74" ry="8" fill="rgba(0,0,0,.22)" />
      {/* tiers, bottom first */}
      {tiers.map((i) => (
        <motion.g key={i} initial={false} animate={{ y: -i * lift }} transition={SPRING}>
          <path d={`M34 ${182 - i * 46}h132v36q0 8-10 8H44q-10 0-10-8Z`} fill={s} />
          <path d={`M36 ${204 - i * 46}h128`} stroke="rgba(90,98,112,.35)" strokeWidth="1.5" />
          <ellipse cx="100" cy={182 - i * 46} rx="66" ry="9" fill="#a3aab5" />
          <ellipse cx="100" cy={182 - i * 46} rx="61" ry="7" fill={['#e8a63a', '#fbf4e2', '#b8452a'][i]} />
          <rect x="29" y={180 - i * 46} width="142" height="7" rx="3.5" fill={s} />
        </motion.g>
      ))}
      {/* lid + handle */}
      <motion.g
        initial={false}
        animate={{ y: stage >= 2 ? -96 : 0, x: stage >= 2 ? 36 : 0, rotate: stage >= 2 ? 22 : 0 }}
        transition={SPRING}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        <path d="M34 92q0-24 66-24t66 24Z" fill={s} />
        <rect x="28" y="87" width="144" height="9" rx="4.5" fill={s} />
        <path d="M58 77q18-6 44-6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
        <path d="M66 70V54q0-26 34-26t34 26v16" fill="none" stroke="#7b828e" strokeWidth="8" strokeLinecap="round" />
        <path d="M66 70V54q0-26 34-26t34 26v16" fill="none" stroke="#dfe3e8" strokeWidth="4" strokeLinecap="round" />
        <rect x="80" y="22" width="40" height="12" rx="6" fill="#fc8019" />
      </motion.g>
      {/* side clasps */}
      {[1, -1].map((dir) => (
        <motion.rect
          key={dir}
          initial={false}
          x={dir === 1 ? 168 : 22}
          y="84"
          width="10"
          height="134"
          rx="5"
          fill="#69707c"
          animate={stage >= 1 ? { rotate: dir * 26, x: dir * 16, opacity: stage >= 2 ? 0 : 1 } : { rotate: 0, x: 0, opacity: 1 }}
          transition={SPRING}
          style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
        />
      ))}
    </motion.svg>
  );
}

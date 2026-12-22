import React, { useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import jar from '../assets/jar.webp';
import coin from '../assets/jar-coin.webp';

const COLS = [[20.9, 0], [39.6, 2], [58.4, -2], [79.4, 3]]; // across the jar in %, and a slight turn
const ORDER = [1, 3, 0, 2]; // the ones behind go in first

/** The savings jar. Every row of four coins is one ₹25 saving. */
export default function Jar({ rows, size = 190 }) {
  const calm = useReducedMotion();
  const start = useRef(rows);
  const height = (size * 1030) / 770;
  return (
    <div className="jar" role="img" aria-label={`Jar with ${rows} of 4 savings`} style={{ width: size, height }}>
      <img src={jar} alt="" className="jar-glass" />
      <AnimatePresence>
        {Array.from({ length: rows * 4 }, (_, k) => {
          const row = Math.floor(k / 4);
          const col = ORDER[k % 4];
          const still = calm || row < start.current;
          return (
            <motion.img
              key={k} src={coin} alt="" className="jar-coin"
              style={{ left: `${COLS[col][0] + (row % 2) * 0.5 - 12.1}%`, top: `${84.9 - row * 11.94 - 6.9}%`, rotate: COLS[col][1] + (row % 2) * 2 }}
              initial={still ? false : { y: -height * (0.55 - row * 0.1194), opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -height * (0.55 - row * 0.1194), opacity: 0, transition: { duration: 0.3 } }}
              transition={{ type: 'spring', stiffness: 210, damping: 17, delay: still ? 0 : (k % 4) * 0.11, opacity: { duration: 0.08, delay: still ? 0 : (k % 4) * 0.11 } }}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}

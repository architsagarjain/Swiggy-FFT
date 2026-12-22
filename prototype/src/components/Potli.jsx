import React from 'react';
import { motion } from 'framer-motion';
import { tagLines } from '../lib/adda.js';
import DishArt, { photoOf } from './DishArt.jsx';
import closed from '../assets/potli-closed.webp';
import back from '../assets/potli-back.webp';
import front from '../assets/potli-front.webp';

/** The deck's Potli: shown whenever nobody says what is inside. */
const MEAL = [{ name: 'Paneer Tikka Roll', pic: 'roll' }, { name: 'Masala Fries', pic: 'fries' }, { name: 'Gulab Jamun', pic: 'jamun' }];

/* How the food sits, as parts of `size`: centre, bottom edge, tilt, scale. The first dish is at the back. */
const WIDTH = { roll: 0.31, fries: 0.37, jamun: 0.38, thali: 0.6, biryani: 0.56, dosa: 0.6, chai: 0.3 };
const ROLL = [[0.35, 0.38, -9, 1], [0.66, 0.38, 8, 1], [0.52, 0.3, 0, 1]];
const SEATS = {
  1: [[0.5, 0.36, 0, 1]],
  2: [[0.4, 0.42, 2, 0.92], [0.69, 0.33, -5, 0.86]],
  3: [[0.33, 0.46, -6, 0.86], [0.69, 0.45, 6, 0.86], [0.51, 0.31, 0, 0.9]],
};
function seat(dishes, i) {
  const { art, pic } = dishes[i];
  const seats = dishes[0].pic === 'roll' && dishes.length === 3 ? ROLL : SEATS[Math.min(dishes.length, 3)];
  const [x, bottom, tilt, scale] = seats[Math.min(i, seats.length - 1)];
  return { x, bottom, tilt, width: (WIDTH[pic || art] || 0.46) * scale };
}

const SOFT = { type: 'spring', stiffness: 110, damping: 14 };
const POP = { type: 'spring', stiffness: 120, damping: 13 };

/** The name tag, tied on with the orange string. */
const Tag = ({ tag, size }) => (
  <span className="potli-tag" style={{ fontSize: Math.max(11, size * 0.078) }}><i />{tagLines(tag).map((l) => <b key={l}>{l}</b>)}</span>
);

/**
 * The Potli, from the deck's pictures, with its name tag on the front.
 * `stage` (only for one that opens): 0 tied, 1 the bow comes loose, 2 open, 3 the food has risen.
 * `dishes`: what is inside. Leave it out for the deck's roll, fries and gulab jamun.
 * `layer`: 'back' or 'front' draws half of it, so something else can come out of it.
 */
export default function Potli({ size = 120, stage, wiggle = false, tag, layer, dishes }) {
  const open = stage >= 2;
  const opens = stage !== undefined;
  const inside = dishes?.length ? dishes : MEAL;
  const sheet = { width: size * 1.12, left: size * (0.5 - 0.578), bottom: size * -0.09 };
  const paper = { initial: false, animate: open ? { opacity: 1, scaleX: 1, scaleY: 1 } : { opacity: 0, scaleX: 0.62, scaleY: 1.16 }, transition: open ? { ...SOFT, opacity: { duration: 0.09 } } : { duration: 0 } };
  const rise = (i, tilt) => ({
    initial: false,
    animate: stage >= 3 ? { y: 0, scale: 1, opacity: 1, rotate: tilt } : { y: size * 0.34, scale: 0.5, opacity: 0, rotate: i % 2 ? 14 : -14 },
    transition: stage >= 3 ? { ...POP, delay: i * 0.13, opacity: { duration: 0.12, delay: i * 0.13 } } : { duration: 0 },
  });
  return (
    <motion.div
      className="potli" aria-hidden="true" style={{ width: size, height: size * 1.08 }}
      animate={wiggle ? { rotate: [0, -2.5, 2.5, -1.5, 1.5, 0] } : { rotate: 0 }}
      transition={wiggle ? { duration: 0.8, repeat: Infinity, repeatDelay: 1.4 } : { duration: 0.2 }}
    >
      {opens && layer !== 'front' && <motion.img src={back} alt="" style={sheet} {...paper} />}
      {opens && !layer && inside.map((x, i) => {
        const at = seat(inside, i);
        const w = size * at.width;
        const photo = photoOf(x.art, x.pic);
        return (
          <motion.div key={x.name} className="potli-dish" style={{ left: size * at.x - w / 2, bottom: size * at.bottom }} {...rise(i, at.tilt)}>
            {photo ? <img src={photo} alt="" className="potli-pic" style={{ display: 'block', width: w }} /> : <DishArt kind={x.art} size={w} bare />}
          </motion.div>
        );
      })}
      {opens && layer !== 'back' && <motion.img src={front} alt="" style={sheet} {...paper} />}
      {layer !== 'back' && (
        <motion.div
          className="potli-tied" initial={false}
          animate={open ? { opacity: 0, scaleX: 1.35, scaleY: 0.84 } : stage === 1 ? { opacity: 1, scaleX: [1, 0.95, 1.04, 0.93], scaleY: [1, 1.05, 0.97, 1.07] } : { opacity: 1, scaleX: 1, scaleY: 1 }}
          transition={open ? { duration: 0.12 } : { duration: 0.6 }}
        >
          <img src={closed} alt="" />
          {tag && size >= 130 && <Tag tag={tag} size={size} />}
        </motion.div>
      )}
    </motion.div>
  );
}

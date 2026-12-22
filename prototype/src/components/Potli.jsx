import React from 'react';
import { motion } from 'framer-motion';
import { tagLines } from '../lib/adda.js';
import DishArt from './DishArt.jsx';
import closed from '../assets/potli-closed.webp';
import back from '../assets/potli-back.webp';
import food from '../assets/potli-food.webp';
import front from '../assets/potli-front.webp';
import bun from '../assets/food-bun.webp';
import khari from '../assets/food-khari.webp';
import jeera from '../assets/food-jeera.webp';

const PICS = { bun, khari, jeera };

const SOFT = { type: 'spring', stiffness: 110, damping: 14 };
const POP = { type: 'spring', stiffness: 120, damping: 13 };

/** The name tag, tied on with the orange string. */
const Tag = ({ tag, size }) => (
  <span className="potli-tag" style={{ fontSize: Math.max(11, size * 0.078) }}><i />{tagLines(tag).map((l) => <b key={l}>{l}</b>)}</span>
);

/**
 * The Potli, from the deck's photos, with its name tag on the front.
 * `stage` (only for one that opens): 0 tied, 1 the bow comes loose, 2 open, 3 the food has risen.
 * `dishes`: what is inside. Leave it out for the food in the photo.
 * `layer`: 'back' or 'front' draws half of it, so something else can come out of it.
 */
export default function Potli({ size = 120, stage, wiggle = false, tag, layer, dishes }) {
  const open = stage >= 2;
  const opens = stage !== undefined;
  const sheet = { width: size * 1.12, left: size * (0.5 - 0.578), bottom: size * -0.09 };
  const paper = { initial: false, animate: open ? { opacity: 1, scaleX: 1, scaleY: 1 } : { opacity: 0, scaleX: 0.62, scaleY: 1.16 }, transition: open ? { ...SOFT, opacity: { duration: 0.09 } } : { duration: 0 } };
  const rise = (i) => ({
    initial: false,
    animate: stage >= 3 ? { y: 0, scale: 1, opacity: 1, rotate: 0 } : { y: size * 0.34, scale: 0.5, opacity: 0, rotate: i % 2 ? 14 : -14 },
    transition: stage >= 3 ? { ...POP, delay: i * 0.13, opacity: { duration: 0.12, delay: i * 0.13 } } : { duration: 0 },
  });
  return (
    <motion.div
      className="potli" aria-hidden="true" style={{ width: size, height: size * 1.08 }}
      animate={wiggle ? { rotate: [0, -2.5, 2.5, -1.5, 1.5, 0] } : { rotate: 0 }}
      transition={wiggle ? { duration: 0.8, repeat: Infinity, repeatDelay: 1.4 } : { duration: 0.2 }}
    >
      {opens && layer !== 'front' && <motion.img src={back} alt="" style={sheet} {...paper} />}
      {opens && !layer && (dishes
        ? dishes.map((x, i) => (
          <motion.div key={x.name} className="potli-dish" style={{ left: size * (0.5 + (i - (dishes.length - 1) / 2) * (x.pic ? 0.18 : 0.23) - 0.24), bottom: size * (i % 2 ? 0.46 : 0.34) }} {...rise(i)}>{x.pic ? <img src={PICS[x.pic]} alt="" className="potli-pic" style={{ width: size * 0.44, margin: size * 0.02 }} /> : <DishArt kind={x.art} size={size * 0.48} bare />}</motion.div>
        ))
        : <motion.img src={food} alt="" style={{ ...sheet, transformOrigin: '50% 50%' }} {...rise(0)} />)}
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

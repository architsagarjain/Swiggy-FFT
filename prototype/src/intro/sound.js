import thunk from './sounds/thunk.mp3';
import pop from './sounds/pop.mp3';
import rope from './sounds/rope.mp3';
import whoosh from './sounds/whoosh.mp3';
import cloth from './sounds/cloth.mp3';
import chime from './sounds/chime.mp3';

const FILES = { thunk, pop, rope, whoosh, cloth, chime };

/** [second in the intro, sound, loudness, speed] */
const CUES = [
  [0.5, 'thunk', 0.8, 1], // the pin lands
  [0.92, 'whoosh', 0.22, 1.7], // Swiggy opens out
  [2.12, 'pop', 0.55, 0.9], [2.28, 'pop', 0.55, 1.05], [2.44, 'pop', 0.55, 1.2], // three bits of small money
  [3.3, 'whoosh', 0.28, 1.45], // they gather
  [3.68, 'thunk', 0.6, 0.72], // the Potli lands
  [4.35, 'rope', 0.8, 1], // it unties
  [4.72, 'whoosh', 0.75, 0.95], // the phone spins up
  [7.0, 'cloth', 0.6, 1], // the cloth drops away
  [7.85, 'chime', 0.6, 1], // the phone lands
];

/** The intro's sound. Browsers only allow it after a tap, unless the visitor's settings say otherwise. */
export function introSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return { allowed: () => Promise.resolve(false), wake() {}, between() {}, end() {} };
  const ctx = new Audio();
  const out = ctx.createGain();
  out.connect(ctx.destination);
  const ready = {};
  Object.entries(FILES).forEach(async ([name, url]) => {
    try { ready[name] = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer()); } catch { /* the intro plays without it */ }
  });
  return {
    allowed: () => new Promise((yes) => { setTimeout(() => yes(ctx.state === 'running'), 250); }),
    wake: () => { ctx.resume().catch(() => {}); },
    /** Plays whatever falls between two moments of the intro, so sound and picture can't drift apart. */
    between: (from, to) => CUES.forEach(([at, name, loud, speed]) => {
      if (at <= from || at > to || !ready[name]) return;
      const src = ctx.createBufferSource();
      const vol = ctx.createGain();
      src.buffer = ready[name]; src.playbackRate.value = speed; vol.gain.value = loud;
      src.connect(vol).connect(out);
      src.start();
    }),
    /** Skipping fades it out fast. Otherwise the last note rings. */
    end: (skipped) => {
      if (skipped) out.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      setTimeout(() => ctx.close().catch(() => {}), skipped ? 300 : 3000);
    },
  };
}

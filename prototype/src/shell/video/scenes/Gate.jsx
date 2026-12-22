import React from 'react';
import { At, clamp, io, knock, mix, seg, spring } from './kit.jsx';
import { HostelGate, Pouch, Scooter, Street, drop, ease, land, squash, cue, on } from './second-kit.jsx';
import back from '../../../assets/potli-back.webp';
import front from '../../../assets/potli-front.webp';
import roll from '../../../assets/food-roll.webp';
import fries from '../../../assets/food-fries.webp';
import jamun from '../../../assets/food-jamun.webp';

const GROUND = 880;
/** The food, back to front: picture, height, where it lands, its lean, when it leaves, blur, and if it passes in front of the phone. */
const FOOD = [
  [jamun, 190, 118, 250, -16, 0.2, 5],
  [fries, 270, 1790, 236, 20, 0.24, 5],
  [jamun, 150, 1300, 128, 12, 0.3, 4],
  [roll, 800, 420, 500, -13, 0.02, 0],
  [fries, 640, 1545, 470, 11, 0.1, 0],
  [jamun, 400, 1420, 884, 5, 0.17, 0],
];
const CRUMBS = Array.from({ length: 34 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  return { x: Math.cos(a) * (520 + ((i * 97) % 560)), y: -260 - ((i * 53) % 620), s: 9 + ((i * 31) % 15), c: ['#fff3e6', '#ffd27a', '#7a9a2e', '#ffb27f'][i % 4], spin: (i % 2 ? 1 : -1) * (200 + ((i * 71) % 300)), wait: ((i * 17) % 10) / 45 };
});

export default function Gate({ t }) {
  const nine = cue('gate', 'ninethirty');
  const arrive = cue('gate', 'gate') + 0.1;
  const scan = on('gate', 'scan');
  const open = on('gate', 'open');
  const burst = open + 0.42; // the bow comes loose on the phone first
  const s = t - burst;

  if (s >= 0) return <Opening s={s} />;

  // everything breathes in before it opens
  const pull = ease(t, open - 0.02, burst);
  const mins = mix(8 * 60 + 30, 9 * 60 + 30, io(seg(t, 0.1, Math.max(nine + 0.75, 1.1))));
  const ride = seg(t, 0.05, arrive);
  const x = mix(-330, 1392, 1 - (1 - ride) ** 2.3);
  const stop = knock(t - arrive, 1.8, 5);
  const hop = seg(t, arrive + 0.12, arrive + 0.62);
  const landed = arrive + 0.62;
  const look = seg(t, scan - 0.15, scan + 0.1);
  const beam = io(clamp((t - scan) / 0.75));

  return (
    <div className="s2" style={{ transformOrigin: '960px 560px', transform: `scale(${1 - pull * 0.06})` }}>
      <Clock mins={mins} s={spring(t + 0.1, 1.5, 7)} />
      <Street y={GROUND} />
      <At x={1600} y={GROUND - 266} s={1}><div style={{ transformOrigin: '50% 100%', transform: `scaleY(${land(t, 0, 0.5)})` }}><HostelGate w={520} lamp={seg(t, arrive - 0.6, arrive)} open={ease(t, arrive - 0.35, arrive + 0.3)} /></div></At>
      <At x={x} y={GROUND - 118 - Math.abs(Math.sin(x / 74)) * 5 * (1 - ride)}><Scooter w={350} spin={x * 2.1} lean={stop * 5} load={hop > 0 ? 0.67 : 1} /></At>
      {hop > 0 && (
        <Pouch x={mix(1290, 1600, hop)} y={mix(GROUND - 160, GROUND + 26, hop) - 330 * 4 * hop * (1 - hop) * 0.55} h={mix(92, 400, land(t, arrive + 0.12, landed))} r={Math.sin(hop * Math.PI) * 16 + (t > scan ? knock(t - scan - 0.8, 3, 3) * 5 : 0)} sq={squash(t, landed, 0.2) + pull * 0.16} />
      )}
      {look > 0 && (
        <At x={1600} y={GROUND - 176} s={mix(1.35, 1, look) + knock(t - scan - 0.75, 3, 6) * 0.06} o={look * (1 - pull)}>
          <svg width="370" height="460" viewBox="0 0 370 460" style={{ overflow: 'visible' }}>
            <path d="M8 78V34A26 26 0 0 1 34 8h48M288 8h48a26 26 0 0 1 26 26v44M362 382v44a26 26 0 0 1-26 26h-48M82 452H34a26 26 0 0 1-26-26v-44" fill="none" stroke="#fff" strokeWidth="26" strokeLinecap="round" /><path d="M8 78V34A26 26 0 0 1 34 8h48M288 8h48a26 26 0 0 1 26 26v44M362 382v44a26 26 0 0 1-26 26h-48M82 452H34a26 26 0 0 1-26-26v-44" fill="none" stroke="#ff5200" strokeWidth="14" strokeLinecap="round" />
            {beam < 1 && <rect x="14" y={24 + 404 * beam} width="342" height="9" rx="5" fill="#ff5200" style={{ filter: 'drop-shadow(0 0 16px #ff7a2e)' }} />}
          </svg>
        </At>
      )}
    </div>
  );
}

function Clock({ mins, s }) {
  const h = Math.floor(mins / 60);
  const m = Math.floor(mins % 60);
  return (
    <>
      <At x={232} y={410} s={s}>
        <svg width="306" height="306" viewBox="-215 -215 430 430" style={{ overflow: 'visible', filter: 'drop-shadow(0 22px 34px rgba(130,45,0,.2))' }}>
          <circle r="208" fill="#fff" /><circle r="190" fill="none" stroke="#ffe3d3" strokeWidth="10" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? 'M0-164V-150' : 'M0-168V-138'} stroke={i % 3 ? '#d9a184' : '#1f1a17'} strokeWidth={i % 3 ? 8 : 13} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
          <path d="M0 22V-92" stroke="#1f1a17" strokeWidth="19" strokeLinecap="round" transform={`rotate(${(mins / 720) * 360})`} />
          <path d="M0 30V-146" stroke="#ff5200" strokeWidth="13" strokeLinecap="round" transform={`rotate(${(mins / 60) * 360})`} /><circle r="17" fill="#ff5200" /><circle r="6" fill="#fff" />
        </svg>
      </At>
      <At x={545} y={414} s={s}><div className="s2-clock">{h}:{String(m).padStart(2, '0')}</div></At>
    </>
  );
}

/** The big moment: the Potli's cloth falls open round the phone and the meal rises out of it. No words. */
function Opening({ s }) {
  const flood = land(s, 0, 0.5);
  const cloth = spring(s - 0.04, 0.95, 5);
  const sway = Math.sin(s * 0.9);
  const cw = 2350;
  const sheet = { position: 'absolute', left: 960 - cw * 0.578, bottom: -760, width: cw, transformOrigin: '57.8% 78%', transform: `scale(${mix(0.3, 1, cloth) * (1 + s * 0.008)},${mix(0.16, 1, cloth)}) rotate(${sway * 0.25}deg)` };
  const items = FOOD.map(([src, h, x, y, lean, wait, blur], i) => {
    const q = s - 0.16 - wait;
    if (q <= 0) return null;
    const p = 1 - Math.exp(-5.2 * q) * Math.cos(q * 5.4); // thrown up, past the mark, and down onto it
    const fx = mix(960 + (x - 960) * 0.25, x, 1 - Math.exp(-6 * q));
    const float = Math.sin(s * 1.35 + i * 1.9) * (blur ? 14 : 9);
    return <img key={i} src={src} alt="" style={{ position: 'absolute', left: fx, top: mix(1150, y, p) + float, height: h, opacity: clamp(q * 9), transform: `translate(-50%,-50%) rotate(${lean + (1 - Math.min(p, 1)) * (i % 2 ? 80 : -80) + Math.sin(s * 1.1 + i) * 1.6}deg)`, filter: blur ? `blur(${blur}px)` : 'drop-shadow(0 34px 30px rgba(110,30,0,.42))' }} />;
  });
  return (
    <div className="s2">
      <div style={{ position: 'absolute', inset: -500, background: '#ff5200', clipPath: `circle(${flood * 1800}px at 1460px 1140px)` }}>
        <svg width="2920" height="2080" viewBox="-1460 -1140 2920 2080" style={{ position: 'absolute', inset: 0, opacity: 0.55 * clamp(s * 3), transformOrigin: '1460px 1140px', transform: `rotate(${s * 5}deg) scale(1.35)` }}>
          {Array.from({ length: 18 }, (_, i) => <path key={i} d="M0 0L-105-2000H105Z" fill="#ff7a2e" transform={`rotate(${i * 20})`} />)}
        </svg>
      </div>
      <i className="s2-light" style={{ left: 960 - 1050, top: 560 - 1050, width: 2100, height: 2100, opacity: 0.95 * land(s, 0.05, 0.5), transform: `scale(${0.4 + 0.6 * land(s, 0, 0.8)})` }} />
      <img src={back} alt="" style={sheet} />
      {items.slice(0, 5)}
      {CRUMBS.map((c, i) => { const q = s - 0.2 - c.wait; if (q <= 0) return null; const life = 1 - Math.exp(-2.6 * q); return <i key={i} style={{ position: 'absolute', left: 960 + c.x * life, top: 900 + c.y * 1.25 * life + 90 * q * q * 0.35, width: c.s, height: c.s * (i % 3 ? 0.5 : 1), borderRadius: i % 3 ? 3 : 9, background: c.c, opacity: clamp(q * 8) * clamp(3.6 - q), transform: `rotate(${c.spin * life}deg)` }} />; })}
      <img src={front} alt="" style={{ ...sheet, filter: 'drop-shadow(0 -10px 30px rgba(110,30,0,.25))' }} />
      {items[5]}
    </div>
  );
}

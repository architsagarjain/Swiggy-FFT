import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SWIGGY_PIN } from '../../intro/Launch.jsx';
import Potli from '../../components/Potli.jsx';
import coin from '../../assets/coin.webp';
import { clamp, ease, mix, path, seg } from './motion.js';
import { CHAPTERS, COVER, EVENTS as E, PHRASES, TITLES, chapter, chapterAt, eventsAt } from './schedule.js';
import './stage.css';

export { clamp, ease, seg };

/** scenes/Gullak.jsx draws the chapter `gullak`, and so on. A missing one leaves the sides empty. */
const SCENES = Object.fromEntries(Object.entries(import.meta.glob('./scenes/*.jsx', { eager: true })).map(([file, m]) => [file.slice(9, -4).toLowerCase(), m.default]));

const FrontLayer = createContext(null);
/** Draws its children above the phone. */
export function Front({ children }) {
  const at = useContext(FrontLayer);
  return at && createPortal(children, at);
}

/* ---------------- The camera ----------------
   Poses: x is the phone's centre from the middle, top is where its top edge sits, z is its size,
   and the turns are in degrees. It is held by its top, so the SIMULATED label never leaves the shot. */
const NEAR = { x: 0, top: 36, z: 1, rx: 0, ry: 0, rz: 0 };
const pose = (o) => ({ ...NEAR, ...o });
const at = (id, s = 0) => chapter(id).at + s;
const CUT = COVER.in; // under the cloth
const CAMERA = [
  // Riya: a slow drift while we meet her
  [0.15, pose({ ry: -9, rx: 2, z: 0.97, top: 48 }), 1.6],
  [at('riya', 3.2), pose({ ry: 8, rx: 2, z: 1, top: 40 }), at('mode') - at('riya', 3.4)],
  // Student Mode: in on the switch, back for the setup, then in on the four ways
  [E.switch - 1.5, pose({ z: 1.28, top: 30 }), 1.2],
  [E.setup + 0.15, pose({}), 0.95],
  [E.home + 0.35, pose({ z: 1.17, top: 30 }), 1.1],
  [E.home + 1.5, pose({ z: 1.21, top: 28, ry: -2.5 }), 3],
  // Gullak: settle on the jar
  [at('gullak', CUT), pose({ z: 1.12, top: 30, ry: 11, x: 30 }), 0.01],
  [at('gullak', CUT + 0.1), pose({ z: 1.08, top: 32 }), 1.7],
  [E.jar100 + 0.3, pose({ z: 1.16, top: 26, ry: -3 }), 1.3],
  [E.use + 0.1, pose({}), 0.9],
  [E.paid + 0.4, pose({ z: 1.12, top: 30, ry: 4 }), 1.4],
  // Split: the debt, then who pays what
  [at('split', CUT), pose({ z: 1.12, top: 30, ry: -11, x: -30 }), 0.01],
  [at('split', CUT + 0.1), pose({ z: 1.1, top: 32 }), 1.7],
  [E.owes, pose({ z: 1.17, top: 28 }), 1.4],
  [E.adjust + 0.35, pose({ z: 1.3, top: 26 }), 1.3],
  [E.square - 0.95, pose({}), 0.8],
  [E.square + 0.4, pose({ z: 1.14, top: 30, ry: -3 }), 1.4],
  // Potli: the card, the reasons, the checks, the price
  [at('potli', CUT), pose({ z: 1.16, top: 28, ry: 12, x: 30 }), 0.01],
  [at('potli', CUT + 0.1), pose({ z: 1.12, top: 30 }), 1.8],
  [E.pick - 0.2, pose({ z: 1.18, top: 26, ry: -2 }), 1.4],
  [E.safety - 0.1, pose({ z: 1.12, top: 28, ry: 2 }), 1.4],
  [E.pay - 1, pose({}), 0.9],
  // The gate: closer and closer, then stillness for the opening
  [E.gate + 0.3, pose({ z: 1.06, top: 32, ry: -4 }), 1],
  [E.scanner - 0.75, pose({}), 0.7],
  [E.scan - 0.7, pose({ z: 1.04, top: 32 }), 0.7],
  [E.open + 0.1, pose({ z: 1.12, top: 22 }), 2.2],
  [E.shopname - 0.1, pose({ z: 1.06, top: 30 }), 1.1],
  // Ma: the chat, over to her phone, and back
  [at('khana', CUT), pose({ z: 1.3, top: 30, ry: -10 }), 0.01],
  [at('khana', CUT + 0.1), pose({ z: 1.26, top: 30 }), 1.5],
  [E.maphone - 0.15, pose({ ry: 26, x: 34, z: 1, top: 40 }), 0.42, ease.in],
  [E.maphone + 0.27, pose({ ry: 0, x: 0, z: 1.05, top: 34 }), 0.6, ease.out],
  [E.mapays - 0.5, pose({}), 0.5],
  [E.riyaphone - 0.1, pose({ ry: -26, x: -34, z: 1, top: 40 }), 0.38, ease.in],
  [E.riyaphone + 0.28, pose({ z: 1.16, top: 30 }), 0.6, ease.out],
  [E.khaliya + 0.2, pose({ z: 1.24, top: 28 }), 1.6],
  // She goes back
  [at('back', CUT), pose({ z: 1.14, top: 30, ry: 10, x: 24 }), 0.01],
  [at('back', CUT + 0.1), pose({ z: 1.12, top: 30 }), 1.6],
  [E.add + 0.4, pose({}), 1.1],
  // Behind the scenes: one steady pass
  [at('scenes', CUT), pose({ z: 1.08, top: 32, ry: -10, x: -24 }), 0.01],
  [at('scenes', CUT + 0.1), pose({ z: 1.06, top: 32 }), 1.6],
  [E.rider, pose({ z: 1.14, top: 30, ry: 3 }), 1.2],
  [E.night20 - 0.2, pose({ z: 1.24, top: 28 }), 1.3],
  // One switch, four fixes
  [at('end', -0.1), pose({ z: 1.1, top: 30 }), 0.9],
  [E.end - 0.1, pose({ z: 0.86, top: 120, rx: 10 }), 0.7, ease.in],
];

const PHONE_H = 864;
/** Moves the real phone. Nothing is pre-scaled, so its text is redrawn sharp at every size. */
function useCamera(t, s) {
  useLayoutEffect(() => {
    const wrap = document.querySelector('.stage-phone-wrap');
    const phone = wrap.querySelector('.phone');
    const own = new DOMMatrixReadOnly(getComputedStyle(phone).transform).a || 1; // smaller on short windows
    const here = own / s; // it starts exactly as the page shows it
    const c = path(t, [[0, pose({ z: here, top: 540 - (PHONE_H * here) / 2 })], ...CAMERA]);
    const y = c.top + (PHONE_H * c.z) / 2 - 540;
    const still = Math.abs(c.rx) + Math.abs(c.ry) + Math.abs(c.rz) < 0.02;
    wrap.style.transform = `translate(${(c.x * s).toFixed(3)}px, ${(y * s).toFixed(3)}px) ${still ? '' : `perspective(1700px) rotateX(${c.rx.toFixed(3)}deg) rotateY(${c.ry.toFixed(3)}deg) rotateZ(${c.rz.toFixed(3)}deg) `}scale(${((c.z * s) / own).toFixed(5)})`;
  }, [t, s]);
  useLayoutEffect(() => () => { document.querySelector('.stage-phone-wrap')?.style.removeProperty('transform'); }, []);
}

/* ---------------- Taps ---------------- */
/** A fingertip lands, presses and leaves a ring. It lives on the phone, so it moves with the camera. */
function Tap({ t, tap }) {
  const phone = document.querySelector('.phone');
  const d = t - tap.t;
  if (!phone || d < -0.5 || d > 0.8) return null;
  const come = seg(d, -0.42, -0.06, ease.out);
  const press = seg(d, -0.08, 0.02) - seg(d, 0.06, 0.24, ease.out);
  const go = seg(d, 0.2, 0.5);
  const ring = seg(d, 0, 0.72, ease.out);
  return createPortal(
    <div className="vtap" style={{ left: tap.x, top: tap.y }} aria-hidden="true">
      {d > 0 && <i style={{ transform: `scale(${mix(0.5, 2.5, ring)})`, opacity: (1 - ring) * 0.95 }} />}
      <b style={{ opacity: come * (1 - go), transform: `translate(${mix(26, 0, come)}px, ${mix(44, 0, come)}px) scale(${mix(1.25, 1, come) - press * 0.24})` }} />
    </div>, phone);
}

/* ---------------- Transitions ----------------
   One orange cloth, five ways to throw it. Each covers the stage, names the feature, and hands
   its name to the corner, where it stays while the feature plays. */
const px = (pts) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
/** A cloth edge from one side to the other. `f` gives its position along the way. */
const edge = (n, len, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * len, i / n));

function shape(style, a, b, W, H) {
  const wave = (k, amp, turn) => (_, p) => Math.sin(p * Math.PI * k + turn) * amp;
  if (style === 'coin') {
    const R = Math.hypot(W, H) / 2 + 20;
    return b > 0
      ? [{ maskImage: `radial-gradient(circle at 50% 50%, transparent ${b * R}px, #000 ${b * R + 1.5}px)` }]
      : [{ clipPath: `circle(${a * R}px at 50% 50%)` }];
  }
  if (style === 'halves') {
    const open = b > 0 ? 1 - b : a;
    const reach = (W / 2 + 60) * open;
    const zig = (y, p) => (Math.abs(((p * 7) % 1) - 0.5) * 2 - 0.5) * 60 * (1 - (b > 0 ? 0 : a));
    return [
      { clipPath: px([[0, 0], ...edge(28, H, (y, p) => [reach + zig(y, p) - (b > 0 ? 60 : 0), y]), [0, H]]) },
      { clipPath: px([[W, 0], ...edge(28, H, (y, p) => [W - reach + zig(y, p) + (b > 0 ? 60 : 0), y]), [W, H]]) },
    ];
  }
  if (style === 'cloth') { // thrown up from below, then it drops away
    const f = wave(2.4, 70, a * 3);
    if (b > 0) return [{ clipPath: px([...edge(30, W, (x, p) => [x, mix(-140, H + 140, b) + Math.sin(p * Math.PI) * 110 + Math.sin(p * 9 + b * 5) * 34]), [W, H + 300], [0, H + 300]]) }];
    return [{ clipPath: px([...edge(30, W, (x, p) => [x, mix(H + 90, -100, a) + f(x, p)]), [W, H], [0, H]]) }];
  }
  if (style === 'bubble') { // Ma's message grows until it is everything
    const open = b > 0 ? 1 - b : a;
    const l = mix(W / 2 - 190, -60, open);
    const top = mix(H / 2 - 330, -60, open);
    const r = mix(W / 2 + 10, -60, open);
    const bot = mix(H / 2 + 250, -60, open);
    const pop = b > 0 ? 1 - seg(b, 0.8, 1) : seg(a, 0, 0.12);
    return [{ clipPath: `inset(${top}px ${r}px ${bot}px ${l}px round ${mix(44, 120, open)}px ${mix(44, 120, open)}px ${mix(44, 120, open)}px 10px)`, opacity: pop }];
  }
  if (style === 'curtain') { // down, and up again
    const down = b > 0 ? 1 - b : a;
    return [{ clipPath: px([[0, -10], [W, -10], ...edge(60, W, (x, p) => [W - x, mix(-80, H + 80, down) + Math.abs(Math.sin(p * Math.PI * 7)) * 66 - 33])]) }];
  }
  // sweep: across, on a slant
  const lean = 260;
  const f = (y, p) => (0.5 - p) * lean + Math.sin(p * 8 + (a + b) * 4) * 30;
  if (b > 0) return [{ clipPath: px([...edge(28, H, (y, p) => [mix(-220, W + 220, b) + f(y, p), y]), [W + 600, H], [W + 600, 0]]) }];
  return [{ clipPath: px([[-600, 0], ...edge(28, H, (y, p) => [mix(-220, W + 220, a) + f(y, p), y]), [-600, H]]) }];
}

function Art({ id, d }) {
  const inn = seg(d, 0.1, 0.62, ease.back);
  const out = seg(d, COVER.out - 0.1, COVER.out + 0.2, ease.in);
  const s = inn * (1 - out);
  const at = { transform: `translate(-50%, -50%) scale(${s}) rotate(${mix(-24, 0, inn)}deg)` };
  if (id === 'gullak' || id === 'split') {
    const spin = Math.cos(d * 4.6);
    return (
      <div className="vart" style={at}>
        {id === 'gullak' && <img src={coin} alt="" style={{ width: 430, transform: `scaleX(${0.72 + 0.28 * spin})` }} />}
        {id === 'split' && [-1, 1].map((k) => <img key={k} src={coin} alt="" style={{ width: 330, position: 'absolute', left: -165 + k * mix(10, 150, seg(d, 0.35, 0.8)), top: -165 + k * mix(6, 56, seg(d, 0.35, 0.8)), rotate: `${k * 14}deg` }} />)}
      </div>
    );
  }
  if (id === 'khana') return <div className="vart" style={at}><div className="vbubble">Khana khaya?</div></div>;
  return <div className="vart" style={at}><Potli size={id === 'scenes' ? 400 : 430} {...(id === 'back' ? { stage: 3 } : {})} /></div>;
}

/** Drawn twice: in white on the cloth and in ink beneath it, so it reads wherever the cloth's edge is. */
function Title({ id, d, o = 1, onCloth }) {
  const { day, fix, name, line } = TITLES[id];
  const ref = useRef(null);
  const [size, setSize] = useState([420, 160]);
  useLayoutEffect(() => { setSize([ref.current.offsetWidth, ref.current.offsetHeight]); }, [id]);
  const go = seg(d, COVER.out - 0.12, COVER.done + 0.12);
  const k = Math.min(3.5, 860 / size[0], 560 / size[1]);
  const top = 540 - (size[1] * k) / 2;
  const up = (from) => ({ opacity: seg(d, from, from + 0.16), transform: `translateY(${mix(26, 0, seg(d, from, from + 0.36, ease.outQuint))}px)` });
  return (
    <div ref={ref} className={`vtitle${onCloth ? ' white' : ''}`} data-wt={onCloth ? undefined : 'feature-card'} aria-hidden={onCloth} style={{ transform: `translate(${mix(250, 80, go)}px, ${mix(top, 58, go)}px) scale(${mix(k, 1, go)})`, visibility: d < (onCloth ? 0.15 : COVER.in) || o <= 0 ? 'hidden' : undefined, opacity: o }}>
      {day && <div className="vwhen" style={up(0.17)}><b>{day}</b>{fix && <span>Fix {fix} of 4</span>}</div>}
      <strong style={up(0.2)}>{name}</strong>
      <p style={up(0.25)}>{line}</p>
    </div>
  );
}

function Cover({ id, d, W, H }) {
  if (d < 0 || d > COVER.done) return null;
  const a = seg(d, 0, COVER.in, ease.inOut);
  const b = seg(d, COVER.out, COVER.done, ease.inOut);
  const panels = b >= 1 ? [] : shape(TITLES[id].style, a, b, W, H);
  return (
    <div className="vcover" style={{ left: (1920 - W) / 2, top: (1080 - H) / 2, width: W, height: H }}>
      {panels.map((style, i) => <div key={i} className="vcloth" style={style}><div style={{ position: 'absolute', left: (W - 1920) / 2, top: (H - 1080) / 2 }}><Title id={id} d={d} onCloth /></div></div>)}
    </div>
  );
}

/* ---------------- Captions ---------------- */
const quiet = (t) => (t > E.open + 0.1 && t < at('khana')) || t >= E.end - 0.05;
/** The whole phrase from its first word, on its own dark strip, with the spoken word lit. */
function Captions({ t }) {
  const p = PHRASES.find((x) => t >= x.from - 0.08 && t < x.to - 0.08);
  if (!p || quiet(t)) return null;
  const c = chapterAt(t);
  const clear = TITLES[c.id] ? c.at + COVER.done - 0.15 : 0; // until then the title is speaking
  const from = Math.max(p.from - 0.08, clear);
  if (t < from || p.to - from < 0.55) return null;
  const s = seg(t, from, from + 0.16, ease.out);
  const lit = p.words.findLastIndex((w) => t >= w.t - 0.04);
  return (
    <div className="vcap" style={{ opacity: s, transform: `translate(-50%, ${mix(14, 0, s)}px)` }}>
      {p.words.map((w, i) => <span key={i} className={i === lit ? 'on' : undefined}>{w.text}</span>)}
    </div>
  );
}

/* ---------------- The end card ---------------- */
function EndCard({ t, W, H }) {
  const d = t - E.end;
  if (d < 0) return null;
  const a = seg(d, 0, 0.5);
  const rise = (from, y = 60) => ({ opacity: seg(d, from, from + 0.25), transform: `translateY(${mix(y, 0, seg(d, from, from + 0.6, ease.outQuint))}px)` });
  const drop = seg(d, 0.3, 0.85, ease.back);
  return (
    <div className="vend" data-wt="end-card">
      <div className="vcover" style={{ left: (1920 - W) / 2, top: (1080 - H) / 2, width: W, height: H }}><div className="vcloth" style={a < 1 ? shape('cloth', a, 0, W, H)[0] : undefined} /></div>
      <div className="vend-in">
        <div style={{ opacity: seg(d, 0.3, 0.4), transform: `translateY(${mix(-360, 0, drop)}px) rotate(${Math.sin(Math.min(d, 2.4) * 7) * 5 * (1 - seg(d, 0.8, 2.4))}deg)`, transformOrigin: '50% 90%' }}><Potli size={330} /></div>
        <h2>{['Riya', 'made', 'it', 'to', 'the', '30th.'].map((w, i) => <span key={w} style={rise(0.62 + i * 0.09)}>{w}</span>)}</h2>
        <p style={rise(1.35, 30)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={SWIGGY_PIN} fill="currentColor" /></svg>Swiggy Student Mode</p>
      </div>
    </div>
  );
}

/** Everything around the phone, at second `t`. */
export default function Stage({ t, taps }) {
  const [win, setWin] = useState([window.innerWidth, window.innerHeight]);
  const [front, setFront] = useState(null);
  useLayoutEffect(() => {
    const f = () => setWin([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  const s = Math.min(win[0] / 1920, win[1] / 1080);
  const W = win[0] / s;
  const H = win[1] / s;
  useCamera(t, s);

  const now = chapterAt(t);
  const i = CHAPTERS.indexOf(now);
  const before = CHAPTERS[i - 1];
  const d = t - now.at;
  const covered = Boolean(TITLES[now.id]);
  const events = eventsAt(t);
  // Under the cloth the scene changes at once. Without one, the two cross-fade.
  const shown = [];
  if (before && d < (covered ? COVER.in : 0.4)) shown.push([before, covered ? 1 : 1 - seg(d, 0, 0.4)]);
  if (!covered || d >= COVER.in) shown.push([now, covered ? 1 : before ? seg(d, 0.1, 0.5) : 1]);
  const name = covered ? now.id : now.id === 'gate' ? 'potli' : null;
  const box = { transform: `translate(-50%, -50%) scale(${s})` };
  return (
    <FrontLayer.Provider value={front}>
      <div className="vback" aria-hidden="true"><div className="vbox" style={box}>
        {shown.map(([c, o]) => { const Scene = SCENES[c.id]; return Scene && <div key={c.id} className="vscene" style={{ opacity: o }}><Scene t={t - c.at} dur={c.dur} events={events} /></div>; })}
      </div></div>
      {taps.map((x) => <Tap key={x.t} t={t} tap={x} />)}
      <div className="vfront"><div className="vbox" style={box}>
        <div ref={setFront} className="vscene" />
        <Captions t={t} />
        {name && <Title key={name} id={name} d={name === now.id ? d : 99} o={now.id === 'gate' ? 1 - seg(t, E.open - 0.1, E.open + 0.3) : 1} />}
        {covered && <Cover id={now.id} d={d} W={W} H={H} />}
        {covered && d < COVER.done && <Art id={now.id} d={d} />}
        <EndCard t={t} W={W} H={H} />
      </div></div>
    </FrontLayer.Provider>
  );
}

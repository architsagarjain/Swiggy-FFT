import React, { useLayoutEffect, useRef, useState } from 'react';
import Potli from '../components/Potli.jsx';
import { introSound } from './sound.js';
import './intro.css';

export const SWIGGY_PIN = 'M12.034 24c-.376-.411-2.075-2.584-3.95-5.513-.547-.916-.901-1.63-.833-1.814.178-.48 3.355-.743 4.333-.308.298.132.29.307.29.409 0 .44-.022 1.619-.022 1.619a.441.441 0 1 0 .883-.002l-.005-2.939c0-.255-.278-.319-.331-.329-.511-.002-1.548-.006-2.661-.006-2.457 0-3.006.101-3.423-.172-.904-.591-2.383-4.577-2.417-6.819C3.849 4.964 5.723 2.225 8.362.868A8.13 8.13 0 0 1 12.026 0c4.177 0 7.617 3.153 8.075 7.209l.001.011c.084.981-5.321 1.189-6.39.904-.164-.044-.206-.212-.206-.284L13.5 4.996a.442.442 0 0 0-.884.002l.009 3.866a.33.33 0 0 0 .268.32l3.354-.001c1.79 0 2.542.207 3.042.588.333.254.461.739.349 1.37C18.633 16.755 12.273 23.71 12.034 24z';
const Pin = (p) => <svg viewBox="0 0 24 24" aria-hidden="true" {...p}><path d={SWIGGY_PIN} fill="currentColor" /></svg>;

const clamp = (v) => Math.max(0, Math.min(1, v));
/** 0 to 1 between two moments: smooth, soft landing, or landing with a little bounce. */
const ease = (t, a, b) => { const s = clamp((t - a) / (b - a)); return s * s * s * (10 + s * (6 * s - 15)); };
const land = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
const pop = (t, a, b) => { const s = clamp((t - a) / (b - a)) - 1; return 1 + 2.4 * s ** 3 + 1.4 * s ** 2; };
const mix = (a, b, v) => a + (b - a) * v;

const END = 8.5;
const BITS = [['₹25', 'set aside'], ['₹100', 'owed by a friend'], ['4 rolls', 'made fresh tonight']];
const THICK = 10; // slices that give the handset its depth
const METAL = ['#454a54', '#8b919b', '#c3c8cd', '#7d828d', '#565a64', '#474c57', '#3d424c', '#5c616a', '#858993', '#3a3f49'];

/** Drawn twice, orange on salt and white on cloth, so the spreading cloth recolours it. */
const Title = ({ on }) => (
  <div className={`il-title ${on}`}>
    <div className="il-logo"><span><Pin /></span><em><b>Swiggy</b></em></div>
    <h1><span>Student</span><span>Mode</span></h1>
    <p><span>Small money.</span> <span>Full month.</span></p>
  </div>
);

/**
 * Swiggy's pin drops in. Three bits of small food money gather into a Potli. It
 * unties, and the phone spins up out of the cloth, tilts past its edge and lands
 * in the centre with the live app on it. It starts on a tap, because browsers
 * hold sound back until then. Another tap or key skips it.
 */
export default function Launch({ phoneRef, finish }) {
  const ui = useRef(null);
  const [tie, setTie] = useState(0);
  const [gate, setGate] = useState(null); // null while checking, then true if it waits for a tap
  const begin = useRef(() => {});
  const skip = useRef(() => {});

  useLayoutEffect(() => {
    const root = ui.current.parentElement;
    const phone = phoneRef.current;
    const wrap = phone.parentElement;
    const screen = phone.querySelector('.screen-root');
    const $ = (s) => ui.current.querySelector(s);
    const $$ = (s) => [...ui.current.querySelectorAll(s)];
    const salt = $('.il-salt');
    const cloth = $('.il-cloth');
    const drop = $('.il-drop');
    const pin = $('.il-pin');
    const rings = $$('.il-ring');
    const bits = $$('.il-bit');
    const sacks = $$('.il-potli');
    const titles = $$('.il-title').map((el) => ({
      logo: el.querySelector('.il-logo'), tile: el.querySelector('.il-logo span'), word: el.querySelector('.il-logo b'), clip: el.querySelector('.il-logo em'),
      h1: el.querySelector('h1'), halves: [...el.querySelectorAll('h1 span')], p: el.querySelector('p'), lines: [...el.querySelectorAll('p span')],
    }));
    const guide = root.querySelector('.coach-launcher');
    const ways = [...root.querySelectorAll('.stage-ways button')];
    const sound = introSound();
    wrap.inert = true;

    // Give the real phone a body for the flight: metal slices, a side with a button, a branded back.
    const add = (cls, parent = phone) => { const el = document.createElement('div'); el.className = cls; parent.appendChild(el); return el; };
    const slices = METAL.map((color, i) => { const el = add('launch-slice'); el.style.transform = `translateZ(${-1 - i * 2.3}px)`; el.style.color = color; return el; });
    const front = add('launch-front');
    const side = add('launch-side');
    const back = add('launch-back');
    back.style.transform = `translateZ(${-2 - THICK * 2.3}px) rotateY(180deg)`;
    back.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SWIGGY_PIN}" fill="#fff"/></svg>`;
    const cover = add('launch-cover', screen);
    cover.innerHTML = back.innerHTML;
    const gleam = add('launch-gleam');
    gleam.appendChild(document.createElement('i'));
    const body = [...slices, side, back, gleam];

    let W; let H; let tall; let cam; let slot; let words;
    const size = () => {
      W = root.clientWidth; H = root.clientHeight; tall = W / H < 1.06; cam = Math.max(900, H * 1.7);
      wrap.style.transform = 'none';
      slot = phone.getBoundingClientRect().width / 2;
      const px = parseFloat(getComputedStyle(titles[0].h1).fontSize);
      words = titles[0].halves.map((s) => s.offsetWidth / px); // widths in ems
    };

    const draw = (t) => {
      // 1. The pin falls, lands on its point, and Swiggy opens out beside it.
      const fall = clamp(t / 0.5) ** 2;
      const hit = Math.max(0, t - 0.5);
      const squash = 0.26 * Math.exp(-7 * hit) * Math.cos(hit * 21) * (t > 0.5 ? 1 : 0);
      const tile = pop(t, 0.8, 1.2);
      const open = ease(t, 0.95, 1.5);
      const lift = ease(t, 1.9, 2.5);
      const logoSize = tall ? 84 : 118;
      const wordW = logoSize * 2.82;
      const logoX = -(wordW / 2) * open * mix(1, 0.4, lift);
      const logoY = -H * (tall ? 0.36 : 0.35) * lift;
      const logoS = mix(1, 0.4, lift);
      pin.style.transform = `translate(-50%,-100%) translateY(${mix(-H * 0.75, logoSize * 0.36, fall)}px) scale(${1 + squash * 0.7},${1 - squash})`;
      pin.style.width = `${logoSize * 0.72}px`;
      drop.style.visibility = t < 1.05 ? '' : 'hidden';
      rings.forEach((r, i) => { const v = land(t, 0.5 + i * 0.12, 1.25 + i * 0.12); r.style.transform = `translate(-50%,-50%) scale(${v})`; r.style.opacity = v > 0 ? 0.55 * (1 - v) : 0; });

      // 2. Three bits of small food money come together as one Potli.
      bits.forEach((el, i) => {
        const a = 2.1 + i * 0.16;
        const on = pop(t, a, a + 0.45);
        const go = ease(t, 3.3 + i * 0.05, 3.75 + i * 0.05);
        const x = tall ? 0 : (i - 1) * Math.min(W * 0.245, 330);
        const y = tall ? (i - 1) * 104 : 0;
        el.style.opacity = clamp((t - a) * 8) * (1 - ease(t, 3.62 + i * 0.05, 3.78 + i * 0.05));
        el.style.transform = `translate(-50%,-50%) translate(${x * (1 - go)}px,${y * (1 - go) + H * 0.2 * go + 50 * (1 - on)}px) rotate(${[-4, 2, 5][i] + go * [40, -20, -46][i]}deg) scale(${on * (1 - 0.8 * go)})`;
      });
      const sack = pop(t, 3.62, 4.05);
      const away = ease(t, 5.05, 5.75);
      const potliH = Math.min(H * 0.4, tall ? W * 0.62 : 400);
      sacks.forEach((el) => {
        el.style.visibility = t > 3.6 && away < 1 ? 'visible' : 'hidden';
        el.style.transform = `translate(-50%,-50%) translateY(${H * 0.2 + H * 0.75 * away}px) scale(${(potliH / 260) * sack * (1 + 0.3 * away)})`;
      });
      setTie(t < 4.35 ? 0 : t < 4.72 ? 1 : 2);

      // 3. The name. It parts to let the phone through.
      const up = land(t, 3.75, 4.3);
      const part = ease(t, 4.85, 5.6);
      const wide = words[0] + words[1];
      const small = Math.min(130, (W / 2 - slot * 1.06 - 26) / words[0]);
      const h1 = tall ? Math.min((W * 0.9) / wide, 110) : mix(Math.min((W * 0.84) / wide, H * 0.24), small, part);
      const gap = tall ? 0 : slot * 1.06 * part;
      const off = tall ? 0 : ((words[0] - words[1]) / 2) * h1 * part; // the gap between the words moves to the centre
      titles.forEach((x) => {
        x.logo.style.height = `${logoSize}px`;
        x.logo.style.transform = `translate(${logoX - (logoSize / 2) * logoS}px,${logoY}px) translateY(-50%) scale(${logoS})`;
        x.logo.style.visibility = t >= 0.8 ? '' : 'hidden';
        x.tile.style.clipPath = `circle(${tile * 72}% at 50% 50%)`;
        x.clip.style.width = `${wordW * open}px`;
        x.word.style.transform = `translateX(${-60 * (1 - open)}%)`;
        x.h1.style.fontSize = `${h1}px`;
        x.h1.style.opacity = clamp((t - 3.75) * 6);
        x.h1.style.transform = `translate(-50%,-50%) translateY(${mix(-H * (tall ? 0.22 : 0.16), tall ? -H * 0.36 : -H * 0.02, part) + 70 * (1 - up)}px)`;
        x.halves.forEach((s, i) => { s.style.transform = `translateX(${(i ? 1 : -1) * gap - off}px)`; });
        x.p.style.transform = `translate(-50%,-50%) translateY(${tall ? -H * 0.36 + h1 * 0.72 : h1 * 0.62}px)`;
        x.lines.forEach((s, i) => { const v = land(t, 5.45 + i * 0.22, 5.95 + i * 0.22); s.style.opacity = v; s.style.transform = tall ? '' : `translateX(${(i ? 1 : -1) * (gap + h1 * 0.12 - 40 * (1 - v))}px)`; });
      });
      titles[1].logo.style.opacity = 1 - ease(t, 4.85, 5.1);

      // 4. The cloth spreads over everything, then drops away to show the stage.
      const spread = ease(t, 4.75, 5.55);
      const fallen = ease(t, 7.0, 7.75);
      const reach = Math.hypot(W, H);
      cloth.style.visibility = spread > 0 && fallen < 1 ? 'visible' : 'hidden';
      cloth.style.clipPath = spread < 1 ? `circle(${spread * reach}px at 50% 72%)` : 'none';
      cloth.style.transform = `translateY(${fallen * 125}%) rotate(${3 * fallen}deg)`;
      salt.style.visibility = spread < 1 ? 'visible' : 'hidden';

      // 5. The phone: spins up out of the Potli, tilts past its edge, lands in the centre.
      const rise = ease(t, 4.72, 5.75);
      const turn = ease(t, 5.75, 7.0);
      const home = ease(t, 6.95, 7.95);
      const over = ease(t, 7.0, 7.7) - ease(t, 7.7, 8.25);
      const mid = tall ? 0.6 : 0.86;
      const near = tall ? 0.74 : 1.16;
      const s = mix(mix(mix(0.1, mid, rise), near, turn), 1, home) + 0.02 * over;
      const drift = Math.sin((t - 4.7) * 2.2) * 6 * (1 - home) * rise;
      const y = mix(H * 0.24, tall ? H * 0.1 : 0, rise) * (1 - home) - H * 0.05 * (rise - turn) + drift;
      const rz = mix(mix(mix(48, 17, rise), -14, turn), 0, home) + 1.6 * over;
      const ry = mix(mix(mix(-396, -38, rise), 46, turn), 0, home) - 5 * over;
      const rx = mix(mix(mix(26, 13, rise), -9, turn), 0, home) + 2 * over;
      wrap.style.visibility = rise > 0.001 ? 'visible' : 'hidden';
      wrap.style.transform = home >= 1 && over <= 0 ? 'none' : `perspective(${cam}px) translate3d(0,${y}px,0) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${rx}deg) scale3d(${s},${s},${s})`;
      const flat = 1 - ease(t, 7.55, 7.95);
      body.forEach((el) => { el.style.opacity = flat; });
      gleam.firstChild.style.transform = `translateX(${mix(-90, 100, ease(t, 5.7, 7.1))}%)`;
      phone.style.setProperty('--fly', `${52 * flat}px`);
      const bare = ease(t, 6.35, 7.1);
      cover.style.transform = `translateY(${bare * 112}%) rotate(${bare * 5}deg)`;
      cover.style.visibility = bare < 1 ? '' : 'hidden';

      // 6. Everything around the phone.
      const enter = pop(t, 7.75, 8.35);
      if (guide) { guide.style.opacity = clamp((t - 7.75) * 4); guide.style.scale = 0.8 + 0.2 * enter; }
      ways.forEach((el, i) => { el.style.opacity = clamp((t - 7.6 - i * 0.08) * 6); el.style.scale = 0.6 + 0.4 * pop(t, 7.6 + i * 0.08, 8.15 + i * 0.08); });
    };

    let frame; let last; let t = 0; let over = false; let playing = false;
    const stop = () => { if (!over) { over = true; cancelAnimationFrame(frame); sound.end(t < END); finish(false); } };
    const tick = (now) => {
      const from = t;
      t += Math.min(0.1, Math.max(0, now - last) / 1000); // a hidden tab pauses it
      last = now;
      sound.between(from, t);
      if (t >= END) return stop();
      draw(t);
      frame = requestAnimationFrame(tick);
      return undefined;
    };
    const resize = () => { size(); draw(t); };
    const play = () => { if (playing || over) return; playing = true; setGate(false); sound.wake(); last = performance.now(); frame = requestAnimationFrame(tick); };
    // The first tap or key starts it. After that, one skips it.
    begin.current = () => { if (!playing) play(); else if (t > 0.4) stop(); };
    const key = (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Shift') return; if (e.key === 'Escape') stop(); else begin.current(); };
    skip.current = stop;
    size();
    draw(0);
    sound.allowed().then((ok) => { if (ok) play(); else if (!playing && !over) setGate(true); });
    window.addEventListener('keydown', key);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      if (!over) { over = true; sound.end(true); }
      window.removeEventListener('keydown', key);
      window.removeEventListener('resize', resize);
      wrap.inert = false;
      [...body, front, cover].forEach((el) => el.remove());
      ['transform', 'visibility'].forEach((p) => wrap.style.removeProperty(p));
      phone.style.removeProperty('--fly');
      [guide, ...ways].forEach((el) => el && ['opacity', 'scale'].forEach((p) => el.style.removeProperty(p)));
    };
  }, [phoneRef, finish]);

  return (
    <div className="intro" ref={ui} onClick={() => begin.current()}>
      <div className="il-salt" aria-hidden="true">
        <i className="il-ring" /><i className="il-ring" />
        <div className="il-drop"><Pin className="il-pin" /></div>
        <Title on="on-salt" />
        {BITS.map(([n, l]) => <div key={n} className="il-bit"><b>{n}</b>{l}</div>)}
      </div>
      <div className="il-cloth"><Title on="on-cloth" /></div>
      <div className="il-potli back" aria-hidden="true"><Potli size={240} stage={tie} layer="back" /></div>
      <div className="il-potli front" aria-hidden="true"><Potli size={240} stage={tie} layer="front" /></div>
      {gate && <button className="intro-play"><span><svg width="44" height="44" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6c0 .7.8 1.1 1.4.8l10.8-6.8c.5-.3.5-1.1 0-1.5L9.4 4.4c-.6-.3-1.4.1-1.4.8z" /></svg></span>Tap to start, sound on</button>}
      <button className="intro-skip" onClick={(e) => { e.stopPropagation(); skip.current(); }}>Skip</button>
    </div>
  );
}

import React from 'react';
import { At, Big, Say, Tick, clamp, knock, mix, seg, show, spring } from './kit.jsx';
import roll from '../../../assets/food-roll.webp';
import fries from '../../../assets/food-fries.webp';
import jamun from '../../../assets/food-jamun.webp';
import { Pouch, Shop, ShopIcon, drop, ease, land, squash, cue, on } from './second-kit.jsx';

/** What the AI weighs up. The one it picks keeps its name to itself, as it does in the app. */
const SHOPS = [
  ['Wok & Box', 'Tried before', true],
  ['Tandoor Junction', 'Not veg', true],
  ['South Bowl Tiffins', 'Tried before', true],
  ['Thali Ghar', 'Next in line', false],
];
const PICK = 4;
/** The shop's extra food, only as shapes: what it is stays a surprise. [picture, x, height] */
const EXTRA = [[fries, 1335, 190], [roll, 1535, 236], [jamun, 1745, 140]];

export default function Potli({ t, dur }) {
  const hit = cue('potli', 'Potli') + 0.1;
  const shop = cue('potli', 'shop') - 0.35;
  const extra = cue('potli', 'extra') - 0.15;
  const gets = cue('potli', 'gets') - 0.1;
  const meal = cue('potli', 'surprise');
  const price = cue('potli', 'one') - 0.1;
  const worth = cue('potli', 'worth') - 0.1;
  const ai = cue('potli', 'AI');
  const untried = cue('potli', 'hasnt');
  const before = cue('potli', 'Before') - 0.25;
  const beats = [cue('potli', 'veg') - 0.1, cue('potli', 'contains') - 0.1, cue('potli', 'contains') + 0.5];
  const not = cue('potli', 'Just') - 0.05;
  const pay = on('potli', 'pay');

  // the Potli
  const up = drop(t, hit);
  const sq = squash(t, hit, 0.24) + squash(t, gets + 0.72, 0.09) + squash(t, gets + 0.92, 0.07) + squash(t, ai, 0.05) + squash(t, not, 0.1);
  const wob = knock(t - not, 2.1, 1.9) * 7 + knock(t - pay, 3, 4) * 5;
  const flip = seg(t, not, not + 0.34); // the price tag turns over
  const bye = ease(t, Math.max(pay + 0.3, dur - 0.4), Math.max(pay + 1, dur + 0.35));

  // the price tag swings in on its string
  const tagIn = seg(t, price, price + 0.12);
  const swing = -34 * Math.exp(-2.1 * Math.max(0, t - price)) * Math.cos((t - price) * 6.4) + Math.sin(t * 1.5) * 1.3;

  const scan = ai + 0.35;
  const talk = 1 - ease(t, ai - 0.45, ai - 0.05);
  const verdict = (i) => scan + 0.3 + i * 0.3;
  const chosen = Math.max(verdict(PICK) + 0.1, untried - 0.1);
  const clear = ease(t, before - 0.35, before + 0.15);

  return (
    <div className="s2">
      {/* left: the Potli itself */}
      <At x={385} y={870} s={mix(0.4, 1, 1 - up)} o={0.9 * (1 - up) * (1 - bye)}><i className="s2-floor" /></At>
      <Pouch x={385 + bye * 575} y={880 - up * 1150 - Math.sin(bye * Math.PI) * 90} h={640 - 190 * bye} sq={sq} r={wob} shadow={false} />
      {t > price && (
        <div style={{ position: 'absolute', left: 452 + bye * 500, top: 474, transformOrigin: '0 0', transform: `rotate(${swing}deg) scale(${land(t, price, price + 0.3)})`, opacity: tagIn * (1 - clamp(bye * 5)) }}>
          <svg width="8" height="66" style={{ position: 'absolute', left: -4, top: 0 }}><path d="M4 0V66" stroke="#e04300" strokeWidth="6" strokeLinecap="round" /></svg>
          <div className="s2-tag" style={{ position: 'absolute', left: 0, top: 44, transform: `translateX(-50%) scale(${1 + 0.1 * land(t, not + 0.1, not + 0.5)}) scaleX(${Math.abs(Math.cos(flip * Math.PI)) + 0.02})`, transformOrigin: '50% 0' }}><b>{flip < 0.5 ? '₹119' : <span className="s2-hot" style={{ fontSize: 128, lineHeight: 0.62 }}>?</span>}</b></div>
        </div>
      )}

      {/* right, first: a shop with a little extra, which goes into the Potli */}
      {t > shop && t < gets + 1.2 && (
        <>
          <At x={1535 + 620 * ease(t, gets + 0.1, gets + 0.65)} y={655}><div style={{ transformOrigin: '50% 100%', transform: `scaleY(${spring(t - shop, 1.7, 7)}) scale(${1 + knock(t - extra, 2.6, 6) * 0.05})` }}><Shop name="Near campus" w={390} lit={land(t, shop + 0.3, extra + 0.3)} /></div></At>
          <At x={1535} y={128} s={spring(t - extra - 0.25, 2, 7.5) * (1 - seg(t, gets - 0.05, gets + 0.2))}><div className="s2-chip hot" style={{ fontSize: 46 }}>A little extra tonight</div></At>
          {EXTRA.map(([pic, x, h], i) => {
            const up2 = spring(t - extra - i * 0.1, 1.7, 11);
            const p = seg(t, gets + i * 0.1, gets + 0.72 + i * 0.1);
            if (up2 <= 0 || p >= 1) return null;
            return <At key={x} x={mix(1535 + (x - 1535) * up2, 385, p)} y={mix(mix(620, 312, up2), 400, p) - 150 * 4 * p * (1 - p)} s={mix(up2, 0.45, p)} r={p * -200 + Math.sin(t * 2.2 + i) * 3} z={p > 0 ? 0 : 2}><img src={pic} alt="" style={{ height: h, filter: 'brightness(0) opacity(.82)' }} /></At>;
          })}
        </>
      )}

      {/* then what it is */}
      {talk > 0 && (
        <div style={{ position: 'absolute', left: 1236, top: 336, opacity: talk, transform: `translateX(${(1 - talk) * 70}px)` }}>
          <div className="s2-clip"><Big size={138}><span style={{ display: 'block', transform: `translateY(${112 * (1 - land(t, meal - 0.1, meal + 0.4))}%)` }}>A surprise</span></Big></div>
          <div className="s2-clip"><Big size={138} className="hot"><span style={{ display: 'block', transform: `translateY(${112 * (1 - land(t, meal + 0.06, meal + 0.56))}%)` }}>meal</span></Big></div>
          <div style={{ marginTop: 52, opacity: seg(t, worth, worth + 0.2), transform: `translateY(${34 * (1 - land(t, worth, worth + 0.45))}px)` }}>
            <Say size={46}>worth</Say><Big size={104}>₹200 or more</Big>
          </div>
        </div>
      )}

      {/* then: the AI chooses */}
      {t > ai - 0.4 && clear < 1 && (
        <div style={{ opacity: 1 - clear }}>
          {[...SHOPS, ['A shop she hasn’t tried', 'Picked by AI', false]].map(([name, why, out], i) => {
            const come = land(t, ai - 0.35 + i * 0.07, ai + 0.2 + i * 0.07);
            const v = verdict(i);
            const told = seg(t, v, v + 0.12);
            const f = out ? Math.max(0, t - v - 0.45 - i * 0.04) : 0;
            const isPick = i === PICK;
            const lit = isPick ? land(t, chosen, chosen + 0.28) : 0;
            const centre = isPick ? ease(t, chosen + 0.05, chosen + 0.65) : 0;
            const fade = !out && !isPick ? 1 - ease(t, chosen, chosen + 0.4) : 1;
            const y = 272 + i * 138;
            return (
              <At key={name} x={1535 + (1 - come) * 480 + (i % 2 ? 70 : -50) * f} y={mix(y, 540, centre) + 1500 * f * f} r={(i % 2 ? 46 : -38) * f + knock(t - v, 5, 12) * (out ? 2.5 : 0)} s={1 + centre * 0.13 + knock(t - chosen, 2.6, 7) * 0.09 * (isPick ? 1 : 0)} o={fade * clamp(1.2 - f)} z={isPick ? 3 : 1}>
                <div className={`s2-card ${lit > 0.5 ? 'pick' : ''}`} style={{ width: 590, height: 118 }}>
                  <ShopIcon lit={lit} />
                  <div style={{ flex: 1 }}><strong>{isPick && lit < 0.5 ? 'Another shop' : name}</strong><span style={{ opacity: isPick ? 1 : 0.25 + 0.75 * told }}>{isPick ? (lit > 0.5 ? why : 'New to her') : told ? why : 'Near campus'}</span></div>
                  {out && <svg width="50" height="50" viewBox="0 0 50 50" style={{ transform: `scale(${told})` }}><path d="M11 11l28 28M39 11L11 39" stroke="#1f1a17" strokeWidth="8" strokeLinecap="round" /></svg>}
                  {isPick && lit > 0.5 && <span className="s2-dot"><Tick size={54} /></span>}
                </div>
              </At>
            );
          })}
          {/* the look passes down the list */}
          {t > scan - 0.1 && t < verdict(PICK) + 0.3 && <At x={1535} y={mix(222, 272 + PICK * 138 + 30, seg(t, scan, verdict(PICK)))} o={0.9 * show(t, scan - 0.1, verdict(PICK) + 0.3, 0.15)} z={4}><i className="s2-scan" /></At>}
        </div>
      )}

      {/* then: what she can check, and the one thing she can't */}
      {t > before && [
        ['Veg', 'A fixed rule, never a guess'],
        ['Contains gluten, dairy', 'Every allergen, up front'],
        ['Made at 7:45 PM', 'Fresh tonight'],
        ['What it is', 'She finds out at the gate'],
      ].map(([name, sub], i) => {
        const last = i === 3;
        const come = spring(t - before - i * 0.09, 1.3, 7);
        const at = last ? not : beats[i];
        const lit = seg(t, at, at + 0.18);
        return (
          <At key={name} x={1535 + (1 - come) * 520} y={300 + i * 160} s={1 + knock(t - at, 2.8, 7) * 0.07} r={last ? knock(t - not, 3, 4) * 2.4 : 0} o={(last ? 1 : 0.42 + 0.58 * lit) * (1 - bye)} z={last ? 2 : 1}>
            <div className={`s2-card ${last && lit > 0.5 ? 'dark' : ''}`} style={{ width: 610, height: 136 }}>
              <div style={{ flex: 1 }}><strong style={{ fontSize: 44 }}>{name}</strong><span>{sub}</span></div>
              {last ? <b className="s2-qq" style={{ transform: `scale(${1 + knock(t - not, 2, 4) * 0.5})` }}>?</b> : <span style={{ margin: 0, transform: `scale(${spring(t - at, 2.4, 8)})` }}><Tick size={66} /></span>}
            </div>
          </At>
        );
      })}
    </div>
  );
}

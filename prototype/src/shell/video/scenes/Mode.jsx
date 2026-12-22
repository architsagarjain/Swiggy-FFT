import React from 'react';
import { At, Big, Bubble, Coin, JarAt, Say, Switch, Tick, clamp, cue, moment, inn, io, knock, mix, out, seg, show, spring } from './kit.jsx';
import pouch from '../../../assets/potli-closed.webp';
import thali from '../../../assets/food-thali.webp';

const ROAD = 788;
/** [day, x, name, what it is] */
const STOPS = [
  [16, 206, 'Gullak', <JarAt t={9} drops={[0, 0, 0]} size={240} />],
  [18, 512, 'Split', <div className="md-coins" style={{ position: 'relative', width: 290, height: 262 }}><At x={104} y={98}><Coin size={188} /></At><At x={190} y={164}><Coin size={188} /></At></div>],
  [21, 1346, 'Potli', <img src={pouch} alt="" style={{ display: 'block', height: 366 }} />],
  [24, 1590, 'Khana Khaya?', <div style={{ position: 'relative', width: 270, height: 286 }}><At x={135} y={42}><Bubble size={35}>Khana khaya?</Bubble></At><img src={thali} alt="" style={{ position: 'absolute', left: 2, bottom: 0, width: 266 }} /></div>],
];

/**
 * "Turns on Student Mode… sets her food and allergies once… four ways to eat well till the thirtieth."
 * One big switch, then two ticks, then four things landing along the road to the 30th.
 */
export default function Mode({ t }) {
  const on = moment('mode', 'switch');
  const setup = Math.max(cue('mode', 'food'), on + 0.9);
  const four = Math.max(moment('mode', 'home') + 0.1, setup + 1);
  const end = Math.max(cue('mode', 'till') - 0.1, four + 1.6);
  const flip = clamp(spring(t - on, 1.7, 7), 0, 1.12);
  const lift = inn(seg(t, four - 0.35, four)); // the first half goes up and away
  const road = out(seg(t, four - 0.05, end + 0.1));
  return (
    <div>
      {t < four && (
        <div style={{ transform: `translateY(${-lift * 760}px)` }}>
          {[0, 0.16].map((d) => { const r = seg(t, on + 0.12 + d, on + 1.15 + d); return r > 0 && r < 1 && <At key={d} x={350} y={430}><span className="md-wave" style={{ width: 300 + 3000 * out(r), height: 300 + 3000 * out(r), opacity: 0.5 * (1 - r) ** 1.6 }} /></At>; })}
          <At x={350} y={430} s={spring(t - 0.15, 1.8, 7) * (1 - 0.05 * knock(t - on, 3, 7))} r={-2 * knock(t - on, 2.6, 6)}><Switch p={flip} w={440} /></At>
          <At x={350} y={640} o={show(t, 0.3)}><Big size={92} className={t >= on ? 'hot' : ''}>Student Mode</Big></At>
          <At x={350} y={722} o={show(t, 0.45)}><Say size={38}>{t >= on ? 'On' : 'One switch in Swiggy'}</Say></At>
          {[['Food', 'Veg'], ['Allergies', 'None']].map(([x, v], i) => {
            const set = t - setup - i * 0.4;
            return (
              <At key={x} x={1535} y={428 + i * 142} s={spring(t - on - 0.45 - i * 0.14, 1.9, 7) * (1 + 0.05 * knock(set, 2.6, 7))}>
                <div className="md-chip">{set > 0 ? <span style={{ transform: `scale(${spring(set, 2, 6)})` }}><Tick size={64} /></span> : <span className="md-empty" />}{x}<b style={{ opacity: clamp(set * 6), transform: `translateX(${(1 - spring(set, 2, 7)) * 40}px)` }}>{v}</b></div>
              </At>
            );
          })}
          <At x={1535} y={704} o={show(t, setup + 0.8)}><Say size={38}>Set once. Never asked again.</Say></At>
        </div>
      )}
      {t >= four - 0.1 && (
        <>
          <At x={90} y={248} a={0} o={show(t, four + 0.38)} s={mix(0.94, 1, out(seg(t, four + 0.38, four + 0.9)))}><Big size={104}>Four ways<br />to eat well</Big></At>
          <At x={1250} y={248} a={0} o={show(t, end)} s={mix(0.94, 1, out(seg(t, end, end + 0.5)))}><Big size={104} className="hot">till<br />the 30th</Big></At>
          <div className="md-road" style={{ left: 90, top: ROAD - 7, width: 1740 }} />
          <div className="md-road lit" style={{ left: 90, top: ROAD - 7, width: 1740 * road }} />
          {STOPS.map(([day, x, name, pic], i) => {
            const at = four + 0.05 + i * 0.3;
            const s = t - at;
            const fall = clamp(s / 0.34);
            const y = mix(-520, 0, inn(fall)) - Math.abs(Math.sin(Math.max(0, s - 0.34) * 11)) * 34 * Math.exp(-Math.max(0, s - 0.34) * 6);
            const squash = 0.13 * knock(s - 0.34, 3.4, 9);
            const nod = 7 * knock(t - end - 0.05 * (3 - i), 1.8, 4.5); // they lean towards the 30th as it lands
            return (
              <React.Fragment key={name}>
                {s > 0 && <div style={{ position: 'absolute', left: x, top: ROAD - 30, transform: `translate(-50%, -100%) translateY(${y}px) rotate(${nod}deg) scale(${1 + squash}, ${1 - squash})`, transformOrigin: '50% 100%' }}>{pic}</div>}
                <At x={x} y={ROAD} s={spring(s - 0.3, 2, 8)}><span style={{ display: 'block', width: 38, height: 38, borderRadius: 99, background: '#fff', border: '9px solid #ff5200' }} /></At>
                <At x={x} y={ROAD + 58} o={show(t, at + 0.35)}><Say size={name.length > 8 ? 36 : 42} className="k-heavy">{name}</Say></At>
                <At x={x} y={ROAD + 104} o={show(t, at + 0.45)}><Say size={28} className="soft">Day {day}</Say></At>
              </React.Fragment>
            );
          })}
          <At x={1806} y={ROAD - 4} s={spring(t - end, 1.8, 5.5)} r={-8 * knock(t - end, 2, 4)} z={3}><div className="md-30">30</div></At>
        </>
      )}
    </div>
  );
}

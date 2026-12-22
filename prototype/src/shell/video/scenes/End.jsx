import React from 'react';
import thali from '../../../assets/food-thali.webp';
import { At, Big, Coin, JarAt, Say, Switch, clamp, knock, mix, seg, spring } from './kit.jsx';
import { Pouch, ease, land, cue, on } from './second-kit.jsx';

const DAYS = Array.from({ length: 16 }, (_, i) => 15 + i);
const X = (d) => 162 + (d - 15) * 106.4;
/** The four fixes and the day each one helped. */
const FIXES = [[16, 'Gullak', 1290], [18, 'Split', 1455], [21, 'Potli', 1620], [24, 'Khana Khaya?', 1785]];

export default function End({ t }) {
  const one = cue('end', 'One');
  const four = cue('end', 'Four');
  const makes = one + 0.3;
  const there = on('end', 'end') - 0.02; // the end card's cloth comes up as she gets there
  const flip = spring(t - one - 0.12, 1.9, 7);
  const at = mix(15, 30, ease(t, makes, there));
  const arrived = t >= there;
  const art = [<div style={{ width: 150 }}><JarAt t={9} drops={[0, 0, 0, 0]} size={150} /></div>, <div style={{ position: 'relative', width: 170, height: 140 }}><div style={{ position: 'absolute', left: 0, top: 0 }}><Coin size={112} /></div><div style={{ position: 'absolute', left: 62, top: 34 }}><Coin size={112} /></div></div>, <div style={{ position: 'relative', width: 132, height: 200 }}><Pouch x={66} y={200} h={200} shadow={false} /></div>, <img src={thali} alt="" style={{ width: 220 }} />];
  return (
    <div className="s2">
      <At x={385} y={372} s={spring(t - 0.05, 1.8, 7) + knock(t - one - 0.12, 2.4, 6) * 0.05}><Switch p={clamp(flip, 0, 1.06)} w={400} /></At>
      <At x={385} y={572} o={land(t, one, one + 0.3)} s={1}><Big size={92}>One switch</Big></At>
      {FIXES.map(([d, name], i) => {
        const a = four - 0.1 + i * 0.13;
        const gx = 1392 + (i % 2) * 290;
        const gy = 262 + Math.floor(i / 2) * 290;
        return <React.Fragment key={d}><At x={gx} y={gy} s={spring(t - a, 1.9, 7)} r={knock(t - a, 1.8, 5) * 12}>{art[i]}</At><At x={gx} y={gy + 134} o={seg(t, a + 0.1, a + 0.3)}><Say size={36}>{name}</Say></At></React.Fragment>;
      })}
      {/* the month: she walks it to the end */}
      {DAYS.map((d, i) => {
        const inn = spring(t - 0.1 - i * 0.025, 1.8, 7.5);
        const past = at >= d - 0.02 && t > makes;
        const end = d === 30;
        const near = Math.exp(-(((at - d) * 1.1) ** 2)) * (t > makes && !arrived ? 1 : 0);
        return <At key={d} x={X(d)} y={856 - near * 34 - (end ? knock(t - there, 2, 4.500) * 46 : 0)} s={inn * (end ? 1 + 0.62 * land(t, there, there + 0.2) : 1) * (1 + near * 0.12)} z={end ? 3 : 1}><div className="s2-day" style={past ? { background: '#ff5200', color: '#fff', boxShadow: end ? '0 24px 60px rgba(190,60,0,.45)' : undefined } : undefined}>{d}</div></At>;
      })}
    </div>
  );
}

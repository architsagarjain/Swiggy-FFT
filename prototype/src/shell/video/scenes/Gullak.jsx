import React from 'react';
import { At, Big, CoinThrow, JarAt, Say, clamp, cue, moment, inn, io, knock, mix, out, rupees, seg, show, spring } from './kit.jsx';
import { COVER } from '../schedule.js';
import dosa from '../../../assets/food-dosa.webp';
import roll from '../../../assets/food-roll.webp';
import idli from '../../../assets/food-idli.webp';
import noodles from '../../../assets/food-noodles.webp';
import biryani from '../../../assets/food-biryani.webp';

const ORDERS = [['Day 2', noodles], ['Day 6', biryani], ['Day 11', idli], ['Day 16', roll]];
const JAR = [1535, 606];
const rowY = (i) => 382 + i * 138;
const FLY = 0.85;
const PRICE = 89; // the dinner she picks on the phone

/**
 * "It’s her savings jar… twenty-five rupees each time she orders… Today’s order makes it a hundred…
 * One tap, and it pays for tonight’s dinner."
 * Four orders each throw ₹25 behind the phone into the jar. Then the jar tips and pays the dinner back.
 */
export default function Gullak({ t }) {
  const jarIn = 1;
  const each = cue('gullak', 'twenty-five') - 0.35;
  const last = Math.max(moment('gullak', 'jar100') - 0.5, each + 3 * 0.62 + 0.3);
  const starts = [each, each + 0.62, each + 1.24, last];
  const drops = starts.map((s) => s + FLY - 0.08);
  const pour = Math.max(cue('gullak', 'tap') + 0.35, drops[3] + 0.75);
  const tilt = io(seg(t, pour - 0.42, pour + 0.05)) - io(seg(t, pour + 0.98, pour + 1.4));
  const out14 = Math.floor(clamp((t - pour - 0.05) / 0.85) * 14); // fourteen of sixteen coins: ₹89 of the ₹100
  const saved = 25 * drops.filter((d) => t >= d + 0.25).length;
  const now = saved - (saved === 100 ? PRICE * seg(t, pour + 0.1, pour + 0.95) : 0);
  const land = [...drops].reverse().find((d) => t >= d + 0.25);
  const swap = inn(seg(t, pour - 0.75, pour - 0.3));
  const plate = pour + 0.34;
  const jx = JAR[0] - 40 * tilt;
  return (
    <div>
      {ORDERS.map(([day, pic], i) => {
        const s = spring(t - (COVER.done + 0.05 + i * 0.1) - (i === 3 ? Math.max(0, starts[3] - COVER.done - 0.4) : 0), 1.9, 7);
        const thrown = t - starts[i];
        return (
          <At key={day} x={385 - swap * 760} y={rowY(i)} s={s * (1 + 0.04 * knock(thrown, 3, 8))}>
            <div className="gl-order"><img src={pic} alt="" /><b>{day}</b><i style={{ transform: `scale(${1 + 0.35 * knock(thrown, 2.6, 7)})` }}>+₹25</i></div>
          </At>
        );
      })}
      {starts.map((s, i) => <CoinThrow key={i} t={t} start={s} dur={FLY} from={[560, rowY(i)]} to={[JAR[0], JAR[1] - 250]} up={250 + i * 46} size={122} end={92} z={1} spins={2} />)}

      <At x={jx} y={JAR[1] - 70 * tilt + 900 * (1 - out(seg(t, jarIn, jarIn + 0.5)))} r={-104 * tilt + 3.2 * knock(t - (land || -9) - 0.25, 3, 6)} s={1 - 0.06 * tilt} z={3}>
        <JarAt t={t} drops={drops} gone={out14} size={392} />
      </At>
      <At x={JAR[0]} y={222} o={show(t, drops[0] + 0.2)} s={1 + 0.16 * knock(land ? t - land - 0.25 : -1, 2.6, 7)} z={2}>
        <Big size={150} className={saved >= 100 ? 'hot' : ''}>{rupees(now)}</Big>
      </At>
      <At x={JAR[0]} y={914} o={show(t, jarIn + 0.45) * (1 - seg(t, pour - 0.5, pour - 0.3))}><Say size={38}>Set aside for a tight day</Say></At>
      <At x={JAR[0]} y={914} o={show(t, pour + 1.3)}><Say size={38}>The rest stays in the jar</Say></At>

      {/* out of the slot, behind the phone, onto the plate */}
      {Array.from({ length: 14 }, (_, k) => {
        const spread = ((k * 37) % 11) - 5;
        return <CoinThrow key={k} t={t} start={pour + 0.05 + k * 0.061} dur={0.6} from={[JAR[0] - 305, JAR[1] - 30 + spread * 4]} to={[385 + spread * 17, 530 + ((k * 23) % 9) * 7]} up={190 + spread * 9} size={82} end={70} z={4} />;
      })}
      <At x={385} y={520} s={spring(t - plate, 1.5, 5.5)} r={mix(-26, 0, out(seg(t, plate, plate + 0.6)))} z={5}><img className="gl-plate" src={dosa} alt="" /></At>
      <At x={385} y={780} o={show(t, plate + 0.3)}><Big size={62}>Tonight’s dinner</Big></At>
      <At x={385} y={886} s={spring(t - plate - 0.55, 2, 6)} r={-3}><div className="gl-paid">She pays ₹0</div></At>
    </div>
  );
}

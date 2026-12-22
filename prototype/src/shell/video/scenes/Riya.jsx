import React from 'react';
import { At, Big, Coin, CoinThrow, Person, Say, clamp, cue, io, knock, mix, out, rupees, seg, show, spring } from './kit.jsx';

const LEFT = 90;
const MONTH = { x: 1223, y: 336, cell: 104 }; // centre of day 1, and the step between days
const dayAt = (d) => [MONTH.x + 46 + ((d - 1) % 6) * MONTH.cell, MONTH.y + 46 + Math.floor((d - 1) / 6) * MONTH.cell];
const PILE = [[150, 0], [262, 0], [374, 0], [486, 0], [598, 0]]; // three rows of five ₹100 coins

/**
 * "This is Riya… the middle of the month… fifteen hundred rupees left, for fifteen days."
 * The month runs to the 15th and her money runs down with it. Then what is left, fifteen ₹100
 * coins, goes out to the fifteen days still to come: one each.
 */
export default function Riya({ t }) {
  const name = 0.3;
  const runs = cue('riya', 'hostel') - 0.2;
  const mid = cue('riya', 'month') - 0.1;
  const money = cue('riya', 'hundred') - 0.5;
  const share = money + 0.95;
  const p = io(seg(t, runs, mid));
  const day = Math.round(mix(1, 15, p));
  const left = mix(4500, 1500, p);
  const hit = knock(t - mid, 3.2, 7);
  const step = 0.055;
  return (
    <div>
      <At x={LEFT + 86} y={352} s={spring(t - Math.max(name - 0.25, 0.4))}><Person name="Riya" size={172} /></At>
      <At x={LEFT + 206} y={326} a={0} o={show(t, name)} s={mix(0.9, 1, out(seg(t, name, name + 0.4)))}><Big size={104}>Riya, 19</Big></At>
      <At x={LEFT + 210} y={402} a={0} o={show(t, runs + 0.1)}><Say size={34}>First year, hostel</Say></At>

      <At x={LEFT} y={600} a={0} o={show(t, 1.5)} s={1 + 0.05 * knock(t - money, 2.4, 5)}>
        <Big size={184} className={t > money ? 'hot' : ''}>{rupees(Math.round(left / 100) * 100)}</Big>
      </At>
      <At x={LEFT + 6} y={712} a={0} o={show(t, 1.65)}><Say size={38}>{t < mid - 0.35 ? 'for food this month' : 'left for food'}</Say></At>

      {/* the ₹1,500, as fifteen ₹100 coins */}
      {Array.from({ length: 15 }, (_, k) => {
        const [dx] = PILE[k % 5];
        const from = [LEFT - 90 + dx, 800 + Math.floor(k / 5) * 66];
        const born = money + 0.1 + k * 0.035;
        const go = share + (14 - k) * step;
        const to = dayAt(30 - k);
        const landed = t - go - 0.72;
        if (landed >= 0) return <At key={k} x={to[0]} y={to[1]} z={3} s={1 + 0.22 * knock(landed, 3.4, 9)}><Coin size={84} /></At>;
        return (
          <React.Fragment key={k}>
            {t < go && <At x={from[0]} y={from[1]} s={spring(t - born, 2.2, 9)}><Coin size={96} /></At>}
            <CoinThrow t={t} start={go} dur={0.72} from={from} to={to} up={230} size={96} end={84} z={4} />
          </React.Fragment>
        );
      })}

      {/* the month */}
      <At x={MONTH.x} y={268} a={0} o={show(t, 0.35)}><Say size={44} className="k-heavy">{t > share + 0.7 ? '15 days still to eat' : `The ${ord(day)}`}</Say></At>
      <div className="ry-month" style={{ position: 'absolute', left: MONTH.x, top: MONTH.y }}>
        {Array.from({ length: 30 }, (_, i) => {
          const d = i + 1;
          const s = spring(t - 0.25 - (Math.floor(i / 6) + (i % 6)) * 0.035, 2, 8);
          const now = day === d;
          const gone = day >= d + 1;
          return <div key={d} className={now ? 'now' : gone ? 'gone' : ''} style={{ transform: `scale(${s * (now && d === 15 ? 1 + 0.2 * hit + 0.06 * clamp((t - mid) * 4) : 1)})`, zIndex: now ? 2 : 0 }}>{d}</div>;
        })}
      </div>
    </div>
  );
}
function ord(n) { return `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`; }

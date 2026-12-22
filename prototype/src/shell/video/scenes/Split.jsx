import React from 'react';
import { At, Big, Coin, Person, Say, arc, clamp, cue, moment, io, knock, mix, out, rupees, seg, show, spring } from './kit.jsx';

/** Round the phone, which is the order: [name, x, y, size] */
const SEATS = [['Riya', 215, 428, 190], ['Aman', 1410, 428, 190], ['Kabir', 1410, 748, 140], ['Zoya', 215, 748, 140]];
const [RIYA, AMAN] = SEATS;

/**
 * "Riya paid for a group dinner, so Aman owes her a hundred… adjust in next order…
 * Aman pays two hundred, and Riya pays nothing. They’re square."
 * Four people round one order. The ₹100 slides from Aman to Riya as their shares change, and
 * then the line between the four closes into a square.
 */
export default function Split({ t }) {
  const sit = 1.05;
  const paid = cue('split', 'paid') - 0.1;
  const owes = Math.max(cue('split', 'owes'), paid + 0.9);
  const next = Math.max(moment('split', 'adjust') + 0.15, owes + 1.1);
  const two = Math.max(cue('split', 'two') + 0.1, next + 1.3);
  const none = Math.max(cue('split', 'nothing') - 0.1, two + 0.6);
  const sq = Math.max(moment('split', 'square') - 0.35, none + 0.6);

  // the shares, once the next order is up
  const slide = io(seg(t, two - 0.75, two + 0.2));
  const share = { Aman: mix(100, 200, seg(t, two + 0.16, two + 0.4)), Riya: t < none ? 100 : 0, Kabir: 100, Zoya: 100 };
  const done = sq + 0.4;
  const pull = 14 * knock(t - owes, 1.8, 3.5) * (t < next ? 1 : 0);
  const close = io(seg(t, sq, sq + 0.55));
  const click = knock(t - sq - 0.55, 3.4, 7);
  const [cx, cy] = arc([RIYA[1], RIYA[2] + 6], [AMAN[1], AMAN[2] - 20], slide, 330);
  const rope = `M${AMAN[1] - 40} ${AMAN[2] - 84} Q960 ${AMAN[2] - 270 + pull * 5} ${RIYA[1] + 40} ${RIYA[2] - 84}`;
  const ropeP = out(seg(t, owes - 0.1, owes + 0.45)) - io(seg(t, next, next + 0.4));
  const box = 'M960 292 H1782 Q1846 292 1846 356 V850 Q1846 914 1782 914 H140 Q76 914 76 850 V356 Q76 292 140 292 Z';
  const len = 4680;
  return (
    <div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }} aria-hidden="true">
        {t < next + 0.5 && t > owes - 0.2 && <path className="sp-line" d={rope} stroke="#ff5200" strokeWidth="12" pathLength="1" strokeDasharray={`${clamp(ropeP)} 2`} />}
        {close > 0 && <path className="sp-line" d={box} stroke="#ff5200" strokeWidth={14 + 10 * click} strokeDasharray={`${len * close} ${len * 2}`} />}
      </svg>

      {SEATS.map(([name, x, y, size], i) => {
        const main = i < 2;
        const s = spring(t - sit - [0, 0.12, 0.24, 0.36][i], 1.9, 7);
        const lean = name === 'Riya' ? pull : name === 'Aman' ? -pull : 0;
        const nums = t >= next + 0.25;
        const v = share[name];
        const sqd = main && t >= done;
        const text = sqd ? 'Square' : nums ? rupees(v) : name === 'Riya' && t >= paid ? '₹400' : null;
        const say = sqd ? (name === 'Aman' ? 'owes nothing' : 'paid back') : nums ? 'pays' : name === 'Riya' && t >= paid ? 'paid for dinner' : null;
        const beat = nums ? (name === 'Aman' ? t - two - 0.2 : name === 'Riya' ? t - none : -1) : t - paid;
        const born = sqd ? done : nums ? next + 0.25 + i * 0.09 : paid;
        return (
          <React.Fragment key={name}>
            <At x={x + lean} y={y} s={s * (1 + 0.12 * click)} z={3}><Person name={name} size={size} /></At>
            <At x={x} y={y + size / 2 + (main ? 44 : 36)} o={show(t, sit + 0.3 + i * 0.1)} z={3}><Say size={main ? 44 : 36} className="k-heavy">{name}</Say></At>
            {text && (
              <At x={x + size / 2 + (main ? 44 : 34)} y={y - (main ? 26 : 16)} a={0} o={name === 'Riya' && nums && t < none ? 1 - 0.7 * seg(t, two - 0.75, two - 0.5) : 1} s={spring(t - born, 2, 7) * (1 + 0.14 * knock(beat, 2.4, 6))} z={3}>
                <Big size={sqd ? 90 : main ? 132 : 78} className={nums && main ? 'hot' : ''}>{text}</Big>
              </At>
            )}
            {say && <At x={x + size / 2 + (main ? 50 : 36)} y={y + (main ? 62 : 38)} a={0} o={show(t, born + 0.15)} z={3}><Say size={main ? 40 : 32}>{say}</Say></At>}
          </React.Fragment>
        );
      })}

      {/* what is owed, hanging on the line, until the order takes it over */}
      <At x={AMAN[1] + 134} y={AMAN[2] - 6} a={0} s={spring(t - owes - 0.25, 1.9, 6) * (1 - io(seg(t, next, next + 0.25)))} r={3 - pull / 4} z={4}><div className="sp-owes">owes Riya ₹100</div></At>
      {slide > 0 && slide < 1 && <At x={cx} y={cy} z={2}><Coin size={mix(140, 96, slide)} turn={slide * 720} /></At>}
    </div>
  );
}

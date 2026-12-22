import React from 'react';
import { At, Big, Say, clamp, knock, mix, out, seg, spring } from './kit.jsx';
import { HostelGate, Pouch, Scooter, Shop, Street, ease, land, squash, cue, on } from './second-kit.jsx';

const GROUND = 880;
/** Tonight's three shops, with the app's own counts. The 20th is Riya's. */
const SHOPS = [['Roll Smith', 9, 150], ['Thali Ghar', 6, 372], ['Tandoor Junction', 5, 594]];
const COLS = 10;

export default function Scenes({ t }) {
  const list = cue('scenes', 'sells') - 0.3;
  const ride = cue('scenes', 'one') - 0.1;
  const trip = cue('scenes', 'trip');
  const twenty = cue('scenes', 'twenty') - 0.05;
  const pays = cue('scenes', 'pays') - 0.05;
  const wins = [cue('scenes', 'sells') + 0.1, cue('scenes', 'customer') - 0.35];
  const p = seg(t, ride, trip + 0.25);
  const x = mix(-300, 1410, p < 0.5 ? 2 * p * p * 0.86 + p * 0.14 : 1 - ((1 - p) ** 2 * 2 * 0.86 + (1 - p) * 0.14));
  const stop = trip + 0.25;
  /** When the scooter passes a shop. */
  const passes = (sx) => { for (let q = 0; q <= 1; q += 0.004) { const at = mix(-300, 1410, q < 0.5 ? 2 * q * q * 0.86 + q * 0.14 : 1 - ((1 - q) ** 2 * 2 * 0.86 + (1 - q) * 0.14)); if (at > sx + 70) return mix(ride, stop, q); } return stop; };
  const loads = SHOPS.map(([, , sx]) => passes(sx));
  const picked = loads.filter((a) => t > a + 0.1).length;
  // they count up at the gate, and the last one is Riya's
  const landAt = (i) => (i < 19 ? stop - 0.15 + (i / 18) * Math.max(0.5, twenty - stop - 0.1) : twenty + 0.12);
  const n = Array.from({ length: 20 }, (_, i) => t > landAt(i) + 0.16).filter(Boolean).length;
  return (
    <div className="s2">
      <Street y={GROUND} p={land(t, 0, 0.6)} />
      {SHOPS.map(([name, count, sx], i) => {
        const a = 0.1 + i * 0.12;
        const gone = seg(t, loads[i], loads[i] + 0.32);
        return (
          <React.Fragment key={name}>
            <At x={sx} y={GROUND - 124}><div style={{ transformOrigin: '50% 100%', transform: `scaleY(${spring(t - a, 1.7, 7)})` }}><Shop name={name} w={212} lit={ease(t, list + i * 0.2, list + i * 0.2 + 0.3)} /></div></At>
            {Array.from({ length: count }, (_, k) => {
              const s = list + i * 0.22 + k * 0.045;
              if (t < s || gone >= 1) return null;
              const row = k < Math.ceil(count / 2) ? 0 : 1;
              const inRow = row ? count - Math.ceil(count / 2) : Math.ceil(count / 2);
              const kx = sx + ((row ? k - Math.ceil(count / 2) : k) - (inRow - 1) / 2) * 52;
              return <Pouch key={k} x={mix(kx, x - 105, gone)} y={mix(GROUND - 262 - row * 80, GROUND - 130, gone * gone)} h={100 * spring(t - s, 2.2, 8) * (1 - 0.4 * gone)} shadow={false} />;
            })}
            <At x={sx} y={GROUND - 512} s={spring(t - list - i * 0.22 - 0.2, 2, 7.5) * (1 - gone)}><Big size={112} className="hot">{count}</Big></At>
          </React.Fragment>
        );
      })}

      <At x={1610} y={GROUND - 160}><div style={{ transformOrigin: '50% 100%', transform: `scaleY(${land(t, 0.15, 0.65)})` }}><HostelGate w={308} lamp={seg(t, stop - 0.6, stop)} open={ease(t, stop - 0.4, stop)} /></div></At>
      {t > ride && <At x={x} y={GROUND - 104 - Math.abs(Math.sin(x / 74)) * 4} z={2}><Scooter w={308} spin={x * 2.1} lean={knock(t - stop, 1.8, 5) * 5} load={t > stop + 0.2 ? Math.max(0, 1 - n / 19) : picked / 3} /></At>}

      {/* the shop's two wins */}
      {t < trip && [['Extra food sold', '₹90 a Potli for the shop'], ['A new customer', 'Now paying full price']].map(([name, sub], i) => (
        <At key={name} x={1535} y={236 + i * 176} s={spring(t - wins[i], 1.8, 7)} o={1 - ease(t, trip - 0.5, trip - 0.1)}>
          <div className="s2-card" style={{ width: 600, height: 146 }}><b className="s2-win">{i + 1}</b><div style={{ flex: 1 }}><strong style={{ fontSize: 48 }}>{name}</strong><span style={{ fontSize: 30 }}>{sub}</span></div></div>
        </At>
      ))}

      {/* what came to the gate */}
      {Array.from({ length: 20 }, (_, i) => {
        const a = landAt(i);
        const q = seg(t, a - 0.24, a + 0.16);
        if (q <= 0) return null;
        const last = i === 19;
        const gx = 1272 + (i % COLS) * 62;
        const gy = 190 + Math.floor(i / COLS) * 104;
        return <Pouch key={i} x={mix(1320, gx, q)} y={mix(GROUND - 160, gy, q) - 150 * 4 * q * (1 - q) * 0.5} h={mix(56, 96, q) * (last ? 1 + knock(t - a - 0.16, 2, 4) * 0.5 : 1)} sq={squash(t, a + 0.16, 0.2)} r={(1 - q) * -40} shadow={false} style={last ? { filter: 'drop-shadow(0 0 13px #ff5200) drop-shadow(0 0 3px #ff5200)' } : undefined} />;
      })}
      {n > 0 && <At x={1352} y={420} s={1 + knock(t - twenty - 0.3, 2.4, 6) * 0.16}><Big size={216} className={n === 20 ? 'hot' : ''}>{n}</Big></At>}
      {t > pays && <div style={{ position: 'absolute', left: 1246, top: 0, width: 640 }}>
        <At x={414} y={394} s={spring(t - pays, 2, 7.500)} style={{ transformOrigin: '0% 50%' }}><div className="s2-chip hot" style={{ fontSize: 44 }}>Pays for itself</div></At>
        <At x={402} y={462} o={clamp((t - pays - 0.2) * 5)} s={0.9 + 0.1 * out(seg(t, pays + 0.2, pays + 0.5))}><Say size={30} className="soft">a night, our estimate</Say></At>
      </div>}
    </div>
  );
}

import React from 'react';
import DishArt from '../../../components/DishArt.jsx';
import { At, Bubble, Coin, Person, Say, arc, clamp, io, knock, mix, seg, spring } from './kit.jsx';
import { Hostel, Howrah, ease, land, cue, on } from './second-kit.jsx';

const MA = [385, 506];
const RIYA = [1535, 506];
const LIFT = 330;
const DISHES = ['rajma', 'curry', 'dosa']; // the three on Ma's phone. She picks the middle one.

export default function Khana({ t }) {
  const texts = cue('khana', 'texts');
  const ask = Math.max(on('khana', 'ask'), 1.45); // once the title has moved to its corner
  const notyet = on('khana', 'notyet');
  const picks = cue('khana', 'picks');
  const choose = on('khana', 'choose');
  const pays = on('khana', 'mapays');
  const go = pays + 0.95;
  const got = go + 1.15;
  const eats = Math.max(got + 0.15, cue('khana', 'eats'));
  const reply = on('khana', 'khaliya');

  const line = ease(t, texts - 0.5, texts + 0.5);
  const trip = io(seg(t, go, got));
  const [dx, dy] = arc([MA[0], 318], [RIYA[0], 506], trip, 170);
  const warm = ease(t, reply, reply + 0.6);
  const say = (at, until) => spring(t - at, 2, 7.5) * (1 - land(t, until, until + 0.2));
  // a message is a spark that runs along the line
  const spark = (from, a, b) => { const p = seg(t, a, b); if (p <= 0 || p >= 1) return null; return [0, 1, 2, 3].map((k) => { const q = clamp(io(p) - k * 0.035); const [x, y] = arc(MA, RIYA, from === 'ma' ? q : 1 - q, LIFT); return <At key={k} x={x} y={y} s={1 - k * 0.2} o={1 - k * 0.24}><i style={{ display: 'block', width: 34, height: 34, borderRadius: 20, background: '#ff5200', border: '7px solid #fff' }} /></At>; }); };
  const place = (x, art, who, city, at, glow) => (
    <>
      <At x={x} y={802 + 60 * (1 - land(t, at, at + 0.6))} o={land(t, at, at + 0.4)}><div style={{ position: 'relative' }}><i className="s2-light" style={{ left: '50%', top: '50%', width: 760, height: 760, margin: '-380px 0 0 -380px', opacity: 0.9 * glow }} /><div style={{ position: 'relative' }}>{art}</div></div></At>
      <At x={x} y={984} o={land(t, at + 0.1, at + 0.5)}><Say size={38}>{who}, in {city}</Say></At>
    </>
  );
  return (
    <div className="s2">
      {place(385, <Howrah w={600} lit={0.45 + 0.55 * warm} />, 'Ma', 'Kolkata', 0, warm)}
      {place(1535, <Hostel w={420} lit={0.35 + 0.65 * ease(t, got, got + 0.5)} />, 'Riya', 'Gurugram', 0.12, 0.35 * ease(t, got, got + 0.5) + 0.65 * warm)}
      <svg width="1920" height="1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M${MA[0]} ${MA[1]}Q960 ${MA[1] - LIFT * 2} ${RIYA[0]} ${RIYA[1]}`} fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - line} opacity={line > 0 ? 1 : 0} />
        <path d={`M${MA[0]} ${MA[1]}Q960 ${MA[1] - LIFT * 2} ${RIYA[0]} ${RIYA[1]}`} fill="none" stroke="#ff5200" strokeWidth="13" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - trip} opacity={trip > 0 ? 1 : 0} />
      </svg>
      {spark('ma', ask - 0.1, ask + 0.7)}{spark('riya', notyet - 0.05, notyet + 0.75)}{spark('riya', reply + 0.15, reply + 1)}
      <At x={MA[0]} y={MA[1]} s={spring(t - 0.15, 1.8, 7) + knock(t - reply - 0.95, 2.4, 4) * 0.12}><Person name="Ma" size={150} /></At>
      <At x={RIYA[0]} y={RIYA[1]} s={spring(t - 0.3, 1.8, 7) + knock(t - got, 2.6, 5) * 0.1}><Person name="Riya" size={150} /></At>

      {/* what they say */}
      <At x={385} y={334} s={say(ask, picks - 0.35)} style={{ transformOrigin: '30% 130%' }}><Bubble size={70}>Khana khaya?</Bubble></At>
      <At x={1535} y={334} s={say(notyet, got - 0.5)} style={{ transformOrigin: '70% 130%' }}><Bubble size={64}>Not yet, Ma</Bubble></At>
      <At x={1535} y={330} s={say(reply, 99)} style={{ transformOrigin: '70% 130%' }}><Bubble mine size={68}>Haan Ma, kha liya</Bubble></At>

      {/* the dinner: chosen, paid for, sent, eaten */}
      {t > picks - 0.35 && t < go + 0.01 && DISHES.map((kind, i) => {
        const mine = i === 1;
        const c = ease(t, choose, choose + 0.4);
        const s = spring(t - picks + 0.3 - i * 0.08, 1.8, 7.5) * (mine ? 1 + 0.36 * c : 1 - c);
        return <At key={kind} x={385 + (i - 1) * 196} y={316} s={s} z={mine ? 2 : 1}><div className="s2-plate"><DishArt kind={kind} size={170} /></div></At>;
      })}
      {t > pays && t < go + 0.35 && <At x={572} y={452} s={spring(t - pays, 2.2, 7) * (1 - land(t, go + 0.1, go + 0.35))} r={-5} z={4}><div className="s2-chip hot">Ma pays ₹169</div></At>}
      {t > pays && t < go && [0, 1, 2].map((i) => { const p = seg(t, pays + i * 0.08, pays + 0.42 + i * 0.08); return p > 0 && p < 1 ? <At key={i} x={mix(385, 400 + i * 20, p)} y={mix(506, 330, p) - 90 * 4 * p * (1 - p) * 0.4} z={1}><Coin size={64} turn={p * 360} /></At> : null; })}
      {t >= go && <At x={trip < 1 ? dx : RIYA[0] + 178} y={trip < 1 ? dy : 540} s={mix(1.36, 1.2, trip) + knock(t - got, 2.4, 6) * 0.14 + knock(t - eats, 2, 4) * 0.08} r={Math.sin(trip * Math.PI * 2) * 16} z={3}><div className="s2-plate"><DishArt kind="curry" size={170} /></div></At>}
    </div>
  );
}

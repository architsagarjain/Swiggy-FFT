import React from 'react';

/** Small fixed-seed scatter so every render draws the same grains and herbs. */
function scatter(n, r, seed = 1) {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * r;
    return [50 + Math.cos(a) * d, 50 + Math.sin(a) * d, rnd() * 180];
  });
}
const Herbs = ({ n = 7, r = 26, seed = 3 }) =>
  scatter(n, r, seed).map(([x, y, a], i) => (
    <path key={i} d="M0 0q2.6-3.4 5 0q-2.4 3.2-5 0Z" fill={i % 3 ? '#3f8f3a' : '#6bb24f'} transform={`translate(${x} ${y}) rotate(${a})`} />
  ));
const Grains = ({ color, color2, n = 90, seed = 5, r = 36 }) =>
  scatter(n, r, seed).map(([x, y, a], i) => (
    <ellipse key={i} cx={x} cy={y} rx="3.4" ry="1.1" fill={i % 4 ? color : color2} transform={`rotate(${a} ${x} ${y})`} />
  ));
const Waves = ({ a, b }) => (
  <g fill="none" strokeWidth="3.2" strokeLinecap="round">
    {[22, 28, 34, 40, 46, 52, 58, 64, 70, 76].map((y, i) => {
      const h = Math.sqrt(Math.max(0, 36 * 36 - (y - 50) ** 2));
      return <path key={y} d={`M${50 - h} ${y}q${h / 4}-7 ${h / 2} 0t${h / 2} 0t${h / 2} 0t${h / 2} 0`} stroke={i % 2 ? a : b} />;
    })}
  </g>
);
const Chunks = ({ fill, edge, square, pts = [[36, 38], [58, 34], [68, 54], [48, 56], [34, 62], [58, 70]] }) =>
  pts.map(([x, y], i) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`}>
      <rect x="-8" y="-7" width="16" height="14" rx={square ? 2.5 : 7} fill={edge} />
      <rect x="-7" y="-7" width="13" height="10" rx={square ? 2 : 5} fill={fill} />
    </g>
  ));
const Swirl = () => <path d="M36 50c0-10 24-12 27 0s-17 15-19 5 10-9 12-3" fill="none" stroke="#fff3dc" strokeWidth="2.6" strokeLinecap="round" opacity=".9" />;

/* kind -> [inside colour, contents]. `plate` kinds sit on a flat plate. */
const KINDS = {
  dal: ['#dd9324', <><circle cx="50" cy="50" r="30" fill="#e8a63a" /><Swirl /><path d="M62 34q8 3 9 12" stroke="#c9281c" strokeWidth="3" fill="none" strokeLinecap="round" /><Herbs /></>],
  rajma: ['#7d2814', <><path d="M50 14a36 36 0 0 0-36 36q18-9 36 0t36 0a36 36 0 0 0-36-36Z" fill="#fbf4e2" />{scatter(16, 26, 8).filter(([, y]) => y > 52).concat(scatter(12, 22, 12).filter(([, y]) => y > 50)).map(([x, y, a], i) => <ellipse key={i} cx={x} cy={Math.max(58, y + 4)} rx="4.8" ry="3" fill={i % 2 ? '#a5402a' : '#5f1a0c'} transform={`rotate(${a} ${x} ${y})`} />)}<Herbs n={5} /></>],
  rice: ['#fbf6e8', <><Grains color="#fffdf6" color2="#e9dcbc" />{scatter(12, 30, 2).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.1" fill="#7b5a2c" />)}<Herbs n={4} /></>],
  lemonrice: ['#f0c32f', <><Grains color="#f9da5d" color2="#e3a91a" />{scatter(9, 28, 6).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.3" fill="#9a5b23" />)}<Herbs n={8} /></>],
  biryani: ['#dd8a2a', <><Grains color="#f6d58a" color2="#e5761c" n={110} /><Chunks fill="#a94a1e" edge="#7a2f10" pts={[[38, 42], [62, 48], [48, 64]]} /><Herbs n={8} /></>],
  curry: ['#d9611c', <><circle cx="50" cy="50" r="31" fill="#e6752a" /><Chunks fill="#fff6e0" edge="#ecc98e" square /><Herbs n={5} /></>],
  chicken: ['#b83a16', <><circle cx="50" cy="50" r="31" fill="#cc4c1f" /><Chunks fill="#dd7a35" edge="#8d2c10" /><Swirl /><Herbs n={6} /></>],
  raita: ['#fbfaf5', <>{scatter(16, 28, 4).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={i % 3 ? '#e2ad4e' : '#efd59b'} />)}<Herbs n={6} /></>],
  jamun: ['#e8b872', <>{[[38, 44], [61, 42], [50, 63]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="12" fill="#6b2c12" /><circle cx={x - 3} cy={y - 4} r="4" fill="#a65a30" /></g>)}</>],
  noodles: ['#c98425', <><Waves a="#efc163" b="#dfa23f" /><g strokeWidth="3" strokeLinecap="round"><path d="M34 40l10 5M60 34l6 9M44 66l11-3" stroke="#d6402a" /><path d="M54 52l9 4M34 56l7 5M50 30l8 3" stroke="#4b9a43" /></g></>],
  maggi: ['#e6a62c', <><Waves a="#fbd967" b="#efbb3a" />{scatter(10, 28, 9).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.4" fill={i % 2 ? '#4b9a43' : '#e2672c'} />)}</>],
  momos: ['plate', <>{[[38, 36], [62, 36], [30, 58], [70, 58], [50, 68]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r="10.5" fill="#efe3cd" /><circle r="9" cy="-1" fill="#fffaf0" /><path d="M0-7V3M-5-5l4 6M5-5l-4 6" stroke="#d6c4a2" strokeWidth="1.3" fill="none" strokeLinecap="round" /></g>)}<circle cx="50" cy="48" r="8" fill="#c9281c" /></>],
  idli: ['plate', <>{[[36, 40], [60, 34], [40, 64]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="12.5" fill="#e9e0cd" /><circle cx={x} cy={y - 1.4} r="11" fill="#fffdf7" /></g>)}<circle cx="66" cy="60" r="12" fill="#b9bec6" /><circle cx="66" cy="60" r="9.6" fill="#d17a1f" /><circle cx="66" cy="60" r="3" fill="#4b9a43" /></>],
  dosa: ['plate', <><path d="M17 58 74 24q9 3 7 13L27 71q-10-2-10-13Z" fill="#c67a24" /><path d="M20 58 74 27q4 2 4 7L27 66q-6-2-7-8Z" fill="#e9a94a" /><path d="M34 52l5 6M48 44l5 6M61 36l5 6" stroke="#b56a1c" strokeWidth="2" /><circle cx="60" cy="68" r="9" fill="#fbfaf2" /><circle cx="40" cy="30" r="8" fill="#cf6c1b" /></>],
  roti: ['plate', <>{[[44, 44], [57, 56]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="24" fill="#c99250" /><circle cx={x} cy={y} r="22.5" fill="#ecc48a" />{scatter(9, 17, 7 + i).map(([a, b], j) => <ellipse key={j} cx={a - 50 + x} cy={b - 50 + y} rx="3.4" ry="2.4" fill="#a7672c" opacity=".7" />)}</g>)}</>],
  puff: ['plate', <><rect x="26" y="34" width="48" height="33" rx="5" fill="#b56a1c" /><rect x="26" y="31" width="48" height="31" rx="5" fill="#e9a94a" /><path d="M31 39h38M31 46h38M31 53h38" stroke="#c98a34" strokeWidth="2.4" strokeLinecap="round" /></>],
  kachori: ['plate', <>{[[38, 42], [62, 46]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="16" fill="#b0641d" /><circle cx={x} cy={y - 1.5} r="14.5" fill="#dd9a3e" /><path d={`M${x - 8} ${y - 3}q8-8 16 0`} stroke="#f3c57c" strokeWidth="2.6" fill="none" strokeLinecap="round" /></g>)}<circle cx="48" cy="70" r="8" fill="#5b8f34" /></>],
  baati: ['plate', <>{[[33, 38], [55, 31], [37, 61]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="11.5" fill="#9b5a23" /><circle cx={x - 1} cy={y - 2} r="9.6" fill="#cf9148" /><path d={`M${x - 6} ${y - 2}h11`} stroke="#8a4d1c" strokeWidth="1.8" /></g>)}<circle cx="66" cy="57" r="14" fill="#b9bec6" /><circle cx="66" cy="57" r="11.4" fill="#e0a02e" /></>],
  thali: ['plate', <>{[[33, 34, '#dd9324'], [59, 29, '#4f8b36'], [73, 51, '#fbfaf5'], [28, 58, '#b83a16']].map(([x, y, c], i) => <g key={i}><circle cx={x} cy={y} r="11" fill="#b9bec6" /><circle cx={x} cy={y} r="8.8" fill={c} /></g>)}<circle cx="54" cy="66" r="14" fill="#ecc48a" /><ellipse cx="49" cy="63" rx="3" ry="2" fill="#a7672c" /><ellipse cx="59" cy="69" rx="3" ry="2" fill="#a7672c" /></>],
  egg: ['plate', <><path d="M24 48q-2-20 24-20t28 18-22 27-30-25Z" fill="#fffdf6" /><circle cx="50" cy="47" r="11" fill="#f5ae1e" /><circle cx="47" cy="44" r="3.4" fill="#ffd978" /><Herbs n={5} /></>],
  chai: ['#b9723a', <><circle cx="50" cy="50" r="30" fill="#c98549" /><path d="M32 44q9-9 20-7" stroke="#e8b889" strokeWidth="3" fill="none" strokeLinecap="round" />{scatter(5, 16, 11).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#e8b889" />)}</>],
};

let uid = 0;
/** A dish seen from above, in a steel bowl or on a steel plate. */
export default function DishArt({ kind, size = 64, title }) {
  const id = React.useMemo(() => `da${++uid}`, []);
  const [bg, inner] = KINDS[kind] || KINDS.dal;
  const plate = bg === 'plate';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ display: 'block', flex: 'none' }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdfdfe" /><stop offset=".45" stopColor="#c3c8d0" /><stop offset=".7" stopColor="#eceff3" /><stop offset="1" stopColor="#9aa1ad" />
        </linearGradient>
        <clipPath id={`${id}c`}><circle cx="50" cy="50" r={plate ? 43 : 38} /></clipPath>
      </defs>
      <circle cx="50" cy="50" r="48" fill={`url(#${id})`} />
      <circle cx="50" cy="50" r={plate ? 40 : 39} fill={plate ? '#dfe3e8' : '#8d949f'} />
      {plate ? <circle cx="50" cy="50" r="38.5" fill="#eef0f3" /> : <circle cx="50" cy="50" r="37.5" fill={bg} />}
      <g clipPath={`url(#${id}c)`}>{inner}</g>
    </svg>
  );
}

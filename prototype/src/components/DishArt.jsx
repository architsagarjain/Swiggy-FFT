import React from 'react';

/** The rendered food, by name: src/assets/food-<name>.webp. */
const PHOTOS = Object.fromEntries(Object.entries(import.meta.glob('../assets/food-*.webp', { eager: true, import: 'default' })).map(([path, url]) => [path.slice(path.lastIndexOf('food-') + 5, -5), url]));
/** A dish's picture: the one asked for, or the one for its kind. Nothing means it is still a drawing. */
export const photoOf = (kind, pic) => PHOTOS[pic] || PHOTOS[kind === 'dal' ? 'halwa' : kind]; // the only dal dish is the moong dal halwa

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
  puff: ['plate', <>{[[40, 40, -16], [59, 60, 7]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M-23 -9Q-25 -13-20 -13H20Q25 -13 23 -9V9Q24 14 19 14H-19Q-24 14-23 9Z" fill="#9c5514" />
    {[9.5, 6, 2.500].map((k, n) => <rect key={k} x={-23.500 + n * 0.6} y={k - 1} width={47 - n * 1.2} height="3" rx="1.500" fill={['#e0a04a', '#f6cf86', '#dd9a40'][n]} />)}
    <path d="M-21 2.500Q-24 2-22 -3L-19 -12Q-17 -17-12 -16.500H12Q17 -17 19 -12L22 -3Q24 2 21 2.500Q0 5.500-21 2.500Z" fill="#e39b3b" />
    <path d="M-18 -1Q-20 -2-18 -5L-16 -11Q-15 -14.500-11 -14H9Q3 -8-18 -1Z" fill="#f7cd80" opacity=".85" />
    <path d="M-9 -12.500L-14 -1M0 -13L-3 .5M9 -13L8 .5M16 -11.500L18 -1" stroke="#b56f20" strokeWidth="1.600" strokeLinecap="round" />
  </g>)}</>],
  kachori: ['plate', <>{[[38, 42], [62, 46]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="16" fill="#b0641d" /><circle cx={x} cy={y - 1.5} r="14.5" fill="#dd9a3e" /><path d={`M${x - 8} ${y - 3}q8-8 16 0`} stroke="#f3c57c" strokeWidth="2.6" fill="none" strokeLinecap="round" /></g>)}<circle cx="48" cy="70" r="8" fill="#5b8f34" /></>],
  baati: ['plate', <>{[[33, 38], [55, 31], [37, 61]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="11.5" fill="#9b5a23" /><circle cx={x - 1} cy={y - 2} r="9.6" fill="#cf9148" /><path d={`M${x - 6} ${y - 2}h11`} stroke="#8a4d1c" strokeWidth="1.8" /></g>)}<circle cx="66" cy="57" r="14" fill="#b9bec6" /><circle cx="66" cy="57" r="11.4" fill="#e0a02e" /></>],
  thali: ['plate', <>{[[33, 34, '#dd9324'], [59, 29, '#4f8b36'], [73, 51, '#fbfaf5'], [28, 58, '#b83a16']].map(([x, y, c], i) => <g key={i}><circle cx={x} cy={y} r="11" fill="#b9bec6" /><circle cx={x} cy={y} r="8.8" fill={c} /></g>)}<circle cx="54" cy="66" r="14" fill="#ecc48a" /><ellipse cx="49" cy="63" rx="3" ry="2" fill="#a7672c" /><ellipse cx="59" cy="69" rx="3" ry="2" fill="#a7672c" /></>],
  egg: ['plate', <><path d="M24 48q-2-20 24-20t28 18-22 27-30-25Z" fill="#fffdf6" /><circle cx="50" cy="47" r="11" fill="#f5ae1e" /><circle cx="47" cy="44" r="3.4" fill="#ffd978" /><Herbs n={5} /></>],
  cookie: ['plate', <>{[[36, 36], [62, 38], [46, 61], [70, 62]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y + 1.5} r="12.5" fill="#b9803f" /><circle cx={x} cy={y} r="12" fill="#ecc27f" /><path d={`M${x - 6} ${y - 4}l12 8M${x + 5} ${y - 6}l-9 11`} stroke="#c9924d" strokeWidth="1.6" strokeLinecap="round" /><circle cx={x} cy={y} r="2.6" fill="#8f5a26" /></g>)}</>],
  bread: ['plate', <>{[[44, 42], [58, 57]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(-14)`}><path d="M-19 14v-20q-4-13 8-13h22q12 0 8 13v20q0 3-3 3h-32q-3 0-3-3Z" fill="#8a4a1a" /><path d="M-15.500 12v-18q-3-9 6-9h19q9 0 6 9v18q0 2-2 2h-27q-2 0-2-2Z" fill="#eab968" />{scatter(9, 11, 4 + i).map(([a, b], j) => <circle key={j} cx={a - 50} cy={b - 50} r="1.7" fill="#a8641f" />)}</g>)}</>],
  bun: ['plate', <>{[[38, 42], [62, 57]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y + 5} rx="18" ry="13" fill="#fff6dc" /><ellipse cx={x} cy={y - 1} rx="18.500" ry="14" fill="#b86a22" /><ellipse cx={x} cy={y - 2.500} rx="17" ry="12" fill="#dc9440" /><path d={`M${x - 9} ${y - 8}q8-5 15-1`} stroke="#f6c98a" strokeWidth="2.600" fill="none" strokeLinecap="round" /></g>)}</>],
  khari: ['plate', <>{[[34, 36, -12], [60, 40, 8], [44, 63, -4]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-14" y="-8" width="28" height="18" rx="3" fill="#b9762c" />{[-7, -3, 1, 5].map((k) => <rect key={k} x="-14" y={k} width="28" height="2.600" rx="1.300" fill="#f3cd8a" />)}</g>)}</>],
  mathri: ['plate', <>{[[35, 38], [62, 36], [40, 63], [66, 62]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="12" fill="#c58a3e" /><circle cx={x} cy={y - 1} r="11" fill="#eec987" />{scatter(6, 8, 20 + i).map(([a, b], j) => <circle key={j} cx={a - 50 + x} cy={b - 50 + y} r="1.300" fill={j % 2 ? '#4b8a3a' : '#7a4a1c'} />)}</g>)}</>],
  murukku: ['plate', <>{[[38, 38], [63, 46], [42, 66]].map(([x, y], i) => <g key={i} fill="none" strokeLinecap="round"><path d={`M${x} ${y}m-2 0a4 4 0 1 1 6 3a8 8 0 1 1-11-6a11 11 0 1 1 1 16`} stroke="#a8641f" strokeWidth="5" /><path d={`M${x} ${y}m-2 0a4 4 0 1 1 6 3a8 8 0 1 1-11-6a11 11 0 1 1 1 16`} stroke="#e9a94a" strokeWidth="3" /></g>)}</>],
  chips: ['plate', <>{scatter(13, 25, 17).map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><ellipse rx="10" ry="8" fill="#d99a1d" /><ellipse rx="8.600" ry="6.700" cy="-.6" fill="#f8cf4f" /><circle r="1.500" fill="#b97a14" /></g>)}</>],
  chikki: ['plate', <>{[[36, 38, -8], [62, 40, 10], [47, 63, 3]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-12" y="-9" width="24" height="20" rx="3" fill="#8a4a14" /><rect x="-12" y="-10" width="24" height="18" rx="3" fill="#c77a26" />{scatter(16, 9, 30 + i).map(([a, b], j) => <ellipse key={j} cx={a - 50} cy={b - 51} rx="1.800" ry="1.100" fill="#fbe9c4" />)}</g>)}</>],
  chai: ['#b9723a', <><circle cx="50" cy="50" r="30" fill="#c98549" /><path d="M32 44q9-9 20-7" stroke="#e8b889" strokeWidth="3" fill="none" strokeLinecap="round" />{scatter(5, 16, 11).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#e8b889" />)}</>],
};

let uid = 0;
/** A dish: its picture, or a drawing from above in a steel bowl or on a steel plate. */
export default function DishArt({ kind, pic, size = 64, title, bare = false }) {
  const id = React.useMemo(() => `da${++uid}`, []);
  const [bg, inner] = KINDS[kind] || KINDS.dal;
  const plate = bg === 'plate';
  const photo = photoOf(kind, pic);
  if (photo) return <img src={photo} alt={title || ''} width={size} height={size} style={{ display: 'block', flex: 'none', objectFit: 'contain' }} />;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ display: 'block', flex: 'none' }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdfdfe" /><stop offset=".45" stopColor="#c3c8d0" /><stop offset=".7" stopColor="#eceff3" /><stop offset="1" stopColor="#9aa1ad" />
        </linearGradient>
        <clipPath id={`${id}c`}><circle cx="50" cy="50" r={plate ? 43 : 38} /></clipPath>
      </defs>
      {!bare && (
        <>
          <circle cx="50" cy="50" r="48" fill={`url(#${id})`} />
          <circle cx="50" cy="50" r={plate ? 40 : 39} fill={plate ? '#dfe3e8' : '#8d949f'} />
          {plate ? <circle cx="50" cy="50" r="38.5" fill="#eef0f3" /> : <circle cx="50" cy="50" r="37.5" fill={bg} />}
        </>
      )}
      <g clipPath={bare ? undefined : `url(#${id}c)`}>{inner}</g>
    </svg>
  );
}

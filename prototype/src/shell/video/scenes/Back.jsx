import React from 'react';
import roll from '../../../assets/food-roll.webp';
import { At, Big, Person, Say, clamp, knock, mix, out, seg, spring } from './kit.jsx';
import { Shop, Street, ease, land, cue, on } from './second-kit.jsx';

const STAR = 'M12 2.200l2.950 6.200 6.800.9-5 4.700 1.250 6.750L12 17.450 6 20.750l1.250-6.750-5-4.700 6.800-.9z';

export default function Back({ t }) {
  const liked = cue('back', 'shop');
  const never = cue('back', 'never') - 0.1;
  const again = on('back', 'add');
  const full = Math.max(cue('back', 'full'), again + 0.15);
  const come = spring(t - 1.27, 1.5, 6.5);
  const walk = ease(t, again - 0.35, again + 0.45);
  const home = again + 0.45;
  return (
    <div className="s2">
      {/* the roll she liked */}
      <At x={385} y={560} s={0.9}><i className="s2-light" style={{ left: -430, top: -430, width: 860, height: 860, opacity: 0.85 * come }} /></At>
      <At x={385 - 760 * (1 - come)} y={552 + Math.sin(t * 1.5) * 9} r={-11 + (1 - come) * -40 + Math.sin(t * 1.1) * 1.4} s={1 + knock(t - again, 2.4, 6) * 0.07}><img src={roll} alt="" style={{ height: 590, filter: 'drop-shadow(0 34px 30px rgba(110,38,0,.34))' }} /></At>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = liked + i * 0.09;
        return <At key={i} x={352 + (i - 2) * 98} y={914} s={(0.9 + 0.1 * seg(t, a, a + 0.1)) * spring(t - 1.3 - i * 0.04, 2, 8) + knock(t - a, 3, 7) * 0.3} r={knock(t - a, 2.4, 6) * 20}><svg width="98" height="98" viewBox="0 0 24 24"><path d={STAR} fill={t > a ? '#ff5200' : '#fff'} stroke={t > a ? '#ff5200' : '#ffc7a8'} strokeWidth="1.600" strokeLinejoin="round" /></svg></At>;
      })}

      {/* the shop, and its new customer */}
      <At x={1535} y={262} s={spring(t - full, 2, 7)} style={{ transformOrigin: '50% 100%' }}><div style={{ textAlign: 'center' }}><Big size={176} className="hot">₹109</Big><Say size={54}>Full price</Say></div></At>
      <At x={1535} y={644}><div style={{ transformOrigin: '50% 100%', transform: `scaleY(${spring(t - 0.15, 1.6, 7)}) scale(${1 + knock(t - home, 2.6, 6) * 0.05})` }}><Shop name="Roll Smith" w={410} lit={0.3 + 0.7 * clamp(walk * 1.2)} /></div></At>
      <div style={{ position: 'absolute', left: 960, top: 0, width: 1400, height: 1080, overflow: 'hidden' }}><Street y={880} o={land(t, 0, 0.4)} /></div>
      <At x={mix(1090, 1346, walk)} y={818 - Math.abs(Math.sin(walk * Math.PI * 3)) * 34} s={out(seg(t, again - 0.4, again - 0.2)) + knock(t - home, 2.6, 6) * 0.1} z={2}><Person name="Riya" size={128} /></At>
      {t > never && t < home && <At x={1535} y={962} s={spring(t - never, 2, 7)}><div className="s2-chip">New to Riya</div></At>}
      {t > home && <At x={1535} y={962} s={spring(t - home, 2, 7)}><div className="s2-chip hot">A new customer</div></At>}
    </div>
  );
}

import React from 'react';
import { PEOPLE } from '../../data/adda.js';
import { AppBar } from '../../components/UI.jsx';
import DishArt from '../../components/DishArt.jsx';

export function Page({ title, sub, children, nav = true, foot }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--salt)' }}>
      <div className={`body pad-status${nav ? ' has-nav' : ''}`} style={foot ? { paddingBottom: 110 } : undefined}>
        <AppBar title={title} sub={sub} />
        <div className="adda-pad adda-stack">{children}</div>
        <div className="sp6" />
      </div>
      {foot && <div className="cta-bar">{foot}</div>}
    </div>
  );
}

/** A dish: its picture when there is one, or a drawing. */
export const Dish = ({ food, size }) => <DishArt kind={food.art} pic={food.pic} size={size} />;

/** Pick one of up to three dinners. */
export function DinnerList({ foods, value, onPick, wt, price }) {
  return (
    <div className="dinners" role="radiogroup" aria-label="Dinner" data-wt={wt}>
      {foods.map((x) => (
        <button key={x.id} role="radio" aria-checked={value?.id === x.id} onClick={() => onPick(x)}>
          <Dish food={x} size={60} />
          <span className="grow"><b>{x.name}</b><span>{x.outlet}</span></span>
          <em>{price(x)}</em>
        </button>
      ))}
    </div>
  );
}

export const Avatar = ({ who, size = 36 }) => (
  <div className="ava" style={{ width: size, height: size, background: `hsl(${PEOPLE[who].hue} 55% 42%)`, fontSize: size * 0.4 }}>
    {PEOPLE[who].name[0]}
  </div>
);

export function Stars({ value, onRate, dark, wt }) {
  return (
    <div className={`stars${dark ? ' dark' : ''}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} data-wt={wt && `${wt}-${n}`} className={n <= value ? 'on' : ''} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => onRate(n)}>★</button>
      ))}
    </div>
  );
}

export const Toggle = ({ on, label, onClick, wt }) => (
  <button role="switch" aria-checked={on} aria-label={label} data-wt={wt} className={`toggle${on ? ' on campus' : ''}`} onClick={onClick} style={{ flex: 'none' }} />
);

/** Copy or natively share a link. */
export async function shareLink(url, text, dispatch) {
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ url, text });
    else await navigator.clipboard.writeText(url);
    dispatch({ type: 'TOAST', toast: { kind: 'ok', title: 'Link ready', body: 'Copied or shared.' } });
  } catch {
    dispatch({ type: 'TOAST', toast: { kind: 'info', title: 'Link not copied', body: 'Scan the QR code or copy the link shown.' } });
  }
}

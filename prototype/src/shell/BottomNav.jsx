import React from 'react';
import { useStore, cartCount } from '../store/store.jsx';
import {
  IcFork, IcBolt, IcChef, IcHeart, IcRefresh, IcGrid, IcFlame,
  IcTable, IcCoffee, IcTicket, IcClock, IcReceipt, IcCalendar,
  IcHome, IcUsers, IcWallet,
} from '../components/Icons.jsx';

/**
 * One bar per service. In student mode there is a single bar for everything a
 * student needs: Home, Plan, Gang and Money. Nothing appears in two places.
 */
export default function BottomNav() {
  const { state, dispatch } = useStore();
  const top = state.stack[state.stack.length - 1]?.screen;
  const n = cartCount(state.cart);

  if (state.tab === 'adda') {
    const items = [['adda', 'Home', IcHome], ['plan', 'Plan', IcCalendar], ['gang', 'Gang', IcUsers], ['money', 'Money', IcWallet]].map(([screen, label, Icon]) => ({
      id: screen, label, Icon, on: top === screen, action: () => dispatch({ type: 'TAB', tab: 'adda', screen }),
    }));
    return <BarRow items={items} />;
  }

  if (state.tab === 'instamart') {
    const items = [
      { id: 'im-home', label: 'Instamart', Icon: IcBolt, on: top === 'instamart', action: () => dispatch({ type: 'TAB', tab: 'instamart' }) },
      { id: 'im-cat', label: 'Categories', Icon: IcGrid, on: top === 'imCategory', action: () => dispatch({ type: 'NAV', screen: 'imCategory', params: { id: 'ic-daily' } }) },
      { id: 'im-re', label: 'Reorder', Icon: IcRefresh, on: top === 'orders', action: () => dispatch({ type: 'NAV', screen: 'orders' }) },
      ...(state.verified
        ? [{ id: 'im-flash', label: 'Deals', Icon: IcFlame, on: top === 'surplus', action: () => dispatch({ type: 'NAV', screen: 'surplus', params: { tab: 'flash' } }) }]
        : [{ id: 'im-cart', label: 'Cart', Icon: IcReceipt, on: top === 'cart', action: () => dispatch({ type: 'NAV', screen: 'cart' }) }]),
    ];
    return <BarRow items={items} cartBadge={n} />;
  }

  if (state.tab === 'dineout') {
    const isDark = true;
    const items = [
      { id: 'do-home', label: 'Dineout', Icon: IcTable, on: top === 'dineout', action: () => dispatch({ type: 'TAB', tab: 'dineout' }) },
      { id: 'do-cafes', label: 'Cafés', Icon: IcCoffee, on: top === 'venue', action: () => dispatch({ type: 'NAV', screen: 'venue', params: { id: 'v-cafedelta' } }) },
      ...(state.verified
        ? [{ id: 'do-spaces', label: 'Study spots', Icon: IcClock, on: top === 'spaces' || top === 'spaceDetail', action: () => dispatch({ type: 'NAV', screen: 'spaces' }) }]
        : []),
      { id: 'do-bk', label: 'My Corner', Icon: IcHeart, on: top === 'orders', action: () => dispatch({ type: 'NAV', screen: 'orders' }) },
    ];
    return <BarRow items={items} dark={isDark} />;
  }

  if (state.tab === 'scenes') {
    const items = [
      { id: 'sc-home', label: 'Scenes', Icon: IcTicket, on: top === 'scenes', action: () => dispatch({ type: 'TAB', tab: 'scenes' }) },
      { id: 'sc-book', label: 'My Passes', Icon: IcReceipt, on: top === 'orders', action: () => dispatch({ type: 'NAV', screen: 'orders' }) },
    ];
    return <BarRow items={items} dark />;
  }

  // Default: Food bottom bar (matches frame_001: Food · Bolt · Gourmet · EatRight · Reorder)
  const sub = top === 'orders' ? 'reorder' : state.foodNav || 'food';
  const foodItems = [
    { id: 'food', label: 'Food', Icon: IcFork, on: top === 'food' && sub === 'food', action: () => dispatch({ type: 'TAB', tab: 'food', sub: 'food' }) },
    { id: 'bolt', label: 'Bolt', Icon: IcBolt, on: top === 'food' && sub === 'bolt', action: () => dispatch({ type: 'TAB', tab: 'food', sub: 'bolt' }) },
    { id: 'gourmet', label: 'Gourmet', Icon: IcChef, on: top === 'food' && sub === 'gourmet', action: () => dispatch({ type: 'TAB', tab: 'food', sub: 'gourmet' }) },
    { id: 'eatright', label: 'EatRight', Icon: IcHeart, on: top === 'food' && sub === 'eatright', action: () => dispatch({ type: 'TAB', tab: 'food', sub: 'eatright' }) },
    { id: 'reorder', label: 'Reorder', Icon: IcRefresh, on: top === 'orders' || sub === 'reorder', action: () => dispatch({ type: 'NAV', screen: 'orders' }) },
  ];
  return <BarRow items={foodItems} cartBadge={n} />;
}

function BarRow({ items, dark = false, cartBadge = 0 }) {
  return (
    <div
      className="bottomnav"
      style={
        dark
          ? {
              background: 'rgba(13, 16, 22, 0.96)',
              borderTopColor: 'rgba(255,255,255,0.1)',
            }
          : undefined
      }
    >
      {items.map((t) => {
        const { Icon, on } = t;
        const color = on
          ? 'var(--brand)'
          : dark
            ? 'rgba(255,255,255,0.62)'
            : 'var(--ink-4)';
        return (
          <button
            key={t.id}
            data-wt={`bnav-${t.id}`}
            className={on ? 'on' : ''}
            onClick={t.action}
            style={{ color }}
          >
            <Icon size={19} sw={on ? 2.1 : 1.7} stroke={color} />
            <span style={{ fontWeight: on ? 700 : 600 }}>{t.label}</span>
            {t.id === 'food' && cartBadge > 0 && <span className="nav-dot" />}
          </button>
        );
      })}
    </div>
  );
}

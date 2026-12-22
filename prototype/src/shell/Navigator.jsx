import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store.jsx';

import Search from '../screens/Search.jsx';
import { FoodHome, Restaurant } from '../screens/Food.jsx';
import { ImHome, ImCategory } from '../screens/Instamart.jsx';
import { DineoutHome, Venue } from '../screens/Dineout.jsx';
import Scenes from '../screens/Scenes.jsx';
import Cart from '../screens/Cart.jsx';
import { BatchDetail } from '../screens/Batch.jsx';
import Plan from '../screens/Plan.jsx';
import Surplus from '../screens/Surplus.jsx';
import { SpacesList, SpaceDetail, SpaceCheckout } from '../screens/Spaces.jsx';
import { Payment, UpiPin, Processing, Success } from '../screens/Checkout.jsx';
import Tracking from '../screens/Tracking.jsx';
import { Orders, OrderDetail } from '../screens/Orders.jsx';
import Account from '../screens/Account.jsx';
import MahinaHome, { AddaPrefs } from '../screens/adda/Home.jsx';
import { Buy, PotliPass, PotliScan, PotliReveal } from '../screens/adda/Potli.jsx';
import Save from '../screens/adda/Save.jsx';
import Settle from '../screens/adda/Settle.jsx';
import Send, { Parent } from '../screens/adda/Send.jsx';
import Nearby, { Outlet } from '../screens/adda/Nearby.jsx';
import Gang, { GangJoin } from '../screens/adda/Gang.jsx';
import Picks from '../screens/adda/Picks.jsx';
import Backstage from '../screens/adda/Backstage.jsx';

const REGISTRY = {
  search: Search,
  food: FoodHome,
  restaurant: Restaurant,
  cart: Cart,

  instamart: ImHome,
  imCategory: ImCategory,

  dineout: DineoutHome,
  venue: Venue,
  scenes: Scenes,

  batchDetail: BatchDetail,
  plan: Plan,
  surplus: Surplus,
  spaces: SpacesList,
  spaceDetail: SpaceDetail,
  spaceCheckout: SpaceCheckout,

  payment: Payment,
  upiPin: UpiPin,
  processing: Processing,
  success: Success,
  tracking: Tracking,

  orders: Orders,
  orderDetail: OrderDetail,
  account: Account,

  adda: MahinaHome,
  addaPrefs: AddaPrefs,
  buy: Buy,
  save: Save,
  settle: Settle,
  send: Send,
  parent: Parent,
  potliPass: PotliPass,
  potliScan: PotliScan,
  potliReveal: PotliReveal,
  nearby: Nearby,
  outlet: Outlet,
  gang: Gang,
  gangJoin: GangJoin,
  picks: Picks,
  backstage: Backstage,
};

/** Screens that slide up like a modal rather than pushing from the right. */
const MODAL = new Set(['payment', 'upiPin', 'cart', 'spaceCheckout']);
/** Screens that cross-fade (tab switches and full-bleed moments). */
const FADE = new Set(['processing', 'success', 'food', 'instamart', 'dineout', 'scenes', 'orders', 'account', 'adda', 'plan', 'nearby', 'potliReveal', 'parent']);

export default function Navigator() {
  const { state } = useStore();
  const top = state.stack[state.stack.length - 1];
  const Screen = REGISTRY[top.screen] || FoodHome;
  const depth = state.stack.length;
  const key = `${top.screen}-${depth}`;

  const variant = MODAL.has(top.screen)
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : FADE.has(top.screen)
      ? { initial: { opacity: 0, scale: 0.995 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0 } }
      : { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '28%', opacity: 0.6 } };

  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.div
        key={key}
        data-screen={top.screen}
        {...variant}
        transition={{ type: 'spring', stiffness: 460, damping: 42, mass: 0.8 }}
        style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)', overflow: 'hidden' }}
      >
        <Screen {...top.params} />
      </motion.div>
    </AnimatePresence>
  );
}

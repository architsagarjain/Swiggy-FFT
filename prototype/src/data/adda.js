// Sample data for Student Mode. Outlets, dishes, ratings and allergens are made up.
// The team's numbers come from config.json, and are estimates unless marked there.
import config from './config.json' with { type: 'json' };
import { RESTAURANTS } from './mcp/seed/food.js';

/** A made-up address on the college's domain. */
export const DEMO_EMAIL = 'riya.demo@mastersunion.org';

export const ALLERGENS = ['Gluten', 'Dairy', 'Nuts', 'Egg', 'Soy'];

export const DIETS = [
  { id: 'veg', label: 'Veg' },
  { id: 'nonveg', label: 'Non-veg' },
  { id: 'jain', label: 'Jain' },
];

export const HOME_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'West Bengal', 'Other',
];
export const LOCAL_STATE = 'Haryana';

export const { potli: POTLI, night: NIGHT, nightlyResult: NIGHTLY, gullak: GULLAK, split: SPLIT, budget: BUDGET, tag: TAG, pilot: PILOT } = config;
export const rs = (n) => `₹${Number.isInteger(n) ? n.toLocaleString('en-IN') : n.toFixed(2)}`;

const d = (name, price, art, pic) => ({ name, price, art, pic });
/** The shop's name, rating and distance come from its own page, so the two always agree. */
const shop = (outletId) => { const r = RESTAURANTS.find((x) => x.id === outletId); return { outletId, outlet: r.name, rating: r.rating, km: r.distanceKm }; };

/** Tonight's Potlis: meals that travel, all on that shop's menu. `left` is live: shops add to it, orders take from it. */
export const BAGS = [
  {
    id: 'pt-roll', ...shop('r-rollsmith'), diet: 'veg', left: 6, kind: 'street food',
    clue: 'Smoky, wrapped up tight, and sweet at the end.', allergens: ['Gluten', 'Dairy'],
    dishes: [d('Paneer Tikka Roll', 109, 'roti', 'roll'), d('Masala Fries', 69, 'chips', 'fries'), d('Gulab Jamun (2 pcs)', 49, 'jamun', 'jamun')],
  },
  {
    id: 'pt-jain', ...shop('r-thalighar'), diet: 'jain', left: 5, kind: 'home-style',
    clue: 'Like home, with something warm and sweet after.', allergens: ['Gluten', 'Dairy'],
    dishes: [d('Jain Meal Box', 149, 'thali', 'thali'), d('Moong Dal Halwa', 59, 'dal')],
  },
  {
    id: 'pt-biryani', ...shop('r-tandoor'), diet: 'nonveg', left: 5, kind: 'biryani',
    clue: 'Slow-cooked, and you’ll smell it first.', allergens: ['Dairy'],
    dishes: [d('Chicken Biryani (Mini)', 159, 'biryani', 'biryani'), d('Boondi Raita', 55, 'raita')],
  },
  {
    id: 'pt-south', ...shop('r-southbowl'), diet: 'veg', left: 4, kind: 'South Indian',
    clue: 'Soft, tangy, and a little crunchy.', allergens: [],
    dishes: [d('Idli Vada Combo (2+1)', 79, 'idli', 'idli'), d('Lemon Rice', 79, 'lemonrice'), d('Banana Chips', 49, 'chips')],
  },
  {
    id: 'pt-wok', ...shop('r-wokbox'), diet: 'veg', left: 4, kind: 'street food',
    clue: 'Saucy, slurpy, and steamed.', allergens: ['Gluten', 'Soy'],
    dishes: [d('Hakka Noodles', 139, 'noodles', 'noodles'), d('Veg Momos (8 pcs)', 99, 'momos')],
  },
];
export const bagWorth = (b) => b.dishes.reduce((a, x) => a + x.price, 0);

/** What Riya has ordered and rated before. The pick skips these shops and learns from the stars. */
export const RATED = [
  { outletId: 'r-wokbox', dish: 'Veg Momos', kind: 'street food', stars: 5 },
  { outletId: 'r-southbowl', dish: 'Masala Dosa', kind: 'South Indian', stars: 4 },
  { outletId: 'r-chaipoint', dish: 'Masala Maggi', kind: 'street food', stars: 4 },
];

const PIC = { 'd-th2': 'thali', 'd-s2': 'idli', 'd-t4': 'biryani', 'd-r1': 'roll' };
const f = (id, name, price, rid, outlet, art, diet, allergens = []) => ({
  id, name, price, rid, outlet, art, diet, allergens, veg: diet !== 'nonveg', pic: PIC[id],
});

/** Dishes already on the app's menus, with the tags Student Mode filters on. */
export const FOODS = [
  f('d-th2', 'Mini Thali', 99, 'r-thalighar', 'Thali Ghar', 'thali', 'veg', ['Gluten', 'Dairy']),
  f('d-s1', 'Masala Dosa', 89, 'r-southbowl', 'South Bowl Tiffins', 'dosa', 'veg'),
  f('d-w5', 'Veg Momos (8 pcs)', 99, 'r-wokbox', 'Wok & Box', 'momos', 'veg', ['Gluten', 'Soy']),
  f('d-s3', 'Ghee Pongal', 95, 'r-southbowl', 'South Bowl Tiffins', 'lemonrice', 'jain', ['Dairy', 'Nuts']),
  f('d-s2', 'Idli Vada Combo (2+1)', 79, 'r-southbowl', 'South Bowl Tiffins', 'idli', 'veg'),
  f('d-c1', 'Masala Maggi', 69, 'r-chaipoint', 'Midnight Chai Co.', 'maggi', 'veg', ['Gluten']),
  f('d-s6', 'Curd Rice', 69, 'r-southbowl', 'South Bowl Tiffins', 'raita', 'jain', ['Dairy']),
  f('d-s4', 'Rava Upma', 69, 'r-southbowl', 'South Bowl Tiffins', 'lemonrice', 'veg', ['Gluten', 'Nuts']),
  f('d-c4', 'Bun Omelette', 59, 'r-chaipoint', 'Midnight Chai Co.', 'egg', 'nonveg', ['Egg', 'Gluten', 'Dairy']),
  f('d-s7', 'Filter Coffee', 39, 'r-southbowl', 'South Bowl Tiffins', 'chai', 'jain', ['Dairy']),
  f('d-b2', 'Veg Puff', 35, 'r-bakehouse', 'Cyber Bake House', 'puff', 'veg', ['Gluten', 'Dairy']),
  f('d-c5', 'Kulhad Chai', 29, 'r-chaipoint', 'Midnight Chai Co.', 'chai', 'jain', ['Dairy']),
  f('d-r1', 'Paneer Tikka Roll', 109, 'r-rollsmith', 'Roll Smith', 'roti', 'veg', ['Gluten', 'Dairy']),
  f('d-th3', 'Rajma Chawal', 119, 'r-thalighar', 'Thali Ghar', 'rajma', 'veg', ['Dairy']),
  f('d-t1', 'Paneer Butter Masala + 2 Butter Roti', 169, 'r-tandoor', 'Tandoor Junction', 'curry', 'veg', ['Gluten', 'Dairy', 'Nuts']),
  f('d-t4', 'Hyderabadi Chicken Biryani', 249, 'r-tandoor', 'Tandoor Junction', 'biryani', 'nonveg', ['Dairy']),
];
/** Whole dinners, the most home-like first. */
export const DINNERS = ['d-th3', 'd-t1', 'd-s1', 'd-t4', 'd-w5', 'd-th2', 'd-s3', 'd-s2', 'd-c1', 'd-s6', 'd-s4', 'd-c4'].map((id) => FOODS.find((x) => x.id === id));
export const foodById = (id) => FOODS.find((x) => x.id === id);

// ---------------- People ----------------
/** All fictional. */
export const PEOPLE = {
  you: { name: 'Riya', hue: 24 },
  aman: { name: 'Aman', hue: 210 },
  zoya: { name: 'Zoya', hue: 275 },
  kabir: { name: 'Kabir', hue: 340 },
};
/** What Aman owes, from the group order Riya paid for. */
export const DEBT = { from: 'aman', to: 'you', amt: SPLIT.amanOwes };

// ---------------- Local Picks ----------------
const p = (id, name, place, art, diet, allergens, local, all, locals, by, tip, foodId) => ({
  id, name, place, art, diet, allergens, local, all, locals, by, tip, foodId,
});
export const PICKS = [
  p('lp1', 'Raj Kachori', 'Sadar Chaat Corner', 'kachori', 'veg', ['Gluten'], 4.8, 4.1, 64, 'Meera, from Gurugram', 'Go before 7 PM. They sell out.', null),
  p('lp2', 'Kulhad Chai', 'Midnight Chai Co.', 'chai', 'jain', ['Dairy'], 4.7, 4.6, 112, 'Dev, from Delhi', 'Ask for extra adrak.', 'd-c5'),
  p('lp3', 'Litti Chokha', 'Udyog Vihar Litti Stall', 'baati', 'veg', ['Gluten', 'Dairy'], 4.7, 4.0, 48, 'Kavya, from Faridabad', 'One plate feeds two.', null),
  p('lp4', 'Rajma Chawal', 'Thali Ghar', 'rajma', 'veg', ['Dairy'], 4.6, 4.5, 91, 'Ishaan, 2nd year', 'Best on a Sunday.', 'd-th3'),
  p('lp5', 'Masala Maggi', 'Midnight Chai Co.', 'maggi', 'veg', ['Gluten'], 4.5, 4.5, 133, 'Tara, 2nd year', 'Only after 1 AM.', 'd-c1'),
  p('lp6', 'Hyderabadi Chicken Biryani', 'Tandoor Junction', 'biryani', 'nonveg', ['Dairy'], 4.2, 4.6, 57, 'Rehan, from Noida', 'Good, but it is not Hyderabad.', 'd-t4'),
];
export const STARTER = ['lp2', 'lp5', 'lp4', 'lp1', 'lp3'];
export const HOME_TASTE = {
  'Andhra Pradesh': 'd-s1', Karnataka: 'd-s1', Kerala: 'd-s1', 'Tamil Nadu': 'd-s2', Telangana: 'd-t4',
  Punjab: 'd-t1', Haryana: 'd-t1', Delhi: 'd-t1', 'Uttar Pradesh': 'd-th3', Bihar: 'd-th3', 'West Bengal': 'd-r1',
};

// ---------------- Behind the scenes ----------------
/** Roll Smith: profit per plate against plates sold last week. */
export const HIDDEN_EARNERS = [
  { id: 'h1', name: 'Mushroom Tikka Roll', earns: 46, sold: 11 },
  { id: 'h2', name: 'Soya Chaap Roll', earns: 39, sold: 9 },
  { id: 'h3', name: 'Dahi Kebab', earns: 34, sold: 13 },
];
export const TOP_SELLER = { name: 'Aloo Roll', earns: 8, sold: 240 };

/** 19 ordered before Riya, so theirs makes 20: the night pays for itself. */
export const ROUTE = [
  { name: 'Roll Smith', bags: 8 },
  { name: 'Thali Ghar', bags: 6 },
  { name: 'Tandoor Junction', bags: 5 },
];
export const OTHER_BAG_CODES = ['P-2093', 'P-3310', 'P-4418', 'P-5526'];

// Sample data for Student Mode. Outlets, dishes, ratings and allergens are made up.
// The team's numbers come from config.json, and are estimates unless marked there.
import config from './config.json' with { type: 'json' };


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

export const { potli: POTLI, night: NIGHT, nightlyResult: NIGHTLY, save: SAVE, split: SPLIT, budget: BUDGET, tags: TAGS } = config;
export const rs = (n) => `₹${Number.isInteger(n) ? n.toLocaleString('en-IN') : n.toFixed(2)}`;

const d = (name, price, art, pic) => ({ name, price, art, pic });

/** Tonight's Potlis: dry bakery items, made today. `left` is live: outlets add to it, claims take from it. */
export const BAGS = [
  {
    id: 'pt-bake', outletId: 'r-bakehouse', outlet: 'Cyber Bake House', rating: 4.6, diet: 'veg', left: 4,
    // The food in the Potli photo, so what opens matches the name and the allergens.
    photo: true, km: 1.2, clue: 'Flaky, golden, and a little festive.', allergens: ['Gluten', 'Dairy', 'Nuts'],
    dishes: [d('Veg Puff', 45, 'puff'), d('Almond Cake', 70, 'bread'), d('Motichoor Laddoo', 45, 'cookie'), d('Milk Barfi', 50, 'cookie')],
  },
  {
    id: 'pt-chai', outletId: 'r-chaipoint', outlet: 'Midnight Chai Co.', rating: 4.4, diet: 'veg', left: 4,
    km: 0.8, clue: 'Soft, buttery, and made for sharing.', allergens: ['Gluten', 'Dairy'],
    dishes: [d('2 Bun Maska', 80, 'bun', 'bun'), d('Khari', 50, 'khari', 'khari'), d('Jeera Biscuits', 70, 'cookie', 'jeera')],
  },
  {
    id: 'pt-egg', outletId: 'r-bakehouse', outlet: 'Cyber Bake House', rating: 4.6, diet: 'nonveg', left: 4,
    km: 1.2, clue: 'Spicy inside, crisp outside, sweet at the end.', allergens: ['Gluten', 'Dairy', 'Egg'],
    dishes: [d('2 Chicken Puffs', 110, 'puff'), d('Garlic Bun', 45, 'bun'), d('Tea Cake', 60, 'bread')],
  },
  {
    id: 'pt-jain', outletId: 'r-thalighar', outlet: 'Thali Ghar', rating: 4.4, diet: 'jain', left: 3,
    km: 1.6, clue: 'Crumbly, nutty, and gone in ten minutes.', allergens: ['Gluten', 'Dairy', 'Nuts'],
    dishes: [d('Khari', 60, 'khari', 'khari'), d('Badam Biscuits', 90, 'cookie'), d('Methi Mathri', 60, 'mathri')],
  },
  {
    id: 'pt-south', outletId: 'r-southbowl', outlet: 'South Bowl Tiffins', rating: 4.5, diet: 'veg', left: 3,
    km: 1.9, clue: 'Very crunchy, and from the south.', allergens: [],
    dishes: [d('Murukku', 70, 'murukku'), d('Banana Chips', 70, 'chips'), d('Til Chikki', 60, 'chikki')],
  },
];
export const bagWorth = (b) => b.dishes.reduce((a, x) => a + x.price, 0);

const f = (id, name, price, rid, outlet, art, diet, allergens = []) => ({
  id, name, price, rid, outlet, art, diet, allergens, veg: diet !== 'nonveg',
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
  f('d-th3', 'Rajma Chawal', 119, 'r-thalighar', 'Thali Ghar', 'rajma', 'veg', ['Dairy']),
  f('d-t1', 'Paneer Butter Masala + 2 Butter Roti', 169, 'r-tandoor', 'Tandoor Junction', 'curry', 'veg', ['Gluten', 'Dairy', 'Nuts']),
  f('d-t4', 'Hyderabadi Chicken Biryani', 249, 'r-tandoor', 'Tandoor Junction', 'biryani', 'nonveg', ['Dairy']),
];
export const foodById = (id) => FOODS.find((x) => x.id === id);

// ---------------- People ----------------
/** All fictional. */
export const PEOPLE = {
  you: { name: 'Riya', hue: 24 },
  aman: { name: 'Aman', hue: 210 },
  zoya: { name: 'Zoya', hue: 275 },
  kabir: { name: 'Kabir', hue: 340 },
};
/** What Riya owes, from the group order Aman paid for. */
export const DEBT = { from: 'you', to: 'aman', amt: SPLIT.riyaOwes };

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
  Punjab: 'd-t1', Haryana: 'd-t1', Delhi: 'd-t1', 'Uttar Pradesh': 'd-th3', Bihar: 'd-th3',
};

// ---------------- Behind the scenes ----------------
/** Cyber Bake House: profit per piece against pieces sold last week. */
export const HIDDEN_EARNERS = [
  { id: 'h1', name: 'Banana Bread', earns: 46, sold: 11 },
  { id: 'h2', name: 'Nankhatai Box', earns: 39, sold: 9 },
  { id: 'h3', name: 'Garlic Bun', earns: 27, sold: 13 },
];
export const TOP_SELLER = { name: 'Veg Puff', earns: 8, sold: 240 };

export const ROUTE = [
  { name: 'Cyber Bake House', bags: 9 },
  { name: 'Midnight Chai Co.', bags: 7 },
  { name: 'South Bowl Tiffins', bags: 6 },
];
export const OTHER_BAG_CODES = ['P-2093', 'P-3310', 'P-4418', 'P-5526'];

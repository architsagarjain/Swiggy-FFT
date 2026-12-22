// Sample data for Mahina (student mode). Outlets, dishes, ratings, allergens and
// money figures are all made up for the prototype.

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

export const POTLI_PRICE = 99;

const d = (name, price, art) => ({ name, price, art });

/** Tonight's Potlis: dry bakery items, made today. `left` is live: outlets add to it, claims take from it. */
export const BAGS = [
  {
    id: 'pt-bake', outletId: 'r-bakehouse', outlet: 'Cyber Bake House', rating: 4.6, diet: 'veg', left: 4,
    clue: 'Flaky, golden, and better with chai.', allergens: ['Gluten', 'Dairy'],
    dishes: [d('2 Veg Puffs', 70, 'puff'), d('Banana Bread', 80, 'bread'), d('Nankhatai', 60, 'cookie')],
  },
  {
    id: 'pt-chai', outletId: 'r-chaipoint', outlet: 'Midnight Chai Co.', rating: 4.4, diet: 'veg', left: 4,
    clue: 'Soft, buttery, and made for sharing.', allergens: ['Gluten', 'Dairy'],
    dishes: [d('2 Bun Maska', 80, 'bun'), d('Khari', 50, 'khari'), d('Jeera Biscuits', 70, 'cookie')],
  },
  {
    id: 'pt-egg', outletId: 'r-bakehouse', outlet: 'Cyber Bake House', rating: 4.6, diet: 'nonveg', left: 4,
    clue: 'Spicy inside, crisp outside, sweet at the end.', allergens: ['Gluten', 'Dairy', 'Egg'],
    dishes: [d('2 Chicken Puffs', 110, 'puff'), d('Garlic Bun', 45, 'bun'), d('Tea Cake', 60, 'bread')],
  },
  {
    id: 'pt-jain', outletId: 'r-thalighar', outlet: 'Thali Ghar', rating: 4.4, diet: 'jain', left: 3,
    clue: 'Crumbly, nutty, and gone in ten minutes.', allergens: ['Gluten', 'Dairy', 'Nuts'],
    dishes: [d('Khari', 60, 'khari'), d('Badam Biscuits', 90, 'cookie'), d('Methi Mathri', 60, 'mathri')],
  },
  {
    id: 'pt-south', outletId: 'r-southbowl', outlet: 'South Bowl Tiffins', rating: 4.5, diet: 'veg', left: 3,
    clue: 'Very crunchy, and from the south.', allergens: [],
    dishes: [d('Murukku', 70, 'murukku'), d('Banana Chips', 70, 'chips'), d('Til Chikki', 60, 'chikki')],
  },
];
export const bagWorth = (b) => b.dishes.reduce((a, x) => a + x.price, 0);

const f = (id, name, price, rid, outlet, art, diet, allergens = []) => ({
  id, name, price, rid, outlet, art, diet, allergens, veg: diet !== 'nonveg',
});

/** Dishes already on the app's menus, with the tags Mahina filters on. */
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

// ---------------- Gang ----------------
export const GANG_CODE = '4K7P';
export const PEOPLE = {
  you: { name: 'You', hue: 24 },
  aman: { name: 'Aman', hue: 210, prefs: { diet: 'nonveg', allergies: [] } },
  zoya: { name: 'Zoya', hue: 275, prefs: { diet: 'veg', allergies: ['Nuts'] } },
  kabir: { name: 'Kabir', hue: 340, prefs: { diet: 'veg', allergies: [] } },
};
export const GANG_OUTLET = { id: 'r-wokbox', name: 'Wok & Box' };
export const GANG_MENU = [
  { id: 'd-w5', name: 'Veg Momos (8 pcs)', price: 99, art: 'momos', diet: 'veg' },
  { id: 'd-w1', name: 'Hakka Noodles', price: 139, art: 'noodles', diet: 'veg' },
  { id: 'd-w4', name: 'Chilli Paneer (Dry)', price: 169, art: 'curry', diet: 'veg' },
  { id: 'd-w6', name: 'Chicken Momos (8 pcs)', price: 129, art: 'momos', diet: 'nonveg' },
  { id: 'd-w3', name: 'Chicken Schezwan Noodles', price: 179, art: 'noodles', diet: 'nonveg' },
];
/** What the simulated friends do, in seconds after the Gang starts. */
export const GANG_SCRIPT = [
  { at: 2, join: 'kabir' },
  { at: 4, join: 'aman' },
  { at: 5, add: ['kabir', 'd-w5'] },
  { at: 6, join: 'zoya' },
  { at: 7, add: ['aman', 'd-w3'] },
  { at: 9, add: ['zoya', 'd-w1'] },
];
/** Left over from earlier orders. Aman's share tonight is ₹184, so it cancels out. */
export const GANG_DUES = [
  { from: 'you', to: 'aman', amt: 100, why: 'Aman paid for momos last week' },
  { from: 'kabir', to: 'aman', amt: 184 },
  { from: 'zoya', to: 'you', amt: 60 },
];

// ---------------- Save ----------------
/** The Gullak is a Potli booked in advance, ₹25 at a time, and refundable until it is full. */
export const GULLAK_STEP = 25;
export const GULLAK_FULL = 100;
export const GULLAK_START_DAY = 5;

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
export const PAST_NIGHTS = [
  { day: 'Mon', bags: 17 }, { day: 'Tue', bags: 19 }, { day: 'Wed', bags: 18 },
  { day: 'Thu', bags: 23 }, { day: 'Fri', bags: 27 }, { day: 'Sat', bags: 25 },
];
export const REPEAT = { buyers: 64, again: 27 };

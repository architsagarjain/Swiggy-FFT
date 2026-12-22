// Sample data for Adda (student mode). Outlets, dishes, ratings, allergens and
// money figures are all made up for the prototype.

/** A made-up address on the college's domain. */
export const DEMO_EMAIL = 'aarav.demo@mastersunion.org';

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

export const DABBA_PRICE = 99;

const d = (name, price, art) => ({ name, price, art });

/** Tonight's surplus. `left` is live: outlets add to it, claims take from it. */
export const BAGS = [
  {
    id: 'db-thali', outletId: 'r-thalighar', outlet: 'Thali Ghar', rating: 4.4, diet: 'veg', left: 4,
    allergens: ['Gluten', 'Dairy'],
    dishes: [d('Rajma Chawal', 119, 'rajma'), d('2 Phulka', 50, 'roti'), d('Gulab Jamun', 59, 'jamun')],
  },
  {
    id: 'db-tandoor', outletId: 'r-tandoor', outlet: 'Tandoor Junction', rating: 4.3, diet: 'nonveg', left: 3,
    allergens: ['Gluten', 'Dairy', 'Nuts'],
    dishes: [d('Chicken Tikka Masala', 179, 'chicken'), d('Jeera Rice', 69, 'rice'), d('Butter Naan', 45, 'roti')],
  },
  {
    id: 'db-jain', outletId: 'r-thalighar', outlet: 'Thali Ghar', rating: 4.4, diet: 'jain', left: 2,
    allergens: ['Gluten', 'Dairy'],
    dishes: [d('Jain Paneer Tamatar', 129, 'curry'), d('2 Phulka', 50, 'roti'), d('Boondi Raita', 45, 'raita')],
  },
  {
    id: 'db-south', outletId: 'r-southbowl', outlet: 'South Bowl Tiffins', rating: 4.5, diet: 'veg', left: 3,
    allergens: [],
    dishes: [d('Idli Vada', 79, 'idli'), d('Lemon Rice', 75, 'lemonrice'), d('Tomato Rasam', 49, 'dal')],
  },
  {
    id: 'db-wok', outletId: 'r-wokbox', outlet: 'Wok & Box', rating: 4.1, diet: 'nonveg', left: 2,
    allergens: ['Gluten', 'Soy', 'Egg'],
    dishes: [d('Chicken Schezwan Noodles', 179, 'noodles'), d('Chicken Momos', 129, 'momos')],
  },
];
export const bagWorth = (b) => b.dishes.reduce((a, x) => a + x.price, 0);

const f = (id, name, price, rid, outlet, art, diet, allergens = []) => ({
  id, name, price, rid, outlet, art, diet, allergens, veg: diet !== 'nonveg',
});

/** Dishes already on the app's menus, with the tags Adda filters on. */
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
  riya: { name: 'Riya', hue: 340 },
  aman: { name: 'Aman', hue: 210 },
  zoya: { name: 'Zoya', hue: 275 },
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
  { at: 2, join: 'riya' },
  { at: 4, join: 'aman' },
  { at: 5, add: ['riya', 'd-w5'] },
  { at: 6, join: 'zoya' },
  { at: 7, add: ['aman', 'd-w3'] },
  { at: 9, add: ['zoya', 'd-w1'] },
];
/** Left over from earlier orders. Aman's share tonight is ₹184, so it cancels out. */
export const GANG_DUES = [
  { from: 'riya', to: 'aman', amt: 184 },
  { from: 'zoya', to: 'you', amt: 60 },
];

// ---------------- Money ----------------
export const GULLAK_PER_ORDER = 5;
export const GULLAK_DAY = 22;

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
/** Tandoor Junction: profit per plate against plates sold last week. */
export const HIDDEN_EARNERS = [
  { id: 'h1', name: 'Veg Dum Biryani', earns: 104, sold: 11 },
  { id: 'h2', name: 'Dal Makhani Bowl', earns: 81, sold: 9 },
  { id: 'h3', name: 'Chicken Seekh (4 pcs)', earns: 76, sold: 13 },
];
export const TOP_SELLER = { name: 'Butter Naan', earns: 18, sold: 240 };

export const ROUTE = [
  { name: 'Tandoor Junction', bags: 5 },
  { name: 'Thali Ghar', bags: 6 },
  { name: 'South Bowl Tiffins', bags: 4 },
];
export const OTHER_BAG_CODES = ['D-2093', 'D-3310', 'D-4418', 'D-5526', 'D-6071'];
export const PAST_NIGHTS = [
  { day: 'Mon', bags: 11 }, { day: 'Tue', bags: 13 }, { day: 'Wed', bags: 12 },
  { day: 'Thu', bags: 16 }, { day: 'Fri', bags: 19 }, { day: 'Sat', bags: 17 },
];
export const REPEAT = { buyers: 64, again: 27 };

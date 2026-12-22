// ============================================================
// Below-Retail Campus Supply — the three zero-loss channels.
// Master doc §3.
// ============================================================

/** 1. Hostel Bulk Unlocks: pool everyday Instamart essentials together in a Bhavan. */
export const BULK_UNLOCKS = [
  {
    id: 'bu-surf',
    productId: 'im-surf',
    source: 'Instamart',
    title: 'Surf Excel Matic Liquid',
    pack: '1 L pouch',
    image: '/images/surf-excel.jpg',
    mrp: 245,
    unlockPrice: 179,
    needed: 10,
    joined: 8,
    estFill: '30-40 min',
    hostelId: 'bh-a',
    hostelName: 'Bhavan A',
    endsAt: 21 * 60 + 30,
    hue: 210,
    note: 'Pool orders with your Bhavan so everyone pays the bulk price.',
  },
  {
    id: 'bu-bar',
    productId: 'im-bar',
    source: 'Instamart',
    title: 'Protein Bar, Choco Almond',
    pack: '60 g single bar',
    image: '/images/protein-bar.jpg',
    mrp: 60,
    unlockPrice: 39,
    needed: 10,
    joined: 6,
    estFill: '20-30 min',
    hostelId: 'bh-a',
    hostelName: 'Bhavan A',
    endsAt: 21 * 60 + 45,
    hue: 28,
    note: 'Order together from Instamart to unlock hostel wholesale pricing.',
  },
  {
    id: 'bu-energy',
    productId: 'im-energy',
    source: 'Instamart',
    title: 'Energy Drink Cans',
    pack: '250 ml, pack of 2',
    image: '/images/energy-drink.jpg',
    mrp: 250,
    unlockPrice: 169,
    needed: 12,
    joined: 11,
    estFill: '10-15 min',
    hostelId: 'bh-a',
    hostelName: 'Bhavan A',
    endsAt: 22 * 60,
    hue: 205,
    note: 'One more student unlocks the bulk price for everyone in Bhavan A.',
  },
];

/**
 * 2. Dark-Store Flash Surplus — real short-expiry stock from the WMS.
 * 100% itemised with an explicit best-before, per the master doc.
 */
export const FLASH_SURPLUS = [
  { id: 'fs-milk', productId: 'im-milk', title: 'Toned Milk Pouch', pack: '500 ml', image: '/images/flash-milk.jpg', mrp: 30, price: 18, bestBeforeHrs: 38, left: 22, hue: 205 },
  { id: 'fs-bread', productId: 'im-bread', title: 'Whole Wheat Bread', pack: '400 g', image: '/images/flash-bread.jpg', mrp: 55, price: 29, bestBeforeHrs: 44, left: 9, hue: 34 },
  { id: 'fs-curd', productId: 'im-curd', title: 'Fresh Curd Cup', pack: '400 g', image: '/images/flash-curd.jpg', mrp: 45, price: 25, bestBeforeHrs: 36, left: 14, hue: 210 },
  { id: 'fs-juice', productId: 'im-juice', title: 'Mixed Fruit Juice', pack: '1 L', image: '/images/flash-juice.jpg', mrp: 110, price: 62, bestBeforeHrs: 42, left: 6, hue: 24 },
  { id: 'fs-paneer', productId: 'im-paneer', title: 'Fresh Paneer Block', pack: '200 g', image: '/images/flash-paneer.jpg', mrp: 95, price: 52, bestBeforeHrs: 40, left: 5, hue: 46 },
  { id: 'fs-banana', productId: 'im-banana', title: 'Robusta Banana', pack: '6 pcs', image: '/images/flash-banana.jpg', mrp: 48, price: 26, bestBeforeHrs: 44, left: 18, hue: 48 },
];

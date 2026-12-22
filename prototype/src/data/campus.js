// Campus model for the pilot site. Coordinates are a local 0–100 grid used by
// the hand-drawn MapCanvas, not real geodata. The hostels are sample names.

export const CAMPUS = {
  id: 'masters-union',
  name: 'Masters’ Union',
  shortName: 'Masters’ Union',
  city: 'DLF Cyberpark, Gurugram',
  domain: 'mastersunion.org',
  // Geofence polygon on the 0–100 local grid
  fence: [
    [14, 12],
    [86, 10],
    [92, 44],
    [84, 86],
    [30, 92],
    [10, 64],
  ],
};

export const DROP_POINTS = [
  {
    id: 'dp-cyberpark',
    name: 'Cyberpark Gate',
    short: 'Cyberpark Gate',
    x: 50,
    y: 88,
    walkMins: { 'h-a': 6, 'h-b': 5, 'h-c': 8, 'h-d': 7 },
    note: 'DLF Cyberpark, Udyog Vihar Phase 2, Gurugram',
    active: true,
  },
];

export const HOSTELS = [
  { id: 'h-a', name: 'Hostel A', x: 24, y: 26, rooms: 420 },
  { id: 'h-b', name: 'Hostel B', x: 36, y: 20, rooms: 380 },
  { id: 'h-c', name: 'Hostel C', x: 70, y: 22, rooms: 440 },
  { id: 'h-d', name: 'Hostel D', x: 80, y: 40, rooms: 360 },
];

export const LANDMARKS = [
  { id: 'tower-a', name: 'Tower A', x: 50, y: 48, kind: 'block' },
  { id: 'tower-c', name: 'Tower C', x: 58, y: 62, kind: 'block' },
  { id: 'court', name: 'Courtyard', x: 26, y: 62, kind: 'open' },
  { id: 'cafe', name: 'Food court', x: 40, y: 76, kind: 'block' },
];

/** Off-campus pickup clusters the rider collects from. */
export const PICKUP_CLUSTERS = [
  { id: 'cl-1', name: 'Udyog Vihar cluster', x: 16, y: 104, restaurants: 9 },
  { id: 'cl-2', name: 'Cyber City strip', x: 74, y: 104, restaurants: 7 },
  { id: 'cl-3', name: 'Instamart dark store · Cyber City', x: 46, y: 108, restaurants: 1, darkStore: true },
];

/**
 * Historical fill probability by hour (0–23) per vertical, plus a per-drop-point
 * weight. Used by batchEngine.fillProbability().
 */
export const CAMPUS_DEMAND = {
  food: {
    7: 0.22, 8: 0.34, 9: 0.3, 10: 0.26, 11: 0.4,
    12: 0.72, 13: 0.88, 14: 0.64, 15: 0.3, 16: 0.34,
    17: 0.42, 18: 0.52, 19: 0.74, 20: 0.91, 21: 0.84,
    22: 0.7, 23: 0.78, 0: 0.44, 1: 0.2,
  },
  instamart: {
    8: 0.3, 9: 0.34, 10: 0.38, 11: 0.4, 12: 0.44,
    13: 0.42, 14: 0.4, 15: 0.46, 16: 0.52, 17: 0.62,
    18: 0.78, 19: 0.72, 20: 0.66, 21: 0.74, 22: 0.82,
    23: 0.6, 0: 0.3,
  },
  dropPoints: {
    'dp-cyberpark': 1.0,
  },
};

/** Fixed Scheduled Drop slots (master doc §1). */
export const SCHEDULED_DROPS = [
  { id: 'sd-lunch', vertical: 'food', label: 'Lunch drop', time: 13 * 60 + 15, timeLabel: '1:15 PM', zone: 'All hostels' },
  { id: 'sd-dinner', vertical: 'food', label: 'Dinner drop', time: 20 * 60 + 30, timeLabel: '8:30 PM', zone: 'All hostels' },
  { id: 'sd-night', vertical: 'food', label: 'Night / Surplus drop', time: 22 * 60 + 45, timeLabel: '10:45 PM', zone: 'All hostels', surplus: true },
  { id: 'sd-im-eve', vertical: 'instamart', label: 'Instamart evening', time: 18 * 60, timeLabel: '6:00 PM', zone: 'All hostels' },
  { id: 'sd-im-night', vertical: 'instamart', label: 'Instamart night', time: 22 * 60, timeLabel: '10:00 PM', zone: 'All hostels' },
];

export const dropPointById = (id) => DROP_POINTS.find((d) => d.id === id) || DROP_POINTS[0];
export const hostelById = (id) => HOSTELS.find((h) => h.id === id);

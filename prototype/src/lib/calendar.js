// ============================================================
// Classes in, meal times out. Pure functions, tested in calendar.test.mjs
// Works on Google Calendar API v3 events, real or sample.
// ============================================================

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The next Monday to Friday, starting after today. */
export function nextWeek(now = new Date()) {
  const toMonday = ((8 - now.getDay()) % 7) || 7;
  return WEEKDAYS.map((day, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + toMonday + i);
    return { day, date: ymd(d), num: d.getDate(), month: d.toLocaleString('en-IN', { month: 'short' }) };
  });
}

/** "2026-12-28T10:30:00+05:30" -> { date, mins }, in the event's own time zone. */
function wallClock(s) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(s || '');
  return m && { date: m[1], mins: Number(m[2]) * 60 + Number(m[3]) };
}

/**
 * Google events -> { Mon: [{ label, from, to }], ... }.
 * Leaves out all-day events, cancelled or declined ones, and anything marked "free".
 */
export function eventsToTimetable(events) {
  const out = Object.fromEntries(WEEKDAYS.map((d) => [d, []]));
  for (const e of events || []) {
    const from = wallClock(e.start?.dateTime);
    const to = wallClock(e.end?.dateTime);
    if (!from || !to || e.status === 'cancelled' || e.transparency === 'transparent') continue;
    if (e.attendees?.some((a) => a.self && a.responseStatus === 'declined')) continue;
    const [y, m, d] = from.date.split('-').map(Number);
    const day = DAY_NAMES[new Date(y, m - 1, d).getDay()];
    if (!out[day]) continue;
    const end = to.date === from.date ? to.mins : 24 * 60;
    if (end > from.mins) out[day].push({ label: (e.summary || 'Busy').trim(), from: from.mins, to: end });
  }
  WEEKDAYS.forEach((d) => out[d].sort((a, b) => a.from - b.from));
  return out;
}

export const countClasses = (tt) => WEEKDAYS.reduce((n, d) => n + (tt?.[d]?.length || 0), 0);

export const MEALS = {
  lunch: { id: 'lunch', label: 'Lunch', from: 12 * 60, to: 15 * 60 },
  dinner: { id: 'dinner', label: 'Dinner', from: 19 * 60, to: 22 * 60 },
};
const MIN_BREAK = 30;
const WALK_DOWN = 10;
const up15 = (m) => Math.ceil(m / 15) * 15;

/**
 * When to deliver a meal so it lands in a free slot. Takes the first break of
 * 45 minutes or more, otherwise the longest one that is at least 30.
 * Returns null when the student is busy right through the meal.
 */
export function mealBreak(classes, meal) {
  const { from, to } = MEALS[meal];
  const gaps = [];
  let at = from;
  let after = null;
  for (const c of [...(classes || [])].sort((a, b) => a.from - b.from)) {
    if (c.to <= at) { if (c.to === at) after = c; continue; }
    if (c.from >= to) break;
    if (c.from > at) gaps.push({ start: at, end: Math.min(c.from, to), after, before: c });
    at = c.to;
    after = c;
  }
  if (at < to) gaps.push({ start: at, end: to, after, before: null });
  const ok = gaps.filter((g) => g.end - g.start >= MIN_BREAK);
  if (!ok.length) return null;
  const best = ok.find((g) => g.end - g.start >= 45) || ok.reduce((a, g) => (g.end - g.start > a.end - a.start ? g : a));
  // Ten minutes to get down from class, unless they were already free.
  const time = up15(best.after && best.after.to === best.start ? best.start + WALK_DOWN : best.start + 30);
  return { time: Math.min(time, best.end - 15), start: best.start, end: best.end, after: best.after?.label || null, before: best.before?.label || null };
}

/**
 * The week's plan: one row per day and meal. `foods` are dishes that already
 * suit the student. Days repeat a dish only once every dish has been used.
 */
export function buildPlan({ timetable, week, foods, meals = ['lunch'], skip = {}, swap = {} }) {
  let i = 0;
  return week.flatMap((w) =>
    meals.map((meal) => {
      const key = `${w.day}-${meal}`;
      const slot = mealBreak(timetable[w.day], meal);
      const auto = foods.length ? foods[i++ % foods.length] : null;
      const food = foods.find((f) => f.id === swap[key]) || auto;
      return { key, ...w, meal, slot, food, on: Boolean(slot && food) && !skip[key] };
    }),
  );
}

export const PLAN_OFF = 12; // percent
export function planBill(rows) {
  const full = rows.filter((r) => r.on).reduce((a, r) => a + r.food.price, 0);
  return { full, pay: Math.round(full * (1 - PLAN_OFF / 100)), count: rows.filter((r) => r.on).length };
}

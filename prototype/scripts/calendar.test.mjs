import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan, countClasses, eventsToTimetable, mealBreak, nextWeek, planBill, WEEKDAYS } from '../src/lib/calendar.js';
import { sampleEvents } from '../src/data/calendar.js';

const at = (h, m = 0) => h * 60 + m;
const cls = (label, from, to) => ({ label, from, to });

test('next week always starts on the coming Monday', () => {
  for (let i = 0; i < 7; i++) {
    const now = new Date(2026, 11, 20 + i);
    const w = nextWeek(now);
    const mon = new Date(`${w[0].date}T00:00`);
    assert.equal(mon.getDay(), 1);
    assert.ok(mon > now && mon - now <= 7 * 864e5);
    assert.deepEqual(w.map((d) => d.day), WEEKDAYS);
  }
});

test('sample calendar becomes 13 classes, without all-day or free events', () => {
  const tt = eventsToTimetable(sampleEvents(nextWeek(new Date(2026, 11, 22))));
  assert.equal(countClasses(tt), 13);
  assert.deepEqual(tt.Mon[0], cls('Marketing Strategy', at(9, 30), at(11)));
  assert.ok(!Object.values(tt).flat().some((c) => /birthday|Football/.test(c.label)));
});

test('cancelled, declined, weekend and all-day events are ignored', () => {
  const ev = (o) => ({ start: { dateTime: '2026-12-28T12:00:00+05:30' }, end: { dateTime: '2026-12-28T13:00:00+05:30' }, ...o });
  const tt = eventsToTimetable([
    ev({ status: 'cancelled' }),
    ev({ attendees: [{ self: true, responseStatus: 'declined' }] }),
    { start: { date: '2026-12-28' }, end: { date: '2026-12-29' } },
    ev({ start: { dateTime: '2026-12-27T12:00:00+05:30' }, end: { dateTime: '2026-12-27T13:00:00+05:30' } }),
    ev({ attendees: [{ responseStatus: 'declined' }] }),
  ]);
  assert.equal(countClasses(tt), 1);
  assert.equal(tt.Mon[0].label, 'Busy');
  assert.equal(countClasses(eventsToTimetable(undefined)), 0);
});

test('lunch lands inside a real gap and never during a class', () => {
  const mon = [cls('Finance', at(11, 15), at(12, 45)), cls('Lab', at(14, 30), at(16))];
  const b = mealBreak(mon, 'lunch');
  assert.equal(b.time, at(13));
  assert.equal(b.after, 'Finance');
  assert.equal(b.before, 'Lab');
  const tt = eventsToTimetable(sampleEvents(nextWeek(new Date(2026, 11, 22))));
  WEEKDAYS.forEach((d) => ['lunch', 'dinner'].forEach((m) => {
    const s = mealBreak(tt[d], m);
    if (s) assert.ok(!tt[d].some((c) => s.time >= c.from && s.time < c.to), `${d} ${m}`);
  }));
});

test('no lunch when busy all through, a free day works, overlaps are handled', () => {
  assert.equal(mealBreak([cls('Visit', at(11), at(16))], 'lunch'), null);
  assert.equal(mealBreak([cls('A', at(11), at(13)), cls('B', at(12), at(14, 40))], 'lunch'), null);
  assert.equal(mealBreak([], 'lunch').time, at(12, 30));
  // The long class started first, so its end counts and not the short one's.
  assert.equal(mealBreak([cls('Long', at(11), at(14)), cls('Short', at(12), at(12, 30))], 'lunch').time, at(14, 15));
  // Two short breaks: takes the longer.
  assert.equal(mealBreak([cls('A', at(12, 30), at(13)), cls('B', at(13, 40), at(16))], 'lunch').start, at(13));
});

test('plan skips busy days, honours swaps and skips, and bills 12% off', () => {
  const week = nextWeek(new Date(2026, 11, 22));
  const timetable = eventsToTimetable(sampleEvents(week));
  const foods = [{ id: 'a', price: 100 }, { id: 'b', price: 150 }];
  const rows = buildPlan({ timetable, week, foods });
  assert.equal(rows.length, 5);
  assert.equal(rows[4].slot, null);
  assert.deepEqual(planBill(rows), { full: 500, pay: 440, count: 4 });
  const edited = buildPlan({ timetable, week, foods, skip: { 'Mon-lunch': true }, swap: { 'Tue-lunch': 'a' } });
  assert.equal(edited[0].on, false);
  assert.equal(edited[1].food.id, 'a');
  assert.deepEqual(planBill(edited), { full: 350, pay: 308, count: 3 });
  assert.equal(planBill(buildPlan({ timetable, week, foods: [] })).count, 0);
});

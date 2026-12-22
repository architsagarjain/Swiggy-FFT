// Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { suits, matchBag, adjustNextOrder, brokePlan, perDay, tagLines, potliStatus } from '../src/lib/adda.js';
import { BAGS, FOODS, ALLERGENS, BUDGET, DEBT, NIGHT, NIGHTLY, PEOPLE, POTLI, ROUTE, SAVE, SPLIT, TAGS, bagWorth, rs } from '../src/data/adda.js';
import { initialAdda, addaReducer, soldOut, tonightsBag } from '../src/store/adda.js';
import { savedOutlets, sampleOutlets } from '../src/lib/swiggy.js';
import { CHAPTERS, buildCoachSteps, returnTo } from '../src/shell/CoachSteps.js';

const DIETS = ['veg', 'nonveg', 'jain'];
const subsets = ALLERGENS.reduce((s, a) => [...s, ...s.map((x) => [...x, a])], [[]]);

test('a matched bag never breaks diet or allergies', () => {
  let none = 0;
  for (const diet of DIETS) for (const allergies of subsets) {
    const b = matchBag(BAGS, { diet, allergies });
    if (!b) { none++; continue; }
    assert.ok(!b.allergens.some((x) => allergies.includes(x)));
    if (diet === 'veg') assert.notEqual(b.diet, 'nonveg');
    if (diet === 'jain') assert.equal(b.diet, 'jain');
  }
  assert.ok(none > 0, 'the no-bag path is reachable');
});
test('every bag is worth ₹200 or more', () => BAGS.forEach((b) => assert.ok(bagWorth(b) >= 200, b.id)));
test('sold-out bags are not offered', () => assert.equal(matchBag(BAGS.map((b) => ({ ...b, left: 0 })), { diet: 'veg', allergies: [] }), null));
test('jain food suits everyone', () => DIETS.forEach((diet) => assert.ok(suits({ diet: 'jain', allergens: [] }, { diet, allergies: [] }))));

test('the next order adds up: 200 + 0 + 100 + 100 = 400', () => {
  const rows = adjustNextOrder(SPLIT.nextOrder.total, Object.keys(PEOPLE), DEBT);
  assert.deepEqual(rows.map((r) => [PEOPLE[r.id].name, r.pays]), [['Riya', 200], ['Aman', 0], ['Zoya', 100], ['Kabir', 100]]);
  rows.forEach((r) => assert.equal(r.pays, SPLIT.nextOrder[PEOPLE[r.id].name]));
  assert.equal(rows.reduce((n, r) => n + r.pays, 0), 400);
  assert.ok(adjustNextOrder(400, Object.keys(PEOPLE), null).every((r) => r.pays === 100));
  assert.ok(adjustNextOrder(400, Object.keys(PEOPLE), { ...DEBT, amt: 250 }).every((r) => r.pays >= 0), 'nobody goes below zero');
});
test('the price is ₹103.95 with GST, and four savings leave ₹3.95', () => {
  assert.equal(rs(POTLI.price + POTLI.gst), '₹103.95');
  assert.equal(rs(POTLI.checkout), '₹103.95');
  assert.equal(SAVE.step * SAVE.times, SAVE.total);
  assert.equal(rs(POTLI.checkout - SAVE.total), rs(SAVE.gstLeftToPay));
  assert.equal(perDay(BUDGET.left, BUDGET.days), BUDGET.perDay);
});
test('₹1,500 over 15 days is ₹100 a day and never overspends', () => {
  assert.equal(perDay(1500, 15), 100);
  assert.equal(perDay(1500, 0), 0);
  const treat = { id: 'potli', price: 99 };
  for (const [amt, days] of [[1500, 15], [640, 9], [100, 9], [0, 5], [3000, 4], [29, 1], [5000, 30]]) {
    const x = brokePlan(amt, days, FOODS, treat);
    let sum = 0;
    x.plan.forEach((p) => { sum += p.food?.price || 0; assert.ok(sum <= x.perDay * p.day); });
    assert.equal(x.left, amt - sum);
  }
});
test('long tags split into two lines', () => {
  assert.deepEqual(tagLines(TAGS.send), ['From Ma.', 'Eat well.']);
  assert.deepEqual(tagLines(TAGS.save), ['From you']);
  assert.deepEqual(tagLines(TAGS.buy), ['From your', 'neighbourhood']);
});
test('pays for itself at 23, near normal margin at 40', () => {
  assert.match(potliStatus(22, NIGHT), /^1 more/);
  assert.equal(potliStatus(23, NIGHT), 'Pays for itself');
  assert.match(potliStatus(39, NIGHT), /^Paid for\. 1 more/);
  assert.match(potliStatus(40, NIGHT), /normal margin/);
  assert.equal(ROUTE.reduce((a, r) => a + r.bags, 0), initialAdda().ops.sold);
  Object.entries(NIGHTLY).forEach(([n, amt]) => assert.equal(Math.round(n * NIGHT.leftPerPotliBeforeDelivery - NIGHT.runCost), amt));
});

const run = (...acts) => acts.reduce((s, a) => addaReducer(s, a, { toast: (x) => x, push: (x) => x }), { adda: initialAdda(), swiggyMoney: 0, name: 'Riya' });
test('Buy, Save and Send each end with the right tag, and suit their owner', () => {
  const s = run({ type: 'ADDA_BUY' }, { type: 'ADDA_SAVE_ADD' }, { type: 'ADDA_SAVE_USE' }, { type: 'ADDA_FROM_HOME', tag: TAGS.send }, { type: 'ADDA_HOME_ACCEPT' });
  assert.deepEqual(s.adda.potlis.map((p) => p.tag), ['From your neighbourhood', 'From you', 'From Ma. Eat well.']);
  s.adda.potlis.forEach((p) => assert.ok(suits(p.bag, s.adda.prefs)));
  assert.equal(new Set(s.adda.potlis.map((p) => p.id)).size, 3);
  assert.equal(s.adda.ops.sold, 25);
  assert.equal(s.adda.saved, 0);
});
test('savings refund in full, and cannot book a Potli early', () => {
  assert.equal(run({ type: 'ADDA_SAVE_USE' }).adda.potlis.length, 0);
  const s = run({ type: 'ADDA_SAVE_REFUND' });
  assert.deepEqual([s.swiggyMoney, s.adda.saved], [75, 0]);
});
test('a booked Potli can be cancelled, and goes back into tonight’s stock', () => {
  const s = run({ type: 'ADDA_SAVE_ADD' }, { type: 'ADDA_SAVE_USE' }, { type: 'ADDA_CANCEL', id: 'p1' });
  assert.deepEqual([s.adda.potlis.length, s.adda.ops.sold], [0, 22]);
  assert.deepEqual(s.adda.tonight.bags, initialAdda().tonight.bags);
});
test('declining Ma’s Potli takes nothing', () => {
  const s = run({ type: 'ADDA_FROM_HOME', tag: TAGS.send }, { type: 'ADDA_HOME_DECLINE' });
  assert.deepEqual([s.adda.home, s.adda.potlis.length, s.adda.ops.sold], ['declined', 0, 22]);
});
test('sold out offers nothing to anyone', () => {
  const s = run({ type: 'ADDA_SELL_OUT' }, { type: 'ADDA_BUY' }, { type: 'ADDA_FROM_HOME', tag: 'x' });
  assert.ok(soldOut(s.adda) && !tonightsBag(s.adda) && !s.adda.potlis.length);
  assert.equal(s.adda.home, 'later');
});
test('split settles once, by UPI or in the next order', () => {
  for (const by of ['upi', 'order']) { const s = run({ type: 'ADDA_SETTLE', by }); assert.deepEqual([s.adda.debt, s.adda.settledBy], [null, by]); }
});
test('outlet search: saved data first, then samples', () => {
  const o = { id: '1', name: 'Real Bakery', cuisines: ['Bakery'] };
  assert.equal(savedOutlets('bakery', { searches: {} }), null);
  assert.deepEqual(savedOutlets('real', { searches: { bakery: [o], cake: [o] } }), [o]);
  assert.ok(sampleOutlets('bakery').length && sampleOutlets('momos').length && !sampleOutlets('zzzz').length);
});

test('the tour can always put the phone back on a step’s own screen', () => {
  for (const potlis of [[], [{ id: 'p1', bag: { outletId: 'o1', outlet: 'A bakery' } }]]) {
    for (const s of buildCoachSteps()) {
      const sent = [];
      returnTo(s.screen, { name: 'Riya', adda: { potlis } }, (a) => sent.push(a));
      const top = sent.at(-1);
      assert.equal(top.type === 'TAB' ? top.tab : top.screen, s.screen, s.id);
      assert.ok(top.type === 'TAB' || top.params, `${s.id} has params`);
    }
  }
});
test('leaving Ma’s phone goes back to Send, not past it', () => {
  const sent = [];
  returnTo('parent', { name: 'Riya', adda: { potlis: [] } }, (a) => sent.push(a));
  assert.deepEqual(sent.map((a) => a.screen || a.tab), ['adda', 'send', 'parent']);
});
test('the last Send step ends whether Riya accepts, declines or none suits', () => {
  const yes = buildCoachSteps().find((s) => s.id === 'Send-yes');
  const done = (home) => yes.isDone({ state: { adda: { home } } });
  assert.deepEqual(['none', 'asked', 'offered', 'accepted', 'declined', 'later'].map(done), [false, false, false, true, true, true]);
});
test('each chapter’s steps sit together, in the order of the title cards', () => {
  const acts = buildCoachSteps().map((s) => s.act);
  assert.deepEqual(acts.filter((a, i) => a !== acts[i - 1]), CHAPTERS);
});
test('paying by UPI and then placing the order still finishes', () => {
  const s = run({ type: 'ADDA_SETTLE', by: 'upi' }, { type: 'ADDA_SETTLE', by: 'order' });
  assert.equal(s.adda.debt, null);
  assert.equal(s.adda.settledBy, 'both');
});

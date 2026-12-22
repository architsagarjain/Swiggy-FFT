// Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { suits, matchBag, addDebt, payOrder, orderShares, nextPayer, brokePlan, dabbaResult } from '../src/lib/adda.js';
import { BAGS, FOODS, ALLERGENS, GANG_DUES, GANG_MENU, bagWorth } from '../src/data/adda.js';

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

test('debts net off', () => {
  assert.deepEqual(addDebt([{ from: 'a', to: 'b', amt: 50 }], 'b', 'a', 80), [{ from: 'b', to: 'a', amt: 30 }]);
  assert.deepEqual(addDebt([{ from: 'a', to: 'b', amt: 50 }], 'b', 'a', 50), []);
});
test("Riya pays and her dues to Aman clear", () => {
  const m = ['you', 'riya', 'aman', 'zoya'];
  const it = (id) => [{ ...GANG_MENU.find((x) => x.id === id), qty: 1 }];
  const items = { you: it('d-w1'), riya: it('d-w5'), aman: it('d-w3'), zoya: it('d-w1') };
  assert.equal(nextPayer(GANG_DUES, m), 'riya');
  const shares = orderShares(items, m, 19);
  assert.equal(Object.values(shares).reduce((a, b) => a + b), 139 + 99 + 179 + 139 + 19);
  const after = payOrder(GANG_DUES, 'riya', shares);
  assert.ok(!after.some((d) => d.from === 'riya' || (d.from === 'aman' && d.to === 'riya')));
  assert.equal(after.find((d) => d.from === 'you' && d.to === 'riya').amt, shares.you);
});

test('₹640 over 9 days is ₹71 a day and never overspends', () => {
  const treat = { id: 'dabba', price: 99 };
  const r = brokePlan(640, 9, FOODS, treat);
  assert.equal(r.perDay, 71);
  assert.ok(r.plan.every((p) => p.food));
  assert.ok(r.plan.some((p) => p.food.id === 'dabba'));
  for (const [amt, days] of [[640, 9], [100, 9], [0, 5], [3000, 4], [29, 1], [5000, 30]]) {
    const x = brokePlan(amt, days, FOODS, treat);
    let s = 0;
    x.plan.forEach((p) => { s += p.food?.price || 0; assert.ok(s <= x.perDay * p.day); });
    assert.equal(x.left, amt - s);
  }
});
test('break-even is 16 bags', () => {
  assert.equal(dabbaResult(16).breakEven, 16);
  assert.ok(dabbaResult(15).net < 0 && dabbaResult(16).net >= 0);
});

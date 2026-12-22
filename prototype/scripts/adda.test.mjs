// Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { suits, matchBag, addDebt, payOrder, orderShares, nextPayer, brokePlan, perDay, settleByPotli, tagLines, potliStatus } from '../src/lib/adda.js';
import { BAGS, FOODS, ALLERGENS, GANG_DUES, GANG_MENU, PEOPLE, ROUTE, bagWorth } from '../src/data/adda.js';
import { initialAdda, addaReducer } from '../src/store/adda.js';
import { savedOutlets, sampleOutlets } from '../src/lib/swiggy.js';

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
test('Kabir pays and the dues to Aman clear', () => {
  const m = ['you', 'aman', 'zoya', 'kabir'];
  const it = (id) => [{ ...GANG_MENU.find((x) => x.id === id), qty: 1 }];
  const items = { you: it('d-w1'), kabir: it('d-w5'), aman: it('d-w3'), zoya: it('d-w1') };
  assert.equal(nextPayer(GANG_DUES, m), 'kabir');
  const shares = orderShares(items, m, 19);
  assert.equal(Object.values(shares).reduce((a, b) => a + b), 139 + 99 + 179 + 139 + 19);
  const after = payOrder(GANG_DUES, 'kabir', shares);
  assert.ok(!after.some((d) => d.from === 'kabir'));
  assert.equal(after.find((d) => d.from === 'you' && d.to === 'kabir').amt, shares.you);
});
test('a ₹99 Potli settles ₹100, but not ₹200', () => {
  const left = settleByPotli(GANG_DUES, 'you', 'aman', 99);
  assert.ok(!left.some((d) => d.from === 'you' && d.to === 'aman'));
  assert.equal(left.length, GANG_DUES.length - 1);
  assert.equal(settleByPotli([{ from: 'you', to: 'aman', amt: 200 }], 'you', 'aman', 99)[0].amt, 101);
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
test('tags split into two lines', () => {
  assert.deepEqual(tagLines('From Riya. We’re even.'), ['From Riya.', 'We’re even.']);
  assert.deepEqual(tagLines('From you, on Day 5'), ['From you,', 'on Day 5']);
  assert.deepEqual(tagLines('Just for you'), ['Just for you']);
});
test('pays for itself at 23, matches the normal margin at 40', () => {
  assert.match(potliStatus(22), /^1 more/);
  assert.equal(potliStatus(23), 'Pays for itself');
  assert.match(potliStatus(39), /^Paid for\. 1 more/);
  assert.match(potliStatus(40), /normal food margin/);
  assert.equal(ROUTE.reduce((a, r) => a + r.bags, 0), initialAdda().ops.sold);
});

const run = (...acts) => acts.reduce((s, a) => addaReducer(s, a, { toast: (x) => x, push: (x) => x }), { adda: initialAdda(), swiggyMoney: 0, name: 'Riya' });
test('all four ways hand over a Potli that suits its owner', () => {
  const s = run({ type: 'ADDA_BUY' }, { type: 'ADDA_GULLAK_ADD' }, { type: 'ADDA_GULLAK_USE' }, { type: 'ADDA_FROM_HOME', tag: 'From Ma. Eat well.' }, { type: 'ADDA_SEND', to: 'aman', tag: 'x', settle: true });
  assert.deepEqual(s.adda.potlis.map((p) => p.via), ['buy', 'save', 'home']);
  assert.equal(s.adda.potlis[1].tag, 'From you, on Day 5');
  s.adda.potlis.forEach((p) => assert.ok(suits(p.bag, s.adda.prefs)));
  assert.equal(new Set(s.adda.potlis.map((p) => p.id)).size, 3);
  assert.equal(s.adda.ops.sold, 26);
  assert.equal(s.adda.gullak, 0);
  assert.equal(s.swiggyMoney, 1);
  assert.ok(!s.adda.gang.ledger.some((d) => d.from === 'you'));
});
test('the Gullak refunds in full, and cannot be used half full', () => {
  assert.equal(run({ type: 'ADDA_GULLAK_USE' }).adda.potlis.length, 0);
  const s = run({ type: 'ADDA_GULLAK_REFUND' });
  assert.deepEqual([s.swiggyMoney, s.adda.gullak], [75, 0]);
});
test('friends get a Potli that suits them', () => Object.entries(PEOPLE).forEach(([id, p]) => p.prefs && assert.ok(suits(matchBag(BAGS, p.prefs), p.prefs), id)));
test('outlet search: saved data first, then samples', () => {
  const o = { id: '1', name: 'Real Bakery', cuisines: ['Bakery'] };
  assert.equal(savedOutlets('bakery', { searches: {} }), null);
  assert.deepEqual(savedOutlets('real', { searches: { bakery: [o], cake: [o] } }), [o]);
  assert.ok(sampleOutlets('bakery').length && sampleOutlets('momos').length && !sampleOutlets('zzzz').length);
});

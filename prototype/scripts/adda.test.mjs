// Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { suits, pickPotli, dinnersFor, adjustNextOrder, brokePlan, perDay, tagLines, potliStatus } from '../src/lib/adda.js';
import { BAGS, DINNERS, FOODS, ALLERGENS, BUDGET, DEBT, GULLAK, NIGHT, NIGHTLY, PEOPLE, POTLI, RATED, ROUTE, SPLIT, TAG, bagWorth, foodById, rs } from '../src/data/adda.js';
import { MENUS, RESTAURANTS } from '../src/data/mcp/seed/food.js';
import { bootFromUrl, initialAdda, addaReducer, soldOut, tonightsBag, tonightsPick } from '../src/store/adda.js';
import { savedOutlets, sampleOutlets } from '../src/lib/swiggy.js';
import { CHAPTERS, buildCoachSteps, returnTo } from '../src/shell/CoachSteps.js';

const DIETS = ['veg', 'nonveg', 'jain'];
const subsets = ALLERGENS.reduce((s, a) => [...s, ...s.map((x) => [...x, a])], [[]]);

const VEG = { diet: 'veg', allergies: [] };
const combos = DIETS.flatMap((diet) => subsets.map((allergies) => ({ diet, allergies })));

test('the pick never breaks diet or allergies, whatever the ratings or history', () => {
  let none = 0;
  const loves = BAGS.map((b) => ({ outletId: 'x', kind: b.kind, dish: 'x', stars: b.diet === 'nonveg' ? 5 : 1 }));
  const allTried = BAGS.map((b) => ({ outletId: b.outletId, kind: b.kind, dish: 'x', stars: 0 }));
  for (const prefs of combos) for (const past of [[], RATED, loves, allTried]) {
    const { bag } = pickPotli(BAGS, prefs, past);
    if (!bag) { none++; assert.ok(!BAGS.some((b) => suits(b, prefs)), 'says none only when none suits'); continue; }
    assert.ok(!bag.allergens.some((x) => prefs.allergies.includes(x)));
    if (prefs.diet === 'veg') assert.notEqual(bag.diet, 'nonveg');
    if (prefs.diet === 'jain') assert.equal(bag.diet, 'jain');
  }
  assert.ok(none > 0, 'the no-Potli path is reachable');
});
test('untried shops beat a better-rated one that was tried', () => {
  const p = pickPotli(BAGS, VEG, [{ outletId: 'r-rollsmith', kind: 'street food', dish: 'x', stars: 5 }]);
  assert.ok(p.untried && p.bag.outletId !== 'r-rollsmith');
  const all = pickPotli(BAGS, VEG, BAGS.map((b) => ({ outletId: b.outletId, kind: b.kind, dish: 'x', stars: 3 })));
  assert.ok(all.bag && !all.untried, 'when every shop has been tried, it still offers one that is safe');
});
test('among untried shops, ratings decide', () => {
  const two = BAGS.filter((b) => ['pt-roll', 'pt-south'].includes(b.id));
  const likes = (kind) => pickPotli(two, VEG, [{ outletId: 'x', kind, dish: 'Dish', stars: 5 }]);
  assert.equal(likes('street food').bag.id, 'pt-roll');
  assert.equal(likes('South Indian').bag.id, 'pt-south');
  assert.equal(likes('South Indian').liked.dish, 'Dish');
});
test('Riya gets Roll Smith, then a different shop each time while there is one', () => {
  const s = run({ type: 'ADDA_POTLI_BUY' }, { type: 'ADDA_POTLI_BUY' });
  assert.equal(s.adda.potlis[0].bag.outlet, 'Roll Smith');
  assert.equal(new Set(s.adda.potlis.map((p) => p.bag.outletId)).size, 2);
  s.adda.potlis.forEach((p) => assert.ok(!RATED.some((r) => r.outletId === p.bag.outletId), 'not a shop they had before'));
  assert.ok(tonightsPick(s.adda).bag);
});
test('a rating from tonight changes what the pick knows', () => {
  const s = run({ type: 'ADDA_POTLI_BUY' }, { type: 'ADDA_RATE', id: 'p1', rating: 1 });
  const row = (a) => tonightsPick(a).rows.find((r) => r.bag.id === 'pt-wok').score;
  assert.ok(row(s.adda) < row(initialAdda()));
});
test('every Potli is a meal worth ₹200 or more, from that shop’s own menu at its price', () => BAGS.forEach((b) => {
  assert.ok(bagWorth(b) >= POTLI.menuValueMin, b.id);
  const menu = MENUS[b.outletId].flatMap((x) => x.items);
  b.dishes.forEach((x) => { const on = menu.find((m) => m.name === x.name); assert.equal(on?.price, x.price, `${b.id} ${x.name}`); if (b.diet !== 'nonveg') assert.ok(on.veg); });
  assert.equal(b.rating, RESTAURANTS.find((r) => r.id === b.outletId).rating);
}));
test('dishes with student tags match the menus', () => FOODS.forEach((x) => {
  const on = MENUS[x.rid].flatMap((m) => m.items).find((m) => m.id === x.id);
  assert.deepEqual([on?.name, on?.price, on?.veg], [x.name, x.price, x.veg], x.id);
}));
test('sold-out Potlis are not offered', () => assert.equal(pickPotli(BAGS.map((b) => ({ ...b, left: 0 })), VEG).bag, null));
test('dinners suit the person, fit the budget and come from different shops', () => {
  for (const prefs of combos) for (const max of [100, Infinity]) {
    const l = dinnersFor(DINNERS, prefs, max);
    l.forEach((x) => assert.ok(suits(x, prefs) && x.price <= max));
    assert.equal(new Set(l.map((x) => x.rid)).size, l.length);
  }
  assert.equal(dinnersFor(DINNERS, VEG, 100).length, 3);
  assert.equal(dinnersFor(DINNERS, VEG).length, 3);
  assert.equal(dinnersFor(DINNERS, { diet: 'jain', allergies: ['Dairy'] }).length, 0);
});
test('jain food suits everyone', () => DIETS.forEach((diet) => assert.ok(suits({ diet: 'jain', allergens: [] }, { diet, allergies: [] }))));

test('the next order adds up: 0 + 200 + 100 + 100 = 400', () => {
  const rows = adjustNextOrder(SPLIT.nextOrder.total, Object.keys(PEOPLE), DEBT);
  assert.deepEqual(rows.map((r) => [PEOPLE[r.id].name, r.pays]), [['Riya', 0], ['Aman', 200], ['Zoya', 100], ['Kabir', 100]]);
  rows.forEach((r) => assert.equal(r.pays, SPLIT.nextOrder[PEOPLE[r.id].name]));
  assert.equal(rows.reduce((n, r) => n + r.pays, 0), 400);
  assert.ok(adjustNextOrder(400, Object.keys(PEOPLE), null).every((r) => r.pays === 100));
  assert.ok(adjustNextOrder(400, Object.keys(PEOPLE), { ...DEBT, amt: 250 }).every((r) => r.pays >= 0), 'nobody goes below zero');
});
test('₹119 + 5% GST is ₹124.95, and the ₹119 adds up', () => {
  assert.equal(rs(POTLI.price), '₹119');
  assert.equal(rs(POTLI.price * 1.05), '₹124.95');
  assert.equal(rs(POTLI.checkout), '₹124.95');
  assert.equal(POTLI.gst, 5.95);
  assert.equal(Object.values(POTLI.split).reduce((a, b) => a + b, 0), POTLI.price);
  assert.equal(GULLAK.step * GULLAK.times, GULLAK.total);
  assert.equal(perDay(BUDGET.left, BUDGET.days), BUDGET.perDay);
});
test('₹1,500 over 15 days is ₹100 a day and never overspends', () => {
  assert.equal(perDay(1500, 15), 100);
  assert.equal(perDay(1500, 0), 0);
  const treat = { id: 'potli', price: POTLI.price };
  for (const [amt, days] of [[1500, 15], [640, 9], [100, 9], [0, 5], [3000, 4], [29, 1], [5000, 30]]) {
    const x = brokePlan(amt, days, FOODS, treat);
    let sum = 0;
    x.plan.forEach((p) => { sum += p.food?.price || 0; assert.ok(sum <= x.perDay * p.day); });
    assert.equal(x.left, amt - sum);
  }
});
test('long tags split into two lines', () => {
  assert.deepEqual(tagLines(TAG), ['Made fresh', 'tonight']);
  assert.deepEqual(tagLines('From Ma. Eat well.'), ['From Ma.', 'Eat well.']);
  assert.deepEqual(tagLines('From you'), ['From you']);
});
test('pays for itself at 20, 8.6% at 40', () => {
  assert.match(potliStatus(19, NIGHT), /^1 more/);
  assert.equal(potliStatus(20, NIGHT), 'Pays for itself');
  assert.match(potliStatus(39, NIGHT), /^Paid for\. 1 more/);
  assert.equal(potliStatus(40, NIGHT), '8.6% margin');
  assert.equal(ROUTE.reduce((a, r) => a + r.bags, 0), initialAdda().ops.sold);
  assert.equal(run({ type: 'ADDA_POTLI_BUY' }).adda.ops.sold, NIGHT.paysForItself);
  Object.entries(NIGHTLY).forEach(([n, amt]) => assert.equal(Math.round(n * NIGHT.leftPerPotliBeforeDelivery - NIGHT.runCost), amt));
});

const run = (...acts) => acts.reduce((s, a) => addaReducer(s, a, { toast: (x) => x, push: (x) => x }), { adda: initialAdda(), swiggyMoney: 0, name: 'Riya' });
test('the Gullak buys dinner only when it is full, and keeps the change', () => {
  const food = foodById('d-s1');
  assert.equal(run({ type: 'ADDA_GULLAK_DINNER', food }).adda.dinner, null);
  const s = run({ type: 'ADDA_SAVE_ADD' }, { type: 'ADDA_GULLAK_DINNER', food });
  assert.deepEqual([s.adda.saved, s.adda.dinner, s.adda.dinnerFood.id, s.swiggyMoney], [11, 'paid', 'd-s1', 0]);
  assert.equal(run({ type: 'ADDA_SAVE_ADD' }, { type: 'ADDA_SAVE_ADD' }).adda.saved, 100, 'never more than full');
  assert.equal(run({ type: 'ADDA_SAVE_ADD' }, { type: 'ADDA_GULLAK_DINNER', food: foodById('d-t1') }).adda.dinner, null, 'nor more than it holds');
});
test('the Gullak refunds in full', () => {
  const s = run({ type: 'ADDA_SAVE_REFUND' });
  assert.deepEqual([s.swiggyMoney, s.adda.saved], [75, 0]);
});
test('a Potli can be cancelled, and goes back into tonight’s stock', () => {
  const s = run({ type: 'ADDA_POTLI_BUY' }, { type: 'ADDA_CANCEL', id: 'p1' });
  assert.deepEqual([s.adda.potlis.length, s.adda.ops.sold], [0, 19]);
  assert.deepEqual(s.adda.tonight.bags, initialAdda().tonight.bags);
  assert.equal(run({ type: 'ADDA_POTLI_BUY' }, { type: 'ADDA_AT_GATE' }, { type: 'ADDA_CANCEL', id: 'p1' }).adda.potlis.length, 1, 'not once it is at the gate');
});
test('Ma’s dinner needs a yes before Riya can say they ate', () => {
  const food = foodById('d-th3');
  const at = (...a) => run(...a.map((type) => (type === 'ADDA_FROM_HOME' ? { type, food, note: 'Eat well.' } : { type }))).adda.home;
  assert.equal(at('ADDA_ASK_HOME'), 'asked');
  assert.equal(at('ADDA_ASK_HOME', 'ADDA_HOME_ACCEPT'), 'asked');
  assert.equal(at('ADDA_ASK_HOME', 'ADDA_FROM_HOME', 'ADDA_KHANA_ATE'), 'offered');
  assert.equal(at('ADDA_ASK_HOME', 'ADDA_FROM_HOME', 'ADDA_HOME_ACCEPT', 'ADDA_KHANA_ATE'), 'ate');
  assert.equal(at('ADDA_ASK_HOME', 'ADDA_FROM_HOME', 'ADDA_HOME_DECLINE'), 'declined');
  assert.equal(run({ type: 'ADDA_FROM_HOME', food: null }).adda.home, 'later');
  assert.equal(run({ type: 'ADDA_FROM_HOME', food }, { type: 'ADDA_HOME_ACCEPT' }).adda.potlis.length, 0, 'it is a dinner, not a Potli');
});
test('links open the right screen, old ones included, and carry food rules to Ma', () => {
  const open = (q) => { const s = bootFromUrl({ adda: initialAdda(), name: 'Riya' }, q); return [s.stack?.at(-1).screen, s.adda.prefs, s.stack?.at(-1).params.name]; };
  for (const q of ['?student', '?mahina', '?adda']) assert.equal(open(q)[0], 'adda', q);
  assert.equal(open('?gang')[0], 'split');
  assert.equal(open('?student&near')[0], 'nearby');
  assert.deepEqual([open('?home=Aarav')[0], open('?home=Aarav')[2]], ['parent', 'Aarav']);
  assert.deepEqual([open('?khana=d-th3&from=Aarav')[0], open('?khana=d-th3&from=Aarav')[2]], ['parent', 'Aarav']);
  const [, prefs] = open('?khana&from=Riya&diet=jain&no=Dairy,Nuts,<b>');
  assert.deepEqual([prefs.diet, prefs.allergies], ['jain', ['Dairy', 'Nuts']]);
  assert.equal(open('?khana&diet=anything')[1].diet, 'veg');
  assert.equal(open('?')[0], undefined);
});
test('sold out offers nothing to anyone', () => {
  const s = run({ type: 'ADDA_SELL_OUT' }, { type: 'ADDA_POTLI_BUY' });
  assert.ok(soldOut(s.adda) && !tonightsBag(s.adda) && !s.adda.potlis.length);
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
test('leaving Ma’s phone goes back to Khana Khaya, not past it', () => {
  const sent = [];
  returnTo('parent', { name: 'Riya', adda: { potlis: [] } }, (a) => sent.push(a));
  assert.deepEqual(sent.map((a) => a.screen || a.tab), ['adda', 'khana', 'parent']);
});
test('the last Khana step ends whether Riya accepts, declines or none suits', () => {
  const yes = buildCoachSteps().find((s) => s.id === 'Khana Khaya?-yes');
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

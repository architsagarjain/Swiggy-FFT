// ============================================================
// Student Mode rules: pure functions, no React. Tested in adda.test.mjs
// ============================================================

/** Is this food OK for these preferences? `diet` on food: 'jain' suits everyone. */
export function suits(food, prefs) {
  const diet =
    prefs.diet === 'nonveg' ||
    (prefs.diet === 'veg' && food.diet !== 'nonveg') ||
    food.diet === 'jain';
  return diet && !(food.allergens || []).some((a) => prefs.allergies.includes(a));
}

/** What someone thinks of a kind of food, from their own stars. 3 when we don't know. */
function taste(kind, history) {
  const stars = history.filter((h) => h.kind === kind && h.stars).map((h) => h.stars);
  return stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : 3;
}

/**
 * The AI pick, as a plain rule for the prototype. In this order:
 * 1. diet and allergies decide what is allowed, and are never relaxed;
 * 2. shops this person hasn't tried go first;
 * 3. their ratings, and food made for their diet, decide between what's left.
 * `history` is [{ outletId, kind, dish, stars }]. Returns every bag with what happened to it.
 */
export function pickPotli(bags, prefs, history = []) {
  const tried = new Set(history.map((h) => h.outletId));
  const rows = bags.map((bag) => ({
    bag,
    allowed: suits(bag, prefs),
    left: bag.left > 0,
    tried: tried.has(bag.outletId),
    score: taste(bag.kind, history) + (bag.diet === prefs.diet ? 1.5 : 0),
  }));
  const ok = rows.filter((r) => r.allowed && r.left).sort((a, b) => a.tried - b.tried || b.score - a.score);
  const best = ok[0] || null;
  const liked = best && history.filter((h) => h.kind === best.bag.kind && h.stars >= 4).sort((a, b) => b.stars - a.stars)[0];
  return { bag: best?.bag || null, untried: Boolean(best && !best.tried), liked: liked || null, rows };
}

/** Up to three dinners that suit someone, each from a different shop, within a budget. */
export function dinnersFor(foods, prefs, max = Infinity) {
  const seen = new Set();
  return foods.filter((x) => x.price <= max && suits(x, prefs) && !seen.has(x.rid) && seen.add(x.rid)).slice(0, 3);
}

/** Money left over the days it has to last, in whole rupees. */
export const perDay = (amount, days) => (days > 0 ? Math.floor(amount / days) : 0);

/** A name tag reads better on two lines once it's long. */
export function tagLines(tag) {
  const stop = tag.search(/[.,!?] /);
  if (stop >= 0) return [tag.slice(0, stop + 1), tag.slice(stop + 2)];
  const last = tag.lastIndexOf(' ');
  return tag.length > 14 && last > 0 ? [tag.slice(0, last), tag.slice(last + 1)] : [tag];
}

/**
 * Split: who pays what on the next group order once a debt is adjusted in it.
 * No money moves between friends, and nobody's share drops below ₹0.
 */
export function adjustNextOrder(total, members, debt) {
  const each = total / members.length;
  const adj = debt ? Math.min(debt.amt, each) : 0;
  return members.map((id) => {
    const change = !debt ? 0 : id === debt.from ? adj : id === debt.to ? -adj : 0;
    return { id, share: each, change, pays: each + change };
  });
}

// ---------------- Broke Mode ----------------

/**
 * One paid meal a day that never runs ahead of the daily allowance.
 * When a day's money is less than a Potli, a light day pays for a Potli night every fourth day.
 */
export function brokePlan(amount, days, foods, treat) {
  const daily = perDay(amount, days);
  let spent = 0;
  let prev = null;
  const plan = [];
  for (let d = 0; d < days; d++) {
    const avail = daily * (d + 1) - spent;
    const pick = (cap) => {
      const ok = foods.filter((f) => f.price <= cap).sort((a, b) => b.price - a.price);
      const recent = new Set(plan.slice(-3).map((p) => p.food?.id));
      return ok.find((f) => !recent.has(f.id)) || ok.find((f) => f.id !== prev) || ok[0] || null;
    };
    let food = null;
    if (d % 4 === 3 && treat && avail >= treat.price && daily < treat.price) food = treat;
    else if (d % 4 === 2 && treat && daily < treat.price) food = pick(daily * 0.6);
    food = food || pick(avail);
    if (food) spent += food.price;
    prev = food?.id;
    plan.push({ day: d + 1, food });
  }
  return { perDay: daily, plan, spent, left: amount - spent };
}

// ---------------- Potli economics: the team's estimates, from config.json ----------------

export function potliStatus(n, { paysForItself, goodNight, margin }) {
  if (n >= goodNight) return `${margin}% margin`;
  if (n > paysForItself) return `Paid for. ${goodNight - n} more to reach an ${margin}% margin`;
  if (n === paysForItself) return 'Pays for itself';
  return `${paysForItself - n} more to pay for itself`;
}

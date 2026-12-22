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

/** Tonight's Potli for this person, or null. Never relaxes diet or allergies; `had` outlets go last. */
export function matchBag(bags, prefs, had = []) {
  const ok = bags.filter((b) => b.left > 0 && suits(b, prefs));
  const fresh = ok.filter((b) => !had.includes(b.id));
  return fresh.find((b) => b.diet === prefs.diet) || fresh[0] || ok[0] || null;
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
 * Below ₹99 a day, a light day pays for a Potli night every fourth day.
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

export function potliStatus(n, { paysForItself, nearNormalMargin }) {
  if (n >= nearNormalMargin) return 'Near Swiggy’s normal margin';
  if (n > paysForItself) return `Paid for. ${nearNormalMargin - n} more to reach near-normal margin`;
  if (n === paysForItself) return 'Pays for itself';
  return `${paysForItself - n} more to pay for itself`;
}

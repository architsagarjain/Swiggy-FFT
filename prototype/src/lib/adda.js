// ============================================================
// Adda rules: pure functions, no React. Tested in adda.test.mjs
// ============================================================

/** Is this food OK for these preferences? `diet` on food: 'jain' suits everyone. */
export function suits(food, prefs) {
  const diet =
    prefs.diet === 'nonveg' ||
    (prefs.diet === 'veg' && food.diet !== 'nonveg') ||
    food.diet === 'jain';
  return diet && !(food.allergens || []).some((a) => prefs.allergies.includes(a));
}

/** Tonight's bag for this student, or null. Never relaxes diet or allergies. */
export function matchBag(bags, prefs) {
  const ok = bags.filter((b) => b.left > 0 && suits(b, prefs));
  return ok.find((b) => b.diet === prefs.diet) || ok[0] || null;
}

// ---------------- Gang ledger: [{ from, to, amt }], whole rupees ----------------

/** Add a debt, netting it against anything owed the other way. */
export function addDebt(ledger, from, to, amt) {
  if (from === to || amt <= 0) return ledger;
  const rest = ledger.filter((d) => !((d.from === from && d.to === to) || (d.from === to && d.to === from)));
  const cur = ledger.reduce((n, d) => {
    if (d.from === from && d.to === to) return n + d.amt;
    if (d.from === to && d.to === from) return n - d.amt;
    return n;
  }, amt);
  if (cur === 0) return rest;
  return [...rest, cur > 0 ? { from, to, amt: cur } : { from: to, to: from, amt: -cur }];
}

/** One person pays the whole order; everyone else now owes them their share. */
export function payOrder(ledger, payer, shares) {
  return Object.entries(shares).reduce((l, [who, amt]) => addDebt(l, who, payer, amt), ledger);
}

/** Food per person plus delivery split to the rupee. */
export function orderShares(items, members, fee) {
  const base = Math.floor(fee / members.length);
  const extra = fee - base * members.length;
  return Object.fromEntries(
    members.map((m, i) => [
      m,
      (items[m] || []).reduce((a, x) => a + x.price * x.qty, 0) + base + (i < extra ? 1 : 0),
    ]),
  );
}

export function netOwed(ledger, who) {
  return ledger.reduce((n, d) => n + (d.from === who ? d.amt : 0) - (d.to === who ? d.amt : 0), 0);
}

/** Whoever owes the most overall pays next. */
export function nextPayer(ledger, members) {
  return members.reduce((best, m) => (netOwed(ledger, m) > netOwed(ledger, best) ? m : best), members[0]);
}

// ---------------- Broke Mode ----------------

/**
 * One paid meal a day that never runs ahead of the daily allowance.
 * Every four days: two normal meals, one light one, then a ₹99 Dabba night
 * if the savings cover it.
 */
export function brokePlan(amount, days, foods, treat) {
  const perDay = days > 0 ? Math.floor(amount / days) : 0;
  let spent = 0;
  let prev = null;
  const plan = [];
  for (let d = 0; d < days; d++) {
    const avail = perDay * (d + 1) - spent;
    const pick = (cap) => {
      const ok = foods.filter((f) => f.price <= cap).sort((a, b) => b.price - a.price);
      const recent = new Set(plan.slice(-3).map((p) => p.food?.id));
      return ok.find((f) => !recent.has(f.id)) || ok.find((f) => f.id !== prev) || ok[0] || null;
    };
    let food = null;
    if (d % 4 === 3 && treat && avail >= treat.price && perDay < treat.price) food = treat;
    else if (d % 4 === 2 && treat && perDay < treat.price) food = pick(perDay * 0.6);
    food = food || pick(avail);
    if (food) spent += food.price;
    prev = food?.id;
    plan.push({ day: d + 1, food });
  }
  return { perDay, plan, spent, left: amount - spent };
}

// ---------------- Dabba economics (illustrative) ----------------

export const DABBA_ECON = { price: 99, outlet: 62, packPay: 7, route: 480 };

export function dabbaResult(bags, e = DABBA_ECON) {
  const perBag = e.price - e.outlet - e.packPay;
  return { perBag, net: perBag * bags - e.route, breakEven: Math.ceil(e.route / perBag) };
}

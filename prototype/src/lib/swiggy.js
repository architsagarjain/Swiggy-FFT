// Where outlets and menus come from, best source first:
//   live    real Swiggy answers, only when `npm run live` serves this page on the team's laptop
//   saved   real answers kept from an earlier live run (src/data/swiggySaved.json)
//   sample  made-up outlets
// Every result carries its source, and the screen shows it.
import { RESTAURANTS, MENUS } from '../data/mcp/seed/food.js';
import saved from '../data/swiggySaved.json' with { type: 'json' };

const LOCAL = ['localhost'].includes(globalThis.location?.hostname);

async function ask(path, opts) {
  const r = await fetch(path, opts);
  const d = await r.json();
  if (!r.ok) throw Object.assign(new Error(d.error || 'Swiggy could not answer that.'), { status: r.status });
  return d;
}

/** { live, signedIn }: whether the laptop server is running, and signed in. */
export async function liveStatus() {
  if (!LOCAL) return { live: false, signedIn: false };
  try { const s = await ask('/live/status'); return s.live ? s : { live: false, signedIn: false }; } catch { return { live: false, signedIn: false }; }
}
export const saveLive = () => ask('/live/save', { method: 'POST' });

const words = (o, q) => `${o.name} ${o.cuisines.join(' ')}`.toLowerCase().includes(q);

export function savedOutlets(q, data = saved) {
  const all = Object.values(data.searches).flat();
  if (!all.length) return null;
  const hit = data.searches[q] || (q ? all.filter((o) => words(o, q)) : all);
  return [...new Map(hit.map((o) => [o.id, o])).values()];
}
export function sampleOutlets(q) {
  return RESTAURANTS.filter((r) => !q || words(r, q) || (MENUS[r.id] || []).some((s) => s.items.some((i) => i.name.toLowerCase().includes(q))))
    .map((r) => ({ id: r.id, name: r.name, cuisines: r.cuisines, rating: r.rating, area: '', mins: r.etaMins, km: r.distanceKm, image: '', open: true }));
}

export async function findOutlets(query, signedIn) {
  const q = query.trim().toLowerCase();
  if (signedIn) return { source: 'live', list: await ask(`/live/outlets?q=${encodeURIComponent(q)}`) };
  const kept = savedOutlets(q);
  return kept ? { source: 'saved', list: kept } : { source: 'sample', list: sampleOutlets(q) };
}

export async function outletMenu(id, sample, signedIn) {
  if (!sample && signedIn) return { source: 'live', menu: await ask(`/live/menu?id=${encodeURIComponent(id)}`) };
  if (saved.menus[id]) return { source: 'saved', menu: saved.menus[id] };
  return { source: 'sample', menu: (MENUS[id] || []).map((s) => ({ title: s.section, items: s.items.map((i) => ({ id: i.id, name: i.name, price: i.price, veg: i.veg !== false, best: i.bestseller, image: '', stock: true })) })) };
}
export const savedAt = saved.savedAt;

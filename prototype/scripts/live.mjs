// Runs the built prototype on this laptop with real Swiggy search and menus.
//   npm run build && npm run live      then open http://localhost:5190
//
// You sign in on Swiggy's own page. The token stays in this process's memory and
// is gone when it stops. Only two read-only tools can be called: nothing here can
// touch a cart, place an order, or read an address, phone number or order history.
import http from 'node:http';
import crypto from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SAVED = path.join(ROOT, 'src/data/swiggySaved.json');
const PORT = Number(process.env.PORT || 5190);
const HERE = `http://localhost:${PORT}`;
const CALLBACK = `${HERE}/callback`;
const SWIGGY = process.env.SWIGGY_MCP || 'https://mcp.swiggy.com';
/** DLF Cyberpark, Gurugram. Searching by map point means no saved address is ever read. */
const PLACE = { latitude: 28.5023, longitude: 77.0886 };
const TOOLS = new Set(['search_restaurants', 'get_restaurant_menu']);

let token = null;
let session = null;
let login = null;
let rpcId = 0;
const kept = { savedAt: null, searches: {}, menus: {} };

const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

async function startLogin() {
  const r = await post(`${SWIGGY}/auth/register`, {
    client_name: 'Student concept prototype', redirect_uris: [CALLBACK],
    grant_types: ['authorization_code'], response_types: ['code'], token_endpoint_auth_method: 'none',
  });
  if (!r.ok) throw new Error(`Swiggy refused to start a sign-in (${r.status}).`);
  const { client_id } = await r.json();
  const verifier = crypto.randomBytes(32).toString('base64url');
  login = { client_id, verifier, state: crypto.randomBytes(16).toString('hex') };
  const q = new URLSearchParams({
    response_type: 'code', client_id, redirect_uri: CALLBACK, state: login.state, scope: 'mcp:tools',
    code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
  });
  return `${SWIGGY}/auth/authorize?${q}`;
}

async function finishLogin(q) {
  if (!login || q.get('state') !== login.state || !q.get('code')) throw new Error('That sign-in expired. Start again from the app.');
  const { client_id, verifier } = login;
  login = null;
  const r = await post(`${SWIGGY}/auth/token`, { grant_type: 'authorization_code', code: q.get('code'), code_verifier: verifier, redirect_uri: CALLBACK, client_id });
  if (!r.ok) throw new Error(`Swiggy did not complete the sign-in (${r.status}).`);
  token = (await r.json()).access_token;
  session = null;
}

/** One JSON-RPC message over MCP's Streamable HTTP. Replies come as JSON or as an event stream. */
async function rpc(method, params, notify) {
  const id = ++rpcId;
  const r = await fetch(`${SWIGGY}/food`, {
    method: 'POST',
    signal: AbortSignal.timeout(20000),
    headers: {
      Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2025-06-18', ...(session ? { 'Mcp-Session-Id': session } : {}),
    },
    body: JSON.stringify({ jsonrpc: '2.0', method, params, ...(notify ? {} : { id }) }),
  });
  if (r.status === 401 || r.status === 419) { token = null; session = null; throw Object.assign(new Error('Sign in to Swiggy again.'), { status: 401 }); }
  if (r.headers.get('mcp-session-id')) session = r.headers.get('mcp-session-id');
  if (notify) return null;
  const text = await r.text();
  if (!r.ok) throw new Error(`Swiggy answered with an error (${r.status}).`);
  const all = (r.headers.get('content-type') || '').includes('event-stream')
    ? text.split('\n').filter((l) => l.startsWith('data:')).map((l) => { try { return JSON.parse(l.slice(5)); } catch { return null; } })
    : [JSON.parse(text)];
  const m = all.find((x) => x?.id === id);
  if (!m || m.error) throw new Error(m?.error?.message || 'Swiggy sent no answer.');
  return m.result;
}

let ready = null;
async function tool(name, args) {
  if (!TOOLS.has(name)) throw new Error('That tool is not allowed here.');
  if (!token) throw Object.assign(new Error('Not signed in.'), { status: 401 });
  if (!session) {
    ready ||= (async () => {
      await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'student-concept', version: '1.0.0' } });
      await rpc('notifications/initialized', {}, true);
    })().finally(() => { ready = null; });
    await ready;
  }
  const r = await rpc('tools/call', { name, arguments: { ...args, ...PLACE } });
  let d = r.structuredContent;
  if (!d || !Object.keys(d).length) { try { d = JSON.parse(r.content.find((c) => c.type === 'text').text); } catch { d = {}; } }
  if (r.isError || d.success === false) throw new Error(d.error?.message || 'Swiggy could not answer that.');
  return d.data || d;
}

/** Keep only what the screens show. */
const outlet = (r) => ({
  id: String(r.id), name: r.name, cuisines: (r.cuisines || []).slice(0, 3), rating: r.avgRating ?? null, area: r.areaName || '',
  mins: r.deliveryTimeMinutes ?? null, km: r.distanceKm ?? null, image: r.imageUrl || '', open: !r.availabilityStatus || r.availabilityStatus === 'OPEN',
});
const dish = (i) => ({ id: String(i.id), name: i.name, price: i.price ?? null, veg: i.isVeg ?? null, best: Boolean(i.isBestseller), image: i.imageUrl || '', stock: i.inStock !== 0 && i.inStock !== false });

const API = {
  'GET /live/status': async () => ({ live: true, signedIn: Boolean(token), kept: Object.keys(kept.searches).length }),
  'GET /live/outlets': async (q) => {
    const query = (q.get('q') || '').trim().slice(0, 60) || 'bakery';
    const d = await tool('search_restaurants', { query });
    const list = (d.restaurants || []).filter((r) => r.id && r.name).map(outlet).slice(0, 20);
    kept.searches[query.toLowerCase()] = list;
    return list;
  },
  'GET /live/menu': async (q) => {
    const id = (q.get('id') || '').slice(0, 40);
    const d = await tool('get_restaurant_menu', { restaurantId: id, pageSize: 5 });
    const secs = (d.categories || []).flatMap((c) => (c.subcategories ? c.subcategories : [c]))
      .map((c) => ({ title: c.title, items: (c.items || []).filter((i) => i.name).map(dish) })).filter((c) => c.items.length);
    kept.menus[id] = secs;
    return secs;
  },
  'POST /live/save': async () => {
    if (!Object.keys(kept.searches).length) throw new Error('Search for something first.');
    kept.savedAt = new Date().toISOString().slice(0, 10);
    await writeFile(SAVED, `${JSON.stringify(kept, null, 1)}\n`);
    return { savedAt: kept.savedAt, searches: Object.keys(kept.searches).length, menus: Object.keys(kept.menus).length };
  },
};

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

const server = http.createServer(async (req, res) => {
  const say = (code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(type === 'application/json' ? JSON.stringify(body) : body); };
  const page = (msg) => say(400, `<p style="font:18px system-ui;padding:40px">${msg.replace(/[<>&]/g, '')} <a href="/">Back to the app</a></p>`, TYPES['.html']);
  // Only this laptop's own page may talk to us.
  if (req.headers.host !== `localhost:${PORT}` || (req.headers.origin && req.headers.origin !== HERE)) return say(403, { error: `Open ${HERE}` });
  const url = new URL(req.url, HERE);
  try {
    if (url.pathname === '/live/login') { res.writeHead(302, { Location: await startLogin() }); return res.end(); }
    if (url.pathname === '/callback') { await finishLogin(url.searchParams); res.writeHead(302, { Location: '/?student&near' }); return res.end(); }
  } catch (e) { return page(e.message); }
  const api = API[`${req.method} ${url.pathname}`];
  if (api) {
    try { return say(200, await api(url.searchParams)); } catch (e) { return say(e.status || 502, { error: e.name === 'TimeoutError' ? 'Swiggy took too long.' : e.message }); }
  }
  const file = path.join(DIST, path.normalize(decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)));
  if (req.method !== 'GET' || !file.startsWith(DIST + path.sep)) return say(404, { error: 'Not found' });
  try { return say(200, await readFile(file), TYPES[path.extname(file)] || 'application/octet-stream'); } catch { return say(404, 'Not found. Run "npm run build" first.', 'text/plain'); }
});
server.listen(PORT, '127.0.0.1', () => console.log(`\n  Open ${HERE} and press "Sign in to Swiggy" on Near you.\n  Press Ctrl+C to stop. That also forgets the sign-in.\n`));

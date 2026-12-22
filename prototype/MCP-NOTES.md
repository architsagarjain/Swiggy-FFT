# Swiggy MCP — what this prototype uses, and what it asks for

The prototype scoring criteria include *"use of the available Swiggy MCP
capabilities"*. This file lists what exists today
and what is proposed.

---

## 1. Was a Swiggy MCP server actually connected?

**No.** No Swiggy MCP server was configured in the session that built this, and
production access to `mcp.swiggy.com` is invite-based. So the prototype ships
**MCP-ready in seed mode**: it calls the real tool names with the real request
shapes, through a real client, and resolves them against local fixtures behind
a realistic 220–560 ms latency.

That was a deliberate choice, not only a constraint. Two of the live tools —
`place_food_order` and Instamart `checkout` — place **real, non-cancellable
orders**, and none of the three servers exposes a cancel tool. A demo that can
place a real biryani order at a judge's address is not a demo worth having.
Both are flagged `guard: true` in the catalogue and hard-blocked unless
`allowWriteTools` is switched on.

---

## 2. Going live

One edit, in `src/data/mcp/client.js`:

```js
export const MCP_CONFIG = {
  mode: 'live',              // was 'seed'
  accessToken: '<bearer>',
  allowWriteTools: false,    // leave false unless you mean to place real orders
  latency: [220, 560],
};
```

`mode: 'live'` posts Streamable-HTTP JSON-RPC to
`https://mcp.swiggy.com/{food,im,dineout}` with `Authorization: Bearer …`.
Anything not in the live catalogue keeps resolving from seed, so the campus
layer carries on working while the Swiggy-side reads come from production.

To get a token, Swiggy's Builders Club flow is OAuth 2.1 with PKCE and dynamic
client registration — `POST /auth/register`, `GET /auth/authorize`,
`POST /auth/token`, scopes `mcp:tools mcp:resources mcp:prompts`. Access tokens
last 5 days, refresh tokens 30. The easy route is to let an MCP client do it:

```
npx mcp-remote https://mcp.swiggy.com/food
npx mcp-remote https://mcp.swiggy.com/im
npx mcp-remote https://mcp.swiggy.com/dineout
```

Note the Instamart server is `/im`, not `/instamart`.

---

## 3. LIVE TODAY — 33 real Swiggy MCP tools, wired to screens

### `food` (19)

| Tool | Where the prototype calls it |
| --- | --- |
| `search_restaurants` | Food home listing, campus filters |
| `get_restaurant_menu` | Restaurant page |
| `search_menu` | Search within a restaurant |
| `get_addresses` / `create_address` | Drop-point picker — Batch Points are addresses |
| `get_food_cart` / `update_food_cart` / `flush_food_cart` | Cart |
| `fetch_food_coupons` / `apply_food_coupon` | Campus offers |
| `get_payment_options` | Payment sheet |
| `place_food_order` | Payment — **blocked by the prototype guard** |
| `confirm_order` | Post-authorisation confirm |
| `check_payment_status` | UPI processing screen |
| `track_food_order` / `get_food_delivery_status` | Tracking screen |
| `get_food_orders` / `get_food_order_details` | Orders list and detail |
| `report_error` | Error states |

### `im` — Instamart (13)

`search_products`, `your_go_to_items`, `get_cart`, `update_cart`, `clear_cart`,
`checkout` (**guarded**), `get_payment_options`, `confirm_order`,
`check_payment_status`, `track_order`, `get_delivery_status`, `get_orders`,
`report_error`, plus the shared address tools.

Used by the Instamart home, category grid, go-to items, Flash Surplus and the
Instamart Batch strip.

### `dineout` (7 of 11 used)

`search_restaurants_dineout`, `get_restaurant_details`, `get_available_slots`,
`create_cart`, `book_table`, `get_booking_status`, `get_payment_options`.

Used by the Dineout list, the venue page and the whole Spaces booking flow —
Spaces is the one new feature that needs **no new Swiggy tool at all**. It is
Dineout's existing table-booking surface, pointed at the 3–7 PM dead zone.

---

## 4. PROPOSED — tools the campus layer needs

These do not exist. They are the ask, and the prototype shows exactly what
each one would return.

### Batch

| Tool | Returns |
| --- | --- |
| `batch.search_open` | Open Batches for a vertical / outlet / drop point |
| `batch.quote_fee` | Fee for a given order count, with the next tier and the guardrail floor |
| `batch.decide` | The rule book — Tag-Along, join, start, or solo, **with the reason string** |
| `batch.join` / `batch.leave` | Join or leave before lock |
| `batch.tag_along_accept` | Accept a 3-minute instant match |

`batch.decide` is the important one. Everything else is plumbing; this is the
piece that turns "wait a bit and save money" into a decision a user can see the
reasoning for.

### Ahead

`ahead.get_week`, `ahead.plan_week` — read and write a week of pre-booked
meals mapped onto scheduled Batch drops.

### Below-retail supply

`surplus.list_bulk_unlocks`, `surplus.list_flash`,
`surplus.join_unlock` — brand-funded hostel
unlocks, dark-store flash surplus with best-before.

### Spaces

`spaces.search`, `spaces.hold_table` — thin wrappers over Dineout that add
verified Wi-Fi speed, socket coverage, noise level and the off-peak window.

### Campus

`campus.verify_student`, `campus.geofence` — college-domain verification and
the approved Batch Point set for a campus. Both are prerequisites for
everything else: no verification, no student mode.

# Swiggy MCP — what this prototype uses, and what it asks for

The prototype scoring criteria include *"use of the available Swiggy MCP
capabilities"*. This file lists what exists today
and what is proposed.

---

## 1. What is connected

Outlet search and menus can run on live Swiggy data, on a laptop, through
`scripts/live.mjs`. It signs in with OAuth 2.1 and PKCE and calls two read-only
Food tools:

| Tool | Used for |
| --- | --- |
| `search_restaurants` | The list on Near you |
| `get_restaurant_menu` | The menu, and “Order again” |

Results are always labelled. With no sign-in the app falls back to results saved
from an earlier live run, and then to made-up outlets.

**Not called:** `place_food_order` and every cart tool. Orders are real and there
is no cancel tool, so the server refuses any tool outside the two above.
`get_addresses` isn’t needed either: searching by map point keeps a team member’s
home address off the screen.

**Tested against a stand-in server, not Swiggy itself,** because signing in needs
a person’s phone number.

---

## 2. Going live on the public link

Swiggy checks the address people return to after signing in. `localhost` works
for testing. A public site has to be approved by Swiggy first, and needs a small
server to hold the sign-in.

The rest of the app (carts, tracking, Instamart, Dineout) uses the real tool names
against local sample data in `src/data/mcp/`.

---

## 3. Real Swiggy tools the sample screens are modelled on

These tools exist, but apart from the two in section 1 the prototype answers them
from local sample data.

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

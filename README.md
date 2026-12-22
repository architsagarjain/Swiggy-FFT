# Mahina, for Food for Thought 2.0

**Small money. Full month.** One gift-tagged food bundle, the Potli, that a student can buy, save for, settle with or send. A clickable prototype inside a Swiggy-style app, set at Masters’ Union, DLF Cyberpark, Gurugram.

Student concept, not an official Swiggy product.

**Open it:** https://architsagarjain.github.io/Swiggy-FFT/

<img src="docs/screenshots/01-desktop.jpg" alt="Mahina home in a phone frame, with the guided tour beside it" width="880" />

## One Potli, four ways to get it

A Potli is ₹99 of dry bakery food made today, worth ₹200 or more. You see a clue, the allergens, and the made-at and eat-by times. You don’t see what it is until you untie it.

| | How it works | Its tag |
| --- | --- | --- |
| **Buy** | Get one tonight, or one every week | Just for you |
| **Save** | ₹1,500 for 15 days is ₹100 a day. Put ₹25 aside four times and the Gullak pays for one | From you, on Day 5 |
| **Settle** | Riya owes Aman ₹100, so Riya sends a Potli instead of money | From Riya. We’re even. |
| **Send** | To a friend, or ask home for one. A parent sees that Potli and nothing else | From Ma. Eat well. |

| Four buttons | Settle | Save |
| :---: | :---: | :---: |
| <img src="docs/screenshots/02-home.jpg" width="240" alt="Mahina home with Buy, Save, Settle and Send" /> | <img src="docs/screenshots/03-settle.jpg" width="240" alt="A Potli tagged From Riya, we’re even" /> | <img src="docs/screenshots/04-save.jpg" width="240" alt="₹100 a day and a full Gullak" /> |
| **Buy** | **The opening** | **From home** |
| <img src="docs/screenshots/05-buy.jpg" width="240" alt="Potli card with clue, allergens and times" /> | <img src="docs/screenshots/06-open.jpg" width="240" alt="The opened Potli and the outlet that made it" /> | <img src="docs/screenshots/07-home.jpg" width="240" alt="A Potli tagged From Ma, eat well" /> |

The outlet, rider and Swiggy screens are under **Account → Behind the scenes**. **Plan** reads classes from a sample calendar and times lunches for the breaks.

## What’s real and what isn’t

Every screen says **LIVE**, **SAVED SWIGGY DATA** or **SIMULATED** at the top.

| | |
| --- | --- |
| **Can be live** | Outlet search and menus on Near you, on the team’s laptop only (below) |
| **Always simulated** | Potlis, the Gullak, settling, gifts from home, the gate pickup, payments, student verification, the QR camera, and all prices and sales figures |
| **Our estimates** | A night pays for itself at 23 Potlis, and matches Swiggy’s normal food margin at about 40 |

## Turn on live search, for the recording

Swiggy only lets approved websites sign people in, and `localhost` is allowed for testing. So live search runs on a laptop, not on the public link. You need [Node 20.10 or newer](https://nodejs.org/).

```bash
cd prototype
npm install
npm run build
npm run live
```

1. Open http://localhost:5190, turn on Mahina and go to **Near you**.
2. Press **Sign in to Swiggy** and use your own number on Swiggy’s page. Never share the code.
3. Search. The label turns to **LIVE**.
4. Open the outlet you’ll show, then go back and press **Demo: save these as a backup**. Run `npm run build` again and the same results work without a sign-in, labelled **SAVED SWIGGY DATA**.

It can call only two Swiggy tools, `search_restaurants` and `get_restaurant_menu`. It can’t open a cart, place an order or read your saved addresses. It searches around a fixed point at Cyberpark. The sign-in is kept in memory and forgotten when you stop it.

## Demo links

| Link | Opens |
| --- | --- |
| [`?mahina`](https://architsagarjain.github.io/Swiggy-FFT/docs/?mahina) | The four buttons, already set up |
| [`?mahina&near`](https://architsagarjain.github.io/Swiggy-FFT/docs/?mahina&near) | Near you |
| [`?home=Riya`](https://architsagarjain.github.io/Swiggy-FFT/docs/?home=Riya) | The page a parent sees |
| [`?gang=4K7P`](https://architsagarjain.github.io/Swiggy-FFT/docs/?gang=4K7P) | Join a shared cart |
| [`?skipIntro`](https://architsagarjain.github.io/Swiggy-FFT/docs/?skipIntro) | The normal home, without the intro |

## Turn on real Google Calendar

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and enable the **Google Calendar API**.
2. Set up the OAuth consent screen with the scope `calendar.events.readonly`, and add yourself as a test user.
3. Create an OAuth client ID of type **Web application** with the authorised JavaScript origin `https://architsagarjain.github.io`.
4. Build with it: `VITE_GOOGLE_CLIENT_ID=<your id> npm run build`

A client ID is public by design, and there is no client secret here. The app asks for read-only access and never stores the token or the events.

## Run it

```bash
cd prototype
npm install
npm run dev
npm test
```

To update the live site, run `npm run build`, copy `prototype/dist/` into `docs/`, and push to `main`.

| Path | What’s in it |
| --- | --- |
| `prototype/src/lib/` | Rules, with tests in `prototype/scripts/`: calendar, Potli matching, settling up, Batch and pricing |
| `prototype/src/screens/` | Screens, with student mode in `adda/` and `Plan.jsx` |
| `prototype/src/shell/CoachSteps.js` | The guided tour, in six chapters |
| `prototype/scripts/live.mjs` | Live Swiggy search for a laptop |
| `docs/` | The built site that GitHub Pages serves |

The type is [Figtree](https://github.com/erikdkennedy/figtree) (open licence), a close match for Gilroy, the licensed font on Swiggy’s corporate site.

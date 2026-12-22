# Swiggy Student Mode, for Food for Thought 2.0

**Small money. Full month.** One name-tagged food bundle, the Potli, that a student can buy, save for or be sent, and a split that settles itself. A clickable prototype inside a Swiggy-style app, set at Masters’ Union, DLF Cyberpark, Gurugram.

Student concept, not an official Swiggy product.

**Open it:** https://architsagarjain.github.io/Swiggy-FFT/

<img src="docs/screenshots/01-desktop.jpg" alt="Student Mode home in a phone frame, with the guided tour beside it" width="880" />

## One Potli, three ways to get it

A Potli is ₹99 of dry bakery food made today, worth ₹200 or more. You see the diet, allergens, made-at and eat-by times, and the shop’s rating and distance. You don’t see what it is until you untie it.

| | How it works | Its tag |
| --- | --- | --- |
| **Buy** | ₹99 + ₹4.95 GST = ₹103.95, collected at the campus gate | From your neighbourhood |
| **Save** | Four savings of ₹25 cover the ₹99, and ₹3.95 is left for GST. Cancel any time for a refund | From you |
| **Send** | Ask home for one. A parent in any city sees that Potli and nothing else, and you choose to accept it | From Ma. Eat well. |

**Split** is separate, and isn’t a Potli. Riya owes Aman ₹100, and pays by UPI or adjusts it in the next group order: ₹200 + ₹0 + ₹100 + ₹100 = ₹400.

| Home | Split | Save |
| :---: | :---: | :---: |
| <img src="docs/screenshots/02-home.jpg" width="240" alt="Student Mode home with Buy, Save, Send and Split" /> | <img src="docs/screenshots/03-split.jpg" width="240" alt="The next order: Riya pays ₹200, Aman pays ₹0" /> | <img src="docs/screenshots/04-save.jpg" width="240" alt="₹100 a day, and four savings of ₹25" /> |
| **Buy** | **The opening** | **From home** |
| <img src="docs/screenshots/05-buy.jpg" width="240" alt="Potli card with clue, diet, allergens and times" /> | <img src="docs/screenshots/06-open.jpg" width="240" alt="The opened Potli and its name tag" /> | <img src="docs/screenshots/07-home.jpg" width="240" alt="A Potli tagged From Ma, eat well" /> |

The outlet, rider and Swiggy screens are under **Account → Behind the scenes**. Every price and estimate comes from [`config.json`](prototype/src/data/config.json).

## What’s real and what isn’t

Every screen says **LIVE**, **SAVED** with its date, or **SIMULATED** at the top.

| | |
| --- | --- |
| **Can be live** | Outlet search and menus on Near you, on the team’s laptop only (below) |
| **Always simulated** | Potlis, Save, Send, Split, the gate pickup, payments, student verification, the QR camera, and all prices and sales figures |
| **Our estimates** | A night pays for itself at 23 Potlis, and is near Swiggy’s normal food margin at 40 |
| **Not known yet** | Buyers and repeat rates. The Swiggy screen lists what a pilot would measure |

## Turn on live search, for the recording

Swiggy only lets approved websites sign people in, and `localhost` is allowed for testing. So live search runs on a laptop, not on the public link. You need [Node 20.10 or newer](https://nodejs.org/).

```bash
cd prototype
npm install
npm run build
npm run live
```

1. Open http://localhost:5190, turn on Student Mode and go to **Near you**.
2. Press **Sign in to Swiggy** and use your own number on Swiggy’s page. Never share the code.
3. Search. The label turns to **LIVE**.
4. Open the outlet you’ll show, then go back and press **Demo: save these as a backup**. Run `npm run build` again and the same results work without a sign-in, labelled **SAVED** with the date.

It can call only two Swiggy tools, `search_restaurants` and `get_restaurant_menu`. It can’t open a cart, place an order or read your saved addresses. It searches around a fixed point at Cyberpark. The sign-in is kept in memory and forgotten when you stop it.

## Demo links

| Link | Opens |
| --- | --- |
| [`?student`](https://architsagarjain.github.io/Swiggy-FFT/docs/?student) | Student Mode, already set up |
| [`?video`](https://architsagarjain.github.io/Swiggy-FFT/docs/?video) | Video mode, which plays the two-minute video by itself |
| [`?student&near`](https://architsagarjain.github.io/Swiggy-FFT/docs/?student&near) | Near you |
| [`?home=Riya`](https://architsagarjain.github.io/Swiggy-FFT/docs/?home=Riya) | The page a parent sees |
| [`?skipIntro`](https://architsagarjain.github.io/Swiggy-FFT/docs/?skipIntro) | The normal home, without the intro |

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
| `prototype/src/lib/` | Rules, with tests in `prototype/scripts/`: Potli matching, splitting a bill, Batch and pricing |
| `prototype/src/screens/` | Screens, with Student Mode in `adda/` |
| `prototype/src/shell/CoachSteps.js` | The guided tour, in six chapters |
| `prototype/src/shell/VideoMode.jsx` | Video mode and its timings |
| `prototype/src/intro/` | The intro, and `sound.js` with its sound cues |
| `prototype/scripts/live.mjs` | Live Swiggy search for a laptop |
| `docs/` | The built site that GitHub Pages serves |

The type is [Figtree](https://github.com/erikdkennedy/figtree) (open licence), a close match for Gilroy, the licensed font on Swiggy’s corporate site.

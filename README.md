# Swiggy Student Mode, for Food for Thought 2.0

**One switch in Swiggy, four fixes.** Student Mode helps a hostel student eat well till the 30th, and every fix ends in an order. A clickable prototype inside a Swiggy-style app, set at Masters’ Union, DLF Cyberpark, Gurugram.

Student concept, not an official Swiggy product.

**Open it:** https://architsagarjain.github.io/Swiggy-FFT/

<img src="docs/screenshots/01-desktop.jpg" alt="Student Mode home in a phone frame, with the guided tour beside it" width="880" />

## Four fixes

Riya is 19, from Kolkata, and lives in a hostel. It’s the 15th, with ₹1,500 left and 15 days to eat.

| | What it does | In Riya’s month |
| --- | --- | --- |
| **Gullak** | Sets aside ₹25 an order early in the month, for when money is tight | Day 16: ₹100 from four orders pays for tonight’s dinner |
| **Split** | Shows who owes whom. Ask by UPI, or adjust in the next group order | Day 18: Aman owes ₹100, so this time Aman pays ₹200, Riya pays ₹0, and they’re square |
| **Potli** | A surprise meal from a shop near campus, brought to the hostel gate | Day 21: ₹119 + ₹5.95 GST = ₹124.95, worth ₹200 or more |
| **Khana Khaya?** | A parent in any city picks and pays for one dinner, and sees nothing else | Day 24: Ma pays from Kolkata |

On day 30 she goes back to the Potli’s shop and orders at full price.

**AI picks the surprise.** Diet and allergies are fixed rules and are never relaxed. After that come shops she hasn’t tried, then her ratings. In this prototype a simple, tested rule stands in for the AI (`pickPotli` in `prototype/src/lib/adda.js`). Before paying, she sees veg or non-veg, the allergens, when it was made and the shop’s rating. She doesn’t see what it is.

| Home | Gullak | Split |
| :---: | :---: | :---: |
| <img src="docs/screenshots/02-home.jpg" width="240" alt="Student Mode home: Potli, Gullak, Split and Khana Khaya?" /> | <img src="docs/screenshots/03-gullak.jpg" width="240" alt="The Gullak jar with ₹100 set aside" /> | <img src="docs/screenshots/04-split.jpg" width="240" alt="The next order: Riya pays ₹200, Aman pays ₹0" /> |
| **Potli** | **The opening** | **Khana Khaya?** |
| <img src="docs/screenshots/05-potli.jpg" width="240" alt="Potli card with how it was picked and the safety details" /> | <img src="docs/screenshots/06-open.jpg" width="240" alt="The opened Potli with a roll, fries and gulab jamun" /> | <img src="docs/screenshots/07-khana.jpg" width="240" alt="Riya’s chat with Ma, who paid for dinner" /> |

The shop, AI, rider and Swiggy screens are under **Account → Behind the scenes**. Every price and estimate comes from [`config.json`](prototype/src/data/config.json).

## What’s real and what isn’t

Every screen says **LIVE**, **SAVED** with its date, or **SIMULATED** at the top.

| | |
| --- | --- |
| **Can be live** | Outlet search and menus on Near you, on the team’s laptop only (below) |
| **Always simulated** | Gullak, Split, Potlis, the AI pick, Khana Khaya?, the gate pickup, payments, student verification, the QR camera, and all prices and sales figures |
| **Our estimates** | A night pays for itself at 20 Potlis. At 40 the margin is 8.6%, against a Swiggy food average of 7.7% |
| **Not known yet** | Buyers and repeat rates. The Swiggy screen shows the pilot’s go or stop targets, not results |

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
| `prototype/src/shell/CoachSteps.js` | The guided tour, in seven chapters |
| `prototype/src/shell/VideoMode.jsx` | Video mode and its timings |
| `prototype/src/intro/` | The intro, and `sound.js` with its sound cues |
| `prototype/scripts/live.mjs` | Live Swiggy search for a laptop |
| `docs/` | The built site that GitHub Pages serves |

The type is [Figtree](https://github.com/erikdkennedy/figtree) (open licence), a close match for Gilroy, the licensed font on Swiggy’s corporate site.

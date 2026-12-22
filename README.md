# Swiggy student mode, for Food for Thought 2.0

A clickable prototype of Swiggy for students, set at Masters’ Union, DLF Cyberpark, Gurugram.

**Live:** https://architsagarjain.github.io/Swiggy-FFT/

<img src="docs/screenshots/01-desktop.jpg" alt="Student home in a phone frame, with the guided tour beside it" width="880" />

## What it does

Flip **Adda** at the top of the normal Swiggy home. Setup is one screen, and everything a student needs sits behind four tabs.

| Tab | What’s there |
| --- | --- |
| **Home** | Tonight’s Surprise Dabba, the next lunch between classes, order again, and links to Local picks, Group deals and Study spots |
| **Plan** | Reads classes from Google Calendar and times each lunch for a break. Pay once for the week at 12% off |
| **Gang** | One shared cart, joined by link or QR, with a running tally of who owes whom |
| **Money** | Gullak, Broke Mode and Ask home |

In the cart, the cheapest shared delivery (**Batch**) is already chosen. Ordering alone is one tap away. The outlet, rider and Swiggy screens are under **Account → Behind the scenes**.

| Set up once | Student home | Plan |
| :---: | :---: | :---: |
| <img src="docs/screenshots/02-setup.jpg" width="240" alt="One-screen setup" /> | <img src="docs/screenshots/03-home.jpg" width="240" alt="Student home" /> | <img src="docs/screenshots/04-plan.jpg" width="240" alt="Lunches placed between classes" /> |
| **Cart** | **Surprise Dabba** | **Gang** |
| <img src="docs/screenshots/05-cart.jpg" width="240" alt="Cart with Batch delivery chosen" /> | <img src="docs/screenshots/06-dabba.jpg" width="240" alt="Dabba opened, showing the outlet and food" /> | <img src="docs/screenshots/07-gang.jpg" width="240" alt="Shared cart with four people" /> |

## Demo links

| Link | Opens |
| --- | --- |
| [`?adda`](https://architsagarjain.github.io/Swiggy-FFT/docs/?adda) | Student home, already set up |
| [`?gang=4K7P`](https://architsagarjain.github.io/Swiggy-FFT/docs/?gang=4K7P) | Join a Gang |
| [`?khana=d-th3&from=Aarav`](https://architsagarjain.github.io/Swiggy-FFT/docs/?khana=d-th3&from=Aarav) | The page a parent sees |
| [`?skipIntro`](https://architsagarjain.github.io/Swiggy-FFT/docs/?skipIntro) | The normal Swiggy home, without the intro |

## What is simulated

Student verification, payments, friends joining, the QR camera, and all prices and figures. The hostels, the pickup point “Cyberpark Gate” and the class names are samples. The calendar reads a sample week until a Google client ID is added.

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
| `prototype/src/lib/` | Rules, with tests in `prototype/scripts/`: calendar, Dabba matching, Gang tally, Batch and pricing |
| `prototype/src/screens/` | Screens, with student mode in `adda/` and `Plan.jsx` |
| `prototype/src/shell/CoachSteps.js` | The guided tour, in five chapters |
| `docs/` | The built site that GitHub Pages serves |

The type is [Figtree](https://github.com/erikdkennedy/figtree) (open licence), a close match for Gilroy, the licensed font on Swiggy’s corporate site.

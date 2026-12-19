# For the judges

**Jani** — pooled, direct Ramadan date orders from named Liwa (Al Dhafra) farms.

- **Live MVP:** https://mahnouraslam.github.io/Jani-Liwa-iftar-pledge/
- **Demo video:** see `DEMO.md`
- **Pitch deck:** `Jani_Tatweer_Pitch_Deck.pdf`

## What works today (live)

- Full bilingual (Arabic/English, RTL) web app, served statically on GitHub Pages.
- **Buyer flow:** pool picker with live % full; AI order reader; kg estimator; pledge form; non-binding pledge; shareable pledge code; "your order completes this pool" hint.
- **Pooling logic:** pledges combine per farm/variety lot up to the farm minimum; whole-pledge capacity handling; eligibility by the buyer's maximum price.
- **Farmer flow:** pooled demand, "who wants what", price/packing/fixed-cost calculator, 5% fee, suggested 30% deposit, and accept / revise / decline.
- **AI order reader:** a Cloudflare Worker (`app/api/parse-worker.js`) sends a pasted order to **Google Gemini** and returns only validated fields. The API key is a Worker secret. If the Worker isn't reachable, the app falls back to simple keyword rules and shows "AI not connected", so it never claims AI when AI didn't run.
- **Team tools:** pool pledge codes from other phones; tester notes; JSON export; Demo/Local datasets.

## What is sample / simulated (labelled in-app)

- Farm names, per-kg prices, minimum lots, and demo pledges are **sample data**, labelled "Sample pools / placeholders" on the page.
- No real Al Dhafra farm has confirmed a quote; **no payments** are processed.

## How it works (data flow)

```
Buyer (browser)
  │  paste order text
  ▼
AI order reader  ──►  Cloudflare Worker  ──►  Google Gemini
  │  validated fields (people, kg, variety, type, date)        │
  ◄──────────────────────── validated fields only ────────────┘
  │  pledge {lot, kg, maxPrice, by, type}
  ▼
Pooling (app/src/domain.js)  ── pledges pooled per lot until farm minimum
  │                              economics: revenue − 5% fee − packing − fixed
  ▼
Farmer view  ── accept / revise price / decline
State: browser localStorage (demo vs local datasets); cross-phone pooling via short pledge codes (no backend DB).
```

## How to run

```sh
cd app
npm ci
npm test            # unit tests: pooling economics + AI-parser validation
npm run test:sites  # static-site build tests
npm run build       # outputs app/dist/client (what GitHub Pages serves)
npm run dev         # local dev server
```

The AI reader needs a deployed Worker: set the GitHub Actions variable `PARSE_URL` to the Worker URL (`app/api/parse-worker.js`, deployed with `wrangler`; `GEMINI_API_KEY` as a Worker secret). Without it, the keyword fallback runs.

## Novelty (where to look)

- **Named-farm, Ramadan, institutional demand pooling** — small buyers' orders combine to clear a farm's minimum, at a fixed quoted price, not an auction. See `app/src/domain.js` (`economics`, lot pooling) and the Buyer pool status in `app/src/App.jsx`.
- **AI order reader** that turns an Arabic/English WhatsApp message into a structured pledge — `app/api/parse-worker.js` and `app/src/parse.js`.
- **Different from eZad** (UAE's existing wholesale date auction): see README and pitch deck slide 6.

## Evidence (real users)

See `evidence/tests.md` and `evidence/stalls/`. On 19 Dec 2026 we tested at Al Aweer market with 3 real date sellers: none could name an individual farm, none sourced from Al Dhafra, two quoted AED 10/kg, and all liked the pooled-order concept. This confirmed the farm-identity gap and set our sample price. These are market sellers, not Al Dhafra farmers; a real farm quote is the stated next step.

## AI tools used

Claude (Anthropic) — research, code, tests, docs, demo assets. Google Gemini — in-app AI order reader. ElevenLabs — demo voiceover. Google Veo/Flow — demo b-roll.

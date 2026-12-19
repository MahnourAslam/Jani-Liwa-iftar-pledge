# Jani (جني)

**Ramadan dates, straight from a named Liwa farm.**

Team mNm · Tatweer Hackathon Edition 2 · Track 2: Community ("From visitors to opportunity") · Al Dhafra, UAE

- **Live MVP:** https://mahnouraslam.github.io/Jani-Liwa-iftar-pledge/
- **Demo video (≤3 min):** see `DEMO.md` / link below
- **Pitch deck (8 slides):** `Jani_Tatweer_Pitch_Deck.pdf`
- **For judges:** `JUDGES.md`

---

## The problem

Al Dhafra grows some of the UAE's finest dates, but most are sold **in bulk to factories and distributors for a few dirhams a kilo**. In that chain the dates are blended into unbranded, graded stock, so **the farm's name — and its fair price — disappear**. Small institutional buyers (offices, mosques, clubs, caterers) who want dates for Ramadan have no easy way to buy directly from a named farm, and a single small order is usually too small for a farm to pack and deliver.

On 19 Dec 2026 we tested this at Al Aweer market (Dubai Central Fruit & Vegetable Market) with **3 real date sellers**: none could name an individual farm, none sourced from Al Dhafra, and all bought through factories/suppliers.

## The solution

Jani lets Ramadan buyers **pledge** dates from a **named Liwa farm**, and **pools** small orders until the farm's minimum lot is reached.

- **Buyer:** paste a WhatsApp-style order; an **AI reader (Google Gemini)** fills the pledge form in Arabic or English. Pledge a quantity at a maximum price. No payment is taken. A short code lets orders from other phones join the same pool.
- **Pooling:** many small pledges combine into one order a farm will fulfil; a progress bar shows how close a pool is to the farm's minimum.
- **Farmer:** sees pooled demand and exactly what they keep after a 5% fee, packing and delivery, then **accepts, revises the price, or declines**.
- **Bilingual:** full Arabic and English, right-to-left.

## Try it

Open the live link above. In the app:
1. **Buyer tab:** paste "Our mosque needs dates for 300 people for iftar, about 150 kg Khalas", press **Fill the form** (shows "Read by AI" when the AI reader is connected), then submit a pledge.
2. **Farmer tab:** see the pooled demand and the farmer's net, then **Accept lot**.
3. **Impact tab:** metrics, pool pledge codes, tester notes, and the **Demo / Local** dataset switch.

Run locally:
```sh
cd app
npm ci
npm test        # domain + AI-parser unit tests
npm run dev
```

## What is real, and what is sample

- **Live:** the whole web app, the pooling and farmer-economics logic, the pledge-code pooling, and the **AI order reader** (Google Gemini via a Cloudflare Worker; the API key is a Worker secret, never in the site).
- **Sample / placeholder (clearly labelled in-app):** the farm names, the per-kg prices, the minimum lots, and the demo pledges (synthetic). Prices are anchored to published UAE retail figures and to two AED 10/kg quotes from our market visit. No real Al Dhafra farm has confirmed a quote yet, and **no payments are taken**.

## What already exists, and how Jani differs

The UAE already has **eZad** (Al Foah / ADAFSA / Agthia), a B2B online **auction** marketplace connecting farmers to **wholesale buyers who buy in tonnes**, for dates above the subsidy ceiling. Jani serves the segment underneath it: **small institutional Ramadan buyers** whose individual orders are too small for a tonnes-based auction, **pooled** at a fixed quoted price, from a **named** farm. (See pitch deck slide 6.)

## AI tools used

- **Claude (Anthropic)** — research, code, tests, documentation, demo assets.
- **Google Gemini** — the in-app AI order reader (`app/api/parse-worker.js`).
- **ElevenLabs** — the demo-video voiceover.
- **Google Veo / Flow** — cinematic b-roll clips in the demo video.

## Changes since Milestone 3

- Renamed and rebranded to **Jani** (new logo, Arabic + English wordmark).
- Added the **AI order reader** (Gemini) with a keyword fallback.
- Made pooling visible: **% full** per pool, pool picker, and a live "your order completes this pool" hint.
- Prices updated to **AED 10/kg** from the 19 Dec market visit; clearer "sample" labelling.
- Clearer **Buyer / Farmer** views with confirmation feedback; "Your pledges this session" list.
- Added `evidence/` (3 real sellers + stall photos), this README, `JUDGES.md`, and the pitch deck.

## Team

mNm — Mahnoor Aslam, Nuha Aburamadan, Samira AlSaqqa, Lilian Yousef Hassan.

Submission is in English and open-sourced. No personal data of testers is stored (roles only).

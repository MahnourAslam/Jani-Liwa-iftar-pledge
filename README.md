# Liwa Iftar Pledge

Tatweer Hackathon 2026 · Track 2 Community · Al Dhafra, UAE · Team mNm

(Evolved from our earlier Dhafra Harvest prototype, same repository.)

## Problem

Al Dhafra date farmers sell a large share of their crop in short festival windows or in bulk to traders and auctions. Ramadan is the biggest date-buying moment of the year, yet small farms have no easy way to reach organisations that buy in bulk: offices giving staff gifts, mosque and charity iftars, university clubs, restaurants and caterers.

## Solution

Buyers **pledge** a quantity of Khalas or Dabbas dates from a named Liwa farm for Ramadan 2027. Pledges are **pooled** until the farm's minimum lot is reached. The farmer sees the pooled demand, what they would keep after packing, delivery and a 5% platform fee, and accepts, revises the price or declines. A suggested 30% deposit applies once a lot is confirmed.

- Buyers: pledge form, kg estimator (editable assumptions), live lot progress, English and Arabic.
- Farmer: pooled demand, price and cost calculator, transparent farmer share.
- Team: pledge codes from other phones can be pooled; tester notes; JSON export.

## What is real and what is not

- The two lots in the app are **sample lots**. Farm name, prices and minimums are placeholders until a real seller confirms a quote.
- Demo data is synthetic and labelled. Use **Local data** for real pledges.
- Pledges are non-binding. There is no payment, authentication or backend: data stays in the browser, and pledges from other phones are pooled through short pledge codes.
- Evidence of real use (seller quote, buyer letters of intent, tester notes) is listed in `evidence/` as it is collected. Nothing there is claimed until it exists.

## AI order reader

On the Pledge tab, a buyer can paste a WhatsApp-style message (Arabic or English). The app fills the form: people, days, kg, variety, buyer type, organisation and delivery date. The buyer must check every field before submitting.

- `api/parse-worker.js` is a small Cloudflare Worker that sends the message to Google Gemini and returns only validated fields (`src/parse.js` `sanitize`). The API key is a Worker secret and is never in the site.
- Deploy: `npx wrangler deploy api/parse-worker.js --name liwa-parse`, then `npx wrangler secret put GEMINI_API_KEY --name liwa-parse`. In the GitHub repo, add the Worker URL as an Actions variable named `PARSE_URL`, then re-run the workflow.
- Until that is deployed the app uses simple keyword rules and says so on screen ("AI not connected"). It never claims AI was used when it was not.

## Run and test

```sh
cd app
npm ci
npm test
npm run dev
```

`npm run build` produces `app/dist/client`. The Pages workflow runs the tests before publishing.

## Pooling and economics

A lot pools whole pledges whose maximum price is at or above the farmer's price, up to the lot's capacity. The lot confirms when pooled kg reaches the minimum. Revenue = kg × price. Farmer net = revenue − 5% fee − packing cost × kg − fixed delivery cost. Deposit suggestion = 30% of revenue.

The kg estimator assumes 3 dates per person per day at about 12 g each. These are planning assumptions, editable by the buyer.

## Sources of inspiration

- Japan's furusato nozei (hometown donation) scheme, where people pledge to a region and receive its produce.
- Local-first buying by hotels, such as the UAE's Sustainable Product initiative, which targets 25% local agricultural products in hotels and restaurants.
- Ramadan date demand in the UAE (restaurants, hotels, mosques and gifting).

## Limits

No payments, accounts, messaging or backend. Taxes, licences, food-safety rules and labelling for selling packed dates are not yet confirmed and must be checked with ADAFSA and the relevant authorities before any real sale. Ramadan 2027 is expected to begin around 8 February 2027, subject to moon sighting.

## AI-assisted development

Claude (Anthropic) helped research Al Dhafra, assess competing ideas, write code, tests and documentation. The team directs the product decisions and is responsible for all evidence claims.

# Dhafra Harvest

Tatweer Hackathon 2026 · Community track · Al Dhafra, UAE

## Problem and proposed solution

Visitors already travel to Liwa for its landscapes and events. The team is testing whether some of that visitor demand could support small, viable experiences at independent agricultural producers. A working farm may need to estimate attendance, staffing and costs before offering a visit.

Dhafra Harvest captures a non-binding expression of interest, groups compatible parties, and lets a prospective host assess costs, capacity and pricing before accepting for follow-up, declining or proposing a different price. There are no confirmed experiences, partnerships, transactions or measured economic outcomes in this prototype.

## Benchmarking and alternatives

- Japan’s countryside stays illustrate how rural experiences can be coordinated around local communities. [Japan Ministry of Agriculture, Forestry and Fisheries](https://www.maff.go.jp/kinki/seisaku/nosonsinko/kyousei/nouhaku/attach/pdf/nouhaku-220.pdf)
- Japan’s Michi-no-Eki roadside stations combine stops, local information and community functions. Dhafra Harvest takes inspiration from connecting existing visitor journeys to local producers. [Japan Ministry of Land, Infrastructure, Transport and Tourism](https://www.mlit.go.jp/road/road_e/q7_restareas.html)
- Scotland’s diversification strategy treats agritourism as part of farm resilience and supports investment in farm-based offerings. [Scottish Government](https://www.gov.scot/publications/rural-support-plan-rsp-annex/pages/32/)
- Nama provides farm diversification ideas and practical guides, including date farm tours. [Nama](https://namainitiative.ae/)
- Deech provides searchable farm, product and service listings with direct seller contact. [Deech](https://www.deech.ae/en/)
- Qasr Al Sarab offers existing desert experiences in Liwa. The Liwa International Festival is a public destination and a potential channel to test visitor interest. [Anantara](https://www.anantara.com/en/qasr-al-sarab-abu-dhabi/experiences) · [Experience Abu Dhabi](https://visitabudhabi.ae/en/campaign/liwa-international-festival-2026)

Our differentiation hypothesis is that farmers value a group with specific timing, preferences and budgets before committing resources. We have yet to test whether this changes the decision to host.

## Run and test

From the repository root, run:

```sh
cd app
npm ci
npm test
npm run dev
```

Use the local URL printed by Vite. Run `npm run build` for a deployable static build in `app/dist/client` relative to the repository root. The Pages workflow runs domain tests before publishing.

The app starts with synthetic Demo data. Select Local data for an initially empty sandbox. Try submitting an interest, opening Farmer to adjust costs or record a decision, then checking Map and Impact. Reset or export the selected dataset on Impact.

## Matching and economics

Requests must share an experience, broad area, time slot and at least one date. Flexible requests allow one day either side. The greedy matching algorithm assigns each party to one compatible window. The default price is the lowest maximum budget in the window. The calculator finds the fullest whole-party attendance within capacity and excludes parties whose budget is below a proposed price. Break-even is the ceiling of fixed costs divided by per-visitor contribution, with a minimum of one attendee. Dashboard forecasts use baseline prices, capacity and assumed attendance.

## Limits

Data and host actions persist in one browser through local storage. There is no authentication, cross-device sync, booking, messaging or payment. No personal contact details are collected. Cost assumptions exclude taxes, permits, insurance and visitor-safety costs unless explicitly entered. Historic demo dates are retained to reproduce the hackathon scenario. The map uses [OpenStreetMap](https://www.openstreetmap.org/copyright) and approximate public landmark coordinates for [Mezaira’a](https://www.openstreetmap.org/#map=13/23.1323/53.7966) and [Tal Moreeb](https://www.openstreetmap.org/#map=14/22.9805/53.7866). Demand markers and potential areas are illustrative. Images are AI-generated interpretations of Liwa landscapes.

## Validation plan and Milestone 3 · 15 December 2026

1. Bring a public prototype, source repository, and a short walkthrough from interest submission to farmer decision.
2. Test the workflow with eligible visitors and independent producers. Record comprehension of non-binding interest, date flexibility, willingness to pay, likely hosting costs, and reasons to accept or decline.
3. Report actual test participation and observations alongside open assumptions. Separate synthetic tests, real expressions of interest, host follow-up, and completed transactions.
4. Present a benchmark comparison and pilot proposal covering consent, operating costs, farm permissions, and the conditions to proceed. Treat each as a planned deliverable until evidence is available.

## AI-assisted development

OpenAI Codex assisted with interpreting the team’s brief and visual references, researching public benchmarks, implementing and styling the frontend, authoring domain tests and deployment configuration, and drafting documentation. OpenAI ImageGen created the three illustration assets. The supplied prototype and brief informed the workflow, labels and differentiating hypothesis. No user research or partnership evidence was generated.

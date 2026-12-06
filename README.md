# AI Travel Document & Itinerary Assistant

CS5340 group project by **HCI Innovators**: Zachary Merriam, Najib Mosquera, Jason Balavey.

Travelers juggle flight, hotel and car bookings spread across emails, PDFs and apps. We are designing an AI assistant that gathers them into one itinerary and answers questions from the traveler's own documents. The features come from two studies, set out in `report_deliverables/HCI_Innovators_Research_Method_and_Study_Plan.pdf`:

- **Study 1, traveler survey (RQ1):** how people manage bookings and what they want from an assistant.
- **Study 2, App Store review benchmark (RQ2):** what users of existing travel apps complain about most, mined from public reviews of six apps (TripIt, Mindtrip, Layla, Wanderlog, SAP Concur, United Airlines).

This README explains how to recreate both analyses and summarizes what they found.

## Repository layout

| Path | What it holds |
| --- | --- |
| `app/` | The assistant prototype |
| `analysis/` | Code for both studies (details in `analysis/README.md`) |
| `analysis/outputs/` | Results: `survey_summary.md`, `report.md`, figures and tables |
| `analysis/topic_labels.csv` | The team's names for the complaint topics found in Study 2 |
| `data/survey_responses/` | Survey scans (never committed) and `survey_responses.csv`, one row per survey with IDs only |
| `data/app_reviews/` | Collected App Store reviews and the collection log (not committed) |
| `report_deliverables/` | Course submissions |

## Run the frontend

The phone-first prototype lives in `app/` and uses React, TypeScript, Vite and
Tailwind CSS. From the repository root:

```bash
cd app
npm install
npm run dev
```

Then open http://localhost:5173. `npm test` runs the tests. See [`app/README.md`](app/README.md) for its structure and other commands.

## Use it on your phone

The app is an installable web app, so it can sit on a phone's home screen and open full-screen like a native app.

1. Open the live link on your phone: **[[https://travel-assistant-amber.vercel.app/](https://travel-assistant-amber.vercel.app/)]**
2. Add it to the home screen:
   - **iPhone (Safari):** Share, then **Add to Home Screen**
   - **Android (Chrome):** the ⋮ menu, then **Install app** (or **Add to Home screen**)
3. Open it from the new plane icon. After it has loaded once online, it also opens offline.

### Deploying your own copy

The live link is hosted on Vercel and redeploys whenever `main` changes. To set it up (once):

1. Sign in at vercel.com with GitHub and import this repository.
2. Set **Root Directory** to `app`. Vercel detects Vite: the build command is `npm run build` and the output folder is `dist`.
3. Deploy, then put the link it gives you in step 1 above.

## Recreate the analysis

Commands are run from the repo folder. `make` works in WSL, macOS and Linux; each step also lists the plain `python` command.

### 1. Set up Python (once)

```
conda env create -f environment.yml
conda activate travel-assistant
```

Or, in any Python 3.11/3.12 environment: `pip install -r requirements.txt`. The first topic-modeling run downloads a small language model (about 90 MB).

### 2. Study 1: summarize the survey

1. Enter each completed survey as one row in `data/survey_responses/survey_responses.csv`. Use an ID (R01, R02, ...), never a name, and separate multiple answers with semicolons.
2. Run `make survey` (or `python analysis/survey_summary.py`).

This writes `analysis/outputs/survey_summary.md` and three charts, and refreshes the Study 1 results below.

### 3. Study 2: collect and analyze App Store reviews

Run `make reviews` (or `python analysis/run_all.py`). It takes 10 to 20 minutes, mostly pauses between requests to Apple, and runs six steps:

| Step | What it does | Main output |
| --- | --- | --- |
| Collect | Pulls up to 500 recent reviews per app from the US, UK, Canadian and Australian App Stores; no reviewer names | `data/app_reviews/reviews_raw.csv`, `collection_log.csv` |
| Clean | Removes duplicates; keeps reviews since 2023 that mention booking details | `analysis/outputs/cleaning_summary.csv`, `data_funnel.png` |
| Explore | Star ratings, review volume over time and by app version, review length | `eda_summary.csv` and four charts |
| Mine text | Distinctive words (TF-IDF), sentiment (VADER), complaint topics in 1–2 star reviews (BERTopic) | `tfidf_low_vs_high.csv`, `sentiment_by_app.csv`, `topic_info.csv` |
| Benchmark | Share of each app's complaints in each topic; 20 example reviews per topic | `benchmark_matrix.csv`, `topic_examples.md`, `benchmark_heatmap.png` |
| Report | Writes every table and chart into one report and refreshes the Study 2 results below | `analysis/outputs/report.md` |

Each run **adds** new reviews to `reviews_raw.csv` rather than replacing it. Apple sometimes rate-limits requests and returns fewer reviews; `data/app_reviews/collection_log.csv` shows any store that stopped early. To re-run only the analysis on the reviews you already have, use `make analyze` (or `python analysis/run_all.py --skip-collect`).

### 4. Name the complaint topics

BERTopic groups the 1–2 star reviews into numbered topics with keyword lists. A person has to read sample reviews and give each topic a plain name, as step 5 of the study plan requires:

1. Read `analysis/outputs/topic_examples.md` (20 example reviews per topic, with the app and star rating).
2. In `analysis/topic_labels.csv`, fill in `label`, `trust_related` and `notes` for each topic, using the rules below.
3. Run `make labels` (or `python analysis/run_all.py --from benchmark`) to put the names into the charts, the ranking, `report.md` and this README.

**How to name a topic**

- Describe what goes wrong for the traveler in plain words ("Flight details wrong or out of date"), not the keyword list. Keep it under about 12 words.
- If a topic mixes two complaints, name both, larger first, separated by a semicolon ("Forwarded emails not read; login and email-sync failures"). Say what is mixed in `notes`.
- If the examples share no clear theme, start the name with "Mixed:" and mark `trust_related` as no.
- Use `notes` for the main apps and one or two telling examples.

**How to mark** `trust_related`

| Value | Use it when | Examples |
| --- | --- | --- |
| yes | Most examples are about booking information that is wrong, missing, out of date or lost | Wrong flight date, deleted itinerary items |
| partly | Some examples are about information quality or finding details, mixed with other problems | Imports failing alongside login trouble; boarding pass hard to find |
| no | The topic is about something else | Payments, subscriptions, fees, crashes, expense workflows, airline service |

If a later run finds different topics, the old file is saved as `topic_labels_old.csv` and a fresh one is started, so names never land on the wrong topic. Reviews that fit no topic go into "Other / unclear," which is left out of the ranking.

## Key results

### Study 1: Traveler survey



*Generated by* `make survey` *from 3 responses (*`data/survey_responses/survey_responses.csv`*).*

| Feature (Q5) | Mean importance (1–5) |
| --- | --- |
| Combining documents into one itinerary | 4.67 |
| Flags for missing or conflicting information | 4.33 |
| Seeing source text behind each answer | 4.00 |
| Correcting the assistant's errors | 4.00 |
| Asking questions in plain language | 3.67 |

- **Hardest detail to find (Q4):** confirmation numbers, named by 3 of 3.
- **When the assistant is unsure (Q6):** show the original document (2 of 3), ask me (1 of 3).
- **Trust without checking (Q7):** mean 2.67 of 5. **Comfort uploading documents (Q8):** mean 3.00 of 5.
- **Device (Q9):** phone (3 of 3).
- **Open answers (Q10, Q12):** confirmation numbers hard to find or re-entered (3 of 3); gate changes or delays not updated (2 of 3); customer service contacts for each provider (2 of 3); logging in / account numbers for each app (1 of 3); restaurant recommendations (1 of 3).

![survey_feature_ratings.png](analysis/outputs/figures/survey_feature_ratings.png)

*Each row is a candidate feature (Q5). Grey dots are individual answers on a 1–5 importance scale; the blue dot and label show the mean. With few respondents, read the dots, not just the mean.*

![survey_hardest_details.png](analysis/outputs/figures/survey_hardest_details.png)

*How many respondents named each booking detail as hard to find (Q4, select all that apply). All answer options are shown, including those nobody picked.*

![survey_trust.png](analysis/outputs/figures/survey_trust.png)

*Left: what the assistant should do when unsure (Q6, one choice). Right: individual answers on trusting an AI answer without checking (Q7) and comfort uploading documents (Q8), 1–5; the blue dot is the mean.*

Full summary, including every open answer: [`analysis/outputs/survey_summary.md`](analysis/outputs/survey_summary.md).



### Study 2: App-review benchmark



*Generated by* `make analyze` */* `make labels` *on 2026-11-15.*

7,339 reviews collected from 6 apps; **1,496** booking-related reviews since 2023-01-01 were analyzed, of which **378** are 1–2 stars and fall into a named complaint topic.

Top complaint topics:

| Complaint topic | Reviews | Share | Main apps (reviews) | Trust-related |
| --- | --- | --- | --- | --- |
| Forwarded emails not imported; login and email-sync failures | 82 | 22% | TripIt (54), SAP Concur (11) | partly |
| Boarding pass hard to find or save to Wallet; check-in rejects non-US cards and addresses | 70 | 19% | United Airlines (69), Wanderlog (1) | partly |
| Subscriptions and free trials; imports and itinerary building unreliable | 59 | 16% | Wanderlog (30), TripIt (23) | partly |
| Imports, calendar details and trip sharing stopped working | 45 | 12% | TripIt (34), Wanderlog (5) | partly |
| Expense receipts won't upload; updates break claims and crash the app | 41 | 11% | SAP Concur (31), TripIt (5) | no |
| Flight details wrong or out of date | 25 | 7% | TripIt (16), United Airlines (8) | yes |

![complaint_topics.png](analysis/outputs/figures/complaint_topics.png)

*1–2 star reviews per complaint topic found by BERTopic and named by the team after reading 20 examples each. Color shows whether the topic fits our trust focus (wrong, missing or out-of-date information).*

![benchmark_heatmap.png](analysis/outputs/figures/benchmark_heatmap.png)

*Share of each app's 1–2 star reviews that falls in each complaint topic (rows sum to 100%). Grey rows (“too few”) have under 20 low-star reviews and do not set the color scale; read them with caution.*

![ratings_by_app.png](analysis/outputs/figures/ratings_by_app.png)

*Each bar splits one app's booking-related reviews by star rating; apps are sorted by their share of 1–2 star reviews (label). n is the number of reviews per app.*

All figures and tables: [`analysis/outputs/report.md`](analysis/outputs/report.md).



### What we will design (Studies 1 and 2 together)

*This section is written by hand and is never overwritten by the pipeline. It records the team's final pick (step 6 of the study plan). Counts come from the November 15, 2026 analysis: 378 low-star reviews in named complaint topics, and 3 survey responses.*

**How we chose.** We started from the complaint ranking in `analysis/outputs/candidates.csv`, which weighs each topic's share of low-star reviews, how many apps it appears in, and how often its wording is about wrong or missing information. We then removed topics our assistant cannot change because they live inside another company's systems: subscriptions and pricing (ranked second), check-in payment forms, expense receipts, and airline fees and service. About a quarter of the subscription topic is really about imports, so those reviews count toward Feature 1. Finally, we grouped the remaining topics by the design problem behind them, which gives three features.

**How much each study counts.** Study 2 is the main evidence. Under the study plan's contingency (fewer than 8 survey responses), the survey, with 3 responses including one from a team member, is directional. It agrees with the review findings on every feature.

| Feature | Complaint topics behind it (low-star reviews) | Share | Survey (Study 1) |
| --- | --- | --- | --- |
| 1. Imports you can check | Emails not imported (82); imports, calendar details and sharing stopped working (45); hotel reservations can't be added (19); plus about 15 import complaints within the subscription topic | 39% of all complaints; 61% of TripIt's | Nobody wants the assistant to guess (2 of 3 want the original document shown, 1 wants to be asked); trust in unchecked answers 2.67 of 5 |
| 2. Change and conflict flags | Flight details wrong or out of date (25); glitches delete or scramble items (23) | 13%, but the only topics where most reviews are about wrong or lost information | Flags for missing or conflicting information rated 4.33 of 5 (second); gate changes raised by 2 of 3 |
| 3. One itinerary with confirmation numbers and travel-day essentials | Boarding pass hard to find (70); calendar entries without booking details (about 15 of the 45 above) | 19%; 66% of United's | Top-rated feature (4.67 of 5); confirmation numbers hard to find for 3 of 3; customer-service contacts requested by 2 of 3 |

The team member's own booking emails show the same problems in one traveler's trips:

- One October hotel had four different check-in answers.
- A rental car stayed booked two days past a changed return flight.
- A May trip produced eight re-issued itineraries, and none said what changed.
- One trip carried at least eight reference numbers.

### Design requirements

Each requirement is marked **Must** (in the December 1 prototype) or **Should** (if time allows). Each lists the evidence behind it and the matching guideline from Amershi et al.'s 18 Guidelines for Human-AI Interaction (G1–G18). Together, the Evidence and Guideline columns are the starting point for the requirement trace and heuristic review described under Next steps.

**Feature 1: Imports you can check**

| ID | Requirement | Priority | Evidence | Guideline |
| --- | --- | --- | --- | --- |
| F1.1 | Every extracted detail (date, time, confirmation number, address) shows the source sentence and document it came from, one tap away. | Must | Emails not imported (82); survey: show the original document (2 of 3), source text rated 4.00 | G11 Make clear why the system did what it did |
| F1.2 | After each import, a summary lists every booking found and every expected detail that is missing. An email or document is never dropped silently. | Must | Emails not imported (82); hotel reservations missing (19) | G2 Make clear how well the system can do what it can do |
| F1.3 | A detail the assistant can't find or isn't sure of is marked "not found" or "unsure". The assistant asks instead of filling in a guess. | Must | Survey: nobody chose "give its best guess"; trust 2.67 of 5 | G10 Scope services when in doubt |
| F1.4 | The traveler can edit any detail or add a booking by hand. Edits are kept, marked as entered by the traveler, and not overwritten by a later import. | Must | Hotel reservations can't be added by hand (19); imports misread bookings (subscription topic); survey: correcting errors rated 4.00 | G9 Support efficient correction |

**Feature 2: Change and conflict flags**

| ID | Requirement | Priority | Evidence | Guideline |
| --- | --- | --- | --- | --- |
| F2.1 | When a newer document updates a booking, the assistant shows what changed (old value, new value, both sources) before using the new value. | Must | Flight details wrong or out of date (25); eight re-issued May itineraries with no change summary | G11 Make clear why the system did what it did |
| F2.2 | When sources disagree on the same detail, the assistant shows every value with its source and a flag instead of picking one. This applies in answers too. | Must | Four different check-in answers for one October hotel; survey: conflict flags rated 4.33 | G10 Scope services when in doubt |
| F2.3 | The assistant flags details that a change left inconsistent with the rest of the trip, such as a rental car booked past the new return flight. | Should | Rental car not updated after the August flight change; glitches scramble items (23) | G4 Show contextually relevant information |
| F2.4 | Nothing disappears silently. Cancelled or replaced items stay visible, marked as cancelled or replaced, with undo. | Should | Glitches delete itinerary items (23); cancelled items left as active (in the flight-details topic) | G9 Support efficient correction |

**Feature 3: One itinerary with confirmation numbers and travel-day essentials**

| ID | Requirement | Priority | Evidence | Guideline |
| --- | --- | --- | --- | --- |
| F3.1 | Each booking shows all of its reference numbers (airline, agency, hotel, car), each labeled with the company and copyable with one tap. | Must | Survey: confirmation numbers hard to find (3 of 3) and re-entered (3 of 3); at least eight reference numbers on one trip | G4 Show contextually relevant information |
| F3.2 | On a travel day, the home screen opens on the next item's essentials: time, terminal or gate from the documents, confirmation number, and a link to the boarding pass. | Must | Boarding pass hard to find (70; 66% of United's complaints); survey: one itinerary rated 4.67 | G3 Time services based on context |
| F3.3 | Each booking lists the company's customer-service contact if a document gives one, and says so if none does. | Should | Survey: customer-service contacts requested (2 of 3) | G4 Show contextually relevant information |
| F3.4 | Calendar entries the assistant creates include the booking details (confirmation number, address, times), not just a link. | Should | Calendar entries hold only a link (about 15 reviews in the imports-stopped-working topic) | G4 Show contextually relevant information |

### Build priority for the December 1 prototype

1. **Itinerary home screen (F3.1, F3.2).** This is the shell everything else attaches to.
2. **Import with sources and flags (F1.1–F1.4).** This addresses the largest group of complaints.
3. **Change and conflict flags (F2.1, F2.2).**
4. **Should items (F2.3, F2.4, F3.3, F3.4)** if time allows.

### Design implications

- **Phone first.** All 3 respondents would use it mainly on a phone.
- **Itinerary first, chat second.** Asking questions in plain language was the lowest-rated feature (3.67 of 5). Questions stay available, but answers follow F1.1 and F2.2: they show their source and flag conflicts.
- **Documents, not inboxes.** Comfort with uploading documents is middling (3.0 of 5), and some reviewers object to apps demanding email access. Let travelers upload or forward specific documents instead of granting inbox access.
- **Live alerts are future work.** Respondents asked for immediate gate and delay alerts. Those need airline data feeds, so the prototype flags changes found in documents only.

Out of scope: payment forms, account and password problems, subscriptions, expense receipts, and airline fees and service. These are problems inside each company's own systems that our assistant cannot fix.

### Next steps

These follow the Design and evaluation (RQ3) section and project plan in `report_deliverables/HCI_Innovators_Research_Method_and_Study_Plan.pdf`.

| Phase | Dates | What happens | Owners |
| --- | --- | --- | --- |
| Collect | Nov 8–15 (done) | Survey closed; App Store reviews collected | Zachary Merriam |
| Analyze | Nov 15–22 (done) | EDA and topic modeling; top complaints chosen | Zachary Merriam |
| Design and build | Nov 22–Dec 1 | Turn the requirements above into specs and build the prototype, starting with the Must items in build-priority order; prototype ready Dec 1 | Jason Balavey, Najib Mosquera |
| Review and report | Dec 2–13 | Requirement trace and heuristic review (below); slides; presentation Dec 7; final documentation Dec 13 | All three |

We can't recruit travelers with upcoming trips in time, so the prototype is evaluated without participants, using the study plan's two methods:

1. **Requirement trace.** Each requirement (F1.1–F3.4) is already linked to its survey or review finding in the Evidence column. For each one, we record whether the prototype satisfies it.
2. **Heuristic review.** Each team member scores the prototype against the 18 Guidelines for Human-AI Interaction [Amershi et al. 2019]. We then reconcile the scores.

We report both results descriptively and list what a future user study should test.

### Limitations

- **The survey is small.** It currently has three respondents, and one is a team member, so its numbers are directional.
- **App Store reviews are self-selected and recent.** Apple's feed returns only the latest reviews, up to 500 per app per store, so complaint shares are relative signals, not prevalence.
- **Mindtrip and Layla have too few reviews** in these four stores to benchmark. The heatmap marks them "too few."
- **The booking-detail filter is keyword-based.** Topics can shift between runs as new reviews arrive, which is why topic names are re-checked after each run.

## Visualization notes

Every chart follows the same rules. The title states the takeaway, and the subtitle and caption say what is plotted and how many reviews or respondents it covers. Sample sizes appear wherever groups are small. Colors are colorblind-safe: red to blue for star ratings, one fixed color per app. Every answer option is shown, even ones nobody chose. All charts are regenerated from the data by the commands above.

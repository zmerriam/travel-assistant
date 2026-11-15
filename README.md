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
2. In `analysis/topic_labels.csv`, fill in `label`, `trust_related`, `notes` and `labeled_by` for each topic, using the rules below.
3. Run `make labels` (or `python analysis/run_all.py --from benchmark`) to put the names into the charts, the ranking, `report.md` and this README.
4. A second team member reviews the names, fills in `reviewed_by`, and runs `make labels` again.

**How to name a topic**

- Describe what goes wrong for the traveler in plain words ("Flight details wrong or out of date"), not the keyword list. Keep it under about 12 words.
- If a topic mixes two complaints, name both, larger first, separated by a semicolon ("Forwarded emails not read; login and email-sync failures"). Say what is mixed in `notes`.
- If the examples share no clear theme, start the name with "Mixed:" and mark `trust_related` as no.
- Use `notes` for the main apps and one or two telling examples.

**How to mark `trust_related`**

| Value | Use it when | Examples |
| --- | --- | --- |
| yes | Most examples are about booking information that is wrong, missing, out of date or lost | Wrong flight date, deleted itinerary items |
| partly | Some examples are about information quality or finding details, mixed with other problems | Imports failing alongside login trouble; boarding pass hard to find |
| no | The topic is about something else | Payments, subscriptions, fees, crashes, expense workflows, airline service |

**Who names and who reviews**

Whoever writes a name puts their name in `labeled_by`. A different team member then checks it against the examples and puts their name in `reviewed_by`. If an AI assistant drafts the names, record that in `labeled_by` (for example "Claude (AI draft)"); a team member still reviews every name. The Study 2 results below show how many topics have been reviewed.

If a later run finds different topics, the old file is saved as `topic_labels_old.csv` and a fresh one is started, so names never land on the wrong topic. Reviews that fit no topic go into "Other / unclear," which is left out of the ranking.

## Key results

### Study 1: Traveler survey

<!-- STUDY1:START -->
*Generated by `make survey` from 3 responses (`data/survey_responses/survey_responses.csv`).*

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
<!-- STUDY1:END -->

### Study 2: App-review benchmark

<!-- STUDY2:START -->
*Generated by `make analyze` / `make labels` on 2026-11-15.*

7,339 reviews collected from 6 apps; **1,496** booking-related reviews since 2023-01-01 were analyzed, of which **378** are 1–2 stars and fall into a named complaint topic.

*Topic names drafted by Claude (AI draft); reviewed by a team member for 0 of 9 topics. Review pending: check each name against `analysis/outputs/topic_examples.md` and add your name in the `reviewed_by` column of `analysis/topic_labels.csv`.*

Top complaint topics:

| Complaint topic | Reviews | Share | Main apps (reviews) | Trust-related |
| --- | --- | --- | --- | --- |
| Forwarded emails not read; login and email-sync failures | 82 | 22% | TripIt (54), SAP Concur (11) | partly |
| Boarding pass hard to find; check-in payment and passport steps fail | 70 | 19% | United Airlines (69), Wanderlog (1) | partly |
| Subscriptions and free trials; planning tools that don't hold up | 59 | 16% | Wanderlog (30), TripIt (23) | no |
| Trip details no longer imported, shown or shared reliably | 45 | 12% | TripIt (34), Wanderlog (5) | partly |
| Expense receipts and app updates that break claims | 41 | 11% | SAP Concur (31), TripIt (5) | no |
| Flight details wrong or out of date | 25 | 7% | TripIt (16), United Airlines (8) | yes |

![complaint_topics.png](analysis/outputs/figures/complaint_topics.png)

*1–2 star reviews per complaint topic found by BERTopic and named by the team after reading 20 examples each. Color shows whether the topic fits our trust focus (wrong, missing or out-of-date information).*

![benchmark_heatmap.png](analysis/outputs/figures/benchmark_heatmap.png)

*Share of each app's 1–2 star reviews that falls in each complaint topic (rows sum to 100%). Grey rows (“too few”) have under 20 low-star reviews and do not set the color scale; read them with caution.*

![ratings_by_app.png](analysis/outputs/figures/ratings_by_app.png)

*Each bar splits one app's booking-related reviews by star rating; apps are sorted by their share of 1–2 star reviews (label). n is the number of reviews per app.*

All figures and tables: [`analysis/outputs/report.md`](analysis/outputs/report.md).
<!-- STUDY2:END -->

### What we will design (Studies 1 and 2 together)

*This section is written by hand and is never overwritten by the pipeline. It records the team's final pick (step 6 of the study plan).*

Following step 6 of the study plan, we chose complaints that are common, fit our trust focus, and can be fixed in a prototype:

1. **Imports you can check.** Every booking detail the assistant extracts is shown with the source text it came from. Missing or unclear fields are flagged, and the traveler can correct them.
   - *Study 2:* the most common complaint across all six apps, and TripIt's biggest, is forwarded booking emails that never import, often together with login and email-sync failures. TripIt and Wanderlog reviewers also report reservations that can't be added or come in wrong.
   - *Study 1:* when the assistant is unsure, respondents want the original document shown or to be asked, not a guess, and trust in unchecked AI answers is low.
2. **Change and conflict flags.** When a newer email or document changes a date, time or gate, the assistant shows what changed. It flags details that are now out of date or contradict each other instead of quietly keeping one version.
   - *Study 2:* complaints that flight details are wrong or out of date after changes (TripIt, United), and that glitches delete or scramble itinerary items (Wanderlog, TripIt).
   - *Study 1:* gate changes came up in the open answers.
   - *Team member's own booking emails:* one hotel had four different check-in answers, and a rental car stayed booked past a changed return date.
3. **One itinerary with confirmation numbers and travel-day essentials.** Confirmation numbers, the boarding pass, gate and each company's customer-service contact sit in one place, ready to copy.
   - *Study 1:* this is the top-rated feature, confirmation numbers are the hardest detail to find, and customer-service contacts were requested.
   - *Study 2:* boarding passes are hard to find (United), and booking details are missing from calendar entries (TripIt).

Out of scope: payment forms, account and password problems, subscriptions, expense receipts, and airline fees and service. These are problems inside each company's own systems that our assistant cannot fix.

### Limitations

- **The survey is small.** It currently has three respondents, and one is a team member, so its numbers are directional.
- **App Store reviews are self-selected and recent.** Apple's feed returns only the latest reviews, up to 500 per app per store, so complaint shares are relative signals, not prevalence.
- **Mindtrip and Layla have too few reviews** in these four stores to benchmark. The heatmap marks them "too few."
- **The booking-detail filter is keyword-based.** Topics can shift between runs as new reviews arrive, which is why topic names are re-checked after each run.

## Visualization notes

Every chart follows the same rules. The title states the takeaway, and the subtitle and caption say what is plotted and how many reviews or respondents it covers. Sample sizes appear wherever groups are small. Colors are colorblind-safe: red to blue for star ratings, one fixed color per app. Every answer option is shown, even ones nobody chose. All charts are regenerated from the data by the commands above.

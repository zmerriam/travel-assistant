# Study 2: App-review benchmark results

Generated 2026-11-15 by `analysis/run_all.py`. Apps: TripIt, Mindtrip, Layla, Wanderlog, SAP Concur, United Airlines. Stores: US, GB, CA, AU. Reviews since 2023-01-01.

## 1–2. Collection and cleaning

| app_name | raw | after_dedup | since_2023-01-01 | analysis_set | kept_share |
| --- | --- | --- | --- | --- | --- |
| Layla | 19 | 19 | 19 | 9 | 0.47 |
| Mindtrip | 10 | 10 | 10 | 5 | 0.5 |
| SAP Concur | 750 | 749 | 358 | 29 | 0.04 |
| TripIt | 900 | 900 | 807 | 432 | 0.48 |
| United Airlines | 950 | 950 | 592 | 77 | 0.08 |
| Wanderlog | 681 | 681 | 634 | 260 | 0.38 |

![data_funnel.png](figures/data_funnel.png)

*Reviews left after each cleaning step, per app (log scale). The analysis set keeps reviews written since 2023-01-01 that mention booking details such as itineraries, confirmations or boarding passes.*

## 3. Exploration

| app_name | reviews | mean_stars | low_share | median_words | first_review | last_review |
| --- | --- | --- | --- | --- | --- | --- |
| Layla | 9 | 3.44 | 0.33 | 43.0 | 2026-05-10 | 2026-09-18 |
| Mindtrip | 5 | 2.2 | 0.6 | 66.0 | 2025-09-11 | 2026-09-10 |
| SAP Concur | 29 | 2.17 | 0.62 | 41.0 | 2023-09-17 | 2026-09-15 |
| TripIt | 432 | 3.81 | 0.27 | 43.0 | 2023-01-12 | 2026-11-11 |
| United Airlines | 77 | 1.81 | 0.78 | 40.0 | 2023-01-11 | 2026-11-13 |
| Wanderlog | 260 | 4.32 | 0.14 | 56.0 | 2023-01-05 | 2026-11-13 |

![ratings_by_app.png](figures/ratings_by_app.png)

*Each bar splits one app's booking-related reviews by star rating; apps are sorted by their share of 1–2 star reviews (label). n is the number of reviews per app.*

![reviews_over_time.png](figures/reviews_over_time.png)

*Booking-related reviews per quarter, one panel per app. Y-axes differ, so compare shapes, not heights.*

![rating_by_version.png](figures/rating_by_version.png)

*Mean star rating for each app's most recent versions with 10+ reviews; labels give the mean and review count.*

![length_by_rating.png](figures/length_by_rating.png)

*Words per review by star rating. Boxes show the middle half of reviews, the line is the median; outliers are hidden.*

## 4a. Distinctive words (TF-IDF)

**More typical of 1–2 star reviews:** boarding, pass, boarding pass, work, account, useless, email, tried, support, waste, check, does, update, apple, says

**More typical of 4–5 star reviews:** travel, great, love, easy, place, planning, trips, best, plan, itinerary, trip, amazing, recommend, highly, helpful

![tfidf_low_vs_high.png](figures/tfidf_low_vs_high.png)

*Words and two-word phrases whose average TF-IDF weight differs most between 1–2 star (left) and 4–5 star (right) reviews. Longer bars mean the term is more typical of that group.*

## 4b. Sentiment (VADER)

`mismatch_share` is the share of reviews whose stars and wording disagree.

| app_name | mean_compound | negative_share | mismatch_share |
| --- | --- | --- | --- |
| Layla | 0.537 | 0.111 | 0.111 |
| Mindtrip | -0.22 | 0.8 | 0.0 |
| SAP Concur | -0.141 | 0.621 | 0.276 |
| TripIt | 0.465 | 0.211 | 0.088 |
| United Airlines | -0.049 | 0.468 | 0.13 |
| Wanderlog | 0.76 | 0.077 | 0.073 |

![sentiment_by_rating.png](figures/sentiment_by_rating.png)

*VADER sentiment of each review's wording (−1 negative to +1 positive) by star rating, a check that wording and stars agree.*

![sentiment_by_app.png](figures/sentiment_by_app.png)

*Average VADER sentiment per app; n is the number of reviews scored.*

## 4c. Complaint topics in low-star reviews (BERTopic)

| topic | reviews | top_words | share |
| --- | --- | --- | --- |
| 0 | 53 | trip, itinerary, add, manually, hotel, version, work, import | 0.223 |
| 2 | 38 | time, itinerary, update, travel, trip, help, work, trips | 0.16 |
| 1 | 37 | boarding, pass, boarding pass, check, wallet, passport, checked, apple wallet | 0.155 |
| 3 | 25 | email, password, link, account, sync, reset, new, order | 0.105 |
| 4 | 23 | subscription, paid, cancel, flight, free, refund, free trial, cancel subscription | 0.097 |
| 5 | 22 | email, emails, trip, share, send, account, support, sharing | 0.092 |
| 6 | 12 | credit, canadian, state, credit card, card, says, enter, address | 0.05 |
| 8 | 11 | flight, useless, getting, tracking, widget, wrong, fly, wifi | 0.046 |
| 7 | 10 | calendar, booking, details, 10 years, documents, calendar sync, 10, needs | 0.042 |
| -1 | 7 | (unclear: not close to any topic) | 0.029 |

![complaint_topics.png](figures/complaint_topics.png)

*1–2 star reviews per complaint topic found by BERTopic and named by the team after reading 20 examples each. Color shows whether the topic fits our trust focus (wrong, missing or out-of-date information).*

## 5. Benchmark: app × complaint

Example reviews per topic are in `topic_examples.md`; topic names come from `analysis/topic_labels.csv`.

![benchmark_heatmap.png](figures/benchmark_heatmap.png)

*Share of each app's 1–2 star reviews that falls in each complaint topic (rows sum to 100%). Grey rows (“too few”) have under 20 low-star reviews and do not set the color scale; read them with caution.*

| app_name | Building an itinerary: imports miss items, manual entry is hard | Itinerary wrong, lost or slow to update after changes | Boarding pass hard to find or add to Wallet | Account, password reset and email-sync failures | Paid plans, refunds and misleading price alerts | Forwarded emails not read; duplicates; trip sharing fails | Non-US card or address rejected | Flight details wrong or out of date | Booking details missing from the calendar | Other / unclear |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Layla | 67% | 33% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Mindtrip | 100% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| SAP Concur | 17% | 22% | 0% | 11% | 33% | 0% | 0% | 6% | 0% | 11% |
| TripIt | 22% | 21% | 0% | 16% | 6% | 19% | 0% | 7% | 7% | 2% |
| United Airlines | 2% | 0% | 62% | 2% | 7% | 0% | 20% | 3% | 3% | 2% |
| Wanderlog | 49% | 22% | 0% | 8% | 16% | 0% | 0% | 0% | 0% | 5% |

## 6. Candidate complaints

Ranked by share of low-star reviews, how many apps (with enough reviews) show the complaint in 10%+ of their low-star reviews, and how often the wording is about wrong, missing or out-of-date information.

| complaint | reviews | share_of_low_star | apps_with_10pct_plus | trust_wording_rate | score |
| --- | --- | --- | --- | --- | --- |
| Building an itinerary: imports miss items, manual entry is hard | 53 | 0.229 | 2 | 0.23 | 0.3286 |
| Itinerary wrong, lost or slow to update after changes | 38 | 0.165 | 2 | 0.37 | 0.2637 |
| Boarding pass hard to find or add to Wallet | 37 | 0.16 | 1 | 0.11 | 0.148 |
| Account, password reset and email-sync failures | 25 | 0.108 | 1 | 0.52 | 0.1368 |
| Paid plans, refunds and misleading price alerts | 23 | 0.1 | 1 | 0.22 | 0.1017 |
| Forwarded emails not read; duplicates; trip sharing fails | 22 | 0.095 | 1 | 0.09 | 0.0863 |
| Non-US card or address rejected | 12 | 0.052 | 1 | 0.08 | 0.0468 |
| Flight details wrong or out of date | 11 | 0.048 | 0 | 0.55 | 0.0372 |
| Booking details missing from the calendar | 10 | 0.043 | 0 | 0.3 | 0.028 |

## Limitations

Apple's feed returns only recent reviews (up to 500 per app per store) and can return fewer when it rate-limits requests; reviewers are self-selected, so shares are relative signals, not prevalence. The booking-detail filter is keyword-based. Only reviews since 2023-01-01 are analyzed. Apps with fewer than 20 low-star reviews appear in the heatmap but are not counted when ranking complaints.
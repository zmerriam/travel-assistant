# Study 2: App-review benchmark results

Generated 2026-11-15 by `analysis/run_all.py`. Apps: TripIt, Mindtrip, Layla, Wanderlog, SAP Concur, United Airlines. Stores: US, GB, CA, AU. Reviews since 2023-01-01.

## 1–2. Collection and cleaning

| app_name | raw | after_dedup | since_2023-01-01 | analysis_set | kept_share |
| --- | --- | --- | --- | --- | --- |
| Layla | 19 | 19 | 19 | 9 | 0.47 |
| Mindtrip | 49 | 49 | 49 | 13 | 0.27 |
| SAP Concur | 2000 | 1998 | 930 | 83 | 0.04 |
| TripIt | 2000 | 1999 | 1121 | 601 | 0.3 |
| United Airlines | 1661 | 1661 | 1226 | 153 | 0.09 |
| Wanderlog | 1610 | 1610 | 1467 | 637 | 0.4 |

![data_funnel.png](figures/data_funnel.png)

*Reviews left after each cleaning step, per app (log scale). The analysis set keeps reviews written since 2023-01-01 that mention booking details such as itineraries, confirmations or boarding passes.*

## 3. Exploration

| app_name | reviews | mean_stars | low_share | median_words | first_review | last_review |
| --- | --- | --- | --- | --- | --- | --- |
| Layla | 9 | 3.44 | 0.33 | 43.0 | 2026-05-10 | 2026-09-18 |
| Mindtrip | 13 | 3.31 | 0.31 | 58.0 | 2025-06-25 | 2026-09-10 |
| SAP Concur | 83 | 1.75 | 0.8 | 39.0 | 2023-04-25 | 2026-11-10 |
| TripIt | 601 | 3.84 | 0.26 | 43.0 | 2023-01-05 | 2026-11-11 |
| United Airlines | 153 | 2.2 | 0.68 | 39.0 | 2023-01-11 | 2026-11-14 |
| Wanderlog | 637 | 4.46 | 0.11 | 56.0 | 2023-01-01 | 2026-11-13 |

![ratings_by_app.png](figures/ratings_by_app.png)

*Each bar splits one app's booking-related reviews by star rating; apps are sorted by their share of 1–2 star reviews (label). n is the number of reviews per app.*

![reviews_over_time.png](figures/reviews_over_time.png)

*Booking-related reviews per quarter, one panel per app. Y-axes differ, so compare shapes, not heights.*

![rating_by_version.png](figures/rating_by_version.png)

*Mean star rating for each app's most recent versions with 10+ reviews; labels give the mean and review count.*

![length_by_rating.png](figures/length_by_rating.png)

*Words per review by star rating. Boxes show the middle half of reviews, the line is the median; outliers are hidden.*

## 4a. Distinctive words (TF-IDF)

**More typical of 1–2 star reviews:** boarding, pass, boarding pass, work, email, tried, useless, account, password, sync, update, does, worst, card, waste

**More typical of 4–5 star reviews:** travel, love, great, easy, planning, itinerary, place, plan, best, trip, trips, amazing, recommend, places, highly

![tfidf_low_vs_high.png](figures/tfidf_low_vs_high.png)

*Words and two-word phrases whose average TF-IDF weight differs most between 1–2 star (left) and 4–5 star (right) reviews. Longer bars mean the term is more typical of that group.*

## 4b. Sentiment (VADER)

`mismatch_share` is the share of reviews whose stars and wording disagree.

| app_name | mean_compound | negative_share | mismatch_share |
| --- | --- | --- | --- |
| Layla | 0.537 | 0.111 | 0.111 |
| Mindtrip | 0.28 | 0.385 | 0.077 |
| SAP Concur | -0.17 | 0.602 | 0.145 |
| TripIt | 0.486 | 0.201 | 0.098 |
| United Airlines | 0.019 | 0.464 | 0.131 |
| Wanderlog | 0.778 | 0.06 | 0.046 |

![sentiment_by_rating.png](figures/sentiment_by_rating.png)

*VADER sentiment of each review's wording (−1 negative to +1 positive) by star rating, a check that wording and stars agree.*

![sentiment_by_app.png](figures/sentiment_by_app.png)

*Average VADER sentiment per app; n is the number of reviews scored.*

## 4c. Complaint topics in low-star reviews (BERTopic)

| topic | reviews | top_words | share |
| --- | --- | --- | --- |
| 0 | 82 | email, password, account, emails, sync, work, tried, trip | 0.202 |
| 1 | 70 | boarding, pass, boarding pass, check, credit, card, credit card, wallet | 0.173 |
| 2 | 59 | free, trip, subscription, itinerary, day, planning, time, way | 0.146 |
| 4 | 45 | trip, trips, help, travel, information, pro, time, years | 0.111 |
| 3 | 41 | receipts, expense, upload, receipt, pdf, update, want, expenses | 0.101 |
| -1 | 27 | (unclear: not close to any topic) | 0.067 |
| 5 | 25 | flight, flights, wrong, information, incorrect, trip, changing, useless | 0.062 |
| 7 | 23 | itinerary, time, update, delete, items, phone, open, trip | 0.057 |
| 8 | 19 | hotel, flights, reservation, manually, add, reservations, book, hotel reservations | 0.047 |
| 6 | 14 | upgrade, status, experience, number, available, seat, bag, understand | 0.035 |

![complaint_topics.png](figures/complaint_topics.png)

*1–2 star reviews per complaint topic found by BERTopic and named by the team after reading 20 examples each. Color shows whether the topic fits our trust focus (wrong, missing or out-of-date information).*

## 5. Benchmark: app × complaint

Topic names drafted by Claude (AI draft); reviewed by a team member for 0 of 9 topics. Review pending: check each name against `analysis/outputs/topic_examples.md` and add your name in the `reviewed_by` column of `analysis/topic_labels.csv`.

Example reviews per topic are in `topic_examples.md`; topic names come from `analysis/topic_labels.csv`.

![benchmark_heatmap.png](figures/benchmark_heatmap.png)

*Share of each app's 1–2 star reviews that falls in each complaint topic (rows sum to 100%). Grey rows (“too few”) have under 20 low-star reviews and do not set the color scale; read them with caution.*

| app_name | Forwarded emails not read; login and email-sync failures | Boarding pass hard to find; check-in payment and passport steps fail | Subscriptions and free trials; planning tools that don't hold up | Trip details no longer imported, shown or shared reliably | Expense receipts and app updates that break claims | Flight details wrong or out of date | Itinerary items deleted, mis-timed or laggy | Hotel and other reservations can't be added or import wrong | Fees, upgrades and airline service | Other / unclear |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Layla | 0% | 0% | 33% | 33% | 0% | 0% | 0% | 33% | 0% | 0% |
| Mindtrip | 0% | 0% | 50% | 0% | 25% | 0% | 25% | 0% | 0% | 0% |
| SAP Concur | 17% | 0% | 2% | 6% | 47% | 2% | 3% | 8% | 0% | 17% |
| TripIt | 35% | 0% | 15% | 22% | 3% | 10% | 6% | 4% | 1% | 4% |
| United Airlines | 8% | 66% | 2% | 1% | 1% | 8% | 1% | 0% | 12% | 2% |
| Wanderlog | 12% | 1% | 42% | 7% | 4% | 0% | 14% | 8% | 1% | 10% |

## 6. Candidate complaints

Ranked by share of low-star reviews, how many apps (with enough reviews) show the complaint in 10%+ of their low-star reviews, and how often the wording is about wrong, missing or out-of-date information.

| complaint | reviews | share_of_low_star | apps_with_10pct_plus | trust_wording_rate | score |
| --- | --- | --- | --- | --- | --- |
| Forwarded emails not read; login and email-sync failures | 82 | 0.217 | 3 | 0.34 | 0.3635 |
| Subscriptions and free trials; planning tools that don't hold up | 59 | 0.156 | 2 | 0.17 | 0.1825 |
| Boarding pass hard to find; check-in payment and passport steps fail | 70 | 0.185 | 1 | 0.09 | 0.1512 |
| Trip details no longer imported, shown or shared reliably | 45 | 0.119 | 1 | 0.29 | 0.1151 |
| Expense receipts and app updates that break claims | 41 | 0.108 | 1 | 0.39 | 0.1126 |
| Flight details wrong or out of date | 25 | 0.066 | 1 | 0.44 | 0.0713 |
| Itinerary items deleted, mis-timed or laggy | 23 | 0.061 | 1 | 0.26 | 0.0576 |
| Fees, upgrades and airline service | 14 | 0.037 | 1 | 0.29 | 0.0358 |
| Hotel and other reservations can't be added or import wrong | 19 | 0.05 | 0 | 0.42 | 0.0355 |

## Limitations

Apple's feed returns only recent reviews (up to 500 per app per store) and can return fewer when it rate-limits requests; reviewers are self-selected, so shares are relative signals, not prevalence. The booking-detail filter is keyword-based. Only reviews since 2023-01-01 are analyzed. Apps with fewer than 20 low-star reviews appear in the heatmap but are not counted when ranking complaints.
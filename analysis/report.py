"""Write analysis/outputs/report.md (all Study 2 results) and the Study 2 section of README.md."""
from datetime import date

import pandas as pd

import config as C
import readme_sections

CAPTIONS = {
    "data_funnel.png": "Reviews left after each cleaning step, per app (log scale). The analysis set keeps reviews written "
                       f"since {C.MIN_REVIEW_DATE} that mention booking details such as itineraries, confirmations or boarding passes.",
    "ratings_by_app.png": "Each bar splits one app's booking-related reviews by star rating; apps are sorted by their share of "
                          "1\u20132 star reviews (label). n is the number of reviews per app.",
    "reviews_over_time.png": "Booking-related reviews per quarter, one panel per app. Y-axes differ, so compare shapes, not heights.",
    "rating_by_version.png": "Mean star rating for each app's most recent versions with 10+ reviews; labels give the mean and review count.",
    "length_by_rating.png": "Words per review by star rating. Boxes show the middle half of reviews, the line is the median; outliers are hidden.",
    "tfidf_low_vs_high.png": "Words and two-word phrases whose average TF-IDF weight differs most between 1\u20132 star (left) and "
                             "4\u20135 star (right) reviews. Longer bars mean the term is more typical of that group.",
    "sentiment_by_rating.png": "VADER sentiment of each review's wording (\u22121 negative to +1 positive) by star rating, a check that "
                               "wording and stars agree.",
    "sentiment_by_app.png": "Average VADER sentiment per app; n is the number of reviews scored.",
    "complaint_topics.png": "1\u20132 star reviews per complaint topic found by BERTopic and named by the team after reading 20 "
                            "examples each. Color shows whether the topic fits our trust focus (wrong, missing or out-of-date information).",
    "benchmark_heatmap.png": "Share of each app's 1\u20132 star reviews that falls in each complaint topic (rows sum to 100%). "
                             f"Grey rows (\u201ctoo few\u201d) have under {C.MIN_LOW_STAR_REVIEWS} low-star reviews and do not set the color scale; read them with caution.",
}


def md_table(df, index=True):
    df = df.reset_index() if index else df
    head = "| " + " | ".join(map(str, df.columns)) + " |"
    sep = "| " + " | ".join("---" for _ in df.columns) + " |"
    rows = ["| " + " | ".join(str(v) for v in row) + " |" for row in df.itertuples(index=False)]
    return "\n".join([head, sep] + rows)


def read(name, **kw):
    path = C.OUT_DIR / name
    return pd.read_csv(path, **kw) if path.exists() else None


def fig(name, prefix="figures/"):
    if not (C.FIG_DIR / name).exists():
        return []
    return [f"![{name}]({prefix}{name})", "", f"*{CAPTIONS[name]}*", ""]


def top_topics_table(low, labels, k=6):
    """Complaint topics with counts, share, the apps they come from, and trust relevance."""
    t = low[low["complaint"] != "Other / unclear"]
    rows = []
    for name, g in t.groupby("complaint"):
        apps = g["app_name"].value_counts()
        main_apps = ", ".join(f"{a} ({v})" for a, v in apps.head(2).items())
        rows.append({"Complaint topic": name, "Reviews": len(g), "Share": f"{len(g) / len(t):.0%}",
                     "Main apps (reviews)": main_apps, "Trust-related": labels.get(name, "")})
    out = pd.DataFrame(rows).sort_values("Reviews", ascending=False)
    return out.head(k), len(t)


def label_status():
    """One line saying who named the topics and how many a team member has reviewed."""
    if not C.LABELS_FILE.exists():
        return ""
    lab = pd.read_csv(C.LABELS_FILE)
    lab = lab[lab["topic"] != -1]
    if lab.empty:
        return ""
    def filled(col):
        return lab[col].fillna("").astype(str).str.strip() if col in lab else pd.Series("", index=lab.index)
    by = sorted(set(v for v in filled("labeled_by") if v))
    reviewed = int((filled("reviewed_by") != "").sum())
    line = (f"Topic names drafted by {', '.join(by) if by else 'not recorded'}; "
            f"reviewed by a team member for {reviewed} of {len(lab)} topics.")
    if reviewed < len(lab):
        line += (" Review pending: check each name against `analysis/outputs/topic_examples.md` and add your name "
                 "in the `reviewed_by` column of `analysis/topic_labels.csv`.")
    return line


def main():
    cleaning = read("cleaning_summary.csv", index_col=0)
    eda = read("eda_summary.csv", index_col=0)
    tfidf = read("tfidf_low_vs_high.csv")
    sent = read("sentiment_by_app.csv", index_col=0)
    topics = read("topic_info.csv", index_col=0)
    matrix = read("benchmark_matrix.csv", index_col=0)
    cand = read("candidates.csv", index_col=0)
    apps = ", ".join(dict.fromkeys(a["name"] for a in C.APPS if a.get("enabled")))

    L = ["# Study 2: App-review benchmark results", "",
         f"Generated {date.today().isoformat()} by `analysis/run_all.py`. Apps: {apps}. "
         f"Stores: {', '.join(c.upper() for c in C.COUNTRIES)}. Reviews since {C.MIN_REVIEW_DATE}.", ""]
    if cleaning is not None:
        L += ["## 1\u20132. Collection and cleaning", "", md_table(cleaning), ""] + fig("data_funnel.png")
    if eda is not None:
        L += ["## 3. Exploration", "", md_table(eda), ""]
        for f in ["ratings_by_app.png", "reviews_over_time.png", "rating_by_version.png", "length_by_rating.png"]:
            L += fig(f)
    if tfidf is not None:
        L += ["## 4a. Distinctive words (TF-IDF)", "",
              f"**More typical of 1\u20132 star reviews:** {', '.join(tfidf.head(15)['term'])}", "",
              f"**More typical of 4\u20135 star reviews:** {', '.join(tfidf.tail(15)['term'][::-1])}", ""] + fig("tfidf_low_vs_high.png")
    if sent is not None:
        L += ["## 4b. Sentiment (VADER)", "", "`mismatch_share` is the share of reviews whose stars and wording disagree.", "",
              md_table(sent), ""] + fig("sentiment_by_rating.png") + fig("sentiment_by_app.png")
    if topics is not None:
        L += [f"## 4c. Complaint topics in low-star reviews ({topics['method'].iloc[0]})", "",
              md_table(topics.drop(columns="method")), ""] + fig("complaint_topics.png")
    if matrix is not None:
        status = label_status()
        L += ["## 5. Benchmark: app \u00d7 complaint", "", status, "",
              "Example reviews per topic are in `topic_examples.md`; topic names come from `analysis/topic_labels.csv`.", ""]
        L += fig("benchmark_heatmap.png") + [md_table((matrix * 100).round(0).astype(int).astype(str) + "%"), ""]
    if cand is not None:
        L += ["## 6. Candidate complaints", "",
              "Ranked by share of low-star reviews, how many apps (with enough reviews) show the complaint in 10%+ of their "
              "low-star reviews, and how often the wording is about wrong, missing or out-of-date information.", "",
              md_table(cand), ""]
    limitations = (f"Apple's feed returns only recent reviews (up to 500 per app per store) and can return fewer when it "
                   f"rate-limits requests; reviewers are self-selected, so shares are relative signals, not prevalence. The "
                   f"booking-detail filter is keyword-based. Only reviews since {C.MIN_REVIEW_DATE} are analyzed. Apps with fewer "
                   f"than {C.MIN_LOW_STAR_REVIEWS} low-star reviews appear in the heatmap but are not counted when ranking complaints.")
    L += ["## Limitations", "", limitations]
    (C.OUT_DIR / "report.md").write_text("\n".join(L), encoding="utf-8")
    print("Wrote analysis/outputs/report.md")

    # README section
    low_path = C.DATA_DIR / "low_star_topics.csv"
    if low_path.exists() and cleaning is not None:
        low = pd.read_csv(low_path)
        labels_df = pd.read_csv(C.LABELS_FILE) if C.LABELS_FILE.exists() else pd.DataFrame(columns=["topic", "label", "trust_related"])
        name_map = {r.topic: (r.label if isinstance(r.label, str) and r.label.strip() else f"Topic {r.topic}")
                    for r in labels_df.itertuples()}
        name_map[-1] = "Other / unclear"
        low["complaint"] = low["topic"].map(name_map).fillna(low["topic"].map(lambda t: f"Topic {t}"))
        trust = {name_map.get(r.topic): str(r.trust_related) for r in labels_df.itertuples() if isinstance(r.trust_related, str)}
        table, n_low = top_topics_table(low, trust)
        n_kept = int(cleaning["analysis_set"].sum())
        unnamed = any(str(c).startswith("Topic ") for c in table["Complaint topic"])
        body = [f"*Generated by `make analyze` / `make labels` on {date.today().isoformat()}.*", "",
                f"{int(cleaning['raw'].sum()):,} reviews collected from {cleaning.shape[0]} apps; **{n_kept:,}** booking-related "
                f"reviews since {C.MIN_REVIEW_DATE} were analyzed, of which **{n_low}** are 1\u20132 stars and fall into a named "
                "complaint topic.", ""]
        if unnamed:
            body += ["> Topic names are not filled in yet: read `analysis/outputs/topic_examples.md`, name each topic in "
                     "`analysis/topic_labels.csv`, then run `make labels`.", ""]
        status = label_status()
        if status:
            body += [f"*{status}*", ""]
        body += ["Top complaint topics:", "", md_table(table, index=False), ""]
        for f in ["complaint_topics.png", "benchmark_heatmap.png", "ratings_by_app.png"]:
            body += fig(f, prefix="analysis/outputs/figures/")
        body += ["All figures and tables: [`analysis/outputs/report.md`](analysis/outputs/report.md)."]
        readme_sections.update("STUDY2", "\n".join(body))


if __name__ == "__main__":
    main()

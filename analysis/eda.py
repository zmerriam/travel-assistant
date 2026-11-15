"""Step 3: explore the analysis set.

Figures (analysis/outputs/figures/):
  data_funnel.png        how many reviews survive each cleaning step, per app
  ratings_by_app.png     star-rating mix per app, sorted by share of 1-2 star reviews
  reviews_over_time.png  reviews per quarter, one panel per app
  rating_by_version.png  mean rating of recent app versions (10+ reviews each)
  length_by_rating.png   review length by star rating
Table: analysis/outputs/eda_summary.csv
"""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

import config as C
from plotstyle import APP_COLORS, INK, MUTED, STAR_COLORS, poss, save, titles


def load():
    df = pd.read_csv(C.DATA_DIR / "reviews_analysis.csv", dtype={"version": str})
    df["date"] = pd.to_datetime(df["date"], utc=True, errors="coerce")
    return df


def data_funnel():
    s = pd.read_csv(C.OUT_DIR / "cleaning_summary.csv", index_col=0)
    stages = [c for c in s.columns if c != "kept_share"]
    labels = {"raw": "Collected", "after_dedup": "After removing duplicates", "analysis_set": "Analysis set"}
    s = s.sort_values("raw")
    fig, ax = plt.subplots(figsize=(9, 0.55 * len(s) + 2.2))
    markers = ["o", "s", "D", "^"]
    for i, app in enumerate(s.index):
        vals = s.loc[app, stages].clip(lower=1)
        ax.plot(vals, [i] * len(vals), color="#cccccc", lw=2, zorder=1)
        for j, st in enumerate(stages):
            style = dict(facecolors="none", edgecolors="#777777", s=120, linewidths=1.3) if j == 0 else \
                dict(color=["#999999", "#666666", "#56B4E9", "#0072B2"][j % 4], s=55)
            ax.scatter(vals[st], i, marker=markers[j % 4], zorder=2 + j,
                       label=labels.get(st, st.replace("since_", "Written since ")) if i == 0 else None, **style)
        ax.text(vals[stages[-1]] / 1.12, i, f"{int(s.loc[app, stages[-1]])}", ha="right", va="center", fontsize=8.5, color=INK)
    ax.set_xscale("log")
    ax.set_yticks(range(len(s)), s.index)
    ax.set_xlabel("Number of reviews (log scale)")
    ax.legend(loc="lower right", fontsize=8.5)
    total_raw, total_kept = int(s["raw"].sum()), int(s[stages[-1]].sum())
    titles(fig, f"{total_kept:,} of {total_raw:,} collected reviews made it into the analysis",
           "Reviews left after each cleaning step, per app. The analysis set keeps recent reviews that mention booking details.")
    save(fig, "data_funnel.png", top=0.84)


def ratings_by_app(df):
    share = pd.crosstab(df["app_name"], df["rating"], normalize="index").reindex(columns=[1, 2, 3, 4, 5], fill_value=0)
    n = df.groupby("app_name").size()
    share["low"] = share[1] + share[2]
    share = share.sort_values("low")
    fig, ax = plt.subplots(figsize=(9, 0.55 * len(share) + 2.2))
    left = pd.Series(0.0, index=share.index)
    for star in [1, 2, 3, 4, 5]:
        ax.barh(range(len(share)), share[star], left=left, color=STAR_COLORS[star], height=0.65, label=f"{star}\u2605")
        left += share[star]
    for i, app in enumerate(share.index):
        ax.text(share.loc[app, "low"] / 2, i, f"{share.loc[app, 'low']:.0%}", ha="center", va="center",
                fontsize=8.5, color="white" if share.loc[app, "low"] > 0.12 else INK)
    ax.set_yticks(range(len(share)), [f"{a} (n={n[a]})" for a in share.index])
    ax.set_xlim(0, 1)
    ax.xaxis.set_major_formatter(plt.FuncFormatter(lambda v, _: f"{v:.0%}"))
    ax.legend(ncol=5, loc="upper center", bbox_to_anchor=(0.5, -0.12), fontsize=8.5)
    big = share[n.reindex(share.index) >= 20] if (n >= 20).any() else share   # ignore apps with few reviews
    hi, lo = big["low"].idxmax(), big["low"].idxmin()
    titles(fig, f"{poss(hi)} reviews are the most negative ({share.loc[hi, 'low']:.0%} 1\u20132 stars); {poss(lo)} the least ({share.loc[lo, 'low']:.0%})",
           "Share of each app's booking-related reviews by star rating. Labels show the 1\u20132 star share.")
    save(fig, "ratings_by_app.png", top=0.84)


def reviews_over_time(df, min_reviews=10):
    d = df.dropna(subset=["date"]).copy()
    d["quarter"] = d["date"].dt.tz_localize(None).dt.to_period("Q").dt.to_timestamp()
    apps = [a for a, k in d.groupby("app_name").size().sort_values(ascending=False).items() if k >= min_reviews]
    fig, axes = plt.subplots(len(apps), 1, figsize=(9, 1.25 * len(apps) + 1.6), sharex=True, squeeze=False)
    quarters = pd.period_range(d["quarter"].min(), d["quarter"].max(), freq="Q").to_timestamp()
    for ax, app in zip(axes[:, 0], apps):
        q = d[d["app_name"] == app].groupby("quarter").size().reindex(quarters, fill_value=0)
        ax.bar(q.index, q.values, width=70, color=APP_COLORS.get(app, "#777777"))
        ax.set_ylabel(app, rotation=0, ha="right", va="center", fontsize=9)
        ax.tick_params(axis="y", labelsize=8)
    recent = (d["date"].dt.year >= 2025).mean()
    titles(fig, f"{recent:.0%} of the analyzed reviews were posted in 2025 or 2026",
           f"Booking-related reviews per quarter, one panel per app (apps with {min_reviews}+ reviews; y-axes differ). "
           "Apple's feed returns each store's latest reviews, so earlier quarters are under-sampled.")
    save(fig, "reviews_over_time.png", top=0.87)


def rating_by_version(df, min_reviews=10, top_n=8):
    d = df.dropna(subset=["version"])
    keep = []
    for app, sub in d.groupby("app_name"):
        stats = sub.groupby("version")["rating"].agg(["mean", "count"])
        stats = stats[stats["count"] >= min_reviews]
        if not stats.empty:
            latest = sub.groupby("version")["date"].max().loc[stats.index].sort_values().tail(top_n)
            keep.append((app, stats.loc[latest.index]))
    if not keep:
        return
    fig, axes = plt.subplots(len(keep), 1, figsize=(9, 1.9 * len(keep) + 1.4), squeeze=False)
    for ax, (app, stats) in zip(axes[:, 0], keep):
        ax.bar(range(len(stats)), stats["mean"], color=APP_COLORS.get(app, "#777777"), width=0.6)
        for i, (m, n) in enumerate(zip(stats["mean"], stats["count"])):
            ax.text(i, m + 0.1, f"{m:.1f} (n={n})", ha="center", fontsize=7.5, color=MUTED)
        ax.set_xticks(range(len(stats)), stats.index, fontsize=8)
        ax.set_xlim(-0.6, top_n - 0.4)
        ax.set_ylim(0, 5.6)
        ax.set_ylabel("Mean \u2605")
        ax.set_title(app, fontsize=10)
    titles(fig, "Average rating of each app's most recent versions",
           f"Versions with {min_reviews}+ booking-related reviews, oldest to newest; labels show mean stars and review count")
    save(fig, "rating_by_version.png", top=0.88)


def length_by_rating(df):
    data = [df.loc[df["rating"] == s, "word_count"].dropna() for s in range(1, 6)]
    med = [x.median() for x in data]
    fig, ax = plt.subplots(figsize=(8, 4.4))
    bp = ax.boxplot(data, showfliers=False, patch_artist=True, widths=0.55)
    for patch, s in zip(bp["boxes"], range(1, 6)):
        patch.set_facecolor(STAR_COLORS[s]); patch.set_alpha(0.85)
    for m in bp["medians"]:
        m.set_color(INK)
    ax.set_xticks(range(1, 6), [f"{s}\u2605\n(n={len(x)})" for s, x in zip(range(1, 6), data)])
    ax.set_ylabel("Words per review")
    lo_m, hi_m = min(med), max(med)
    if (hi_m - lo_m) / hi_m < 0.25:
        headline = f"Reviews are about the same length at every star rating (medians {lo_m:.0f}\u2013{hi_m:.0f} words)"
    else:
        headline = f"1-star reviews run {'longer' if med[0] > med[4] else 'shorter'} than 5-star reviews (median {med[0]:.0f} vs {med[4]:.0f} words)"
    titles(fig, headline,
           "Words per booking-related review by star rating (boxes show the middle 50%; outliers hidden)")
    save(fig, "length_by_rating.png")


def summary_table(df):
    g = df.groupby("app_name")
    out = pd.DataFrame({
        "reviews": g.size(),
        "mean_stars": g["rating"].mean().round(2),
        "low_share": g["rating"].apply(lambda s: s.isin(C.LOW_STARS).mean()).round(2),
        "median_words": g["word_count"].median(),
        "first_review": g["date"].min().dt.date,
        "last_review": g["date"].max().dt.date,
    })
    out.to_csv(C.OUT_DIR / "eda_summary.csv")
    return out


def main():
    C.FIG_DIR.mkdir(parents=True, exist_ok=True)
    for old in ["volume_by_month.png"]:                    # replaced by reviews_over_time.png
        (C.FIG_DIR / old).unlink(missing_ok=True)
    df = load()
    data_funnel()
    ratings_by_app(df)
    reviews_over_time(df)
    rating_by_version(df)
    length_by_rating(df)
    print(summary_table(df).to_string())


if __name__ == "__main__":
    main()

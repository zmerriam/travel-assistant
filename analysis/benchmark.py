"""Steps 5-6: benchmark apps by complaint topic and shortlist complaints to design around.

Output: analysis/outputs/benchmark_matrix.csv (+ counts), figures/benchmark_heatmap.png,
        topic_examples.md (20 reviews per topic to read), candidates.csv,
        analysis/topic_labels.csv (template the team fills in; never overwritten)
"""
import re
import textwrap

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

import config as C
from plotstyle import INK, MUTED, TRUST_COLORS, poss, save, titles

TRUST_RE = re.compile("|".join(C.TRUST_PATTERNS), re.IGNORECASE)


OTHER = "Other / unclear"


def _labels_match(labels, low):
    """True if the labels file was written for the current topics (same topic numbers and words)."""
    current = low.groupby("topic")["topic_words"].first()
    saved = labels.set_index("topic")["top_words"].astype(str)
    return set(current.index) == set(saved.index) and all(saved.get(t) == str(w) for t, w in current.items())


def load_labels(low):
    """Read team labels if present and still valid; otherwise create a fresh template."""
    labels = pd.read_csv(C.LABELS_FILE) if C.LABELS_FILE.exists() else None
    if labels is not None and not _labels_match(labels, low):
        old = C.LABELS_FILE.with_name("topic_labels_old.csv")
        C.LABELS_FILE.replace(old)
        print(f"Topics changed since {C.LABELS_FILE.name} was written; saved it as {old.name} and made a new one.")
        labels = None
    if labels is None:
        labels = (low.groupby("topic").agg(reviews=("text", "size"), top_words=("topic_words", "first"))
                  .sort_values("reviews", ascending=False).reset_index())
        labels["label"] = ""
        labels["trust_related"] = ""
        labels["notes"] = ""
        labels["labeled_by"] = ""       # who wrote the name (note AI drafts, e.g. "Claude (AI draft)")
        labels["reviewed_by"] = ""      # team member who checked it against topic_examples.md
        labels.to_csv(C.LABELS_FILE, index=False)
        print(f"Created {C.LABELS_FILE.name}: fill in 'label' after reading topic_examples.md, then rerun.")
    for col in ["labeled_by", "reviewed_by"]:      # files from before these columns existed
        if col not in labels:
            labels[col] = ""
            labels.to_csv(C.LABELS_FILE, index=False)
    labels["label"] = labels["label"].fillna("").astype(str).str.strip()
    names = {r.topic: (r.label if r.label else f"Topic {r.topic}: {str(r.top_words).split(',')[0]}")
             for r in labels.itertuples()}
    names[-1] = OTHER
    return names


def write_examples(low, names):
    lines = ["# Example low-star reviews per topic", "",
             f"Read these to name each topic, then fill in `analysis/{C.LABELS_FILE.name}`.", ""]
    for topic, grp in low.groupby("topic"):
        sample = grp.sample(min(C.EXAMPLES_PER_TOPIC, len(grp)), random_state=C.RANDOM_STATE)
        lines += [f"## {names[topic]} ({len(grp)} reviews)", f"Top words: {grp['topic_words'].iloc[0]}", ""]
        for r in sample.itertuples():
            text = str(r.text).replace("\n", " ")
            lines.append(f"- [{r.app_name}, {r.rating}\u2605] {text[:400]}{'...' if len(text) > 400 else ''}")
        lines.append("")
    (C.OUT_DIR / "topic_examples.md").write_text("\n".join(lines), encoding="utf-8")


def matrix(low):
    counts = pd.crosstab(low["app_name"], low["complaint"])
    share = counts.div(counts.sum(axis=1), axis=0).round(3)
    order = [c for c in counts.sum().sort_values(ascending=False).index if c != OTHER]
    if OTHER in counts.columns:
        order.append(OTHER)                     # keep the unclear group last
    counts, share = counts[order], share[order]
    counts.to_csv(C.OUT_DIR / "benchmark_counts.csv")
    share.to_csv(C.OUT_DIR / "benchmark_matrix.csv")

    # Apps with too few low-star reviews go to the bottom so they don't draw the eye
    n_low = counts.sum(axis=1)
    rows = sorted(share.index, key=lambda a: (n_low[a] < C.MIN_LOW_STAR_REVIEWS, -n_low[a]))
    sh = share.loc[rows]
    fig, ax = plt.subplots(figsize=(1.15 * len(order) + 3.4, 0.62 * len(sh) + 2.8))
    thin = [n_low[a] < C.MIN_LOW_STAR_REVIEWS for a in sh.index]
    solid = sh[[not t for t in thin]]
    vmax = max(0.01, (solid if not solid.empty else sh).values.max())   # thin rows don't set the color scale
    cmap = plt.get_cmap("Reds")
    rgba = cmap(np.clip(sh.values / vmax, 0, 1))
    rgba[np.array(thin)] = (0.94, 0.94, 0.94, 1.0)                     # thin rows in grey
    ax.imshow(rgba, aspect="auto")
    im = plt.cm.ScalarMappable(cmap=cmap, norm=plt.Normalize(0, vmax))
    ax.set_xticks(range(len(order)), [textwrap.fill(c, 16) for c in order], fontsize=8)
    ax.set_yticks(range(len(sh)), [f"{a} (n={n_low[a]}{', too few' if n_low[a] < C.MIN_LOW_STAR_REVIEWS else ''})" for a in sh.index])
    for i in range(sh.shape[0]):
        for j in range(sh.shape[1]):
            v = sh.values[i, j]
            ax.text(j, i, f"{v:.0%}", ha="center", va="center", fontsize=8,
                    color=MUTED if thin[i] else ("white" if v > 0.6 * vmax else INK))
    ax.spines[:].set_visible(False)
    cb = fig.colorbar(im, ax=ax, fraction=0.025, pad=0.01)
    cb.ax.yaxis.set_major_formatter(plt.FuncFormatter(lambda v, _: f"{v:.0%}"))
    enough = [a for a in sh.index if n_low[a] >= C.MIN_LOW_STAR_REVIEWS]
    topic_cols = [c for c in order if c != OTHER]
    if enough and topic_cols:
        a0 = enough[0]
        c0 = sh.loc[a0, topic_cols].idxmax()
        headline = f"{poss(a0)} biggest complaint is \u201c{c0}\u201d ({sh.loc[a0, c0]:.0%} of its low-star reviews)"
    else:
        headline = "Where each app's complaints fall"
    titles(fig, headline, f"Share of each app's 1\u20132 star reviews in each complaint topic (rows sum to 100%). "
           f"Grey rows (\u201ctoo few\u201d) have under {C.MIN_LOW_STAR_REVIEWS} low-star reviews.")
    save(fig, "benchmark_heatmap.png", top=0.86)
    return share


def topic_chart(low, labels_df):
    """Bar chart of complaint topics, colored by whether they fit the trust focus."""
    trust = {}
    if labels_df is not None and "trust_related" in labels_df:
        names = low.groupby("topic")["complaint"].first()
        for r in labels_df.itertuples():
            if r.topic in names.index:
                trust[names[r.topic]] = str(r.trust_related).strip().lower()
    t = low[low["complaint"] != OTHER]
    counts = t["complaint"].value_counts().sort_values()
    total = len(t)
    fig, ax = plt.subplots(figsize=(9.5, 0.5 * len(counts) + 2.2))
    colors = [TRUST_COLORS.get(trust.get(c, ""), "#9ecae1") for c in counts.index]
    ax.barh(range(len(counts)), counts.values, color=colors, height=0.65)
    for i, v in enumerate(counts.values):
        ax.text(v + total * 0.004, i, f"{v} ({v / total:.0%})", va="center", fontsize=8.5, color=INK)
    ax.set_yticks(range(len(counts)), [textwrap.fill(c, 48) for c in counts.index], fontsize=8.5)
    ax.set_xlabel("Low-star reviews")
    ax.set_xlim(0, counts.max() * 1.18)
    if trust:
        from matplotlib.patches import Patch
        ax.legend(handles=[Patch(color=TRUST_COLORS[k], label=f"Trust-related: {k}") for k in ["yes", "partly", "no"]],
                  loc="lower right", fontsize=8.5)
    top = counts.index[-1]
    titles(fig, f"Most common complaint: \u201c{top}\u201d ({counts.iloc[-1] / total:.0%} of low-star reviews)",
           f"1\u20132 star reviews per complaint topic across all apps (n = {total}; unclear reviews excluded)")
    save(fig, "complaint_topics.png", top=0.86)


def candidates(low, share):
    """Rank topics to help the team pick 1-3 complaints (step 6). The final pick is a team decision."""
    low = low[low["complaint"] != OTHER]
    n_low = low.groupby("app_name").size()
    enough = n_low[n_low >= C.MIN_LOW_STAR_REVIEWS].index      # apps with enough reviews to count
    share = share.loc[share.index.isin(enough), [c for c in share.columns if c != OTHER]]
    g = low.groupby("complaint")
    out = pd.DataFrame({
        "reviews": g.size(),
        "share_of_low_star": (g.size() / len(low)).round(3),
        "apps_with_10pct_plus": (share >= 0.10).sum(axis=0),
        "trust_wording_rate": g["text"].apply(lambda s: s.str.contains(TRUST_RE).mean()).round(2),
    }).fillna(0)
    out["apps_with_10pct_plus"] = out["apps_with_10pct_plus"].astype(int)
    n_apps = max(1, share.shape[0])
    out["score"] = (out["share_of_low_star"] * (out["apps_with_10pct_plus"] / n_apps + 0.5)
                    * (1 + out["trust_wording_rate"])).round(4)
    out = out.sort_values("score", ascending=False)
    out.to_csv(C.OUT_DIR / "candidates.csv")
    return out


def main():
    low = pd.read_csv(C.DATA_DIR / "low_star_topics.csv")
    names = load_labels(low)
    low["complaint"] = low["topic"].map(names)
    write_examples(low, names)
    share = matrix(low)
    topic_chart(low, pd.read_csv(C.LABELS_FILE) if C.LABELS_FILE.exists() else None)
    cand = candidates(low, share)
    print(cand.to_string())


if __name__ == "__main__":
    main()

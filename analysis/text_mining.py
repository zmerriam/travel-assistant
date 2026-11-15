"""Step 4: mine the review text.

4a  Distinctive words and phrases (TF-IDF) in 1-2 star vs 4-5 star reviews
4b  Sentiment with VADER
4c  Complaint topics in low-star reviews with BERTopic (falls back to NMF if BERTopic is missing)

Output: analysis/outputs/tfidf_low_vs_high.csv, sentiment_by_app.csv, topic_info.csv,
        data/app_reviews/low_star_topics.csv and figures
"""
import warnings

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, CountVectorizer, TfidfVectorizer

import config as C
from plotstyle import APP_COLORS, INK, MUTED, STAR_COLORS, save, titles

STOP = list(ENGLISH_STOP_WORDS.union(C.EXTRA_STOPWORDS))


def load():
    return pd.read_csv(C.DATA_DIR / "reviews_analysis.csv", dtype={"version": str})


# ---------- 4a: TF-IDF ----------
def tfidf_low_vs_high(df, top_n=20):
    sub = df[df["rating"].isin(C.LOW_STARS + C.HIGH_STARS)].copy()
    sub["group"] = np.where(sub["rating"].isin(C.LOW_STARS), "low", "high")
    min_df = 3 if len(sub) >= 200 else 2
    vec = TfidfVectorizer(stop_words=STOP, ngram_range=(1, 2), min_df=min_df, max_df=0.9, sublinear_tf=True)
    X = vec.fit_transform(sub["text"])
    terms = np.array(vec.get_feature_names_out())
    low = np.asarray(X[(sub["group"] == "low").to_numpy()].mean(axis=0)).ravel()
    high = np.asarray(X[(sub["group"] == "high").to_numpy()].mean(axis=0)).ravel()
    res = pd.DataFrame({"term": terms, "low_mean": low, "high_mean": high})
    res["difference"] = res["low_mean"] - res["high_mean"]
    res = res.sort_values("difference", ascending=False)
    res.round(4).to_csv(C.OUT_DIR / "tfidf_low_vs_high.csv", index=False)

    plot_tfidf(res, top_n=15)
    return res


def plot_tfidf(res, top_n=15):
    top_low = res.head(top_n).iloc[::-1]
    top_high = res.tail(top_n)
    fig, axes = plt.subplots(1, 2, figsize=(11, 6))
    axes[0].barh(top_low["term"], top_low["difference"], color=STAR_COLORS[1])
    axes[0].set_title("More typical of 1\u20132 star reviews", fontsize=10.5)
    axes[1].barh(top_high["term"], -top_high["difference"], color=STAR_COLORS[5])
    axes[1].set_title("More typical of 4\u20135 star reviews", fontsize=10.5)
    for ax in axes:
        ax.set_xlabel("Difference in average TF-IDF weight")
        ax.tick_params(axis="y", labelsize=9)
    def distinct(terms, k=3):
        """Top terms without repeats like "boarding", "pass", "boarding pass"."""
        picked = []
        for t in list(terms)[:40]:
            words = set(t.split())
            if len(words) > 1 and words <= {w for p in picked for w in p.split()}:
                picked = [p for p in picked if not set(p.split()) <= words] + [t]   # phrase replaces its words
            elif not any(words & set(p.split()) for p in picked):
                picked.append(t)
            if len(picked) >= k + 1:
                break
        return ", ".join(f"\u201c{t}\u201d" for t in picked[:k])
    lows = distinct(res["term"])
    highs = distinct(res["term"][::-1])
    titles(fig, f"Low-star reviews stand out for {lows}; high-star reviews for {highs}",
           f"Words and phrases whose TF-IDF weight differs most between 1\u20132 star and 4\u20135 star reviews (top {top_n} each)")
    save(fig, "tfidf_low_vs_high.png", top=0.86)


# ---------- 4b: VADER ----------
def add_sentiment(df):
    try:
        from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
    except ImportError:
        warnings.warn("vaderSentiment is not installed; skipping sentiment (pip install vaderSentiment).")
        df["vader_compound"] = np.nan
        return df, None
    sia = SentimentIntensityAnalyzer()
    df["vader_compound"] = df["text"].map(lambda t: sia.polarity_scores(str(t))["compound"])
    # Star rating and wording disagree: worth reading when labeling topics.
    df["sentiment_mismatch"] = ((df["rating"] >= 4) & (df["vader_compound"] <= -0.05)) | \
                               ((df["rating"] <= 2) & (df["vader_compound"] >= 0.5))
    by_app = df.groupby("app_name").agg(
        mean_compound=("vader_compound", "mean"),
        negative_share=("vader_compound", lambda s: (s <= -0.05).mean()),
        mismatch_share=("sentiment_mismatch", "mean"),
    ).round(3)
    by_app.to_csv(C.OUT_DIR / "sentiment_by_app.csv")

    plot_sentiment(df, by_app)
    return df, by_app


def plot_sentiment(df, by_app=None):
    """Figures from stored VADER scores (no re-scoring needed)."""
    d = df.dropna(subset=["vader_compound"])
    if d.empty:
        return
    data = [d.loc[d["rating"] == s, "vader_compound"] for s in range(1, 6)]
    med = [x.median() for x in data]
    fig, ax = plt.subplots(figsize=(8, 4.4))
    bp = ax.boxplot(data, showfliers=False, patch_artist=True, widths=0.55)
    for patch, s in zip(bp["boxes"], range(1, 6)):
        patch.set_facecolor(STAR_COLORS[s]); patch.set_alpha(0.85)
    for m in bp["medians"]:
        m.set_color(INK)
    ax.axhline(0, color="#999999", lw=0.8)
    ax.set_xticks(range(1, 6), [f"{s}\u2605\n(n={len(x)})" for s, x in zip(range(1, 6), data)])
    ax.set_ylabel("VADER compound score")
    rising = all(b >= a for a, b in zip(med, med[1:]))
    lead = "Wording tracks the stars" if rising else "Wording and stars mostly agree"
    titles(fig, f"{lead}: median sentiment {med[0]:+.2f} at 1\u2605 vs {med[4]:+.2f} at 5\u2605",
           "VADER compound score per review (\u22121 most negative, +1 most positive), by star rating")
    save(fig, "sentiment_by_rating.png")

    if by_app is None:
        by_app = d.groupby("app_name")["vader_compound"].mean().to_frame("mean_compound")
    n = d.groupby("app_name").size()
    m = by_app["mean_compound"].sort_values()
    fig, ax = plt.subplots(figsize=(8, 0.5 * len(m) + 2))
    few = [n[a] < 20 for a in m.index]
    ax.barh(range(len(m)), m.values, color=[APP_COLORS.get(a, "#777777") for a in m.index], height=0.6,
            alpha=None)
    for bar, f in zip(ax.patches, few):
        if f:
            bar.set_alpha(0.35)
    for i, (a, v) in enumerate(m.items()):
        ax.text(v + (0.02 if v >= 0 else -0.02), i, f"{v:+.2f}", va="center", ha="left" if v >= 0 else "right", fontsize=8.5)
    ax.axvline(0, color="#999999", lw=0.8)
    ax.set_yticks(range(len(m)), [f"{a} (n={n[a]}{', few' if n[a] < 20 else ''})" for a in m.index])
    ax.set_xlim(-1, 1)
    ax.set_xlabel("Average VADER compound score")
    big = m[[n[a] >= 20 for a in m.index]] if any(n[a] >= 20 for a in m.index) else m
    titles(fig, f"{big.index[0]} reviews read most negative; {big.index[-1]} most positive",
           "Average sentiment of each app's booking-related reviews (\u22121 to +1). Faded bars: under 20 reviews.")
    save(fig, "sentiment_by_app.png", top=0.84)


# ---------- 4c: topics ----------
def _min_topic_size(n):
    return C.MIN_TOPIC_SIZE or int(max(5, min(30, n // 40)))


def topics_bertopic(docs):
    from bertopic import BERTopic
    from umap import UMAP
    umap_model = UMAP(n_neighbors=15, n_components=5, min_dist=0.0, metric="cosine", random_state=C.RANDOM_STATE)
    vectorizer = CountVectorizer(stop_words=STOP, ngram_range=(1, 2), min_df=2)
    model = BERTopic(embedding_model="all-MiniLM-L6-v2", umap_model=umap_model, vectorizer_model=vectorizer,
                     min_topic_size=_min_topic_size(len(docs)), seed_topic_list=C.SEED_TOPICS)
    topics, _ = model.fit_transform(docs)
    if -1 in topics and C.OUTLIER_THRESHOLD is not None:
        # move an unclear review into a topic only if it is close enough; the rest stay "Other / unclear"
        topics = model.reduce_outliers(docs, topics, strategy="c-tf-idf", threshold=C.OUTLIER_THRESHOLD)
        model.update_topics(docs, topics=topics, vectorizer_model=vectorizer)
    words = {t: ", ".join(w for w, _ in model.get_topic(t)[:8]) for t in set(topics) if t != -1}
    words[-1] = "(unclear: not close to any topic)"
    return list(topics), words, "BERTopic"


def topics_nmf(docs):
    from sklearn.decomposition import NMF
    vec = TfidfVectorizer(stop_words=STOP, ngram_range=(1, 2), min_df=2, max_df=0.9, sublinear_tf=True)
    X = vec.fit_transform(docs)
    k = min(C.FALLBACK_N_TOPICS, max(2, X.shape[0] // 10))
    nmf = NMF(n_components=k, random_state=C.RANDOM_STATE, init="nndsvda", max_iter=500)
    W = nmf.fit_transform(X)
    terms = vec.get_feature_names_out()
    words = {t: ", ".join(terms[i] for i in comp.argsort()[::-1][:8]) for t, comp in enumerate(nmf.components_)}
    return list(W.argmax(axis=1)), words, "NMF (fallback)"


def low_star_topics(df):
    low = df[df["rating"].isin(C.LOW_STARS)].copy().reset_index(drop=True)
    docs = low["text"].astype(str).tolist()
    try:
        topics, words, method = topics_bertopic(docs)
    except ImportError:
        warnings.warn("BERTopic is not installed; using NMF topics instead (pip install bertopic).")
        topics, words, method = topics_nmf(docs)
    low["topic"] = topics
    low["topic_words"] = low["topic"].map(words)
    info = low.groupby("topic").agg(reviews=("text", "size"), top_words=("topic_words", "first"))
    info["share"] = (info["reviews"] / len(low)).round(3)
    info = info.sort_values("reviews", ascending=False)
    info.insert(0, "method", method)
    info.to_csv(C.OUT_DIR / "topic_info.csv")
    low.to_csv(C.DATA_DIR / "low_star_topics.csv", index=False)
    return low, info


def main():
    C.FIG_DIR.mkdir(parents=True, exist_ok=True)
    df = load()
    tf = tfidf_low_vs_high(df)
    print("Top low-star terms:", ", ".join(tf.head(10)["term"]))
    df, by_app = add_sentiment(df)
    if by_app is not None:
        print(by_app.to_string())
    df.to_csv(C.DATA_DIR / "reviews_analysis.csv", index=False)   # keep sentiment columns
    _, info = low_star_topics(df)
    print(info.to_string())


if __name__ == "__main__":
    main()

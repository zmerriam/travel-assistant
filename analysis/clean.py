"""Step 2: clean the reviews and keep the ones about booking details.

Steps: remove duplicates, keep reviews since MIN_REVIEW_DATE, keep booking-related reviews.
Output: data/app_reviews/reviews_clean.csv (all deduplicated reviews, with flags)
        data/app_reviews/reviews_analysis.csv (the set used in steps 3-6)
        analysis/outputs/cleaning_summary.csv
"""
import re

import pandas as pd

import config as C

BOOKING_RE = re.compile("|".join(C.BOOKING_PATTERNS), re.IGNORECASE)
STRICT_RE = re.compile("|".join(C.BOOKING_PATTERNS_STRICT), re.IGNORECASE)
STRICT_APPS = {a["key"] for a in C.APPS if a.get("strict_filter")}


def star_group(r):
    if r in C.LOW_STARS:
        return "low (1-2)"
    if r in C.HIGH_STARS:
        return "high (4-5)"
    return "mid (3)"


def main():
    raw = pd.read_csv(C.DATA_DIR / "reviews_raw.csv", dtype={"version": str})
    raw = raw[raw["app_key"].isin([a["key"] for a in C.APPS if a.get("enabled")])]   # apps switched off are ignored
    df = raw.copy()
    df["title"] = df["title"].fillna("").str.strip()
    df["content"] = df["content"].fillna("").str.strip()
    df = df[df["content"].str.len() > 0]

    # Duplicates: same review id (re-runs), or the same text posted twice for the same app.
    df = df.drop_duplicates(subset=["review_id"])
    df["_norm"] = (df["title"] + " " + df["content"]).str.lower().str.replace(r"\s+", " ", regex=True)
    df = df.drop_duplicates(subset=["app_name", "_norm"]).drop(columns="_norm")

    df["text"] = (df["title"] + ". " + df["content"]).str.strip(". ")
    df["word_count"] = df["content"].str.split().str.len()
    df["date"] = pd.to_datetime(df["date"], utc=True, errors="coerce")
    df["month"] = df["date"].dt.tz_localize(None).dt.to_period("M").astype(str)
    df["star_group"] = df["rating"].apply(star_group)
    strict = df["app_key"].isin(STRICT_APPS)
    cutoff = pd.Timestamp(C.MIN_REVIEW_DATE, tz="UTC") if C.MIN_REVIEW_DATE else None
    df["recent"] = df["date"] >= cutoff if cutoff is not None else True
    df["mentions_booking"] = df["text"].str.contains(BOOKING_RE)
    df.loc[strict, "mentions_booking"] = df.loc[strict, "text"].str.contains(STRICT_RE)

    analysis = df[df["recent"]]
    if C.FILTER_TO_BOOKING:
        analysis = analysis[analysis["mentions_booking"]]

    C.OUT_DIR.mkdir(parents=True, exist_ok=True)
    summary = pd.DataFrame({
        "raw": raw.groupby("app_name").size(),
        "after_dedup": df.groupby("app_name").size(),
        f"since_{C.MIN_REVIEW_DATE or 'any'}": df[df["recent"]].groupby("app_name").size(),
        "analysis_set": analysis.groupby("app_name").size(),
    }).fillna(0).astype(int)
    summary["kept_share"] = (summary["analysis_set"] / summary["after_dedup"]).round(2)
    summary.to_csv(C.OUT_DIR / "cleaning_summary.csv")

    df.to_csv(C.DATA_DIR / "reviews_clean.csv", index=False)
    analysis.to_csv(C.DATA_DIR / "reviews_analysis.csv", index=False)
    print(summary.to_string())
    print(f"Analysis set: {len(analysis)} reviews")


if __name__ == "__main__":
    main()

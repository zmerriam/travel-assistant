"""Study 1: summarize the needs-finding survey (data/survey_responses/survey_responses.csv).

    python analysis/survey_summary.py      (or: make survey)

Writes analysis/outputs/survey_summary.md, three figures, and the Study 1 section of README.md.
Names are never stored, only R01, R02, ...
Open answers (Q10-Q12) get a first-pass keyword coding; check it by reading the answers.
"""
import re

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

import config as C
import readme_sections
from plotstyle import INK, MUTED, save, titles

FILE = C.SURVEY_FILE
FEATURES = {
    "q5a_one_itinerary": "Combining documents into one itinerary",
    "q5b_plain_language": "Asking questions in plain language",
    "q5c_source_text": "Seeing source text behind each answer",
    "q5d_flags": "Flags for missing or conflicting information",
    "q5e_correct_errors": "Correcting the assistant's errors",
}
# Q11: tools mentioned (keyword -> display name)
TOOLS = {
    r"concur": "SAP Concur", r"tripit": "TripIt", r"united": "United", r"lufthansa": "Lufthansa",
    r"airline app": "Airline apps (any)", r"chat ?gpt": "ChatGPT", r"gemini": "Gemini",
    r"google flights": "Google Flights", r"booking\.com": "Booking.com", r"expedia": "Expedia",
    r"airbnb": "Airbnb", r"hotel.*website|website": "Hotel/airline websites",
    r"wanderlog": "Wanderlog", r"mindtrip": "Mindtrip", r"layla": "Layla", r"mycwt": "myCWT",
}
# Q10 + Q12: first-pass themes
THEMES = {
    "Confirmation numbers hard to find or re-entered": r"confirmation",
    "Gate changes or delays not updated": r"gate|delay",
    "Customer service contacts for each provider": r"customer service",
    "Logging in / account numbers for each app": r"password|account",
    "Restaurant recommendations": r"restaurant",
}


Q4_OPTIONS = ["Confirmation numbers", "Check-in times", "Gate changes", "Addresses", "Baggage rules", "Cancellation policy"]
Q6_OPTIONS = ["Say it is unsure", "Show the original document", "Give its best guess", "Ask me"]
CAPTIONS = {
    "survey_feature_ratings.png": "Each row is a candidate feature (Q5). Grey dots are individual answers on a 1\u20135 importance "
                                  "scale; the blue dot and label show the mean. With few respondents, read the dots, not just the mean.",
    "survey_hardest_details.png": "How many respondents named each booking detail as hard to find (Q4, select all that apply). "
                                  "All answer options are shown, including those nobody picked.",
    "survey_trust.png": "Left: what the assistant should do when unsure (Q6, one choice). Right: individual answers on trusting an "
                        "AI answer without checking (Q7) and comfort uploading documents (Q8), 1\u20135; the blue dot is the mean.",
}


def fig_feature_ratings(df, n):
    cols = list(FEATURES)
    means = df[cols].mean().sort_values()
    rng = np.random.default_rng(0)
    fig, ax = plt.subplots(figsize=(9, 0.6 * len(cols) + 2))
    for i, c in enumerate(means.index):
        vals = df[c].dropna().to_numpy()
        ax.scatter(vals, i + rng.uniform(-0.12, 0.12, len(vals)), s=40, color="#bbbbbb", zorder=2)
        ax.scatter(means[c], i, s=90, color="#0072B2", zorder=3)
        ax.text(means[c], i + 0.3, f"{means[c]:.2f}", ha="center", fontsize=8.5, color=INK)
    ax.set_yticks(range(len(means)), [FEATURES[c] for c in means.index])
    ax.set_xlim(0.8, 5.2)
    ax.set_xticks([1, 2, 3, 4, 5], ["1\nunimportant", "2", "3", "4", "5\nmost important"])
    ax.grid(axis="x", color="#eeeeee", zorder=0)
    top = FEATURES[means.index[-1]]
    titles(fig, f"Respondents rate \u201c{top}\u201d highest (mean {means.iloc[-1]:.2f} of 5)",
           f"Q5 feature importance, n = {n} respondents. Grey dots are individual answers; blue dots are means.")
    save(fig, "survey_feature_ratings.png", top=0.84)


def fig_hardest(df, n):
    picked = df["q4_hardest"].fillna("").str.split(";").explode().str.strip()
    c = pd.Series({o: int((picked == o).sum()) for o in Q4_OPTIONS}).sort_values()
    fig, ax = plt.subplots(figsize=(8.5, 0.5 * len(c) + 2))
    ax.barh(range(len(c)), c.values, color=["#0072B2" if v == c.max() else "#9ecae1" for v in c.values], height=0.6)
    for i, v in enumerate(c.values):
        ax.text(v + 0.05, i, f"{v} of {n}", va="center", fontsize=8.5)
    ax.set_yticks(range(len(c)), c.index)
    ax.set_xlim(0, n + 0.6)
    ax.set_xticks(range(0, n + 1))
    ax.set_xlabel("Respondents")
    who = f"All {n} respondents" if c.max() == n else f"{c.max()} of {n} respondents"
    titles(fig, f"{who} name {c.idxmax().lower()} as hard to find",
           "Q4: which booking details are hardest to find? (select all that apply)")
    save(fig, "survey_hardest_details.png", top=0.84)


def fig_trust(df, n):
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 3.8), gridspec_kw={"width_ratios": [1.1, 1]})
    q6 = pd.Series({o: int((df["q6_if_unsure"] == o).sum()) for o in Q6_OPTIONS})
    order = q6.sort_values().index
    a1.barh(range(len(order)), q6[order].values, color=["#0072B2" if v == q6.max() else "#9ecae1" for v in q6[order].values], height=0.6)
    for i, v in enumerate(q6[order].values):
        a1.text(v + 0.05, i, f"{v} of {n}", va="center", fontsize=8.5)
    a1.set_yticks(range(len(order)), order)
    a1.set_xlim(0, n + 0.6)
    a1.set_xticks(range(0, n + 1))
    a1.set_title("Q6: if the assistant is unsure, it should\u2026", fontsize=10)
    rng = np.random.default_rng(1)
    items = [("q7_trust", "Trust an answer\nwithout checking (Q7)"), ("q8_upload_comfort", "Comfort uploading\ndocuments (Q8)")]
    for i, (col, label) in enumerate(items):
        vals = df[col].dropna().to_numpy()
        a2.scatter(vals, i + rng.uniform(-0.1, 0.1, len(vals)), s=40, color="#bbbbbb", zorder=2)
        a2.scatter(vals.mean(), i, s=90, color="#0072B2", zorder=3)
        a2.text(vals.mean(), i + 0.25, f"{vals.mean():.2f}", ha="center", fontsize=8.5)
    a2.set_yticks([0, 1], [l for _, l in items])
    a2.set_xlim(0.8, 5.2)
    a2.set_ylim(-0.6, 1.6)
    a2.set_xticks([1, 2, 3, 4, 5], ["1\nnot at all", "2", "3", "4", "5\nvery"])
    a2.grid(axis="x", color="#eeeeee", zorder=0)
    a2.set_title("Q7\u2013Q8 (1\u20135)", fontsize=10)
    guess = int(q6.get("Give its best guess", 0))
    who = "Nobody wants" if guess == 0 else f"{guess} of {n} want"
    titles(fig, f"{who} the assistant to guess; trust in unchecked answers averages {df['q7_trust'].mean():.1f} of 5",
           f"How respondents want uncertainty handled and how much they trust AI answers about bookings (n = {n})")
    save(fig, "survey_trust.png", top=0.80)


def counts(series, multi=False):
    s = series.dropna().astype(str)
    if multi:
        s = s.str.split(";").explode().str.strip().str.replace(r"^Other:.*", "Other (print/printed)", regex=True)
    return s.value_counts()


def mentions(text_series, patterns):
    text = text_series.fillna("").str.lower()
    return pd.Series({name: int(text.str.contains(pat, regex=True).sum()) for pat, name in patterns.items()})


def md(df):
    df = df.reset_index()
    rows = ["| " + " | ".join(map(str, df.columns)) + " |", "| " + " | ".join("---" for _ in df.columns) + " |"]
    rows += ["| " + " | ".join(str(v) for v in r) + " |" for r in df.itertuples(index=False)]
    return "\n".join(rows)


def readme_study1(df, n, ranking, themes):
    q4 = df["q4_hardest"].fillna("").str.split(";").explode().str.strip().value_counts()
    q6 = df["q6_if_unsure"].value_counts()
    dev = df["q9_device"].value_counts()
    rows = "\n".join(f"| {f} | {v:.2f} |" for f, v in ranking.iloc[:, 0].items())
    lines = [
        f"*Generated by `make survey` from {n} responses (`data/survey_responses/survey_responses.csv`).*", "",
        "| Feature (Q5) | Mean importance (1\u20135) |", "| --- | --- |", rows, "",
        f"- **Hardest detail to find (Q4):** {q4.index[0].lower()}, named by {q4.iloc[0]} of {n}.",
        f"- **When the assistant is unsure (Q6):** " + ", ".join(f"{k.lower()} ({v} of {n})" for k, v in q6.items()) + ".",
        f"- **Trust without checking (Q7):** mean {df['q7_trust'].mean():.2f} of 5. **Comfort uploading documents (Q8):** mean {df['q8_upload_comfort'].mean():.2f} of 5.",
        f"- **Device (Q9):** " + ", ".join(f"{k.lower()} ({v} of {n})" for k, v in dev.items()) + ".",
        f"- **Open answers (Q10, Q12):** " + "; ".join(f"{k.lower()} ({v} of {n})" for k, v in themes.items()) + ".", "",
    ]
    for f in CAPTIONS:
        lines += [f"![{f}](analysis/outputs/figures/{f})", "", f"*{CAPTIONS[f]}*", ""]
    lines += ["Full summary, including every open answer: [`analysis/outputs/survey_summary.md`](analysis/outputs/survey_summary.md)."]
    return "\n".join(lines)


def main():
    df = pd.read_csv(FILE)
    n = len(df)
    L = ["# Study 1: Survey summary", "", f"{n} responses. Source: `data/survey_responses/survey_responses.csv`.", ""]

    ranking = df[list(FEATURES)].mean().round(2).rename("Mean (1-5)").to_frame()
    ranking.index = [FEATURES[c] for c in ranking.index]
    ranking = ranking.sort_values("Mean (1-5)", ascending=False)
    ranking.index.name = "Feature (Q5)"
    L += ["## Feature importance (Q5)", "", md(ranking), ""]

    trust = pd.DataFrame({"Mean (1-5)": [round(df["q7_trust"].mean(), 2), round(df["q8_upload_comfort"].mean(), 2)]},
                         index=["Trust an answer without checking (Q7)", "Comfort uploading documents (Q8)"])
    trust.index.name = "Item"
    L += ["## Trust (Q7-Q8)", "", md(trust), ""]

    for col, title, multi in [("q2_where_kept", "Where booking details are kept (Q2)", True),
                              ("q3_struggle", "How often finding details is a struggle (Q3)", False),
                              ("q4_hardest", "Hardest details to find (Q4)", True),
                              ("q6_if_unsure", "What the assistant should do when unsure (Q6)", False),
                              ("q9_device", "Device (Q9)", False)]:
        c = counts(df[col], multi).rename(f"Responses (of {n})")
        c.index.name = "Answer"
        L += [f"## {title}", "", md(c.to_frame()), ""]

    tools = mentions(df["q11_tools"], TOOLS)
    tools = tools[tools > 0].sort_values(ascending=False).rename(f"Respondents (of {n})")
    tools.index.name = "Tool mentioned (Q11)"
    L += ["## Tools in use (Q11)", "", md(tools.to_frame()), ""]

    open_text = df["q10_features_pitfalls"].fillna("") + " " + df["q12_frustrations"].fillna("")
    themes = mentions(open_text, {v: k for k, v in THEMES.items()})
    themes = themes[themes > 0].sort_values(ascending=False).rename(f"Respondents (of {n})")
    themes.index.name = "Theme in Q10/Q12 (keyword coding)"
    L += ["## Themes in open answers (Q10, Q12)", "", md(themes.to_frame()), ""]

    L += ["## Figures", ""]
    for f in CAPTIONS:
        L += [f"![{f}](figures/{f})", "", f"*{CAPTIONS[f]}*", ""]

    L += ["## Open answers", ""]
    for r in df.itertuples():
        L += [f"**{r.respondent_id}**", "",
              f"- Q10 features/pitfalls: {r.q10_features_pitfalls}",
              f"- Q11 tools: {r.q11_tools}",
              f"- Q12 frustrations: {r.q12_frustrations}", ""]

    C.OUT_DIR.mkdir(parents=True, exist_ok=True)
    fig_feature_ratings(df, n)
    fig_hardest(df, n)
    fig_trust(df, n)
    (C.OUT_DIR / "survey_summary.md").write_text("\n".join(L), encoding="utf-8")
    readme_sections.update("STUDY1", readme_study1(df, n, ranking, themes))
    print(ranking.to_string(), "\n")
    print(themes.to_string())
    print("\nWrote analysis/outputs/survey_summary.md")


if __name__ == "__main__":
    main()

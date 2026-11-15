"""Settings for the Study 2 app-review benchmark (RQ2).

Edit this file to add apps from the survey results or change the stores searched.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # repo root (travel-assistant-main)
DATA_DIR = ROOT / "data" / "app_reviews"                # raw/clean review data (gitignored)
SURVEY_FILE = ROOT / "data" / "survey_responses" / "survey_responses.csv"   # one row per survey, IDs only
OUT_DIR = ROOT / "analysis" / "outputs"                 # figures, tables, report (committed)
FIG_DIR = OUT_DIR / "figures"
LABELS_FILE = ROOT / "analysis" / "topic_labels.csv"    # team fills this in after reading examples

# Apps to benchmark. Give an App Store "id" if you know it; otherwise the collector
# looks the app up by "search" and keeps the first result whose name contains "must_contain".
APPS = [
    {"key": "tripit",    "name": "TripIt",    "id": 311035142, "enabled": True},
    {"key": "mindtrip",  "name": "Mindtrip",  "search": "Mindtrip AI travel planner", "must_contain": "mindtrip",  "enabled": True},
    {"key": "layla",     "name": "Layla",     "search": "Layla AI trip planner",      "must_contain": "layla",     "enabled": True},
    # Older Layla listing (askLAYLA, same publisher). Its reviews are combined with Layla's.
    {"key": "layla_legacy", "name": "Layla",  "id": 6447275100,                                                 "enabled": True},
    {"key": "wanderlog", "name": "Wanderlog", "search": "Wanderlog trip planner",     "must_contain": "wanderlog", "enabled": True},
    # From Zachary's work trips. "strict_filter" keeps only reviews about booking documents, because
    # most airline and expense-app reviews are about flights or expenses, not booking details.
    {"key": "concur",    "name": "SAP Concur",      "search": "SAP Concur",      "must_contain": "concur",          "enabled": True, "strict_filter": True},
    {"key": "united",    "name": "United Airlines", "search": "United Airlines", "must_contain": "united airlines", "enabled": True, "strict_filter": True},
    # Add from the survey results (Q11) by switching "enabled" to True.
    {"key": "mycwt",     "name": "myCWT",           "search": "myCWT",           "must_contain": "mycwt",     "enabled": False},

    {"key": "lufthansa", "name": "Lufthansa",       "search": "Lufthansa",       "must_contain": "lufthansa", "enabled": False},
]

# App Store storefronts ("stores"). Apple's RSS feed returns up to 10 pages x 50 reviews per store.
COUNTRIES = ["us", "gb", "ca", "au"]
MAX_PAGES = 10
REQUEST_PAUSE_SEC = 2.0      # be polite to Apple's servers; faster runs get rate-limited
EMPTY_PAGE_RETRIES = 2       # retry a suspicious empty page this many times before giving up
KEEP_PREVIOUS_REVIEWS = True # add new reviews to reviews_raw.csv instead of replacing it

# Step 2: keep only reviews that mention booking details.
FILTER_TO_BOOKING = True
BOOKING_PATTERNS = [
    r"itinerar", r"confirm", r"\bbook(?:ing|ings|ed)?\b", r"reservation", r"boarding pass",
    r"check[- ]?in", r"check[- ]?out", r"\bsync", r"import", r"forward", r"e-?mail",
    r"calendar", r"\bgate\b", r"\bseat", r"schedule change", r"cancel", r"\bdelay",
    r"\bflight", r"\bhotel", r"rental car", r"car rental", r"\bpdf\b", r"ticket",
]

# Stricter list for apps marked "strict_filter". It leaves out generic words like "flight", "hotel" and
# "check-in", because most United and Concur reviews mention them without being about booking details.
BOOKING_PATTERNS_STRICT = [
    r"itinerar", r"confirm", r"reservation", r"boarding pass", r"check[- ]?in time", r"\bsync",
    r"import", r"forward", r"e-?mail", r"calendar", r"schedule change", r"\bpdf\b", r"\btrips?\b",
    r"gate change", r"booking detail", r"travel (?:plan|document)",
]

# Step 2: only keep reviews written on or after this date (None keeps everything).
MIN_REVIEW_DATE = "2023-01-01"

LOW_STARS = (1, 2)
HIGH_STARS = (4, 5)

# Words that say nothing about the complaint itself; removed before TF-IDF and topic words.
EXTRA_STOPWORDS = [
    "app", "apps", "tripit", "mindtrip", "layla", "wanderlog", "mycwt", "concur", "united",
    "lufthansa", "use", "using", "used", "just", "like", "really", "would", "get", "got",
    # pieces left over when the tokenizer splits words like "doesn't" and "won't"
    "doesn", "don", "didn", "won", "isn", "wasn", "couldn", "wouldn", "shouldn", "haven", "hasn",
    "aren", "weren", "ve", "ll", "re", "im", "cant", "dont", "doesnt", "didnt", "wont",
]

# Topic modeling (step 4c)
MIN_TOPIC_SIZE = None        # None = choose automatically from the number of low-star reviews
FALLBACK_N_TOPICS = 8        # used only if BERTopic is not installed (NMF fallback)
# Reviews BERTopic can't place stay in an "Other / unclear" group unless they are at least this close
# to a topic (c-TF-IDF similarity). Use 0 to force every review into a topic, None to keep all outliers.
OUTLIER_THRESHOLD = 0.1
RANDOM_STATE = 42
# Optional guided topics, seeded from the email review of Zachary's trips. Set to None to turn off.
SEED_TOPICS = [
    ["outdated", "updated", "changed", "change", "old"],
    ["missing", "missed", "didn't import", "not imported"],
    ["wrong time", "wrong date", "time zone", "incorrect"],
    ["too many emails", "notifications", "duplicate", "spam"],
]

# Step 5/6: reviews per topic to read when labeling, and trust-related wording.
EXAMPLES_PER_TOPIC = 20
# Apps with fewer low-star reviews than this are shown but not counted when ranking complaints.
MIN_LOW_STAR_REVIEWS = 20
TRUST_PATTERNS = [
    r"wrong", r"incorrect", r"inaccura", r"mistake", r"\berror", r"missing", r"missed",
    r"out[- ]of[- ]date", r"outdated", r"didn'?t update", r"not updat", r"never updat",
    r"conflict", r"duplicate", r"made up", r"hallucinat", r"\bsync", r"lost",
]

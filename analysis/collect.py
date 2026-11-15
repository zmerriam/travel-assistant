"""Step 1: collect recent App Store reviews through Apple's public RSS feed.

Reviewer names are never stored. New reviews are added to data/app_reviews/reviews_raw.csv, so a
run that Apple rate-limits can never shrink the dataset. Each run is logged in collection_log.csv.
"""
import json
import time
from datetime import datetime, timezone

import pandas as pd
import requests

import config as C

SEARCH_URL = "https://itunes.apple.com/search"
FEED_URL = "https://itunes.apple.com/{country}/rss/customerreviews/page={page}/id={app_id}/sortby=mostrecent/json"
HEADERS = {"User-Agent": "CS5340-HCI-Innovators-research/1.0"}


def _get(session, url, params=None, tries=4):
    """GET with simple backoff for rate limits and server errors."""
    for attempt in range(tries):
        r = session.get(url, params=params, headers=HEADERS, timeout=30)
        if r.status_code == 200:
            return r
        if r.status_code in (429, 500, 502, 503, 504):
            time.sleep(2 ** attempt * 2)
            continue
        return r
    return r


def resolve_app(session, app):
    """Return (app_id, store_name, seller) for an app, looking it up by name if needed."""
    if app.get("id"):
        return int(app["id"]), app["name"], ""
    r = _get(session, SEARCH_URL, params={"term": app["search"], "entity": "software", "country": "us", "limit": 15})
    if r.status_code != 200:
        raise RuntimeError(f"App search failed for {app['name']} (HTTP {r.status_code})")
    for res in r.json().get("results", []):
        if app["must_contain"].lower() in res.get("trackName", "").lower():
            return int(res["trackId"]), res["trackName"], res.get("sellerName", "")
    raise RuntimeError(f"No App Store match for {app['name']}; add its id to config.py")


def _label(entry, key):
    val = entry.get(key)
    return val.get("label") if isinstance(val, dict) else None


def parse_feed(payload):
    """Turn one RSS JSON page into review dicts (no author names)."""
    entries = payload.get("feed", {}).get("entry", [])
    if isinstance(entries, dict):          # a page with a single entry is not a list
        entries = [entries]
    rows = []
    for e in entries:
        if "im:rating" not in e:           # older feeds put app metadata in the first entry
            continue
        rows.append({
            "review_id": _label(e, "id"),
            "rating": int(_label(e, "im:rating")),
            "version": _label(e, "im:version"),
            "title": _label(e, "title") or "",
            "content": _label(e, "content") or "",
            "date": _label(e, "updated"),
            "vote_count": int(_label(e, "im:voteCount") or 0),
            "vote_sum": int(_label(e, "im:voteSum") or 0),
        })
    return rows


def fetch_reviews(session, app_id, country):
    """Fetch up to MAX_PAGES pages. Returns (reviews, pages read, why it stopped).

    Apple sometimes answers a busy client with an empty or broken page. An empty page right after a full one
    (50 reviews) is therefore retried a few times with longer pauses before we accept it as the end.
    """
    rows, pages, reason = [], 0, "end of reviews"
    for page in range(1, C.MAX_PAGES + 1):
        page_rows, status = None, None
        for attempt in range(C.EMPTY_PAGE_RETRIES + 1):
            r = _get(session, FEED_URL.format(country=country, page=page, app_id=app_id))
            status = r.status_code
            page_rows = None
            if status == 200:
                try:
                    page_rows = parse_feed(r.json())
                except ValueError:
                    page_rows = None
            if page_rows:                       # got reviews
                break
            if attempt < C.EMPTY_PAGE_RETRIES:
                time.sleep(C.REQUEST_PAUSE_SEC * 3 * (attempt + 1))
        if not page_rows:
            if page_rows == [] and page == 1:
                reason = "no reviews (or blocked)"
            elif page_rows == []:
                reason = "empty page after retries (end or rate-limited)"
            else:
                reason = f"stopped: HTTP {status} or unreadable page"
            break
        rows.extend(page_rows)
        pages += 1
        if len(page_rows) < 50:                 # a short page is the natural end
            break
        time.sleep(C.REQUEST_PAUSE_SEC)
    else:
        reason = f"reached the {C.MAX_PAGES}-page limit"
    return rows, pages, reason


def main():
    C.DATA_DIR.mkdir(parents=True, exist_ok=True)
    session = requests.Session()
    collected_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
    all_rows, resolved, log = [], {}, []

    for app in [a for a in C.APPS if a.get("enabled")]:
        app_id, store_name, seller = resolve_app(session, app)
        resolved[app["key"]] = {"id": app_id, "store_name": store_name, "seller": seller}
        print(f"{app['name']}: App Store id {app_id} ({store_name})")
        for country in C.COUNTRIES:
            rows, pages, reason = fetch_reviews(session, app_id, country)
            for row in rows:
                row.update({"app_key": app["key"], "app_name": app["name"], "app_id": app_id,
                            "country": country, "collected_at": collected_at})
            all_rows.extend(rows)
            log.append({"collected_at": collected_at, "app_key": app["key"], "country": country,
                        "pages": pages, "reviews": len(rows), "stopped_because": reason})
            flag = "" if reason in ("end of reviews", f"reached the {C.MAX_PAGES}-page limit") else f"   <- {reason}"
            print(f"  {country}: {len(rows)} reviews{flag}")

    (C.DATA_DIR / "app_ids.json").write_text(json.dumps(resolved, indent=2))
    log_path = C.DATA_DIR / "collection_log.csv"
    pd.DataFrame(log).to_csv(log_path, mode="a", header=not log_path.exists(), index=False)

    cols = ["app_key", "app_name", "app_id", "country", "review_id", "rating", "version",
            "title", "content", "date", "vote_count", "vote_sum", "collected_at"]
    new = pd.DataFrame(all_rows, columns=cols)
    raw_path = C.DATA_DIR / "reviews_raw.csv"
    if C.KEEP_PREVIOUS_REVIEWS and raw_path.exists():
        old = pd.read_csv(raw_path, dtype={"version": str})
        combined = pd.concat([old, new], ignore_index=True).drop_duplicates(subset=["review_id"], keep="last")
        added = len(combined) - len(old)
    else:
        combined, added = new.drop_duplicates(subset=["review_id"]), len(new)
    if combined.empty:
        raise SystemExit("No reviews collected. Check your connection or the app ids in config.py.")
    combined[cols].to_csv(raw_path, index=False)
    print(f"Collected {len(new)} reviews this run ({added} new). reviews_raw.csv now holds {len(combined)} reviews.")


if __name__ == "__main__":
    main()

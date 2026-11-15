"""Run the Study 2 pipeline end to end.

    python analysis/run_all.py                    # collect fresh reviews, then analyze
    python analysis/run_all.py --skip-collect     # re-analyze existing data/app_reviews/reviews_raw.csv
    python analysis/run_all.py --from benchmark   # after filling in topic_labels.csv
"""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import benchmark, clean, collect, eda, report, text_mining  # noqa: E402

STEPS = [("collect", collect), ("clean", clean), ("eda", eda),
         ("text", text_mining), ("benchmark", benchmark), ("report", report)]


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--skip-collect", action="store_true", help="reuse data/app_reviews/reviews_raw.csv")
    p.add_argument("--from", dest="start", choices=[s for s, _ in STEPS], help="start at this step")
    args = p.parse_args()
    names = [s for s, _ in STEPS]
    start = names.index(args.start) if args.start else (1 if args.skip_collect else 0)
    for name, module in STEPS[start:]:
        print(f"\n=== {name} ===")
        module.main()


if __name__ == "__main__":
    main()

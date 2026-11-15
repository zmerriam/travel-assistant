# HCI Innovators - AI Travel Document & Itinerary Assistant
# Run "make help" to see the commands (works in WSL, macOS and Linux; see README.md for plain python commands).

PY ?= python

.PHONY: help setup survey reviews analyze labels all

help:
	@echo "make setup    - install Python packages (requirements.txt)"
	@echo "make survey   - Study 1: summarize data/survey_responses/survey_responses.csv"
	@echo "make reviews  - Study 2: collect App Store reviews (adds to existing data) and run the full analysis"
	@echo "make analyze  - Study 2: re-run the analysis on reviews already collected (no collection)"
	@echo "make labels   - Study 2: rebuild charts, ranking, report and README after editing analysis/topic_labels.csv"
	@echo "make all      - survey + reviews"

setup:
	$(PY) -m pip install -r requirements.txt

survey:
	$(PY) analysis/survey_summary.py

reviews:
	$(PY) analysis/run_all.py

analyze:
	$(PY) analysis/run_all.py --skip-collect

labels:
	$(PY) analysis/run_all.py --from benchmark

all: survey reviews

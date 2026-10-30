travel-assistant/
├── app/
│   ├── main.py         # Streamlit UI: itinerary, Q&A, study/live modes
│   ├── extract.py      # document text -> itinerary records
│   ├── qa.py           # question -> answer, source quote, status
│   └── logger.py       # timestamped event log
├── study/
│   ├── trip_a/         # fictional booking PDFs and emails
│   ├── trip_b/
│   ├── answers.json    # frozen itinerary + answers, planted errors marked
│   ├── tasks.md        # task questions and answer key
│   └── survey.md       # confidence, trust, interview questions
├── data/               # session logs (gitignored)
├── .streamlit/
│   └── secrets.toml    # API key (gitignored)
├── requirements.txt
└── README.md           # setup, and how to run a session

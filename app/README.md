# Travel Assistant Frontend

Phone-first prototype for the AI Travel Document & Itinerary Assistant.

## Stack

- React 18 and TypeScript
- Vite
- Tailwind CSS
- Lucide icons

## Run locally

```bash
npm install
npm run dev
```

Use `npm run build` for a production build and `npm run lint` to check the
source.

## Source organization

```text
src/
├── components/              Shared interface components
├── data/                    Temporary prototype data
├── features/
│   └── itinerary/           Feature 3 screen and components
└── types/                   Shared domain models
```

The current iteration covers requirements F3.1 and F3.2: labeled, copyable
reference numbers and a travel-day home screen focused on the next booking.
Mock data is isolated in `src/data/mockTrip.ts` so a document import API can
replace it without restructuring the interface.

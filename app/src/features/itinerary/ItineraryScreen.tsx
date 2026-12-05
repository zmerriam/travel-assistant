import { useState } from 'react'
import { mockTrip } from '../../data/mockTrip'
import { foundField } from '../../domain/field'
import { nextTravelItem, type ScheduledItem } from '../../domain/nextTravelItem'
import { sampleImportDocuments } from '../../domain/sampleDocuments'
import { summarizeImport, type ImportSummary } from '../../domain/summarizeImport'
import type { TravelDayItem } from '../../types/trip'
import { BookingCard } from './components/BookingCard'
import { BottomNavigation } from './components/BottomNavigation'
import { ImportSummaryPanel } from './components/ImportSummaryPanel'
import { NextTravelCard } from './components/NextTravelCard'
import { TripHeader } from './components/TripHeader'

type ScreenItem = ScheduledItem & { display?: TravelDayItem }

const sampleTravelDay = new Date('2026-11-22T12:00:00Z')

function sampleItems(): ScreenItem[] {
  const next = mockTrip.nextItem
  const documentId = 'sample-itinerary'

  return [
    {
      id: 'sample-next-flight',
      startsAt: '2026-11-22T14:35:00Z',
      terminal: foundField({
        value: next.terminal,
        source: { documentId, sentence: `Depart from terminal ${next.terminal}.` },
        author: 'import',
      }),
      gate: foundField({
        value: next.gate,
        source: { documentId, sentence: `Gate ${next.gate}.` },
        author: 'import',
      }),
      time: foundField({
        value: next.departureTime,
        source: { documentId, sentence: `Departure time is ${next.departureTime}.` },
        author: 'import',
      }),
      confirmation: {
        label: next.reference.label,
        field: foundField({
          value: next.reference.value,
          source: { documentId, sentence: `Confirmation ${next.reference.value}.` },
          author: 'import',
        }),
      },
      boardingPassUrl: 'https://example.com/boarding-pass',
      display: next,
    },
  ]
}

function toCardItem(item: ScreenItem): TravelDayItem {
  return {
    eyebrow: item.display?.eyebrow ?? 'Up next',
    route: item.display?.route ?? 'Next booking',
    dateLabel: item.display?.dateLabel ?? '',
    departureTime: item.time.value,
    departureCode: item.display?.departureCode ?? '',
    departureCity: item.display?.departureCity ?? '',
    arrivalTime: item.display?.arrivalTime ?? '',
    arrivalCode: item.display?.arrivalCode ?? '',
    arrivalCity: item.display?.arrivalCity ?? '',
    terminal: item.terminal?.value ?? '—',
    gate: item.gate?.value ?? '—',
    boardingTime: item.display?.boardingTime ?? '',
    reference: {
      label: item.confirmation.label,
      value: item.confirmation.field.value,
    },
    boardingPassUrl: item.boardingPassUrl ?? '',
  }
}

export function ItineraryScreen({
  now = sampleTravelDay,
  items = sampleItems(),
}: {
  now?: Date
  items?: readonly ScreenItem[]
} = {}) {
  const next = nextTravelItem(items, now)
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null)

  return (
    <div className="mx-auto min-h-screen max-w-[480px] bg-[#f7f8fa] shadow-app">
      <main id="itinerary">
        <TripHeader
          travelerName={mockTrip.travelerName}
          title={mockTrip.title}
          destination={mockTrip.destination}
          dateRange={mockTrip.dateRange}
        />

        {next ? <NextTravelCard item={toCardItem(next)} /> : null}

        <section aria-labelledby="bookings-heading" className="px-4 pb-28 pt-8 sm:px-6">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-sky-700">
                Full itinerary
              </p>
              <h2
                id="bookings-heading"
                className="mt-1 text-xl font-bold tracking-tight text-slate-950"
              >
                Your bookings
              </h2>
            </div>
            <span className="rounded-full bg-slate-200/70 px-2.5 py-1 text-xs font-bold text-slate-600">
              {mockTrip.bookings.length} items
            </span>
          </div>

          <button
            type="button"
            onClick={() => setImportSummary(summarizeImport(sampleImportDocuments))}
            className="mb-4 min-h-12 w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Import sample documents
          </button>
          {importSummary ? <ImportSummaryPanel summary={importSummary} /> : null}

          <div className="space-y-3">
            {mockTrip.bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        </section>
      </main>
      <BottomNavigation />
    </div>
  )
}

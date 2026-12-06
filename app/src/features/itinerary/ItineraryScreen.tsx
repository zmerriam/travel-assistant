import { useEffect, useState } from 'react'
import { mockTrip, sampleReimport } from '../../data/mockTrip'
import { foundField } from '../../domain/field'
import { nextTravelItem, type ScheduledItem } from '../../domain/nextTravelItem'
import { sampleImportDocuments } from '../../domain/sampleDocuments'
import { summarizeImport, type ImportSummary } from '../../domain/summarizeImport'
import type { Booking, TravelDayItem } from '../../types/trip'
import { attentionItems, attentionLabel } from './attention'
import { applyImport } from './bookingRecords'
import { AddBookingForm } from './components/AddBookingForm'
import { AssistantView } from './components/AssistantView'
import { BookingCard } from './components/BookingCard'
import { BottomNavigation } from './components/BottomNavigation'
import { CalendarView } from './components/CalendarView'
import { ImportSummaryPanel } from './components/ImportSummaryPanel'
import { NotificationsPanel } from './components/NotificationsPanel'
import { NextTravelCard } from './components/NextTravelCard'
import { TripHeader } from './components/TripHeader'
import type { ScreenView } from './views'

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
  const [bookings, setBookings] = useState<Booking[]>(() => mockTrip.bookings)
  const [adding, setAdding] = useState(false)
  const [addedCount, setAddedCount] = useState(0)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [view, setView] = useState<ScreenView>('itinerary')
  const [openRequest, setOpenRequest] = useState({ bookingId: '', count: 0 })
  const attention = attentionItems(bookings)

  useEffect(() => {
    if (!openRequest.bookingId) return
    document
      .getElementById(`${openRequest.bookingId}-card`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
  }, [openRequest])

  function navigate(next: ScreenView) {
    setView(next)
    setNotificationsOpen(false)
    if (next === 'itinerary') document.getElementById('itinerary')?.scrollIntoView?.({ behavior: 'smooth' })
  }

  function startAdding() {
    setView('itinerary')
    setAdding(true)
  }

  function openBooking(bookingId: string) {
    setView('itinerary')
    setNotificationsOpen(false)
    setOpenRequest((current) => ({ bookingId, count: current.count + 1 }))
  }

  function replaceBooking(updated: Booking) {
    setBookings((current) => current.map((booking) => (booking.id === updated.id ? updated : booking)))
  }

  function importSamples() {
    setImportSummary(summarizeImport(sampleImportDocuments))
    setBookings((current) => applyImport(current, sampleReimport))
  }

  function addBooking(booking: Booking) {
    setBookings((current) => [...current, booking])
    setAddedCount((count) => count + 1)
    setAdding(false)
  }

  return (
    <div className="mx-auto min-h-screen max-w-[480px] bg-[#f7f8fa] shadow-app">
      <main id="itinerary">
        <TripHeader
          travelerName={mockTrip.travelerName}
          title={mockTrip.title}
          destination={mockTrip.destination}
          dateRange={mockTrip.dateRange}
          notificationLabel={attentionLabel(attention.length)}
          hasNotifications={attention.length > 0}
          notificationsOpen={notificationsOpen}
          onNotifications={() => setNotificationsOpen((open) => !open)}
        />
        {notificationsOpen ? <NotificationsPanel items={attention} onSelect={openBooking} /> : null}

        {view === 'calendar' ? <CalendarView bookings={bookings} /> : null}
        {view === 'assistant' ? <AssistantView bookings={bookings} /> : null}

        {view === 'itinerary' ? (
        <>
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
              {bookings.length} items
            </span>
          </div>

          <button
            type="button"
            onClick={importSamples}
            className="mb-4 min-h-12 w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Import sample documents
          </button>
          {importSummary ? <ImportSummaryPanel summary={importSummary} /> : null}
          {adding ? (
            <AddBookingForm
              id={`added-${addedCount + 1}`}
              onSave={addBooking}
              onCancel={() => setAdding(false)}
            />
          ) : null}

          <div className="space-y-3">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onChange={replaceBooking}
                openRequest={openRequest.bookingId === booking.id ? openRequest.count : 0}
              />
            ))}
          </div>
        </section>
        </>
        ) : null}
      </main>
      <BottomNavigation current={view} onNavigate={navigate} onAdd={startAdding} />
    </div>
  )
}

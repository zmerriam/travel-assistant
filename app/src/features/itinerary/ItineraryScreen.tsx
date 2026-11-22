import { mockTrip } from '../../data/mockTrip'
import { BookingCard } from './components/BookingCard'
import { BottomNavigation } from './components/BottomNavigation'
import { NextTravelCard } from './components/NextTravelCard'
import { TripHeader } from './components/TripHeader'

export function ItineraryScreen() {
  return (
    <div className="mx-auto min-h-screen max-w-[480px] bg-[#f7f8fa] shadow-app">
      <main id="itinerary">
        <TripHeader
          travelerName={mockTrip.travelerName}
          title={mockTrip.title}
          destination={mockTrip.destination}
          dateRange={mockTrip.dateRange}
        />

        <NextTravelCard item={mockTrip.nextItem} />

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

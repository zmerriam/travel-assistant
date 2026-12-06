import type { Booking } from '../../../types/trip'
import { tripCalendar, type CalendarEntry } from '../tripCalendar'

const flagStyles: Record<NonNullable<CalendarEntry['flag']>, string> = {
  'Sources disagree': 'bg-amber-100 text-amber-800',
  'Change to review': 'bg-sky-100 text-sky-800',
  'Entered by you': 'bg-sky-50 text-sky-700',
}

/** The trip day by day, built from the same bookings as the itinerary. */
export function CalendarView({ bookings }: { bookings: readonly Booking[] }) {
  const { days, undated } = tripCalendar(bookings)

  return (
    <section aria-label="Trip calendar" className="px-4 pb-28 pt-2 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-sky-700">Calendar</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">Your trip by day</h2>

      {days.map((day) => (
        <div key={day.date} className="mt-5">
          <h3 className="text-sm font-bold text-slate-900">{day.heading}</h3>
          <ul className="mt-2 space-y-2">
            {day.entries.map((item) => (
              <li
                key={`${item.bookingId}-${item.label}`}
                className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-900">{item.label}</span>
                  <span className="block truncate text-xs text-slate-500">{item.title}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 text-right">
                  {item.time ? (
                    <span className="font-mono text-sm font-bold text-slate-900">{item.time}</span>
                  ) : item.flag ? null : (
                    <span className="text-xs text-slate-500">Time not in your documents</span>
                  )}
                  {item.flag && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${flagStyles[item.flag]}`}>
                      {item.flag}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {undated.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-bold text-slate-900">No date yet</h3>
          <ul className="mt-2 space-y-2">
            {undated.map((booking) => (
              <li key={booking.id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900">
                {booking.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

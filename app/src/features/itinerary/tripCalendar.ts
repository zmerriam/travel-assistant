import type { Booking, BookingEvent } from '../../types/trip'

export interface CalendarEntry {
  bookingId: string
  title: string
  label: string
  /** null when the documents give no single time (missing, or sources disagree). */
  time: string | null
  flag: 'Sources disagree' | 'Change to review' | 'Entered by you' | null
}

export interface CalendarDay {
  date: string
  heading: string
  entries: CalendarEntry[]
}

function heading(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function entry(booking: Booking, event: BookingEvent): CalendarEntry {
  const base = { bookingId: booking.id, title: booking.title, label: event.label }
  if (!event.detail) return { ...base, time: null, flag: null }
  if (booking.conflicts?.some((conflict) => conflict.detail === event.detail)) {
    return { ...base, time: null, flag: 'Sources disagree' }
  }
  const row = booking.details.find((detail) => detail.label === event.detail)
  const time = row && row.status !== 'not_found' && row.status !== 'unsure' ? row.value : null
  const flag =
    booking.pendingChange?.detail === event.detail
      ? 'Change to review'
      : row?.author === 'traveler'
        ? 'Entered by you'
        : null
  return { ...base, time, flag }
}

/** The trip day by day. Times come from the booking details, so edits and accepted changes appear here. */
export function tripCalendar(bookings: readonly Booking[]): { days: CalendarDay[]; undated: Booking[] } {
  const byDate = new Map<string, CalendarEntry[]>()
  for (const booking of bookings) {
    for (const event of booking.events ?? []) {
      byDate.set(event.date, [...(byDate.get(event.date) ?? []), entry(booking, event)])
    }
  }
  const days = [...byDate.keys()]
    .sort()
    .map((date) => ({ date, heading: heading(date), entries: byDate.get(date) ?? [] }))
  return { days, undated: bookings.filter((booking) => (booking.events ?? []).length === 0) }
}

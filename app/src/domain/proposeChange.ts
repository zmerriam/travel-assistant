import type { FoundField } from './field'
import { sameBooking, type BookingRecord } from './mergeImport'

/** A stored booking plus the values that accepted changes replaced, so no earlier source is lost. */
export interface TrackedBooking extends BookingRecord {
  history?: Record<string, FoundField[]>
}

/** A newer document changes a detail. Nothing is applied until the traveler accepts it. */
export interface PendingChange {
  bookingId: string
  detail: string
  current: FoundField
  proposed: FoundField
}

function sameValue(a: FoundField, b: FoundField): boolean {
  return a.value.trim().toLowerCase() === b.value.trim().toLowerCase()
}

/**
 * Compare a later document with a stored booking, matched by confirmation number or flight number.
 * Returns one pending change per detail whose value differs. Values the traveler entered are left
 * to mergeImport, which keeps them.
 */
export function proposeChange(booking: TrackedBooking, later: BookingRecord): PendingChange[] {
  if (!sameBooking(booking, later)) return []

  return Object.entries(later.details).flatMap(([detail, proposed]) => {
    const current = booking.details[detail]
    if (!current || current.status !== 'found' || proposed.status !== 'found') return []
    if (current.author === 'traveler' || sameValue(current, proposed)) return []
    return [{ bookingId: booking.id, detail, current, proposed }]
  })
}

/** Use the new value and keep the one it replaces, with its source, in the booking's history. */
export function acceptChange(booking: TrackedBooking, change: PendingChange): TrackedBooking {
  if (change.bookingId !== booking.id) {
    throw new Error('This change belongs to a different booking.')
  }
  const replaced = booking.history?.[change.detail] ?? []

  return {
    ...booking,
    details: { ...booking.details, [change.detail]: change.proposed },
    history: { ...booking.history, [change.detail]: [...replaced, change.current] },
  }
}

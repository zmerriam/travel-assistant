import type { Field, FoundField } from './field'
import type { BookingKind } from './summarizeImport'

/** A booking as the assistant stores it: each detail keeps its source and who entered it. */
export interface BookingRecord {
  id: string
  kind?: BookingKind
  title?: string
  confirmation?: string
  flightNumber?: string
  details: Record<string, Field>
}

/** A later import disagreed with a value the traveler entered. The traveler's value was kept. */
export interface KeptEdit {
  bookingId: string
  detail: string
  traveler: Field
  rejected: Field
}

/** A later import gave a different value for a detail nobody edited. It is reported, not applied. */
export interface ProposedImport {
  bookingId: string
  detail: string
  current: FoundField
  proposed: FoundField
}

export interface MergeResult {
  bookings: BookingRecord[]
  kept: KeptEdit[]
  proposed: ProposedImport[]
}

function reference(value: string | undefined): string {
  return (value ?? '').replace(/\s+/g, '').toUpperCase()
}

/** Two records are the same booking if they share an id, a confirmation number or a flight number. */
export function sameBooking(
  a: Pick<BookingRecord, 'id' | 'confirmation' | 'flightNumber'>,
  b: Pick<BookingRecord, 'id' | 'confirmation' | 'flightNumber'>,
): boolean {
  if (a.id === b.id) return true
  if (a.confirmation && b.confirmation && reference(a.confirmation) === reference(b.confirmation)) {
    return true
  }
  return Boolean(
    a.flightNumber && b.flightNumber && reference(a.flightNumber) === reference(b.flightNumber),
  )
}

function sameValue(a: Field, b: Field): boolean {
  return a.status === b.status && (a.value ?? '').trim().toLowerCase() === (b.value ?? '').trim().toLowerCase()
}

/**
 * Fold a later import into the stored bookings.
 * - A value the traveler entered is never overwritten; the import's value is reported in `kept`.
 * - A different value for a detail nobody edited is reported in `proposed`, not applied.
 * - A detail the stored booking was missing is filled in, and a booking only the import has is added.
 */
export function mergeImport(
  stored: readonly BookingRecord[],
  imported: readonly BookingRecord[],
): MergeResult {
  const bookings = stored.map((booking) => ({ ...booking, details: { ...booking.details } }))
  const kept: KeptEdit[] = []
  const proposed: ProposedImport[] = []

  for (const incoming of imported) {
    const match = bookings.find((booking) => sameBooking(booking, incoming))
    if (!match) {
      bookings.push({ ...incoming, details: { ...incoming.details } })
      continue
    }

    for (const [detail, field] of Object.entries(incoming.details)) {
      const current = match.details[detail]
      if (!current) {
        match.details[detail] = field
      } else if (sameValue(current, field)) {
        continue
      } else if (current.author === 'traveler') {
        kept.push({ bookingId: match.id, detail, traveler: current, rejected: field })
      } else if (current.status !== 'found' && field.status === 'found') {
        match.details[detail] = field
      } else if (current.status === 'found' && field.status === 'found') {
        proposed.push({ bookingId: match.id, detail, current, proposed: field })
      }
      // An import that lost a value (unsure or not found) never erases one that was found.
    }
  }

  return { bookings, kept, proposed }
}

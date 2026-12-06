import { foundField, notFoundField, unsureField, type Field } from '../../domain/field'
import { mergeImport, type BookingRecord } from '../../domain/mergeImport'
import type { Booking, BookingDetail } from '../../types/trip'

/** Turn one detail row on the screen into a field with its source and author. */
function toField(row: BookingDetail, bookingId: string): Field {
  const author = row.author ?? 'import'
  const source = row.source ?? {
    documentId: bookingId,
    sentence: `${row.label}: ${row.value ?? 'not given'}.`,
  }
  if (row.status === 'unsure') return unsureField({ source, author })
  if (row.status === 'not_found' || row.value === null || row.value.trim() === '') {
    return notFoundField({ source, author })
  }
  return foundField({ value: row.value, source, author })
}

function toRow(label: string, field: Field): BookingDetail {
  return { label, value: field.value, status: field.status, source: field.source, author: field.author }
}

export function toRecord(booking: Booking): BookingRecord {
  return {
    id: booking.id,
    kind: booking.type,
    title: booking.title,
    confirmation: booking.references[0]?.value,
    details: Object.fromEntries(booking.details.map((row) => [row.label, toField(row, booking.id)])),
  }
}

/** Show a booking the screen did not have yet (one that only an import contained). */
function fromRecord(record: BookingRecord): Booking {
  const kind = record.kind ?? 'hotel'
  return {
    id: record.id,
    type: kind,
    title: record.title ?? `Imported ${kind}`,
    subtitle: 'From your documents',
    dateLabel: 'Dates not set',
    timeLabel: 'From your documents',
    status: 'confirmed',
    details: Object.entries(record.details).map(([label, field]) => toRow(label, field)),
    references: record.confirmation ? [{ label: 'Confirmation', value: record.confirmation }] : [],
  }
}

/** Fill in details the merge added to a booking already on screen. Edits by the traveler stay as they are. */
function withMergedDetails(booking: Booking, record: BookingRecord): Booking {
  let changed = false
  const rows = booking.details.map((row) => {
    const field = record.details[row.label]
    if (!field || row.status === 'found' || row.author === 'traveler' || field.status !== 'found') {
      return row
    }
    changed = true
    return toRow(row.label, field)
  })
  for (const [label, field] of Object.entries(record.details)) {
    if (!rows.some((row) => row.label === label)) {
      rows.push(toRow(label, field))
      changed = true
    }
  }
  return changed ? { ...booking, details: rows } : booking
}

/** Merge a later import into the bookings on screen, using the same rules as mergeImport. */
export function applyImport(bookings: readonly Booking[], imported: readonly BookingRecord[]): Booking[] {
  const { bookings: merged } = mergeImport(bookings.map(toRecord), imported)
  return merged.map((record) => {
    const existing = bookings.find((booking) => booking.id === record.id)
    return existing ? withMergedDetails(existing, record) : fromRecord(record)
  })
}

import { describe, expect, it } from 'vitest'
import { sampleImportDocuments } from './sampleDocuments'
import { summarizeImport } from './summarizeImport'

describe('summarizeImport', () => {
  it('lists both bookings, the missing confirmation, and the empty document', () => {
    const summary = summarizeImport(sampleImportDocuments)
    const [trip, empty] = summary.documents

    expect(summary.documents.map((document) => document.id)).toEqual(['may-trip-note', 'garage-note'])
    expect(empty.bookings).toEqual([])
    expect(trip.bookings.map((booking) => booking.kind)).toEqual(['flight', 'hotel'])

    expect(trip.bookings[0].confirmation).toMatchObject({ status: 'not_found', value: null })
    expect(trip.bookings[0].date).toMatchObject({ status: 'found', value: 'May 3' })
    expect(trip.bookings[0].time).toMatchObject({ status: 'found', value: '8:00 AM' })
    expect(trip.bookings[1].confirmation).toMatchObject({ status: 'found', value: 'HT19044' })
  })
})

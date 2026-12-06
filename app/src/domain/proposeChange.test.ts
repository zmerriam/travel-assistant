import { describe, expect, it } from 'vitest'
import { foundField } from './field'
import { mayItineraryVersions } from './fixtures'
import type { BookingRecord } from './mergeImport'
import { acceptChange, proposeChange, type TrackedBooking } from './proposeChange'

const versions = mayItineraryVersions.versions

function mayRecord(index: number, id = `may-itinerary-${index + 1}`): BookingRecord {
  const version = versions[index]
  return {
    id,
    kind: 'flight',
    confirmation: version.confirmation.value,
    flightNumber: version.flightNumber.value,
    details: { Departure: version.departure },
  }
}

describe('proposeChange', () => {
  it('turns two imports of the same flight with different departure times into a pending change', () => {
    const changes = proposeChange(mayRecord(0, 'may-flight'), mayRecord(1))

    expect(changes).toHaveLength(1)
    expect(changes[0].detail).toBe('Departure')
    expect(changes[0].bookingId).toBe('may-flight')
  })

  it('keeps the old time, the new time and both source sentences in the pending change', () => {
    const [change] = proposeChange(mayRecord(0, 'may-flight'), mayRecord(1))

    expect(change.current.value).toBe('8:00 AM')
    expect(change.proposed.value).toBe('8:40 AM')
    expect(change.current.source.sentence).toBe('Departure time is 8:00 AM.')
    expect(change.proposed.source.sentence).toBe('Departure time is 8:40 AM.')
  })

  it('leaves the stored booking on the old time until the change is accepted', () => {
    const booking = mayRecord(0, 'may-flight')

    proposeChange(booking, mayRecord(1))

    expect(booking.details.Departure.value).toBe('8:00 AM')
  })

  it('stores the new time on accept and keeps both sources', () => {
    const booking = mayRecord(0, 'may-flight')
    const [change] = proposeChange(booking, mayRecord(1))

    const accepted = acceptChange(booking, change)

    expect(accepted.details.Departure.value).toBe('8:40 AM')
    expect(accepted.details.Departure.source.sentence).toBe('Departure time is 8:40 AM.')
    expect(accepted.history?.Departure.map((field) => field.source.sentence)).toEqual([
      'Departure time is 8:00 AM.',
    ])
  })

  it('does not turn a traveler-authored field into a pending import change', () => {
    const booking: TrackedBooking = {
      ...mayRecord(0, 'may-flight'),
      details: {
        Departure: foundField({
          value: '9:00 AM',
          source: { documentId: 'traveler', sentence: 'Entered by you.' },
          author: 'traveler',
        }),
      },
    }

    expect(proposeChange(booking, mayRecord(1))).toEqual([])
  })

  it('matches a later document by confirmation number or flight number', () => {
    const booking = mayRecord(0, 'may-flight')
    const byFlightOnly: BookingRecord = { ...mayRecord(1), confirmation: 'OTHER-1' }
    const unrelated: BookingRecord = { ...mayRecord(1), confirmation: 'OTHER-1', flightNumber: 'DL 9' }

    expect(proposeChange(booking, mayRecord(1))).toHaveLength(1)
    expect(proposeChange(booking, byFlightOnly)).toHaveLength(1)
    expect(proposeChange(booking, unrelated)).toEqual([])
  })

  it('folds all eight May versions two at a time without losing a previous value', () => {
    let booking: TrackedBooking = mayRecord(0, 'may-flight')

    for (let index = 1; index < versions.length; index += 1) {
      for (const change of proposeChange(booking, mayRecord(index))) {
        booking = acceptChange(booking, change)
      }
    }

    expect(booking.details.Departure.value).toBe('3:30 PM')
    expect(booking.history?.Departure.map((field) => field.value)).toEqual(
      versions.slice(0, -1).map((version) => version.departure.value),
    )
  })
})

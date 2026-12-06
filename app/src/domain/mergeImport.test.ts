import { describe, expect, it } from 'vitest'
import { foundField, type FoundField } from './field'
import { mergeImport, type BookingRecord } from './mergeImport'

function imported(value: string, documentId: string, sentence: string): FoundField {
  return foundField({ value, source: { documentId, sentence }, author: 'import' })
}

function storedHotel(): BookingRecord {
  return {
    id: 'hotel-harbor-court',
    confirmation: 'HC-982641',
    details: {
      Room: foundField({
        value: '412',
        source: { documentId: 'traveler', sentence: 'Entered by you.' },
        author: 'traveler',
      }),
      'Check-in': imported('3:00 PM', 'harbor-court-confirmation', 'Check-in time is 3:00 PM.'),
    },
  }
}

const reissue: BookingRecord = {
  id: 'harbor-court-reissue',
  confirmation: 'HC-982641',
  details: {
    Room: imported('200', 'harbor-court-reissue', 'Your room number is 200.'),
    'Check-in': imported('4:00 PM', 'harbor-court-reissue', 'Check-in time is 4:00 PM.'),
  },
}

describe('mergeImport', () => {
  it('keeps a room the traveler set to 412 when a later import says 200', () => {
    const { bookings } = mergeImport([storedHotel()], [reissue])

    expect(bookings).toHaveLength(1)
    expect(bookings[0].details.Room.value).toBe('412')
  })

  it('keeps the traveler as the author of that room', () => {
    const { bookings } = mergeImport([storedHotel()], [reissue])

    expect(bookings[0].details.Room.author).toBe('traveler')
  })

  it('keeps both the traveler value and the rejected import value available', () => {
    const { kept } = mergeImport([storedHotel()], [reissue])

    expect(kept).toHaveLength(1)
    expect(kept[0].detail).toBe('Room')
    expect(kept[0].traveler.value).toBe('412')
    expect(kept[0].rejected.value).toBe('200')
  })

  it('reports an untouched field as a proposed import without replacing it', () => {
    const { bookings, proposed } = mergeImport([storedHotel()], [reissue])

    expect(proposed).toHaveLength(1)
    expect(proposed[0].detail).toBe('Check-in')
    expect(proposed[0].current.value).toBe('3:00 PM')
    expect(proposed[0].proposed.value).toBe('4:00 PM')
    expect(bookings[0].details['Check-in'].value).toBe('3:00 PM')
  })

  it('adds a booking that exists only in the import', () => {
    const car: BookingRecord = {
      id: 'car-budget',
      kind: 'car',
      title: 'Budget rental car',
      confirmation: 'BG-55120',
      details: { 'Pick-up': imported('9:00 AM', 'budget-email', 'Pick up at 9:00 AM.') },
    }

    const { bookings } = mergeImport([storedHotel()], [car])

    expect(bookings.map((booking) => booking.id)).toEqual(['hotel-harbor-court', 'car-budget'])
  })

  it('does not change the stored list it was given', () => {
    const stored = [storedHotel()]

    mergeImport(stored, [reissue])

    expect(stored[0].details['Check-in'].value).toBe('3:00 PM')
    expect(stored).toHaveLength(1)
  })
})

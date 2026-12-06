import { describe, expect, it } from 'vitest'
import { mockTrip } from '../../data/mockTrip'
import type { Booking } from '../../types/trip'
import { answerQuestion } from './answerQuestion'

const bookings = mockTrip.bookings

describe('answerQuestion', () => {
  it('shows every check-in time, each with its source, when the documents disagree', () => {
    const answer = answerQuestion('What time is check-in?', bookings)

    expect(answer.kind).toBe('conflict')
    if (answer.kind !== 'conflict') return
    expect(answer.heading).toBe('Your documents disagree on check-in')
    expect(answer.items.map((item) => item.value)).toEqual(['3:00 PM', '4:00 PM', '2:00 PM', '12:00 PM'])
    expect(answer.items.every((item) => item.source !== undefined)).toBe(true)
  })

  it('answers the gate with the sentence it came from', () => {
    const answer = answerQuestion('What gate is my flight?', bookings)

    expect(answer.kind).toBe('found')
    if (answer.kind !== 'found') return
    expect(answer.items[0].value).toBe('C71')
    expect(answer.items[0].source?.sentence).toBe('Gate C71.')
  })

  it('mentions a change that is still waiting for review', () => {
    const answer = answerQuestion('When do I pick up the car?', bookings)

    expect(answer.kind).toBe('found')
    if (answer.kind !== 'found') return
    expect(answer.items[0].value).toBe('10:00 AM')
    expect(answer.note).toContain('11:30 AM')
  })

  it('gives only the hotel confirmation number when asked for it', () => {
    const answer = answerQuestion("What's my hotel confirmation number?", bookings)

    expect(answer.kind).toBe('found')
    if (answer.kind !== 'found') return
    expect(answer.items.map((item) => item.value)).toEqual(['HC-982641', '7394'])
  })

  it('marks a value the traveler entered', () => {
    const edited: Booking[] = bookings.map((booking) =>
      booking.type !== 'hotel'
        ? booking
        : {
            ...booking,
            details: booking.details.map((detail) =>
              detail.label === 'Room'
                ? {
                    label: 'Room',
                    value: '412',
                    status: 'found' as const,
                    source: { documentId: 'traveler', sentence: 'Entered by you.' },
                    author: 'traveler' as const,
                  }
                : detail,
            ),
          },
    )

    const answer = answerQuestion('Which room am I in?', edited)

    expect(answer.kind).toBe('found')
    if (answer.kind !== 'found') return
    expect(answer.items[0].value).toBe('412')
    expect(answer.items[0].enteredByYou).toBe(true)
  })

  it('says so when the answer is not in the bookings instead of guessing', () => {
    expect(answerQuestion('Where can I park?', bookings).kind).toBe('missing')
    expect(answerQuestion('When is check-out?', bookings).kind).toBe('missing')
  })
})

import { describe, expect, it } from 'vitest'
import { mockTrip } from '../../data/mockTrip'
import type { Booking } from '../../types/trip'
import { tripCalendar } from './tripCalendar'

describe('tripCalendar', () => {
  it('groups the sample trip by day, in order', () => {
    const { days } = tripCalendar(mockTrip.bookings)

    expect(days.map((day) => day.heading)).toEqual([
      'Sunday, November 22',
      'Tuesday, November 24',
      'Thursday, November 26',
    ])
  })

  it('takes each time from the booking details and flags what needs a look', () => {
    const { days } = tripCalendar(mockTrip.bookings)
    const entries = days.flatMap((day) =>
      day.entries.map((entry) => [day.date, entry.title, entry.label, entry.time, entry.flag]),
    )

    expect(entries).toEqual([
      ['2026-11-22', 'United UA 1847', 'Depart EWR → SFO', '2:35 PM', null],
      ['2026-11-22', 'Harbor Court Hotel', 'Check in', null, 'Sources disagree'],
      ['2026-11-24', 'Harbor Court Hotel', 'Check out', null, null],
      ['2026-11-24', 'Hertz rental car', 'Pick up', '10:00 AM', 'Change to review'],
      ['2026-11-26', 'Hertz rental car', 'Return', '9:00 AM', null],
    ])
  })

  it('lists a booking with no dates separately', () => {
    const added: Booking = {
      id: 'added-1',
      type: 'car',
      title: 'Budget rental car',
      subtitle: 'Added by you',
      dateLabel: 'Dates not set',
      timeLabel: 'Details entered by you',
      status: 'confirmed',
      details: [],
      references: [{ label: 'Car confirmation', value: 'BG-55120' }],
    }

    const { undated } = tripCalendar([...mockTrip.bookings, added])

    expect(undated.map((booking) => booking.title)).toEqual(['Budget rental car'])
  })
})

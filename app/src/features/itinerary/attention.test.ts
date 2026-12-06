import { describe, expect, it } from 'vitest'
import { mockTrip } from '../../data/mockTrip'
import { attentionItems } from './attention'

describe('attentionItems', () => {
  it('lists the hotel conflict and the car change from the sample trip', () => {
    const items = attentionItems(mockTrip.bookings)

    expect(items.map((item) => `${item.title}: ${item.message}`)).toEqual([
      'Harbor Court Hotel: Sources disagree on check-in',
      'Hertz rental car: Pick-up changed in a newer document',
    ])
  })

  it('drops a change once the traveler has reviewed it', () => {
    const bookings = mockTrip.bookings.map((booking) => ({ ...booking, pendingChange: undefined }))

    expect(attentionItems(bookings).map((item) => item.title)).toEqual(['Harbor Court Hotel'])
  })

  it('is empty when nothing needs review', () => {
    const flight = mockTrip.bookings.filter((booking) => booking.type === 'flight')

    expect(attentionItems(flight)).toEqual([])
  })
})

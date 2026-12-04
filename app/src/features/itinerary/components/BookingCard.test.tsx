import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { mockTrip } from '../../../data/mockTrip'
import type { Booking } from '../../../types/trip'
import { BookingCard } from './BookingCard'

const clockTime = /\b\d{1,2}:\d{2}\s*(AM|PM)\b/i

function hotel(checkIn: Booking['details'][number]): Booking {
  return {
    id: 'hotel-check-in',
    type: 'hotel',
    title: 'Market Street Hotel',
    subtitle: '1 night',
    dateLabel: 'Oct 12',
    timeLabel: 'Stay',
    status: 'confirmed',
    details: [checkIn],
    references: [],
  }
}

describe('BookingCard', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows Not found and no clock time when check-in was not in the document', async () => {
    const user = userEvent.setup()
    render(
      <BookingCard
        booking={hotel({ label: 'Check-in', value: null, status: 'not_found' })}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Market Street Hotel/ }))

    expect(screen.getByText('Not found')).toBeInTheDocument()
    expect(screen.queryByText(clockTime)).not.toBeInTheDocument()
  })

  it('shows Unsure and no clock time when check-in is vague', async () => {
    const user = userEvent.setup()
    render(
      <BookingCard
        booking={hotel({ label: 'Check-in', value: null, status: 'unsure' })}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Market Street Hotel/ }))

    expect(screen.getByText('Unsure')).toBeInTheDocument()
    expect(screen.queryByText(clockTime)).not.toBeInTheDocument()
  })

  it('still shows found details from the sample trip', () => {
    const flight = mockTrip.bookings.find((booking) => booking.type === 'flight')
    if (!flight) throw new Error('Expected the sample flight.')

    render(<BookingCard booking={flight} />)

    expect(screen.getByText('C71')).toBeInTheDocument()
    expect(screen.getByText('21A')).toBeInTheDocument()
  })
})

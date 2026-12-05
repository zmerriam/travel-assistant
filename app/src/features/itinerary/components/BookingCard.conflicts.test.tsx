import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { findConflicts } from '../../../domain/conflicts'
import { octoberHotel } from '../../../domain/fixtures'
import type { Booking } from '../../../types/trip'
import { BookingCard } from './BookingCard'

const hotel: Booking = {
  id: 'october-hotel',
  type: 'hotel',
  title: 'Market Street Hotel',
  subtitle: '1 night',
  dateLabel: 'Oct 19',
  timeLabel: 'Check-in from 3:00 PM',
  status: 'confirmed',
  details: [],
  references: [],
  conflicts: findConflicts({ 'Check-in': octoberHotel.checkIn }),
}

describe('BookingCard with a conflict', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows the flag on the card before it is opened', () => {
    render(<BookingCard booking={hotel} />)

    expect(screen.getByText('Sources disagree')).toBeInTheDocument()
    expect(screen.queryByText('3:00 PM')).not.toBeInTheDocument()
  })

  it('shows every value instead of a single check-in time once opened', async () => {
    const user = userEvent.setup()
    render(<BookingCard booking={hotel} />)

    await user.click(screen.getByRole('button', { name: /Market Street Hotel/ }))

    expect(screen.queryByText('Check-in from 3:00 PM')).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Check-in: sources disagree' })).toBeInTheDocument()
    for (const field of octoberHotel.checkIn) {
      expect(screen.getByText(field.value)).toBeInTheDocument()
    }
  })
})

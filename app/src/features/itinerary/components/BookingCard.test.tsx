import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { mockTrip } from '../../../data/mockTrip'
import type { Booking, BookingDetail } from '../../../types/trip'
import { BookingCard } from './BookingCard'

const sourceSentence = 'Confirmation number H7K2PL.'

function flight(detail: BookingDetail): Booking {
  return {
    id: 'flight-source',
    type: 'flight',
    title: 'United UA 100',
    subtitle: 'EWR to SFO',
    dateLabel: 'May 2',
    timeLabel: 'Afternoon',
    status: 'upcoming',
    details: [detail],
    references: [],
  }
}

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

  it('reveals the document id and source sentence on one tap, then hides them', async () => {
    const user = userEvent.setup()
    render(
      <BookingCard
        booking={flight({
          label: 'Confirmation',
          value: 'H7K2PL',
          status: 'found',
          source: { documentId: 'flight-email', sentence: sourceSentence },
        })}
      />,
    )

    expect(screen.queryByText(sourceSentence)).not.toBeInTheDocument()
    const control = screen.getByRole('button', { name: 'View source' })
    expect(control).toHaveAttribute('aria-expanded', 'false')

    await user.tab()
    await user.tab()
    expect(control).toHaveFocus()

    await user.click(control)
    expect(control).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('flight-email')).toBeInTheDocument()
    expect(screen.getByText(sourceSentence)).toBeInTheDocument()

    await user.click(control)
    expect(control).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(sourceSentence)).not.toBeInTheDocument()
  })

  it('does not offer a source control for a detail that was not found', () => {
    render(
      <BookingCard
        booking={flight({ label: 'Check-in', value: null, status: 'not_found' })}
      />,
    )

    expect(screen.getByText('Not found')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View source' })).not.toBeInTheDocument()
  })
})

import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { mayItineraryVersions } from '../../../domain/fixtures'
import type { BookingRecord } from '../../../domain/mergeImport'
import { proposeChange } from '../../../domain/proposeChange'
import type { Booking } from '../../../types/trip'
import { BookingCard } from './BookingCard'

const [firstIssue, secondIssue] = mayItineraryVersions.versions
const oldTime = firstIssue.departure
const newTime = secondIssue.departure

function record(version: typeof firstIssue, id: string): BookingRecord {
  return {
    id,
    confirmation: version.confirmation.value,
    flightNumber: version.flightNumber.value,
    details: { Departure: version.departure },
  }
}

function mayFlight(): Booking {
  const [change] = proposeChange(record(firstIssue, 'may-flight'), record(secondIssue, 'may-reissue'))
  return {
    id: 'may-flight',
    type: 'flight',
    title: 'United UA 512',
    subtitle: 'May trip',
    dateLabel: 'May 3',
    timeLabel: `Departs ${oldTime.value}`,
    status: 'confirmed',
    details: [{ label: 'Departure', value: oldTime.value, status: 'found', source: oldTime.source }],
    references: [],
    pendingChange: change,
  }
}

function departureRow(): HTMLElement {
  const term = screen.getByText('Departure', { selector: 'dt' })
  if (!term.parentElement) throw new Error('Expected the departure row.')
  return term.parentElement
}

describe('BookingCard with a pending change', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows the old time, the new time, and both source sentences together', () => {
    render(<BookingCard booking={mayFlight()} />)

    const review = screen.getByRole('region', { name: 'Departure changed' })
    expect(within(review).getByText(oldTime.value)).toBeInTheDocument()
    expect(within(review).getByText(newTime.value)).toBeInTheDocument()
    expect(within(review).getByText(oldTime.source.sentence)).toBeInTheDocument()
    expect(within(review).getByText(newTime.source.sentence)).toBeInTheDocument()
  })

  it('keeps the old time on the booking until the traveler chooses', () => {
    render(<BookingCard booking={mayFlight()} />)

    expect(within(departureRow()).getByText(oldTime.value)).toBeInTheDocument()
    expect(within(departureRow()).queryByText(newTime.value)).not.toBeInTheDocument()
    expect(screen.getByText(`Departs ${oldTime.value}`)).toBeInTheDocument()
  })

  it('uses the new time and clears the change', async () => {
    const user = userEvent.setup()
    render(<BookingCard booking={mayFlight()} />)

    await user.click(screen.getByRole('button', { name: 'Use the new time' }))

    expect(within(departureRow()).getByText(newTime.value)).toBeInTheDocument()
    expect(screen.getByText(`Departs ${newTime.value}`)).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Departure changed' })).not.toBeInTheDocument()
  })

  it('keeps the old time and clears the change', async () => {
    const user = userEvent.setup()
    render(<BookingCard booking={mayFlight()} />)

    await user.click(screen.getByRole('button', { name: 'Keep the old time' }))

    expect(within(departureRow()).getByText(oldTime.value)).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Departure changed' })).not.toBeInTheDocument()
  })

  it('does not dismiss the change when the traveler taps somewhere else', async () => {
    const user = userEvent.setup()
    render(<BookingCard booking={mayFlight()} />)

    await user.click(screen.getByText('Departure', { selector: 'dt' }))
    await user.click(screen.getByText(`Departs ${oldTime.value}`))

    expect(screen.getByRole('region', { name: 'Departure changed' })).toBeInTheDocument()
    expect(within(departureRow()).getByText(oldTime.value)).toBeInTheDocument()
  })
})

import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ItineraryScreen } from './ItineraryScreen'

describe('Calendar', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows the trip day by day in place of the itinerary', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('link', { name: 'Calendar' }))

    const calendar = screen.getByRole('region', { name: 'Trip calendar' })
    expect(within(calendar).getByText('Sunday, November 22')).toBeInTheDocument()
    expect(within(calendar).getByText('Tuesday, November 24')).toBeInTheDocument()
    expect(within(calendar).getByText('Thursday, November 26')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Your bookings' })).not.toBeInTheDocument()
  })

  it('flags the hotel check-in and the car change', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('link', { name: 'Calendar' }))

    const calendar = screen.getByRole('region', { name: 'Trip calendar' })
    expect(within(calendar).getByText('Sources disagree')).toBeInTheDocument()
    expect(within(calendar).getByText('Change to review')).toBeInTheDocument()
    expect(within(calendar).getByText('10:00 AM')).toBeInTheDocument()
  })

  it('shows the new pick-up time once the change is accepted', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('button', { name: /Hertz rental car/ }))
    await user.click(screen.getByRole('button', { name: 'Use the new time' }))
    await user.click(screen.getByRole('link', { name: 'Calendar' }))

    const calendar = screen.getByRole('region', { name: 'Trip calendar' })
    expect(within(calendar).getByText('11:30 AM')).toBeInTheDocument()
    expect(within(calendar).queryByText('Change to review')).not.toBeInTheDocument()
  })

  it('goes back to the itinerary', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('link', { name: 'Calendar' }))
    await user.click(screen.getByRole('link', { name: 'Itinerary' }))

    expect(screen.getByRole('heading', { name: 'Your bookings' })).toBeInTheDocument()
  })
})

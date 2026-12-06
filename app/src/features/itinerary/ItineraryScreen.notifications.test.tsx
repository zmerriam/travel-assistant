import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ItineraryScreen } from './ItineraryScreen'

describe('Notifications', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows on the bell how many things need review', () => {
    render(<ItineraryScreen />)

    expect(screen.getByRole('button', { name: 'Notifications, 2 need review' })).toBeInTheDocument()
  })

  it('lists what needs attention and opens that booking', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('button', { name: /Notifications/ }))
    const panel = screen.getByRole('region', { name: 'Notifications' })
    expect(within(panel).getByText('Sources disagree on check-in')).toBeInTheDocument()
    expect(within(panel).getByText('Pick-up changed in a newer document')).toBeInTheDocument()

    await user.click(within(panel).getByRole('button', { name: /Hertz rental car/ }))

    expect(screen.getByRole('region', { name: 'Pick-up changed' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument()
  })

  it('counts one fewer after the car change is reviewed', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('button', { name: /Hertz rental car/ }))
    await user.click(screen.getByRole('button', { name: 'Keep the old time' }))

    expect(screen.getByRole('button', { name: 'Notifications, 1 needs review' })).toBeInTheDocument()
  })
})

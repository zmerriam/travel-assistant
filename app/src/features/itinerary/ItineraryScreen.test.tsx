import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { travelDayTrip } from '../../domain/fixtures'
import type { ScheduledItem } from '../../domain/nextTravelItem'
import { ItineraryScreen } from './ItineraryScreen'

const duringTheTravelDay = new Date('2026-11-22T12:00:00Z')

function travelDayItems(boardingPassUrl: string): ScheduledItem[] {
  return [
    { ...travelDayTrip.flight, boardingPassUrl },
    { ...travelDayTrip.hotel, boardingPassUrl: '' },
  ]
}

describe('ItineraryScreen', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows the San Francisco trip title from the mock trip', () => {
    render(<ItineraryScreen />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'San Francisco' }),
    ).toBeInTheDocument()
  })

  it('shows the fixture item time, terminal, gate, and confirmation during the travel day', () => {
    render(
      <ItineraryScreen
        now={duringTheTravelDay}
        items={travelDayItems('https://passes.example.com/k4p18q')}
      />,
    )

    const card = screen.getByRole('region', { name: 'Next booking' })
    expect(within(card).getByText('2:35 PM')).toBeInTheDocument()
    expect(within(card).getByText('C')).toBeInTheDocument()
    expect(within(card).getByText('C71')).toBeInTheDocument()
    expect(within(card).getByText('K4P18Q')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Calendar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Assistant' })).toBeInTheDocument()
  })

  it('opens an https boarding pass as a normal link', () => {
    render(
      <ItineraryScreen
        now={duringTheTravelDay}
        items={travelDayItems('https://passes.example.com/k4p18q')}
      />,
    )

    expect(screen.getByRole('link', { name: /open boarding pass/i })).toHaveAttribute(
      'href',
      'https://passes.example.com/k4p18q',
    )
  })

  it('keeps a javascript boarding-pass URL inside the app', () => {
    render(
      <ItineraryScreen
        now={duringTheTravelDay}
        items={travelDayItems('javascript:alert(1)')}
      />,
    )

    expect(document.body.innerHTML).not.toContain('javascript:')
    expect(screen.getByText('Boarding pass is not available yet.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /open boarding pass/i })).not.toBeInTheDocument()
  })

  it('shows the sample import summary, including the empty document', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    expect(screen.queryByText('garage-note')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Import sample documents' }))

    const summary = screen.getByRole('region', { name: 'Import summary' })
    expect(within(summary).getByText('flight')).toBeInTheDocument()
    expect(within(summary).getByText('hotel')).toBeInTheDocument()
    expect(within(summary).getByText('Not found')).toBeInTheDocument()
    expect(within(summary).getByText('garage-note')).toBeInTheDocument()
    expect(within(summary).getByText('may-trip-note')).toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ItineraryScreen } from './ItineraryScreen'

describe('ItineraryScreen', () => {
  it('shows the San Francisco trip title from the mock trip', () => {
    render(<ItineraryScreen />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'San Francisco' }),
    ).toBeInTheDocument()
  })
})

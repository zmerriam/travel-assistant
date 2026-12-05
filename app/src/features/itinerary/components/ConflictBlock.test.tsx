import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { findConflicts } from '../../../domain/conflicts'
import { octoberHotel } from '../../../domain/fixtures'
import { ConflictBlock } from './ConflictBlock'

const [checkIn] = findConflicts({ 'Check-in': octoberHotel.checkIn })

describe('ConflictBlock', () => {
  afterEach(() => {
    cleanup()
  })

  it('says in words that the sources disagree', () => {
    render(<ConflictBlock conflict={checkIn} />)

    expect(screen.getByText('Sources disagree')).toBeInTheDocument()
  })

  it('shows all four check-in values at once', () => {
    render(<ConflictBlock conflict={checkIn} />)

    for (const field of octoberHotel.checkIn) {
      expect(screen.getByText(field.value)).toBeInTheDocument()
    }
  })

  it('opens the source sentence for each value on its own', async () => {
    const user = userEvent.setup()
    render(<ConflictBlock conflict={checkIn} />)

    for (const field of octoberHotel.checkIn) {
      expect(screen.queryByText(field.source.sentence)).not.toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: `View source for ${field.value}` }))
      expect(screen.getByText(field.source.sentence)).toBeInTheDocument()
      expect(screen.getByText(field.source.documentId)).toBeInTheDocument()
    }
  })

  it('does not mark any value as the right one', () => {
    render(<ConflictBlock conflict={checkIn} />)

    expect(screen.queryByText(/correct|recommended|best|most likely/i)).not.toBeInTheDocument()
  })
})

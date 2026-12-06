import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ItineraryScreen } from './ItineraryScreen'

type User = ReturnType<typeof userEvent.setup>

async function ask(user: User, question: string) {
  await user.type(screen.getByRole('textbox', { name: 'Ask about your trip' }), question)
  await user.click(screen.getByRole('button', { name: 'Ask' }))
  return screen.getByRole('list', { name: 'Conversation' })
}

describe('Assistant', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows every check-in time with its source when the documents disagree', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('link', { name: 'Assistant' }))
    const conversation = await ask(user, 'What time is check-in?')

    expect(within(conversation).getByText('Your documents disagree on check-in')).toBeInTheDocument()
    for (const time of ['3:00 PM', '4:00 PM', '2:00 PM', '12:00 PM']) {
      expect(within(conversation).getByText(time)).toBeInTheDocument()
    }
    expect(within(conversation).getByText('We have updated check-in to 4:00 PM.')).toBeInTheDocument()
  })

  it('answers a suggested question with the sentence it came from', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('link', { name: 'Assistant' }))
    await user.click(screen.getByRole('button', { name: 'What gate is my flight?' }))

    const conversation = screen.getByRole('list', { name: 'Conversation' })
    expect(within(conversation).getByText('C71')).toBeInTheDocument()
    expect(within(conversation).getByText('Gate C71.')).toBeInTheDocument()
  })

  it('says when the answer is not in the bookings', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('link', { name: 'Assistant' }))
    const conversation = await ask(user, 'Where can I park?')

    expect(within(conversation).getByText("I couldn't find that in your bookings.")).toBeInTheDocument()
  })

  it('does not send an empty question', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await user.click(screen.getByRole('link', { name: 'Assistant' }))

    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()
  })
})

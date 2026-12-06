import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ItineraryScreen } from './ItineraryScreen'

type User = ReturnType<typeof userEvent.setup>

async function editHotelRoom(user: User, value: string) {
  await user.click(screen.getByRole('button', { name: /Harbor Court Hotel/ }))
  await user.click(screen.getByRole('button', { name: 'Edit Room' }))
  const input = screen.getByRole('textbox', { name: 'Room' })
  await user.clear(input)
  await user.type(input, value)
  await user.click(screen.getByRole('button', { name: 'Save Room' }))
}

async function addCar(user: User, name: string, confirmation: string) {
  await user.click(screen.getByRole('button', { name: 'Add a booking' }))
  const form = screen.getByRole('region', { name: 'Add a booking' })
  await user.selectOptions(within(form).getByRole('combobox', { name: 'Type' }), 'car')
  await user.type(within(form).getByRole('textbox', { name: 'Name' }), name)
  if (confirmation !== '') {
    await user.type(within(form).getByRole('textbox', { name: 'Confirmation number' }), confirmation)
  }
  return form
}

describe('Editing details and adding bookings', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows a hotel room changed to 412 and marks it as entered by the traveler', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await editHotelRoom(user, '412')

    expect(screen.getByText('412')).toBeInTheDocument()
    expect(screen.getByText('Entered by you')).toBeInTheDocument()
  })

  it('keeps the edited room after the sample documents are imported', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    await editHotelRoom(user, '412')
    await user.click(screen.getByRole('button', { name: 'Import sample documents' }))

    expect(screen.getByText('412')).toBeInTheDocument()
    expect(screen.getByText('Entered by you')).toBeInTheDocument()
    expect(screen.queryByText('1204')).not.toBeInTheDocument()
  })

  it('saves a hand-entered car and shows its labeled confirmation number', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    const form = await addCar(user, 'Budget rental car', 'BG-55120')
    await user.click(within(form).getByRole('button', { name: 'Save booking' }))
    await user.click(screen.getByRole('button', { name: /Budget rental car/ }))

    expect(screen.getByText('Car confirmation')).toBeInTheDocument()
    expect(screen.getByText('BG-55120')).toBeInTheDocument()
  })

  it('does not save a booking with an empty confirmation number', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    const form = await addCar(user, 'Budget rental car', '')

    expect(within(form).getByRole('button', { name: 'Save booking' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: /Budget rental car/ })).not.toBeInTheDocument()
  })

  it('keeps a hand-entered booking after the sample documents are imported', async () => {
    const user = userEvent.setup()
    render(<ItineraryScreen />)

    const form = await addCar(user, 'Budget rental car', 'BG-55120')
    await user.click(within(form).getByRole('button', { name: 'Save booking' }))
    await user.click(screen.getByRole('button', { name: 'Import sample documents' }))

    expect(screen.getByRole('button', { name: /Budget rental car/ })).toBeInTheDocument()
  })
})

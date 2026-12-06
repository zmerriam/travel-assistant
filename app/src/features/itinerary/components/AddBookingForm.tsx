import { useState } from 'react'
import type { Booking, BookingType } from '../../../types/trip'

const confirmationLabels: Record<BookingType, string> = {
  flight: 'Flight confirmation',
  hotel: 'Hotel confirmation',
  car: 'Car confirmation',
}

const fieldClass =
  'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600'

interface AddBookingFormProps {
  id: string
  onSave: (booking: Booking) => void
  onCancel: () => void
}

/** Add a booking by hand. It can only be saved with a name and a confirmation number. */
export function AddBookingForm({ id, onSave, onCancel }: AddBookingFormProps) {
  const [type, setType] = useState<BookingType>('car')
  const [name, setName] = useState('')
  const [dates, setDates] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const canSave = name.trim() !== '' && confirmation.trim() !== ''

  function save() {
    if (!canSave) return
    onSave({
      id,
      type,
      title: name.trim(),
      subtitle: 'Added by you',
      dateLabel: dates.trim() || 'Dates not set',
      timeLabel: 'Details entered by you',
      status: 'confirmed',
      details: [],
      references: [{ label: confirmationLabels[type], value: confirmation.trim() }],
    })
  }

  return (
    <section aria-label="Add a booking" className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-bold text-slate-950">Add a booking</h3>
      <div className="mt-3 space-y-3">
        <div>
          <label htmlFor="add-booking-type" className="text-xs font-semibold text-slate-600">Type</label>
          <select
            id="add-booking-type"
            value={type}
            onChange={(event) => setType(event.target.value as BookingType)}
            className={fieldClass}
          >
            <option value="flight">Flight</option>
            <option value="hotel">Hotel</option>
            <option value="car">Car</option>
          </select>
        </div>
        <div>
          <label htmlFor="add-booking-name" className="text-xs font-semibold text-slate-600">Name</label>
          <input
            id="add-booking-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Budget rental car"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="add-booking-dates" className="text-xs font-semibold text-slate-600">
            Dates (optional)
          </label>
          <input
            id="add-booking-dates"
            type="text"
            value={dates}
            onChange={(event) => setDates(event.target.value)}
            placeholder="Nov 24–26"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="add-booking-confirmation" className="text-xs font-semibold text-slate-600">
            Confirmation number
          </label>
          <input
            id="add-booking-confirmation"
            type="text"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            className={fieldClass}
          />
        </div>
        {!canSave && (
          <p className="text-xs text-slate-500">Add a name and a confirmation number to save.</p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={save}
            disabled={!canSave}
            className="min-h-11 rounded-xl bg-slate-950 px-3 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Save booking
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Cancel
          </button>
        </div>
      </div>
    </section>
  )
}

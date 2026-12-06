import { findConflicts } from '../domain/conflicts'
import { foundField } from '../domain/field'
import type { BookingRecord } from '../domain/mergeImport'
import { proposeChange } from '../domain/proposeChange'
import type { BookingDetail, Trip } from '../types/trip'

/** A made-up document sentence for the sample trip (not a real booking). */
function sampleDocument(value: string, documentId: string, sentence: string) {
  return foundField({ value, source: { documentId, sentence }, author: 'import' })
}

/** One detail row with the made-up document sentence it came from. */
function sourced(label: string, value: string, documentId: string, sentence: string): BookingDetail {
  return { label, value, status: 'found', source: { documentId, sentence } }
}

/** Made-up hotel documents that disagree on check-in, like the October hotel in our study. */
const harborCourtCheckIn = [
  sampleDocument('3:00 PM', 'harbor-court-confirmation', 'Check-in time is 3:00 PM.'),
  sampleDocument('4:00 PM', 'harbor-court-update', 'We have updated check-in to 4:00 PM.'),
  sampleDocument('2:00 PM', 'booking-site-receipt', 'Earliest check-in is 2:00 PM.'),
  sampleDocument('12:00 PM', 'harbor-court-follow-up', 'Your room will be ready at 12:00 PM.'),
]

/** Made-up rental-car documents: a later email moves the pick-up time. */
const hertzPickUp = sampleDocument('10:00 AM', 'hertz-confirmation', 'Pick up your car at 10:00 AM.')
const [hertzPickUpChange] = proposeChange(
  { id: 'car-hertz', confirmation: 'K47910382', details: { 'Pick-up': hertzPickUp } },
  {
    id: 'hertz-update',
    confirmation: 'K47910382',
    details: {
      'Pick-up': sampleDocument('11:30 AM', 'hertz-update', 'Your pick-up time has changed to 11:30 AM.'),
    },
  },
)

export const mockTrip: Trip = {
  id: 'trip-sfo-2026',
  title: 'San Francisco',
  destination: 'California',
  dateRange: 'Nov 22–26, 2026',
  travelerName: 'Jason',
  nextItem: {
    eyebrow: 'Up next · Today',
    route: 'Newark to San Francisco',
    dateLabel: 'Sunday, November 22',
    departureTime: '2:35 PM',
    departureCode: 'EWR',
    departureCity: 'Newark',
    arrivalTime: '5:54 PM',
    arrivalCode: 'SFO',
    arrivalCity: 'San Francisco',
    terminal: 'C',
    gate: 'C71',
    boardingTime: '1:55 PM',
    reference: {
      label: 'United confirmation',
      value: 'H7K2PL',
    },
    boardingPassUrl: '#boarding-pass',
  },
  bookings: [
    {
      id: 'flight-ua-1847',
      type: 'flight',
      title: 'United UA 1847',
      subtitle: 'EWR → SFO',
      dateLabel: 'Sun, Nov 22',
      timeLabel: '2:35 PM–5:54 PM',
      status: 'checked-in',
      details: [
        sourced('Departure', '2:35 PM', 'united-itinerary', 'Departure time is 2:35 PM.'),
        sourced('Terminal', 'C', 'united-itinerary', 'Depart from terminal C.'),
        sourced('Gate', 'C71', 'united-itinerary', 'Gate C71.'),
        sourced('Seat', '21A', 'united-itinerary', 'Seat 21A.'),
      ],
      events: [{ date: '2026-11-22', label: 'Depart EWR → SFO', detail: 'Departure' }],
      references: [
        { label: 'United confirmation', value: 'H7K2PL' },
        { label: 'Agency trip ID', value: 'TR-408219' },
      ],
    },
    {
      id: 'hotel-harbor-court',
      type: 'hotel',
      title: 'Harbor Court Hotel',
      subtitle: '2 nights · Embarcadero',
      dateLabel: 'Nov 22–24',
      timeLabel: 'Check-in from 3:00 PM',
      status: 'confirmed',
      details: [
        sourced('Address', '165 Steuart St', 'harbor-court-confirmation', 'Hotel address: 165 Steuart St.'),
        sourced('Room', '1204', 'harbor-court-confirmation', 'Your room number is 1204.'),
        sourced('Bed', 'King', 'harbor-court-confirmation', 'Bed: King.'),
      ],
      references: [
        { label: 'Hotel confirmation', value: 'HC-982641' },
        { label: 'Booking.com PIN', value: '7394' },
      ],
      conflicts: findConflicts({ 'Check-in': harborCourtCheckIn }),
      events: [
        { date: '2026-11-22', label: 'Check in', detail: 'Check-in' },
        { date: '2026-11-24', label: 'Check out', detail: 'Check-out' },
      ],
    },
    {
      id: 'car-hertz',
      type: 'car',
      title: 'Hertz rental car',
      subtitle: 'SFO Rental Car Center',
      dateLabel: 'Nov 24–26',
      timeLabel: 'Pick up at 10:00 AM',
      status: 'confirmed',
      details: [
        { label: 'Pick-up', value: hertzPickUp.value, status: 'found', source: hertzPickUp.source },
        sourced('Vehicle', 'Midsize SUV', 'hertz-confirmation', 'Vehicle: Midsize SUV.'),
        sourced('Return', '9:00 AM', 'hertz-confirmation', 'Return the car by 9:00 AM on November 26.'),
      ],
      references: [
        { label: 'Hertz confirmation', value: 'K47910382' },
      ],
      pendingChange: hertzPickUpChange,
      events: [
        { date: '2026-11-24', label: 'Pick up', detail: 'Pick-up' },
        { date: '2026-11-26', label: 'Return', detail: 'Return' },
      ],
    },
  ],
}

/** A made-up re-sent hotel confirmation, merged in when the sample documents are imported. */
export const sampleReimport: BookingRecord[] = [
  {
    id: 'harbor-court-reissue',
    kind: 'hotel',
    confirmation: 'HC-982641',
    details: {
      Room: sampleDocument('1204', 'harbor-court-reissue', 'Your room number is 1204.'),
    },
  },
]

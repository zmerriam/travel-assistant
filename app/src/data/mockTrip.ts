import { findConflicts } from '../domain/conflicts'
import { foundField } from '../domain/field'
import type { BookingRecord } from '../domain/mergeImport'
import { proposeChange } from '../domain/proposeChange'
import type { Trip } from '../types/trip'

/** A made-up document sentence for the sample trip (not a real booking). */
function sampleDocument(value: string, documentId: string, sentence: string) {
  return foundField({ value, source: { documentId, sentence }, author: 'import' })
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
        { label: 'Terminal', value: 'C' },
        { label: 'Gate', value: 'C71' },
        { label: 'Seat', value: '21A' },
      ],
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
        { label: 'Address', value: '165 Steuart St' },
        { label: 'Room', value: '1204' },
        { label: 'Bed', value: 'King' },
      ],
      references: [
        { label: 'Hotel confirmation', value: 'HC-982641' },
        { label: 'Booking.com PIN', value: '7394' },
      ],
      conflicts: findConflicts({ 'Check-in': harborCourtCheckIn }),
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
        { label: 'Vehicle', value: 'Midsize SUV' },
        { label: 'Return', value: 'Nov 26, 9:00 AM' },
      ],
      references: [
        { label: 'Hertz confirmation', value: 'K47910382' },
      ],
      pendingChange: hertzPickUpChange,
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

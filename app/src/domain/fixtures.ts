import { foundField, type FoundField } from './field'

function imported(value: string, documentId: string, sentence: string): FoundField {
  return foundField({
    value,
    source: { documentId, sentence },
    author: 'import',
  })
}

/** October hotel whose documents disagree on check-in. Made-up details only. */
export const octoberHotel = {
  id: 'october-hotel',
  name: 'Market Street Hotel',
  checkIn: [
    imported('3:00 PM', 'oct-hotel-confirmation', 'Check-in time is 3:00 PM.'),
    imported('4:00 PM', 'oct-hotel-revision', 'We have updated check-in to 4:00 PM.'),
    imported('2:00 PM', 'oct-booking-site', 'Earliest check-in is 2:00 PM.'),
    imported('12:00 PM', 'oct-follow-up', 'Your room will be ready at 12:00 PM.'),
  ],
}

/** Rental car still booked past the changed return flight. */
export const rentalCarPastFlight = {
  id: 'august-car-and-flight',
  changedFlight: {
    flightNumber: 'UA 240',
    arrival: '2026-08-18T21:10:00',
    arrivalField: imported(
      '9:10 PM',
      'aug-flight-change',
      'Your return flight now arrives at 9:10 PM on August 18.',
    ),
  },
  rentalCar: {
    confirmation: imported('HZ-220184', 'aug-hertz', 'Hertz confirmation HZ-220184.'),
    returnAt: '2026-08-20T10:00:00',
    returnField: imported(
      'August 20, 10:00 AM',
      'aug-hertz',
      'Return the car by 10:00 AM on August 20.',
    ),
  },
}

/** Eight reissued copies of one May flight, with no statement of what changed. */
export const mayItineraryVersions = {
  id: 'may-reissues',
  versions: [
    '8:00 AM',
    '8:40 AM',
    '9:15 AM',
    '10:05 AM',
    '11:20 AM',
    '12:45 PM',
    '2:10 PM',
    '3:30 PM',
  ].map((departure, index) => ({
    version: index + 1,
    confirmation: imported('MAY-440218', `may-itinerary-${index + 1}`, 'Confirmation MAY-440218.'),
    flightNumber: imported('UA 512', `may-itinerary-${index + 1}`, 'Flight UA 512.'),
    departure: imported(
      departure,
      `may-itinerary-${index + 1}`,
      `Departure time is ${departure}.`,
    ),
    changeSummary: null,
  })),
}

/** One trip carrying eight labeled reference numbers. */
export const referenceNumberTrip = {
  id: 'eight-references',
  references: [
    { label: 'United confirmation', field: imported('K4P18Q', 'ref-united', 'Confirmation K4P18Q.') },
    { label: 'Agency trip ID', field: imported('TR-550012', 'ref-agency', 'Trip ID TR-550012.') },
    { label: 'Ticket number', field: imported('0167782144', 'ref-ticket', 'Ticket 0167782144.') },
    { label: 'Record locator', field: imported('H8NQ2L', 'ref-locator', 'Record locator H8NQ2L.') },
    { label: 'Hotel confirmation', field: imported('HT-190442', 'ref-hotel', 'Hotel confirmation HT-190442.') },
    { label: 'Booking PIN', field: imported('4418', 'ref-pin', 'Booking PIN 4418.') },
    { label: 'Hertz confirmation', field: imported('K9021184', 'ref-hertz', 'Hertz confirmation K9021184.') },
    { label: 'Loyalty number', field: imported('UA998120', 'ref-loyalty', 'Loyalty number UA998120.') },
  ],
}

/** One travel day: a flight this afternoon, a later flight, and a hotel tomorrow. */
export const travelDayTrip = {
  id: 'travel-day',
  flight: {
    id: 'flight-afternoon',
    startsAt: '2026-11-22T14:35:00Z',
    terminal: imported('C', 'travel-day-flight', 'Depart from terminal C.'),
    gate: imported('C71', 'travel-day-flight', 'Gate C71.'),
    time: imported('2:35 PM', 'travel-day-flight', 'Departure time is 2:35 PM.'),
    confirmation: {
      label: 'United confirmation',
      field: imported('K4P18Q', 'travel-day-flight', 'Confirmation K4P18Q.'),
    },
  },
  laterFlight: {
    id: 'flight-evening',
    startsAt: '2026-11-22T18:05:00Z',
    terminal: imported('B', 'travel-day-later', 'Depart from terminal B.'),
    gate: imported('B12', 'travel-day-later', 'Gate B12.'),
    time: imported('6:05 PM', 'travel-day-later', 'Departure time is 6:05 PM.'),
    confirmation: {
      label: 'United confirmation',
      field: imported('Q18LM2', 'travel-day-later', 'Confirmation Q18LM2.'),
    },
  },
  hotel: {
    id: 'hotel-tomorrow',
    startsAt: '2026-11-23T15:00:00Z',
    terminal: null,
    gate: null,
    time: imported('3:00 PM', 'travel-day-hotel', 'Check-in is at 3:00 PM.'),
    confirmation: {
      label: 'Hotel confirmation',
      field: imported('HT-190442', 'travel-day-hotel', 'Hotel confirmation HT-190442.'),
    },
  },
}

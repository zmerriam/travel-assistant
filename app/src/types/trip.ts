export type BookingType = 'flight' | 'hotel' | 'car'

export type BookingStatus = 'upcoming' | 'checked-in' | 'confirmed'

export interface ReferenceNumber {
  label: string
  value: string
}

export interface Booking {
  id: string
  type: BookingType
  title: string
  subtitle: string
  dateLabel: string
  timeLabel: string
  status: BookingStatus
  details: Array<{
    label: string
    value: string
  }>
  references: ReferenceNumber[]
}

export interface TravelDayItem {
  eyebrow: string
  route: string
  dateLabel: string
  departureTime: string
  departureCode: string
  departureCity: string
  arrivalTime: string
  arrivalCode: string
  arrivalCity: string
  terminal: string
  gate: string
  boardingTime: string
  reference: ReferenceNumber
  boardingPassUrl: string
}

export interface Trip {
  id: string
  title: string
  destination: string
  dateRange: string
  travelerName: string
  nextItem: TravelDayItem
  bookings: Booking[]
}

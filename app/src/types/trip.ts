import type { Conflict } from '../domain/conflicts'
import type { FieldAuthor } from '../domain/field'
import type { PendingChange } from '../domain/proposeChange'

export type BookingType = 'flight' | 'hotel' | 'car'

export type BookingStatus = 'upcoming' | 'checked-in' | 'confirmed'

export interface ReferenceNumber {
  label: string
  value: string
}

export type DetailState = 'found' | 'unsure' | 'not_found'

export interface BookingDetail {
  label: string
  value: string | null
  status?: DetailState
  source?: {
    documentId: string
    sentence: string
  }
  /** Who entered the value. Traveler edits are never overwritten by a later import. */
  author?: FieldAuthor
}

export interface Booking {
  id: string
  type: BookingType
  title: string
  subtitle: string
  dateLabel: string
  timeLabel: string
  status: BookingStatus
  details: BookingDetail[]
  references: ReferenceNumber[]
  /** Details whose documents disagree. Every value is kept; none is picked. */
  conflicts?: Conflict[]
  /** A newer document changed a detail. The old value stays until the traveler chooses. */
  pendingChange?: ReviewableChange
  events?: BookingEvent[]
}

/** Something that happens on a given day of the trip, such as a departure or a check-in. */
export interface BookingEvent {
  date: string
  label: string
  /** The booking detail that holds this event's time, so edits and accepted changes show up here too. */
  detail?: string
}

export type ReviewableChange = Pick<PendingChange, 'detail' | 'current' | 'proposed'>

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

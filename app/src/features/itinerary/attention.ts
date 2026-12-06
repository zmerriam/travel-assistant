import type { Booking } from '../../types/trip'

export interface AttentionItem {
  bookingId: string
  title: string
  message: string
}

/** Everything the traveler should look at: details whose sources disagree and changes waiting for review. */
export function attentionItems(bookings: readonly Booking[]): AttentionItem[] {
  return bookings.flatMap((booking) => [
    ...(booking.conflicts ?? []).map((conflict) => ({
      bookingId: booking.id,
      title: booking.title,
      message: `Sources disagree on ${conflict.detail.toLowerCase()}`,
    })),
    ...(booking.pendingChange
      ? [{
          bookingId: booking.id,
          title: booking.title,
          message: `${booking.pendingChange.detail} changed in a newer document`,
        }]
      : []),
  ])
}

export function attentionLabel(count: number): string {
  if (count === 0) return 'Notifications, nothing to review'
  return `Notifications, ${count} ${count === 1 ? 'needs' : 'need'} review`
}

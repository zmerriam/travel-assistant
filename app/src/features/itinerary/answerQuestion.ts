import type { Booking, BookingType } from '../../types/trip'

export interface AnswerItem {
  booking: string
  value: string
  source?: { documentId: string; sentence: string }
  enteredByYou: boolean
}

export type Answer =
  | { kind: 'found'; heading: string; items: AnswerItem[]; note?: string }
  | { kind: 'conflict'; heading: string; items: AnswerItem[] }
  | { kind: 'missing'; heading: string }

const MISSING: Answer = { kind: 'missing', heading: "I couldn't find that in your bookings." }

const confirmationPattern = /confirmation|reference|booking (number|code)|\bpin\b|trip id|record locator/i

const typeWords: [BookingType, RegExp][] = [
  ['flight', /flight|united|airline|plane/i],
  ['hotel', /hotel|harbor|stay/i],
  ['car', /\bcar\b|hertz|rental|vehicle/i],
]

/** Which booking detail a question is about. Order matters: the first match wins. */
const topics: { detail: string; pattern: RegExp }[] = [
  { detail: 'Check-in', pattern: /check[- ]?in/i },
  { detail: 'Check-out', pattern: /check[- ]?out/i },
  { detail: 'Pick-up', pattern: /pick[- ]?up|collect the car/i },
  { detail: 'Return', pattern: /\breturn\b|drop[- ]?off/i },
  { detail: 'Gate', pattern: /\bgate\b/i },
  { detail: 'Terminal', pattern: /terminal/i },
  { detail: 'Seat', pattern: /\bseat\b/i },
  { detail: 'Departure', pattern: /depart|leave|take ?off|flight time/i },
  { detail: 'Address', pattern: /address|where is (the|my) hotel/i },
  { detail: 'Room', pattern: /\broom\b/i },
  { detail: 'Vehicle', pattern: /vehicle|what car/i },
]

function mentionedTypes(question: string): BookingType[] {
  return typeWords.filter(([, pattern]) => pattern.test(question)).map(([type]) => type)
}

function confirmationAnswer(question: string, bookings: readonly Booking[]): Answer {
  const types = mentionedTypes(question)
  const items = bookings
    .filter((booking) => types.length === 0 || types.includes(booking.type))
    .flatMap((booking) =>
      booking.references.map((reference) => ({
        booking: `${booking.title} · ${reference.label}`,
        value: reference.value,
        enteredByYou: false,
      })),
    )
  return items.length > 0 ? { kind: 'found', heading: 'Reference numbers', items } : MISSING
}

/**
 * Answers a question using only the traveler's bookings. It never guesses: if the documents disagree it
 * shows every value with its source, and if the detail isn't there it says so. This prototype matches
 * questions with simple rules; a deployed assistant would use a language model behind the same rules.
 */
export function answerQuestion(question: string, bookings: readonly Booking[]): Answer {
  if (confirmationPattern.test(question)) return confirmationAnswer(question, bookings)

  const topic = topics.find((candidate) => candidate.pattern.test(question))
  if (!topic) return MISSING

  for (const booking of bookings) {
    const conflict = booking.conflicts?.find((item) => item.detail === topic.detail)
    if (conflict) {
      return {
        kind: 'conflict',
        heading: `Your documents disagree on ${topic.detail.toLowerCase()}`,
        items: conflict.values.map((field) => ({
          booking: booking.title,
          value: field.value,
          source: field.source,
          enteredByYou: field.author === 'traveler',
        })),
      }
    }
  }

  const items: AnswerItem[] = []
  const notes: string[] = []
  for (const booking of bookings) {
    const row = booking.details.find((detail) => detail.label === topic.detail)
    if (!row || row.value === null || row.status === 'not_found' || row.status === 'unsure') continue
    items.push({
      booking: booking.title,
      value: row.value,
      source: row.author === 'traveler' ? undefined : row.source,
      enteredByYou: row.author === 'traveler',
    })
    if (booking.pendingChange?.detail === topic.detail) {
      notes.push(
        `A newer document says ${booking.pendingChange.proposed.value}. Review it on the ${booking.title} card.`,
      )
    }
  }

  if (items.length === 0) return MISSING
  return { kind: 'found', heading: topic.detail, items, note: notes.join(' ') || undefined }
}

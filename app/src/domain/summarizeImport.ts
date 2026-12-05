import { readDetail, type DetailKind } from './readDetail'
import type { Field } from './field'
import type { ImportDocument } from './sampleDocuments'

export type BookingKind = 'flight' | 'hotel' | 'car'

export interface ImportedBooking {
  kind: BookingKind
  confirmation: Field
  date: Field
  time: Field
}

export interface DocumentSummary {
  id: string
  bookings: ImportedBooking[]
}

export interface ImportSummary {
  documents: DocumentSummary[]
}

function bookingKind(block: string): BookingKind | null {
  if (/\bflight\b/i.test(block)) return 'flight'
  if (/\bhotel\b/i.test(block)) return 'hotel'
  if (/\brental car\b|\bcar rental\b/i.test(block)) return 'car'
  return null
}

function detail(kind: DetailKind, text: string, documentId: string): Field {
  return readDetail({ kind, text, documentId })
}

export function summarizeImport(documents: readonly ImportDocument[]): ImportSummary {
  return {
    documents: documents.map((document) => ({
      id: document.id,
      bookings: document.text
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter((block) => block !== '')
        .flatMap((block) => {
          const kind = bookingKind(block)
          if (!kind) return []
          return [
            {
              kind,
              confirmation: detail('confirmation', block, document.id),
              date: detail('date', block, document.id),
              time: detail('time', block, document.id),
            },
          ]
        }),
    })),
  }
}

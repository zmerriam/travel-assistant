export interface ImportDocument {
  id: string
  text: string
}

/** Made-up sample documents. They are not a real traveler's booking. */
export const sampleImportDocuments: ImportDocument[] = [
  {
    id: 'may-trip-note',
    text: [
      'Flight UA 512 on May 3.',
      'Departure time is 8:00 AM.',
      '',
      'Hotel at Market Street Hotel on May 3.',
      'Check-in from 3:00 PM. Confirmation number HT19044.',
    ].join('\n'),
  },
  {
    id: 'garage-note',
    text: 'The garage is across the street.',
  },
]

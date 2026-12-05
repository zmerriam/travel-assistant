import type { ImportSummary } from '../../../domain/summarizeImport'

export function ImportSummaryPanel({ summary }: { summary: ImportSummary }) {
  return (
    <section aria-label="Import summary" className="mb-4 space-y-3">
      {summary.documents.map((document) => (
        <article
          key={document.id}
          className="rounded-2xl border border-slate-200 bg-white p-4"
        >
          <h3 className="break-all text-sm font-bold text-slate-950">{document.id}</h3>
          {document.bookings.length === 0 ? (
            <p className="mt-1 text-sm text-slate-600">No booking in this document.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {document.bookings.map((booking) => (
                <li key={booking.kind} className="min-w-0 text-sm text-slate-800">
                  <p className="font-semibold">{booking.kind}</p>
                  <p className="text-slate-500">Confirmation</p>
                  <p className="break-words font-semibold">
                    {booking.confirmation.status === 'found'
                      ? booking.confirmation.value
                      : 'Not found'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </section>
  )
}

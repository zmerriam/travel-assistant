import { TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import type { Conflict } from '../../../domain/conflicts'
import type { FoundField } from '../../../domain/field'

function ConflictValue({ field }: { field: FoundField }) {
  const [open, setOpen] = useState(false)

  return (
    <li className="min-w-0 rounded-xl border border-amber-200 bg-white px-3 py-2">
      <p className="font-mono text-sm font-bold text-slate-900">{field.value}</p>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${open ? 'Hide' : 'View'} source for ${field.value}`}
        onClick={() => setOpen((current) => !current)}
        className="mt-1 text-xs font-bold text-sky-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        {open ? 'Hide source' : 'View source'}
      </button>
      {open && (
        <p className="mt-1 break-words text-xs leading-5 text-slate-600">
          <span className="block font-semibold text-slate-500">{field.source.documentId}</span>
          {field.source.sentence}
        </p>
      )}
    </li>
  )
}

interface ConflictBlockProps {
  conflict: Conflict
}

/** Shows every value the documents gave for one detail, side by side, without choosing one. */
export function ConflictBlock({ conflict }: ConflictBlockProps) {
  const answers = new Set(conflict.values.map((field) => field.value.trim().toLowerCase())).size

  return (
    <section
      aria-label={`${conflict.detail}: sources disagree`}
      className="rounded-2xl border border-amber-300 bg-amber-50 p-3"
    >
      <p className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
        <TriangleAlert size={16} aria-hidden="true" />
        Sources disagree
      </p>
      <p className="mt-0.5 text-xs leading-5 text-amber-900/80">
        Your documents give {answers} different answers for {conflict.detail.toLowerCase()}. Check
        with the provider before you rely on any one of them.
      </p>
      <ul className="mt-2 grid grid-cols-2 gap-2">
        {conflict.values.map((field, index) => (
          <ConflictValue key={`${field.source.documentId}-${index}`} field={field} />
        ))}
      </ul>
    </section>
  )
}

import type { FoundField } from '../../../domain/field'
import type { ReviewableChange } from '../../../types/trip'

function ChangeSide({ heading, field }: { heading: string; field: FoundField }) {
  return (
    <div className="min-w-0 rounded-xl border border-sky-100 bg-white p-2.5">
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{heading}</p>
      <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">{field.value}</p>
      <p className="mt-1 break-words text-xs leading-5 text-slate-600">
        <span className="block font-semibold text-slate-500">{field.source.documentId}</span>
        {field.source.sentence}
      </p>
    </div>
  )
}

interface ChangeReviewProps {
  change: ReviewableChange
  onUseNew: () => void
  onKeepOld: () => void
}

/**
 * Shows a change from a newer document next to the old value and both sources.
 * Nothing changes until the traveler taps one of the two buttons; tapping elsewhere does nothing.
 */
export function ChangeReview({ change, onUseNew, onKeepOld }: ChangeReviewProps) {
  const noun = /time|check-in|check-out|departure|arrival|pick-up|return|boarding/i.test(change.detail)
    ? 'time'
    : 'value'

  return (
    <section
      aria-label={`${change.detail} changed`}
      className="rounded-2xl border border-sky-300 bg-sky-50 p-3"
    >
      <p className="text-sm font-bold text-sky-950">{change.detail} changed in a newer document</p>
      <p className="mt-0.5 text-xs text-sky-900/80">Nothing changes on your booking until you choose.</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <ChangeSide heading="Old" field={change.current} />
        <ChangeSide heading="New" field={change.proposed} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onUseNew}
          className="min-h-11 rounded-xl bg-sky-600 px-3 py-2 text-sm font-bold text-white hover:bg-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          Use the new {noun}
        </button>
        <button
          type="button"
          onClick={onKeepOld}
          className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          Keep the old {noun}
        </button>
      </div>
    </section>
  )
}

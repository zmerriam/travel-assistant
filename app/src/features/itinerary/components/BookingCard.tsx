import { BedDouble, Car, ChevronDown, Plane } from 'lucide-react'
import { useState } from 'react'
import { CopyButton } from '../../../components/CopyButton'
import type { Conflict } from '../../../domain/conflicts'
import type { Booking, BookingDetail, BookingType } from '../../../types/trip'
import { ChangeReview } from './ChangeReview'
import { ConflictBlock } from './ConflictBlock'

function detailValue(detail: BookingDetail): string {
  if (detail.status === 'not_found') return 'Not found'
  if (detail.status === 'unsure') return 'Unsure'
  return detail.value ?? ''
}

function DetailSource({ detail }: { detail: BookingDetail }) {
  const [open, setOpen] = useState(false)
  const sentence = detail.source?.sentence ?? ''
  const showControl =
    sentence !== '' &&
    detail.status !== 'not_found' &&
    detail.status !== 'unsure' &&
    detail.author !== 'traveler'
  if (!showControl || !detail.source) return null

  return (
    <div className="mt-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="text-xs font-bold text-sky-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        View source
      </button>
      {open && (
        <p className="mt-1 max-w-full break-words text-xs leading-5 text-slate-600">
          <span className="block font-semibold text-slate-500">{detail.source.documentId}</span>
          {detail.source.sentence}
        </p>
      )}
    </div>
  )
}

function DetailEditor({
  detail,
  onSave,
  onCancel,
}: {
  detail: BookingDetail
  onSave: (value: string) => void
  onCancel: () => void
}) {
  const [value, setValue] = useState(detail.status === 'found' || !detail.status ? detail.value ?? '' : '')
  const canSave = value.trim() !== ''

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2">
      <input
        type="text"
        aria-label={detail.label}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="w-32 rounded-lg border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      />
      <button
        type="button"
        aria-label={`Save ${detail.label}`}
        disabled={!canSave}
        onClick={() => onSave(value.trim())}
        className="rounded-lg bg-slate-950 px-2 py-1 text-xs font-bold text-white disabled:bg-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        Save
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        Cancel
      </button>
    </div>
  )
}

/** The conflict a free-text label mentions, so the card never shows one value for it. */
function conflictMentionedIn(text: string, conflicts: Conflict[]): Conflict | undefined {
  const lower = text.toLowerCase()
  return conflicts.find((conflict) => lower.includes(conflict.detail.toLowerCase()))
}

const bookingIcons: Record<BookingType, typeof Plane> = {
  flight: Plane,
  hotel: BedDouble,
  car: Car,
}

const iconColors: Record<BookingType, string> = {
  flight: 'bg-sky-100 text-sky-700',
  hotel: 'bg-orange-100 text-orange-700',
  car: 'bg-emerald-100 text-emerald-700',
}

interface BookingCardProps {
  booking: Booking
  /** Called with the updated booking after the traveler changes it. */
  onChange?: (booking: Booking) => void
  /** A number that goes up each time something (like a notification) asks for this card to open. */
  openRequest?: number
}

export function BookingCard({ booking: given, onChange, openRequest = 0 }: BookingCardProps) {
  // The card shows its own copy so it works on its own; a new booking from the screen replaces it.
  const [booking, setBooking] = useState(given)
  const [shown, setShown] = useState(given)
  if (given !== shown) {
    setShown(given)
    setBooking(given)
  }
  const [isOpen, setIsOpen] = useState(given.type === 'flight' || openRequest > 0)
  const [seenRequest, setSeenRequest] = useState(openRequest)
  if (openRequest !== seenRequest) {
    setSeenRequest(openRequest)
    if (openRequest > 0) setIsOpen(true)
  }
  const [editing, setEditing] = useState<string | null>(null)
  const Icon = bookingIcons[booking.type]
  const conflicts = booking.conflicts ?? []
  const conflictedDetails = new Set(conflicts.map((conflict) => conflict.detail))
  const conflictInTimeLabel = conflictMentionedIn(booking.timeLabel, conflicts)
  const visibleDetails = booking.details.filter((detail) => !conflictedDetails.has(detail.label))

  function update(next: Booking) {
    setBooking(next)
    onChange?.(next)
  }

  function acceptNewValue() {
    const change = booking.pendingChange
    if (!change) return
    update({
      ...booking,
      details: booking.details.map(
        (detail): BookingDetail =>
          detail.label === change.detail
            ? {
                label: detail.label,
                value: change.proposed.value,
                status: 'found',
                source: change.proposed.source,
                author: change.proposed.author,
              }
            : detail,
      ),
      timeLabel: booking.timeLabel.replace(change.current.value, change.proposed.value),
      pendingChange: undefined,
    })
  }

  function keepOldValue() {
    update({ ...booking, pendingChange: undefined })
  }

  function saveDetail(label: string, value: string) {
    update({
      ...booking,
      // Editing the detail under review settles it: the traveler's value wins.
      pendingChange: booking.pendingChange?.detail === label ? undefined : booking.pendingChange,
      details: booking.details.map(
        (detail): BookingDetail =>
          detail.label === label
            ? {
                label,
                value,
                status: 'found',
                source: { documentId: 'traveler', sentence: 'Entered by you.' },
                author: 'traveler',
              }
            : detail,
      ),
    })
    setEditing(null)
  }


  return (
    <article id={`${booking.id}-card`} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="flex w-full items-center gap-3 px-4 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-600"
        aria-expanded={isOpen}
        aria-controls={`${booking.id}-details`}
      >
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconColors[booking.type]}`}
        >
          <Icon size={20} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-bold text-slate-950">
              {booking.title}
            </span>
            {booking.pendingChange && (
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-800">
                Change to review
              </span>
            )}
            {conflicts.length > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                Sources disagree
              </span>
            )}
            {booking.status === 'checked-in' && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                Checked in
              </span>
            )}
          </span>
          <span className="mt-0.5 block truncate text-xs text-slate-500">
            {booking.dateLabel} · {booking.subtitle}
          </span>
        </span>
        <ChevronDown
          size={19}
          className={`shrink-0 text-slate-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={`${booking.id}-details`}
          className="border-t border-slate-100 px-4 pb-4 pt-3"
        >
          {conflictInTimeLabel ? (
            <p className="text-xs font-semibold text-amber-800">
              {conflictInTimeLabel.detail}: see the different answers below
            </p>
          ) : (
            <p className="text-xs font-medium text-slate-500">{booking.timeLabel}</p>
          )}
          {booking.pendingChange && (
            <div className="mt-3">
              <ChangeReview
                change={booking.pendingChange}
                onUseNew={acceptNewValue}
                onKeepOld={keepOldValue}
              />
            </div>
          )}
          {conflicts.length > 0 && (
            <div className="mt-3 space-y-3">
              {conflicts.map((conflict) => (
                <ConflictBlock key={conflict.detail} conflict={conflict} />
              ))}
            </div>
          )}
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
            {visibleDetails.map((detail) => (
              <div key={detail.label}>
                <dt className="text-[11px] text-slate-400">{detail.label}</dt>
                {editing === detail.label ? (
                  <DetailEditor
                    detail={detail}
                    onSave={(value) => saveDetail(detail.label, value)}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  <>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-800">
                      {detailValue(detail)}
                      {detail.author === 'traveler' && (
                        <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-700">
                          Entered by you
                        </span>
                      )}
                    </dd>
                    <DetailSource detail={detail} />
                    <button
                      type="button"
                      aria-label={`Edit ${detail.label}`}
                      onClick={() => setEditing(detail.label)}
                      className="mt-1 text-xs font-bold text-slate-500 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                    >
                      Edit
                    </button>
                  </>
                )}
              </div>
            ))}
          </dl>

          <div className="mt-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
              Reference numbers
            </p>
            {booking.references.map((reference) => (
              <CopyButton
                key={`${reference.label}-${reference.value}`}
                label={reference.label}
                value={reference.value}
              />
            ))}
          </div>
        </div>
      )}
    </article>
  )
}

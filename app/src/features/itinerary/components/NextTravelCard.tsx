import { ArrowRight, ExternalLink, Plane, QrCode } from 'lucide-react'
import { CopyButton } from '../../../components/CopyButton'
import type { TravelDayItem } from '../../../types/trip'

function httpsUrl(value: string): string | null {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

function BoardingPass({ url }: { url: string }) {
  const href = httpsUrl(url)
  if (!href) {
    return (
      <p className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-white/10 px-4 py-3 text-center text-sm font-bold text-slate-100">
        Boarding pass is not available yet.
      </p>
    )
  }

  return (
    <a
      href={href}
      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
    >
      <QrCode size={18} />
      Open boarding pass
      <ExternalLink size={15} className="ml-1 opacity-60" />
    </a>
  )
}

interface NextTravelCardProps {
  item: TravelDayItem
}

export function NextTravelCard({ item }: NextTravelCardProps) {
  return (
    <section aria-labelledby="next-item-heading" className="px-4 sm:px-6">
      <div className="overflow-hidden rounded-[1.75rem] bg-slate-950 text-white shadow-card">
        <div className="relative overflow-hidden px-5 pb-5 pt-6 sm:px-7">
          <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-16 h-40 w-40 rounded-full bg-orange-400/10 blur-3xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
                {item.eyebrow}
              </p>
              <h2
                id="next-item-heading"
                className="mt-2 text-xl font-bold tracking-tight"
              >
                {item.route}
              </h2>
              <p className="mt-1 text-sm text-slate-400">{item.dateLabel}</p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-sky-300 ring-1 ring-inset ring-white/10">
              <Plane size={21} />
            </div>
          </div>

          <div className="relative mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div>
              <p className="text-2xl font-bold tracking-tight">{item.departureTime}</p>
              <p className="mt-1 text-lg font-bold">{item.departureCode}</p>
              <p className="text-xs text-slate-400">{item.departureCity}</p>
            </div>

            <div className="flex w-20 items-center gap-1.5 text-slate-500">
              <span className="h-px flex-1 bg-slate-700" />
              <ArrowRight size={14} className="text-sky-400" />
              <span className="h-px flex-1 bg-slate-700" />
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold tracking-tight">{item.arrivalTime}</p>
              <p className="mt-1 text-lg font-bold">{item.arrivalCode}</p>
              <p className="text-xs text-slate-400">{item.arrivalCity}</p>
            </div>
          </div>

          <dl className="relative mt-7 grid grid-cols-3 divide-x divide-white/10 rounded-2xl bg-white/[0.07] py-3 ring-1 ring-inset ring-white/10">
            <div className="px-3 text-center">
              <dt className="text-[11px] font-medium text-slate-400">Terminal</dt>
              <dd className="mt-0.5 text-base font-bold">{item.terminal}</dd>
            </div>
            <div className="px-3 text-center">
              <dt className="text-[11px] font-medium text-slate-400">Gate</dt>
              <dd className="mt-0.5 text-base font-bold text-sky-300">{item.gate}</dd>
            </div>
            <div className="px-3 text-center">
              <dt className="text-[11px] font-medium text-slate-400">Boarding</dt>
              <dd className="mt-0.5 text-base font-bold">{item.boardingTime}</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-3 bg-slate-900/90 px-5 py-5 sm:px-7">
          <CopyButton label={item.reference.label} value={item.reference.value} />
          <BoardingPass url={item.boardingPassUrl} />
        </div>
      </div>
    </section>
  )
}

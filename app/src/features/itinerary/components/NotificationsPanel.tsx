import { ChevronRight } from 'lucide-react'
import type { AttentionItem } from '../attention'

interface NotificationsPanelProps {
  items: AttentionItem[]
  onSelect: (bookingId: string) => void
}

/** What needs the traveler's attention. Choosing an item opens that booking. */
export function NotificationsPanel({ items, onSelect }: NotificationsPanelProps) {
  return (
    <section
      aria-label="Notifications"
      className="mx-4 mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mx-6"
    >
      <h2 className="text-sm font-bold text-slate-950">Needs your attention</h2>
      {items.length === 0 ? (
        <p className="mt-1 text-sm text-slate-600">You're all caught up.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {items.map((item) => (
            <li key={`${item.bookingId}-${item.message}`}>
              <button
                type="button"
                onClick={() => onSelect(item.bookingId)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2 text-left hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-900">{item.title}</span>
                  <span className="block text-xs text-slate-600">{item.message}</span>
                </span>
                <ChevronRight size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

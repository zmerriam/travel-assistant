import { Bell, MapPin } from 'lucide-react'

interface TripHeaderProps {
  travelerName: string
  title: string
  destination: string
  dateRange: string
  notificationLabel?: string
  hasNotifications?: boolean
  notificationsOpen?: boolean
  onNotifications?: () => void
}

export function TripHeader({
  travelerName,
  title,
  destination,
  dateRange,
  notificationLabel = 'Notifications',
  hasNotifications = false,
  notificationsOpen = false,
  onNotifications,
}: TripHeaderProps) {
  return (
    <header className="px-5 pb-6 pt-5 sm:px-7 sm:pt-7">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Good morning,</p>
          <p className="text-lg font-bold text-slate-950">{travelerName}</p>
        </div>
        <button
          type="button"
          aria-label={notificationLabel}
          aria-expanded={notificationsOpen}
          onClick={onNotifications}
          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
        >
          <Bell size={19} />
          {hasNotifications && (
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border-2 border-white bg-orange-500" />
          )}
        </button>
      </div>

      <div className="mt-7">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-sky-700">
          <MapPin size={14} />
          Current trip
        </p>
        <h1 className="font-display text-[2rem] font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {destination} · {dateRange}
        </p>
      </div>
    </header>
  )
}

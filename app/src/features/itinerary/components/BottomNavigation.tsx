import { CalendarDays, MessageCircle, Plus, Route } from 'lucide-react'
import type { ScreenView } from '../views'

const tabBase =
  'flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600'
const tabActive = `${tabBase} text-sky-700`
const tabIdle = `${tabBase} text-slate-400 transition hover:text-slate-700`

interface BottomNavigationProps {
  current?: ScreenView
  onNavigate?: (view: ScreenView) => void
  onAdd?: () => void
}

export function BottomNavigation({ current = 'itinerary', onNavigate, onAdd }: BottomNavigationProps = {}) {
  function tab(view: ScreenView) {
    return {
      href: `#${view}`,
      'aria-current': current === view ? ('page' as const) : undefined,
      className: current === view ? tabActive : tabIdle,
      onClick: (event: { preventDefault: () => void }) => {
        event.preventDefault()
        onNavigate?.(view)
      },
    }
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky bottom-0 z-10 border-t border-slate-200/80 bg-white/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl"
    >
      <div className="mx-auto grid max-w-md grid-cols-[1fr_1fr_auto_1fr] items-end">
        <a {...tab('itinerary')}>
          <Route size={20} strokeWidth={2.4} />
          <span className="text-[10px] font-bold">Itinerary</span>
        </a>
        <a {...tab('calendar')}>
          <CalendarDays size={20} />
          <span className="text-[10px] font-semibold">Calendar</span>
        </a>
        <button
          type="button"
          aria-label="Add a booking"
          onClick={onAdd}
          className="-mt-5 mx-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-950 text-white shadow-lg shadow-slate-950/20 transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          <Plus size={24} />
        </button>
        <a {...tab('assistant')}>
          <MessageCircle size={20} />
          <span className="text-[10px] font-semibold">Assistant</span>
        </a>
      </div>
    </nav>
  )
}

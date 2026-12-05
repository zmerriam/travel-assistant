import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

interface CopyButtonProps {
  label: string
  value: string
}

export function CopyButton({ label, value }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return

    const timeout = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timeout)
  }, [copied])

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      return
    } catch {
      const input = document.createElement('textarea')
      input.value = value
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.appendChild(input)
      input.select()
      const copiedByCommand = document.execCommand('copy')
      input.remove()
      if (copiedByCommand) setCopied(true)
    }
  }

  return (
    <button
      type="button"
      onClick={copyValue}
      className="group flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-sky-300 hover:bg-sky-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
      aria-label={copied ? `${label} copied` : `Copy ${label}: ${value}`}
    >
      <span>
        <span className="block text-xs font-medium text-slate-500">{label}</span>
        <span className="mt-0.5 block font-mono text-[15px] font-bold tracking-[0.12em] text-slate-900">
          {value}
        </span>
      </span>
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
          copied
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-slate-100 text-slate-500 group-hover:bg-sky-100 group-hover:text-sky-700'
        }`}
        aria-hidden="true"
      >
        {copied ? <Check size={17} strokeWidth={2.5} /> : <Copy size={16} />}
      </span>
    </button>
  )
}

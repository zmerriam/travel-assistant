import { useState } from 'react'
import type { Booking } from '../../../types/trip'
import { answerQuestion, type Answer, type AnswerItem } from '../answerQuestion'

const suggestions = [
  'What time is check-in?',
  'What gate is my flight?',
  'When do I pick up the car?',
  "What's my hotel confirmation number?",
]

function Source({ item }: { item: AnswerItem }) {
  if (item.enteredByYou) return <p className="text-xs font-semibold text-sky-700">Entered by you</p>
  if (!item.source) return <p className="text-xs text-slate-500">From your booking</p>
  return (
    <p className="break-words text-xs leading-5 text-slate-600">
      <span className="block font-semibold text-slate-500">{item.source.documentId}</span>
      <span>{item.source.sentence}</span>
    </p>
  )
}

function AnswerCard({ answer }: { answer: Answer }) {
  if (answer.kind === 'missing') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-3">
        <p className="text-sm font-semibold text-slate-900">{answer.heading}</p>
        <p className="mt-0.5 text-xs text-slate-500">I only answer from the documents and details you've added.</p>
      </div>
    )
  }

  const conflict = answer.kind === 'conflict'
  return (
    <div className={`rounded-2xl border p-3 ${conflict ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-white'}`}>
      <p className={`text-sm font-bold ${conflict ? 'text-amber-900' : 'text-slate-900'}`}>{answer.heading}</p>
      {conflict && (
        <p className="mt-0.5 text-xs text-amber-900/80">Check with the provider before you rely on any one of them.</p>
      )}
      <ul className="mt-2 space-y-2">
        {answer.items.map((item, index) => (
          <li key={`${item.booking}-${index}`} className="rounded-xl bg-white/70 px-3 py-2">
            <p className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-sm font-bold text-slate-900">{item.value}</span>
              <span className="truncate text-xs text-slate-500">{item.booking}</span>
            </p>
            <Source item={item} />
          </li>
        ))}
      </ul>
      {answer.kind === 'found' && answer.note && (
        <p className="mt-2 text-xs font-semibold text-sky-800">{answer.note}</p>
      )}
    </div>
  )
}

/** Questions answered only from the traveler's bookings, each answer with its source. */
export function AssistantView({ bookings }: { bookings: readonly Booking[] }) {
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<{ question: string; answer: Answer }[]>([])

  function ask(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    setTurns((current) => [...current, { question: trimmed, answer: answerQuestion(trimmed, bookings) }])
    setQuestion('')
  }

  return (
    <section aria-label="Assistant" className="px-4 pb-28 pt-2 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-sky-700">Assistant</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">Questions about your trip</h2>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        Answers come only from your bookings, with the source for each.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => ask(suggestion)}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <label htmlFor="assistant-question" className="sr-only">Ask about your trip</label>
        <input
          id="assistant-question"
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event: { key: string }) => {
            if (event.key === 'Enter') ask(question)
          }}
          placeholder="What time is check-in?"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
        />
        <button
          type="button"
          onClick={() => ask(question)}
          disabled={question.trim() === ''}
          className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-bold text-white disabled:bg-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          Ask
        </button>
      </div>

      <ol aria-label="Conversation" className="mt-4 space-y-4">
        {turns.map((turn, index) => (
          <li key={index} className="space-y-2">
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-slate-950 px-3 py-2 text-sm text-white">
              {turn.question}
            </p>
            <AnswerCard answer={turn.answer} />
          </li>
        ))}
      </ol>
    </section>
  )
}

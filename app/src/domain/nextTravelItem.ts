import type { FoundField } from './field'

export interface LabeledConfirmation {
  label: string
  field: FoundField
}

export interface ScheduledItem {
  id: string
  startsAt: string
  terminal: FoundField | null
  gate: FoundField | null
  time: FoundField
  confirmation: LabeledConfirmation
  boardingPassUrl?: string
}

export function nextTravelItem<T extends ScheduledItem>(
  items: readonly T[],
  now: Date,
): T | null {
  const nowMs = now.getTime()

  return (
    items
      .filter((item) => Date.parse(item.startsAt) >= nowMs)
      .sort((left, right) => Date.parse(left.startsAt) - Date.parse(right.startsAt))[0] ?? null
  )
}

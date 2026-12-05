import type { Field, FoundField } from './field'

export interface Conflict {
  detail: string
  values: FoundField[]
}

function sameValue(value: string): string {
  return value.trim().toLowerCase()
}

/**
 * A detail is in conflict when its documents give two or more different values.
 * Every found value stays, with its own source. Nothing here picks a winner.
 */
export function findConflicts(details: Record<string, readonly Field[]>): Conflict[] {
  return Object.entries(details).flatMap(([detail, fields]) => {
    const values = fields.filter((field): field is FoundField => field.status === 'found')
    const different = new Set(values.map((field) => sameValue(field.value)))
    return different.size > 1 ? [{ detail, values }] : []
  })
}

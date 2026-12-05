import { describe, expect, it } from 'vitest'
import { findConflicts } from './conflicts'
import { foundField, notFoundField } from './field'
import { octoberHotel } from './fixtures'

const gateSource = { documentId: 'flight-email', sentence: 'Gate C71.' }

describe('findConflicts', () => {
  it('turns the October hotel into one conflict with all four check-in values', () => {
    const conflicts = findConflicts({ 'Check-in': octoberHotel.checkIn })

    expect(conflicts).toHaveLength(1)
    expect(conflicts[0].detail).toBe('Check-in')
    expect(conflicts[0].values.map((field) => field.value)).toEqual(
      octoberHotel.checkIn.map((field) => field.value),
    )
  })

  it('keeps each value with its own source sentence', () => {
    const [conflict] = findConflicts({ 'Check-in': octoberHotel.checkIn })

    expect(conflict.values.map((field) => field.source)).toEqual(
      octoberHotel.checkIn.map((field) => field.source),
    )
  })

  it('does not pick a winner', () => {
    const [conflict] = findConflicts({ 'Check-in': octoberHotel.checkIn })

    expect(Object.keys(conflict).sort()).toEqual(['detail', 'values'])
  })

  it('does not flag a detail with one found value', () => {
    const gate = foundField({ value: 'C71', source: gateSource, author: 'import' })
    const missing = notFoundField({ source: { documentId: 'hotel-email', sentence: '' }, author: 'import' })

    expect(findConflicts({ Gate: [gate] })).toEqual([])
    expect(findConflicts({ Gate: [gate, missing] })).toEqual([])
  })

  it('does not flag two documents that agree', () => {
    const first = foundField({ value: 'C71', source: gateSource, author: 'import' })
    const second = foundField({
      value: 'C71',
      source: { documentId: 'gate-alert', sentence: 'Your gate is C71.' },
      author: 'import',
    })

    expect(findConflicts({ Gate: [first, second] })).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'
import { foundField, notFoundField, unsureField } from './field'

const unitedSource = {
  documentId: 'doc-united',
  sentence: 'Your confirmation number is H7K2PL.',
}

describe('foundField', () => {
  it('requires a value and a source sentence and records who entered it', () => {
    expect(
      foundField({
        value: 'H7K2PL',
        source: unitedSource,
        author: 'import',
      }),
    ).toEqual({
      status: 'found',
      value: 'H7K2PL',
      source: unitedSource,
      author: 'import',
    })

    const typed = foundField({
      value: '412',
      source: {
        documentId: 'traveler',
        sentence: 'Room 412, entered by the traveler.',
      },
      author: 'traveler',
    })

    expect(typed.status).toBe('found')
    expect(typed.value).toBe('412')
    expect(typed.author).toBe('traveler')
  })

  it('rejects an empty value', () => {
    expect(() =>
      foundField({
        value: '',
        source: unitedSource,
        author: 'import',
      }),
    ).toThrow(/value/i)

    expect(() =>
      foundField({
        value: '   ',
        source: unitedSource,
        author: 'import',
      }),
    ).toThrow(/value/i)
  })

  it('rejects a missing source sentence', () => {
    expect(() =>
      foundField({
        value: 'H7K2PL',
        source: { documentId: 'doc-united', sentence: '' },
        author: 'import',
      }),
    ).toThrow(/sentence/i)
  })
})

describe('unset fields', () => {
  it('stores null when the assistant is unsure or the detail was not found', () => {
    const unsure = unsureField({ author: 'import', source: unitedSource })
    const notFound = notFoundField({ author: 'import', source: unitedSource })

    expect(unsure.status).toBe('unsure')
    expect(unsure.value).toBeNull()
    expect(notFound.status).toBe('not_found')
    expect(notFound.value).toBeNull()
  })
})

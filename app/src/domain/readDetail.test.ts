import { describe, expect, it } from 'vitest'
import { readDetail } from './readDetail'

const documentId = 'hotel-email'

describe('readDetail', () => {
  it('returns the explicit check-in time written in the text', () => {
    const text = 'Check-in from 3:00 PM'

    expect(readDetail({ kind: 'check_in', text, documentId })).toMatchObject({
      status: 'found',
      value: '3:00 PM',
      source: { documentId, sentence: text },
      author: 'import',
    })
  })

  it('returns not found when the text never mentions a check-in', () => {
    const result = readDetail({
      kind: 'check_in',
      text: 'Your room is on the fourth floor.',
      documentId,
    })

    expect(result.status).toBe('not_found')
    expect(result.value).toBeNull()
  })

  it('returns unsure when the check-in is mentioned without an explicit time', () => {
    const result = readDetail({
      kind: 'check_in',
      text: 'check in sometime in the afternoon',
      documentId,
    })

    expect(result.status).toBe('unsure')
    expect(result.value).toBeNull()
  })

  it('does not invent 3:00 PM or any other default', () => {
    const results = [
      readDetail({ kind: 'check_in', text: 'Check-in from 3:00 PM', documentId }),
      readDetail({ kind: 'check_in', text: 'Your room is on the fourth floor.', documentId }),
      readDetail({ kind: 'check_in', text: 'check in sometime in the afternoon', documentId }),
    ]

    expect(results.map((result) => result.value)).toEqual(['3:00 PM', null, null])
  })

  it('returns an explicit confirmation number and leaves a vague or missing one unset', () => {
    expect(
      readDetail({
        kind: 'confirmation',
        text: 'Confirmation number H7K2PL',
        documentId: 'flight-email',
      }),
    ).toMatchObject({ status: 'found', value: 'H7K2PL' })

    const missing = readDetail({
      kind: 'confirmation',
      text: 'See you at the airport.',
      documentId: 'flight-email',
    })
    expect(missing.status).toBe('not_found')
    expect(missing.value).toBeNull()

    const vague = readDetail({
      kind: 'confirmation',
      text: 'Your confirmation will be sent later.',
      documentId: 'flight-email',
    })
    expect(vague.status).toBe('unsure')
    expect(vague.value).toBeNull()
  })

  it('stores the document sentence that contains a found confirmation', () => {
    const text =
      'Your flight departs at 2:35 PM. Confirmation number H7K2PL. Have a good trip.'
    const documentId = 'flight-email'
    const found = readDetail({ kind: 'confirmation', text, documentId })

    expect(found).toMatchObject({
      status: 'found',
      value: 'H7K2PL',
      source: { documentId, sentence: 'Confirmation number H7K2PL.' },
    })
    expect(text.includes(found.source.sentence)).toBe(true)
    expect(found.source.sentence).not.toBe('Confirmation H7K2PL.')
  })

  it('does not invent a source sentence when the detail is unsure or not found', () => {
    const unsure = readDetail({
      kind: 'confirmation',
      text: 'Your confirmation will be sent later.',
      documentId: 'flight-email',
    })
    const missing = readDetail({
      kind: 'check_in',
      text: 'Your room is on the fourth floor.',
      documentId,
    })

    expect(unsure.source.sentence).toBe('')
    expect(missing.source.sentence).toBe('')
  })
})

import { foundField, notFoundField, unsureField, type Field, type FieldSource } from './field'

export type DetailKind = 'check_in' | 'confirmation' | 'date' | 'time'

const months =
  'January|February|March|April|May|June|July|August|September|October|November|December'

function sentencesOf(text: string): string[] {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence !== '')
}

function sourceFor(documentId: string, sentence: string): FieldSource {
  return { documentId, sentence }
}

function explicitTimes(sentence: string): string[] {
  return [...sentence.matchAll(/\b(\d{1,2}:\d{2})\s*([AP]M)\b/gi)].map(
    (match) => `${match[1]} ${match[2].toUpperCase()}`,
  )
}

function explicitDates(sentence: string): string[] {
  return [
    ...sentence.matchAll(new RegExp(`\\b(${months})\\s+(\\d{1,2})(?:,\\s*(\\d{4}))?\\b`, 'gi')),
  ].map((match) => {
    const month = `${match[1][0].toUpperCase()}${match[1].slice(1).toLowerCase()}`
    const year = match[3] ? `, ${match[3]}` : ''
    return `${month} ${match[2]}${year}`
  })
}

function confirmationCodes(sentence: string): string[] {
  return [
    ...sentence.matchAll(/\bconfirmation(?:\s+number)?\b[^A-Za-z0-9]{0,16}([A-Za-z0-9]{5,8})\b/gi),
  ].map((match) => match[1].toUpperCase())
}

function fromMatches(
  matches: Array<{ value: string; sentence: string }>,
  mentioned: boolean,
  documentId: string,
): Field {
  const empty = sourceFor(documentId, '')
  if (!mentioned) return notFoundField({ source: empty, author: 'import' })
  if (matches.length === 1) {
    return foundField({
      value: matches[0].value,
      source: sourceFor(documentId, matches[0].sentence),
      author: 'import',
    })
  }
  return unsureField({ source: empty, author: 'import' })
}

export function readDetail(input: { kind: DetailKind; text: string; documentId: string }): Field {
  const sentences = sentencesOf(input.text)

  if (input.kind === 'check_in') {
    const mentioned = sentences.filter((sentence) => /check[\s-]*in/i.test(sentence))
    const matches = mentioned.flatMap((sentence) =>
      explicitTimes(sentence).map((value) => ({ value, sentence })),
    )
    return fromMatches(matches, mentioned.length > 0, input.documentId)
  }

  if (input.kind === 'date') {
    const matches = sentences.flatMap((sentence) =>
      explicitDates(sentence).map((value) => ({ value, sentence })),
    )
    return fromMatches(matches, matches.length > 0 || /\bdate\b/i.test(input.text), input.documentId)
  }

  if (input.kind === 'time') {
    const matches = sentences.flatMap((sentence) =>
      explicitTimes(sentence).map((value) => ({ value, sentence })),
    )
    const mentioned =
      matches.length > 0 || /\btime\b/i.test(input.text) || /check[\s-]*in/i.test(input.text)
    return fromMatches(matches, mentioned, input.documentId)
  }

  const mentioned = sentences.filter((sentence) => /\bconfirmation\b/i.test(sentence))
  const matches = mentioned.flatMap((sentence) =>
    confirmationCodes(sentence).map((value) => ({ value, sentence })),
  )
  return fromMatches(matches, mentioned.length > 0, input.documentId)
}

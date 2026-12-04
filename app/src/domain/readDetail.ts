import { foundField, notFoundField, unsureField, type Field, type FieldSource } from './field'

export type DetailKind = 'check_in' | 'confirmation'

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

  const mentioned = sentences.filter((sentence) => /\bconfirmation\b/i.test(sentence))
  const matches = mentioned.flatMap((sentence) =>
    confirmationCodes(sentence).map((value) => ({ value, sentence })),
  )
  return fromMatches(matches, mentioned.length > 0, input.documentId)
}

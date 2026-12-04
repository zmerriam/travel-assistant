import { foundField, notFoundField, unsureField, type Field, type FieldAuthor, type FieldSource } from './field'

export type DetailKind = 'check_in' | 'confirmation'

function fromText(
  text: string,
  documentId: string,
): { source: FieldSource; author: FieldAuthor } {
  return {
    source: { documentId, sentence: text },
    author: 'import',
  }
}

function oneExplicitValue(values: string[], mentioned: boolean, text: string, documentId: string): Field {
  const base = fromText(text, documentId)
  if (!mentioned) return notFoundField(base)
  if (values.length === 1) return foundField({ value: values[0], ...base })
  return unsureField(base)
}

export function readDetail(input: { kind: DetailKind; text: string; documentId: string }): Field {
  if (input.kind === 'check_in') {
    const times = [...input.text.matchAll(/\b(\d{1,2}:\d{2})\s*([AP]M)\b/gi)].map(
      (match) => `${match[1]} ${match[2].toUpperCase()}`,
    )
    return oneExplicitValue(times, /check[\s-]*in/i.test(input.text), input.text, input.documentId)
  }

  const codes = [
    ...input.text.matchAll(/\bconfirmation(?:\s+number)?\b[^A-Za-z0-9]{0,16}([A-Za-z0-9]{5,8})\b/gi),
  ].map((match) => match[1].toUpperCase())
  return oneExplicitValue(codes, /\bconfirmation\b/i.test(input.text), input.text, input.documentId)
}

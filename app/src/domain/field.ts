export type FieldAuthor = 'import' | 'traveler'

export interface FieldSource {
  documentId: string
  sentence: string
}

interface FieldBase {
  source: FieldSource
  author: FieldAuthor
}

export interface FoundField extends FieldBase {
  status: 'found'
  value: string
}

export interface UnsureField extends FieldBase {
  status: 'unsure'
  value: null
}

export interface NotFoundField extends FieldBase {
  status: 'not_found'
  value: null
}

export type Field = FoundField | UnsureField | NotFoundField

export function foundField(input: {
  value: string
  source: FieldSource
  author: FieldAuthor
}): FoundField {
  if (input.value.trim() === '') {
    throw new Error('A found field requires a value.')
  }
  if (input.source.sentence.trim() === '') {
    throw new Error('A found field requires a source sentence.')
  }

  return {
    status: 'found',
    value: input.value,
    source: input.source,
    author: input.author,
  }
}

export function unsureField(input: FieldBase): UnsureField {
  return {
    status: 'unsure',
    value: null,
    source: input.source,
    author: input.author,
  }
}

export function notFoundField(input: FieldBase): NotFoundField {
  return {
    status: 'not_found',
    value: null,
    source: input.source,
    author: input.author,
  }
}

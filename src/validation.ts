import type { LexidValidateOptions, Segments } from './types.js'

const separators = ['-', '_', '.', '~']
const invalidWordCharacter = /[^a-z]/
const invalidSuffixCharacter = /[^a-z0-9]/

function isWord(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && !invalidWordCharacter.test(value)
}

export function isSuffix(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && !invalidSuffixCharacter.test(value)
}

export function formatOptions(
  options: LexidValidateOptions,
): Required<Pick<LexidValidateOptions, 'separator' | 'maxLength'>> {
  if (options === null || typeof options !== 'object' || Array.isArray(options))
    throw new TypeError('options must be an object')

  const { separator = '-', maxLength = 63 } = options
  if (!separators.includes(separator))
    throw new TypeError('separator must be one of "-", "_", ".", or "~"')
  if (!Number.isSafeInteger(maxLength) || maxLength <= 0)
    throw new RangeError('maxLength must be a positive safe integer')
  return { separator, maxLength }
}

export function validateSegments(segments: Segments): void {
  if (!Array.isArray(segments) || segments.length === 0)
    throw new TypeError('segments must be a nonempty array of dictionaries')

  for (let index = 0; index < segments.length; index++) {
    const dictionary = segments[index]
    if (!Object.hasOwn(segments, index) || !Array.isArray(dictionary) || dictionary.length === 0)
      throw new TypeError(`segments[${index}] must be a nonempty dictionary array`)
    for (let wordIndex = 0; wordIndex < dictionary.length; wordIndex++) {
      if (!Object.hasOwn(dictionary, wordIndex) || !isWord(dictionary[wordIndex]))
        throw new TypeError(
          `segments[${index}][${wordIndex}] must contain lowercase ASCII letters only`,
        )
    }
  }
}

export function isLexid(value: string, options: LexidValidateOptions = {}): boolean {
  const { separator, maxLength } = formatOptions(options)
  const { hasSuffix = true } = options
  if (typeof hasSuffix !== 'boolean') throw new TypeError('hasSuffix must be a boolean')
  if (typeof value !== 'string' || value.length > maxLength) return false

  const parts = value.split(separator)
  if (!hasSuffix) return parts.every(isWord)

  const suffix = parts.pop()
  return parts.length > 0 && isSuffix(suffix) && parts.every(isWord)
}

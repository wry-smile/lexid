import { defaultPatterns, pickPattern } from './patterns/index.js'
import { random } from './random.js'
import { defaultSuffix } from './suffix.js'
import type { LexidOptions } from './types.js'
import { formatOptions, isLexid, isSuffix, validateSegments } from './validation.js'

export function lexid(options: LexidOptions = {}): string {
  const { separator, maxLength } = formatOptions(options)
  const { suffix = defaultSuffix } = options
  if (suffix !== false && typeof suffix !== 'function')
    throw new TypeError('suffix must be false or a function')
  const { segments = pickPattern(defaultPatterns) } = options
  validateSegments(segments)

  const words: string[] = []
  for (let index = 0; index < segments.length; index++) {
    const dictionary = segments[index]
    words.push(dictionary[random.int(dictionary.length)])
  }
  let parts = words
  if (suffix !== false) {
    const tail = suffix(Object.freeze({ words: Object.freeze(words), random }))
    if (!isSuffix(tail))
      throw new TypeError(
        'suffix must return a nonempty string containing lowercase ASCII letters and digits only',
      )
    parts = [...words, tail]
  }

  const value = parts.join(separator)
  if (value.length > maxLength)
    throw new RangeError(
      `Generated identifier length ${value.length} exceeds maxLength ${maxLength}`,
    )
  if (!isLexid(value, { separator, maxLength, hasSuffix: suffix !== false }))
    throw new TypeError('Generated identifier contains an invalid segment')
  return value
}

export function lexids(count: number, options?: LexidOptions): string[] {
  if (!Number.isSafeInteger(count) || count < 0)
    throw new RangeError('count must be a nonnegative safe integer')
  if (count > 0xffffffff) throw new RangeError('count exceeds the maximum JavaScript array length')
  return Array.from({ length: count }, () => lexid(options))
}

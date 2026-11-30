import { expect, it } from 'vitest'
import { isLexid } from '../src/index.js'

it.each(['word-z', 'silent-cloud-engine-a7k2m9', 'anything-a000'])('accepts %s', (value) => {
  expect(isLexid(value)).toBe(true)
})

it.each([
  'word',
  'word--x',
  '-word-x',
  'word-x-',
  'word123-x',
  'Word-x',
  'word-x\n',
  'word\n-x',
  'word_x-y',
  null,
])('rejects %s', (value) => expect(isLexid(value as string)).toBe(false))

it.each(['-', '_', '.', '~'])('supports %s and respects the length limit', (separator) => {
  const value = ['word', 'x'].join(separator)
  expect(isLexid(value, { separator, maxLength: 6 })).toBe(true)
  expect(isLexid(value, { separator, maxLength: 5 })).toBe(false)
})

it('throws for invalid configuration', () => {
  for (const separator of ['', ' ', '/', '\\', '--', 'a'])
    expect(() => isLexid('word-x', { separator })).toThrow(/separator/)
  for (const maxLength of [0, -1, NaN, Infinity, 2 ** 53])
    expect(() => isLexid('word-x', { maxLength })).toThrow(/maxLength/)
})

it('validates identifiers consisting solely of word segments', () => {
  const options = { hasSuffix: false, separator: '_' }
  expect(isLexid('cloud', options)).toBe(true)
  expect(isLexid('cloud_engine', { ...options, maxLength: 12 })).toBe(true)
  expect(isLexid('cloud_engine', { ...options, maxLength: 11 })).toBe(false)
  for (const value of ['', 'cloud_', '_cloud', 'cloud__engine', 'cloud_a1', 'cloud\n'])
    expect(isLexid(value, options)).toBe(false)
  expect(() => isLexid('cloud', { hasSuffix: null as never })).toThrow(/hasSuffix/)
})

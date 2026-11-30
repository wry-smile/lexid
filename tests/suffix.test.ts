import { expect, it, vi } from 'vitest'
import { defaultSuffix, lexid, random } from '../src/index.js'

it('exports the default suffix callback', () => {
  expect(defaultSuffix({ words: [], random })).toMatch(/^[a-z0-9]{6}$/)
})

it('passes an immutable word snapshot and shared random tools once', () => {
  const segments = [['cloud'], ['engine']]
  const suffix = vi.fn<typeof defaultSuffix>((context) => {
    expect(Object.isFrozen(context)).toBe(true)
    expect(Object.isFrozen(context.words)).toBe(true)
    expect(context.words).toEqual(['cloud', 'engine'])
    expect(context.random).toBe(random)
    segments[0][0] = 'mesh'
    return context.words.map((word) => word[0]).join('') + context.random.numeric(2)
  })
  expect(lexid({ segments, suffix })).toMatch(/^cloud-engine-ce\d{2}$/)
  expect(suffix).toHaveBeenCalledTimes(1)
})

it.each(['', 'A7', 'a-b', 'a\n', 1, null, Promise.resolve('a')])(
  'rejects invalid suffix %s',
  (value) => {
    expect(() => lexid({ suffix: () => value as string })).toThrow(/suffix must return/)
  },
)

it('omits the suffix and its separator when disabled', () => {
  expect(lexid({ segments: [['cloud']], suffix: false, maxLength: 5 })).toBe('cloud')
  expect(lexid({ segments: [['cloud'], ['engine']], separator: '_', suffix: false })).toBe(
    'cloud_engine',
  )
  expect(() => lexid({ segments: [['cloud'], ['engine']], suffix: false, maxLength: 11 })).toThrow(
    /maxLength/,
  )
})

it('keeps only the word segments when using a default pattern without a suffix', () => {
  const words = lexid({ suffix: false }).split('-')
  expect([3, 4]).toContain(words.length)
  expect(words.every((word) => /^[a-z]+$/.test(word))).toBe(true)
})

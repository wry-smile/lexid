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

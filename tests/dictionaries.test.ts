import { expect, it } from 'vitest'
import * as dictionaries from '../src/dictionaries/index.js'

it.each(Object.entries(dictionaries))(
  '%s contains immutable, sorted, unique ASCII words',
  (_, dictionary) => {
    expect(dictionary.length).toBeGreaterThan(0)
    expect(Object.isFrozen(dictionary)).toBe(true)
    expect(new Set(dictionary).size).toBe(dictionary.length)
    expect([...dictionary].sort()).toEqual(dictionary)
    for (const word of dictionary) expect(word).toMatch(/^[a-z]{2,12}$/)
  },
)

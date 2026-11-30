import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { random } from '../src/random.js'

const getRandomValues = vi.fn<(words: Uint32Array) => Uint32Array>()

function fillSample(words: Uint32Array, sample: number): Uint32Array {
  words[0] = Math.floor(sample / 2 ** 32)
  words[1] = sample % 2 ** 32
  return words
}

describe('random', () => {
  beforeEach(() => {
    getRandomValues.mockReset().mockImplementation((words) => fillSample(words, 11))
    vi.stubGlobal('crypto', { getRandomValues })
  })

  afterEach(() => vi.unstubAllGlobals())

  it('rejects samples in the incomplete interval', () => {
    getRandomValues.mockImplementationOnce((words) => fillSample(words, 2 ** 48 - 1))
    expect(random.int(12)).toBe(11)
    expect(getRandomValues).toHaveBeenCalledTimes(2)
  })

  it('supports the full public integer range and masks unused high bits', () => {
    getRandomValues.mockImplementationOnce((words) => {
      words[0] = 0xffffffff
      words[1] = 0xfffffffe
      return words
    })
    expect(random.int(2 ** 48 - 1)).toBe(2 ** 48 - 2)
  })

  it('samples by index and preserves repeated candidates', () => {
    expect(random.pick(['a', 'a', 'b'])).toBe('b')
    expect(random.pick([undefined])).toBeUndefined()
  })

  it('samples unique Unicode code points and supports empty output', () => {
    expect(random.string('🦊a🦊', 3)).toBe('aaa')
    expect(random.string('🦊', 2)).toBe('🦊🦊')
    expect(random.string('a', 0)).toBe('')
  })

  it('uses the documented alphabets', () => {
    getRandomValues.mockImplementation((words) => fillSample(words, 9359))
    expect(random.numeric(3)).toBe('999')
    expect(random.alphabetic(3)).toBe('zzz')
    expect(random.alphanumeric(3)).toBe('999')
    expect(random.hexadecimal(3)).toBe('fff')
  })

  it('reports when secure randomness is unavailable', () => {
    vi.stubGlobal('crypto', undefined)
    expect(() => random.int(2)).toThrow(/crypto\.getRandomValues/)
    expect(random.numeric(0)).toBe('')
  })

  it('rejects malformed arguments', () => {
    for (const max of [0, -1, 1.5, Infinity, 2 ** 48]) expect(() => random.int(max)).toThrow(/max/)
    for (const length of [-1, 1.5, Infinity, 2 ** 53])
      expect(() => random.numeric(length)).toThrow(/length/)
    expect(() => random.string('', 0)).toThrow(/alphabet/)
    expect(() => random.string(null as never, 2)).toThrow(/alphabet/)
    expect(() => random.pick([])).toThrow(/items/)
    expect(() => random.pick(Array(1))).toThrow(/hole/)
  })
})

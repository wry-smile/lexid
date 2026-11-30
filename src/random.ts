import type { RandomUtils } from './types.js'

const letters = 'abcdefghijklmnopqrstuvwxyz'
const digits = '0123456789'
const wordRange = 2 ** 32
const sampleRange = 2 ** 48

function int(max: number): number {
  if (!Number.isSafeInteger(max) || max <= 0 || max >= sampleRange)
    throw new RangeError('max must be a positive integer less than 2^48')
  const crypto = globalThis.crypto
  if (typeof crypto?.getRandomValues !== 'function')
    throw new Error('LexID requires crypto.getRandomValues for secure randomness')

  const words = new Uint32Array(2)
  // Discard the incomplete interval so taking the remainder stays unbiased.
  const limit = sampleRange - (sampleRange % max)
  let sample: number
  do {
    crypto.getRandomValues(words)
    sample = (words[0] & 0xffff) * wordRange + words[1]
  } while (sample >= limit)
  return sample % max
}

function pick<T>(items: readonly T[]): T {
  if (!Array.isArray(items) || items.length === 0)
    throw new TypeError('items must be a nonempty array')
  for (let index = 0; index < items.length; index++) {
    if (!Object.hasOwn(items, index)) throw new TypeError(`items[${index}] must not be a hole`)
  }
  return items[int(items.length)]
}

function string(alphabet: string, length: number): string {
  if (typeof alphabet !== 'string' || alphabet.length === 0)
    throw new TypeError('alphabet must be a nonempty string')
  if (!Number.isSafeInteger(length) || length < 0)
    throw new RangeError('length must be a nonnegative safe integer')

  const characters = [...new Set(alphabet)]
  let result = ''
  for (let index = 0; index < length; index++) result += characters[int(characters.length)]
  return result
}

export const random: RandomUtils = /* @__PURE__ */ Object.freeze({
  int,
  pick,
  string,
  numeric: (length: number) => string(digits, length),
  alphabetic: (length: number) => string(letters, length),
  alphanumeric: (length: number) => string(letters + digits, length),
  hexadecimal: (length: number) => string(digits + 'abcdef', length),
})

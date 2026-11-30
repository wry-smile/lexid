import { random } from '../random.js'
import type { Pattern, Patterns } from '../types.js'

export function pickPattern(patterns: Patterns): Pattern {
  if (!Array.isArray(patterns)) throw new TypeError('patterns must be an array')

  const valid: Pattern[] = []
  for (let index = 0; index < patterns.length; index++) {
    if (!Object.hasOwn(patterns, index)) continue
    const pattern = patterns[index]
    if (!Array.isArray(pattern) || pattern.length === 0) continue
    let usable = true
    for (let i = 0; i < pattern.length; i++) {
      const dictionary = pattern[i]
      if (!Object.hasOwn(pattern, i) || !Array.isArray(dictionary) || dictionary.length === 0) {
        usable = false
        break
      }
    }
    if (usable) valid.push(pattern)
  }

  if (valid.length === 0)
    throw new RangeError('patterns contains no nonempty template with nonempty dictionaries')
  return random.pick(valid)
}

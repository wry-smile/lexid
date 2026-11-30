import { describe, expect, it } from 'vitest'
import {
  defaultPatterns,
  fiveSegmentPatterns,
  fourSegmentPatterns,
  lexid,
  pickPattern,
} from '../src/index.js'

describe('patterns', () => {
  it('contains deeply frozen three- and four-dictionary templates', () => {
    expect(defaultPatterns).toEqual([...fourSegmentPatterns, ...fiveSegmentPatterns])
    expect(Object.isFrozen(defaultPatterns)).toBe(true)
    for (const [patterns, size] of [
      [fourSegmentPatterns, 3],
      [fiveSegmentPatterns, 4],
    ] as const) {
      expect(patterns.length).toBeGreaterThan(0)
      expect(Object.isFrozen(patterns)).toBe(true)
      for (const pattern of patterns) {
        expect(pattern).toHaveLength(size)
        expect(Object.isFrozen(pattern)).toBe(true)
        expect(
          pattern.every((dictionary) => dictionary.length > 0 && Object.isFrozen(dictionary)),
        ).toBe(true)
        expect(lexid({ segments: pattern }).split('-')).toHaveLength(size + 1)
      }
    }
  })

  it('skips unusable patterns and preserves the selected array', () => {
    const custom = Object.freeze([['local'], ['worker']])
    const candidates = Object.freeze([[], [[]], Array(1), custom])
    expect(pickPattern(candidates)).toBe(custom)
    expect(candidates).toHaveLength(4)
    expect(lexid({ segments: custom, suffix: () => 'a' })).toBe('local-worker-a')
    expect(() => pickPattern([[], [[]], Array(1)])).toThrow(/patterns/)
    expect(() => pickPattern(null as never)).toThrow(/patterns/)
  })

  it('leaves word validation to the generator', () => {
    expect(() => lexid({ segments: pickPattern([[['BAD']]]) })).toThrow(/segments/)
  })
})

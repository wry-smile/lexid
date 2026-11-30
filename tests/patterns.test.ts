import { describe, expect, it } from 'vitest'
import * as patternExports from '../src/patterns/index.js'
import {
  defaultPatterns,
  fiveSegmentPatterns,
  fourSegmentPatterns,
  fourWordPatterns,
  threeWordPatterns,
  lexid,
  pickPattern,
} from '../src/index.js'

describe('patterns', () => {
  it('keeps the legacy aliases at both public entry points', () => {
    expect(fourSegmentPatterns).toBe(threeWordPatterns)
    expect(fiveSegmentPatterns).toBe(fourWordPatterns)
    expect(patternExports.fourSegmentPatterns).toBe(patternExports.threeWordPatterns)
    expect(patternExports.fiveSegmentPatterns).toBe(patternExports.fourWordPatterns)
  })

  it('produces exactly four segments when a four-word pattern omits the suffix', () => {
    const segments = pickPattern(fourWordPatterns)
    const parts = lexid({ segments, suffix: false }).split('-')
    expect(parts).toHaveLength(4)
    for (const [index, word] of parts.entries()) expect(segments[index]).toContain(word)
  })

  it('can replace one preset dictionary while retaining its other positions', () => {
    const preset = pickPattern(threeWordPatterns)
    const [first, , third] = preset
    const value = lexid({ segments: [first, ['worker'], third], suffix: () => 'a' })
    const [leading, middle, trailing, suffix] = value.split('-')
    expect(first).toContain(leading)
    expect(middle).toBe('worker')
    expect(third).toContain(trailing)
    expect(suffix).toBe('a')
    expect(preset[1]).not.toEqual(['worker'])
  })

  it.each([
    ['three-word', threeWordPatterns],
    ['four-word', fourWordPatterns],
  ] as const)('filters each word position before selecting a %s preset', (_, presets) => {
    const limits = [6, 3, 4, 4]
    const candidates = presets.map((pattern) =>
      pattern.map((dictionary, index) => dictionary.filter((word) => word.length <= limits[index])),
    )
    expect(
      candidates.some((pattern) => pattern.some((dictionary) => dictionary.length === 0)),
    ).toBe(true)
    const segments = pickPattern(candidates)
    const words = lexid({ segments, suffix: () => 'a' })
      .split('-')
      .slice(0, -1)
    for (const [index, word] of words.entries()) {
      expect(segments[index]).toContain(word)
      expect(word.length).toBeLessThanOrEqual(limits[index])
    }
  })

  it('contains deeply frozen three- and four-dictionary templates', () => {
    expect(defaultPatterns).toEqual([...threeWordPatterns, ...fourWordPatterns])
    expect(Object.isFrozen(defaultPatterns)).toBe(true)
    for (const [patterns, size] of [
      [threeWordPatterns, 3],
      [fourWordPatterns, 4],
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

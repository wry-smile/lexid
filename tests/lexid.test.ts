import { describe, expect, it } from 'vitest'
import { adjectives, animals, isLexid, lexid, lexids } from '../src/index.js'

describe('lexid', () => {
  it('generates valid four- or five-segment identifiers with a six-character suffix', () => {
    for (const value of lexids(40)) {
      expect(isLexid(value)).toBe(true)
      expect([4, 5]).toContain(value.split('-').length)
      expect(value.split('-').at(-1)).toMatch(/^[a-z0-9]{6}$/)
    }
  })

  it('supports custom, fixed, combined, and filtered dictionaries', () => {
    const segments = Object.freeze([
      Object.freeze(['local']),
      Object.freeze([...adjectives, ...animals].filter((word) => word.startsWith('s'))),
      Object.freeze(['worker']),
      Object.freeze(['edge']),
      Object.freeze(['prime']),
    ])
    const value = lexid({ segments, separator: '_', suffix: () => 'x7' })
    expect(value).toMatch(/^local_s[a-z]*_worker_edge_prime_x7$/)
    expect(segments[0]).toEqual(['local'])
    expect(lexid({ segments: [['worker']], suffix: () => 'x7' })).toBe('worker-x7')
  })

  it.each(
    [[], [[]], [['ok', 'BAD']], [['a\n']], [['a-b']], [Array(1)], Array(1), null, 'bad'].map(
      (segments) => ({ segments }),
    ),
  )('rejects invalid segments %#', ({ segments }) => {
    expect(() => lexid({ segments: segments as never })).toThrow(/segments/)
  })

  it('validates a mutable dictionary before each use', () => {
    const dictionary = ['worker']
    expect(lexid({ segments: [dictionary], suffix: () => 'x' })).toBe('worker-x')
    dictionary[0] = 'INVALID'
    expect(() => lexid({ segments: [dictionary] })).toThrow(/segments/)
  })

  it.each(['-', '_', '.', '~'])('uses %s for every segment', (separator) => {
    const value = lexid({ segments: [['cloud'], ['worker']], separator, suffix: () => 'x' })
    expect(value).toBe(['cloud', 'worker', 'x'].join(separator))
    expect(isLexid(value, { separator })).toBe(true)
  })

  it('enforces configuration and the complete length', () => {
    const options = { segments: [['node']], suffix: () => 'a7' }
    expect(lexid({ ...options, maxLength: 7 })).toBe('node-a7')
    expect(() => lexid({ ...options, maxLength: 6 })).toThrow(/length 7.*maxLength 6/)
    expect(() => lexid({ ...options, separator: '/' })).toThrow(/separator/)
    expect(() => lexid({ ...options, suffix: null as never })).toThrow(/suffix/)
    expect(() => lexid(null as never)).toThrow(/options/)
  })
})

describe('lexids', () => {
  it('generates each entry independently and permits duplicates', () => {
    let calls = 0
    const values = lexids(3, {
      segments: [['box']],
      suffix: () => {
        calls++
        return 'a'
      },
    })
    expect(values).toEqual(['box-a', 'box-a', 'box-a'])
    expect(calls).toBe(3)
    expect(lexids(0)).toEqual([])
  })

  it.each([-1, 1.5, Infinity, NaN, 2 ** 53, 2 ** 32, '1'])('rejects count %s', (count) => {
    expect(() => lexids(count as number)).toThrow(/count/)
  })

  it('supports a batch without suffixes', () => {
    expect(lexids(3, { segments: [['cloud']], suffix: false })).toEqual(['cloud', 'cloud', 'cloud'])
  })

  it('propagates a callback failure without generating later entries', () => {
    let calls = 0
    const error = new Error('failure')
    expect(() =>
      lexids(3, {
        suffix: () => {
          if (++calls === 2) throw error
          return 'a'
        },
      }),
    ).toThrow(error)
    expect(calls).toBe(2)
  })
})

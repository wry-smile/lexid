import type { Patterns } from '../types.js'
import { fiveSegmentPatterns } from './five-segment.js'
import { fourSegmentPatterns } from './four-segment.js'

export { fiveSegmentPatterns, fourSegmentPatterns }
export { pickPattern } from './pick-pattern.js'

export const defaultPatterns: Patterns = /* @__PURE__ */ Object.freeze([
  ...fourSegmentPatterns,
  ...fiveSegmentPatterns,
])

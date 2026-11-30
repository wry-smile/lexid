import type { Patterns } from '../types.js'
import { fourWordPatterns } from './four-word.js'
import { threeWordPatterns } from './three-word.js'

export { fourWordPatterns, threeWordPatterns }
// These legacy names count the default suffix as a segment.
/** @deprecated Use threeWordPatterns. */
export const fourSegmentPatterns = threeWordPatterns
/** @deprecated Use fourWordPatterns. */
export const fiveSegmentPatterns = fourWordPatterns

export { pickPattern } from './pick-pattern.js'

export const defaultPatterns: Patterns = /* @__PURE__ */ Object.freeze([
  ...threeWordPatterns,
  ...fourWordPatterns,
])

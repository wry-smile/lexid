import type { SuffixGenerator } from './types.js'

export const defaultSuffix: SuffixGenerator = ({ random }) => random.alphanumeric(6)

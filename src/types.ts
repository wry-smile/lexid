export type Dictionary = readonly string[]
export type Segments = readonly Dictionary[]
export type Pattern = Segments
export type Patterns = readonly Pattern[]

export interface RandomUtils {
  int(max: number): number
  pick<T>(items: readonly T[]): T
  string(alphabet: string, length: number): string
  numeric(length: number): string
  alphabetic(length: number): string
  alphanumeric(length: number): string
  hexadecimal(length: number): string
}

export interface SuffixContext {
  readonly words: readonly string[]
  readonly random: RandomUtils
}

export type SuffixGenerator = (context: SuffixContext) => string

export interface LexidOptions {
  /** Ordered word dictionaries. Defaults to a randomly selected built-in pattern. */
  segments?: Segments
  /** Separator between all segments. Defaults to '-'. */
  separator?: string
  /** Receives the selected words. Defaults to six lowercase alphanumeric characters. */
  suffix?: SuffixGenerator
  /** Maximum length including separators and suffix. Defaults to 63. */
  maxLength?: number
}

export interface LexidValidateOptions {
  separator?: string
  maxLength?: number
}

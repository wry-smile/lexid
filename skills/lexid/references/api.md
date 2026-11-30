# Public API

The root entry exports the functions, data, and types below. Use
`@wry-smile/lexid/dictionaries`, `@wry-smile/lexid/patterns`, and `@wry-smile/lexid/random` to import those
modules independently. Both ESM and CommonJS are supported.

| Export                                                            | Contract                                                                                                                                                                                                                                        |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lexid(options?: LexidOptions): string`                           | Samples an ordered set of word dictionaries and appends a suffix by default. Defaults to a uniformly chosen built-in template.                                                                                                                  |
| `lexids(count: number, options?: LexidOptions): string[]`         | Generates independently per entry, with a fresh default pattern and one suffix invocation per entry when enabled. Count must be a nonnegative safe integer and fit in a JavaScript array. Zero returns an empty array. Duplicates are possible. |
| `isLexid(value: string, options?: LexidValidateOptions): boolean` | Checks at least one lowercase ASCII word, one lowercase ASCII alphanumeric suffix by default, plus separators and total length. Invalid values return false. Invalid options throw.                                                             |
| `pickPattern(patterns: Patterns): Pattern`                        | Uniformly selects an original nonempty template with nonempty dictionary arrays. Throws if no eligible pattern exists. The generator validates the words.                                                                                       |
| `defaultSuffix: SuffixGenerator`                                  | Generates six lowercase alphanumeric characters with the context's random tools.                                                                                                                                                                |
| `defaultPatterns`, `threeWordPatterns`, `fourWordPatterns`        | Frozen collections of frozen dictionary combinations.                                                                                                                                                                                           |
| Dictionary exports                                                | Frozen arrays of lowercase ASCII words. See [dictionary categories](dictionaries.md).                                                                                                                                                           |

```ts
import type {
  Dictionary,
  LexidOptions,
  LexidValidateOptions,
  Pattern,
  Patterns,
  RandomUtils,
  Segments,
  SuffixContext,
  SuffixGenerator,
} from '@wry-smile/lexid'

const sample: Dictionary = ['worker']
const segments: Segments = [sample]
const pattern: Pattern = segments
const patterns: Patterns = [pattern]
const suffix: SuffixGenerator = ({ random }: SuffixContext) => random.numeric(8)
const format: LexidValidateOptions = { separator: '_', maxLength: 40 }
const options: LexidOptions = { segments, suffix, ...format }
const sampleDigit = (random: RandomUtils) => random.int(10)
void [patterns, options, sampleDigit]
```

`Dictionary` is `readonly string[]`. `Segments` and `Pattern` are
`readonly Dictionary[]`. `Patterns` is `readonly Pattern[]`. Both options
types accept a separator (default `-`, also accepts `_`, `.`, and `~`)
and a positive safe integer maximum length (default 63). Generation options
also accept `segments` and a synchronous `suffix` callback. Set `suffix: false`
to omit the suffix. For validation, set `hasSuffix: false` to require only
word segments.

The deprecated names `fourSegmentPatterns` and `fiveSegmentPatterns` are aliases
for `threeWordPatterns` and `fourWordPatterns`, respectively.

The generator checks every candidate, including holes in arrays. When enabled,
it invokes the suffix once after selecting words, passing a frozen context with a frozen word
snapshot and the public `random` object. Empty or malformed suffixes and
oversized results throw. Callback exceptions propagate directly.

| Random method                                      | Contract                                                                                                                          |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `int(max: number): number`                         | Uniform integer in `[0, max)`, with integer `max` from 1 through `2**48 - 1`.                                                     |
| `pick<T>(items: readonly T[]): T`                  | Uniform array index. Rejects empty or sparse arrays. Repeated values retain their weight.                                         |
| `string(alphabet: string, length: number): string` | Samples from a nonempty alphabet deduplicated by Unicode code point. Length is a nonnegative safe integer counted in code points. |
| `numeric(length: number): string`                  | Uses digits 0–9.                                                                                                                  |
| `alphabetic(length: number): string`               | Uses lowercase ASCII a–z.                                                                                                         |
| `alphanumeric(length: number): string`             | Uses lowercase ASCII letters and digits.                                                                                          |
| `hexadecimal(length: number): string`              | Uses digits and lowercase a–f.                                                                                                    |

Invalid argument types and formats generally throw `TypeError`. Invalid
numeric ranges, overlong identifiers, and collections with no eligible
pattern throw `RangeError`.

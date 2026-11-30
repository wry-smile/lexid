# Customization

Use one or more dictionaries and expect `segments.length + 1` total segments by default.
With `suffix: false`, the result contains exactly `segments.length` word segments.
Validate it with `isLexid(value, { hasSuffix: false })`.
A one-word dictionary fixes that segment. Filter words by position or length
using normal array methods. Restrict the longest allowed candidate per segment
and budget for the separators and suffix when every result must fit.

```ts
import { adjectives, isLexid, lexid, lexids, technologies } from '@wry-smile/lexid'
import type { LexidOptions } from '@wry-smile/lexid'

const options: LexidOptions = {
  segments: [
    adjectives.filter((word) => word.startsWith('s') && word.length <= 6),
    technologies.filter((word) => word[1] === 'l'),
    ['worker'],
  ],
  separator: '_',
  maxLength: 40,
  suffix: ({ words, random }) =>
    words.map((word) => word.charAt(0)).join('') + random.string('23456789abcdef', 6),
}

const name = lexid(options)
isLexid(name, options)
lexids(5, options)
```

Choose `-` for ordinary DNS-label-compatible identifiers with the default
length cap. The other supported separators are `_`, `.`, and `~`. Custom
suffixes can combine fixed characters, initials, and random characters. Return
a nonempty lowercase ASCII alphanumeric string synchronously.

## Replace one dictionary in a preset

Select a preset, then copy its dictionaries while replacing the target position.
The other positions retain the candidate dictionaries from that preset.

```ts
import { threeWordPatterns, lexid, pickPattern } from '@wry-smile/lexid'

const [first, , third] = pickPattern(threeWordPatterns)
lexid({ segments: [first, ['worker', 'gateway'], third] })
```

## Filter built-in templates by position

Filter every candidate template before calling `pickPattern`. It skips templates
where filtering empties a dictionary and throws if no template remains. For three word segments, use `threeWordPatterns` and three word limits.
The suffix is generated separately.

```ts
import { fourWordPatterns, lexid, pickPattern } from '@wry-smile/lexid'

const limits = [6, 5, 7, 8]
const candidates = fourWordPatterns.map((pattern) =>
  pattern.map((dictionary, index) => dictionary.filter((word) => word.length <= limits[index])),
)

const id = lexid({ segments: pickPattern(candidates) })
```

Reuse the filtered candidates when generating multiple names with the same
limits. Call `pickPattern(candidates)` again for each name to vary the template.

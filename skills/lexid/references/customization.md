# Customization

Use one or more dictionaries and expect `segments.length + 1` total segments.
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

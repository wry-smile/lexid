# Semantic patterns

A pattern is an ordered array of dictionaries. `threeWordPatterns` has
three dictionaries per pattern and `fourWordPatterns` has four. The suffix
completes the identifier by default. With `suffix: false`, the same templates
produce exactly three or four word segments. The older names
`fourSegmentPatterns` and `fiveSegmentPatterns` remain as deprecated aliases
that count the default suffix. Default styles include colors and wildlife,
materials and objects, and technologies and domains. `defaultPatterns`
combines both sets. Selection is uniform across eligible patterns.

```ts
import { adjectives, domains, lexid } from '@wry-smile/lexid'
import { fourWordPatterns, threeWordPatterns, pickPattern } from '@wry-smile/lexid/patterns'

lexid({ segments: pickPattern(threeWordPatterns) })
lexid({ segments: pickPattern(fourWordPatterns) })
lexid({
  segments: pickPattern([
    [adjectives, domains],
    [['local'], ['worker']],
  ]),
})

const candidates = fourWordPatterns.map((pattern) =>
  pattern.map((dictionary, index) =>
    index === 0 ? dictionary.filter((word) => word.startsWith('s')) : dictionary,
  ),
)
lexid({ segments: pickPattern(candidates) })
```

Filter before choosing a template. `pickPattern` skips empty templates and
templates containing empty dictionaries. Handle its error if all candidates
are eliminated.

## Order custom word segments

For a readable English-style name, move from descriptors to the object being
named. For example, use `[adjectives, technologies, domains]` for service names
or `[colors, nature, animals]` for nature-inspired names.

For names scanned in a resource list, put the primary grouping key first.
Use a single-word dictionary for a fixed key, and apply length filters only
to the positions that need them.

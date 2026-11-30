# Semantic patterns

A pattern is an ordered array of dictionaries. `fourSegmentPatterns` has
three dictionaries per pattern and `fiveSegmentPatterns` has four. The suffix
completes the identifier. Default styles include colors and wildlife,
materials and objects, and technologies and domains. `defaultPatterns`
combines both sets. Selection is uniform across eligible patterns.

```ts
import { adjectives, domains, lexid } from '@wry-smile/lexid'
import { fiveSegmentPatterns, fourSegmentPatterns, pickPattern } from '@wry-smile/lexid/patterns'

lexid({ segments: pickPattern(fourSegmentPatterns) })
lexid({ segments: pickPattern(fiveSegmentPatterns) })
lexid({
  segments: pickPattern([
    [adjectives, domains],
    [['local'], ['worker']],
  ]),
})

const candidates = fiveSegmentPatterns.map((pattern) =>
  pattern.map((dictionary, index) =>
    index === 0 ? dictionary.filter((word) => word.startsWith('s')) : dictionary,
  ),
)
lexid({ segments: pickPattern(candidates) })
```

Filter before choosing a template. `pickPattern` skips empty templates and
templates containing empty dictionaries. Handle its error if all candidates
are eliminated.

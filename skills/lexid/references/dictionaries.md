# Dictionaries

Import the named exports from `@wry-smile/lexid` or `@wry-smile/lexid/dictionaries`.

| Category            | Dictionary exports                                                             |
| ------------------- | ------------------------------------------------------------------------------ |
| Language            | `adjectives`, `nouns`, `verbs`, `adverbs`, `modifiers`                         |
| Wildlife            | `animals`, `birds`, `insects`                                                  |
| Plants              | `plants`, `flowers`, `trees`                                                   |
| Outdoors            | `nature`, `elements`, `space`, `weather`, `directions`, `seasons`, `geography` |
| Technology          | `technologies`, `domains`, `categories`, `instruments`                         |
| Visual and cultural | `colors`, `materials`, `gemstones`, `mythology`, `music`, `architecture`       |

Each built-in list is independently maintained, sorted, frozen, and contains
unique lowercase ASCII words. Prefer familiar, public-facing words of 3–12
characters. Common shorter words can be valid. Check licensing and attribution
before importing external word lists.

Custom dictionaries can contain any nonempty lowercase ASCII words. Duplicate
values in custom lists act as weights.

```ts
import { lexid } from '@wry-smile/lexid'
import { adjectives, animals, birds } from '@wry-smile/lexid/dictionaries'

lexid({
  segments: [
    adjectives.filter((word) => word.startsWith('s')),
    [...animals, ...birds],
    ['gateway', 'worker'],
  ],
})
```

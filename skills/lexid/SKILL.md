---
name: lexid
description: Integrate the LexID TypeScript library into Node.js or browser projects that need human-readable resource identifiers, service or instance names, URL slugs, semantic naming patterns, or custom dictionaries.
---

# LexID Library Integration

Use LexID in Node.js 22+ or ES2022-capable browsers for new resource identifiers,
containers, service names, workspace slugs, and test fixtures. Use ESM in browsers.
The library uses `crypto.getRandomValues()`, which works on plain HTTP. Use a slugifier
for transforming existing text.

Use the host project's package manager to add the library when needed, for
example `pnpm add @wry-smile/lexid` after it is published. Reuse any existing LexID
dependency. Skill installation provides integration documentation only.

```ts
import { lexid } from '@wry-smile/lexid'

const instanceName = lexid()
```

## Choose an API

| Need                                                   | API or composition                                                                |
| ------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Default semantic identifier                            | `lexid()`                                                                         |
| Fixed order or custom segment count                    | `lexid({ segments })`                                                             |
| Three or four word segments                            | `pickPattern(threeWordPatterns)` or `pickPattern(fourWordPatterns)` as `segments` |
| Fixed word, positional constraint, or mixed dictionary | Single-element array, `Array.filter`, or array spread                             |
| Custom templates                                       | `pickPattern(patterns)` as `segments`                                             |
| Custom separator or suffix                             | `separator` or a synchronous `suffix` callback                                    |
| Batch or format check                                  | `lexids(count, options)` or `isLexid(value, options)`                             |
| Standalone secure sampling                             | `random` from `@wry-smile/lexid/random`                                           |

## Customize with arrays and functions

Pass ordered arrays of candidate words to `segments`. The default suffix adds one
segment. Set `suffix: false` to omit it and validate with `hasSuffix: false`. Compose frozen built-in dictionaries using filtering and spreading.
Check that filtered dictionaries have candidates, or use `pickPattern` to skip
templates containing empty dictionaries. Supply fixed words in single-element
arrays and keep each candidate intact.

## Common mistakes

`segments: 5` is invalid. Pass `pickPattern(fourWordPatterns)` to obtain
four word segments plus the default suffix. Apply filters directly to the dictionary arrays. Supply
a callback such as `({ random }) => random.numeric(8)` for a numeric suffix.
For a custom separator or length limit, use matching options in `isLexid`.

## Security and uniqueness

Use identifiers as public names. Generate passwords, access tokens, session
tokens, and secrets with tools designed for credentials. Keep sensitive data
out of identifiers and enforce authorization separately. Enforce uniqueness through a
database constraint and bounded retries for identifier collisions. Custom
suffix randomness depends on the callback implementation.

## References

- [API contracts](references/api.md)
- [Dictionary categories and composition](references/dictionaries.md)
- [Default and custom patterns](references/patterns.md)
- [Business constraints and suffix callbacks](references/customization.md)
- [Application integration examples](references/examples.md)

# LexID

Composable human-readable identifiers.

Semantic dictionaries. Composable patterns. Secure randomness.

```ts
import { lexid } from '@wry-smile/lexid'

lexid()
// silent-cloud-engine-a7k2m9
```

[简体中文](README.zh-CN.md)

LexID is a TypeScript and JavaScript library for Node.js 22+ and modern browsers.
It creates public-facing resource IDs, service names, workspace slugs, and test
names from real words, with zero third-party runtime dependencies.

Use the same ESM import in Node.js and in ES2022-capable browsers. Browser
projects can resolve the package with a bundler or an import map. LexID uses
`crypto.getRandomValues()` on both platforms, including browsers on plain HTTP.
Generation reports an error if the runtime lacks this secure random source.

## Install

After the npm release, run `pnpm add @wry-smile/lexid` or `npm install @wry-smile/lexid`. For local
development, build and install the tarball produced by `pnpm pack`.

## CommonJS

Use `require` to load the CommonJS build.

```cjs
const { lexid } = require('@wry-smile/lexid')
```

## Generate identifiers

By default, `lexid()` selects one of 39 templates uniformly. Identifiers have
four or five total segments, ending in six lowercase alphanumeric characters.
The default separator is `-` and the complete identifier can contain up to
63 characters. These defaults fit ordinary DNS labels.

```ts
import { isLexid, lexid, lexids } from '@wry-smile/lexid'
import { fourWordPatterns, pickPattern } from '@wry-smile/lexid/patterns'

const id = lexid({ segments: pickPattern(fourWordPatterns) })
isLexid(id) // true
const names = lexids(20)
```

Use `threeWordPatterns` for three word segments or `fourWordPatterns` for four.
The default suffix adds one segment. `defaultPatterns` combines both collections. A custom template is an ordered array of dictionaries, and
`pickPattern` selects among templates with nonempty dictionaries.

Define a custom template set with ordinary arrays.

```ts
import {
  adjectives,
  animals,
  colors,
  domains,
  lexid,
  pickPattern,
  technologies,
} from '@wry-smile/lexid'

const patterns = [
  [adjectives, technologies, domains],
  [adjectives, colors, animals],
]
lexid({ segments: pickPattern(patterns) })
```

## Compose dictionaries and customize output

Use the 28 [built-in dictionaries](skills/lexid/references/dictionaries.md)
from the root entry or `@wry-smile/lexid/dictionaries`. Mix them with your own arrays
using `filter` and spread. Each dictionary must contain at least one word.
Use a single-item dictionary to fix a segment. By default, the suffix adds one segment
to any number of word segments.

```ts
import { adjectives, domains, isLexid, lexid, technologies } from '@wry-smile/lexid'

const id = lexid({
  segments: [
    adjectives.filter((word) => word.startsWith('s')),
    [...technologies, 'iot'],
    domains.filter((word) => word.length <= 8),
    ['prime'],
  ],
  separator: '_',
  maxLength: 63,
  suffix: ({ words, random }) => words[0].charAt(0) + random.alphanumeric(7),
})

isLexid(id, { separator: '_' }) // true
```

The allowed separators are `-`, `_`, `.`, and `~`. Use lowercase ASCII
letters for words and lowercase ASCII letters or digits for the synchronous
suffix. Overlong results throw. To ensure every result fits, bound the length
of each dictionary candidate and the suffix before generating.

`isLexid` checks structure and length. Match its separator and maximum length
to the generation settings. See the [API reference](skills/lexid/references/api.md)
for the public types, defaults, and errors.

## Arrange word segments

For English-style names, put broad descriptors first and the object being
named last. For operational names, put the field you scan or sort by first,
such as the environment or service.

| Goal                   | Dictionary order                        | Example                |
| ---------------------- | --------------------------------------- | ---------------------- |
| Readable resource name | `adjectives`, `technologies`, `domains` | `silent-cloud-engine`  |
| Nature-inspired name   | `colors`, `nature`, `animals`           | `silver-forest-wolf`   |
| Group by environment   | `['staging']`, `domains`, `modifiers`   | `staging-worker-prime` |

```ts
import { domains, lexid, modifiers } from '@wry-smile/lexid'

lexid({
  segments: [['staging'], domains.filter((word) => word.length <= 6), modifiers],
  suffix: false,
})
```

## Omit the suffix

Set `suffix: false` to generate only the word segments. Use `hasSuffix: false` to validate names in this format.

```ts
import { isLexid, lexid } from '@wry-smile/lexid'

const id = lexid({ segments: [['cloud'], ['engine']], suffix: false })
// cloud-engine
isLexid(id, { hasSuffix: false }) // true
```

## Use secure random tools directly

```ts
import { random } from '@wry-smile/lexid/random'

random.int(100)
random.pick(['cloud', 'mesh'])
random.alphanumeric(8)
random.string('23456789abcdef', 8)
```

`random` also offers `numeric`, `alphabetic`, and `hexadecimal`. The
`@wry-smile/lexid/random` and `@wry-smile/lexid/dictionaries` entries load without the generator
or default templates. Bundlers can tree-shake unused exports. Default
generation still needs every dictionary referenced by the default templates.

## Agent Integration Skill

The [Integration Skill](skills/lexid/SKILL.md) teaches coding agents how to
import and compose the library. Once the Skill is available in the GitHub
repository, install it with the [Skills installer](https://github.com/vercel-labs/skills).

```bash
pnpm dlx skills add wry-smile/lexid --skill lexid
```

For a local checkout, run `pnpm dlx skills add /path/to/lexid --skill lexid`
from the application project. The current Skills installer requires Node.js
22.20 or later. Install the npm library separately.

## Uniqueness and security

Treat generated values as public names. Keep secrets and sensitive data out
of identifiers, and enforce authorization independently. For uniqueness,
use a database UNIQUE constraint and bounded retries on collisions.
Custom suffix security depends on the callback.

## Development

Use Node.js 22+ and the pnpm version in `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm pack
pnpm test:package ./wry-smile-lexid-0.1.0.tgz
```

Run `pnpm format` to apply formatting with Oxfmt.

Keep dictionaries sorted and frozen. Add or update tests when changing a
public contract. Keep the Skill examples aligned with the exported API.

## Publishing

From a clean, up-to-date checkout, use `pnpm release:publish` to build, check,
and publish the current version to npm as a public scoped package. Add
`--dry-run` to preview the publish. For later releases, first run `pnpm release`
to select a version and create a local commit and tag with Bumpp.

## License

[MIT](LICENSE)

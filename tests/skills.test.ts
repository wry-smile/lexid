import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { parse } from 'yaml'

const skill = new URL('../skills/lexid/', import.meta.url)
const entry = readFileSync(new URL('SKILL.md', skill), 'utf8')
const references = ['api.md', 'customization.md', 'dictionaries.md', 'examples.md', 'patterns.md']

it('has valid skill metadata and a matching directory name', () => {
  const frontmatter = entry.match(/^---\n([\s\S]+?)\n---\n/)
  expect(frontmatter).not.toBeNull()
  const { name, description } = parse(frontmatter![1])
  expect(name).toBe(skill.pathname.split('/').at(-2))
  expect(typeof description).toBe('string')
  expect(description.length).toBeGreaterThan(0)
  expect(description.length).toBeLessThanOrEqual(1024)
  expect(description).toContain('LexID TypeScript library')
})

it('links a documentation-only skill with every reference', () => {
  expect(readdirSync(skill).sort()).toEqual(['SKILL.md', 'references'])
  expect(readdirSync(new URL('references/', skill)).sort()).toEqual(references)
  for (const reference of references) expect(entry).toContain(`(references/${reference})`)
})

it.each(['SKILL.md', ...references.map((file) => `references/${file}`)])(
  '%s documents imports without executable usage instructions',
  (file) => {
    const content = readFileSync(new URL(file, skill), 'utf8')
    expect(content).toMatch(/from '@wry-smile\/lexid(?:\/[^']+)?'/)
    expect(content).not.toMatch(/(?:npx|pnpm\s+(?:dlx|exec)|npm\s+exec)\s+(?:@wry-smile\/)?lexid\b/)
    expect(content).not.toMatch(/\b(?:generateSafeName|generateLexid|SafeNameGenerator)\b/)
  },
)

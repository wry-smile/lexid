import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const archive = process.argv[2]
assert(archive, 'Pass a tarball produced by pnpm pack')
const directory = mkdtempSync(join(tmpdir(), 'lexid-package-'))

function run(command, args) {
  execFileSync(command, args, { cwd: directory, stdio: 'inherit' })
}

try {
  writeFileSync(join(directory, 'package.json'), JSON.stringify({ private: true, type: 'module' }))
  run('npm', [
    'install',
    '--offline',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--cache',
    join(directory, 'cache'),
    resolve(archive),
  ])

  const packageName = '@wry-smile/lexid'
  const installed = join(directory, 'node_modules', packageName)
  const manifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'))
  assert.equal(manifest.bin, undefined)
  assert.deepEqual(Object.keys(manifest.dependencies ?? {}), [])
  assert.equal(manifest.sideEffects, false)
  const expectedExports = ['.', './dictionaries', './patterns', './random']
  assert.deepEqual(Object.keys(manifest.exports).sort(), expectedExports)
  assert(!existsSync(join(installed, 'dist', 'min')))
  for (const entry of Object.values(manifest.exports)) {
    for (const [condition, extensions] of [
      ['import', ['.mjs', '.d.mts']],
      ['require', ['.cjs', '.d.cts']],
    ]) {
      assert(entry[condition].default.endsWith(extensions[0]))
      assert(entry[condition].types.endsWith(extensions[1]))
      assert(existsSync(join(installed, entry[condition].default)))
      assert(existsSync(join(installed, entry[condition].types)))
    }
  }

  const skill = join(installed, 'skills', 'lexid')
  const references = ['api.md', 'customization.md', 'dictionaries.md', 'examples.md', 'patterns.md']
  assert.deepEqual(readdirSync(join(skill, 'references')).sort(), references)
  for (const file of ['README.md', 'README.zh-CN.md', 'LICENSE'])
    assert(existsSync(join(installed, file)))

  const docs = [
    join(installed, 'README.md'),
    join(installed, 'README.zh-CN.md'),
    join(skill, 'SKILL.md'),
    ...references.map((file) => join(skill, 'references', file)),
  ]
  const snippets = []
  for (const doc of docs) {
    for (const [, code] of readFileSync(doc, 'utf8').matchAll(/```ts\r?\n([\s\S]+?)```/g)) {
      const name = `snippet-${snippets.length}.mts`
      snippets.push(name)
      writeFileSync(join(directory, name), code)
    }
  }
  assert(snippets.length > 0)

  const consumers = []
  for (const [extension, statement] of [
    ['mts', (name, specifier) => `import * as ${name} from '${specifier}'`],
    ['cts', (name, specifier) => `import ${name} = require('${specifier}')`],
  ]) {
    const name = `consumer-${consumers.length}.${extension}`
    consumers.push(name)
    writeFileSync(
      join(directory, name),
      `
      ${statement('api', packageName)}
      ${statement('dictionaries', packageName + '/dictionaries')}
      ${statement('patterns', packageName + '/patterns')}
      ${statement('randomTools', packageName + '/random')}

      const options: api.LexidOptions = {
        segments: patterns.pickPattern(patterns.fourWordPatterns),
        suffix: api.defaultSuffix,
      }
      const value: string = api.lexid(options)
      if (!api.isLexid(value) || value.split('-').length !== 5)
        throw new Error('Unexpected result: ' + value)
      if (api.adjectives !== dictionaries.adjectives || api.random !== randomTools.random)
        throw new Error('Subpaths and root exports disagree')
      const withoutSuffix = api.lexid({ ...options, suffix: false })
      if (!api.isLexid(withoutSuffix, { hasSuffix: false }) || withoutSuffix.split('-').length !== 4)
        throw new Error('Expected four word segments with no suffix')
      if (api.fiveSegmentPatterns !== patterns.fourWordPatterns
        || api.fourSegmentPatterns !== patterns.threeWordPatterns)
        throw new Error('Legacy pattern exports disagree')
      if (api.lexids(2).length !== 2 || !/^[0-9]{3}$/.test(randomTools.random.numeric(3)))
        throw new Error('Unexpected batch or random result')
    `,
    )
  }
  const compiler = fileURLToPath(import.meta.resolve('typescript/bin/tsc'))
  run(process.execPath, [
    compiler,
    '--strict',
    '--target',
    'ES2022',
    '--module',
    'NodeNext',
    '--outDir',
    'build',
    ...snippets,
    ...consumers,
  ])
  for (const name of [...snippets, ...consumers])
    run(process.execPath, [join('build', name.replace(/ts$/, 'js'))])
  console.log(
    `Installed ESM and CommonJS builds and ${snippets.length} documentation examples passed.`,
  )
} finally {
  rmSync(directory, { recursive: true, force: true })
}

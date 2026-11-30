import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    dictionaries: 'src/dictionaries/index.ts',
    patterns: 'src/patterns/index.ts',
    random: 'src/random.ts',
  },
  platform: 'neutral',
  target: 'es2022',
  format: ['esm', 'cjs'],
  fixedExtension: true,
  outDir: 'dist',
  dts: true,
})

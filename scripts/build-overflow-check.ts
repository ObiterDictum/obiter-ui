import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const root = resolve(import.meta.dir, '..')
const tsc = resolve(root, 'node_modules/.bin/tsc')
const prettier = resolve(root, 'node_modules/.bin/prettier')

execFileSync(
  tsc,
  [
    'src/testing/overflow-check.ts',
    '--declaration',
    '--target',
    'ES2022',
    '--module',
    'ESNext',
    '--moduleResolution',
    'Bundler',
    '--lib',
    'ES2022,DOM,DOM.Iterable',
    '--strict',
    '--skipLibCheck',
    '--types',
    'bun',
    '--outDir',
    'testing',
    '--rootDir',
    'src/testing',
  ],
  { cwd: root, stdio: 'inherit' },
)

execFileSync(
  prettier,
  ['--write', 'testing/overflow-check.js', 'testing/overflow-check.d.ts'],
  { cwd: root, stdio: 'inherit' },
)

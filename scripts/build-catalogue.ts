import { rm } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = resolve(import.meta.dir, '..')
const outdir = resolve(root, 'catalogue-dist')
await rm(outdir, { recursive: true, force: true })

const result = await Bun.build({
  entrypoints: [resolve(root, 'catalogue/index.html')],
  outdir,
  target: 'browser',
  minify: true,
  sourcemap: 'linked',
})

if (!result.success) {
  for (const log of result.logs) console.error(log)
  process.exit(1)
}

for (const output of result.outputs) {
  console.log(
    `${output.path.replace(`${root}/`, '')}  ${(output.size / 1024).toFixed(1)} KB`,
  )
}

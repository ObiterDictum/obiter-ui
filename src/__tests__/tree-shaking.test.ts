import { describe, expect, it } from 'bun:test'
import { resolve } from 'node:path'

describe('tree-shakable imports', () => {
  it('keeps unrelated components and overlays out of a Button-only bundle', async () => {
    const result = await Bun.build({
      entrypoints: [resolve(__dirname, '../test/bundle-button-entry.ts')],
      target: 'browser',
      format: 'esm',
      minify: true,
      external: ['react', 'react-dom', '@base-ui-components/react'],
    })
    expect(result.success).toBe(true)
    const texts = result.outputs
      .filter((output) => output.path.endsWith('.js'))
      .map((output) => output.text())
    const js = (await Promise.all(texts)).join('\n')
    expect(js).toContain('ob-btn')
    expect(js).not.toContain('ob-document-sheet')
    expect(js).not.toContain('ob-datepicker')
    expect(js).not.toContain('ob-toast')
    expect(js).not.toContain('ob-action-bar')
    expect(js.length).toBeLessThan(40_000)
  })
})

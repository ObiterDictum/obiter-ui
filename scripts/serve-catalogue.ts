import { resolve } from 'node:path'

const port = Number(process.env.CATALOGUE_PORT ?? 4173)
const root = resolve(import.meta.dir, '../catalogue-dist')

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.map': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
}

const server = Bun.serve({
  port,
  hostname: '127.0.0.1',
  async fetch(request) {
    const url = new URL(request.url)
    const relative = decodeURIComponent(
      url.pathname === '/' ? '/index.html' : url.pathname,
    )
    const filePath = resolve(root, `.${relative}`)
    if (!filePath.startsWith(root)) {
      return new Response('Not found', { status: 404 })
    }
    const file = Bun.file(filePath)
    if (!(await file.exists())) {
      return new Response('Not found', { status: 404 })
    }
    const extension = filePath.slice(filePath.lastIndexOf('.'))
    return new Response(file, {
      headers: {
        'content-type': types[extension] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      },
    })
  },
})

console.log(`Obiter UI catalogue: http://127.0.0.1:${server.port}`)

import http from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
}

function loadRedirects(root) {
  const file = path.join(root, '_redirects')
  const map = new Map()
  if (!existsSync(file)) return map
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const [from, to, code = '301'] = line.split(/\s+/)
    if (from && to) map.set(from, { to, code: Number(code) || 301 })
  }
  return map
}

export async function serve(dir = 'dist', port = 0) {
  const root = path.resolve(dir)
  const redirects = loadRedirects(root)
  const server = http.createServer(async (req, res) => {
    const pathname = new URL(req.url || '/', 'http://localhost/').pathname
    const candidates = pathname.endsWith('/')
      ? [path.join(pathname, 'index.html')]
      : [pathname, path.join(pathname, 'index.html'), pathname + '.html']

    for (const candidate of candidates) {
      const file = path.resolve(root, '.' + candidate)
      if (!file.startsWith(root + path.sep) && file !== root) continue
      try {
        const data = await readFile(file)
        res
          .writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' })
          .end(data)
        return
      } catch {
        // try next candidate
      }
    }

    const hit = redirects.get(pathname) || redirects.get(pathname.replace(/\/$/, ''))
    if (hit) {
      res.writeHead(hit.code, { Location: hit.to }).end()
      return
    }

    try {
      const notFound = await readFile(path.join(root, '404.html'))
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(notFound)
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Page not found')
    }
  })

  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve))
  return { server, origin: 'http://127.0.0.1:' + server.address().port }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { origin } = await serve(process.argv[2] || 'dist', Number(process.env.PORT ?? 4195))
  console.log(origin)
}

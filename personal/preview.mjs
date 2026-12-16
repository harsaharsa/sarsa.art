import http from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.pdf':'application/pdf'}
export async function serve(dir, port=0) {
  const root = path.resolve(dir)
  const server = http.createServer(async (req,res)=>{
    const pathname = new URL(req.url,'http://localhost/').pathname
    const file = path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''))
    try {
      if(!file.startsWith(root+path.sep)) throw Error('Invalid path')
      const data=await readFile(file)
      res.writeHead(200,{'Content-Type':types[path.extname(file)]??'text/plain'}).end(data)
    } catch {res.writeHead(404).end('Page not found')}
  })
  await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve))
  return {server, origin:'http://127.0.0.1:'+server.address().port}
}
if (pathToFileURL(process.argv[1]).href===import.meta.url) {
  const {origin}=await serve('dist',Number(process.env.PORT??4195))
  console.log(origin)
}

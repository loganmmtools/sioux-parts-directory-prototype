import {readFile} from 'node:fs/promises'
import path from 'node:path'

const assets = new Map([
  ['catalog.json', ['catalog.json','application/json']],
  ['catalog-adapter.js', ['js/catalog-adapter.js','text/javascript']],
  ['directory.js', ['js/directory.js','text/javascript']],
  ['directory.css', ['css/directory.css','text/css']],
  ['Sioux-DR1412-D.png', ['css/Sioux-DR1412-D.png','image/png']],
])
export async function GET(_: Request, {params}: {params: Promise<{asset:string}>}) {
  const item = assets.get((await params).asset)
  if (!item) return new Response(null, {status:404})
  const contents = await readFile(path.join(process.cwd(),'magento/view/frontend/web',item[0]))
  return new Response(new Uint8Array(contents), {headers:{'Content-Type':item[1], 'X-Content-Type-Options':'nosniff'}})
}

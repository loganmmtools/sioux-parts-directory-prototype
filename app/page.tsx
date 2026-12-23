import { readFile } from 'node:fs/promises'
import path from 'node:path'
import Script from 'next/script'

export default async function Page() {
  const html = await readFile(path.join(process.cwd(), 'magento/view/frontend/templates/directory.phtml'), 'utf8')
  return <><link rel="stylesheet" href="/directory/directory.css" /><div dangerouslySetInnerHTML={{ __html: html }} /><Script data-links-url="/prototype-links.json" src="/directory/directory.js" strategy="afterInteractive" /></>
}

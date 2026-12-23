import './preview-shell.css';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import Script from 'next/script';

export default async function Page() {
  const template = await readFile(
    path.join(process.cwd(), 'magento/view/frontend/templates/directory.phtml'),
    'utf8',
  );
  // Read only the shared content. PHP settings and Magento page chrome stay server-side.
  const body = template
    .slice(template.indexOf('<section class="hero">'), template.lastIndexOf('</div>'))
    .replace(/<h1>.*?<\/h1>/, '<h1>Sioux Replacement Parts</h1>');
  if (!body || body.includes('<?')) throw Error('Unexpected Magento markup in preview');
  const html = `<div class="sioux"><header class="mm-head"><div class="wrap head-inner"><div class="brand" aria-label="M and M Tool Parts"><b>M<span>&amp;</span>M</b><strong>TOOL PARTS</strong></div></div></header>${body}<footer><div class="wrap"><b>M&amp;M Tool Parts</b><span>Private prototype for Datta · Sioux parts catalog.</span></div></footer></div>`;
  return (
    <>
      <link rel="stylesheet" href="/directory/directory.css" />
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <Script src="/sioux-preview.js" strategy="afterInteractive" />
    </>
  );
}

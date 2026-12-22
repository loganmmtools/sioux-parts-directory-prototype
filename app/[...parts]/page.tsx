import {notFound} from 'next/navigation'
import {pages} from '../../prototype/pages'
import styles from './parts.module.css'

type Props = {params:Promise<{parts:string[]}>}
async function record({params}:Props) {
  const row = pages.get('/'+(await params).parts.join('/'))
  if (!row) notFound()
  return row
}
export async function generateMetadata(props:Props) {
  return {title:`${(await record(props)).label} Parts List & Diagram | M&M Tool Parts`}
}
export default async function PartsPage(props:Props) {
  const row = await record(props)
  return <div className={`sioux ${styles.page}`}><link rel="stylesheet" href="/directory/directory.css"/>
    <header className="mm-head"><div className="wrap head-inner"><a href="/" className="brand" aria-label="M and M Tool Parts directory"><b>M<span>&amp;</span>M</b><strong>TOOL PARTS</strong></a></div></header>
    <main><div className="wrap"><nav aria-label="Breadcrumb" className={styles.crumb}><a href="/">Sioux Replacement Parts</a><span aria-hidden="true">/</span><a href={'/?'+new URLSearchParams({type:row.type,sub:row.subtype})}>{row.subtype}</a><span aria-hidden="true">/</span><span aria-current="page">{row.label}</span></nav></div>
    <section className="hero"><div className={`wrap ${styles.title}`}><div className="eyebrow"><i className="stripe"/>SIOUX {row.subtype.toUpperCase()}</div><h1>Parts List &amp; Diagram</h1><p>Model <strong>{row.model}</strong>{row.serial && <> · {row.serial}</>}</p></div></section>
    <section className="wrap content" id="interactive-diagram" data-diagram-reference={row.id} aria-label="Diagram and parts data"><p>Diagram and parts data are pending Magento integration.</p></section></main>
    <footer><div className="wrap"><b>M&amp;M Tool Parts</b><span>Private prototype for Datta · Sioux parts catalog.</span></div></footer></div>
}

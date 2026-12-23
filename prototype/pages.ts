import tuples from '../magento/view/frontend/web/catalog.json'
import links from '../public/prototype-links.json'

const paths: Record<string,string> = links
export const pages = new Map(tuples.map(([label,type,subtype,id]) => {
  const [model,...designation] = label.split(' — ')
  return [paths[id], {id,label,type,subtype,model,serial:designation.join(' — ')}] as const
}))

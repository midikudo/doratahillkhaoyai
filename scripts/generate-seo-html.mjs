import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { origin, brand, pages, lodging } from '../src/seo.js'

const dist = resolve('dist')
const template = await readFile(resolve(dist, 'index.html'), 'utf8')
const escape = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const routes = { home: '', rooms: 'rooms', facilities: 'facilities', activities: 'activities', contact: 'contact', reviews: 'reviews' }

function render(name, path) {
  const [heading, description] = pages[name] || ['รีวิวลูกค้า', 'อ่านรีวิวจากผู้เข้าพัก Dorata Hill Khao Yai']
  const title = heading + ' | ' + brand
  const url = origin + '/' + path
  const tags = [
    '<link rel="canonical" href="' + escape(url) + '">',
    '<meta name="robots" content="index, follow">',
    ...Object.entries({ 'og:title': title, 'og:description': description, 'og:url': url, 'og:type': 'website', 'og:site_name': brand }).map(([key, value]) => '<meta property="' + key + '" content="' + escape(value) + '">')
  ]
  if (['home', 'contact'].includes(name)) tags.push('<script id="dorata-structured-data" type="application/ld+json">' + JSON.stringify(lodging).replace(/</g, '\\u003c') + '</script>')
  return template.replace(/<title>[\s\S]*?<\/title>/i, () => '<title>' + escape(title) + '</title>')
    .replace(/<meta\s+name="description"[^>]*>/i, () => '<meta name="description" content="' + escape(description) + '">')
    .replace('</head>', () => tags.join('\n    ') + '\n  </head>')
}

// Preserve the original SPA shell for dynamic routes, admin and error pages.
await writeFile(resolve(dist, '.htaccess'), await readFile(resolve('.htaccess'), 'utf8'))
await writeFile(resolve(dist, 'spa.html'), template.replace('</head>', '<meta name="robots" content="noindex, follow">\n</head>'))
for (const [name, path] of Object.entries(routes)) {
  const dir = resolve(dist, path)
  await mkdir(dir, { recursive: true })
  await writeFile(resolve(dir, 'index.html'), render(name, path))
  console.log('[seo] /' + path)
}

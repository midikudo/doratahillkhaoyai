import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { origin } from '../src/seo.js'
import { classifyLink } from '../src/analytics.js'
const read = p => readFile('dist/' + p, 'utf8')
const routes = ['', 'rooms', 'facilities', 'activities', 'contact', 'reviews']
const titles = new Set()
const sitemap = await read('sitemap.xml')
for (const route of routes) {
  const html = await read(route ? route + '/index.html' : 'index.html')
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1]
  assert.ok(title && !titles.has(title), 'unique title: ' + route)
  titles.add(title)
  assert.equal((html.match(/<title>/g) || []).length, 1)
  assert.ok(html.includes('rel="canonical" href="' + origin + '/' + route + '"'))
  assert.ok(html.includes('name="description"'))
  assert.ok(html.includes('property="og:title"'))
  assert.ok(sitemap.includes('<loc>' + origin + '/' + route + '</loc>'))
  const schema = html.match(/<script id="dorata-structured-data" type="application\/ld\+json">(.*?)<\/script>/s)
  if (route === '' || route === 'contact') assert.equal(JSON.parse(schema[1])['@type'], 'LodgingBusiness')
  else assert.equal(schema, null)
  console.log('PASS HTML /' + route)
}
assert.ok((await read('spa.html')).includes('noindex, follow'))
assert.ok((await read('robots.txt')).includes(origin + '/sitemap.xml'))
assert.ok(!sitemap.includes('/booking</loc>'))
await access('dist/.htaccess')
for (const [url,event] of [['tel:0619199596','click_phone'],['https://line.me/R/ti/p/@doratahill','click_line'],['https://www.facebook.com/messages/t/1','click_facebook'],['https://maps.app.goo.gl/example','click_map'],['https://line.me.evil.example/',null],['/rooms',null]]) assert.equal(classifyLink(url),event)
console.log('PASS SEO artifacts and link classification')

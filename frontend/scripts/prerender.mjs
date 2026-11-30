// Runs after `vite build` + `vite build --ssr`: renders every page into its own HTML file
// (dist/index.html, dist/about/index.html, ...) so crawlers and link previews get real content without running JS.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const SITE = (process.env.SITE_URL || 'https://nakajahcare.org').replace(/\/$/, '')
const DEFAULT = 'https://nakajahcare.org'

const { render, PATHS, PAGES } = await import(pathToFileURL(path.join(root, 'dist-server/entry-server.js')).href)

const template = readFileSync(path.join(root, 'dist/index.html'), 'utf8')
if (!template.includes('<div id="root"></div>')) throw new Error('prerender: <div id="root"></div> not found in dist/index.html')

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const setMeta = (page, attr, key, value) => {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`)
  if (!re.test(page)) throw new Error(`prerender: <meta ${attr}="${key}"> not found`)
  return page.replace(re, `$1${esc(value)}$2`)
}

let total = 0
for (const route of PATHS) {
  const [title, desc] = PAGES[route]
  const url = `${DEFAULT}${route === '/' ? '/' : route}`
  const html = render(route)
  total += html.length

  let page = template.replace('<div id="root"></div>', `<div id="root">${html}</div>`)
  page = page.replace(/<noscript>[\s\S]*?<\/noscript>/, '') // redundant once real HTML is present
  page = page.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  page = page.replace(/<link rel="canonical" href="[^"]*"\/>/, `<link rel="canonical" href="${url}"/>`)
  for (const [attr, key, v] of [['name', 'description', desc], ['property', 'og:title', title], ['property', 'og:description', desc],
    ['property', 'og:url', url], ['name', 'twitter:title', title], ['name', 'twitter:description', desc]]) page = setMeta(page, attr, key, v)

  // structured data: describe this page, and only keep the FAQ schema where the FAQ is shown
  page = page.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, a, json, b) => {
    const ld = JSON.parse(json)
    ld['@graph'] = ld['@graph'].filter(n => n['@type'] !== 'FAQPage' || route === '/contact').map(n => {
      if (n['@type'] === 'WebPage') return { ...n, '@id': `${url}#webpage`, url, name: title, description: desc }
      return n
    })
    return a + JSON.stringify(ld).replace(/</g, '\\u003c') + b
  })

  if (SITE !== DEFAULT) page = page.split(DEFAULT).join(SITE)
  const out = route === '/' ? path.join(root, 'dist/index.html') : path.join(root, 'dist', route.slice(1), 'index.html')
  mkdirSync(path.dirname(out), { recursive: true })
  writeFileSync(out, page)
}

// robots.txt + sitemap.xml with the real domain and today's date
const today = new Date().toISOString().slice(0, 10)
const urls = PATHS.map(r => `  <url><loc>${SITE}${r}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${r === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')
writeFileSync(path.join(root, 'dist/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
writeFileSync(path.join(root, 'dist/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`)

rmSync(path.join(root, 'dist-server'), { recursive: true, force: true })
console.log(`prerendered ${PATHS.length} pages (${(total / 1024).toFixed(0)} KB of HTML) for ${SITE}`)

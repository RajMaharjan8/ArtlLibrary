// On-page SEO / AEO check for every post and service page with a focus keyword.
// Reads the prerendered HTML in .next/server/app/, so run after a build:  npm run build && npm run seo
// Checks: keyword density (uses per 100 words, aim 0.5–3%), keyword in title / meta description / H1 / first paragraph / an H2 / URL,
// word count, internal links, structured data.
import { readFileSync, existsSync } from 'node:fs'

const res = await fetch('https://graphql.datocms.com/', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.DATOCMS_READ_TOKEN}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: '{ allPosts(first: 100) { slug focusKeyword } allLandingPages(first: 100) { slug focusKeyword } }' }),
})
const { data, errors } = await res.json()
if (errors) throw new Error(JSON.stringify(errors))
const pages = [
  ...data.allLandingPages.map((p) => ({ path: `/${p.slug}`, kw: p.focusKeyword })),
  ...data.allPosts.map((p) => ({ path: `/blog/${p.slug}`, kw: p.focusKeyword })),
]

const strip = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim()
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const has = (text, kw) => ` ${norm(text)} `.includes(` ${norm(kw)} `)
const count = (text, kw) => (` ${norm(text)} `.split(` ${norm(kw)} `).length - 1)

const rows = []
for (const { path, kw } of pages) {
  const file = `.next/server/app${path}.html`
  if (!existsSync(file)) { rows.push({ page: path, issue: 'not built' }); continue }
  const html = readFileSync(file, 'utf8')
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? html
  const body = strip(main)
  const words = body.split(' ').length
  const pick = (re) => strip(html.match(re)?.[1] ?? '')
  const title = pick(/<title>([\s\S]*?)<\/title>/)
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''
  const h1 = pick(/<h1[^>]*>([\s\S]*?)<\/h1>/)
  const answer = pick(/<p class="answer">([\s\S]*?)<\/p>/)
  const h2s = [...main.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => strip(m[1]))
  const internal = new Set([...main.matchAll(/href="(\/[^"#]*)"/g)].map((m) => m[1])).size
  const ld = [...html.matchAll(/"@context":"https:\/\/schema.org","@type":"(BlogPosting|FAQPage|Service|BreadcrumbList)"/g)].map((m) => m[1])
  if (!kw) { rows.push({ page: path, issue: 'no focus keyword set in DatoCMS' }); continue }
  const n = count(body, kw)
  const density = (n * 100) / words // keyword uses per 100 words (Yoast-style)
  const checks = { title: has(title, kw), desc: has(desc, kw), h1: has(h1, kw), first: has(answer, kw), h2: h2s.some((h) => has(h, kw)), url: has(path.replace(/-/g, ' '), kw) }
  const issues = [
    ...Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => `missing in ${k}`),
    density < 0.5 && 'density low (<0.5%)', density > 3 && 'density high (>3%: stuffing)',
    words < 300 && 'thin content (<300 words)', internal < 3 && 'few internal links (<3)',
    desc.length > 160 && `meta description long (${desc.length})`, title.length > 65 && `title long (${title.length})`,
  ].filter(Boolean)
  rows.push({ page: path, keyword: kw, words, uses: n, 'density %': density.toFixed(2), internal, schema: [...new Set(ld)].join('+'), issue: issues.join('; ') || 'ok' })
}
console.table(rows)

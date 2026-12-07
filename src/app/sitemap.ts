import type { MetadataRoute } from 'next'
import { getSite } from './cms'

export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings: s, works, caseStudies, posts, services } = await getSite()
  const paths = [
    '', '/work', '/motion', '/character-design', '/about', '/faq', '/contact', '/blog',
    ...services.filter((x) => !x.seo?.noIndex).map((x) => `/${x.slug}`),
    ...[...caseStudies, ...works].filter((x) => !x.seo?.noIndex).map((x) => `/work/${x.slug}`),
  ]
  return [
    ...paths.map((p) => ({ url: s.siteUrl + p })),
    ...posts.filter((p) => !p.seo?.noIndex).map((p) => ({ url: `${s.siteUrl}/blog/${p.slug}`, lastModified: p._updatedAt ?? p.date })),
  ]
}

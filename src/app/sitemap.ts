import type { MetadataRoute } from 'next'
import { getSite } from './cms'

export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSite()
  const { settings: s, works, caseStudies, posts, services } = site
  const pages: [string, string][] = [
    ['', 'home'], ['/work', 'workPage'], ['/motion', 'motion'], ['/character-design', 'characterDesign'],
    ['/about', 'about'], ['/faq', 'faq'], ['/contact', 'contact'], ['/blog', 'blog'],
  ]
  const live = <T extends { seo: { noIndex?: boolean } | null }>(xs: T[]) => xs.filter((x) => !x.seo?.noIndex)
  return [
    ...pages.map(([p, key]) => ({ url: s.siteUrl + p, lastModified: site[key]?._updatedAt })),
    ...live(services).map((x) => ({ url: `${s.siteUrl}/${x.slug}`, lastModified: x._updatedAt })),
    ...live([...caseStudies, ...works]).map((x) => ({ url: `${s.siteUrl}/work/${x.slug}`, lastModified: x._updatedAt })),
    ...live(posts).map((p) => ({ url: `${s.siteUrl}/blog/${p.slug}`, lastModified: p._updatedAt ?? p.date })),
  ]
}

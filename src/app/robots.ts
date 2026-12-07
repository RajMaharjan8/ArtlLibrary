import type { MetadataRoute } from 'next'
import { getSite } from './cms'

export const dynamic = 'force-static'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { settings: s } = await getSite()
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${s.siteUrl}/sitemap.xml` }
}

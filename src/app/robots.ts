import type { MetadataRoute } from 'next'
import { getSite } from './cms'

export const revalidate = 60

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { settings: s } = await getSite()
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${s.siteUrl}/sitemap.xml` }
}

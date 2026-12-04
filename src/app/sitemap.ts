import type { MetadataRoute } from 'next'
import { SITE, WORKS, slug } from './site'
import { POSTS } from './blog/posts'
import { PAGES } from './blog/BlogIndex'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/work', '/work/sweetfusion', '/motion', '/character-design', '/about', '/faq', '/contact', '/blog', ...WORKS.map(([, t]) => `/work/${slug(t)}`), ...POSTS.map((p) => `/blog/${p.slug}`), ...Array.from({ length: PAGES - 1 }, (_, i) => `/blog/page/${i + 2}`)]
  return paths.map((p) => ({ url: SITE + p }))
}

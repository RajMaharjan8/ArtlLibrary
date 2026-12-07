import type { Metadata } from 'next'
import BlogIndex from './BlogIndex'
import { getSite, meta } from '../cms'

export async function generateMetadata(): Promise<Metadata> {
  return { ...meta((await getSite()).blog.seo), alternates: { canonical: '/blog' } }
}

export default function Blog() {
  return <BlogIndex page={1} />
}

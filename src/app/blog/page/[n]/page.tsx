import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import BlogIndex, { pageCount, pageHref } from '../../BlogIndex'
import { getSite } from '../../../cms'

type Props = { params: Promise<{ n: string }> }

// page 1 lives at /blog, so only 2..PAGES are generated here
export const generateStaticParams = async () => Array.from({ length: Math.max((await pageCount()) - 1, 0) }, (_, i) => ({ n: String(i + 2) }))
export const dynamicParams = false

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = Number((await params).n)
  const { blog, settings: s } = await getSite()
  return {
    title: `${blog.kicker}, page ${n} | ${s.siteName}`,
    description: `Page ${n}: ${blog.seo?.description ?? ''}`,
    alternates: { canonical: pageHref(n) },
  }
}

export default async function BlogPage({ params }: Props) {
  const n = Number((await params).n)
  if (!(n >= 2 && n <= (await pageCount()))) notFound()
  return <BlogIndex page={n} />
}

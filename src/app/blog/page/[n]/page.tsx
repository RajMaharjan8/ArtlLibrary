import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import BlogIndex, { PAGES, pageHref } from '../../BlogIndex'

type Props = { params: Promise<{ n: string }> }

// page 1 lives at /blog, so only 2..PAGES are generated here
export const generateStaticParams = () => Array.from({ length: Math.max(PAGES - 1, 0) }, (_, i) => ({ n: String(i + 2) }))
export const dynamicParams = false

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = Number((await params).n)
  return {
    title: `Blog, page ${n} | Weebonomics, Digital Artist & Character Designer in Nepal`,
    description: `Page ${n} of notes on character design, cartoon illustration and digital art from Weebonomics.`,
    alternates: { canonical: pageHref(n) },
  }
}

export default async function BlogPage({ params }: Props) {
  const n = Number((await params).n)
  if (!(n >= 2 && n <= PAGES)) notFound()
  return <BlogIndex page={n} />
}

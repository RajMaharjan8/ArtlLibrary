import type { Metadata } from 'next'
import BlogIndex from './BlogIndex'

export const metadata: Metadata = {
  title: 'Blog | Weebonomics, Digital Artist & Character Designer in Nepal',
  description: 'Notes on character design, cartoon illustration and digital art from Weebonomics, a digital artist and character designer in Nepal.',
  alternates: { canonical: '/blog' },
}

export default function Blog() {
  return <BlogIndex page={1} />
}

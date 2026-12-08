import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Shell from '../../Shell'
import Rich from '../../Rich'
import { getSite, lines, meta, src } from '../../cms'
import Hire from '../../Hire'
import PostList from '../PostList'

type Props = { params: Promise<{ slug: string }> }
const find = async (p: Props['params']) => { const { slug } = await p; return (await getSite()).posts.find((x) => x.slug === slug) }
const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const dynamicParams = true // new CMS slugs render without a deploy
export const generateStaticParams = async () => (await getSite()).posts.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params)
  if (!p) return {}
  const { settings: s } = await getSite()
  const m = meta(p.seo, { title: `${p.title} | ${s.siteName}`, description: p.description, image: p.cover?.url })
  return { ...m, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { ...m.openGraph, type: 'article', publishedTime: p.date } }
}

export default async function Post({ params }: Props) {
  const p = await find(params)
  if (!p) notFound()
  const { posts, settings: s } = await getSite()
  const more = posts.filter((x) => x !== p).slice(0, 3)
  const url = `${s.siteUrl}/blog/${p.slug}`
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description,
      datePublished: p.date, dateModified: p._updatedAt, ...(p.cover && { image: p.cover.url }), url, mainEntityOfPage: url,
      ...(p.focusKeyword && { keywords: p.focusKeyword }),
      author: { '@type': 'Person', name: s.siteName, url: s.siteUrl, sameAs: [s.instagram, s.youtube, s.linkedin].filter(Boolean) },
    },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: s.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${s.siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: p.title, item: url },
    ] },
  ]
  return (
    <Shell>
      <article className="post">
        <header>
          <a href="/blog" className="kicker">← Blog</a>
          <h1>{p.title}</h1>
          <p className="lede">{p.description}</p>
          <div className="byline">
            <img src={src(s.avatar, 96)} alt="" />
            <span><b>{s.siteName}</b> · {s.byline}</span>
            <time dateTime={p.date}>{fmt(p.date)}</time>
          </div>
        </header>
        {p.cover && <div className="mat cover"><img src={src(p.cover, 1600)} alt={p.cover.alt || p.title} /></div>}
        <div className="prose"><Rich data={p.body} stages={lines(s.stageNames)} /></div>
        <Hire subject={`About: ${p.title}`} />
      </article>
      <section className="band">
        <span className="kicker">Keep reading</span>
        <PostList posts={more} />
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}

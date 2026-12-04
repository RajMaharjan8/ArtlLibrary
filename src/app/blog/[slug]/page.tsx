import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Shell from '../../Shell'
import { SITE, EMAIL } from '../../site'
import { POSTS } from '../posts'
import PostList from '../PostList'

type Props = { params: Promise<{ slug: string }> }
const find = async (p: Props['params']) => { const { slug } = await p; return POSTS.find((x) => x.slug === slug) }
const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params)
  if (!p) return {}
  return {
    title: `${p.title} | Weebonomics`,
    description: p.description,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: 'article', publishedTime: p.date, title: p.title, description: p.description, ...(p.cover && { images: p.cover }) },
  }
}

export default async function Post({ params }: Props) {
  const p = await find(params)
  if (!p) notFound()
  const more = POSTS.filter((x) => x !== p).slice(0, 3)
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description,
    datePublished: p.date, ...(p.cover && { image: SITE + p.cover }), url: `${SITE}/blog/${p.slug}`,
    author: { '@type': 'Person', name: 'Weebonomics', url: SITE },
  }
  return (
    <Shell>
      <article className="post">
        <header>
          <a href="/blog" className="kicker">← Blog</a>
          <h1>{p.title}</h1>
          <p className="lede">{p.description}</p>
          <div className="byline">
            <img src="/art/weebonomics.webp" alt="" />
            <span><b>Weebonomics</b> · Digital artist & character designer, Nepal</span>
            <time dateTime={p.date}>{fmt(p.date)}</time>
          </div>
        </header>
        {p.cover && <div className="mat cover"><img src={p.cover} alt={p.title} /></div>}
        <div className="prose">{p.body}</div>
        <aside className="author">
          <img src="/art/weebonomics.webp" alt="" />
          <div>
            <b>Weebonomics</b>
            <p>Digital artist, character designer and cartoonist in Nepal. Open for freelance character design, illustration and 2D animation.</p>
            <div className="ctas">
              <a className="btn solid" href={`mailto:${EMAIL}`}>Email me</a>
              <a className="btn ink" href="/character-design">Character design →</a>
            </div>
          </div>
        </aside>
      </article>
      <section className="band">
        <span className="kicker">Keep reading</span>
        <PostList posts={more} />
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Shell from '../Shell'
import Rich from '../Rich'
import Hire from '../Hire'
import { getSite, lines, meta, src, type Img } from '../cms'
import { Buttons, rich } from '../ui'

// service pages (DatoCMS "Service page" model): /comic-artist, /mascot-design, ...
type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = true // new CMS slugs render without a deploy
export const generateStaticParams = async () => (await getSite()).services.map((s) => ({ slug: s.slug }))
const find = async (p: Props['params']) => { const { slug } = await p; return (await getSite()).services.find((x) => x.slug === slug) }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params)
  if (!p) return {}
  return { ...meta(p.seo, { title: p.title, description: p.lede }), alternates: { canonical: `/${p.slug}` } }
}

export default async function Service({ params }: Props) {
  const p = await find(params)
  if (!p) notFound()
  const { settings: s } = await getSite()
  const url = `${s.siteUrl}/${p.slug}`
  const qa: { id: string; question: string; answer: string }[] = p.faqs ?? []
  // a gallery of only tall artwork (e.g. phone case designs) gets full-bleed rounded cards instead of square white mats
  const allTall = p.gallery?.length > 0 && p.gallery.every((im: Img) => im?.width && im?.height && im.height > im.width * 1.3)
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Service', name: p.seo?.title || p.title, serviceType: p.title,
      description: p.seo?.description || p.lede, url, areaServed: 'Worldwide',
      provider: { '@type': 'Person', name: s.siteName, url: s.siteUrl, address: { '@type': 'PostalAddress', addressCountry: 'NP' } },
    },
    ...(qa.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }] : []),
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: s.siteUrl }, { '@type': 'ListItem', position: 2, name: p.title, item: url }] },
  ]
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">{p.kicker}</span>
        <h1>{rich(p.heading)}</h1>
        <p className="lede">{rich(p.lede)}</p>
        <Buttons items={p.ctas} />
      </header>

      {p.gallery?.length > 0 && (
        <section className="band">
          <span className="kicker">{p.galleryKicker}</span>
          <h2>{rich(p.galleryHeading)}</h2>
          <div className="grid">
            {p.gallery.map((im: Img) => (
              <figure key={im!.url} className={allTall ? 'card tall' : 'card'}>
                <div className="mat"><img src={src(im, 900)} alt={im!.alt ?? ''} loading="lazy" /></div>
                {im!.alt && <figcaption>{im!.alt}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      <article className="post"><div className="prose"><Rich data={p.body} stages={lines(s.stageNames)} /></div></article>

      {qa.length > 0 && (
        <section className="band qa-band">
          <div>
            <span className="kicker">{p.faqKicker}</span>
            <h2>{rich(p.faqHeading)}</h2>
          </div>
          <div className="qa">
            {qa.map((f, i) => (
              <details key={f.id} open={i === 0}>
                <summary>{f.question}<span className="pm" aria-hidden="true" /></summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <Hire subject={`${p.title} project`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}

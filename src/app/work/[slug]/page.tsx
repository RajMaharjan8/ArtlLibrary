import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Shell from '../../Shell'
import Rich from '../../Rich'
import { getSite, lines, meta, src, type CaseStudy, type Site } from '../../cms'
import { rich } from '../../ui'

// /work/<slug> serves both illustrations (Work model) and client case studies (Case study model)
type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = true // new CMS slugs render without a deploy
export async function generateStaticParams() {
  const { works, caseStudies } = await getSite()
  return [...works, ...caseStudies].map((x) => ({ slug: x.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { works, caseStudies, settings: s } = await getSite()
  const w = works.find((x) => x.slug === slug)
  const c = caseStudies.find((x) => x.slug === slug)
  const x = w ?? c
  if (!x) return {}
  return {
    ...meta(x.seo, w
      ? { title: `${w.title}: Cartoon Illustration & Character Design | ${s.siteName}`, description: w.story, image: w.colour?.url }
      : { title: `${c!.title} case study | ${s.siteName}`, description: c!.lede, image: c!.cover?.url }),
    alternates: { canonical: `/work/${slug}` },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const site = await getSite()
  const c = site.caseStudies.find((x) => x.slug === slug)
  if (c) return <Case c={c} site={site} />
  const i = site.works.findIndex((x) => x.slug === slug)
  if (i < 0) notFound()
  return <Piece i={i} site={site} />
}

function Piece({ i, site }: { i: number; site: Site }) {
  const { works, caseStudies, settings: s } = site
  const w = works[i]
  const prev = works[(i + works.length - 1) % works.length]
  const next = works[(i + 1) % works.length]
  const stages = lines(s.stageNames)
  const notes = lines(s.stageNotes)
  return (
    <Shell>
      <header className="piece-head">
        <div className="piece-info">
          <a href="/work" className="kicker">← Work</a>
          <span className="kicker">Illustration · No. 0{i + 1} of 0{works.length}</span>
          <h1>{w.title}</h1>
          <p className="lede">{w.story}</p>
          <dl className="piece-meta">
            <div><dt>Type</dt><dd>Cartoon illustration</dd></div>
            <div><dt>Artist</dt><dd>{s.siteName}, Nepal</dd></div>
          </dl>
          <nav className="piece-nav" aria-label="More pieces">
            <a href={`/work/${prev.slug}`}>← {prev.title}</a>
            <a href={`/work/${next.slug}`}>{next.title} →</a>
          </nav>
        </div>
        <figure className="mat piece-art"><img src={src(w.colour, 1400)} alt={w.colour?.alt || `${w.title}, cartoon illustration by ${s.siteName}`} /></figure>
      </header>

      <section className="band">
        <span className="kicker">Process</span>
        <h2>From sketch <em>to colour.</em></h2>
        <ol className="process">
          {[w.sketch, w.linework, w.colour].map((im, n) => (
            <li key={n}>
              <div className="mat"><img src={src(im, 900)} alt={`${w.title}, ${stages[n]?.toLowerCase()} stage`} loading="lazy" /></div>
              <span className="n">0{n + 1}</span>
              <h3>{stages[n]}</h3>
              <p>{notes[n]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="band">
        <span className="kicker">More work</span>
        <div className="more-row">
          {caseStudies.map((c) => (
            <a key={c.id} href={`/work/${c.slug}`} className="card">
              <div className="mat tint"><img src={src(c.cover, 600)} alt="" loading="lazy" /></div>
              <h3>{c.title} <span>→</span></h3>
              <p>Client work</p>
            </a>
          ))}
          {works.filter((x) => x !== w).map((x) => (
            <a key={x.id} href={`/work/${x.slug}`} className="card">
              <div className="mat"><img src={src(x.colour, 600)} alt="" loading="lazy" /></div>
              <h3>{x.title} <span>→</span></h3>
            </a>
          ))}
        </div>
      </section>
    </Shell>
  )
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function Case({ c, site }: { c: CaseStudy; site: Site }) {
  const { settings: s } = site
  const url = `${s.siteUrl}/work/${c.slug}`
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: c.seo?.title || c.title,
    description: c.seo?.description || c.lede,
    image: c.cover?.url,
    url,
    genre: lines(c.genres),
    creator: { '@type': 'Person', name: s.siteName, url: s.siteUrl },
    ...(c.clientName && { sourceOrganization: { '@type': 'LocalBusiness', name: c.clientName, address: { '@type': 'PostalAddress', addressLocality: c.clientLocation, addressCountry: 'NP' } } }),
  }
  // only the first text block gets the highlighted "answer" paragraph
  const firstText = c.body.find((b: any) => b.__typename === 'TextBlockRecord')?.id
  return (
    <Shell>
      <header className="case-head">
        <span className="kicker">{c.kicker}</span>
        <h1>{rich(c.heading)}</h1>
        <p className="lede">{c.lede}</p>
        <dl className="facts">
          {lines(c.facts).map((f) => {
            const [k, ...v] = f.split(':')
            return <div key={f}><dt>{k.trim()}</dt><dd>{v.join(':').trim()}</dd></div>
          })}
        </dl>
      </header>

      <figure className="case-hero"><img src={src(c.cover, 2000)} alt={c.cover?.alt ?? ''} /></figure>

      {c.body.map((b: any) => {
        switch (b.__typename) {
          case 'TextBlockRecord':
            return <article key={b.id} className="prose case-body"><Rich data={b.text} answer={b.id === firstText} /></article>
          case 'ImagePairBlockRecord':
            return (
              <div key={b.id} className="case-pair">
                <figure><div className="mat"><img src={src(b.imageA, 1000)} alt={b.imageA?.alt ?? ''} loading="lazy" /></div><figcaption><b>{b.labelA}</b> {b.captionA}</figcaption></figure>
                <figure><div className={`mat${b.tintB ? ' tint' : ''}`}><img src={src(b.imageB, 1000)} alt={b.imageB?.alt ?? ''} loading="lazy" /></div><figcaption><b>{b.labelB}</b> {b.captionB}</figcaption></figure>
              </div>
            )
          case 'ImageBlockRecord':
            return <figure key={b.id} className="case-logo"><img src={src(b.image, 800)} alt={b.image?.alt ?? ''} loading="lazy" />{b.caption && <figcaption>{b.caption}</figcaption>}</figure>
          default:
            return null
        }
      })}

      {c.note && <article className="prose case-body"><p className="note">{c.note}</p></article>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}

import type { Metadata } from 'next'
import Shell from '../Shell'
import { getSite, meta, src } from '../cms'
import { rich } from '../ui'

export async function generateMetadata(): Promise<Metadata> {
  return { ...meta((await getSite()).workPage.seo), alternates: { canonical: '/work' } }
}

export default async function Work() {
  const { workPage: p, works, caseStudies, settings: s } = await getSite()
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">{p.kicker}</span>
        <h1>{rich(p.heading)}</h1>
        <p className="lede">{rich(p.lede)}</p>
      </header>
      {caseStudies.map((c) => (
        <a key={c.id} href={`/work/${c.slug}`} className="client-card">
          <div className="mat tint"><img src={src(c.cover, 1000)} alt={c.cover?.alt ?? ''} /></div>
          <div>
            <span className="kicker">{c.cardKicker}</span>
            <h2>{rich(c.cardHeading)}</h2>
            <p>{c.cardText}</p>
            <span className="more">Read the case study →</span>
          </div>
        </a>
      ))}
      <span className="kicker">{p.illustrationKicker}</span>
      <div className="grid work-grid">
        {works.map((w, i) => (
          <a key={w.id} href={`/work/${w.slug}`} className="card">
            <div className="mat"><img src={src(w.colour, 800)} alt={`${w.title}, cartoon illustration by ${s.siteName}`} loading={i < 3 ? undefined : 'lazy'} /></div>
            <h3>{w.title} <span>→</span></h3>
            <p>{w.story}</p>
          </a>
        ))}
      </div>
      <p className="nextlink">{rich(p.footnote)}</p>
    </Shell>
  )
}

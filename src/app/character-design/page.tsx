import type { Metadata } from 'next'
import Shell from '../Shell'
import { getSite, lines, meta, src } from '../cms'
import { Buttons, rich } from '../ui'
import ClientFeature from '../ClientFeature'

export async function generateMetadata(): Promise<Metadata> {
  return { ...meta((await getSite()).characterDesign.seo), alternates: { canonical: '/character-design' } }
}

export default async function CharacterDesign() {
  const { characterDesign: p, settings: s, works } = await getSite()
  const qa: { id: string; question: string; answer: string }[] = p.faqs ?? []
  // banner wall: the banner images split into 3 drifting columns
  const tiles: { url: string }[] = p.tiles ?? []
  const per = Math.ceil(tiles.length / 3)
  const cols = [0, 1, 2].map((c) => tiles.slice(c * per, (c + 1) * per))
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qa.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  }
  return (
    <Shell>
      <header className="cd-banner">
        <div className="cd-copy">
          <span className="kicker">{p.kicker}</span>
          <h1>{rich(p.heading)}</h1>
          <p className="lede">{rich(p.lede)}</p>
          <Buttons items={p.ctas} />
        </div>
        <div className="tiles" aria-hidden="true">
          <div className="tilt">
            {cols.map((col, c) => (
              <div className="strip" key={c}>
                {[...col, ...col].map((t, i) => <img key={i} src={src(t, 500)} alt="" />)}
              </div>
            ))}
          </div>
        </div>
      </header>

      <ClientFeature />

      <section className="band skills-band">
        <div className="cols">
          <div><h4>What I do</h4><ul>{lines(s.disciplines).map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div><h4>Tools</h4><ul>{lines(s.software).map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </section>

      <section className="band">
        <span className="kicker">{p.workKicker}</span>
        <h2>{rich(p.workHeading)}</h2>
        <div className="grid">
          {works.map((w) => (
            <a key={w.id} href={`/work/${w.slug}`} className="card">
              <div className="mat"><img src={src(w.colour, 800)} alt={`${w.title}, cartoon character illustration by ${s.siteName}`} loading="lazy" /></div>
              <h3>{w.title} <span>→</span></h3>
              <p>{w.story}</p>
            </a>
          ))}
        </div>
      </section>

      {qa.length > 0 && (
        <section className="band qa-band">
          <div>
            <span className="kicker">{p.faqKicker}</span>
            <h2>{rich(p.faqHeading)}</h2>
          </div>
          <div className="qa">
            {qa.map((f) => (
              <details key={f.id}>
                <summary>{f.question}<span className="pm" aria-hidden="true" /></summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}

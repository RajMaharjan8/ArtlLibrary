import type { Metadata } from 'next'
import Shell from '../Shell'
import { getSite, lines, meta, src } from '../cms'
import { Buttons, rich } from '../ui'
import ClientFeature from '../ClientFeature'

export async function generateMetadata(): Promise<Metadata> {
  return { ...meta((await getSite()).about.seo), alternates: { canonical: '/about' } }
}

export default async function About() {
  const { about: p, settings: s } = await getSite()
  return (
    <Shell>
      <header className="about-head">
        <img src={src(s.avatar, 600)} alt={`${s.siteName} avatar`} />
        <div>
          <span className="kicker">{p.kicker}</span>
          <h1>{rich(p.heading)}</h1>
          <p className="lede">{rich(p.lede)}</p>
        </div>
      </header>

      <ClientFeature />

      <section className="band skills-band">
        <div className="cols">
          <div><h4>Disciplines</h4><ul>{lines(s.disciplines).map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div><h4>Software</h4><ul>{lines(s.software).map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </section>

      <section className="band">
        <span className="kicker">{p.elsewhereKicker}</span>
        <h2>{rich(p.elsewhereHeading)}</h2>
        <Buttons items={p.ctas} />
      </section>
    </Shell>
  )
}

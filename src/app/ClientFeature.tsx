import { getSite, src } from './cms'
import { rich } from './ui'

// featured case study teaser (Site settings → Featured case study), shown on home, character design and about pages
export default async function ClientFeature() {
  const { settings: s, caseStudies } = await getSite()
  const c = caseStudies.find((x) => x.slug === s.featuredCaseStudy?.slug)
  if (!c) return null
  return (
    <section className="band feature">
      <a href={`/work/${c.slug}`} className="mat tint"><img src={src(c.cover, 1000)} alt={c.cover?.alt ?? ''} loading="lazy" /></a>
      <div>
        <span className="kicker">Client work</span>
        <h2>{rich(c.teaserHeading)}</h2>
        <p>{c.teaserText}</p>
        <a href={`/work/${c.slug}`} className="more">Read the {c.title} case study →</a>
      </div>
    </section>
  )
}

import type { Metadata } from 'next'
import Shell from '../Shell'
import { CRAFT, SOFTWARE, WORKS, EMAIL, PHONE, slug } from '../site'
import ClientFeature from '../ClientFeature'

const title = 'Character Designer & Character Artist in Nepal | Weebonomics'
const description = 'Weebonomics is a character designer and character artist in Nepal: cartoon characters, brand illustration and logos, usually finished in under a week. Email or WhatsApp to hire.'

export const metadata: Metadata = { title, description, alternates: { canonical: '/character-design' }, openGraph: { title, description, images: '/journey/ponyo-3.webp' } }

// banner wall: 3 drifting columns of finished pieces from /public/art
const TILES = [
  ['ponyo', 'gojo-croissant', 'spongebob', 'marshmello'],
  ['how-i-code', 'pikachu-shinchan', 'apothecary-nap', 'hotdog-crew'],
  ['finn-brushing', 'sukuna', 'kitchen-drama', 'asl-brothers'],
]

const QA: [string, string][] = [
  ['Who is a character designer in Nepal I can hire?', 'Weebonomics is a freelance character designer and digital artist based in Nepal, working in a playful cartoon style.'],
  ['Can you draw a character for my shop?', 'Yes. For SweetFusion I drew Chopper into a brand illustration, agreed on a rough first, and the shop now uses it. They later asked me for their logo too.'],
  ['How long does character design take?', 'Most illustrations are finished in under a week, from first sketch to final colour.'],
  ['Which software is used?', `${SOFTWARE.slice(0, 3).join(', ')} for illustration, and ${SOFTWARE[3]} for 2D animation.`],
  ['How do I get in touch?', `Email ${EMAIL} or WhatsApp ${PHONE}.`],
]
const ld = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: QA.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
}

export default function CharacterDesign() {
  return (
    <Shell>
      <header className="cd-banner">
        <div className="cd-copy">
          <span className="kicker">Character designer · Character artist · Nepal</span>
          <h1>Character designer <em>in Nepal.</em></h1>
          <p className="lede">Playful, expressive cartoon characters, brand illustration and logos, designed and drawn by Weebonomics, a digital artist in Nepal. Most pieces are finished in under a week.</p>
          <div className="ctas">
            <a className="btn solid" href={`mailto:${EMAIL}`}>Start a project ↗</a>
            <a className="btn light" href={`https://wa.me/${PHONE.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>
          </div>
        </div>
        <div className="tiles" aria-hidden="true">
          <div className="tilt">
            {TILES.map((col, c) => (
              <div className="strip" key={c}>
                {[...col, ...col].map((f, i) => <img key={i} src={`/art/${f}.webp`} alt="" />)}
              </div>
            ))}
          </div>
        </div>
      </header>

      <ClientFeature />


      <section className="band skills-band">
        <div className="cols">
          <div><h4>What I do</h4><ul>{CRAFT.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <div><h4>Tools</h4><ul>{SOFTWARE.map((s) => <li key={s}>{s}</li>)}</ul></div>
        </div>
      </section>

      <section className="band">
        <span className="kicker">Selected work</span>
        <h2>Characters I've <em>drawn.</em></h2>
        <div className="grid">
          {WORKS.map(([file, t, story]) => (
            <a key={file} href={`/work/${slug(t)}`} className="card">
              <div className="mat"><img src={`/journey/${file}-3.webp`} alt={`${t}, cartoon character illustration by Weebonomics`} loading="lazy" /></div>
              <h3>{t} <span>→</span></h3>
              <p>{story}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="band qa-band">
        <div>
          <span className="kicker">Questions</span>
          <h2>Before we <em>start.</em></h2>
        </div>
        <div className="qa">
          {QA.map(([q, a]) => (
            <details key={q}>
              <summary>{q}<span className="pm" aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </Shell>
  )
}

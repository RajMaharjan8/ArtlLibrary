import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Shell from '../../Shell'
import { STAGES, WORKS, slug } from '../../site'

type Props = { params: Promise<{ slug: string }> }
const find = (s: string) => WORKS.findIndex(([, title]) => slug(title) === s)

export const generateStaticParams = () => WORKS.map(([, title]) => ({ slug: slug(title) }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = WORKS[find((await params).slug)]
  if (!w) return {}
  const [file, title, story] = w
  return {
    title: `${title}: Cartoon Illustration & Character Design | Weebonomics`,
    description: `${story} Cartoon illustration by Weebonomics, digital artist and character designer in Nepal.`,
    alternates: { canonical: `/work/${slug(title)}` },
    openGraph: { images: `/journey/${file}-3.webp` },
  }
}

const STEP_NOTES = ['Loose shapes for pose and expression.', 'Clean lines over the approved sketch.', 'Final colour and finish.']

export default async function Work({ params }: Props) {
  const i = find((await params).slug)
  if (i < 0) notFound()
  const [file, title, story] = WORKS[i]
  const prev = WORKS[(i + WORKS.length - 1) % WORKS.length][1]
  const next = WORKS[(i + 1) % WORKS.length][1]
  const others = WORKS.filter((_, n) => n !== i)
  return (
    <Shell>
      <header className="piece-head">
        <div className="piece-info">
          <a href="/work" className="kicker">← Work</a>
          <span className="kicker">Illustration · No. 0{i + 1} of 0{WORKS.length}</span>
          <h1>{title}</h1>
          <p className="lede">{story}</p>
          <dl className="piece-meta">
            <div><dt>Type</dt><dd>Cartoon illustration</dd></div>
            <div><dt>Artist</dt><dd>Weebonomics, Nepal</dd></div>
          </dl>
          <nav className="piece-nav" aria-label="More pieces">
            <a href={`/work/${slug(prev)}`}>← {prev}</a>
            <a href={`/work/${slug(next)}`}>{next} →</a>
          </nav>
        </div>
        <figure className="mat piece-art"><img src={`/journey/${file}-3.webp`} alt={`${title}, cartoon illustration by Weebonomics`} /></figure>
      </header>

      <section className="band">
        <span className="kicker">Process</span>
        <h2>From sketch <em>to colour.</em></h2>
        <ol className="process">
          {STAGES.map((s, n) => (
            <li key={s}>
              <div className="mat"><img src={`/journey/${file}-${n + 1}.webp`} alt={`${title}, ${s.toLowerCase()} stage`} loading="lazy" /></div>
              <span className="n">0{n + 1}</span>
              <h3>{s}</h3>
              <p>{STEP_NOTES[n]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="band">
        <span className="kicker">More work</span>
        <div className="more-row">
          <a href="/work/sweetfusion" className="card">
            <div className="mat tint"><img src="/clients/sweetfusion/final-full.webp" alt="" loading="lazy" /></div>
            <h3>SweetFusion <span>→</span></h3>
            <p>Client work</p>
          </a>
          {others.map(([f, t]) => (
            <a key={f} href={`/work/${slug(t)}`} className="card">
              <div className="mat"><img src={`/journey/${f}-3.webp`} alt="" loading="lazy" /></div>
              <h3>{t} <span>→</span></h3>
            </a>
          ))}
        </div>
      </section>
    </Shell>
  )
}

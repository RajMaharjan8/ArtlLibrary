import type { Metadata } from 'next'
import Shell from '../Shell'
import { getSite, meta, src } from '../cms'
import { rich } from '../ui'

export async function generateMetadata(): Promise<Metadata> {
  return { ...meta((await getSite()).motion.seo), alternates: { canonical: '/motion' } }
}

export default async function Motion() {
  const { motion: p, clips } = await getSite()
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">{p.kicker}</span>
        <h1>{rich(p.heading)}</h1>
        <p className="lede">{rich(p.lede)}</p>
      </header>
      <div className="clips">
        {clips.map((c: { title: string; length: string; video: { url: string }; poster: { url: string } }, i: number) => (
          <figure key={c.title}>
            <video src={c.video?.url} poster={src(c.poster)} controls loop playsInline preload="none" />
            <figcaption><b>0{i + 1}</b> {c.title} <span>{c.length}</span></figcaption>
          </figure>
        ))}
      </div>
    </Shell>
  )
}

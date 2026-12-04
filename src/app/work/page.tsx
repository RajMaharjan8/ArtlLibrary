import type { Metadata } from 'next'
import Shell from '../Shell'
import { WORKS, slug } from '../site'

export const metadata: Metadata = {
  title: 'Work | Cartoon Illustration & Character Art by Weebonomics',
  description: 'Cartoon illustration and character art by Weebonomics, a digital artist and character designer in Nepal. Includes the SweetFusion brand illustration.',
  alternates: { canonical: '/work' },
}

export default function Work() {
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">Work</span>
        <h1>Cartoon illustration <em>& character art.</em></h1>
        <p className="lede">Client work, character art and cartoon illustration.</p>
      </header>
      <a href="/work/sweetfusion" className="client-card">
        <div className="mat tint"><img src="/clients/sweetfusion/final-full.webp" alt="SweetFusion brand illustration by Weebonomics" /></div>
        <div>
          <span className="kicker">Client work · Character design</span>
          <h2>SweetFusion <em>brand illustration.</em></h2>
          <p>A cute Chopper illustration, from the rough we agreed on to the final the shop now uses. Plus their logo.</p>
          <span className="more">Read the case study →</span>
        </div>
      </a>
      <span className="kicker">Illustration</span>
      <div className="grid work-grid">
        {WORKS.map(([file, t, story], i) => (
          <a key={file} href={`/work/${slug(t)}`} className="card">
            <div className="mat"><img src={`/journey/${file}-3.webp`} alt={`${t}, cartoon illustration by Weebonomics`} loading={i < 3 ? undefined : 'lazy'} /></div>
            <h3>{t} <span>→</span></h3>
            <p>{story}</p>
          </a>
        ))}
      </div>
      <p className="nextlink">Animation lives on the <a href="/motion">Motion</a> page. Fan art characters belong to their respective owners.</p>
    </Shell>
  )
}

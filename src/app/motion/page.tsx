import type { Metadata } from 'next'
import Shell from '../Shell'
import { CLIPS } from '../site'

export const metadata: Metadata = {
  title: 'Motion | 2D Character Animation by Weebonomics',
  description: 'Short 2D character animation loops by Weebonomics, a digital artist and character designer in Nepal, animated in Toon Boom.',
  alternates: { canonical: '/motion' },
}

export default function Motion() {
  return (
    <Shell>
      <header className="blog-head">
        <span className="kicker">Motion</span>
        <h1>And sometimes, <em>it moves.</em></h1>
        <p className="lede">Short character loops animated in Toon Boom.</p>
      </header>
      <div className="clips">
        {CLIPS.map(([f, t, len], i) => (
          <figure key={f}>
            <video src={`/motion/${f}.mp4`} poster={`/motion/${f}.jpg`} controls loop playsInline preload="none" />
            <figcaption><b>0{i + 1}</b> {t} <span>{len}</span></figcaption>
          </figure>
        ))}
      </div>
    </Shell>
  )
}

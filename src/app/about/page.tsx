import type { Metadata } from 'next'
import Shell from '../Shell'
import { CRAFT, SOFTWARE, INSTA, YOUTUBE } from '../site'
import ClientFeature from '../ClientFeature'

export const metadata: Metadata = {
  title: 'About Weebonomics | Digital Artist & Character Designer in Nepal',
  description: 'Weebonomics is a digital artist, character designer and cartoonist based in Nepal, making cartoon illustration, character art, concept art and 2D animation.',
  alternates: { canonical: '/about' },
}

export default function About() {
  return (
    <Shell>
      <header className="about-head">
        <img src="/art/weebonomics.webp" alt="Weebonomics avatar" />
        <div>
          <span className="kicker">About</span>
          <h1>Digital artist <em>& character designer.</em></h1>
          <p className="lede">I'm Weebonomics, a digital artist, character designer and cartoonist based in Nepal. I make playful, expressive cartoon illustration, character art, brand illustration, logos, concept art and 2D animation, and I'm open to freelance work.</p>
        </div>
      </header>

      <ClientFeature />


      <section className="band skills-band">
        <div className="cols">
          <div><h4>Disciplines</h4><ul>{CRAFT.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <div><h4>Software</h4><ul>{SOFTWARE.map((s) => <li key={s}>{s}</li>)}</ul></div>
        </div>
      </section>

      <section className="band">
        <span className="kicker">Elsewhere</span>
        <h2>New work goes up <em>here first.</em></h2>
        <div className="ctas">
          <a className="btn ink" href={INSTA} target="_blank" rel="noreferrer">Instagram ↗</a>
          <a className="btn ink" href={YOUTUBE} target="_blank" rel="noreferrer">YouTube ↗</a>
        </div>
      </section>
    </Shell>
  )
}

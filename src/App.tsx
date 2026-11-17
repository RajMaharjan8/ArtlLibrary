import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Edit these
const INSTA = 'https://www.instagram.com/weebonomics101/'
const EMAIL = 'rajm48952@gmail.com'
const PHONE = '+977 9761754285'

const HERO_PIECE = 'code' // which /journey/<name>-1..3.webp plays in the hero
const NAV: [href: string, label: string][] = [['#journey', 'Journey'], ['#craft', 'Craft'], ['#contact', 'Contact']]

const STAGES = ['Sketch', 'Linework', 'Colour']
const WORKS: [file: string, title: string, story: string][] = [
  ['ponyo', 'Ponyo in a Bowl', 'A tiny fish with very big feelings. It began as loose gesture shapes to find the squish of her pose.'],
  ['sponge', 'Gone Fishing', 'A lazy afternoon on the dock. Lots of props, so the rough stage was all about composition.'],
  ['hattori', 'Shinchan & Hattori', 'A visual gag between two friends: timing and expression first, details later.'],
  ['code', 'How I Code', 'One lazy paw on Enter, then straight back to the nap. A two-beat gag about how coding really feels.'],
  ['finn', 'Finn & Jake', 'Morning routine, Adventure Time style. Stretchy Jake meant a lot of thinking about form and flow.'],
]
const SOFTWARE = ['Photoshop', 'FireAlpaca', 'Illustrator', 'Toon Boom']
const CRAFT = ['Concept Art', 'Anatomy', 'Sketching', 'Character Design', '2D Animation']

export default function App() {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.nav', { y: -30, opacity: 0, duration: 0.8, ease: 'power3.out' })
      gsap.from('.intro > *', { y: 40, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out' })
      gsap.from('.showcase', { y: 60, opacity: 0, duration: 1.3, delay: 0.25, ease: 'power3.out' })

      // hero piece plays its own journey on loop: sketch → linework → colour
      const [, line, colour] = gsap.utils.toArray<HTMLElement>('.layers img')
      const steps = gsap.utils.toArray<HTMLElement>('.steps li')
      const mark = (i: number) => () => steps.forEach((s, j) => s.classList.toggle('on', i === j))
      const hidden = 'inset(0 100% 0 0)'
      gsap.set([line, colour], { clipPath: hidden })
      mark(0)()
      gsap.timeline({ repeat: -1, delay: 0.3 })
        .set([line, colour], { clipPath: hidden, opacity: 1 }).call(mark(0))
        .to(line, { clipPath: 'inset(0 0% 0 0)', duration: 0.8, ease: 'power2.inOut', delay: 0.4 }).call(mark(1))
        .to(colour, { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power2.inOut', delay: 0.9 }).call(mark(2))
        .to([line, colour], { opacity: 0, duration: 0.5, delay: 4 })

      // hero art eases back as you scroll away
      gsap.to('.showcase', { yPercent: -12, scale: 0.94, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) =>
        gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }),
      )
    }, root)

    // horizontal gallery: desktop only, phones get native swipe rows
    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      const track = root.current!.querySelector<HTMLElement>('.track')!
      const dist = () => track.scrollWidth - innerWidth
      const st = { trigger: '.journey', start: 'top top', end: () => `+=${dist()}`, invalidateOnRefresh: true }

      const slide = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { ...st, pin: true, scrub: 1 } })
      gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { ...st, scrub: true } })

      gsap.utils.toArray<HTMLElement>('.plate').forEach((p) =>
        gsap.from(p.children, {
          y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 75%', toggleActions: 'play none none reverse' },
        }),
      )
      gsap.utils.toArray<HTMLElement>('.art').forEach((f) => {
        const ct = { trigger: f, containerAnimation: slide, scrub: true }
        gsap.from(f.querySelector('img'), { clipPath: 'inset(0 100% 0 0)', scale: 1.15, ease: 'power2.out', scrollTrigger: { ...ct, start: 'left 95%', end: 'left 45%' } })
        gsap.from(f.querySelector('figcaption'), { opacity: 0, x: 30, scrollTrigger: { ...ct, start: 'left 70%', end: 'left 45%' } })
      })
    }, root)

    return () => mm.revert()
  }, [])

  return (
    <div ref={root}>
      <nav className="nav">
        <a href="#top" className="brand">
          <img src="/art/weebonomics.webp" alt="" />
          Weebonomics
        </a>
        <ul>{NAV.map(([h, l]) => <li key={h}><a href={h}>{l}</a></li>)}</ul>
        <a href="#contact" className="talk">Let's talk</a>
      </nav>

      <header className="hero" id="top">
        <div className="intro">
          <span className="kicker">Illustrator & 2D Animator</span>
          <h1>From a scribble<br /><em>to a story.</em></h1>
          <p>Every piece I make takes the same journey: a messy sketch, careful linework, then colour. Scroll to walk through it.</p>
          <a href="#journey" className="hint">Start the journey ↓</a>
        </div>
        <figure className="showcase">
          <div className="layers">
            {STAGES.map((s, i) => (
              <img key={s} src={`/journey/${HERO_PIECE}-${i + 1}.webp`} alt={i === 2 ? 'How I Code, finished illustration' : ''} />
            ))}
          </div>
          <ol className="steps">{STAGES.map((s, i) => <li key={s} className={i === 2 ? 'on' : ''}><b>0{i + 1}</b> {s}</li>)}</ol>
        </figure>
      </header>

      <section className="journey" id="journey">
        <div className="track">
          <div className="lead">
            <span className="kicker">The Journey</span>
            <h2>Three stages,<br />five pieces.</h2>
            <ol>{STAGES.map((s) => <li key={s}>{s}</li>)}</ol>
          </div>

          {WORKS.map(([file, title, story], n) => (
            <article className="chapter" key={file}>
              <div className="plate">
                <span className="kicker">No. 0{n + 1}</span>
                <h3>{title}</h3>
                <p>{story}</p>
              </div>
              <div className="stages">
                {STAGES.map((s, i) => (
                  <figure className="art" key={s}>
                    <div className="mat"><img src={`/journey/${file}-${i + 1}.webp`} alt={`${title}, ${s.toLowerCase()} stage`} loading="lazy" /></div>
                    <figcaption><b>0{i + 1}</b> {s}</figcaption>
                  </figure>
                ))}
              </div>
            </article>
          ))}

          <div className="lead end">
            <h2><em>Fin.</em></h2>
            <p>More on Instagram.</p>
          </div>
        </div>
        <div className="progress" aria-hidden="true"><i /></div>
      </section>

      <section className="skills" id="craft">
        <span className="kicker reveal">Craft</span>
        <h2 className="reveal">What goes into the work</h2>
        <div className="cols">
          <div className="reveal">
            <h4>Software</h4>
            <ul>{SOFTWARE.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
          <div className="reveal">
            <h4>Disciplines</h4>
            <ul>{CRAFT.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
      </section>

      <footer className="contact" id="contact">
        <h2 className="reveal">Let's make<br /><em>something together.</em></h2>
        <p className="reveal">Open for freelance illustration, concept art, character design & animation.</p>
        <dl className="reach reveal">
          <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          <div><dt>Phone</dt><dd><a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a></dd></div>
          <div><dt>Instagram</dt><dd><a href={INSTA} target="_blank" rel="noreferrer">@weebonomics101 ↗</a></dd></div>
        </dl>
        <div className="ctas reveal">
          <a className="btn solid" href={`mailto:${EMAIL}`}>Email me</a>
          <a className="btn" href={`https://wa.me/${PHONE.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>
        </div>
        <small>© 2026 Weebonomics · Fan art characters belong to their respective owners.</small>
      </footer>
    </div>
  )
}

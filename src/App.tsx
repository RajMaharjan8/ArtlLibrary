import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Edit these
const INSTA = 'https://www.instagram.com/weebonomics101/'
const YOUTUBE = 'https://www.youtube.com/@weebonomics_101'
const EMAIL = 'rajm48952@gmail.com'
const PHONE = '+977 9761754285'

const HERO_PIECE = 'code' // which /journey/<name>-1..3.webp plays in the hero
const NAV: [href: string, label: string][] = [['#journey', 'Journey'], ['#motion', 'Motion'], ['#craft', 'Craft'], ['#faq', 'FAQ'], ['#contact', 'Contact']]

// [video file in /motion (with matching .jpg poster), title, length]
const CLIPS: [file: string, title: string, length: string][] = [
  ['quaso', 'Quaso', '0:21'],
  ['apothecary-diaries', 'The Apothecary Diaries', '0:13'],
]

const icon = (d: React.ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const Insta = () => icon(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></>)
const YouTube = () => icon(<><rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" /></>)
const Mail = () => icon(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>)
const Phone = () => icon(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />)
const SOCIALS: [href: string, label: string, Icon: () => React.ReactNode][] = [
  [INSTA, 'Instagram', Insta],
  [YOUTUBE, 'YouTube', YouTube],
]
const Socials = () => (
  <div className="socials">
    {SOCIALS.map(([h, l, I]) => <a key={l} href={h} target="_blank" rel="noreferrer" aria-label={l} title={l}><I /></a>)}
  </div>
)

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
const FAQS: [q: string, a: string][] = [
  ['What kind of work do you do?', 'Illustration, character design, concept art and 2D animation, mostly in a playful, expressive cartoon style.'],
  ['What does your process look like?', 'Every piece goes sketch, linework, then colour, as shown in the Journey section. Feedback is gathered at the sketch stage, so changes happen early and cheaply.'],
  ['How long does a piece take?', 'Most illustrations are finished in under a week, from first sketch to final colour.'],
  ['Which software do you use?', 'Photoshop, FireAlpaca and Illustrator for illustration, and Toon Boom for 2D animation.'],
  ['Are you available for work?', 'Yes. I am open to freelance projects in illustration, concept art, character design and animation.'],
  ['Where can I see more of your work?', 'New pieces go up on Instagram and animations on YouTube. For anything else, email or WhatsApp works best.'],
]

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const lightbox = useRef<HTMLDialogElement>(null)
  const [clip, setClip] = useState<number | null>(null)
  const [faq, setFaq] = useState<number | null>(null)
  const openClip = (i: number) => {
    setClip(i)
    lightbox.current?.showModal()
  }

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
        .to([line, colour], { opacity: 0, duration: 0.5, delay: 1.8 })

      // hero art eases back as you scroll away
      gsap.to('.showcase', { yPercent: -12, scale: 0.94, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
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

    // created AFTER the pinned journey so their positions include its scroll length
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.reel li', { y: 40, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.reel', start: 'top 85%' } })
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) =>
        gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }),
      )

      // faq, after builderstable.net: masked line reveals, dividers draw in, rows rise
      gsap.utils.toArray<HTMLElement>('.faq [data-lines]').forEach((el) =>
        SplitText.create(el, {
          type: 'lines', mask: 'lines', autoSplit: true, // re-splits on font load / resize
          onSplit: (s) => gsap.from(s.lines, { yPercent: 100, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 90%' } }),
        }),
      )
      gsap.utils.toArray<HTMLElement>('.faq .rule').forEach((el, i) =>
        gsap.from(el, { scaleX: 0, duration: 1.2, ease: 'expo.inOut', delay: i ? 0.15 : 0, scrollTrigger: { trigger: el, start: 'top 92%' } }),
      )
      gsap.from('.faq-list button', { y: 32, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } })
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
        <Socials />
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
            <p>More on Instagram & YouTube.</p>
            <Socials />
          </div>
        </div>
        <div className="progress" aria-hidden="true"><i /></div>
      </section>

      <section className="motion" id="motion">
        <div className="motion-head">
          <span className="kicker reveal">In Motion</span>
          <h2 className="reveal">And sometimes,<br /><em>it moves.</em></h2>
          <p className="reveal">Short character loops animated in Toon Boom.</p>
        </div>
        <ul className="reel">
          {CLIPS.map(([f, t, len], i) => (
            <li key={f}>
              <button type="button" onClick={() => openClip(i)} aria-label={`Play ${t}`}>
                <span className="idx">0{i + 1}</span>
                <img className="thumb" src={`/motion/${f}.jpg`} alt="" loading="lazy" />
                <span className="ttl">{t}</span>
                <span className="len">{len}</span>
                <span className="play" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg></span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <dialog ref={lightbox} className="lightbox" onClose={() => setClip(null)}
        onClick={(e) => e.target === lightbox.current && lightbox.current.close()}>
        {clip !== null && (
          <figure>
            <video key={CLIPS[clip][0]} src={`/motion/${CLIPS[clip][0]}.mp4`} poster={`/motion/${CLIPS[clip][0]}.jpg`}
              autoPlay loop playsInline controls />
            <figcaption>
              <span><b>0{clip + 1}</b> {CLIPS[clip][1]}</span>
              <span className="lb-nav">
                <button type="button" onClick={() => setClip((clip + CLIPS.length - 1) % CLIPS.length)} aria-label="Previous video">←</button>
                <button type="button" onClick={() => setClip((clip + 1) % CLIPS.length)} aria-label="Next video">→</button>
                <button type="button" onClick={() => lightbox.current?.close()} aria-label="Close">✕</button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>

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

      <section className="faq" id="faq">
        <div className="faq-bar">
          <span data-lines>FAQs</span><span data-lines>Questions, answered</span><span data-lines>2026</span>
          <i className="rule" />
        </div>
        <div className="faq-head">
          <h2><span data-lines>Get answers to</span><em data-lines>your questions</em></h2>
          <p data-lines>Everything you might want to know before we work together. Still unsure? Just ask.</p>
        </div>
        <ul className="faq-list">
          {FAQS.map(([q, a], i) => (
            <li key={q} className={faq === i ? 'open' : ''}>
              <button type="button" aria-expanded={faq === i} aria-controls={`faq-${i}`} onClick={() => setFaq(faq === i ? null : i)}>
                <span className="n">[0{i + 1}]</span><span className="q">{q}</span><span className="pm" aria-hidden="true" />
              </button>
              <div className="ans" id={`faq-${i}`} role="region" inert={faq !== i}><div><p>{a}</p></div></div>
              <i className="rule" />
            </li>
          ))}
        </ul>
      </section>

      <footer className="contact" id="contact">
        <h2 className="reveal">Let's make<br /><em>something together.</em></h2>
        <p className="reveal">Open for freelance illustration, concept art, character design & animation.</p>
        <dl className="reach reveal">
          <div><dt><Mail /> Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          <div><dt><Phone /> Phone</dt><dd><a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a></dd></div>
          <div><dt><Insta /> Instagram</dt><dd><a href={INSTA} target="_blank" rel="noreferrer">@weebonomics101 ↗</a></dd></div>
          <div><dt><YouTube /> YouTube</dt><dd><a href={YOUTUBE} target="_blank" rel="noreferrer">@weebonomics_101 ↗</a></dd></div>
        </dl>
        <div className="ctas reveal">
          <a className="btn solid" href={`mailto:${EMAIL}`}>Email me</a>
          <a className="btn" href={`https://wa.me/${PHONE.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>
        </div>
        <Socials />
        <small>© 2026 Weebonomics · Fan art characters belong to their respective owners.</small>
      </footer>
    </div>
  )
}

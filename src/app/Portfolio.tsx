'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

import { Socials, Insta, YouTube, Mail, Phone, Buttons, rich, handle } from './ui'
import { lines, src, type Work, type Img } from './cms'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Props = {
  settings: any; home: any; works: Work[]; stages: string[]; feature: React.ReactNode
  clips: { title: string; length: string; video: Img; poster: Img }[]
  faqs: { id: string; question: string; answer: string }[]
}

export default function Portfolio({ settings: s, home, works, clips, faqs, stages, feature }: Props) {
  const hero = works.find((w) => w.slug === home.heroWork?.slug) ?? works[0]
  const layers = (w: Work) => [w.sketch, w.linework, w.colour]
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

      <header className="hero" id="top">
        <div className="intro">
          <span className="kicker">{home.heroKicker}</span>
          <h1>{rich(home.heroHeading)}</h1>
          <p>{home.heroText}</p>
          <a href="#journey" className="hint">{home.heroLinkLabel}</a>
        </div>
        {hero && (
          <figure className="showcase">
            <div className="layers">
              {layers(hero).map((im, i) => (
                <img key={i} src={src(im, 1200)} alt={i === 2 ? (im?.alt ?? hero.title) : ''} />
              ))}
            </div>
            <ol className="steps">{stages.map((st, i) => <li key={st} className={i === 2 ? 'on' : ''}><b>0{i + 1}</b> {st}</li>)}</ol>
          </figure>
        )}
      </header>

      <section className="journey" id="journey">
        <div className="track">
          <div className="lead">
            <span className="kicker">{home.journeyKicker}</span>
            <h2>{rich(home.journeyHeading)}</h2>
            <ol>{stages.map((st) => <li key={st}>{st}</li>)}</ol>
          </div>

          {works.map((w, n) => (
            <article className="chapter" key={w.id}>
              <div className="plate">
                <span className="kicker">No. 0{n + 1}</span>
                <h3>{w.title}</h3>
                <p>{w.story}</p>
                <a href={`/work/${w.slug}`} className="more">See the full piece →</a>
              </div>
              <div className="stages">
                {layers(w).map((im, i) => (
                  <figure className="art" key={i}>
                    <div className="mat"><img src={src(im, 1000)} alt={`${w.title}, ${stages[i]?.toLowerCase()} stage`} loading="lazy" /></div>
                    <figcaption><b>0{i + 1}</b> {stages[i]}</figcaption>
                  </figure>
                ))}
              </div>
            </article>
          ))}

          <div className="lead end">
            <h2>{rich(home.journeyEndHeading)}</h2>
            <p>{home.journeyEndText}</p>
            <Socials s={s} />
          </div>
        </div>
        <div className="progress" aria-hidden="true"><i /></div>
      </section>

      <section className="motion" id="motion">
        <div className="motion-head">
          <span className="kicker reveal">{home.motionKicker}</span>
          <h2 className="reveal">{rich(home.motionHeading)}</h2>
          <p className="reveal">{home.motionText}</p>
        </div>
        <ul className="reel">
          {clips.map((c, i) => (
            <li key={c.title}>
              <button type="button" onClick={() => openClip(i)} aria-label={`Play ${c.title}`}>
                <span className="idx">0{i + 1}</span>
                <img className="thumb" src={src(c.poster, 800)} alt="" loading="lazy" />
                <span className="ttl">{c.title}</span>
                <span className="len">{c.length}</span>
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
            <video key={clips[clip].title} src={clips[clip].video?.url} poster={src(clips[clip].poster)}
              autoPlay loop playsInline controls />
            <figcaption>
              <span><b>0{clip + 1}</b> {clips[clip].title}</span>
              <span className="lb-nav">
                <button type="button" onClick={() => setClip((clip + clips.length - 1) % clips.length)} aria-label="Previous video">←</button>
                <button type="button" onClick={() => setClip((clip + 1) % clips.length)} aria-label="Next video">→</button>
                <button type="button" onClick={() => lightbox.current?.close()} aria-label="Close">✕</button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>

      <div className="home-feature">{feature}</div>

      <section className="skills" id="craft">
        <span className="kicker reveal">{home.craftKicker}</span>
        <h2 className="reveal">{rich(home.craftHeading)}</h2>
        <div className="cols">
          <div className="reveal">
            <h4>Software</h4>
            <ul>{lines(s.software).map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="reveal">
            <h4>Disciplines · <a href="/character-design" className="more">Character design →</a></h4>
            <ul>{lines(s.disciplines).map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="faq" id="faq">
        <div className="faq-bar">
          <span data-lines>{home.faqKicker}</span><span data-lines>{home.faqLabel}</span>
          <i className="rule" />
        </div>
        <div className="faq-head">
          {/* each heading line is its own masked reveal; *accent* lines render italic */}
          <h2>{lines(home.faqHeading).map((l: string) => /^\*.*\*$/.test(l) ? <em key={l} data-lines>{l.slice(1, -1)}</em> : <span key={l} data-lines>{l}</span>)}</h2>
          <p data-lines>{home.faqText}</p>
        </div>
        <ul className="faq-list">
          {faqs.map((f, i) => (
            <li key={f.id} className={faq === i ? 'open' : ''}>
              <button type="button" aria-expanded={faq === i} aria-controls={`faq-${i}`} onClick={() => setFaq(faq === i ? null : i)}>
                <span className="n">[0{i + 1}]</span><span className="q">{f.question}</span><span className="pm" aria-hidden="true" />
              </button>
              <div className="ans" id={`faq-${i}`} role="region" inert={faq !== i}><div><p>{f.answer}</p></div></div>
              <i className="rule" />
            </li>
          ))}
        </ul>
      </section>

      <footer className="contact" id="contact">
        <h2 className="reveal">{rich(home.contactHeading)}</h2>
        <p className="reveal">{home.contactText}</p>
        <dl className="reach reveal">
          <div><dt><Mail /> Email</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>
          <div><dt><Phone /> Phone</dt><dd><a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></dd></div>
          <div><dt><Insta /> Instagram</dt><dd><a href={s.instagram} target="_blank" rel="noreferrer">{handle(s.instagram)}</a></dd></div>
          <div><dt><YouTube /> YouTube</dt><dd><a href={s.youtube} target="_blank" rel="noreferrer">{handle(s.youtube)}</a></dd></div>
        </dl>
        <Buttons items={home.contactCtas} className="ctas reveal" />
        <Socials s={s} />
        <small>{s.copyright}</small>
      </footer>
    </div>
  )
}

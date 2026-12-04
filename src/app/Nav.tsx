import { WORKS, slug } from './site'
import { POSTS } from './blog/posts'
import { Socials } from './ui'

// one header for every page. Menus open on hover and keyboard focus (CSS :focus-within), no JS.
const Caret = () => <svg className="caret" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>

const WORK_LINKS: [href: string, title: string, sub: string][] = [
  ['/work', 'All work', 'Client work, character art and illustration'],
  ['/work/sweetfusion', 'Client work', 'SweetFusion brand illustration'],
  ['/motion', 'Motion', '2D character animation'],
  ['/character-design', 'Character design', 'Have your character drawn'],
]
const PAGES: [href: string, label: string][] = [['/character-design', 'Character Design'], ['/about', 'About'], ['/faq', 'FAQ']]

export default function Nav() {
  return (
    <nav className="nav" aria-label="Main">
      <a href="/" className="brand"><img src="/art/weebonomics.webp" alt="" />Weebonomics</a>

      <ul className="menu">
        <li className="has mega-host">
          <a href="/work" aria-haspopup="true">Work <Caret /></a>
          <div className="mega">
            <div className="mega-in">
              <div className="mega-links">
                <span className="kicker">Portfolio</span>
                {WORK_LINKS.map(([h, t, s]) => <a key={h} href={h}><b>{t}</b><span>{s}</span></a>)}
              </div>
              <div className="mega-works">
                <span className="kicker">Selected pieces</span>
                <div>
                  {WORKS.map(([f, t]) => (
                    <a key={f} href={`/work/${slug(t)}`}>
                      <img src={`/journey/${f}-3.webp`} alt="" loading="lazy" />
                      <span>{t}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </li>
        <li><a href="/character-design">Character Design</a></li>
        <li className="has">
          <a href="/blog" aria-haspopup="true">Blog <Caret /></a>
          <div className="drop">
            <div className="drop-in">
              <span className="kicker">Latest posts</span>
              {POSTS.slice(0, 4).map((p) => <a key={p.slug} href={`/blog/${p.slug}`}>{p.title}</a>)}
              <a href="/blog" className="all">All posts →</a>
            </div>
          </div>
        </li>
        <li><a href="/about">About</a></li>
        <li><a href="/faq">FAQ</a></li>
      </ul>

      <Socials />
      <a href="/contact" className="talk">Let's talk</a>

      {/* phones: native disclosure, no JS */}
      <details className="mnav">
        <summary aria-label="Menu"><i /></summary>
        <div className="mnav-panel">
          <a href="/work" className="big">Work</a>
          <div className="mnav-sub">{WORKS.map(([, t]) => <a key={t} href={`/work/${slug(t)}`}>{t}</a>)}<a href="/work/sweetfusion">SweetFusion</a><a href="/motion">Motion</a></div>
          <a href="/blog" className="big">Blog</a>
          {PAGES.map(([h, l]) => <a key={h} href={h} className="big">{l}</a>)}
          <a href="/contact" className="big">Contact</a>
          <Socials />
        </div>
      </details>
    </nav>
  )
}
